# Objava navodil z enim klikom (zažene se z dvoklikom na Objavi.bat v korenski mapi repozitorija).
# Med izvajanjem sproti izpisuje, kateri korak teče, kateri ukaz kliče, koliko časa že traja in kako daleč je
# (napredek gita pri pošiljanju, število datotek v varnostni kopiji, korak gradnje na GitHubu).
#  1. poišče git,  2. preveri mapo,  3. pokaže spremembe in vpraša za opis,
#  4. commit,  5. pull --rebase,  6. push,  7. varnostna kopija (zip, hrani zadnjih $KEEP),
#  8. spremlja gradnjo in objavo na GitHubu do konca.
# Nič se ne izbriše in nič se ne prepiše: ob sporu ali napaki se postopek ustavi in izpiše, kaj narediti.

$ErrorActionPreference = 'Stop'
$env:GIT_TERMINAL_PROMPT = '0'   # brez skritega vprasanja za geslo v ukazni vrstici: prijava gre prek okna (Git Credential Manager)
$KEEP = 30
$TOTAL = 8
$BUILD_WAIT_MIN = 10              # najdlje toliko minut spremljamo gradnjo na GitHubu
# Mapa za varnostne kopije: OneDrive, če obstaja, sicer Dokumenti.
$base = if ($env:OneDrive) { $env:OneDrive } else { [Environment]::GetFolderPath('MyDocuments') }
$BACKUP = Join-Path $base 'Bankart navodila - varnostne kopije'
$ALL = [Diagnostics.Stopwatch]::StartNew()

function Say($t, $c = 'Gray') { Write-Host $t -ForegroundColor $c }
function Stop-Here($t) { Say ''; Say $t 'Red'; Say ''; Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 1 }
function Step($n, $t) { Say ''; Say "[$n/$TOTAL] $t" 'Cyan' }
function Cmd($t) { Say "      > $t" 'DarkGray' }
function Width { try { [Math]::Max(40, [Console]::WindowWidth - 1) } catch { 79 } }
# Ena vrstica, ki se sproti prepisuje (vrtavka, pretečeni čas, stanje).
$SPIN = '|/-\'
function Live($i, $secs, $text) {
  $w = Width
  $line = '      {0} {1,4}  {2}' -f $SPIN[$i % 4], (Fmt-Time $secs), $text
  if ($line.Length -gt $w) { $line = $line.Substring(0, $w) }
  Write-Host ("`r" + $line.PadRight($w)) -NoNewline -ForegroundColor DarkCyan
}
function Live-Clear { Write-Host ("`r" + (' ' * (Width)) + "`r") -NoNewline }
function Fmt-Time($s) { $s = [int]$s; if ($s -lt 60) { "$s s" } else { '{0}:{1:00}' -f [int][Math]::Floor($s / 60), ($s % 60) } }
function Done($sw, $t = 'OK') { Say ('      {0} ({1})' -f $t, (Fmt-Time $sw.Elapsed.TotalSeconds)) 'Green' }

$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
Say ''
Say '=== Objava navodil (Bankart Payment Gateway) ===' 'Cyan'
Say "Mapa: $repo"

# ---------------------------------------------------------------- 1. git
Step 1 'Iskanje programa git'
function Find-SystemGit {
  $g = (Get-Command git -ErrorAction SilentlyContinue).Source
  if ($g) { return $g }
  foreach ($p in @("$env:ProgramFiles\Git\cmd\git.exe", "${env:ProgramFiles(x86)}\Git\cmd\git.exe", "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe")) {
    if ($p -and (Test-Path $p)) { return $p }
  }
  return $null
}
$git = Find-SystemGit
$desktopGit = $false
if (-not $git) {
  Say 'Git for Windows ni nameščen. Brez njega lahko skripta spremembe shrani, ne more pa jih sama poslati na GitHub.' 'Yellow'
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    $ans = Read-Host 'Ga namestim zdaj? Namestitev traja 1-2 minuti, Windows lahko vpraša za dovoljenje. (D/N)'
    if ($ans -match '^[dDyY]') {
      Say 'Nameščam Git for Windows (napredek izpisuje winget) ...' 'Cyan'
      Cmd 'winget install --id Git.Git'
      & winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
      $git = Find-SystemGit
      if ($git) { Say 'Git for Windows je nameščen.' 'Green' }
      else { Say 'Namestitev ni uspela (morda jo omejujejo pravila računalnika – obrnite se na IT). Nadaljujem z gitom iz GitHub Desktop.' 'Yellow' }
    }
  } else {
    Say 'Samodejna namestitev ni mogoča (ni programa winget). Git for Windows namestite z https://git-scm.com/download/win' 'Yellow'
  }
}
if (-not $git) {
  $cand = Get-ChildItem "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe" -ErrorAction SilentlyContinue |
          Sort-Object FullName -Descending | Select-Object -First 1
  if ($cand) { $git = $cand.FullName; $desktopGit = $true }
}
if (-not $git) { Stop-Here 'Ne najdem programa git. Namestite GitHub Desktop ali Git for Windows (https://git-scm.com/download/win).' }
Say "      $git" 'DarkGray'

