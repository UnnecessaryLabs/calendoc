/* Demo control panel: time travel, hemisphere, countries, default theme and animation mode. */
(function () {
    'use strict';
    var demo = window.CalendocDemo;
    var st = demo.state;

    var JUMPS = [
        ['Today', null],
        ['Christmas', '12-20'], ['New Year', '12-31'], ["Valentine's", '02-14'], ["Women's Day", '03-08'],
        ['23 Nisan', '04-23'], ['19 Mayıs', '05-19'], ['30 Ağustos', '08-30'], ['29 Ekim', '10-29'], ['10 Kasım', '11-10'],
        ['4th of July', '07-04'], ['Halloween', '10-31'], ['Thanksgiving', 'thanksgiving'],
        ['14 juillet', '07-14'], ['Koningsdag', 'kingsday'], ['St Patrick', '03-17'], ['17. mai', '05-17'],
        ['Canada Day', '07-01'], ['Día de Muertos', '11-02'], ['7 de Setembro', '09-07'],
        ['Winter', '01-20'], ['Spring', '04-15'], ['Summer', '07-20'], ['Autumn', '10-05']
    ];

    function year() { return parseInt(st.date.slice(0, 4), 10); }
    function kingsDay(y) {
        var d = new Date(Date.UTC(y, 3, 27));
        if (d.getUTCDay() === 0) d.setUTCDate(26);
        return d.toISOString().slice(0, 10);
    }
    function thanksgiving(y) {
        var d = new Date(Date.UTC(y, 10, 1));
        d.setUTCDate(1 + ((4 - d.getUTCDay() + 7) % 7) + 21);
        return d.toISOString().slice(0, 10);
    }

    var panel = document.createElement('aside');
    panel.className = 'cdd-panel';
    panel.innerHTML =
        '<header><strong>Calendoc demo</strong><button type="button" class="cdd-collapse" aria-expanded="true" title="Hide panel">–</button></header>' +
        '<div class="cdd-body">' +
        '<label class="cdd-row"><span>Pretend today is</span><input type="date" id="cdd-date"></label>' +
        '<div class="cdd-chips" id="cdd-chips"></div>' +
        '<div class="cdd-row"><span>Theme</span><select id="cdd-theme"></select></div>' +
        '<div class="cdd-row"><span>Animations</span><div class="cdd-seg" id="cdd-anim">' +
        '<button data-v="full">Full page</button><button data-v="header">Header only</button><button data-v="off">Off</button></div></div>' +
        '<div class="cdd-row"><span>Font</span><select id="cdd-font">' +
        '<option value="system">System UI (default, no download)</option><option value="inter">Inter</option>' +
        '<option value="jakarta">Plus Jakarta Sans</option><option value="plex">IBM Plex Sans</option><option value="nunito">Nunito</option></select></div>' +
        '<div class="cdd-row"><span>Hemisphere</span><div class="cdd-seg" id="cdd-hemi"><button data-v="north">North</button><button data-v="south">South</button></div></div>' +
        '<div class="cdd-row"><span>National days</span><div class="cdd-seg cdd-multi" id="cdd-countries"><button data-v="TR">Türkiye</button><button data-v="EUROPE">Europe</button><button data-v="AMERICAS">Americas</button></div></div>' +
        '<details><summary>application.yml</summary><pre id="cdd-yaml"></pre><button type="button" id="cdd-copy">Copy</button></details>' +
        '</div>';
    document.body.appendChild(panel);

    var $ = function (id) { return document.getElementById(id); };

    JUMPS.forEach(function (j) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = j[0];
        b.addEventListener('click', function () {
            var now = new Date();
            if (!j[1]) st.date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
            else if (j[1] === 'thanksgiving') st.date = thanksgiving(year());
            else if (j[1] === 'kingsday') st.date = kingsDay(year());
            else st.date = year() + '-' + j[1];
            st.theme = 'auto';
            apply();
        });
        $('cdd-chips').appendChild(b);
    });

    function fillThemes() {
        var sel = $('cdd-theme');
        sel.textContent = '';
        sel.appendChild(new Option('Auto: by date (default)', 'auto'));
        demo.themes.forEach(function (t) {
            if (t.country && !demo.isEnabled(t.country)) return;
            sel.appendChild(new Option('Pinned: ' + t.name + (t.country ? ' (' + t.country + ')' : ''), t.id));
        });
        sel.value = st.theme;
    }

    function seg(id, get, set, multi) {
        var box = $(id);
        box.querySelectorAll('button').forEach(function (b) {
            b.type = 'button';
            b.addEventListener('click', function () { set(b.getAttribute('data-v')); apply(); });
        });
        return function () {
            box.querySelectorAll('button').forEach(function (b) {
                var v = b.getAttribute('data-v');
                b.setAttribute('aria-pressed', String(multi ? get().indexOf(v) >= 0 : get() === v));
            });
        };
    }
    function effectiveAnimation() {
        try { return localStorage.getItem('calendoc.animation') || st.animation; } catch (e) { return st.animation; }
    }
    var syncAnim = seg('cdd-anim', effectiveAnimation, function (v) {
        st.animation = v;
        try { localStorage.removeItem('calendoc.animation'); } catch (e) { /* ignore */ }
    });
    var syncHemi = seg('cdd-hemi', function () { return st.hemisphere; }, function (v) { st.hemisphere = v; });
    var syncCountries = seg('cdd-countries', function () { return st.countries; }, function (v) {
        var i = st.countries.indexOf(v);
        if (i >= 0) st.countries.splice(i, 1); else st.countries.push(v);
        if (st.theme !== 'auto' && demo.themes.some(function (t) { return t.id === st.theme && t.country && !demo.isEnabled(t.country); })) st.theme = 'auto';
    }, true);

    $('cdd-date').addEventListener('change', function (e) { if (e.target.value) { st.date = e.target.value; apply(); } });
    $('cdd-theme').addEventListener('change', function (e) { st.theme = e.target.value; apply(); });
    $('cdd-font').addEventListener('change', function (e) { st.font = e.target.value; apply(); });
    panel.querySelector('.cdd-collapse').addEventListener('click', function (e) {
        var open = panel.classList.toggle('cdd-closed');
        e.target.textContent = open ? '+' : '–';
        e.target.setAttribute('aria-expanded', String(!open));
    });
    $('cdd-copy').addEventListener('click', function () {
        var text = $('cdd-yaml').textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { $('cdd-copy').textContent = 'Copied'; });
    });

    function yaml() {
        return 'calendoc:\n' +
            '  theme: ' + st.theme + (st.theme === 'auto' ? '          # picks the theme from the date' : '') + '\n' +
            '  animation: ' + st.animation + '       # full | header | off\n' +
            '  animation-switcher: true  # visitors can change it\n' +
            '  hemisphere: ' + st.hemisphere + '\n' +
            '  countries: [' + st.countries.join(', ') + ']\n' +
            (st.font !== 'system' ? '  font:\n    family: \'' + demo.fonts[st.font].family + '\'\n    mono-family: \'' + demo.fonts[st.font].monoFamily + '\'\n    css-url: ' + demo.fonts[st.font].cssUrl + '\n' : '') +
            '  # date: ' + st.date + '   # only for demos\n' +
            '  links:\n' +
            '    - { type: teams, label: Teams channel, url: https://teams.microsoft.com/... }\n' +
            '    - { type: email, label: Mail the team, url: hello@corner-cafe.example }\n';
    }

    function apply() {
        $('cdd-date').value = st.date;
        fillThemes();
        syncAnim(); syncHemi(); syncCountries();
        $('cdd-yaml').textContent = yaml();
        try { sessionStorage.removeItem('calendoc.theme'); } catch (e) { /* ignore */ }
        if (window.Calendoc && window.Calendoc.refresh) window.Calendoc.refresh(st.theme);
    }

    // keep the panel in step when a visitor uses the header switcher
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('#cd-anim')) setTimeout(syncAnim, 0);
    });

    // first render: the page boots on its own; just sync the panel
    $('cdd-date').value = st.date;
    fillThemes(); syncAnim(); syncHemi(); syncCountries();
    $('cdd-yaml').textContent = yaml();
})();
