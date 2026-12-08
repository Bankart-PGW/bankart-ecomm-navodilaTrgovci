# Objava navodil z enim klikom (zažene se z dvoklikom na Objavi.bat v korenski mapi repozitorija).
# 1. pokaže spremenjene datoteke in vpraša za kratek opis,
# 2. spremembe shrani (commit), prenese morebitne nove commite z GitHuba (pull --rebase) in jih pošlje na GitHub (push),
# 3. naredi varnostno kopijo mape (zip z datumom, hrani zadnjih $KEEP kopij),
# 4. odpre stran Actions, kjer se vidi gradnja in objava.
# Nič se ne izbriše in nič se ne prepiše: ob sporu ali napaki se postopek ustavi in izpiše, kaj narediti.

$ErrorActionPreference = 'Stop'
$env:GIT_TERMINAL_PROMPT = '0'   # brez skritega vprasanja za geslo v ukazni vrstici: prijava gre prek okna (Git Credential Manager)
$KEEP = 30
# Mapa za varnostne kopije: OneDrive, če obstaja, sicer Dokumenti.
$base = if ($env:OneDrive) { $env:OneDrive } else { [Environment]::GetFolderPath('MyDocuments') }
$BACKUP = Join-Path $base 'Bankart navodila - varnostne kopije'

function Say($t, $c = 'Gray') { Write-Host $t -ForegroundColor $c }
function Stop-Here($t) { Say ''; Say $t 'Red'; Say ''; Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 1 }

$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
Say ''
Say '=== Objava navodil (Bankart Payment Gateway) ===' 'Cyan'
Say "Mapa: $repo"

# --- poišči git: najprej Git for Windows (zna si zapomniti prijavo v GitHub), sicer git iz GitHub Desktop ---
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
  Say ''
  Say 'Git for Windows ni nameščen. Brez njega lahko skripta spremembe shrani, ne more pa jih sama poslati na GitHub.' 'Yellow'
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    $ans = Read-Host 'Ga namestim zdaj? Namestitev traja 1-2 minuti, Windows lahko vpraša za dovoljenje. (D/N)'
    if ($ans -match '^[dDyY]') {
      Say 'Nameščam Git for Windows ...' 'Cyan'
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

# Windows PowerShell 5.1 obravnava izpis gita na stderr kot napako, zato tu presodimo samo po izhodni kodi.
function G {
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  $out = & $git @args 2>&1; $code = $LASTEXITCODE
  $ErrorActionPreference = $old
  if ($code -ne 0) { throw ("git " + ($args -join ' ') + "`n" + ($out | Out-String)) }
  $out
}

try { G rev-parse --is-inside-work-tree | Out-Null } catch { Stop-Here 'Ta mapa ni git repozitorij. Objavi.bat mora biti v mapi, ki jo uporablja GitHub Desktop.' }
$branch = (G rev-parse --abbrev-ref HEAD | Out-String).Trim()
if ($branch -ne 'main') { Stop-Here "Trenutna veja je '$branch'. Objava deluje samo z veje 'main' (v GitHub Desktop: Current branch -> main)." }

# --- spremembe ---
$changes = @(G status --porcelain)
if ($changes.Count -eq 0) {
  Say ''; Say 'Ni novih sprememb za objavo. Prenašam morebitne novosti z GitHuba ...' 'Yellow'
  try { G pull --rebase | Out-Null; Say 'Mapa je posodobljena.' 'Green' } catch { Say 'Prenos ni uspel – v GitHub Desktop kliknite Fetch origin in Pull origin.' 'Yellow' }
  Read-Host 'Pritisnite Enter za zapiranje' | Out-Null; exit 0
}
Say ''
Say "Spremenjene datoteke ($($changes.Count)):" 'Cyan'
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

# --- commit ---
try { G add -A | Out-Null; G commit -m $msg | Out-Null; Say 'Spremembe so shranjene (commit).' 'Green' }
catch { Stop-Here "Commit ni uspel. Odprite GitHub Desktop in preverite, ali je nastavljeno ime in e-pošta (File -> Options -> Git).`n$($_.Exception.Message)" }

# --- pull --rebase: prevzemi commite, ki jih je medtem naredil GitHub (gradnja, Apple Pay kartice) ---
try { G pull --rebase | Out-Null }
catch {
  try { G rebase --abort | Out-Null } catch {}
  Stop-Here "Spremembe so shranjene na vašem računalniku, vendar jih ni bilo mogoče združiti z novostmi na GitHubu (spor).`nOdprite GitHub Desktop, kliknite Pull origin in sledite navodilom, nato Push origin."
}

# --- push ---
try { G push | Out-Null; Say 'Spremembe so poslane na GitHub (push).' 'Green' }
catch {
  $hint = if ($desktopGit) { 'Git iz GitHub Desktop nima shranjene prijave za ukazno vrstico. ' } else { '' }
  Stop-Here "Pošiljanje na GitHub ni uspelo. ${hint}Spremembe so shranjene – v GitHub Desktop kliknite Push origin.`nZa samodejno pošiljanje namestite Git for Windows (https://git-scm.com/download/win); ob prvem pošiljanju se boste enkrat prijavili v GitHub."
}

# --- varnostna kopija (brez mape .git; celotna zgodovina je tako ali tako na GitHubu) ---
try {
  New-Item -ItemType Directory -Force -Path $BACKUP | Out-Null
  $zip = Join-Path $BACKUP ("bankart-navodila-{0}.zip" -f (Get-Date -Format 'yyyy-MM-dd_HHmm'))
  Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
  $z = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
  try {
    Get-ChildItem -Path $repo -Recurse -File -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' -and $_.Extension -ne '.zip' } | ForEach-Object {
      $rel = $_.FullName.Substring($repo.Length).TrimStart('\', '/').Replace('\', '/')
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, $rel)
    }
  } finally { $z.Dispose() }
  Get-ChildItem $BACKUP -Filter 'bankart-navodila-*.zip' | Sort-Object Name -Descending | Select-Object -Skip $KEEP | Remove-Item -Force
  Say "Varnostna kopija: $zip" 'Green'
} catch { Say "Varnostne kopije ni bilo mogoče narediti ($($_.Exception.Message)). Objava je kljub temu uspela." 'Yellow' }

# --- povezave ---
$url = (G remote get-url origin | Out-String).Trim() -replace '\.git$', '' -replace '^git@github\.com:', 'https://github.com/'
if ($url -match 'github\.com/([^/]+)/([^/]+)') {
  $site = "https://$($Matches[1].ToLower()).github.io/$($Matches[2])/"
  Say ''
  Say 'Objava se gradi na GitHubu (2-4 minute). Odpiram stran Actions ...' 'Cyan'
  Say "Stran z navodili: $site"
  Start-Process "$url/actions"
}
Say ''
Say 'Končano.' 'Green'
Read-Host 'Pritisnite Enter za zapiranje' | Out-Null
