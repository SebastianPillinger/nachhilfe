// Nagelbrett (DE und EN): vier kurze Schritte, pro Schritt nur eine Idee und nur ein Bedienelement.
// 1 eine Kugel, 2 viele Kugeln, 3 Wege zählen, 4 schiefes Brett. Das Brett hat immer 8 Reihen.
// Jede Kugel würfelt wirklich an jedem Nagel. Fach k heißt: k-mal nach rechts.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en', ROWS = 8;
  var T = EN ? {
    left: 'left', right: 'right', bin: 'bin', mean: 'Average {m}',
    s: ['The ball bounces <strong>left or right</strong> at every peg, like flipping a coin. Where will it land?',
      'Now lots of balls. <strong>Guess first:</strong> which bin will get the most?',
      'Why the middle? <strong>Tap the bins</strong> and see how many paths lead there.',
      'Now the ball bounces to one side more often. <strong>Move the slider.</strong> What happens to the pile?'],
    start: ['Press the button and follow the ball.', 'Start with 100 balls.', 'Start at the far left with bin 0.', ''],
    end: '<strong>{k} × right</strong>, so the ball lands in <strong>bin {k}</strong>.',
    few: '{N} balls. You can roughly see a shape. Try more.', many: '{N} balls. The pile turns into a <strong>bell</strong>. The green line is the calculated bell curve.',
    w0: '<strong>Only 1 path</strong> leads to bin {k}: {d} every time.', w: '<strong>{c} paths</strong> lead to bin {k}.', all: ' The bell again: <strong>many paths, many balls.</strong>',
    skew: 'On average {n} · {p} = <strong>{m} × right</strong>. That is where the pile sits.',
    one: ['Drop a ball', 'Drop another ball'], next: ['Next: many balls', 'Next: why the middle?', 'Next: lopsided board', 'Back to the start'],
    alt: 'Peg board with 8 rows and bins 0 to 8. {N} balls have landed.', alt3: 'Peg board with 8 rows. Use the arrow keys to select a bin and see how many paths lead there.'
  } : {
    left: 'links', right: 'rechts', bin: 'Fach', mean: 'Durchschnitt {m}',
    s: ['Die Kugel springt an jedem Nagel <strong>links oder rechts</strong>, wie beim Münzwurf. Wo landet sie?',
      'Jetzt viele Kugeln. <strong>Rate zuerst:</strong> In welchem Fach landen die meisten?',
      'Warum gerade die Mitte? <strong>Tipp auf die Fächer</strong> und schau, wie viele Wege dorthin führen.',
      'Jetzt springt die Kugel öfter auf eine Seite. <strong>Verschieb den Regler.</strong> Was passiert mit dem Haufen?'],
    start: ['Drück den Knopf und verfolge die Kugel.', 'Fang mit 100 Kugeln an.', 'Beginn ganz links bei Fach 0.', ''],
    end: '<strong>{k}-mal rechts</strong>, also landet die Kugel in <strong>Fach {k}</strong>.',
    few: '{N} Kugeln. Die Form erkennst du schon ungefähr. Nimm mehr.', many: '{N} Kugeln. Der Haufen wird zur <strong>Glocke</strong>. Grün siehst du die berechnete Glockenkurve.',
    w0: 'Zu Fach {k} führt <strong>nur 1 Weg</strong>: jedes Mal {d}.', w: 'Zu Fach {k} führen <strong>{c} Wege</strong>.', all: ' Wieder die Glocke: <strong>viele Wege, viele Kugeln.</strong>',
    skew: 'Im Schnitt {n} · {p} = <strong>{m}‑mal rechts</strong>. Dort liegt der Haufen.',
    one: ['Kugel fallen lassen', 'Noch eine Kugel'], next: ['Weiter: viele Kugeln', 'Weiter: Warum die Mitte?', 'Weiter: schiefes Brett', 'Von vorne'],
    alt: 'Nagelbrett mit 8 Reihen und den Fächern 0 bis 8. {N} Kugeln sind gelandet.', alt3: 'Nagelbrett mit 8 Reihen. Mit den Pfeiltasten wählst du ein Fach und siehst, wie viele Wege dorthin führen.'
  };

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('nb-stage'), canvas = $('nb-canvas'), ctx = canvas.getContext('2d'), slider = $('nb-p');
  var step = 0, p = 0.5, counts, N, balls, queue, rate = 40, owe = 0, one = null, sel = -1, open = {};
  var W = 0, H = 0, G = null, raf = 0, last = 0, seen = true, shown = '';

  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function num(x) { var s = String(Math.round(x * 10) / 10); return EN ? s : s.replace('.', ','); }
  function choose(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
  function clear() { counts = []; for (var k = 0; k <= ROWS; k++) counts.push(0); N = 0; balls = []; queue = 0; owe = 0; one = null; }

  // ---------- Kugeln ----------
  // i Reihe, k bisher rechts, d nächster Sprung, f Fortschritt zum nächsten Nagel, g Fall ins Fach
  function make(f) { return { i: -1, k: 0, d: 0, f: f, g: 0, o: Math.random() - 0.5, path: [] }; }
  function move(b, dt, row) {
    if (b.i < ROWS) {
      b.f += dt / row;
      while (b.f >= 1 && b.i < ROWS) { b.f--; b.k += b.d; b.i++; b.d = b.i < ROWS && Math.random() < p ? 1 : 0; if (b.i > 0) b.path.push(b.k); }
      return false;
    }
    b.g += dt / (row > 0.2 ? 0.45 : 0.3); return b.g >= 1;
  }
  function land(k) { counts[k]++; N++; }
  function tick(dt) {
    if (queue) { owe += rate * dt; while (owe >= 1 && queue) { owe--; queue--; balls.push(make(Math.random() * 0.6)); } }
    balls = balls.filter(function (b) { if (!move(b, dt, 0.17)) return true; land(b.k); });
    if (one && !one.end && move(one, dt, 0.42)) { land(one.k); one.end = true; }
  }

  // ---------- Zeichnen ----------
  function geometry() {
    var top = 44, bot = H - 26, dx = Math.min((W - 16) / (ROWS + 1), 78), bh = (bot - top) * 0.55;
    return { top: top, bot: bot, dx: dx, dy: bh / ROWS, bins: top + bh, lim: (bot - top - bh) * 0.8, X: function (k) { return W / 2 + (k - ROWS / 2) * dx; } };
  }
  function pegX(i, j) { return G.X(ROWS / 2 + j - i / 2); }
  function pegY(i) { return G.top + i * G.dy; }
  // links blau, Mitte hell, rechts orange
  function color(i, k) {
    var t = i > 0 ? Math.max(-1, Math.min(1, (2 * k - i) / Math.sqrt(i) / 2)) : 0, m = [226, 234, 242], e = t < 0 ? [58, 150, 255] : [255, 158, 44], w = Math.abs(t);
    return 'rgb(' + m.map(function (v, j) { return Math.round(v + (e[j] - v) * w); }).join(',') + ')';
  }
  function dot(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function text(s, x, y, c, size, align) { ctx.font = '700 ' + size + 'px Inter, sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#0a1a33'; ctx.strokeText(s, x, y); ctx.fillStyle = c; ctx.fillText(s, x, y); }
  function bar(k, h, c) { var w = G.dx * 0.88, r = Math.min(4, h); ctx.fillStyle = c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(G.X(k) - w / 2, G.bot - h, w, h, [r, r, 0, 0]); else ctx.rect(G.X(k) - w / 2, G.bot - h, w, h); ctx.fill(); }
  function where(b, u) {
    if (b.i < 0) return [G.X(ROWS / 2), 12 + (G.top - 18) * b.f];
    if (b.i < ROWS) return [pegX(b.i, b.k) + (b.d - 0.5) * G.dx * b.f + (b.i ? b.o * G.dx * 0.12 : 0), pegY(b.i) - 6 + G.dy * (1.7 * b.f * b.f - 0.7 * b.f)];
    return [G.X(b.k) + b.o * G.dx * 0.4, G.bins - 6 + (G.bot - counts[b.k] * u - G.bins) * b.g * b.g];
  }
  function draw() {
    if (!W) return; G = geometry(); var k, i, j, x, y, small = W < 480;
    var dpr = canvas.width / W; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (step === 2 && sel >= 0) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(G.X(sel - 0.5), G.bins + 4, G.dx, H - G.bins - 4); }
    // Fächer
    ctx.strokeStyle = 'rgba(157,183,208,.4)'; ctx.lineWidth = 1; ctx.beginPath(); for (k = 0; k <= ROWS + 1; k++) { ctx.moveTo(G.X(k - 0.5), G.bins + 4); ctx.lineTo(G.X(k - 0.5), G.bot); } ctx.stroke();
    ctx.strokeStyle = '#9db7d0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(-0.5), G.bot); ctx.lineTo(G.X(ROWS + 0.5), G.bot); ctx.stroke();
    for (k = 0; k <= ROWS; k++) text(k, G.X(k), G.bot + 14, '#dbe7f3', small ? 13 : 15);
    // Wege zum gewählten Fach
    if (step === 2 && sel >= 0) {
      ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      for (i = 0; i < ROWS; i++) for (j = 0; j <= i; j++) if (j <= sel && sel - j <= ROWS - i) [0, 1].forEach(function (d) { var m = j + d; if (m > sel || sel - m > ROWS - i - 1) return; ctx.moveTo(pegX(i, j), pegY(i)); ctx.lineTo(pegX(i + 1, m), i + 1 === ROWS ? G.bins + 6 : pegY(i + 1)); });
      ctx.stroke();
    }
    // Haufen: erst einzelne Kugeln, später Balken
    var cols = Math.max(1, Math.round(G.dx * 0.9 / 9)), d = G.dx * 0.9 / cols, u = d / cols, max = Math.max.apply(null, counts), full = max * u > G.lim; if (full) u = G.lim / max;
    if (step === 2) for (k = 0; k <= ROWS; k++) { if (!open[k]) continue; var c = choose(ROWS, k), h = G.lim * c / 70; bar(k, h, color(ROWS, k)); text(c, G.X(k), G.bot - h - 12, '#fff', small ? 14 : 17); }
    else for (k = 0; k <= ROWS; k++) { if (full) bar(k, counts[k] * u, color(ROWS, k)); else for (i = 0; i < counts[k]; i++) dot(G.X(k) - G.dx * 0.45 + d * (i % cols + 0.5), G.bot - 1 - d * (Math.floor(i / cols) + 0.5), d / 2 - 0.3, color(ROWS, k)); }
    // Spur der einzelnen Kugel
    if (one) {
      ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(G.X(ROWS / 2), 24); if (one.i >= 0) ctx.lineTo(G.X(ROWS / 2), G.top - 6);
      one.path.forEach(function (v, n) { ctx.lineTo(pegX(n + 1, v), pegY(n + 1) - 6); }); if (one.end) ctx.lineTo(G.X(one.k), G.bot - counts[one.k] * u); else ctx.lineTo.apply(ctx, where(one, u)); ctx.stroke();
    }
    for (i = 0; i < ROWS; i++) for (j = 0; j <= i; j++) dot(pegX(i, j), pegY(i), small ? 2.6 : 3.6, '#9db7d0');
    var r = Math.min(7, G.dx * 0.15); balls.forEach(function (b) { var q = where(b, u); dot(q[0], q[1], r, color(b.i, b.k)); });
    if (one && !one.end) { var q = where(one, u); dot(q[0], q[1], r + 2, '#fff'); }
    // Trichter
    x = G.X(ROWS / 2); ctx.strokeStyle = '#9db7d0'; ctx.lineWidth = 2.5; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x - 24, 3); ctx.lineTo(x - 9, 18); ctx.lineTo(x - 9, 26); ctx.moveTo(x + 24, 3); ctx.lineTo(x + 9, 18); ctx.lineTo(x + 9, 26); ctx.stroke();
    if (step !== 2) { var a = Math.round(p * 100), z = EN ? '%' : ' %'; text(T.left + ' ' + (100 - a) + z, x - 32, 20, '#7dbcff', small ? 14 : 16, 'right'); text(a + z + ' ' + T.right, x + 32, 20, '#ffb95e', small ? 14 : 16, 'left'); }
    // Schritt 2: Glockenkurve, Schritt 4: Durchschnitt
    if (step === 1 && N >= 400) {
      var s = Math.sqrt(ROWS * 0.25); ctx.beginPath(); for (i = 0; i <= 120; i++) { x = -0.6 + (ROWS + 1.2) * i / 120; y = G.bot - N * u * Math.exp(-Math.pow((x - ROWS / 2) / s, 2) / 2) / (s * Math.sqrt(2 * Math.PI)); if (i) ctx.lineTo(G.X(x), y); else ctx.moveTo(G.X(x), y); }
      ctx.strokeStyle = '#0a1a33'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#4fe08c'; ctx.lineWidth = 4; ctx.stroke();
    }
    if (step === 3) { x = G.X(ROWS * p); ctx.strokeStyle = '#4fe08c'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(x, G.bins + 20); ctx.lineTo(x, G.bot); ctx.stroke(); ctx.setLineDash([]); text(fill(T.mean, { m: num(ROWS * p) }), Math.max(70, Math.min(W - 70, x)), G.bins + 10, '#7ef0ac', small ? 14 : 16); }
  }

  // ---------- Text unter dem Bild ----------
  function say() {
    var h = T.start[step];
    if (step === 0 && one) { var k = 0, w = one.path.map(function (v) { var s = v > k ? T.right : T.left; k = v; return s; }); h = one.end ? fill(T.end, { k: one.k }) : w.length ? w.join(', ') : '…'; }
    if (step === 1 && N) h = fill(N >= 400 ? T.many : T.few, { N: N });
    if (step === 2 && sel >= 0) { var c = choose(ROWS, sel); h = fill(c === 1 ? T.w0 : T.w, { k: sel, c: c, d: sel ? T.right : T.left }) + (Object.keys(open).length > ROWS ? T.all : ''); }
    if (step === 3 && (N || balls.length || queue)) h = fill(T.skew, { n: ROWS, p: num(p), m: num(ROWS * p) });
    if (h !== shown) { shown = h; $('nb-msg').innerHTML = h; }
    canvas.setAttribute('aria-label', step === 2 ? T.alt3 : fill(T.alt, { N: N }));
  }
  function frame(t) {
    raf = 0; if (!seen || document.hidden) { last = 0; return; }
    tick(Math.min(0.05, last ? (t - last) / 1000 : 0.016)); last = t; draw(); say();
    if (balls.length || queue || (one && !one.end)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  // ---------- Bedienung ----------
  function go(n) {
    step = n; p = n === 3 ? 0.7 : 0.5; slider.value = p * 100; sel = -1; open = {}; clear();
    document.querySelectorAll('[data-step]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-step') === n); });
    document.querySelectorAll('[data-for]').forEach(function (e) { e.hidden = +e.getAttribute('data-for') !== n; });
    $('nb-say').innerHTML = T.s[n]; $('nb-next').textContent = T.next[n]; $('nb-one').textContent = T.one[0]; $('nb-out').textContent = percent(); if (n === 3) pour(500, 250); say(); wake();
  }
  function percent() { return Math.round(p * 100) + (EN ? '%' : ' %'); }
  function pour(n, r) { rate = r; queue += n; wake(); }
  function pick(k) { sel = k; open[k] = true; say(); wake(); }
  document.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-step')); }); });
  $('nb-next').addEventListener('click', function () { go((step + 1) % 4); var y = $('nb-steps').getBoundingClientRect().top; if (y < 60) window.scrollBy(0, y - 75); });
  $('nb-one').addEventListener('click', function () { if (one && !one.end) { while (!move(one, 0.42, 0.42)); land(one.k); } one = make(0); this.textContent = T.one[1]; wake(); });
  $('nb-100').addEventListener('click', function () { pour(100, 45); });
  $('nb-1000').addEventListener('click', function () { pour(1000, 300); });
  $('nb-all').addEventListener('click', function () { for (var k = 0; k <= ROWS; k++) open[k] = true; if (sel < 0) sel = ROWS / 2; say(); wake(); });
  // Regler: beim Ziehen leeren, nach dem Loslassen fallen Kugeln
  slider.addEventListener('input', function () { p = slider.value / 100; clear(); $('nb-out').textContent = percent(); wake(); });
  slider.addEventListener('change', function () { clear(); pour(500, 250); });
  canvas.addEventListener('click', function (e) { if (step !== 2) return; var k = Math.round((e.clientX - canvas.getBoundingClientRect().left - G.X(0)) / G.dx); if (e.clientY - canvas.getBoundingClientRect().top > G.bins - 10 && k >= 0 && k <= ROWS) pick(k); });
  canvas.addEventListener('keydown', function (e) { if (step !== 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); pick(sel < 0 ? 0 : Math.max(0, Math.min(ROWS, sel + (e.key === 'ArrowRight' ? 1 : -1)))); });

  function size() { var b = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (!b.width) return; W = b.width; H = b.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); draw(); }
  if (window.IntersectionObserver) new IntersectionObserver(function (a) { seen = a[a.length - 1].isIntersecting; if (seen) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  window.NAGELBRETT = { state: function () { return { step: step, p: p, N: N, counts: counts.slice(), balls: balls.length, geo: G, open: open }; } };   // zum Testen
  go(0); size();
})();
