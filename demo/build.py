#!/usr/bin/env python3
"""Builds docs/demo/index.html: a single-file Calendoc demo running on real Swagger UI (from jsDelivr).

Usage:  python3 demo/build.py            (from the project root)
Refresh demo/themes.json first with DemoThemesExport if you changed BuiltInThemes.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'src/main/resources/calendoc/assets')
TEMPLATE = os.path.join(ROOT, 'src/main/resources/calendoc/index.html')
SWAGGER_VERSION = '5.32.5'
SWAGGER = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@' + SWAGGER_VERSION


def read(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


def build(out_path, swagger_js=None, swagger_preset=None, swagger_css=None, swagger_version=None):
    swagger = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@' + (swagger_version or SWAGGER_VERSION)
    html = read(TEMPLATE)
    body = re.search(r'<body[^>]*>(.*?)<script', html, re.S).group(1)
    themes = read(ROOT, 'demo/themes.json')
    spec = read(ROOT, 'demo/spec.json')
    js = lambda name: read(ASSETS, name).replace('</script', '<\\/script')
    head_css = ('<style>' + swagger_css + '</style>') if swagger_css else \
        '<link rel="stylesheet" href="' + swagger + '/swagger-ui.css">'
    swagger_scripts = ('<script>' + swagger_js + '</script><script>' + (swagger_preset or '') + '</script>') if swagger_js else \
        '<script src="' + swagger + '/swagger-ui-bundle.js"></script>\n<script src="' + swagger + '/swagger-ui-standalone-preset.js"></script>'
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Calendoc demo · Corner Café API</title>
<meta name="claude:search" content="Interactive demo of Calendoc, a calendar-aware Swagger UI theme for Spring Boot. Shows a sample coffee shop API whose docs change with the date: seasons, Christmas, New Year, national days and more, each with its own logo and animation. A panel lets you time-travel to any date, pin a theme and switch animations between full page, header only and off.">
<link rel="icon" href="data:,">
{head_css}
<style>{read(ASSETS, 'calendoc.css')}</style>
<style>{read(ROOT, 'demo/panel.css')}</style>
</head>
<body data-base="demo">
{body.replace('{{title}}', 'Corner Café API').replace('{{base}}', 'demo')}
{swagger_scripts}
<script>window.CALENDOC_DEMO_THEMES = {themes};
window.CALENDOC_DEMO_SPEC = {spec};</script>
<script>{read(ROOT, 'demo/shim.js')}</script>
<script>{js('emblems.js')}</script>
<script>{js('hero.js')}</script>
<script>{js('effects.js')}</script>
<script>{js('calendoc.js')}</script>
<script>{read(ROOT, 'demo/panel.js')}</script>
</body>
</html>
"""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(page)
    print('Wrote', out_path, len(page) // 1024, 'KB')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--stub':
        # offline preview with a stand-in Swagger UI (for screenshots without network)
        build(sys.argv[2], read(sys.argv[3]), '', read(sys.argv[4]))
    elif len(sys.argv) > 1 and sys.argv[1] == '--swagger-version':
        # e.g. --swagger-version 5.17.14 build/ui/index.html   (used by the UI compatibility workflow)
        build(sys.argv[3], swagger_version=sys.argv[2])
    else:
        build(os.path.join(ROOT, 'docs/demo/index.html'))
