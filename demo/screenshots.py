#!/usr/bin/env python3
"""Takes a screenshot of every theme from a running app with Calendoc.

    pip install playwright && playwright install chromium
    python3 demo/screenshots.py                       # http://localhost:8080/calendoc
    python3 demo/screenshots.py http://localhost:9090/docs

Writes docs/screenshots/<theme-id>.jpg. The app's calendoc.countries decides which national days exist.
"""
import json
import os
import sys
import urllib.request

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8080/calendoc').rstrip('/')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'docs', 'screenshots')
# effects that need a moment before they look good (ms)
WAIT = {'christmas': 8500, 'summer': 6500, 'tr-childrens-day': 4000}

themes = json.load(urllib.request.urlopen(BASE + '/config.json'))['themes']
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for t in themes:
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.add_init_script("try{localStorage.clear();sessionStorage.clear()}catch(e){}")
        page.goto(BASE + '?theme=' + t['id'])
        page.wait_for_timeout(WAIT.get(t['id'], 3000))
        path = os.path.join(OUT, t['id'] + '.jpg')
        page.screenshot(path=path, type='jpeg', quality=82)
        print('saved', path)
        page.close()
    browser.close()
