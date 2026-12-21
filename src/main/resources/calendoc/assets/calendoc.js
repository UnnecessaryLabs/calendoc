/* Calendoc page: loads the config, applies the theme, starts Swagger UI and wires up search and links. */
(function () {
    'use strict';

    var base = document.body.getAttribute('data-base') || '';
    var effects = (window.Calendoc && window.Calendoc.effects) || { start: function () {}, stop: function () {}, supported: function () { return false; } };
    var ui = null;
    var config = null;

    // ---------- small helpers ----------
    function makeStore(kind) {
        return {
            get: function (k) { try { return window[kind].getItem('calendoc.' + k); } catch (e) { return null; } },
            set: function (k, v) {
                try {
                    if (v == null) window[kind].removeItem('calendoc.' + k);
                    else window[kind].setItem('calendoc.' + k, v);
                } catch (e) { /* storage unavailable */ }
            }
        };
    }
    // A picked theme lasts for the browser session, so the date-based default comes back next time.
    var session = makeStore('sessionStorage');
    // The animation mode is a personal preference and is remembered.
    var store = makeStore('localStorage');
    var emblems = (window.Calendoc && window.Calendoc.emblems) || { forTheme: function () { return ''; } };
    function $(id) { return document.getElementById(id); }
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }
    function isMac() { return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent); }

    function loadConfig(themeId) {
        var q = themeId && themeId !== 'auto' ? '?theme=' + encodeURIComponent(themeId) : '';
        return fetch(base + '/config.json' + q, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
            .then(function (r) {
                if (!r.ok) throw new Error('Calendoc config failed: ' + r.status);
                return r.json();
            });
    }

    // ---------- theme ----------
    function applyTheme(cfg) {
        var p = cfg.theme.palette || {};
        var root = document.documentElement.style;
        var map = { primary: '--cd-primary', accent: '--cd-accent', background: '--cd-bg', surface: '--cd-surface', text: '--cd-text', header: '--cd-header' };
        Object.keys(map).forEach(function (k) { if (p[k]) root.setProperty(map[k], p[k]); });
        document.body.setAttribute('data-theme', cfg.theme.id);
        if (cfg.theme.season) document.body.setAttribute('data-season', cfg.theme.season);

        // theme logo in the header and on the hero card
        $('cd-emblem').innerHTML = emblems.forTheme(cfg.theme, cfg.today);
        paintHeroTheme();

        var picker = $('cd-theme-select');
        if (picker.options.length) {
            picker.value = cfg.pinned ? cfg.theme.id : 'auto';
            picker.options[0].textContent = autoLabel(cfg);
        }

        restartEffects();
    }

    function paintHeroTheme() {
        if (!config) return;
        var holder = $('cd-hero-emblem');
        if (holder) holder.innerHTML = emblems.forTheme(config.theme, config.today);
    }

    var fontLink = null;
    function applyFont(cfg) {
        var f = cfg.font || {};
        var root = document.documentElement.style;
        if (f.family) root.setProperty('--cd-font', f.family); else root.removeProperty('--cd-font');
        if (f.monoFamily) root.setProperty('--cd-mono', f.monoFamily); else root.removeProperty('--cd-mono');
        if (f.cssUrl && /^https:\/\//i.test(f.cssUrl)) {
            if (!fontLink) { fontLink = document.createElement('link'); fontLink.rel = 'stylesheet'; document.head.appendChild(fontLink); }
            if (fontLink.getAttribute('href') !== f.cssUrl) fontLink.href = f.cssUrl;
        }
        document.body.classList.toggle('cd-hide-servers', !cfg.serversBar);
    }

    function themeEffects() {
        return (config && config.theme.effects || []).filter(function (id) { return effects.supported(id); });
    }

    var MODES = ['full', 'header', 'off'];

    /** Visitor's choice when the switcher is allowed, otherwise the configured default. */
    function animationMode() {
        var fallback = MODES.indexOf(config.animation) >= 0 ? config.animation : 'full';
        if (!config.animationSwitcher) return fallback;
        var mine = store.get('animation');
        return MODES.indexOf(mine) >= 0 ? mine : fallback;
    }

    function restartEffects() {
        var ids = themeEffects();
        var mode = animationMode();
        var group = $('cd-anim');
        group.hidden = !config.animationSwitcher || effects.reducedMotion || ids.length === 0;
        Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
            b.setAttribute('aria-checked', String(b.getAttribute('data-mode') === mode));
        });
        effects.start(ids, (config.theme.palette || {}).effectColors || [],
            { mode: mode, header: document.querySelector('.cd-header') });
    }

    function wireAnimationSwitcher() {
        Array.prototype.forEach.call($('cd-anim').querySelectorAll('button'), function (b) {
            b.addEventListener('click', function () {
                store.set('animation', b.getAttribute('data-mode'));
                restartEffects();
            });
        });
    }

    /** The active theme's name lives here and nowhere else: the logo already shows it. */
    function autoLabel(cfg) {
        return cfg.pinned ? 'Auto (by date)' : 'Auto · ' + cfg.theme.name;
    }

    var regionNames = null;
    function countryName(code) {
        try {
            if (!regionNames && window.Intl && Intl.DisplayNames) regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
            return (regionNames && regionNames.of(code)) || code;
        } catch (e) { return code; }
    }

    function buildThemePicker(cfg) {
        var picker = $('cd-theme-picker');
        if (!cfg.themeSwitcher) { picker.hidden = true; return; }
        var select = $('cd-theme-select');
        select.textContent = '';
        select.appendChild(new Option(autoLabel(cfg), 'auto'));
        // Seasons, global special days, then one group per country (sorted by country name)
        var seasons = el('optgroup'), special = el('optgroup'), byCountry = {};
        seasons.label = 'Seasons';
        special.label = 'Special days';
        cfg.themes.forEach(function (t) {
            var opt = new Option(t.name, t.id);
            if (t.kind === 'season') seasons.appendChild(opt);
            else if (!t.country) special.appendChild(opt);
            else (byCountry[t.country] = byCountry[t.country] || []).push(opt);
        });
        select.appendChild(seasons);
        if (special.children.length) select.appendChild(special);
        Object.keys(byCountry).map(function (code) { return { code: code, name: countryName(code) }; })
            .sort(function (a, b) { return a.name.localeCompare(b.name); })
            .forEach(function (c) {
                var g = el('optgroup');
                g.label = c.name;
                byCountry[c.code].forEach(function (o) { g.appendChild(o); });
                select.appendChild(g);
            });
        select.value = cfg.pinned ? cfg.theme.id : 'auto';
        picker.hidden = false;

        select.onchange = function () {
            var v = select.value;
            session.set('theme', v === 'auto' ? null : v);
            refresh(v);
        };
    }

    // ---------- links ----------
    var ICONS = {
        chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
        mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        code: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        book: '<svg viewBox="0 0 24 24"><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    var ICON_FOR = { teams: 'chat', slack: 'chat', chat: 'chat', email: 'mail', mail: 'mail', github: 'code', gitlab: 'code', repo: 'code', docs: 'book', wiki: 'book' };

    function buildLinks(cfg) {
        var box = $('cd-links');
        box.textContent = '';
        (cfg.links || []).forEach(function (l) {
            var a = el('a', 'cd-link');
            a.href = l.url; // already restricted to http(s)/mailto on the server
            if (!/^mailto:/i.test(l.url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
            a.title = l.label;
            a.innerHTML = ICONS[ICON_FOR[l.type] || 'link'];
            a.firstChild.setAttribute('aria-hidden', 'true');
            a.appendChild(el('span', null, l.label));
            box.appendChild(a);
        });
    }

    // ---------- Swagger UI ----------
    function startSwagger(cfg) {
        return fetch(cfg.swaggerConfigUrl, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : {}; })
            .catch(function () { return {}; })
            .then(function (sc) {
                var opts = Object.assign({}, sc);
                delete opts.configUrl;
                if (!opts.spec && !opts.url && !(opts.urls && opts.urls.length)) {
                    opts.url = cfg.swaggerConfigUrl.replace(/\/swagger-config$/, '');
                }
                // With a single group (one GroupedOpenApi bean, or one springdoc.swagger-ui.urls entry) springdoc
                // sends only "urls". Only the multi-API top bar loads "urls", so hand that one URL over directly.
                if (!opts.spec && !opts.url && opts.urls && opts.urls.length === 1) {
                    opts.url = opts.urls[0].url;
                    delete opts.urls;
                    delete opts['urls.primaryName'];
                }
                // groups start collapsed unless springdoc's own doc-expansion says otherwise
                if (!opts.docExpansion) opts.docExpansion = cfg.docExpansion || 'none';
                var multi = opts.urls && opts.urls.length > 1;
                Object.assign(opts, {
                    dom_id: '#swagger-ui',
                    deepLinking: true,
                    presets: [window.SwaggerUIBundle.presets.apis, window.SwaggerUIStandalonePreset],
                    plugins: [window.SwaggerUIBundle.plugins.DownloadUrl],
                    layout: multi ? 'StandaloneLayout' : 'BaseLayout'
                });
                opts.onComplete = function () { buildHero(); watchSpec(); };
                ui = window.SwaggerUIBundle(opts);
                window.ui = ui;
            });
    }

    // ---------- hero, launcher, authorize ----------
    var hero = (window.Calendoc && window.Calendoc.hero) || null;
    var lastSpec = null;

    function currentSpec() {
        try { return ui.specSelectors.specJson().toJS(); } catch (e) { return null; }
    }

    function buildHero() {
        var spec = currentSpec();
        if (!spec || !hero) return;
        lastSpec = ui.specSelectors.specJson();
        var md = hero.render(spec, {
            title: config && config.title,
            search: config && config.search,
            openSearch: function (q) { openSearch(q); },
            openTag: openTag
        });
        paintHeroTheme();
        var auth = $('cd-auth');
        if (auth) auth.hidden = !md.secured;
        tagInfo = {};
        md.tags.forEach(function (t) { tagInfo[t.name] = t; });
        decorateTags();
        watchTags();
    }

    // ---------- tag sections as cards ----------
    var tagInfo = {};
    var METHOD_COLORS = { get: '#61affe', post: '#49cc90', put: '#fca130', patch: '#50e3c2', 'delete': '#f93e3e', head: '#9012fe', options: '#0d5aa7', trace: '#9012fe' };

    function mixGradient(t) {
        var total = 0, stops = [], at = 0;
        Object.keys(METHOD_COLORS).forEach(function (m) { total += t.methods[m] || 0; });
        if (!total) return 'none';
        Object.keys(METHOD_COLORS).forEach(function (m) {
            var n = t.methods[m] || 0;
            if (!n) return;
            var end = at + n / total * 100;
            stops.push(METHOD_COLORS[m] + ' ' + at.toFixed(2) + '% ' + end.toFixed(2) + '%');
            at = end;
        });
        return 'linear-gradient(90deg,' + stops.join(',') + ')';
    }

    /** Adds the initial, the per-method counts and the method strip to each tag section. Idempotent. */
    function decorateTags() {
        document.querySelectorAll('#swagger-ui .opblock-tag').forEach(function (h) {
            var name = h.getAttribute('data-tag') || (h.id || '').replace(/^operations-tag-/, '');
            var t = tagInfo[name] || tagInfo[name.replace(/_/g, ' ')];
            if (!t) return;
            h.setAttribute('data-cd-initial', name.charAt(0).toUpperCase());
            if (!h.querySelector(':scope > .cd-tag-mix')) {
                var mix = document.createElement('span');
                mix.className = 'cd-tag-mix';
                mix.setAttribute('aria-label', t.count + (t.count === 1 ? ' endpoint' : ' endpoints'));
                Object.keys(METHOD_COLORS).forEach(function (m) {
                    if (!t.methods[m]) return;
                    var chip = el('span', 'cd-mdot cd-m-' + m, m.toUpperCase() + ' ' + t.methods[m]);
                    chip.setAttribute('aria-hidden', 'true');
                    mix.appendChild(chip);
                });
                var btn = h.querySelector(':scope > button');
                h.insertBefore(mix, btn || null);
            }
            var section = h.closest('.opblock-tag-section');
            if (section && !section.style.getPropertyValue('--cd-mix')) section.style.setProperty('--cd-mix', mixGradient(t));
        });
    }

    var tagObserver = null;
    function watchTags() {
        if (tagObserver || !window.MutationObserver) return;
        var pending = false;
        tagObserver = new MutationObserver(function () {
            if (pending) return;
            pending = true;
            requestAnimationFrame(function () { pending = false; decorateTags(); });
        });
        tagObserver.observe($('swagger-ui'), { childList: true, subtree: true });
    }

    /** Rebuilds the hero when another API group is picked. */
    function watchSpec() {
        if (!ui.getStore) return;
        ui.getStore().subscribe(function () {
            var s2 = ui.specSelectors.specJson();
            if (s2 !== lastSpec && s2 && s2.size) setTimeout(buildHero, 0);
        });
    }

    function tagHeader(name) {
        var all = document.querySelectorAll('.swagger-ui .opblock-tag');
        for (var i = 0; i < all.length; i++) {
            var t = all[i].getAttribute('data-tag') || (all[i].id || '').replace(/^operations-tag-/, '');
            if (t === name || t === name.replace(/\s/g, '_')) return all[i];
        }
        return null;
    }

    function openTag(name) {
        try { ui.layoutActions.show(['operations-tag', name], true); } catch (e) { /* older swagger-ui */ }
        waitFor(function () { return tagHeader(name); }, 1500).then(function (h) {
            if (!h) return;
            if (h.getAttribute('data-is-open') === 'false') h.click();
            h.scrollIntoView({ behavior: effects.reducedMotion ? 'auto' : 'smooth', block: 'start' });
            h.classList.remove('cd-flash'); void h.offsetWidth; h.classList.add('cd-flash');
        });
    }

    function wireAuthorize() {
        var b = $('cd-auth');
        if (!b) return;
        b.addEventListener('click', function () {
            var real = document.querySelector('.swagger-ui .auth-wrapper .btn.authorize');
            if (real) real.click();
        });
        // mirror the lock state of Swagger UI's own button
        setInterval(function () {
            var real = document.querySelector('.swagger-ui .auth-wrapper .btn.authorize');
            if (real) b.classList.toggle('cd-locked', real.classList.contains('locked'));
        }, 1000);
    }

    // ---------- endpoint search ----------
    var METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'];
    var index = [];
    var results = [];
    var selected = 0;

    function buildIndex() {
        index = [];
        if (!ui) return;
        var spec;
        try { spec = ui.specSelectors.specJson().toJS(); } catch (e) { return; }
        var paths = spec.paths || {};
        Object.keys(paths).forEach(function (path) {
            var item = paths[path] || {};
            METHODS.forEach(function (m) {
                var op = item[m];
                if (!op) return;
                var tag = (op.tags && op.tags[0]) || 'default';
                var entry = {
                    method: m, path: path, tag: tag,
                    summary: op.summary || op.description || '',
                    operationId: op.operationId || '',
                    deprecated: !!op.deprecated
                };
                entry.hay = (m + ' ' + path + ' ' + entry.summary + ' ' + entry.operationId + ' ' + (op.tags || []).join(' ')).toLowerCase();
                index.push(entry);
            });
        });
    }

    function search(query) {
        var tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
        if (!tokens.length) return index.slice(0, 50);
        var scored = [];
        index.forEach(function (e) {
            var score = 0;
            for (var i = 0; i < tokens.length; i++) {
                var t = tokens[i];
                if (e.hay.indexOf(t) < 0) return;
                if (e.method === t) score += 5;
                else if (e.path.toLowerCase().indexOf(t) >= 0) score += 3;
                else if (e.summary.toLowerCase().indexOf(t) >= 0) score += 2;
                else score += 1;
            }
            if (e.deprecated) score -= 1;
            scored.push({ e: e, s: score });
        });
        scored.sort(function (a, b) { return b.s - a.s || a.e.path.localeCompare(b.e.path); });
        return scored.slice(0, 50).map(function (x) { return x.e; });
    }

    function highlight(text, tokens) {
        var frag = document.createDocumentFragment();
        if (!tokens.length) { frag.appendChild(document.createTextNode(text)); return frag; }
        var escaped = tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
        var re = new RegExp('(' + escaped.join('|') + ')', 'ig');
        text.split(re).forEach(function (part, i) {
            frag.appendChild(i % 2 ? el('mark', null, part) : document.createTextNode(part));
        });
        return frag;
    }

    function render(query) {
        var list = $('cd-search-results');
        var tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
        results = search(query);
        selected = 0;
        list.textContent = '';
        if (!results.length) {
            list.appendChild(el('li', 'cd-empty', index.length ? 'No endpoint matches "' + query + '"' : 'The API description is still loading...'));
            return;
        }
        results.forEach(function (r, i) {
            var li = el('li');
            li.id = 'cd-r-' + i;
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', String(i === 0));
            li.appendChild(el('span', 'cd-method cd-m-' + r.method, r.method.toUpperCase()));
            var p = el('span', 'cd-path' + (r.deprecated ? ' cd-deprecated' : ''));
            p.appendChild(highlight(r.path, tokens));
            li.appendChild(p);
            var s = el('span', 'cd-summary');
            s.appendChild(highlight((r.summary ? r.summary + ' · ' : '') + r.tag, tokens));
            li.appendChild(s);
            li.addEventListener('mousemove', function () { select(i); });
            li.addEventListener('click', function () { open(r); });
            list.appendChild(li);
        });
        $('cd-search-input').setAttribute('aria-activedescendant', 'cd-r-0');
    }

    function select(i) {
        if (!results.length) return;
        selected = (i + results.length) % results.length;
        var items = $('cd-search-results').children;
        for (var k = 0; k < items.length; k++) items[k].setAttribute('aria-selected', String(k === selected));
        var cur = items[selected];
        if (cur) {
            cur.scrollIntoView({ block: 'nearest' });
            $('cd-search-input').setAttribute('aria-activedescendant', cur.id);
        }
    }

    function findOperation(entry) {
        var blocks = document.querySelectorAll('.opblock.opblock-' + entry.method);
        for (var i = 0; i < blocks.length; i++) {
            var pathEl = blocks[i].querySelector('.opblock-summary-path');
            if (!pathEl) continue;
            var p = pathEl.getAttribute('data-path') || pathEl.textContent.replace(/​/g, '').trim();
            if (p === entry.path) return blocks[i];
        }
        return null;
    }

    function waitFor(fn, timeout) {
        return new Promise(function (resolve) {
            var start = Date.now();
            (function poll() {
                var v = fn();
                if (v || Date.now() - start > timeout) resolve(v);
                else setTimeout(poll, 50);
            })();
        });
    }

    function open(entry) {
        closeSearch();
        try { ui.layoutActions.show(['operations-tag', entry.tag], true); } catch (e) { /* older swagger-ui */ }
        waitFor(function () { return findOperation(entry); }, 1500).then(function (block) {
            if (!block) return;
            block.scrollIntoView({ behavior: effects.reducedMotion ? 'auto' : 'smooth', block: 'start' });
            if (!block.classList.contains('is-open')) {
                var btn = block.querySelector('.opblock-summary-control') || block.querySelector('.opblock-summary');
                if (btn) btn.click();
            }
            block.classList.remove('cd-flash');
            void block.offsetWidth; // restart the animation
            block.classList.add('cd-flash');
        });
    }

    var lastFocus = null;
    function openSearch(prefill) {
        if (!config || !config.search) return;
        buildIndex();
        lastFocus = document.activeElement;
        $('cd-search').hidden = false;
        var input = $('cd-search-input');
        input.value = typeof prefill === 'string' ? prefill : '';
        render(input.value);
        input.focus();
    }
    function closeSearch() {
        $('cd-search').hidden = true;
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function wireSearch() {
        var input = $('cd-search-input');
        $('cd-shortcut').textContent = isMac() ? '⌘ K' : 'Ctrl K';
        $('cd-search-open').addEventListener('click', function () { openSearch(''); });
        $('cd-search').addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeSearch(); });
        input.addEventListener('input', function () { render(input.value); });
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); select(selected + 1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); select(selected - 1); }
            else if (e.key === 'Enter') { e.preventDefault(); if (results[selected]) open(results[selected]); }
            else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
        });
        document.addEventListener('keydown', function (e) {
            var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
            if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                if ($('cd-search').hidden) openSearch(''); else closeSearch();
            } else if (e.key === '/' && !typing && $('cd-search').hidden) {
                e.preventDefault();
                openSearch('');
            }
        });
    }

    /** Reloads the config (optionally with a theme id) and re-applies it. Used by the picker and the demo. */
    function refresh(themeId) {
        var keep = $('cd-theme-select').value;
        return loadConfig(themeId === undefined ? keep : themeId)
            .then(function (c) { config = c; applyFont(c); buildThemePicker(c); buildLinks(c); applyTheme(c); })
            .catch(console.error);
    }
    window.Calendoc = window.Calendoc || {};
    window.Calendoc.refresh = refresh;

    // ---------- boot ----------
    function boot() {
        var params = new URLSearchParams(window.location.search);
        var requested = params.get('theme') || session.get('theme');
        wireAnimationSwitcher();
        wireAuthorize();
        // let sticky bits sit right under the header, whatever its height
        var header = document.querySelector('.cd-header');
        var setH = function () { document.documentElement.style.setProperty('--cd-header-h', header.offsetHeight + 'px'); };
        setH();
        if (window.ResizeObserver) new ResizeObserver(setH).observe(header); else window.addEventListener('resize', setH);

        loadConfig(requested)
            .then(function (cfg) {
                config = cfg;
                applyFont(cfg);
                applyTheme(cfg);
                buildThemePicker(cfg);
                buildLinks(cfg);
                if (cfg.search) {
                    $('cd-search-open').hidden = false;
                    wireSearch();
                }
                return startSwagger(cfg);
            })
            .catch(function (err) {
                console.error(err);
                var main = $('swagger-ui');
                main.textContent = '';
                main.appendChild(el('p', null, 'Calendoc could not load its configuration. Check the browser console.'));
            });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