# Hiter klic gita (brez prikaza). Windows PowerShell 5.1 obravnava izpis gita na stderr kot napako,
# zato tu presodimo samo po izhodni kodi.
function G {
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  $out = & $git @args 2>&1; $code = $LASTEXITCODE
  $ErrorActionPreference = $old
  if ($code -ne 0) { throw ("git " + ($args -join ' ') + "`n" + ($out | Out-String)) }
  $out
}

# Daljši klic gita s sprotnim prikazom: ukaz, vrtavka, pretečeni čas in zadnja vrstica napredka gita
# (npr. "Writing objects: 45% (12/27)").
function Read-LastLine($path) {
  try {
    $fs = [IO.File]::Open($path, 'Open', 'Read', 'ReadWrite')
    try { $txt = (New-Object IO.StreamReader($fs)).ReadToEnd() } finally { $fs.Dispose() }
    $parts = @($txt -split "[\r\n]+" | Where-Object { $_.Trim() })
    if ($parts.Count) { return $parts[-1].Trim() }
  } catch {}
  return ''
}
function Quote($a) { if ($a -match '[\s"]') { '"' + ($a -replace '"', '\"') + '"' } else { $a } }
function GLive([string[]]$gitArgs, $shown) {
  Cmd $(if ($shown) { $shown } else { 'git ' + ($gitArgs -join ' ') })
  $out = [IO.Path]::GetTempFileName(); $err = [IO.Path]::GetTempFileName()
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $p = Start-Process -FilePath $git -ArgumentList (($gitArgs | ForEach-Object { Quote $_ }) -join ' ') -WorkingDirectory $repo `
                     -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError $err
  $null = $p.Handle   # brez tega PowerShell 5.1 ne vrne izhodne kode
  $i = 0
  while (-not $p.HasExited) {
    $last = Read-LastLine $err
    if (-not $last) { $last = Read-LastLine $out }
    if (-not $last) { $last = 'čakam na odgovor ...' }
    if ($sw.Elapsed.TotalSeconds -gt 15 -and $last -eq 'čakam na odgovor ...') { $last = 'čakam ... (če se je odprlo okno za prijavo v GitHub, se prijavite)' }
    if ($sw.Elapsed.TotalSeconds -gt 90 -and $i % 40 -lt 20) { $last = 'traja dolgo – preverite, ali je okno za prijavo v GitHub skrito za drugimi okni (Alt+Tab)' }
    Live $i $sw.Elapsed.TotalSeconds $last
    $i++; Start-Sleep -Milliseconds 250
  }
  $p.WaitForExit(); Live-Clear
  $code = $p.ExitCode
  $text = ((Get-Content $out -Raw -ErrorAction SilentlyContinue) + (Get-Content $err -Raw -ErrorAction SilentlyContinue))
  Remove-Item $out, $err -Force -ErrorAction SilentlyContinue
  if ($code -ne 0) { throw ("git " + ($gitArgs -join ' ') + "`n" + $text) }
  Done $sw
  $text
}

# ---------------------------------------------------------------- 2. mapa
Step 2 'Preverjanje mape repozitorija'
try { G rev-parse --is-inside-work-tree | Out-Null } catch { Stop-Here 'Ta mapa ni git repozitorij. Objavi.bat mora biti v mapi, ki jo uporablja GitHub Desktop.' }
$branch = (G rev-parse --abbrev-ref HEAD | Out-String).Trim()
if ($branch -ne 'main') { Stop-Here "Trenutna veja je '$branch'. Objava deluje samo z veje 'main' (v GitHub Desktop: Current branch -> main)." }
Say "      veja: $branch" 'DarkGray'
# Ostanek prekinjene objave: zaklep .git\index.lock blokira nadaljnje ukaze gita.
$lock = Join-Path $repo '.git\index.lock'
if ((Test-Path $lock) -and -not (Get-Process git -ErrorAction SilentlyContinue)) {
  Say 'Najden je ostanek prekinjene objave (.git\index.lock). Git ne teče, zato ga odstranim.' 'Yellow'
  Remove-Item $lock -Force -ErrorAction SilentlyContinue
}

