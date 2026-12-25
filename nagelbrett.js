// Nagelbrett / Galtonbrett (DE und EN).
// An jedem Nagel wird für jede Kugel einzeln gewürfelt: mit Wahrscheinlichkeit p nach rechts, sonst nach links.
// Fach k heißt: k-mal rechts. Die Glocke wird nirgends vorgegeben, die Kurven sind nur zum Vergleich darübergelegt.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    go: 'Drop', stop: 'Stop', less: 'less', more: 'more',
    n: ['Number of peg rows', 'few', 'many'], p: ['Chance of bouncing right', 'always left', 'always right'], r: ['Speed', 'one at a time', 'a flood'],
    rate: '{r} balls per second', rate1: '1 ball per second', left: 'left', right: 'right', rows: 'rows', row: 'row', target: 'target', before: 'before',
    tip: 'Tap a bin and I’ll show you how many paths lead there.',
    bell: 'Can you see the shape? The green line is the bell curve, <strong>calculated</strong> from n and p. The balls know nothing about it.',
    bin: '<strong>Bin {k}:</strong> {w} · P(X = {k}) = {c} · {a}<sup>{k}</sup> · {b}<sup>{j}</sup> = <strong>{q}</strong>. ', w1: 'just 1 path leads here', w: '{c} paths lead here',
    cnt: 'Counted: {m} of {N} = <strong>{f}</strong>.', cnt0: 'Drop some balls and compare.', tiny: 'less than 0.01%',
    one: 'This ball: ', oneEnd: '<strong>{l}</strong> = {k} × right, so it lands in <strong>bin {k}</strong>.', oneEndN: '{k} × right in {n} rows, so it lands in <strong>bin {k}</strong>.',
    range: 'μ ± σ covers bins {a} to {b}: calculated <strong>{q}</strong>{f}. For a perfectly smooth bell curve it is 68.3%.', rangeF: ', counted <strong>{f}</strong>',
    ways: 'Every number counts the paths to that point. It is the sum of the two numbers above it: Pascal’s triangle.',
    waysN: 'Board shortened to n = {n} so you can read it all. ',
    fit0: 'All balls take the same path, there is no randomness left.', fit1: 'σ is at most 3: the bell curve only fits roughly.', fit2: 'σ is greater than 3: the bell curve fits well.',
    alt: 'Galton board with {n} rows of pegs, chance of going right {p}. {N} balls have landed, mean {m}. Use the arrow keys to select a bin.',
    task: 'Challenge {n}: ', next: 'Next challenge', solved: 'solved'
  } : {
    go: 'Start', stop: 'Stopp', less: 'weniger', more: 'mehr',
    n: ['Anzahl der Nagelreihen', 'wenige', 'viele'], p: ['Wahrscheinlichkeit für rechts', 'immer links', 'immer rechts'], r: ['Tempo', 'einzeln', 'Kugelregen'],
    rate: '{r} Kugeln pro Sekunde', rate1: '1 Kugel pro Sekunde', left: 'links', right: 'rechts', rows: 'Reihen', row: 'Reihe', target: 'Ziel', before: 'vorher',
    tip: 'Tipp auf ein Fach, dann siehst du, wie viele Wege dorthin führen.',
    bell: 'Siehst du die Form? Die grüne Linie ist die Glockenkurve, <strong>berechnet</strong> aus n und p. Die Kugeln wissen nichts davon.',
    bin: '<strong>Fach {k}:</strong> {w} · P(X = {k}) = {c} · {a}<sup>{k}</sup> · {b}<sup>{j}</sup> = <strong>{q}</strong>. ', w1: 'nur 1 Weg führt hierher', w: '{c} Wege führen hierher',
    cnt: 'Gezählt: {m} von {N} = <strong>{f}</strong>.', cnt0: 'Lass Kugeln fallen und vergleiche.', tiny: 'unter 0,01 %',
    one: 'Diese Kugel: ', oneEnd: '<strong>{l}</strong> = {k}-mal rechts, also <strong>Fach {k}</strong>.', oneEndN: '{k}-mal rechts bei {n} Reihen, also <strong>Fach {k}</strong>.',
    range: 'μ ± σ umfasst die Fächer {a} bis {b}: gerechnet <strong>{q}</strong>{f}. Bei einer ganz glatten Glockenkurve sind es 68,3 %.', rangeF: ', gezählt <strong>{f}</strong>',
    ways: 'Jede Zahl zählt die Wege bis dorthin. Sie ist die Summe der zwei Zahlen darüber: das Pascal’sche Dreieck.',
    waysN: 'Brett auf n = {n} gekürzt, damit alles lesbar ist. ',
    fit0: 'Alle Kugeln nehmen denselben Weg, hier gibt es keinen Zufall mehr.', fit1: 'σ ist höchstens 3: Die Glockenkurve passt nur ungefähr.', fit2: 'σ ist größer als 3: Die Glockenkurve passt gut.',
    alt: 'Nagelbrett mit {n} Reihen, Wahrscheinlichkeit für rechts {p}. {N} Kugeln sind gelandet, Mittelwert {m}. Mit den Pfeiltasten wählst du ein Fach.',
    task: 'Aufgabe {n}: ', next: 'Nächste Aufgabe', solved: 'gelöst'
  };

  var PRESETS = { fair: [12, 0.5], fein: [100, 0.5], schief: [20, 0.1], wurf: [20, 0.75] };
  // free: welche Regler offen sind. mu fehlt, wenn nur die Breite zählt.
  var LEVELS = [
    { n: 20, p: 0.5, free: 'p', mu: 14, sol: [20, 0.7],
      de: 'Das Brett hat 20 Reihen. Verschieb die Glocke, bis ihre Mitte bei <strong>Fach 14</strong> liegt. Welches p brauchst du?', en: 'The board has 20 rows. Move the bell until its centre is at <strong>bin 14</strong>. Which p do you need?',
      ok: ['Richtig: 20 · p = 14, also p = 14 : 20 = 0,7.', 'Correct: 20 · p = 14, so p = 14 ÷ 20 = 0.7.'] },
    { n: 16, p: 0.5, free: 'n', sg: 4, sol: [64, 0.5],
      de: 'Bei 16 Reihen ist σ = 2. Mach die Glocke <strong>doppelt so breit</strong>, also σ = 4. Rate zuerst: Wie viele Reihen brauchst du?', en: 'With 16 rows, σ = 2. Make the bell <strong>twice as wide</strong>, so σ = 4. Guess first: how many rows do you need?',
      ok: ['Richtig: Für die doppelte Breite brauchst du 4-mal so viele Reihen, weil n unter der Wurzel steht. √(64 · 0,5 · 0,5) = 4.', 'Correct: twice the width takes 4 times as many rows, because n is under the root. √(64 · 0.5 · 0.5) = 4.'] },
    { n: 25, p: 0.2, free: 'n', mu: 12, sol: [60, 0.2],
      de: 'Hier springt eine Kugel nur mit <strong>p = 0,2</strong> nach rechts. Wie viele Reihen brauchst du, damit die Mitte bei <strong>Fach 12</strong> liegt?', en: 'Here a ball only bounces right with <strong>p = 0.2</strong>. How many rows do you need for the centre to be at <strong>bin 12</strong>?',
      ok: ['Richtig: n · 0,2 = 12, also n = 12 : 0,2 = 60.', 'Correct: n · 0.2 = 12, so n = 12 ÷ 0.2 = 60.'] },
    { n: 40, p: 0.5, free: 'np', mu: 20, sg: 4, sol: [100, 0.2],
      de: 'Jetzt beides: Finde n und p, damit <strong>μ = 20</strong> und <strong>σ = 4</strong> ist. Probieren geht, rechnen ist schneller.', en: 'Now both: find n and p so that <strong>μ = 20</strong> and <strong>σ = 4</strong>. Trying works, calculating is faster.',
      ok: ['Richtig: σ² = μ · (1 − p), also 16 = 20 · (1 − p). Daraus folgt p = 0,2 und n = 20 : 0,2 = 100.', 'Correct: σ² = μ · (1 − p), so 16 = 20 · (1 − p). That gives p = 0.2 and n = 20 ÷ 0.2 = 100.'] }
  ];
  var RATES = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000], NMAX = 100, FLY = 2500;   // FLY: höchstens so viele Kugeln gleichzeitig in der Luft

  // ---------- Rechnen ----------
  var LF = [0]; for (var q = 1; q <= NMAX; q++) LF[q] = LF[q - 1] + Math.log(q);
  function choose(n, k) { var r = 1; k = Math.min(k, n - k); for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r < 1e15 ? Math.round(r) : r; }
  function pmf(n, p, k) { if (p <= 0) return k === 0 ? 1 : 0; if (p >= 1) return k === n ? 1 : 0; return Math.exp(LF[n] - LF[k] - LF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)); }
  function bell(mu, s, x) { var z = (x - mu) / s; return Math.exp(-z * z / 2) / (s * Math.sqrt(2 * Math.PI)); }
  function num(x, d) { var s = x.toFixed(d); if (s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, ''); return group(s); }
  function fix(x, d) { return group(x.toFixed(d)); }
  function group(s) { var a = s.split('.'); if (a[0].length > 4) a[0] = a[0].replace(/\B(?=(\d{3})+$)/g, EN ? ',' : '\u202f'); return a.join(EN ? '.' : ','); }
  function pct(x) { return x > 0 && x < 0.0001 ? T.tiny : fix(100 * x, x < 0.01 ? 2 : 1) + (EN ? '%' : '\u00a0%'); }
  function big(x) { if (x < 1e7) return num(x, 0); var e = Math.floor(Math.log(x) / Math.LN10 + 1e-9), m = x / Math.pow(10, e); return '≈ ' + fix(m, 2) + ' · 10<sup>' + e + '</sup>'; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  // ---------- Zustand ----------
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('nb-stage'), canvas = $('nb-canvas'), ctx = canvas.getContext('2d'), msg = $('nb-msg'), bGo = $('nb-go'), task = $('nb-task'), bNext = $('nb-next');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var n = 12, p = 0.5, ri = 5, mu, sg, probs, pmax;
  var counts, N = 0, sum = 0, sq = 0;
  var balls = [], pend = 0, owe = 0, run = false, one = null, sel = -1, note = '', level = -1, solved = {}, won = false;
  var opt = { bell: false, exact: false, range: false, ways: false, zoom: false }, touched = false;
  var hold = false, ghost = null;
  var W = 0, H = 0, dpr = 1, lo = null, hi = null, G = null, pegs = null, pegKey = '', raf = 0, last = 0, seen = true, tDom = 0;

  function setup(nn, pp) {
    n = nn; p = pp; mu = n * p; sg = Math.sqrt(n * p * (1 - p));
    probs = []; pmax = 0; for (var k = 0; k <= n; k++) { probs[k] = pmf(n, p, k); pmax = Math.max(pmax, probs[k]); }
    if (sel > n) sel = -1;
    clear();
  }
  function clear() { counts = new Array(n + 1); for (var k = 0; k <= n; k++) counts[k] = 0; N = sum = sq = 0; balls = []; pend = owe = 0; one = null; note = ''; dom(); wake(); }
  function land(k) { counts[k]++; N++; sum += k; sq += k * k; }

  // ---------- Kugeln ----------
  // Kugel: i Reihe, k bisher rechts, d nächster Sprung, f Fortschritt bis zum nächsten Nagel, o kleiner Versatz, g Fall ins Fach, time Falldauer
  function drop(time) { balls.push({ time: time, i: -1, k: 0, d: 0, f: Math.random() * 0.6, o: Math.random() - 0.5, g: 0 }); }
  function fallTime(rate) { return Math.min(Math.max(1.4, Math.min(3.4, n * 0.17)), FLY / rate); }
  function move(b, rows, dt, fall) {
    if (b.i < n) {
      b.f += rows;
      while (b.f >= 1 && b.i < n) { b.f -= 1; b.k += b.d; b.i++; if (b.i < n) b.d = Math.random() < p ? 1 : 0; else b.d = 0; if (b.path && b.i > 0) b.path.push(b.k); }
      if (b.i < n) return false;
      b.g = 0;
    }
    b.g += dt / fall;
    return b.g >= 1;
  }
  function tick(dt) {
    var rate = pend > 0 ? Math.max(3000, RATES[ri]) : RATES[ri], time = fallTime(rate), keep = 0;
    if (!hold && (run || pend > 0)) {
      owe += rate * dt;
      while (owe >= 1) { owe--; if (pend > 0) pend--; else if (!run) break; drop(time); }
    }
    for (var i = 0; i < balls.length; i++) { var b = balls[i]; if (move(b, (n + 1) / b.time * dt, dt, Math.min(0.35, b.time * 0.2))) land(b.k); else balls[keep++] = b; }
    balls.length = keep;
    if (one && !one.end && move(one, dt / Math.min(0.3, 6 / n), dt, 0.4)) finish();
    if (!touched && !opt.bell && level < 0 && N >= 300) { setOpt('bell', true); note = T.bell; }
  }
  function finish() { land(one.k); one.end = true; note = tellOne(); dom(); }
  function letters(b) { var s = '', k = 0; b.path.forEach(function (v) { s += v > k ? 'R' : 'L'; k = v; }); return s.split('').join(' '); }
  function tellOne() { var o = { k: one.k, n: n, l: letters(one) }; return T.one + fill(n <= 20 ? T.oneEnd : T.oneEndN, o); }

  // ---------- Geometrie ----------
  // Waagrecht zählt in Fächern: Fach k liegt bei X(k), der Nagel j in Reihe i bei X(n/2 + j − i/2).
  function want() {
    if (!opt.zoom || sg < 0.01) return [-0.7, n + 0.7];
    return [Math.max(-0.7, Math.min(n / 2 - 1.5, mu - 4.3 * sg - 0.7)), Math.min(n + 0.7, Math.max(n / 2 + 1.5, mu + 4.3 * sg + 0.7))];
  }
  function geometry() {
    var top = 46, bot = H - 24, h = bot - top, bh = h * (opt.ways ? 0.66 : 0.54), dx = Math.min((W - 12) / (hi - lo), 72), c = (lo + hi) / 2;
    return { top: top, bot: bot, dy: bh / n, bins: top + bh, dx: dx, lim: (h - bh) * 0.8, X: function (k) { return W / 2 + (k - c) * dx; } };
  }
  function pile() {
    // Zuerst einzelne Kugeln, sobald ein Fach voll ist, Balken mit passendem Maßstab. u: Höhe je Kugel
    var d0 = Math.min(9, G.dx * 0.92), cols = Math.max(1, Math.round(G.dx * 0.92 / d0)), d = G.dx * 0.92 / cols, u = d / cols;
    var m = 0, top = pmax, t = target(); for (var k = 0; k <= n; k++) m = Math.max(m, counts[k]);
    if (sg > 0.01) top = Math.max(top, bell(0, sg, 0)); if (t) top = Math.max(top, bell(0, t.s, 0)); if (ghost && ghost.s > 0.01) top = Math.max(top, bell(0, ghost.s, 0));
    var full = m * u > G.lim || N * top * u > G.lim;
    if (full) u = G.lim / Math.max(m, N * top);
    return { full: full, cols: cols, d: d, u: u, M: full ? N : G.lim / (top * u) };   // M: Kugelzahl, für die die Vergleichskurven gezeichnet werden
  }
  function target() { if (level < 0) return null; var L = LEVELS[level], q = L.sol[1]; return { m: L.mu === undefined ? mu : L.mu, s: Math.sqrt(L.sol[0] * q * (1 - q)) }; }

  // Farbe: überwiegend links blau, Mitte hell, überwiegend rechts orange
  var SH = 24, shades = [], sprites = {};
  (function () { var a = [58, 150, 255], m = [226, 234, 242], b = [255, 158, 44]; for (var i = 0; i <= SH; i++) { var t = i / SH * 2 - 1, e = t < 0 ? a : b, w = Math.pow(Math.abs(t), 0.8); shades.push('rgb(' + m.map(function (v, j) { return Math.round(v + (e[j] - v) * w); }).join(',') + ')'); } })();
  function shade(i, k) { var t = i > 0 ? (2 * k - i) / Math.sqrt(i) / 2.4 : 0; return Math.round((Math.max(-1, Math.min(1, t)) + 1) / 2 * SH); }
  function sprite(s, r) {
    var key = s + '/' + r.toFixed(1); if (sprites[key]) return sprites[key];
    if (Object.keys(sprites).length > 400) sprites = {};
    var c = document.createElement('canvas'), z = Math.max(2, Math.ceil(2 * r * dpr)), g = c.getContext('2d'); c.width = c.height = z;
    g.fillStyle = shades[s]; g.beginPath(); g.arc(z / 2, z / 2, z / 2, 0, 7); g.fill();
    if (r > 2.5) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(z * 0.36, z * 0.34, z * 0.13, 0, 7); g.fill(); }
    return (sprites[key] = c);
  }
  function ball(x, y, r, s) { ctx.drawImage(sprite(s, r), x - r, y - r, 2 * r, 2 * r); }

  // ---------- Zeichnen ----------
  function label(s, x, y, col, size, align) {
    ctx.font = '700 ' + (size || 13) + 'px Inter, sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(s).width / 2 + 3; if (!align) x = Math.max(w, Math.min(W - w, x));
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(7,22,37,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
  }
  function drawPegs() {
    var key = [n, W, H, dpr, lo.toFixed(3), hi.toFixed(3), opt.ways].join();
    if (key === pegKey) return; pegKey = key;
    if (!pegs) pegs = document.createElement('canvas'); pegs.width = canvas.width; pegs.height = canvas.height;
    var g = pegs.getContext('2d'), r = Math.max(0.7, Math.min(3.6, G.dx * 0.1, G.dy * 0.22)), nums = opt.ways && fits(n);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + (G.dx > 34 && G.dy > 17 ? 14 : 11) + 'px Inter, sans-serif';
    for (var i = 0; i < n; i++) for (var j = 0; j <= i; j++) {
      var x = G.X(n / 2 + j - i / 2), y = G.top + i * G.dy; if (x < -5 || x > W + 5) continue;
      if (nums) { g.fillStyle = '#d9c8ff'; g.fillText(choose(i, j), x, y); } else { g.fillStyle = '#9db7d0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }
    if (nums) { g.fillStyle = '#d9c8ff'; for (var k = 0; k <= n; k++) g.fillText(choose(n, k), G.X(k), G.bins + 4); }
    if (G.dx >= 5) { g.strokeStyle = 'rgba(157,183,208,.38)'; g.lineWidth = 1; g.beginPath(); for (k = 0; k <= n + 1; k++) { x = G.X(k - 0.5); g.moveTo(x, G.bins + (nums ? 14 : 6)); g.lineTo(x, G.bot); } g.stroke(); }
    g.strokeStyle = '#9db7d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(G.X(-0.5), G.bot); g.lineTo(G.X(n + 0.5), G.bot); g.stroke();
    var st = [1, 2, 5, 10, 20].filter(function (s) { return s * G.dx >= 24; })[0] || 25; g.font = '600 12px Inter, sans-serif'; g.fillStyle = '#c9d9e8';
    for (k = 0; k <= n; k += st) g.fillText(k, Math.min(G.X(k), W - g.measureText(k).width / 2 - 3), G.bot + 13);
  }
  // Passen die Zahlen des Pascal'schen Dreiecks ins Bild?
  function fits(m) { var h = (H - 70) * 0.66, dx = Math.min((W - 12) / (m + 1.4), 72); return h / m >= 12.5 && dx >= String(choose(m, m >> 1)).length * 6.6 + 3; }
  function curve(m, s, M, u, col, dash, wide) {
    if (s < 0.01) return;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); var a = Math.max(-0.7, m - 4.6 * s), b = Math.min(n + 0.7, m + 4.6 * s);
    for (var i = 0; i <= 160; i++) { var x = a + (b - a) * i / 160, y = G.bot - M * u * bell(m, s, x); if (i) ctx.lineTo(G.X(x), y); else ctx.moveTo(G.X(x), y); }
    ctx.strokeStyle = 'rgba(7,22,37,.75)'; ctx.lineWidth = wide + 3; if (!dash) ctx.stroke();
    ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = wide; ctx.stroke(); ctx.restore();
  }
  function flightXY(b, P) {
    if (b.i < 0) return [G.X(n / 2), 10 + (G.top - 14) * b.f];
    if (b.i < n) { var f = b.f, y = b.i + (b.i === n - 1 ? f : 1.7 * f * f - 0.7 * f); return [G.X(n / 2 + b.k - b.i / 2 + (b.d - 0.5) * f) + b.o * G.dx * 0.16 * Math.min(1, b.i), G.top + y * G.dy - Math.min(6, G.dy * 0.3)]; }
    var to = G.bot - (counts[b.k] || 0) * P.u - 3; return [G.X(b.k) + b.o * G.dx * 0.4, G.bins - Math.min(6, G.dy * 0.3) + (to - G.bins) * b.g * b.g];
  }
  function draw() {
    if (!W) return;
    G = geometry(); var P = pile(), k, x, y;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (opt.range && sg > 0.01) { x = G.X(Math.max(-0.5, mu - sg)); ctx.fillStyle = 'rgba(90,209,138,.28)'; ctx.fillRect(x, G.bins + 6, G.X(Math.min(n + 0.5, mu + sg)) - x, G.bot - G.bins - 6); }
    if (sel >= 0) { ctx.fillStyle = 'rgba(255,255,255,.17)'; ctx.fillRect(G.X(sel - 0.5), G.bins + 6, G.dx, G.bot - G.bins + 16); }
    // Trichter
    x = G.X(n / 2); ctx.strokeStyle = '#9db7d0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 24, 3); ctx.lineTo(x - 8, 19); ctx.lineTo(x - 8, 27); ctx.moveTo(x + 24, 3); ctx.lineTo(x + 8, 19); ctx.lineTo(x + 8, 27); ctx.stroke();
    // Haufen
    for (k = 0; k <= n; k++) {
      var c = counts[k]; if (!c) continue; x = G.X(k); if (x < -G.dx || x > W + G.dx) continue; var s = shade(n, k);
      if (P.full) { var h = c * P.u, w = Math.max(1, G.dx * (G.dx > 8 ? 0.88 : 0.94)); ctx.fillStyle = shades[s]; ctx.beginPath(); if (w > 6 && ctx.roundRect) ctx.roundRect(x - w / 2, G.bot - h - 1, w, h, [Math.min(4, h), Math.min(4, h), 0, 0]); else ctx.rect(x - w / 2, G.bot - h - 1, w, h); ctx.fill(); }
      else for (var i = 0; i < c; i++) ball(x - G.dx * 0.46 + P.d * (i % P.cols + 0.5), G.bot - 1 - P.d * (Math.floor(i / P.cols) + 0.5), P.d / 2, s);
    }
    if (one) {   // Spur der einzelnen Kugel, unter den Zahlen als breiter Leuchtstift
      var up = opt.ways ? 0 : 4; ctx.strokeStyle = opt.ways ? 'rgba(255,196,107,.45)' : '#fff'; ctx.lineWidth = opt.ways ? 12 : Math.max(1.5, Math.min(3, G.dy * 0.3)); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(G.X(n / 2), 24); ctx.lineTo(G.X(n / 2), G.top - up);
      one.path.forEach(function (v, i) { ctx.lineTo(G.X(n / 2 + v - (i + 1) / 2), G.top + (i + 1) * G.dy - up); });
      if (one.end) ctx.lineTo(G.X(one.k), G.bot - counts[one.k] * P.u); else { var z = flightXY(one, P); ctx.lineTo(z[0], z[1]); } ctx.stroke();
    }
    drawPegs(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(pegs, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Kugeln im Flug
    var r = Math.max(1.5, Math.min(7, G.dx * 0.24, G.dy * 0.6)), q;
    balls.forEach(function (b) { q = flightXY(b, P); ball(q[0], q[1], r, shade(Math.max(0, b.i), b.k)); });
    // Vergleichskurven
    var t = target();
    if (ghost) curve(ghost.m, ghost.s, P.M, P.u, '#9db7d0', [3, 6], 2);
    if (t) curve(t.m, t.s, P.M, P.u, '#ff8fb8', [10, 7], 4);
    if (opt.exact) for (k = 0; k <= n; k++) { y = G.bot - 1 - P.M * P.u * probs[k]; if (y > G.bot - 2) continue; w = Math.max(3, G.dx * 0.94); x = G.X(k) - w / 2; ctx.fillStyle = 'rgba(7,22,37,.85)'; ctx.fillRect(x, y - 3, w, 6); ctx.fillStyle = '#fff'; ctx.fillRect(x, y - 1.5, w, 3); }
    if (opt.bell) {
      curve(mu, sg, P.M, P.u, '#4fe08c', null, 3.5);
      x = G.X(mu); ctx.strokeStyle = '#4fe08c'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(x, G.bins + 24); ctx.lineTo(x, G.bot); ctx.stroke(); ctx.setLineDash([]);
      if (!opt.ways) label('μ = ' + num(mu, 2), x, G.bins + 15, '#7ef0ac');
      if (sg * G.dx > 26 && mu + sg <= n + 0.5) {
        y = G.bot - P.M * P.u * bell(mu, sg, mu + sg); var x1 = G.X(mu + sg);
        ctx.strokeStyle = 'rgba(7,22,37,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.strokeStyle = '#4fe08c'; ctx.lineWidth = 2; ctx.stroke(); label('σ', (x + x1) / 2, y - 10, '#7ef0ac');
      }
    }
    if (t && level >= 0 && Math.abs(t.m - mu) * G.dx > 60) label(T.target, G.X(t.m), G.bot - P.M * P.u * bell(0, t.s, 0) - 12, '#ff8fb8');
    // Beschriftung passend zu den Reglern: p oben am Trichter, n rechts als Klammer
    x = G.X(n / 2); k = W < 480 ? 20 : 34; label(T.left + ' ' + pct(1 - p).replace(/[.,]0/, ''), x - k, 28, '#7dbcff', 13, 'right'); label(pct(p).replace(/[.,]0/, '') + ' ' + T.right, x + k, 28, '#ffb95e', 13, 'left');
    ctx.strokeStyle = '#c9b3ff'; ctx.lineWidth = 2; y = G.top + (n - 1) * G.dy; ctx.beginPath(); ctx.moveTo(W - 14, G.top - 5); ctx.lineTo(W - 8, G.top - 5); ctx.lineTo(W - 8, y + 5); ctx.lineTo(W - 14, y + 5); ctx.stroke();
    label('n = ' + n, W - 14, G.top + (y - G.top) * 0.36, '#c9b3ff', 13, 'right'); if (W > 560) label(n === 1 ? T.row : T.rows, W - 14, G.top + (y - G.top) * 0.36 + 17, '#c9b3ff', 13, 'right');
    if (one && !one.end) { q = flightXY(one, P); ball(q[0], q[1], Math.max(4, r), shade(Math.max(0, one.i), one.k)); }
  }
  function frame(t) {
    raf = 0; var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (!seen || document.hidden) { last = 0; return; }
    tick(dt);
    var w = want(), e = calm ? 1 : 1 - Math.exp(-dt * 9), busy = false;
    if (lo === null) { lo = w[0]; hi = w[1]; }
    if (Math.abs(w[0] - lo) + Math.abs(w[1] - hi) > 0.02) { lo += (w[0] - lo) * e; hi += (w[1] - hi) * e; busy = true; } else { lo = w[0]; hi = w[1]; }
    draw();
    if (t - tDom > 160) { tDom = t; dom(); }
    if (busy || balls.length || (one && !one.end) || (!hold && (run || pend))) raf = requestAnimationFrame(frame); else { last = 0; dom(); }
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  // ---------- Zahlen unter dem Bild ----------
  var shown = '';
  function dom() {
    var m = N ? sum / N : 0, s = N ? Math.sqrt(Math.max(0, sq / N - m * m)) : 0;
    $('nb-N').textContent = num(N, 0); $('nb-m').textContent = N ? fix(m, 2) : '–'; $('nb-s').textContent = N ? fix(s, 2) : '–';
    $('nb-mu').textContent = num(mu, 2); $('nb-sg').textContent = num(sg, 2);
    var h = note;
    if (one && !one.end) h = T.one + '<strong>' + (n <= 20 ? letters(one) || '…' : Math.max(0, one.i) + ' / ' + n) + '</strong>';
    else if (sel >= 0) {
      var c = choose(n, sel); h = fill(T.bin, { k: sel, j: n - sel, w: c === 1 ? T.w1 : fill(T.w, { c: big(c).replace('≈ ', EN ? 'about ' : 'rund ') }), c: big(c).replace('≈ ', ''), a: num(p, 2), b: num(1 - p, 2), q: pct(probs[sel]) }) + (N ? fill(T.cnt, { m: num(counts[sel], 0), N: num(N, 0), f: pct(counts[sel] / N) }) : T.cnt0);
    } else if (opt.range && sg > 0.01 && !note) {
      var a = Math.max(0, Math.ceil(mu - sg - 1e-9)), b = Math.min(n, Math.floor(mu + sg + 1e-9)), q = 0, f = 0; for (var k = a; k <= b; k++) { q += probs[k]; f += counts[k]; }
      h = fill(T.range, { a: a, b: b, q: pct(q), f: N ? fill(T.rangeF, { f: pct(f / N) }) : '' });
    }
    h = h || T.tip; if (h !== shown) { shown = h; msg.innerHTML = h; } msg.classList.toggle('good', won && h === note);
    canvas.setAttribute('aria-label', fill(T.alt, { n: n, p: num(p, 2), N: num(N, 0), m: N ? fix(m, 2) : '–' }));
  }

  // ---------- Regler ----------
  var ROWS = [
    { key: 'n', sym: 'n', col: 'vi', min: 1, max: NMAX, st: 1, get: function () { return n; }, set: function (v) { setup(v, p); }, txt: function () { return 'n = ' + n; } },
    { key: 'p', sym: 'p', col: 'or', min: 0, max: 1, st: 0.01, get: function () { return p; }, set: function (v) { setup(n, Math.round(v * 100) / 100); }, txt: function () { return 'p = ' + num(p, 2) + ' = ' + Math.round(p * 100) + (EN ? '%' : '\u00a0%'); } },
    { key: 'r', col: 'gy', min: 0, max: RATES.length - 1, st: 1, get: function () { return ri; }, set: function (v) { ri = v; owe = 0; }, txt: function () { return RATES[ri] === 1 ? T.rate1 : fill(T.rate, { r: num(RATES[ri], 0) }); } }
  ];
  ROWS.forEach(function (o) {
    var d = document.createElement('div'), w = T[o.key], id = 'nb-s-' + o.key; d.className = 'fa-row ' + o.col; o.el = d;
    d.innerHTML = '<label for="' + id + '"><span>' + w[0] + '</span><output></output></label><div><button type="button" aria-label="' + w[0] + ': ' + T.less + '">−</button><input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + o.st + '"><button type="button" aria-label="' + w[0] + ': ' + T.more + '">+</button></div><p aria-hidden="true"><span>' + w[1] + '</span><span>' + w[2] + '</span></p>';
    $('nb-sl').appendChild(d);
    var inp = d.querySelector('input'), b = d.querySelectorAll('button');
    function put(v) { if (o.key !== 'r') { won = false; mark(''); if (!touched) { touched = true; } setOpt('bell', true); if (opt.ways && !fits(o.key === 'n' ? v : n)) setOpt('ways', false); } o.set(v); sync(); wake(); }
    inp.addEventListener('input', function () { if (o.key !== 'r' && !hold) { hold = true; ghost = { m: mu, s: sg }; } put(+inp.value); });
    function free() { if (hold) { hold = false; ghost = null; check(); wake(); } }
    inp.addEventListener('change', free); inp.addEventListener('pointerup', free); inp.addEventListener('pointercancel', free); inp.addEventListener('blur', free);
    [-1, 1].forEach(function (s, i) { b[i].addEventListener('click', function () { var v = Math.max(o.min, Math.min(o.max, o.get() + s * o.st)); if (Math.abs(v - o.get()) < 1e-9) return; put(v); if (o.key !== 'r') check(); }); });
  });
  function c(col, s) { return '<b class="' + col + '">' + s + '</b>'; }
  function sync() {
    ROWS.forEach(function (o) { var i = o.el.querySelector('input'); if (+i.value !== o.get()) i.value = o.get(); i.setAttribute('aria-valuetext', o.txt()); o.el.querySelector('output').textContent = o.txt(); o.el.hidden = level >= 0 && o.key !== 'r' && LEVELS[level].free.indexOf(o.key) < 0; });
    $('nb-fm').innerHTML = c('gr', 'μ') + ' = ' + c('vi', 'n') + ' · ' + c('or', 'p') + ' = ' + c('vi', n) + ' · ' + c('or', num(p, 2)) + ' = ' + c('gr', num(mu, 2));
    $('nb-fs').innerHTML = c('gr', 'σ') + ' = √(' + c('vi', 'n') + ' · ' + c('or', 'p') + ' · (1 − ' + c('or', 'p') + ')) = √(' + c('vi', n) + ' · ' + c('or', num(p, 2)) + ' · ' + num(1 - p, 2) + ') = ' + c('gr', num(sg, 2));
    $('nb-fit').textContent = sg < 0.01 ? T.fit0 : sg * sg > 9 + 1e-9 ? T.fit2 : T.fit1;
    bGo.classList.toggle('stop', run); bGo.lastChild.nodeValue = run ? T.stop : T.go;
  }
  function mark(name) { document.querySelectorAll('[data-board]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-board') === name); }); }
  function setOpt(k, v) { opt[k] = v; var b = document.querySelector('[data-opt="' + k + '"]'); b.setAttribute('aria-pressed', v); wake(); }

  // ---------- Aufgaben ----------
  function check() {
    if (level < 0 || won) return;
    var L = LEVELS[level]; if ((L.mu !== undefined && Math.abs(mu - L.mu) > 0.02) || (L.sg && Math.abs(sg - L.sg) > 0.02)) return;
    won = true; solved[level] = true; sel = -1; note = L.ok[EN ? 1 : 0]; pend = 3000; bNext.hidden = level === LEVELS.length - 1;
    var b = document.querySelector('[data-level="' + level + '"]'); if (b.textContent.indexOf('✓') < 0) { b.textContent += ' ✓'; b.setAttribute('aria-label', b.textContent.replace(' ✓', ', ' + T.solved)); }
    dom(); wake();
  }
  function start(lv, name) {
    level = lv; won = false; sel = -1; touched = touched || lv >= 0; bNext.hidden = true; ghost = null; hold = false;
    document.querySelectorAll('[data-level]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-level') === lv); });
    task.hidden = lv < 0; var a = lv < 0 ? PRESETS[name] : [LEVELS[lv].n, LEVELS[lv].p];
    if (lv >= 0) { task.firstElementChild.innerHTML = '<strong>' + fill(T.task, { n: lv + 1 }) + '</strong>' + LEVELS[lv][EN ? 'en' : 'de']; run = false; setOpt('bell', true); setOpt('zoom', false); setOpt('range', false); }
    if (opt.ways && !fits(a[0])) setOpt('ways', false);
    mark(name || ''); setup(a[0], a[1]); sync();
  }
  document.querySelectorAll('[data-level]').forEach(function (b) { b.addEventListener('click', function () { start(+b.getAttribute('data-level')); reveal(); }); });
  document.querySelectorAll('[data-board]').forEach(function (b) { b.addEventListener('click', function () { start(-1, b.getAttribute('data-board')); run = true; sync(); wake(); }); });
  bNext.addEventListener('click', function () { start(level + 1); reveal(); });

  // Aufgabentext und Regler unter das stehende Bild holen
  function reveal() {
    var top = $('nb-top').getBoundingClientRect().bottom, y = task.getBoundingClientRect(); if (y.top >= top && $('nb-sl').getBoundingClientRect().bottom <= window.innerHeight) return;
    window.scrollBy({ top: y.top - Math.min(top, $('nb-top').offsetHeight + 63) - 8, behavior: calm ? 'auto' : 'smooth' });
  }

  // ---------- Knöpfe ----------
  function toggle() { run = !run; if (!run) pend = 0; owe = 0; if (one && one.end) one = null; if (note && !won) note = ''; sync(); wake(); }
  bGo.addEventListener('click', toggle);
  $('nb-one').addEventListener('click', function () { if (one && !one.end) { while (one.i < n) move(one, 1, 0, 1); finish(); } run = false; pend = 0; sel = -1; won = false; one = { i: -1, k: 0, d: 0, f: 0.3, o: 0, g: 0, path: [] }; sync(); dom(); wake(); });
  $('nb-many').addEventListener('click', function () { if (one && one.end) { one = null; if (!won) note = ''; } pend += 10000; wake(); });
  $('nb-clear').addEventListener('click', function () { run = false; sel = -1; won = false; clear(); sync(); });
  document.querySelectorAll('[data-opt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-opt'), v = !opt[k]; if (k === 'bell') touched = true;
      if (!won) note = ''; setOpt(k, v); if (v && k !== 'zoom') sel = -1;
      if (k === 'ways' && v) {
        note = T.ways; setOpt('zoom', false); lo = hi = null;
        if (!fits(n)) { var m = n; while (m > 2 && !fits(m)) m--; if (level >= 0) start(-1, 'fair'); setup(m, p); setOpt('ways', true); note = fill(T.waysN, { n: m }) + T.ways; mark(''); sync(); }
      }
      dom(); wake();
    });
  });

  // Fach antippen
  function pick(k) { sel = k === sel ? -1 : Math.max(0, Math.min(n, k)); if (!won) note = ''; dom(); wake(); }
  canvas.addEventListener('click', function (e) {
    var b = canvas.getBoundingClientRect(), y = e.clientY - b.top, k = Math.round((e.clientX - b.left - G.X(0)) / G.dx);
    if (y > G.bins && k >= 0 && k <= n) pick(k); else if (sel >= 0) pick(sel);
  });
  canvas.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var d = e.key === 'ArrowRight' ? 1 : -1, k = sel < 0 ? Math.round(mu) : Math.max(0, Math.min(n, sel + d)); if (k !== sel) pick(k); }
    else if (e.key === 'Escape' && sel >= 0) pick(sel);
  });

  function size() {
    var b = stage.getBoundingClientRect(); if (!b.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = b.width; H = b.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pegKey = ''; sprites = {};
    if (opt.ways && !fits(n)) setOpt('ways', false);
    if (lo === null) { lo = want()[0]; hi = want()[1]; } draw(); wake();
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (a) { seen = a[a.length - 1].isIntersecting; if (seen) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { pegKey = ''; wake(); });

  window.NAGELBRETT = { pmf: pmf, choose: choose, LEVELS: LEVELS, state: function () { return { n: n, p: p, N: N, counts: counts.slice(), balls: balls.length, sel: sel, run: run, opt: opt, level: level, won: won, geo: G }; } };   // zum Testen

  setup(12, 0.5); run = !calm; sync(); size();
})();
