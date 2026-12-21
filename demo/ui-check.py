#!/usr/bin/env python3
"""Checks that Calendoc still works on top of a given Swagger UI version.

Calendoc relies on parts of Swagger UI's page (class names, data attributes, the authorize dialog).
This script opens the demo built against one Swagger UI version and checks every one of those places.

    python3 demo/build.py --swagger-version 5.17.14 build/ui/index.html
    python3 demo/ui-check.py build/ui/index.html build/ui/screenshots

Exits with 1 if anything is broken. Needs Playwright (pip install playwright && playwright install chromium).
"""
import os
import sys

from playwright.sync_api import sync_playwright

page_file = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'docs/demo/index.html')
shots = sys.argv[2] if len(sys.argv) > 2 else 'build/ui/screenshots'
chromium = os.environ.get('CHROMIUM')  # optional: path to a local Chromium
os.makedirs(shots, exist_ok=True)

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({detail})' if detail and not ok else ''))


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=chromium) if chromium else pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("try{localStorage.clear();sessionStorage.clear()}catch(e){}")
    page.goto('file://' + page_file)

    # Swagger UI rendered and Calendoc booted
    try:
        page.wait_for_selector('#swagger-ui .opblock-tag', timeout=20000)
        check('Swagger UI renders the API', True)
    except Exception as e:
        check('Swagger UI renders the API', False, str(e))
    page.evaluate("document.querySelector('.cdd-panel') && (document.querySelector('.cdd-panel').style.display='none')")
    page.wait_for_timeout(800)

    title = page.text_content('#cd-hero .cd-hero-title') or ''
    check('Hero shows the API title from the spec', 'Corner Café API' in title, title)

    # Swagger UI's own info block and servers bar are hidden
    info_visible = page.evaluate("(() => { const e = document.querySelector('#swagger-ui .information-container'); return !!e && e.offsetHeight > 0; })()")
    check("Swagger UI's info block is hidden", not info_visible)
    bar_height = page.evaluate("(() => { const e = document.querySelector('#swagger-ui .scheme-container'); return e ? e.getBoundingClientRect().height : 0; })()")
    check('Servers/authorize bar is collapsed', bar_height <= 1, f'height {bar_height}')

    # Tag sections become cards with an initial and per-method chips
    tags = page.eval_on_selector_all('#swagger-ui .opblock-tag', 'els => els.map(e => ({tag: e.getAttribute("data-tag"), initial: e.getAttribute("data-cd-initial"), chips: e.querySelectorAll(".cd-tag-mix .cd-mdot").length}))')
    check('Tag headers carry data-tag', all(t['tag'] for t in tags) and len(tags) == 3, str(tags))
    check('Tag headers are decorated (initial + method chips)', all(t['initial'] and t['chips'] > 0 for t in tags), str(tags))
    mix = page.evaluate("getComputedStyle(document.querySelector('#swagger-ui .opblock-tag-section')).getPropertyValue('--cd-mix')")
    check('Tag sections get the method strip', 'linear-gradient' in (mix or ''), mix)

    # Groups start collapsed
    visible_ops = page.evaluate("[...document.querySelectorAll('#swagger-ui .opblock')].filter(e => e.offsetHeight > 0).length")
    check('Controller groups start collapsed', visible_ops == 0, f'{visible_ops} endpoints visible')
    page.screenshot(path=os.path.join(shots, '1-start.png'))

    # Search jumps to an endpoint and opens it
    page.keyboard.press('Control+k')
    page.wait_for_timeout(200)
    check('Ctrl+K opens the search', page.is_visible('#cd-search'))
    page.keyboard.type('ready')
    page.wait_for_timeout(200)
    page.keyboard.press('Enter')
    try:
        page.wait_for_function("""() => [...document.querySelectorAll('#swagger-ui .opblock.opblock-put')]
            .some(e => e.classList.contains('is-open') && e.offsetHeight > 0)""", timeout=5000)
        check('Search opens the endpoint (group expanded, endpoint open)', True)
    except Exception as e:
        check('Search opens the endpoint (group expanded, endpoint open)', False, 'PUT /ready not open and visible')
    page.screenshot(path=os.path.join(shots, '2-search.png'))

    # Tag bar / launcher navigation opens a collapsed group
    page.evaluate("document.querySelector('#cd-tagbar button[data-tag=\"menu\"]').click()")
    try:
        page.wait_for_function("""() => { const h = [...document.querySelectorAll('#swagger-ui .opblock-tag')].find(e => e.getAttribute('data-tag') === 'menu');
            return h && h.closest('.opblock-tag-section').querySelectorAll('.opblock').length > 0
                && [...h.closest('.opblock-tag-section').querySelectorAll('.opblock')].some(o => o.offsetHeight > 0); }""", timeout=5000)
        check('Tag bar opens a collapsed group', True)
    except Exception:
        check('Tag bar opens a collapsed group', False)

    # Authorize button in the header opens Swagger UI's dialog
    check('Authorize button is shown for a secured API', page.is_visible('#cd-auth'))
    page.click('#cd-auth')
    try:
        page.wait_for_selector('#swagger-ui .dialog-ux', state='visible', timeout=3000)
        check('Authorize opens the dialog', True)
    except Exception:
        check('Authorize opens the dialog', False)
    page.screenshot(path=os.path.join(shots, '3-authorize.png'))
    page.keyboard.press('Escape')
    page.evaluate("(() => { const c = document.querySelector('#swagger-ui .dialog-ux .close-modal'); if (c) c.click(); })()")

    # Animation modes
    page.evaluate("(() => { CalendocDemo.state.date = '2026-12-20'; return Calendoc.refresh('auto'); })()")
    page.wait_for_timeout(600)
    page.click('#cd-anim button[data-mode="header"]')
    page.wait_for_timeout(300)
    check('Header mode draws inside the header', page.evaluate("!!document.querySelector('.cd-header .cd-effects-canvas')"))
    page.click('#cd-anim button[data-mode="off"]')
    page.wait_for_timeout(300)
    check('Off mode removes animations', page.evaluate("!document.querySelector('.cd-effects-canvas')"))

    # springdoc with one GroupedOpenApi sends only "urls"; the page must still load it
    page.goto('file://' + page_file + '?groups=1')
    try:
        page.wait_for_selector('#swagger-ui .opblock-tag', timeout=20000)
        check('A single springdoc group loads', True)
    except Exception as e:
        check('A single springdoc group loads', False, str(e))

    check('No JavaScript errors', not errors, '; '.join(errors[:3]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f'\n{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)