# ---------------------------------------------------------------- 3. spremembe
Step 3 'Pregled sprememb'
Cmd 'git status'
$changes = @(G status --porcelain)
# Commiti, ki so shranjeni na računalniku, niso pa še na GitHubu (npr. ker je bila prejšnja objava prekinjena med pošiljanjem).
$ahead = 0
try { $ahead = [int](G rev-list --count '@{u}..HEAD' | Out-String).Trim() } catch {}
$pushOnly = $false
if ($changes.Count -eq 0 -and $ahead -gt 0) {
  Say "Novih sprememb ni, vendar $ahead shranjenih sprememb (commit) še ni na GitHubu – prejšnja objava je bila verjetno prekinjena med pošiljanjem." 'Yellow'
  G log --oneline '@{u}..HEAD' | Select-Object -First 10 | ForEach-Object { Say "  $_" }
  $ok = Read-Host 'Jih pošljem na GitHub zdaj? (D/N)'
  if ($ok -notmatch '^[dDyY]') { Say 'Preklicano – nič ni bilo poslano.' 'Yellow'; Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 0 }
  $pushOnly = $true
}
if ($changes.Count -eq 0 -and -not $pushOnly) {
  Say 'Ni novih sprememb za objavo. Prenašam morebitne novosti z GitHuba ...' 'Yellow'
  try { GLive @('pull', '--rebase', '--progress') | Out-Null; Say 'Mapa je posodobljena.' 'Green' } catch { Say 'Prenos ni uspel – v GitHub Desktop kliknite Fetch origin in Pull origin.' 'Yellow' }
  Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 0
}
if (-not $pushOnly) {
Say "Spremenjene datoteke ($($changes.Count)):" 'White'
$changes | Select-Object -First 40 | ForEach-Object { Say "  $_" }
if ($changes.Count -gt 40) { Say "  ... in še $($changes.Count - 40)" }
$gen = @($changes | Where-Object { $_ -match 'site/(content|img)/' })
if ($gen.Count) { Say ''; Say 'Opozorilo: spremenjene so datoteke v site/content ali site/img. Te se ob objavi zgradijo na novo – spremembe urejajte v content-src/.' 'Yellow' }

Say ''
$msg = Read-Host 'Kratek opis spremembe (Enter = "Posodobitev navodil")'
if ([string]::IsNullOrWhiteSpace($msg)) { $msg = 'Posodobitev navodil' }
$msg = "$msg ($(Get-Date -Format 'd. M. yyyy HH:mm'))"
$ok = Read-Host 'Objavim te spremembe? (D/N)'
if ($ok -notmatch '^[dDyY]') { Say 'Preklicano – nič ni bilo spremenjeno.' 'Yellow'; Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 0 }

# ---------------------------------------------------------------- 4. commit
Step 4 'Shranjevanje sprememb (commit)'
$msgFile = [IO.Path]::GetTempFileName()
[IO.File]::WriteAllText($msgFile, $msg, (New-Object Text.UTF8Encoding $false))
try {
  # Windows med razpakiranjem ali kopiranjem ustvarja začasne datoteke {…}.tmp; počakamo, da izginejo.
  $sw = [Diagnostics.Stopwatch]::StartNew(); $i = 0
  while ($sw.Elapsed.TotalSeconds -lt 120) {
    # samo sveže (zadnji 2 minuti); stare ostanke git ne upošteva (.gitignore: *.tmp)
    $tmp = @(Get-ChildItem -Path $repo -Recurse -File -Force -Filter '{*}.tmp' -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.LastWriteTime -gt (Get-Date).AddMinutes(-2) })
    if (-not $tmp.Count) { break }
    Live $i $sw.Elapsed.TotalSeconds "Čakam, da se konča kopiranje/razpakiranje ($($tmp.Count) začasnih datotek) ..."
    $i++; Start-Sleep -Milliseconds 500
  }
  Live-Clear
  $stale = @(Get-ChildItem -Path $repo -Recurse -File -Force -Filter '{*}.tmp' -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.LastWriteTime -le (Get-Date).AddMinutes(-2) })
  if ($stale.Count) { Say "      Opomba: v mapi je $($stale.Count) starih začasnih datotek {…}.tmp – git jih ne upošteva, lahko jih izbrišete:" 'DarkGray'; $stale | Select-Object -First 5 | ForEach-Object { Say "        $($_.FullName.Substring($repo.Length))" 'DarkGray' } }
  if ($tmp.Count) { Stop-Here "V mapi so še začasne datoteke {…}.tmp (npr. $($tmp[0].FullName.Substring($repo.Length)))`nPočakajte, da se razpakiranje zipa konča (ali ga ponovite z ""Zamenjaj vse""), nato znova zaženite Objavi.bat." }
  # git add: brez opozoril LF/CRLF; ob trenutni zasedenosti datoteke poskusimo še dvakrat
  for ($try = 1; $try -le 3; $try++) {
    try { GLive @('-c', 'core.safecrlf=false', 'add', '-A') 'git add -A' | Out-Null; break }
    catch { if ($try -eq 3) { throw }; Say "      Datoteka je bila zasedena, poskušam znova ($($try + 1)/3) ..." 'Yellow'; Start-Sleep -Seconds 3 }
  }
  GLive @('commit', '-F', $msgFile) "git commit -m `"$msg`"" | Out-Null
} catch { Stop-Here "Commit ni uspel. Odprite GitHub Desktop in preverite, ali je nastavljeno ime in e-pošta (File -> Options -> Git).`n$($_.Exception.Message)" }
finally { Remove-Item $msgFile -Force -ErrorAction SilentlyContinue }
} else { Step 4 'Shranjevanje sprememb (commit) – že shranjeno, preskočeno' }

