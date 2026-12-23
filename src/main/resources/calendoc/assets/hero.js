/*
 * Calendoc hero + launcher: a compact intro built from the OpenAPI document, followed by tag cards
 * that take you straight to the endpoints, and a sticky tag bar once you scroll past them.
 * Replaces Swagger UI's long info / servers block.
 */
(function () {
    'use strict';

    var METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'];

    // ---------------------------------------------------------------- tiny, safe Markdown
    function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function safeUrl(u) {
        u = String(u || '').trim();
        return /^(https?:|mailto:|#)/i.test(u) ? u : null;
    }
    function inline(text) {
        var codes = [];
        var s = esc(text).replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
        s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
            var u = safeUrl(url.replace(/&amp;/g, '&'));
            return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>' : label;
        });
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
        return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + codes[+i] + '</code>'; });
    }
    function markdown(src) {
        var lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
        var out = [], i = 0, para = [];
        function flush() { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } }
        while (i < lines.length) {
            var l = lines[i];
            var h = /^(#{1,4})\s+(.*)$/.exec(l);
            if (/^```/.test(l)) {
                flush(); var code = []; i++;
                while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
                i++; out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
            } else if (h) {
                flush(); out.push('<h4>' + inline(h[2]) + '</h4>'); i++;
            } else if (/^\s*[-*]\s+/.test(l)) {
                flush(); out.push('<ul>');
                while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) out.push('<li>' + inline(lines[i++].replace(/^\s*[-*]\s+/, '')) + '</li>');
                out.push('</ul>');
            } else if (/^\s*\d+[.)]\s+/.test(l)) {
                flush(); out.push('<ol>');
                while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) out.push('<li>' + inline(lines[i++].replace(/^\s*\d+[.)]\s+/, '')) + '</li>');
                out.push('</ol>');
            } else if (/^\s*\|/.test(l)) {
                flush(); var rows = [];
                while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
                out.push('<div class="cd-table"><table>');
                rows.forEach(function (r, k) {
                    if (/^\s*\|[\s:|-]+\|\s*$/.test(r)) return;
                    var cells = r.trim().replace(/^\||\|$/g, '').split('|');
                    var tag = k === 0 ? 'th' : 'td';
                    out.push('<tr>' + cells.map(function (c) { return '<' + tag + '>' + inline(c.trim()) + '</' + tag + '>'; }).join('') + '</tr>');
                });
                out.push('</table></div>');
            } else if (/^>\s?/.test(l)) {
                flush(); var q = [];
                while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
                out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>');
            } else if (!l.trim()) {
                flush(); i++;
            } else {
                para.push(l.trim()); i++;
            }
        }
        flush();
        return out.join('');
    }
    /** First paragraph as the lead; everything after it is "more". */
    function splitLead(src) {
        var text = String(src || '').trim();
        var m = /\n\s*\n/.exec(text);
        if (!m) return { lead: text, rest: '' };
        return { lead: text.slice(0, m.index), rest: text.slice(m.index).trim() };
    }

    // ---------------------------------------------------------------- model
    function model(spec) {
        var tagsMeta = {}, order = [];
        (spec.tags || []).forEach(function (t) { tagsMeta[t.name] = t; order.push(t.name); });
        var tags = {}, total = 0;
        Object.keys(spec.paths || {}).forEach(function (p) {
            METHODS.forEach(function (m) {
                var op = (spec.paths[p] || {})[m];
                if (!op) return;
                total++;
                var name = (op.tags && op.tags[0]) || 'default';
                if (!tags[name]) { tags[name] = { name: name, count: 0, methods: {}, ops: [] }; if (order.indexOf(name) < 0) order.push(name); }
                tags[name].count++;
                tags[name].methods[m] = (tags[name].methods[m] || 0) + 1;
                tags[name].ops.push({ method: m, path: p, summary: op.summary || '' });
            });
        });
        return {
            info: spec.info || {},
            version: spec.openapi || spec.swagger || '',
            secured: !!((spec.components && spec.components.securitySchemes && Object.keys(spec.components.securitySchemes).length) ||
                (spec.securityDefinitions && Object.keys(spec.securityDefinitions).length)),
            total: total,
            tags: order.filter(function (n) { return tags[n]; }).map(function (n) {
                var t = tags[n];
                t.description = (tagsMeta[n] && tagsMeta[n].description) || '';
                return t;
            })
        };
    }

    // ---------------------------------------------------------------- render
    function renderHero(el, md, opts) {
        var info = md.info, parts = splitLead(info.description);
        var pills = [];
        if (info.contact) {
            if (info.contact.email && safeUrl('mailto:' + info.contact.email)) pills.push('<a class="cd-pill" href="mailto:' + esc(info.contact.email) + '">' + esc(info.contact.name || info.contact.email) + '</a>');
            else if (safeUrl(info.contact.url)) pills.push('<a class="cd-pill" href="' + esc(info.contact.url) + '" target="_blank" rel="noopener noreferrer">' + esc(info.contact.name || 'Contact') + '</a>');
        }
        if (info.license && info.license.name) {
            pills.push(safeUrl(info.license.url)
                ? '<a class="cd-pill" href="' + esc(info.license.url) + '" target="_blank" rel="noopener noreferrer">' + esc(info.license.name) + '</a>'
                : '<span class="cd-pill">' + esc(info.license.name) + '</span>');
        }
        if (safeUrl(info.termsOfService)) pills.push('<a class="cd-pill" href="' + esc(info.termsOfService) + '" target="_blank" rel="noopener noreferrer">Terms</a>');

        el.innerHTML =
            '<div class="cd-hero-main">' +
            '<h2 class="cd-hero-title">' + esc(info.title || opts.title || 'API') +
            (info.version ? ' <span class="cd-chip">' + esc(/^v/i.test(info.version) ? info.version : 'v' + info.version) + '</span>' : '') + '</h2>' +
            '<div class="cd-hero-lead">' + markdown(parts.lead) + '</div>' +
            (parts.rest ? '<div class="cd-hero-more" id="cd-hero-more" hidden>' + markdown(parts.rest) + '</div>' : '') +
            ((parts.rest || pills.length) ? '<div class="cd-hero-foot">' +
                (parts.rest ? '<button type="button" class="cd-more" id="cd-more" aria-expanded="false" aria-controls="cd-hero-more">Read the full description</button>' : '') +
                pills.join('') + '</div>' : '') +
            '</div>' +
            '<div class="cd-hero-emblem" id="cd-hero-emblem" aria-hidden="true"></div>';

        var more = el.querySelector('#cd-more');
        if (more) more.addEventListener('click', function () {
            var box = el.querySelector('#cd-hero-more');
            box.hidden = !box.hidden;
            more.setAttribute('aria-expanded', String(!box.hidden));
            more.textContent = box.hidden ? 'Read the full description' : 'Show less';
        });
    }

    /** A short, meaningful search hint: a keyword from an endpoint summary, e.g. "menu". */
    function sampleQuery(md) {
        var stop = ['the', 'a', 'an', 'and', 'or', 'of', 'for', 'to', 'by', 'with', 'from', 'get', 'list', 'create',
            'update', 'delete', 'add', 'set', 'new', 'all', 'your', 'its', 'before', 'after', 'into', 'out'];
        for (var i = 0; i < md.tags.length; i++) {
            var ops = md.tags[i].ops;
            for (var j = 0; j < ops.length; j++) {
                var words = (ops[j].summary || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\s-]/g, ' ').split(/\s+/)
                    .filter(function (w) { return w.length > 3 && stop.indexOf(w) < 0; });
                if (words.length) return words[words.length - 1];
            }
        }
        var first = md.tags[0] && md.tags[0].ops[0];
        return first ? first.path.split('/').filter(Boolean).pop().replace(/[{}]/g, '') : 'get';
    }

    function renderLauncher(el, md, opts) {
        if (!md.tags.length) { el.hidden = true; document.body.classList.remove('cd-has-launcher'); return; }
        el.hidden = false;
        document.body.classList.toggle('cd-has-launcher', !!opts.search);
        el.innerHTML =
            '<div class="cd-launcher-head"><h3>' + md.tags.length + (md.tags.length === 1 ? ' area' : ' areas') +
            ' · ' + md.total + ' endpoints</h3>' +
            (opts.search ? '<label class="cd-launch-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
                '<input id="cd-launch-search" type="search" autocomplete="off" aria-label="Search endpoints" placeholder="Search endpoints…  try &quot;' + esc(sampleQuery(md)) + '&quot;">' +
                '<kbd>' + (/Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘ K' : 'Ctrl K') + '</kbd></label>' : '') +
            '</div>';

        var input = el.querySelector('#cd-launch-search');
        if (input) {
            input.addEventListener('input', function () { var v = input.value; input.value = ''; opts.openSearch(v); });
            input.addEventListener('focus', function () { if (!input.value) { input.blur(); opts.openSearch(''); } });
        }
    }

    function renderTagbar(el, md, opts, launcher) {
        el.innerHTML = '<div class="cd-tagbar-inner">' + md.tags.map(function (t) {
            return '<button type="button" data-tag="' + esc(t.name) + '">' + esc(t.name) + ' <span>' + t.count + '</span></button>';
        }).join('') + '</div>';
        el.querySelectorAll('button').forEach(function (b) {
            b.addEventListener('click', function () { opts.openTag(b.getAttribute('data-tag')); });
        });
        if (window.IntersectionObserver) {
            if (renderTagbar.io) renderTagbar.io.disconnect();
            // the sticky header covers the top of the viewport, so leave it out
            var headerH = (document.querySelector('.cd-header') || { offsetHeight: 54 }).offsetHeight;
            var io = renderTagbar.io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    var past = !e.isIntersecting && e.boundingClientRect.top < headerH;
                    el.classList.toggle('cd-show', past);
                    document.body.classList.toggle('cd-past-launcher', past);
                });
            }, { rootMargin: '-' + headerH + 'px 0px 0px 0px' });
            io.observe(launcher);
        }
    }

    /** Highlights the tag whose section is on screen. */
    function trackActive(tagbar) {
        if (!window.IntersectionObserver) return;
        if (trackActive.io) trackActive.io.disconnect();
        var io = trackActive.io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                var name = e.target.getAttribute('data-tag');
                tagbar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('cd-active', b.getAttribute('data-tag') === name); });
            });
        }, { rootMargin: '-120px 0px -60% 0px' });
        document.querySelectorAll('.swagger-ui .opblock-tag[data-tag]').forEach(function (h) { io.observe(h); });
    }

    window.Calendoc = window.Calendoc || {};
    window.Calendoc.hero = {
        markdown: markdown,
        model: model,
        render: function (spec, opts) {
            var md = model(spec);
            renderHero(document.getElementById('cd-hero'), md, opts);
            var launcher = document.getElementById('cd-launcher');
            renderLauncher(launcher, md, opts);
            var tagbar = document.getElementById('cd-tagbar');
            renderTagbar(tagbar, md, opts, launcher);
            setTimeout(function () { trackActive(tagbar); }, 300);
            return md;
        }
    };
})();
