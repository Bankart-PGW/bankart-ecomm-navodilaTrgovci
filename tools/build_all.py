#!/usr/bin/env python3
"""Build the whole site: content-src/ + img_raw/  ->  site/content/*.js + site/img/.

  python3 tools/build_all.py

Steps (all idempotent): illustrations -> code samples -> 3.7.1 instalments -> FAQ check -> build.
"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
STEPS = ['illustrations.py', 'samples.py', 'instalments.py', 'devkit.py', 'contacts.py', 'banks.py', 'check_faq.py', 'build.py', 'seo.py']
for s in STEPS:
    print(f'== {s}', flush=True)
    r = subprocess.run([sys.executable, '-I', os.path.join(HERE, s)])
    if r.returncode:
        sys.exit(f'Step {s} failed (exit {r.returncode}).')
print('Done – the site is in site/. Preview: python3 -m http.server -d site 8000')