# ---------------------------------------------------------------- 5. pull
# Prevzame commite, ki jih je medtem naredil GitHub (gradnja, Apple Pay kartice).
Step 5 'Usklajevanje z GitHubom (prenos novosti)'
try { GLive @('pull', '--rebase', '--progress') | Out-Null }
catch {
  try { G rebase --abort | Out-Null } catch {}
  Stop-Here "Spremembe so shranjene na vašem računalniku, vendar jih ni bilo mogoče združiti z novostmi na GitHubu (spor).`nOdprite GitHub Desktop, kliknite Pull origin in sledite navodilom, nato Push origin."
}

# ---------------------------------------------------------------- 6. push
Step 6 'Pošiljanje na GitHub (push)'
try { GLive @('push', '--progress') | Out-Null }
catch {
  $hint = if ($desktopGit) { 'Git iz GitHub Desktop nima shranjene prijave za ukazno vrstico. ' } else { '' }
  Stop-Here "Pošiljanje na GitHub ni uspelo. ${hint}Spremembe so shranjene – v GitHub Desktop kliknite Push origin.`nZa samodejno pošiljanje namestite Git for Windows (https://git-scm.com/download/win); ob prvem pošiljanju se boste enkrat prijavili v GitHub.`n$($_.Exception.Message)"
}
$sha = (G rev-parse HEAD | Out-String).Trim()

