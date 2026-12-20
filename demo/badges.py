#!/usr/bin/env python3
"""Draws docs/national-days.png: every national-day badge with its date and theme id.

    python3 demo/badges.py      (refresh demo/themes.json with DemoThemesExport first)
"""
import json
from playwright.sync_api import sync_playwright

import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
themes = [t for t in json.load(open(ROOT + '/demo/themes.json')) if t['country']]
emblems = open(ROOT + '/src/main/resources/calendoc/assets/emblems.js').read()
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
ORD = {1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', -1: 'last'}
DOW = {1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday', 7: 'Sunday'}


def md(s):
    m, d = s.split('-')
    return f'{MONTHS[int(m) - 1]} {int(d)}'


def when(r):
    if r['type'] == 'fixed':
        return md(r['from']) if r['from'] == r['to'] else f"{md(r['from'])} – {md(r['to'])}"
    if r['type'] == 'observed':
        return md(r['day']) + ' (Apr 26 if Sunday)'
    return f"{ORD[r['ordinal']]} {DOW[r['dayOfWeek']]} of {MONTHS[r['month'] - 1]}"


order = ['TR', 'AT', 'BE', 'CH', 'DE', 'DK', 'ES', 'FI', 'FR', 'GB', 'GR', 'IE', 'IT', 'NL', 'NO', 'PL', 'PT', 'SE',
         'US', 'CA', 'MX', 'BR', 'AR']
themes.sort(key=lambda t: (order.index(t['country']) if t['country'] in order else 99))
cards = ''.join(
    f'<div class="c" data-id="{t["id"]}"><div class="e"></div><b>{t["name"]}</b>'
    f'<span>{t["country"]} · {when(t["rule"])}</span><code>{t["id"]}</code></div>' for t in themes)
html = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{{margin:0;padding:28px;background:#f6f7f9;font:14px system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2328;width:1180px}}
h1{{margin:0 0 4px;font-size:24px}} p{{margin:0 0 20px;color:#5b6470}}
.g{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}}
.c{{background:#fff;border:1px solid #e3e6ea;border-radius:14px;padding:14px 10px;text-align:center;display:grid;gap:4px;justify-items:center}}
.e{{width:84px;height:84px;border-radius:50%;background:#1f2a44;display:grid;place-items:center}}
.e svg{{width:84px;height:84px}}
b{{font-size:13px;line-height:1.3}} span{{font-size:12px;color:#5b6470}} code{{font-size:11px;color:#8a929c}}
</style></head><body><h1>National days in Calendoc</h1>
<p>Switch them on with <code>calendoc.countries</code>: country codes, regions (EUROPE, AMERICAS…) or ALL.</p>
<div class="g">{cards}</div>
<script>window={{}};</script><script>{emblems}</script>
<script>document.querySelectorAll('.c').forEach(c=>{{c.querySelector('.e').innerHTML=window.Calendoc.emblems.all[c.dataset.id]}});</script>
</body></html>"""
os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
open(os.path.join(ROOT, 'build', 'badges.html'), 'w').write(html)
with sync_playwright() as pw:
    b = pw.chromium.launch(**({'executable_path': os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {}))
    pg = b.new_page(viewport={'width': 1236, 'height': 800}, device_scale_factor=1.5)
    pg.goto('file://' + os.path.join(ROOT, 'build', 'badges.html'))
    pg.wait_for_timeout(300)
    pg.screenshot(path=ROOT + '/docs/national-days.png', full_page=True)
    b.close()
print(len(themes), 'badges')
