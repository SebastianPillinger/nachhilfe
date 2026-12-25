// Kreise zeichnen dein Bild nach (Fourier-Reihe), DE und EN.
// Ablauf: Linie → gleichmäßig verteilte Punkte → pro Drehzahl k ein Kreis (Radius und Startwinkel) → Kreise aneinanderhängen.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    draw: 'Draw your own', cancel: 'Cancel', pause: 'Pause', play: 'Play', build: 'Add circles automatically', stop: 'Stop',
    mouse: 'Draw your own: hold the mouse button and draw right here', touch: 'Draw your own: tap here first',
    now: 'Draw something in one stroke', nowSub: 'As soon as you let go, the circles start.',
    short: 'That was a bit short. Keep holding and draw a whole shape.',
    one: '1 circle', many: '{n} circles', own: 'your drawing', alt: 'Rotating circles tracing: '
  } : {
    draw: 'Selbst zeichnen', cancel: 'Abbrechen', pause: 'Pause', play: 'Weiter', build: 'Automatisch mehr Kreise', stop: 'Stopp',
    mouse: 'Selbst zeichnen: Maustaste halten und direkt hier losmalen', touch: 'Selbst zeichnen: zuerst hier antippen',
    now: 'Zeichne etwas in einem Zug', nowSub: 'Sobald du loslässt, legen die Kreise los.',
    short: 'Das war etwas kurz. Halte gedrückt und zeichne eine ganze Figur.',
    one: '1 Kreis', many: '{n} Kreise', own: 'deine Zeichnung', alt: 'Drehende Kreise zeichnen nach: '
  };

  // Fertige Bilder, jeweils eine einzige Linie
  var SHAPES = {
    baum: 'M100 6L106 20L120 21L109 30L113 44L104 38L136 78L119 76L153 120L133 117L170 164Q142 157 115 161L115 186L85 186L85 161Q58 157 30 164L67 117L47 120L81 76L64 78L96 38L87 44L91 30L80 21L94 20Z',
    katze: 'M70 190C48 190 46 150 60 126C68 112 64 100 58 88C48 76 48 56 54 42L56 14L76 32C85 29 96 29 105 32L125 14L127 42C133 56 133 76 122 88C116 98 122 106 131 120C143 140 149 162 146 180C164 182 178 170 173 150C169 132 182 120 190 132C202 152 192 190 150 190Z',
    herz: 'M100 180C22 122 8 84 20 54C34 22 82 20 100 62C118 20 166 22 180 54C192 84 178 122 100 180Z',
    haus: 'M50 185L150 185L50 85L150 85L100 25L50 85L50 185L150 85L150 185',
    pi: 'M28 66C32 42 46 32 66 32L178 32L178 54L144 54L140 132C139 156 150 162 166 148L172 158C154 184 112 182 116 138L120 54L89 54C89 100 83 142 66 174L42 174C62 138 68 100 69 54C52 53 44 56 38 68Z'
  };

  var M = 1024;      // Punkte pro Runde
  var KMAX = 150;    // Drehzahlen von −150 bis 150
  var LAP = 14;      // Sekunden pro Runde
  var COUNTS = [];
  (function () {
    var n;
    for (n = 1; n <= 20; n++) COUNTS.push(n);
    for (n = 25; n <= 60; n += 5) COUNTS.push(n);
    for (n = 70; n <= 100; n += 10) COUNTS.push(n);
    COUNTS.push(125, 150, 200, 250, 2 * KMAX);
  })();

  var COS = new Float64Array(M), SIN = new Float64Array(M);
  for (var i = 0; i < M; i++) { COS[i] = Math.cos(2 * Math.PI * i / M); SIN[i] = Math.sin(2 * Math.PI * i / M); }

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('kz-stage'), canvas = $('kz-canvas'), ctx = canvas.getContext('2d');
  var range = $('kz-n'), out = $('kz-count'), hint = $('kz-hint'), ask = $('kz-ask'), msg = $('kz-msg');
  var bDraw = $('kz-draw'), bPause = $('kz-pause'), bBuild = $('kz-build');
  var chips = document.querySelectorAll('[data-shape]');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0;
  var pic = null;       // { target, circles, c0, mx, my, own }
  var curve = null;     // Bahn des Stifts bei der eingestellten Anzahl Kreise
  var t = 0;            // Runden seit dem Start
  var whole = false;    // schon die ganze Figur zeigen (nach der ersten Runde oder beim Schieben)
  var unfold = 0;       // Kreise klappen am Anfang auf
  var paused = calm, drawing = false, stroke = null, building = false, buildWait = 0;
  var visible = true, raf = 0, last = 0;

  // ---------- Mathematik ----------
  // Punkte mit gleichem Abstand entlang der Linie. Die Linie gilt als geschlossen.
  function resample(p, n) {
    var q = p.concat([p[0]]), len = [0], k;
    for (k = 1; k < q.length; k++) len.push(len[k - 1] + Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1]));
    var total = len[len.length - 1], res = [], j = 1;
    for (k = 0; k < n; k++) {
      var s = total * k / n;
      while (j < q.length - 1 && len[j] < s) j++;
      var d = len[j] - len[j - 1], f = d ? (s - len[j - 1]) / d : 0;
      res.push([q[j - 1][0] + (q[j][0] - q[j - 1][0]) * f, q[j - 1][1] + (q[j][1] - q[j - 1][1]) * f]);
    }
    return res;
  }

  // Offene Linie: denselben Weg zurückfahren, sonst entsteht ein Querstrich vom Ende zum Anfang
  function closed(p) {
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    p.forEach(function (a) { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); });
    var a = p[0], b = p[p.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.12 * Math.hypot(x1 - x0, y1 - y0)) return p;
    return p.concat(p.slice(1, -1).reverse());
  }

  function analyse(points, own) {
    var z = resample(closed(points), M), circles = [], c0 = [0, 0], mx = 0, my = 0;
    for (var k = -KMAX; k <= KMAX; k++) {
      var re = 0, im = 0;
      for (var n = 0; n < M; n++) {
        var m = ((k * n) % M + M) % M;
        re += z[n][0] * COS[m] + z[n][1] * SIN[m];
        im += z[n][1] * COS[m] - z[n][0] * SIN[m];
      }
      re /= M; im /= M;
      if (k === 0) c0 = [re, im];
      else circles.push({ k: k, re: re, im: im, r: Math.hypot(re, im) });
    }
    circles.sort(function (a, b) { return b.r - a.r; });
    z.forEach(function (p) { mx = Math.max(mx, Math.abs(p[0])); my = Math.max(my, Math.abs(p[1])); });
    return { target: z, circles: circles, c0: c0, mx: mx, my: my, own: own };
  }

  function count() { return COUNTS[+range.value]; }

  function makeCurve() {
    var n = count(), x = new Float64Array(M).fill(pic.c0[0]), y = new Float64Array(M).fill(pic.c0[1]);
    for (var j = 0; j < n; j++) {
      var c = pic.circles[j];
      for (var s = 0; s < M; s++) {
        var m = ((c.k * s) % M + M) % M;
        x[s] += c.re * COS[m] - c.im * SIN[m];
        y[s] += c.re * SIN[m] + c.im * COS[m];
      }
    }
    curve = { x: x, y: y };
  }

  // ---------- Zeichnen ----------
  function unit() { return Math.min(W, H) / 2; }
  function scale() {
    return pic.own ? Math.min(unit(), W / 2 / pic.mx, H / 2 / pic.my) : Math.min(W * 0.42 / pic.mx, H * 0.38 / pic.my);
  }

  function line(n, px, py) {
    ctx.beginPath();
    for (var j = 0; j < n; j++) { if (j) ctx.lineTo(px(j), py(j)); else ctx.moveTo(px(j), py(j)); }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (drawing) {
      if (stroke && stroke.length > 1) {
        line(stroke.length, function (j) { return stroke[j][0]; }, function (j) { return stroke[j][1]; });
        ctx.strokeStyle = 'rgba(255,196,107,.25)'; ctx.lineWidth = 11; ctx.stroke();
        ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 3.5; ctx.stroke();
      }
      return;
    }
    if (!pic) return;
    var S = scale(), X = function (x) { return W / 2 + x * S; }, mid = pic.own ? H / 2 : H * 0.44, Y = function (y) { return mid + y * S; }; // fertige Bilder etwas höher, unten steht der Hinweis

    // Vorlage ganz zart
    line(M, function (j) { return X(pic.target[j][0]); }, function (j) { return Y(pic.target[j][1]); });
    ctx.closePath();
    ctx.setLineDash([2, 7]); ctx.strokeStyle = 'rgba(200,222,243,.38)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);

    // Kreiskette
    var u = 1 - Math.pow(1 - unfold, 3), n = count(), ph = 2 * Math.PI * (t % 1);
    var x = X(pic.c0[0]), y = Y(pic.c0[1]), arm = [[x, y]];
    ctx.lineWidth = 1.2;
    for (var j = 0; j < n; j++) {
      var c = pic.circles[j], r = c.r * S * u, co = Math.cos(c.k * ph), si = Math.sin(c.k * ph);
      if (r > 0.6) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(125,184,236,' + (j < 6 ? 0.6 : 0.38) + ')'; ctx.stroke();
      }
      x += (c.re * co - c.im * si) * S * u;
      y += (c.re * si + c.im * co) * S * u;
      arm.push([x, y]);
    }
    line(arm.length, function (j) { return arm[j][0]; }, function (j) { return arm[j][1]; });
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.6; ctx.stroke();

    // Spur: vorne hell, hinten schwächer
    if (unfold >= 1) {
      var pos = (t % 1) * M, head = Math.floor(pos), len = whole ? M : head, parts = 32, step = M / parts;
      ctx.lineCap = 'butt';
      for (var pass = 0; pass < 2; pass++) {
        for (var from = 0; from < len; from += step) {
          var to = Math.min(from + step, len);
          ctx.beginPath();
          if (from === 0) ctx.moveTo(x, y);
          for (var s = from; s <= to; s++) {
            var m = ((head - s) % M + M) % M;
            if (s === from && from > 0) ctx.moveTo(X(curve.x[m]), Y(curve.y[m])); else ctx.lineTo(X(curve.x[m]), Y(curve.y[m]));
          }
          var a = 1 - 0.55 * from / M;
          ctx.strokeStyle = 'rgba(255,196,107,' + (pass ? a : a * 0.2) + ')';
          ctx.lineWidth = pass ? 3.2 : 11;
          ctx.stroke();
        }
      }
    }
    ctx.beginPath(); ctx.arc(x, y, 12, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(255,220,160,.28)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 2 * Math.PI); ctx.fillStyle = '#fff'; ctx.fill();
  }

  // ---------- Ablauf ----------
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!drawing && !paused) {
      if (unfold < 1) unfold = Math.min(1, unfold + dt / 0.9);
      else { t += dt / LAP; if (t >= 1) whole = true; }
    }
    if (building) {
      buildWait -= dt;
      if (buildWait <= 0) {
        if (+range.value >= COUNTS.length - 1) setBuilding(false);
        else { range.value = +range.value + 1; changed(); buildWait = pauseFor(); }
      }
    }
    render();
    kick();
  }
  function moving() { return visible && !drawing && (!paused || building); }
  function kick() {
    if (raf) return;
    if (moving()) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function pauseFor() { var n = count(); return n < 6 ? 1 : n < 20 ? 0.45 : 0.28; }

  function changed() {
    var n = count(), text = n === 1 ? T.one : T.many.replace('{n}', n);
    out.textContent = n;
    range.setAttribute('aria-valuetext', text);
    makeCurve();
  }
  function setPaused(on) {
    paused = on;
    bPause.textContent = on ? T.play : T.pause;
    kick();
  }
  function setBuilding(on) {
    building = on;
    bBuild.textContent = on ? T.stop : T.build;
    if (on) { if (+range.value >= COUNTS.length - 1) range.value = 0; whole = true; unfold = 1; changed(); buildWait = pauseFor(); render(); }
    kick();
  }
  function setDrawing(on) {
    drawing = on;
    stroke = null;
    stage.classList.toggle('drawing', on);
    ask.hidden = !on;
    hint.hidden = on || !!(pic && pic.own);
    bDraw.textContent = on ? T.cancel : T.draw;
    render();
    kick();
  }

  // id: Name des fertigen Bilds, null bei einer eigenen Zeichnung
  function show(points, id, name) {
    pic = analyse(points, id === null);
    t = 0;
    whole = calm;
    unfold = calm ? 1 : 0;
    setBuilding(false);
    changed();
    msg.textContent = '';
    canvas.setAttribute('aria-label', T.alt + name);
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-shape') === id ? 'true' : 'false'); });
    setDrawing(false);
    setPaused(calm);
  }

  function showShape(id) {
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pts = [], n = 1500;
    path.setAttribute('d', SHAPES[id]);
    var len = path.getTotalLength();
    for (var j = 0; j <= n; j++) { var p = path.getPointAtLength(len * j / n); pts.push([p.x / 100 - 1, p.y / 100 - 1]); }
    show(pts, id, document.querySelector('[data-shape="' + id + '"]').textContent);
  }

  // ---------- Selbst zeichnen ----------
  function at(ev) { var r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
  var pointer = null, wasDrawing = false, finished = -1000;

  canvas.addEventListener('pointerdown', function (ev) {
    if (pointer !== null || ev.button > 0) return;
    // Mit dem Finger scrollt die Seite, bis man das Zeichnen eingeschaltet hat
    if (!drawing && ev.pointerType !== 'mouse') return;
    ev.preventDefault();
    wasDrawing = drawing;
    pointer = ev.pointerId;
    canvas.setPointerCapture(pointer);
    if (!drawing) setDrawing(true);
    ask.hidden = true;
    msg.textContent = '';
    stroke = [at(ev)];
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (ev.pointerId !== pointer) return;
    var list = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [];
    (list.length ? list : [ev]).forEach(function (e) {
      var p = at(e), q = stroke[stroke.length - 1];
      p = [Math.max(0, Math.min(W, p[0])), Math.max(0, Math.min(H, p[1]))];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2) stroke.push(p);
    });
    render();
  });
  function finish(ev) {
    if (ev.pointerId !== pointer) return;
    pointer = null;
    finished = performance.now();
    var len = 0, j, k;
    for (j = 1; j < stroke.length; j++) len += Math.hypot(stroke[j][0] - stroke[j - 1][0], stroke[j][1] - stroke[j - 1][1]);
    if (len < 60) {
      // Nur geklickt: Zeichenfläche leeren und erklären. Beim zweiten Mal war der Strich zu kurz.
      setDrawing(true);
      if (wasDrawing) msg.textContent = T.short;
      return;
    }
    var p = stroke;
    // Zittern der Hand leicht glätten
    for (k = 0; k < 2; k++) p = p.map(function (a, i) {
      if (!i || i === p.length - 1) return a;
      return [(p[i - 1][0] + 2 * a[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * a[1] + p[i + 1][1]) / 4];
    });
    var u = unit();
    show(p.map(function (a) { return [(a[0] - W / 2) / u, (a[1] - H / 2) / u]; }), null, T.own);
  }
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', function (ev) {
    if (ev.pointerId !== pointer) return;
    pointer = null;
    setDrawing(true);
  });
  // Antippen mit dem Finger schaltet das Zeichnen ein (bei der Maus erledigt das pointerdown).
  // Der Klick direkt nach dem Loslassen gehört noch zur Zeichnung und zählt nicht.
  canvas.addEventListener('click', function () {
    if (!drawing && performance.now() - finished > 400) setDrawing(true);
  });

  // ---------- Bedienung ----------
  bDraw.addEventListener('click', function () { msg.textContent = ''; setDrawing(!drawing); });
  bPause.addEventListener('click', function () { if (drawing) setDrawing(false); setPaused(!paused); });
  bBuild.addEventListener('click', function () { if (drawing) setDrawing(false); setBuilding(!building); });
  range.addEventListener('input', function () {
    if (building) setBuilding(false);
    if (drawing) setDrawing(false);
    whole = true;
    unfold = 1;
    changed();
    render();
  });
  chips.forEach(function (b) { b.addEventListener('click', function () { showShape(b.getAttribute('data-shape')); }); });

  function size() {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width || (r.width === W && r.height === H)) return;
    W = r.width; H = r.height;
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    render();
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; kick(); }).observe(canvas);

  range.max = COUNTS.length - 1;
  range.value = 0; // beim Öffnen nur 1 Kreis, danach bleibt die gewählte Anzahl auch bei neuen Bildern
  hint.textContent = window.matchMedia && window.matchMedia('(hover: none)').matches ? T.touch : T.mouse;
  ask.querySelector('strong').textContent = T.now;
  ask.querySelector('span').textContent = T.nowSub;
  size();
  // Im Dezember startet der Tannenbaum, sonst die Katze
  showShape(new Date().getMonth() === 11 ? 'baum' : 'katze');
})();