# ---------------------------------------------------------------- 7. varnostna kopija
# Brez mape .git; celotna zgodovina je tako ali tako na GitHubu.
Step 7 'Varnostna kopija'
try {
  New-Item -ItemType Directory -Force -Path $BACKUP | Out-Null
  $zip = Join-Path $BACKUP ("bankart-navodila-{0}.zip" -f (Get-Date -Format 'yyyy-MM-dd_HHmm'))
  Cmd "zip -> $zip"
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $files = @(Get-ChildItem -Path $repo -Recurse -File -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' -and $_.Extension -ne '.zip' })
  Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
  $z = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
  try {
    $n = 0
    foreach ($f in $files) {
      $rel = $f.FullName.Substring($repo.Length).TrimStart('\', '/').Replace('\', '/')
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $f.FullName, $rel)
      $n++
      if ($n % 10 -eq 0 -or $n -eq $files.Count) {
        Live $n $sw.Elapsed.TotalSeconds ('{0}/{1} datotek ({2}%)' -f $n, $files.Count, [int](100 * $n / [Math]::Max(1, $files.Count)))
      }
    }
  } finally { $z.Dispose() }
  Live-Clear
  Get-ChildItem $BACKUP -Filter 'bankart-navodila-*.zip' | Sort-Object Name -Descending | Select-Object -Skip $KEEP | Remove-Item -Force
  Done $sw "OK, $($files.Count) datotek"
} catch { Live-Clear; Say "Varnostne kopije ni bilo mogoče narediti ($($_.Exception.Message)). Objava je kljub temu uspela." 'Yellow' }

# ---------------------------------------------------------------- 8. gradnja na GitHubu
Step 8 'Gradnja in objava na GitHubu'
$url = (G remote get-url origin | Out-String).Trim() -replace '\.git$', '' -replace '^git@github\.com:', 'https://github.com/'
if ($url -notmatch 'github\.com/([^/]+)/([^/]+)') { Say 'Repozitorij ni na GitHubu – spremljanje gradnje preskočeno.' 'Yellow'; Say ''; Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 0 }
$owner = $Matches[1]; $name = $Matches[2]
$site = "https://$($owner.ToLower()).github.io/$name/"
$actions = "$url/actions"
$JOBS = @{ build = 'Gradnja strani'; deploy = 'Objava na GitHub Pages'; alert = 'Preverjanje Apple Pay kartic' }

function Api($path) {
  Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$name/$path" -Headers @{ 'User-Agent' = 'objavi-navodila'; 'Accept' = 'application/vnd.github+json' } -TimeoutSec 20 -UseBasicParsing
}
$result = $null
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  try { [Net.WebRequest]::DefaultWebProxy.Credentials = [Net.CredentialCache]::DefaultNetworkCredentials } catch {}   # podjetniški proxy
  Cmd "GitHub Actions: zagon za commit $($sha.Substring(0,7))"
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $run = $null; $status = 'čakam, da GitHub začne gradnjo ...'; $next = 0; $i = 0
  while ($sw.Elapsed.TotalMinutes -lt $BUILD_WAIT_MIN) {
    if ($sw.Elapsed.TotalSeconds -ge $next) {
      $next = $sw.Elapsed.TotalSeconds + 15   # GitHub brez prijave dovoli 60 poizvedb na uro
      if (-not $run) {
        $runs = Api "actions/runs?head_sha=$sha&per_page=5"
        $run = @($runs.workflow_runs | Where-Object { $_.event -eq 'push' }) | Select-Object -First 1
      } else {
        $run = Api "actions/runs/$($run.id)"
      }
      if ($run) {
        if ($run.status -eq 'completed') { $result = $run.conclusion; break }
        $jobs = @((Api "actions/runs/$($run.id)/jobs").jobs)
        $job = @($jobs | Where-Object { $_.status -eq 'in_progress' }) | Select-Object -First 1
        if (-not $job) { $job = @($jobs | Where-Object { $_.status -ne 'completed' }) | Select-Object -First 1 }
        if ($job) {
          $label = if ($JOBS[$job.name]) { $JOBS[$job.name] } else { $job.name }
          $steps = @($job.steps)
          $cur = @($steps | Where-Object { $_.status -eq 'in_progress' }) | Select-Object -First 1
          $doneN = @($steps | Where-Object { $_.status -eq 'completed' }).Count
          $status = if ($cur) { "$label – korak $($cur.number)/$($steps.Count): $($cur.name)" }
                    elseif ($steps.Count) { "$label – $doneN/$($steps.Count) korakov" }
                    else { "$label – čaka na prost strežnik na GitHubu ..." }
        } else { $status = "zagon #$($run.run_number): $($run.status) ..." }
      }
    }
    Live $i $sw.Elapsed.TotalSeconds $status
    $i++; Start-Sleep -Milliseconds 250
  }
  Live-Clear
} catch {
  Live-Clear
  Say "      Stanja gradnje ni mogoče spremljati ($($_.Exception.Message.Split("`n")[0]))." 'Yellow'
  $result = 'unknown'
}

if ($result -eq 'success') {
  Done $sw 'Stran je objavljena'
  # GitHub je med gradnjo morda shranil zgrajene datoteke – prenesemo jih, da je mapa usklajena.
  try { GLive @('pull', '--rebase', '--progress') | Out-Null } catch { Say '      Prenos zadnjih sprememb z GitHuba ni uspel – v GitHub Desktop kliknite Pull origin.' 'Yellow' }
  Say ''
  Say "Stran z navodili: $site" 'Green'
  Say '(če vidite staro vsebino, osvežite s Ctrl+F5)' 'DarkGray'
  Start-Process $site
} elseif ($result -eq 'failure' -and $run) {
  Say '      Zagon na GitHubu je označen kot neuspešen. Odpiram podrobnosti ...' 'Red'
  Say '      (če je neuspešen le korak "Preverjanje Apple Pay kartic", je stran vseeno objavljena)' 'DarkGray'
  Start-Process $run.html_url
} else {
  if ($null -eq $result) { Say "      Gradnja po $BUILD_WAIT_MIN minutah še ni končana." 'Yellow' }
  elseif ($result -ne 'unknown') { Say "      Rezultat gradnje: $result" 'Yellow' }
  Say "      Potek si oglejte na strani Actions (odpiram). Stran z navodili: $site"
  Start-Process $(if ($run) { $run.html_url } else { $actions })
}

Say ''
Say ('Končano v {0}.' -f (Fmt-Time $ALL.Elapsed.TotalSeconds)) 'Green'
Read-Host 'Pritisnite Enter za zapiranje' | Out-Null
