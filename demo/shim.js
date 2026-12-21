/*
 * Demo backend: answers the requests the Calendoc page would send to a Spring Boot app.
 * The theme logic mirrors io.github.unnecessarylabs.calendoc.theme.ThemeResolver.
 */
(function () {
    'use strict';
    var THEMES = window.CALENDOC_DEMO_THEMES;
    var SPEC = window.CALENDOC_DEMO_SPEC;

    var G = 'https://fonts.googleapis.com/css2?display=swap&family=';
    var FONTS = {
        system: { family: null, monoFamily: null, cssUrl: null },
        inter: { family: '"Inter", system-ui, sans-serif', monoFamily: '"JetBrains Mono", ui-monospace, monospace',
            cssUrl: G + 'Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600' },
        jakarta: { family: '"Plus Jakarta Sans", system-ui, sans-serif', monoFamily: '"JetBrains Mono", ui-monospace, monospace',
            cssUrl: G + 'Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600' },
        plex: { family: '"IBM Plex Sans", system-ui, sans-serif', monoFamily: '"IBM Plex Mono", ui-monospace, monospace',
            cssUrl: G + 'IBM+Plex+Sans:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600' },
        nunito: { family: '"Nunito", system-ui, sans-serif', monoFamily: '"Fira Code", ui-monospace, monospace',
            cssUrl: G + 'Nunito:wght@400;600;700;800&family=Fira+Code:wght@400;600' }
    };

    function iso(d) { return d.toISOString().slice(0, 10); }
    function todayIso() {
        var n = new Date();
        return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())).toISOString().slice(0, 10);
    }

    var demo = window.CalendocDemo = {
        state: {
            date: todayIso(),
            hemisphere: 'north',
            countries: ['TR', 'EUROPE', 'AMERICAS'],
            theme: 'auto',
            animation: 'full',
            font: 'system',
            links: true
        }
    };

    // ---------- date rules (same semantics as DateRule) ----------
    function md(d) { return (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
    function parseMd(s) { var p = s.split('-'); return parseInt(p[0], 10) * 100 + parseInt(p[1], 10); }
    function nthAnchor(year, r) {
        var first = new Date(Date.UTC(year, r.month - 1, 1));
        var jsDow = r.dayOfWeek % 7; // ISO 1..7 -> JS 0..6
        if (r.ordinal === -1) {
            var last = new Date(Date.UTC(year, r.month, 0));
            last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() - jsDow + 7) % 7));
            return last;
        }
        var d = new Date(first);
        d.setUTCDate(1 + ((jsDow - first.getUTCDay() + 7) % 7) + (r.ordinal - 1) * 7);
        return d.getUTCMonth() === r.month - 1 ? d : null;
    }
    function matches(rule, date) {
        if (rule.type === 'observed') {
            for (var oy = -1; oy <= 1; oy++) {
                var p = rule.day.split('-');
                var d = new Date(Date.UTC(date.getUTCFullYear() + oy, p[0] - 1, +p[1]));
                if (d.getUTCMonth() !== p[0] - 1) continue; // Feb 29 in a common year
                if ((d.getUTCDay() || 7) === rule.ifOn) d.setUTCDate(d.getUTCDate() + rule.shift);
                if (d.getTime() === date.getTime()) return true;
            }
            return false;
        }
        if (rule.type === 'fixed') {
            var m = md(date), from = parseMd(rule.from), to = parseMd(rule.to);
            return from <= to ? (m >= from && m <= to) : (m >= from || m <= to);
        }
        for (var y = -1; y <= 1; y++) {
            var a = nthAnchor(date.getUTCFullYear() + y, rule);
            if (!a) continue;
            var start = a.getTime() - rule.before * 864e5, end = a.getTime() + rule.after * 864e5;
            if (date.getTime() >= start && date.getTime() <= end) return true;
        }
        return false;
    }
    function length(rule) {
        if (rule.type === 'observed') return 1;
        if (rule.type !== 'fixed') return rule.before + rule.after + 1;
        var d0 = new Date(Date.UTC(2024, 0, 1));
        var doy = function (s) { var p = s.split('-'); return (Date.UTC(2024, p[0] - 1, p[1]) - d0) / 864e5 + 1; };
        var a = doy(rule.from), b = doy(rule.to);
        return b >= a ? b - a + 1 : 366 - a + b + 1;
    }

    // same groups as io.github.unnecessarylabs.calendoc.theme.Region
    var REGIONS = {
        EUROPE: ['AT', 'BE', 'CH', 'DE', 'DK', 'ES', 'FI', 'FR', 'GB', 'GR', 'IE', 'IT', 'NL', 'NO', 'PL', 'PT', 'SE'],
        NORTH_AMERICA: ['CA', 'MX', 'US'],
        SOUTH_AMERICA: ['AR', 'BR'],
        LATIN_AMERICA: ['AR', 'BR', 'MX'],
        AMERICAS: ['AR', 'BR', 'CA', 'MX', 'US']
    };
    function enabledCountries() {
        var out = {}, all = false;
        demo.state.countries.forEach(function (e) {
            var k = String(e).toUpperCase().replace(/[- ]/g, '_');
            if (k === 'ALL') all = true;
            else if (REGIONS[k]) REGIONS[k].forEach(function (c) { out[c] = true; });
            else out[k] = true;
        });
        return function (c) { return all || !!out[c]; };
    }
    function active() {
        var on = enabledCountries();
        return THEMES.filter(function (t) { return !t.country || on(t.country); });
    }
    function season(date, list) {
        var d = new Date(date);
        if (demo.state.hemisphere === 'south') d.setUTCMonth(d.getUTCMonth() + 6);
        var seasons = list.filter(function (t) { return t.kind === 'season'; });
        return seasons.filter(function (t) { return matches(t.rule, d); })[0] || seasons[0];
    }
    function effectsOf(h, s) {
        var out = [];
        h.effects.forEach(function (e) {
            (e === 'season' ? s.effects : [e]).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
        });
        return out;
    }
    function resolve(date, pinned) {
        var list = active();
        var s = season(date, list);
        var h = null;
        if (pinned) {
            var p = list.filter(function (t) { return t.id === pinned; })[0];
            if (p && p.kind === 'season') return view(p, p.effects, p.palette, p.id, null);
            h = p || null;
        } else {
            list.filter(function (t) { return t.kind === 'holiday' && matches(t.rule, date); }).forEach(function (t) {
                if (!h || t.priority > h.priority || (t.priority === h.priority && length(t.rule) < length(h.rule))) h = t;
            });
        }
        if (!h) return view(s, s.effects, s.palette, s.id, null);
        return view(h, effectsOf(h, s), h.palette || s.palette, s.id, h.id);
    }
    function view(t, effects, palette, seasonId, holidayId) {
        return { id: t.id, name: t.name, palette: palette, effects: effects, season: seasonId, holiday: holidayId };
    }

    demo.config = function (requested) {
        var st = demo.state;
        var date = new Date(st.date + 'T00:00:00Z');
        var pin = requested && requested !== 'auto' ? requested : (st.theme !== 'auto' ? st.theme : null);
        return {
            title: SPEC.info.title,
            theme: resolve(date, pin),
            pinned: !!pin,
            themes: active().map(function (t) { return { id: t.id, name: t.name, kind: t.kind, country: t.country }; }),
            themeSwitcher: true,
            animation: st.animation,
            animationSwitcher: true,
            search: true,
            links: st.links ? [
                { type: 'teams', label: 'Teams channel', url: 'https://teams.microsoft.com/' },
                { type: 'email', label: 'Mail the team', url: 'mailto:hello@corner-cafe.example' },
                { type: 'github', label: 'Repository', url: 'https://github.com/UnnecessaryLabs/calendoc' }
            ] : [],
            serversBar: false,
            docExpansion: 'none',
            font: FONTS[st.font] || FONTS.system,
            swaggerConfigUrl: 'demo/swagger-config',
            swaggerUiBase: '',
            today: iso(date)
        };
    };
    demo.themes = THEMES;
    demo.isEnabled = function (country) { return enabledCountries()(country); };
    demo.fonts = FONTS;

    // ---------- fake backend ----------
    var realFetch = window.fetch.bind(window);
    function json(body) {
        return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('demo/config.json') === 0) {
            var q = url.split('?')[1] || '';
            var m = /(?:^|&)theme=([^&]+)/.exec(q);
            return json(demo.config(m ? decodeURIComponent(m[1]) : null));
        }
        if (url.indexOf('demo/swagger-config') === 0) {
            // ?groups=1 mimics springdoc with a single GroupedOpenApi: only "urls", no "url" or "spec"
            if (/[?&]groups=1/.test(location.search)) {
                return json({ urls: [{ url: 'demo/group-cafe.json', name: 'cafe' }], 'urls.primaryName': 'cafe', validatorUrl: null });
            }
            return json({ spec: SPEC, defaultModelsExpandDepth: 0, validatorUrl: null });
        }
        if (url.indexOf('demo/group-cafe.json') === 0) {
            return json(SPEC);
        }
        return realFetch(input, init);
    };
})();
