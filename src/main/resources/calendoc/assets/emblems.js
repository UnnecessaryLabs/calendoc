/*
 * Calendoc emblems: one original badge-style logo per theme (SVG, viewBox 0 0 120 120).
 * Drawn for dark backgrounds (header bar and hero card). Unknown themes fall back to their season,
 * then to a calendar.
 */
(function () {
    'use strict';

    function badge(inner, ring) {
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
            '<circle cx="60" cy="60" r="56" fill="rgba(255,255,255,0.12)" stroke="' + (ring || 'rgba(255,255,255,0.55)') + '" stroke-width="3"/>' +
            '<circle cx="60" cy="60" r="49" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" stroke-dasharray="2 4"/>' +
            inner + '</svg>';
    }

    function star(cx, cy, r, rot, fill) {
        var pts = [];
        for (var i = 0; i < 10; i++) {
            var rad = (i % 2 ? r * 0.42 : r);
            var a = (rot || -90) * Math.PI / 180 + i * Math.PI / 5;
            pts.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2));
        }
        return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
    }

    function snowflake() {
        var arm = '<g stroke="#ffffff" stroke-width="4" stroke-linecap="round">' +
            '<path d="M60 60 V22"/><path d="M60 34 l-9 -9 M60 34 l9 -9 M60 46 l-7 -7 M60 46 l7 -7"/></g>';
        var out = '';
        for (var i = 0; i < 6; i++) out += '<g transform="rotate(' + (i * 60) + ' 60 60)">' + arm + '</g>';
        return out + '<circle cx="60" cy="60" r="6" fill="#ffffff"/>';
    }

    // Turkish flag motif (crescent and star) with a date ribbon
    function trDay(label) {
        return badge(
            '<circle cx="60" cy="60" r="44" fill="#e30a17"/>' +
            '<circle cx="50" cy="52" r="21" fill="#ffffff"/>' +
            '<circle cx="55.5" cy="52" r="17" fill="#e30a17"/>' +
            star(79, 52, 10, -18, '#ffffff') +
            ribbon(label, '#c8102e'),
            '#ffffff');
    }

    // ---------- national-day badges: a flag motif in a circle with a date ribbon ----------
    var X0 = 16, W = 88; // the flag area behind the r=44 circle

    function ribbon(label, color) {
        // the ribbon's straight part is ~72 units wide: shrink long labels so they never touch its ends
        var n = label.length;
        var size = n <= 6 ? 12.5 : n <= 8 ? 11 : n <= 10 ? 9.5 : n <= 12 ? 8.2 : 7.4;
        return '<path d="M18 80 h84 l-6 9 6 9 h-84 l6 -9 z" fill="#ffffff"/>' +
            '<text x="60" y="93.5" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="' + size +
            '" font-weight="800" fill="' + color + '" letter-spacing=".2">' + label + '</text>';
    }
    function flagBadge(flagSvg, label, color) {
        return badge('<clipPath id="cd-flag-clip"><circle cx="60" cy="60" r="44"/></clipPath>' +
            '<g clip-path="url(#cd-flag-clip)">' + flagSvg + '</g>' +
            '<circle cx="60" cy="60" r="44" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="1"/>' +
            (label ? ribbon(label, color) : ''), '#ffffff');
    }
    function rect(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
    function V(a, b, c) { var w = W / 3; return rect(X0, X0, w + .5, W, a) + rect(X0 + w, X0, w + .5, W, b) + rect(X0 + 2 * w, X0, w, W, c); }
    function H(a, b, c, ratio) {
        var r = ratio || [1, 1, 1], t = r[0] + r[1] + r[2], h1 = W * r[0] / t, h2 = W * r[1] / t;
        return rect(X0, X0, W, h1 + .5, a) + rect(X0, X0 + h1, W, h2 + .5, b) + rect(X0, X0 + h1 + h2, W, W - h1 - h2, c);
    }
    function nordic(bg, cross, inner) {
        return rect(X0, X0, W, W, bg) + rect(40, X0, 14, W, cross) + rect(X0, 50, W, 14, cross) +
            (inner ? rect(44, X0, 6, W, inner) + rect(X0, 54, W, 6, inner) : '');
    }
    function leaf(cx, cy, k, fill) {
        return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + k + ') translate(-60 -60)" d="M60 22 L68 42 L86 34 L80 54 L98 60 L80 68 L86 88 L66 78 L60 96 L54 78 L34 88 L40 68 L22 60 L40 54 L34 34 L52 42 Z" fill="' + fill + '"/>';
    }
    function burst(colors) {
        return [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a, i) {
            var c = colors[i % colors.length];
            return '<g transform="rotate(' + a + ' 60 50)"><path d="M60 38 V18" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>' +
                '<circle cx="60" cy="13" r="3" fill="' + c + '"/></g>';
        }).join('') + '<circle cx="60" cy="50" r="7" fill="' + colors[0] + '"/>';
    }
    function marigold() {
        var petals = '';
        for (var i = 0; i < 12; i++) petals += '<ellipse cx="60" cy="31" rx="8" ry="15" fill="' + (i % 2 ? '#f28c28' : '#ffb703') + '" transform="rotate(' + (i * 30) + ' 60 50)"/>';
        for (var j = 0; j < 8; j++) petals += '<ellipse cx="60" cy="38" rx="6" ry="10" fill="#e85d04" transform="rotate(' + (j * 45 + 22) + ' 60 50)"/>';
        return petals + '<circle cx="60" cy="50" r="7" fill="#7b2cbf"/>';
    }
    function shamrock() {
        var h = function (rot) {
            return '<path transform="rotate(' + rot + ' 60 50)" d="M60 50 C46 40 44 24 54 22 C58 21 60 25 60 28 C60 25 62 21 66 22 C76 24 74 40 60 50 Z" fill="#169b62"/>';
        };
        return h(0) + h(120) + h(240) + '<path d="M60 50 Q64 64 74 72" stroke="#0d6b42" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }

    var FLAGS = {
        'de-unity-day': flagBadge(H('#000000', '#dd0000', '#ffcc00'), '3. OKTOBER', '#000000'),
        'fr-bastille-day': flagBadge(V('#0055a4', '#ffffff', '#ef4135'), '14 JUILLET', '#0055a4'),
        'it-republic-day': flagBadge(V('#008c45', '#f4f5f0', '#cd212a'), '2 GIUGNO', '#008c45'),
        'es-national-day': flagBadge(H('#aa151b', '#f1bf00', '#aa151b', [1, 2, 1]), '12 OCTUBRE', '#aa151b'),
        'pt-portugal-day': flagBadge(rect(X0, X0, 36, W, '#046a38') + rect(X0 + 35, X0, W - 35, W, '#da291c') +
            '<circle cx="51" cy="54" r="10" fill="#ffe900" stroke="#ffffff" stroke-width="2"/>', '10 JUNHO', '#046a38'),
        'nl-kings-day': flagBadge(H('#ae1c28', '#ffffff', '#21468b') +
            '<path d="M44 58 L48 44 L54 52 L60 40 L66 52 L72 44 L76 58 Z" fill="#ff7f00" stroke="#ffffff" stroke-width="1.5"/>', 'KONINGSDAG', '#e66b00'),
        'be-national-day': flagBadge(V('#000000', '#fdda24', '#ef3340'), '21/07', '#000000'),
        'ie-st-patricks-day': badge('<circle cx="60" cy="60" r="44" fill="#ffffff"/>' + shamrock() + ribbon('17 MARCH', '#169b62'), '#ffffff'),
        'gb-bonfire-night': badge('<circle cx="60" cy="60" r="44" fill="#0b1640"/>' + burst(['#ffd166', '#ef476f', '#ffffff', '#f4a300']) + ribbon('5 NOV', '#012169'), '#ffffff'),
        'pl-constitution-day': flagBadge(H('#ffffff', '#ffffff', '#dc143c', [1, 0, 1]), '3 MAJA', '#dc143c'),
        'pl-independence-day': flagBadge(H('#ffffff', '#ffffff', '#dc143c', [1, 0, 1]), '11 LISTOPADA', '#dc143c'),
        'se-national-day': flagBadge(nordic('#006aa7', '#fecc02'), '6 JUNI', '#006aa7'),
        'no-constitution-day': flagBadge(nordic('#ba0c2f', '#ffffff', '#00205b'), '17. MAI', '#ba0c2f'),
        'dk-constitution-day': flagBadge(nordic('#c8102e', '#ffffff'), '5. JUNI', '#c8102e'),
        'fi-independence-day': flagBadge(nordic('#ffffff', '#002f6c'), '6.12.', '#002f6c'),
        'at-national-day': flagBadge(H('#c8102e', '#ffffff', '#c8102e'), '26. OKTOBER', '#c8102e'),
        'ch-national-day': flagBadge(rect(X0, X0, W, W, '#da291c') + rect(53, 34, 14, 40, '#ffffff') + rect(40, 47, 40, 14, '#ffffff'), '1.8.', '#da291c'),
        'gr-independence-day': flagBadge((function () {
            var out = '', h = W / 9;
            for (var i = 0; i < 9; i++) out += rect(X0, X0 + i * h, W, h + .5, i % 2 ? '#ffffff' : '#0d5eaf');
            return out + rect(X0, X0, 5 * h, 5 * h, '#0d5eaf') + rect(X0 + 2 * h, X0, h, 5 * h, '#ffffff') + rect(X0, X0 + 2 * h, 5 * h, h, '#ffffff');
        })(), '25 ΜΑΡΤΙΟΥ', '#0d5eaf'),
        'ca-canada-day': flagBadge(rect(X0, X0, 22, W, '#d80621') + rect(X0 + 22, X0, 44, W, '#ffffff') + rect(X0 + 66, X0, 22, W, '#d80621') +
            leaf(60, 54, 0.42, '#d80621'), 'JULY 1', '#d80621'),
        'mx-independence-day': flagBadge(V('#006847', '#ffffff', '#ce1126') + '<circle cx="60" cy="54" r="7" fill="#8c5a2b"/>', '16 SEPT', '#006847'),
        'mx-day-of-the-dead': badge('<circle cx="60" cy="60" r="44" fill="#2b1a3a"/>' + marigold() + ribbon('1–2 NOV', '#7b2cbf'), '#ffffff'),
        'br-independence-day': flagBadge(rect(X0, X0, W, W, '#009c3b') + '<polygon points="22,56 60,28 98,56 60,84" fill="#ffdf00"/>' +
            '<circle cx="60" cy="56" r="15" fill="#002776"/>', '7 SETEMBRO', '#009c3b'),
        'ar-may-revolution': flagBadge(H('#74acdf', '#ffffff', '#74acdf') + '<circle cx="60" cy="60" r="8" fill="#f6b40e"/>', '25 DE MAYO', '#2a6aa8'),
        'ar-independence-day': flagBadge(H('#74acdf', '#ffffff', '#74acdf') + '<circle cx="60" cy="60" r="8" fill="#f6b40e"/>', '9 DE JULIO', '#2a6aa8')
    };

    var E = {
        calendar: badge(
            '<rect x="30" y="34" width="60" height="54" rx="9" fill="none" stroke="#fff" stroke-width="5"/>' +
            '<path d="M30 50 h60 M45 26 v14 M75 26 v14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
            '<circle cx="60" cy="69" r="7" fill="#fff"/>'),

        winter: badge(snowflake()),

        spring: badge(
            '<path d="M60 96 C60 80 58 72 60 62" stroke="#7cc47f" stroke-width="4" fill="none" stroke-linecap="round"/>' +
            '<path d="M60 84 C48 84 40 76 40 70 C50 70 58 76 60 84 z" fill="#7cc47f"/>' +
            [0, 72, 144, 216, 288].map(function (a) {
                return '<ellipse cx="60" cy="34" rx="11" ry="16" fill="#f7b6cf" transform="rotate(' + a + ' 60 50)"/>';
            }).join('') +
            '<circle cx="60" cy="50" r="9" fill="#ffd166"/>'),

        summer: badge(
            '<circle cx="60" cy="52" r="20" fill="#ffd166"/>' +
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) {
                return '<path d="M60 22 v-8" stroke="#ffd166" stroke-width="4" stroke-linecap="round" transform="rotate(' + a + ' 60 52)"/>';
            }).join('') +
            '<path d="M14 78 q12 -10 23 0 t23 0 t23 0 t23 0 v24 h-92 z" fill="#4cc9f0"/>' +
            '<path d="M14 88 q12 -8 23 0 t23 0 t23 0 t23 0" stroke="#ffffff" stroke-width="3" fill="none" opacity=".8"/>' +
            '<path d="M70 84 l22 -30 q4 -4 3 3 l-17 31 z" fill="#f4a300" stroke="#fff" stroke-width="2"/>'),

        autumn: badge(
            '<path d="M60 22 L68 42 L86 34 L80 54 L98 60 L80 68 L86 88 L66 78 L60 96 L54 78 L34 88 L40 68 L22 60 L40 54 L34 34 L52 42 Z" fill="#e9893b"/>' +
            '<path d="M60 96 V44 M60 66 L76 56 M60 66 L44 56 M60 80 L72 74 M60 80 L48 74" stroke="#9c3d12" stroke-width="3" stroke-linecap="round" fill="none"/>'),

        christmas: badge(
            star(60, 24, 10, -90, '#ffd54f') +
            '<path d="M60 30 L80 56 H70 L88 78 H74 L94 98 H26 L46 78 H32 L50 56 H40 Z" fill="#2e9d5b"/>' +
            '<rect x="54" y="98" width="12" height="8" fill="#8d5a2b"/>' +
            '<circle cx="52" cy="62" r="3.4" fill="#ff5252"/><circle cx="70" cy="74" r="3.4" fill="#ffd54f"/>' +
            '<circle cx="46" cy="88" r="3.4" fill="#4fc3f7"/><circle cx="76" cy="90" r="3.4" fill="#ff5252"/>' +
            '<circle cx="60" cy="84" r="3.4" fill="#ffffff"/>' +
            '<path d="M44 70 Q60 78 74 66 M38 94 Q60 100 84 92" stroke="#ffffff" stroke-width="2" fill="none" opacity=".7"/>'),

        'new-year': badge(
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a, i) {
                var c = ['#ffd54f', '#ffffff', '#ff8a80'][i % 3];
                return '<g transform="rotate(' + a + ' 60 52)"><path d="M60 40 V18" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>' +
                    '<circle cx="60" cy="13" r="3" fill="' + c + '"/></g>';
            }).join('') +
            '<circle cx="60" cy="52" r="7" fill="#ffd54f"/>' +
            '<text class="cd-year" x="60" y="98" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="20" font-weight="800" fill="#ffffff">NEW YEAR</text>'),

        'valentines-day': badge(
            '<path d="M60 96 C24 72 22 50 32 38 C42 26 56 30 60 42 C64 30 78 26 88 38 C98 50 96 72 60 96 Z" fill="#ff4d7e"/>' +
            '<path d="M38 46 C42 38 50 38 52 44" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>'),

        'womens-day': badge(
            '<path d="M60 98 V62" stroke="#7cc47f" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M60 88 C70 76 82 74 86 76 C82 86 72 90 60 88 Z" fill="#7cc47f"/>' +
            '<path d="M40 34 C40 54 48 64 60 64 C72 64 80 54 80 34 L70 44 L60 28 L50 44 Z" fill="#d9a7ff"/>' +
            '<path d="M60 28 L60 64" stroke="#b57edc" stroke-width="2"/>'),

        'tr-childrens-day': trDay('23 NİSAN'),
        'tr-youth-day': trDay('19 MAYIS'),
        'tr-victory-day': trDay('30 AĞUSTOS'),
        'tr-republic-day': trDay('29 EKİM'),

        'tr-ataturk-commemoration': badge(
            '<text x="60" y="58" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#ffffff">10 KASIM</text>' +
            '<path d="M38 68 H82" stroke="rgba(255,255,255,.5)" stroke-width="1.5"/>' +
            '<text x="60" y="88" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="rgba(255,255,255,.85)">09.05</text>',
            'rgba(255,255,255,0.35)'),

        'us-independence-day': badge(
            '<circle cx="60" cy="60" r="44" fill="#1d3a8a"/>' +
            '<clipPath id="cd-us-clip"><circle cx="60" cy="60" r="44"/></clipPath>' +
            '<g clip-path="url(#cd-us-clip)">' +
            [72, 84, 96].map(function (y) { return '<rect x="0" y="' + y + '" width="120" height="6" fill="#c8102e"/>'; }).join('') +
            [78, 90].map(function (y) { return '<rect x="0" y="' + y + '" width="120" height="6" fill="#ffffff"/>'; }).join('') +
            '</g>' +
            star(60, 44, 22, -90, '#ffffff')),

        'us-thanksgiving': badge(
            '<path d="M60 34 q2 -10 10 -12" stroke="#5b8c3a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
            '<ellipse cx="44" cy="66" rx="18" ry="26" fill="#e67e22"/><ellipse cx="76" cy="66" rx="18" ry="26" fill="#e67e22"/>' +
            '<ellipse cx="60" cy="66" rx="16" ry="28" fill="#f39c3d"/>' +
            '<path d="M60 40 V92 M46 44 Q40 66 46 88 M74 44 Q80 66 74 88" stroke="#c0601a" stroke-width="2" fill="none"/>'),

        'us-halloween': badge(
            '<path d="M60 32 q1 -9 9 -11" stroke="#5b8c3a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
            '<ellipse cx="60" cy="66" rx="38" ry="30" fill="#f57c00"/>' +
            '<path d="M42 56 l8 -10 l8 10 z M62 56 l8 -10 l8 10 z" fill="#2b1838"/>' +
            '<path d="M38 72 q22 18 44 0 l-6 4 -5 -5 -5 6 -6 -6 -6 6 -5 -5 z" fill="#2b1838"/>')
    };

    /** @param today ISO date (yyyy-MM-dd) the theme was picked for */
    Object.keys(FLAGS).forEach(function (k) { E[k] = FLAGS[k]; });
    E['ca-thanksgiving'] = E['us-thanksgiving'];

    function forTheme(theme, today) {
        if (!theme) return E.calendar;
        var svg = E[theme.id] || E[theme.season] || E.calendar;
        if (theme.id === 'new-year') {
            // show the year that is starting
            var parts = String(today || '').split('-');
            var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10);
            if (!y) { var now = new Date(); y = now.getFullYear(); m = now.getMonth() + 1; }
            var year = m === 12 ? y + 1 : y;
            svg = svg.replace('>NEW YEAR<', '>' + year + '<');
        }
        return svg;
    }

    window.Calendoc = window.Calendoc || {};
    window.Calendoc.emblems = { all: E, forTheme: forTheme };
})();
