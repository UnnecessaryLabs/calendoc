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
            '<path d="M18 80 h84 l-6 9 6 9 h-84 l6 -9 z" fill="#ffffff"/>' +
            '<text x="60" y="94" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="12.5" font-weight="800" fill="#c8102e" letter-spacing=".5">' + label + '</text>',
            '#ffffff');
    }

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
