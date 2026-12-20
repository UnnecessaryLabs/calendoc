/*
 * Calendoc effects: original, lightweight animations.
 *   canvas: snow, confetti, hearts, petals, leaves, balloons, fireworks
 *   DOM:    santa (flying sleigh), surfer (waves), bunting / bunting-tr (pennant garland)
 * Modes: "full" (whole page), "header" (inside the header bar only), "off".
 * Unknown effect ids are ignored. Visitors who ask their OS for reduced motion never see animations.
 */
(function () {
    'use strict';

    var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function rand(min, max) { return min + Math.random() * (max - min); }
    function pick(list, fallback) { return list && list.length ? list[Math.floor(Math.random() * list.length)] : fallback; }

    var SNOW = ['#a9c4de', '#c3d6ea', '#d9e6f2'];

    // summer things, drawn around (0,0) with radius r
    var BEACH = [
        function ball(g, r) {
            var cols = ['#ef476f', '#ffd166', '#06aed5', '#ffffff', '#ef476f', '#06aed5'];
            for (var i = 0; i < 6; i++) {
                g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, 0);
                g.arc(0, 0, r, i * Math.PI / 3, (i + 1) * Math.PI / 3); g.closePath(); g.fill();
            }
            g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 0.22, 0, 6.283); g.fill();
            g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
        },
        function icecream(g, r) {
            g.fillStyle = '#e9b872'; g.beginPath(); g.moveTo(-r * 0.45, -r * 0.05); g.lineTo(r * 0.45, -r * 0.05); g.lineTo(0, r * 1.05); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(150,90,30,.5)'; g.lineWidth = 1;
            g.beginPath(); g.moveTo(-r * 0.25, 0); g.lineTo(r * 0.12, r * 0.6); g.moveTo(r * 0.25, 0); g.lineTo(-r * 0.12, r * 0.6); g.stroke();
            g.fillStyle = '#ff8fab'; g.beginPath(); g.arc(-r * 0.2, -r * 0.25, r * 0.38, 0, 6.283); g.fill();
            g.fillStyle = '#9be7c4'; g.beginPath(); g.arc(r * 0.22, -r * 0.3, r * 0.36, 0, 6.283); g.fill();
            g.fillStyle = '#c1121f'; g.beginPath(); g.arc(0, -r * 0.7, r * 0.12, 0, 6.283); g.fill();
        },
        function starfish(g, r) {
            g.fillStyle = '#f4845f'; g.strokeStyle = '#f4845f'; g.lineJoin = 'round'; g.lineWidth = r * 0.25;
            g.beginPath();
            for (var i = 0; i < 10; i++) {
                var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r * 0.9;
                g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
            }
            g.closePath(); g.fill(); g.stroke();
            g.fillStyle = 'rgba(255,255,255,.7)';
            for (var k = 0; k < 5; k++) { var b = -Math.PI / 2 + k * 2 * Math.PI / 5; g.beginPath(); g.arc(Math.cos(b) * r * 0.45, Math.sin(b) * r * 0.45, r * 0.06, 0, 6.283); g.fill(); }
        },
        function watermelon(g, r) {
            g.fillStyle = '#2d6a4f'; g.beginPath(); g.arc(0, -r * 0.2, r, 0, Math.PI); g.closePath(); g.fill();
            g.fillStyle = '#d8f3dc'; g.beginPath(); g.arc(0, -r * 0.2, r * 0.86, 0, Math.PI); g.closePath(); g.fill();
            g.fillStyle = '#ef476f'; g.beginPath(); g.arc(0, -r * 0.2, r * 0.76, 0, Math.PI); g.closePath(); g.fill();
            g.fillStyle = '#1b1b1b';
            [[-0.35, 0.15], [0, 0.3], [0.35, 0.15], [-0.15, 0.05], [0.18, 0.05]].forEach(function (q) {
                g.beginPath(); g.ellipse(q[0] * r, q[1] * r - r * 0.1, r * 0.05, r * 0.09, 0, 0, 6.283); g.fill();
            });
        },
        function sun(g, r) {
            g.strokeStyle = '#ffb703'; g.lineWidth = r * 0.14; g.lineCap = 'round';
            for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
            g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, 0, r * 0.48, 0, 6.283); g.fill();
        }
    ];

    // ---------------------------------------------------------------- canvas particle systems
    var systems = {
        snow: {
            count: 70,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : rand(-30, -4), r: rand(1.2, 3.6) * s,
                    vy: rand(18, 45) * s, ph: rand(0, 6.3), sway: rand(10, 30) * s, color: pick(SNOW) };
            },
            step: function (p, dt, t) { p.y += p.vy * dt; p.dx = p.x + Math.sin(t / 1300 + p.ph) * p.sway; },
            draw: function (g, p) {
                g.globalAlpha = 0.85; g.fillStyle = p.color;
                g.beginPath(); g.arc(p.dx, p.y, p.r, 0, 6.283); g.fill();
            }
        },
        confetti: {
            count: 55,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : rand(-30, -4), w: rand(5, 9) * s, h: rand(8, 14) * s,
                    vy: rand(35, 70) * s, vx: rand(-15, 15) * s, rot: rand(0, 3.14), vr: rand(-3, 3), color: pick(c, '#c9a227') };
            },
            step: function (p, dt) { p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt; p.dx = p.x; },
            draw: function (g, p) {
                g.save(); g.globalAlpha = 0.9; g.translate(p.dx, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.rot * 2));
                g.fillStyle = p.color; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
            }
        },
        hearts: {
            count: 20, rising: true,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : H + rand(5, 30), sz: rand(8, 16) * s,
                    vy: -rand(18, 35) * s, ph: rand(0, 6.3), color: pick(c, '#e91e63') };
            },
            step: function (p, dt, t) { p.y += p.vy * dt; p.dx = p.x + Math.sin(t / 900 + p.ph) * 14; },
            draw: function (g, p) {
                var z = p.sz, x = p.dx, y = p.y;
                g.globalAlpha = 0.8; g.fillStyle = p.color; g.beginPath();
                g.moveTo(x, y + z * 0.3);
                g.bezierCurveTo(x, y, x - z / 2, y, x - z / 2, y + z * 0.3);
                g.bezierCurveTo(x - z / 2, y + z * 0.6, x, y + z * 0.8, x, y + z);
                g.bezierCurveTo(x, y + z * 0.8, x + z / 2, y + z * 0.6, x + z / 2, y + z * 0.3);
                g.bezierCurveTo(x + z / 2, y, x, y, x, y + z * 0.3);
                g.fill();
            }
        },
        petals: {
            count: 34,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : rand(-30, -4), rx: rand(4, 7) * s, ry: rand(2.5, 4) * s,
                    vy: rand(20, 40) * s, ph: rand(0, 6.3), sway: rand(20, 50) * s, rot: rand(0, 6.3), vr: rand(-2, 2),
                    color: pick(c, '#f6b8d1') };
            },
            step: function (p, dt, t) { p.y += p.vy * dt; p.rot += p.vr * dt; p.dx = p.x + Math.sin(t / 1600 + p.ph) * p.sway; },
            draw: function (g, p) {
                g.save(); g.globalAlpha = 0.85; g.translate(p.dx, p.y); g.rotate(p.rot);
                g.fillStyle = p.color; g.beginPath(); g.ellipse(0, 0, p.rx, p.ry * Math.abs(Math.cos(p.rot)) + 1, 0, 0, 6.283); g.fill();
                g.restore();
            }
        },
        leaves: {
            count: 26,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : rand(-30, -4), sz: rand(9, 16) * s,
                    vy: rand(28, 55) * s, ph: rand(0, 6.3), sway: rand(25, 60) * s, rot: rand(0, 6.3), vr: rand(-2.5, 2.5),
                    color: pick(c, '#d9822b') };
            },
            step: function (p, dt, t) { p.y += p.vy * dt; p.rot += p.vr * dt; p.dx = p.x + Math.sin(t / 1400 + p.ph) * p.sway; },
            draw: function (g, p) {
                var z = p.sz;
                g.save(); g.globalAlpha = 0.9; g.translate(p.dx, p.y); g.rotate(p.rot); g.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.rot)));
                g.fillStyle = p.color; g.beginPath();
                g.moveTo(0, -z); g.quadraticCurveTo(z * 0.9, -z * 0.2, 0, z); g.quadraticCurveTo(-z * 0.9, -z * 0.2, 0, -z);
                g.fill();
                g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -z); g.lineTo(0, z * 1.25); g.stroke();
                g.restore();
            }
        },
        balloons: {
            count: 14, rising: true,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(H * 0.3, H) : H + rand(20, 60), r: rand(11, 17) * s,
                    vy: -rand(25, 45) * s, ph: rand(0, 6.3), color: pick(c, '#e30a17'), s: s };
            },
            step: function (p, dt, t) { p.y += p.vy * dt; p.dx = p.x + Math.sin(t / 1500 + p.ph) * 12 * p.s; },
            draw: function (g, p) {
                var r = p.r, x = p.dx, y = p.y;
                g.globalAlpha = 0.92;
                g.strokeStyle = 'rgba(80,80,80,.55)'; g.lineWidth = 1; g.beginPath();
                g.moveTo(x, y + r * 1.25); g.bezierCurveTo(x - 6, y + r * 2, x + 6, y + r * 2.6, x, y + r * 3.4); g.stroke();
                g.fillStyle = p.color; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, 6.283); g.fill();
                g.beginPath(); g.moveTo(x, y + r * 1.15); g.lineTo(x - 3, y + r * 1.35); g.lineTo(x + 3, y + r * 1.35); g.closePath(); g.fill();
                g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.35, -0.5, 0, 6.283); g.fill();
            },
            outsideTop: function (p) { return p.y < -p.r * 4; }
        },
        beach: {
            count: 14, rising: true,
            make: function (W, H, c, initial, s) {
                return { x: rand(0, W), y: initial ? rand(0, H) : H + rand(20, 60), sz: rand(24, 36) * s,
                    vy: -rand(16, 30) * s, vx: rand(6, 18) * s, ph: rand(0, 6.3), rot: rand(-0.4, 0.4), vr: rand(-0.6, 0.6),
                    kind: Math.floor(rand(0, BEACH.length)) };
            },
            step: function (p, dt, t) {
                p.y += p.vy * dt; p.x += p.vx * dt * 0.3; p.rot += p.vr * dt;
                p.dx = p.x + Math.sin(t / 1700 + p.ph) * 18;
            },
            draw: function (g, p) {
                g.save(); g.globalAlpha = 0.95; g.translate(p.dx, p.y); g.rotate(p.rot);
                BEACH[p.kind](g, p.sz / 2); g.restore();
            },
            outsideTop: function (p) { return p.y < -p.sz * 2; }
        },
        fireworks: {
            custom: true,
            init: function (st) { st.rockets = []; st.sparks = []; st.next = 0.3; },
            frame: function (g, st, dt, W, H, c, s, header) {
                st.next -= dt;
                if (st.next <= 0) {
                    st.next = header ? rand(0.9, 1.8) : rand(0.5, 1.3);
                    st.rockets.push({ x: rand(W * 0.1, W * 0.9), y: H, vy: -rand(H * 0.9, H * 1.25),
                        top: rand(H * 0.12, H * (header ? 0.6 : 0.45)), color: pick(c, '#ffd166') });
                }
                st.rockets = st.rockets.filter(function (r) {
                    r.y += r.vy * dt;
                    g.globalAlpha = 0.9; g.strokeStyle = r.color; g.lineWidth = 2 * s;
                    g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y + 10 * s); g.stroke();
                    if (r.y > r.top) return true;
                    var n = header ? 18 : 40;
                    for (var i = 0; i < n; i++) {
                        var a = (i / n) * 6.283 + rand(-0.1, 0.1), v = rand(60, 160) * s;
                        st.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
                            life: 0, max: rand(0.9, 1.5), color: Math.random() < 0.7 ? r.color : pick(c, '#ffffff') });
                    }
                    return false;
                });
                st.sparks = st.sparks.filter(function (p) {
                    p.life += dt;
                    if (p.life > p.max) return false;
                    p.vx *= 0.985; p.vy = p.vy * 0.985 + 70 * s * dt;
                    p.x += p.vx * dt; p.y += p.vy * dt;
                    g.globalAlpha = Math.max(0, 1 - p.life / p.max);
                    g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, 2.1 * s, 0, 6.283); g.fill();
                    return true;
                });
            }
        }
    };

    // ---------------------------------------------------------------- DOM effects (original drawings)
    var SLEIGH_SVG =
        '<svg viewBox="0 0 220 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        // reindeer, mirrored so it faces the direction of flight (left)
        '<g transform="translate(76 0) scale(-1 1)">' +
        '<path d="M52 22 l-4 -10 M52 22 l3 -11 M48 14 l-5 -2 M54 14 l5 -3" stroke="#6d4c2f" stroke-width="2" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="34" cy="38" rx="17" ry="8" fill="#8b5a2b"/>' +
        '<path d="M46 34 q6 -6 8 -10" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round" fill="none"/>' +
        '<circle cx="54" cy="24" r="6" fill="#8b5a2b"/><circle cx="60" cy="25" r="2.4" fill="#e53935"/><circle cx="53" cy="22" r="1" fill="#1b1b1b"/>' +
        '<path d="M22 44 l-6 10 M28 45 l-2 11 M40 45 l3 11 M45 43 l7 9" stroke="#6d4c2f" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M18 36 q-6 -4 -4 -9" stroke="#f3e6d3" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '</g>' +
        '<path d="M56 37 Q84 46 112 42" stroke="#c9a227" stroke-width="1.6" fill="none"/>' +
        '<circle cx="138" cy="29" r="10" fill="#c62828"/><circle cx="138" cy="17" r="5.5" fill="#f6d2b8"/>' +
        '<path d="M133 19 q5 9 10 0 z" fill="#ffffff"/><path d="M132.5 14 h11 l-4 -10 z" fill="#c62828"/>' +
        '<circle cx="139.5" cy="4" r="2.2" fill="#ffffff"/><rect x="132" y="13" width="12" height="2.4" rx="1.2" fill="#ffffff"/>' +
        '<rect x="150" y="20" width="12" height="12" fill="#2e7d32"/><rect x="155" y="20" width="2.4" height="12" fill="#f2d16b"/>' +
        '<rect x="160" y="25" width="9" height="8" fill="#1565c0"/><rect x="163.6" y="25" width="2" height="8" fill="#ffffff"/>' +
        '<path d="M112 32 h62 q8 0 8 -10 h6 q0 22 -16 24 h-52 q-8 0 -8 -14 z" fill="#b3262f"/>' +
        '<path d="M118 38 h50" stroke="#f2d16b" stroke-width="1.6"/>' +
        '<path d="M110 56 h66 q10 0 12 -10" stroke="#c9a227" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M124 46 v10 M164 46 v10" stroke="#c9a227" stroke-width="2"/></svg>';

    var SURFER_SVG =
        '<svg viewBox="0 0 90 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M8 66 Q44 56 84 62 Q46 74 8 66 Z" fill="#f4a300" stroke="#ffffff" stroke-width="2"/>' +
        '<path d="M14 65 Q44 59 78 62" stroke="#e05a00" stroke-width="2" fill="none"/>' +
        '<path d="M38 62 L44 46 L54 62" stroke="#1d3557" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<path d="M44 46 L48 28" stroke="#06aed5" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M47 33 L30 26 M47 33 L64 24" stroke="#c68b59" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="49" cy="19" r="6" fill="#c68b59"/><path d="M43 17 q6 -8 12 -1" stroke="#3a2618" stroke-width="3" fill="none"/></svg>';

    function waveSvg(color) {
        var d = 'M0 18';
        for (var i = 0; i < 8; i++) d += ' q25 -14 50 0 t50 0';
        return '<svg viewBox="0 0 800 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path d="' + d + ' V40 H0 Z" fill="' + color + '"/></svg>';
    }

    function pennant(color, tr, i) {
        var mark = tr
            ? '<circle cx="11" cy="11" r="5.2" fill="#fff"/><circle cx="12.6" cy="11" r="4.2" fill="' + color + '"/>' +
              '<polygon points="17.6,9 18.2,10.6 19.9,10.6 18.5,11.6 19.1,13.2 17.6,12.2 16.2,13.2 16.7,11.6 15.4,10.6 17.1,10.6" fill="#fff"/>'
            : '';
        return '<svg class="cd-pennant" style="animation-delay:' + (-(i % 7) * 0.37).toFixed(2) + 's" viewBox="0 0 26 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path d="M0 0 H26 L13 30 Z" fill="' + color + '"/>' + mark + '</svg>';
    }

    // ---------------------------------------------------------------- engine
    var state = null;
    var lastArgs = null;

    function start(ids, colors, opts) {
        stop();
        opts = opts || {};
        lastArgs = [ids, colors, opts];
        var mode = opts.mode || 'full';
        if (reducedMotion || mode === 'off' || !ids || !ids.length) return;

        var inHeader = mode === 'header' && opts.header;
        var host = inHeader ? opts.header : document.body;
        var s = inHeader ? 0.6 : 1;
        state = { raf: 0, timers: [], nodes: [], cleanups: [], host: host, header: !!inHeader };
        if (inHeader) { host.classList.add('cd-fx-in-header'); state.cleanups.push(function () { host.classList.remove('cd-fx-in-header'); }); }

        var canvasIds = ids.filter(function (id) { return systems[id]; });
        if (canvasIds.length) startCanvas(canvasIds, colors, s);

        if (ids.indexOf('santa') >= 0) {
            state.timers.push(setTimeout(function () { flySleigh(opts); }, 2000));
            state.timers.push(setInterval(function () { flySleigh(opts); }, 40000));
        }
        // waves look best in the header bar, so the surfer always rides there
        if (ids.indexOf('surfer') >= 0 && opts.header) surf(colors, opts);
        if (ids.indexOf('bunting-tr') >= 0) bunting(['#e30a17', '#c8102e'], true, opts);
        else if (ids.indexOf('bunting') >= 0) bunting(colors && colors.length ? colors : ['#c8102e', '#ffffff', '#1d3a8a'], false, opts);
    }

    function size() {
        return state.header
            ? { W: state.host.clientWidth, H: state.host.clientHeight }
            : { W: window.innerWidth, H: window.innerHeight };
    }

    function startCanvas(ids, colors, s) {
        var canvas = document.createElement('canvas');
        canvas.className = 'cd-effects-canvas' + (state.header ? ' cd-in-header' : '');
        canvas.setAttribute('aria-hidden', 'true');
        state.host.appendChild(canvas);
        state.nodes.push(canvas);
        var g = canvas.getContext('2d');

        var resize = function () {
            var d = size(), dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = d.W * dpr; canvas.height = d.H * dpr;
            canvas.style.width = d.W + 'px'; canvas.style.height = d.H + 'px';
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);
        state.cleanups.push(function () { window.removeEventListener('resize', resize); });

        var d0 = size();
        var particles = [], customs = [];
        var share = Math.min(1, 1 / ids.length + 0.25) * (state.header ? 0.3 : 1);
        ids.forEach(function (id) {
            var sys = systems[id];
            if (sys.custom) { var st = { sys: sys }; sys.init(st); customs.push(st); return; }
            var n = Math.max(4, Math.round(sys.count * share));
            for (var i = 0; i < n; i++) { var p = sys.make(d0.W, d0.H, colors, true, s); p.sys = sys; particles.push(p); }
        });

        var last = 0;
        var frame = function (t) {
            if (!state) return;
            var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
            last = t;
            var d = size(), W = d.W, H = d.H;
            g.clearRect(0, 0, W, H);
            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.sys.step(p, dt, t);
                var out = p.sys.rising ? (p.sys.outsideTop ? p.sys.outsideTop(p) : p.y < -30) : p.y > H + 30;
                if (out || p.x < -60 || p.x > W + 60) {
                    var fresh = p.sys.make(W, H, colors, false, s);
                    fresh.sys = p.sys; particles[i] = p = fresh; p.sys.step(p, 0, t);
                }
                p.sys.draw(g, p);
            }
            customs.forEach(function (st) { st.sys.frame(g, st, dt, W, H, colors, s, state.header); });
            g.globalAlpha = 1;
            state.raf = requestAnimationFrame(frame);
        };
        state.raf = requestAnimationFrame(frame);
    }

    function flySleigh(opts) {
        if (!state || document.hidden) return;
        var el = document.createElement('div');
        el.className = 'cd-santa' + (state.header ? ' cd-in-header' : '');
        el.title = 'Ho ho ho!';
        el.innerHTML = SLEIGH_SVG;
        el.addEventListener('click', function () {
            if (el.querySelector('.cd-bubble')) return;
            var b = document.createElement('span');
            b.className = 'cd-bubble'; b.textContent = 'Ho ho ho!';
            el.appendChild(b);
        });
        el.addEventListener('animationend', function (e) { if (e.target === el) el.remove(); });
        state.host.appendChild(el);
    }

    function surf(colors, opts) {
        var wrap = document.createElement('div');
        wrap.className = 'cd-surf cd-in-header';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.innerHTML =
            '<div class="cd-wave cd-wave-back">' + waveSvg('rgba(6,174,213,.45)') + waveSvg('rgba(6,174,213,.45)') + '</div>' +
            '<div class="cd-surfer">' + SURFER_SVG + '</div>' +
            '<div class="cd-wave cd-wave-front">' + waveSvg('#0a7ea4') + waveSvg('#0a7ea4') + '</div>';
        opts.header.appendChild(wrap);
        state.nodes.push(wrap);
    }

    function bunting(colors, tr, opts) {
        var el = document.createElement('div');
        el.className = 'cd-bunting' + (state.header ? ' cd-in-header' : '');
        el.setAttribute('aria-hidden', 'true');
        var build = function () {
            var width = state.header ? state.host.clientWidth : window.innerWidth;
            var step = state.header ? 22 : 34;
            var n = Math.ceil(width / step) + 1, html = '';
            for (var i = 0; i < n; i++) html += pennant(colors[i % colors.length], tr, i);
            el.innerHTML = html;
        };
        build();
        var place = function () {
            if (!state.header && opts.header) el.style.top = opts.header.getBoundingClientRect().bottom + 'px';
        };
        place();
        window.addEventListener('resize', build);
        window.addEventListener('resize', place);
        state.cleanups.push(function () { window.removeEventListener('resize', build); window.removeEventListener('resize', place); });
        (state.header ? state.host : document.body).appendChild(el);
        state.nodes.push(el);
    }

    function stop() {
        if (!state) return;
        cancelAnimationFrame(state.raf);
        state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
        state.cleanups.forEach(function (f) { f(); });
        state.nodes.forEach(function (n) { n.remove(); });
        document.querySelectorAll('.cd-santa').forEach(function (n) { n.remove(); });
        state = null;
    }

    // pause in background tabs
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { var keep = lastArgs; stop(); lastArgs = keep; }
        else if (lastArgs && !state) start(lastArgs[0], lastArgs[1], lastArgs[2]);
    });

    window.Calendoc = window.Calendoc || {};
    window.Calendoc.effects = {
        reducedMotion: reducedMotion,
        supported: function (id) {
            return !!systems[id] || ['santa', 'surfer', 'bunting', 'bunting-tr'].indexOf(id) >= 0;
        },
        start: start,
        stop: function () { lastArgs = null; stop(); }
    };
})();
