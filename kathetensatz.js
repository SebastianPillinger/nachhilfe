// Kathetensatz und Höhensatz: interaktive Grafik, Scherungs-Animation und Rechner (DE und EN)
// Bezeichnungen: rechter Winkel bei C, Hypotenuse c = AB, Höhe h auf c mit Fußpunkt H.
// p = HB liegt unter der Kathete a, q = AH liegt unter der Kathete b.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    dec: '.', approx: '≈',
    play: 'Play animation', again: 'Play again',
    st: ['Start: the square a² on the leg a.',
         'Step 1: shear. The square leans over until a corner sits on A. Same base, same height, so the area stays a².',
         'Step 2: turn by 90° around B. Turning does not change the area.',
         'Step 3: shear again, straight down. Now it is the rectangle c · p under the hypotenuse.'],
    err: 'These values do not fit a right triangle. Check them again.',
    errNum: 'Please enter two positive numbers.',
    figLabel: 'Right triangle with height h, segments p and q and the matching squares and rectangles',
    given: 'Given', wanted: 'Result'
  } : {
    dec: ',', approx: '≈',
    play: 'Animation abspielen', again: 'Nochmal abspielen',
    st: ['Start: das Quadrat a² über der Kathete a.',
         'Schritt 1: scheren. Das Quadrat kippt, bis eine Ecke auf A liegt. Gleiche Grundlinie, gleiche Höhe, also bleibt die Fläche a².',
         'Schritt 2: um 90° um B drehen. Drehen ändert die Fläche nicht.',
         'Schritt 3: nochmal scheren, gerade nach unten. Jetzt ist es das Rechteck c · p unter der Hypotenuse.'],
    err: 'Diese Werte passen zu keinem rechtwinkligen Dreieck. Bitte nochmal prüfen.',
    errNum: 'Bitte zwei positive Zahlen eingeben.',
    figLabel: 'Rechtwinkliges Dreieck mit Höhe h, Abschnitten p und q und den passenden Quadraten und Rechtecken',
    given: 'Gegeben', wanted: 'Ergebnis'
  };

  var NS = 'http://www.w3.org/2000/svg';
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function fmt(x, d) {
    if (d == null) d = 2;
    var r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return String(r).replace('.', T.dec);
  }
  function eqv(x) { return (isInt(x * 100) ? '= ' : T.approx + ' ') + fmt(x); }
  function parse(s) { return parseFloat(String(s).replace(',', '.').trim()); }
  function add(p, q, f) { f = f == null ? 1 : f; return [p[0] + f * q[0], p[1] + f * q[1]]; }
  function sub(p, q) { return [p[0] - q[0], p[1] - q[1]]; }
  function mid(arr) { var x = 0, y = 0; arr.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / arr.length, y / arr.length]; }

  // Zeichenhilfe: Mathe-Koordinaten (y nach oben) auf SVG abbilden, passend zu allen Punkten
  function makeView(svg, allPts, W, pad) {
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    allPts.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    var Hh = W * Math.min(1.15, Math.max(0.6, (maxY - minY) / (maxX - minX)));
    var k = Math.min((W - 2 * pad) / (maxX - minX), (Hh - 2 * pad) / (maxY - minY));
    var offX = (W - k * (maxX - minX)) / 2, offY = (Hh - k * (maxY - minY)) / 2;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Math.round(Hh));
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var v = {
      k: k,
      P: function (p) { return [offX + (p[0] - minX) * k, offY + (maxY - p[1]) * k]; },
      pts: function (arr) { return arr.map(function (p) { var q = v.P(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); },
      poly: function (arr, cls, g) { return el('polygon', { points: v.pts(arr), 'class': cls }, g); },
      line: function (p, q, cls, g) { var u = v.P(p), w = v.P(q); return el('line', { x1: u[0], y1: u[1], x2: w[0], y2: w[1], 'class': cls }, g); },
      txt: function (p, s, cls, g, dx, dy) { var u = v.P(p); return el('text', { x: u[0] + (dx || 0), y: u[1] + (dy || 0), 'class': cls, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, s); },
      // Einheitsgitter in einem Parallelogramm/Rechteck mit Ecke o und Seiten u, w
      grid: function (o, u, w, g) {
        var lu = Math.hypot(u[0], u[1]), lw = Math.hypot(w[0], w[1]), gg = el('g', { 'class': 'grid' }, g), i;
        for (i = 1; i < lu - 1e-9; i++) v.line(add(o, u, i / lu), add(add(o, u, i / lu), w), '', gg);
        for (i = 1; i < lw - 1e-9; i++) v.line(add(o, w, i / lw), add(add(o, w, i / lw), u), '', gg);
      }
    };
    return v;
  }

  // ---------- 1) Interaktive Grafik ----------
  var svg = $('ks-fig');
  var ip = $('kp'), iq = $('kq'), rp = $('kp-r'), rq = $('kq-r');
  var cbGrid = $('k-grid');
  var mode = 'kat';

  function geo(p, q) {
    var c = p + q, h = Math.sqrt(p * q);
    return { p: p, q: q, c: c, h: h, a: Math.sqrt(c * p), b: Math.sqrt(c * q),
      A: [0, 0], B: [c, 0], C: [q, h], H: [q, 0] };
  }

  function draw() {
    var p = parse(ip.value), q = parse(iq.value);
    if (!(p > 0) || !(q > 0)) return;
    var G = geo(p, q), A = G.A, B = G.B, C = G.C, H = G.H, a = G.a, b = G.b, c = G.c, h = G.h;
    var W = Math.round(Math.max(340, Math.min(640, svg.parentNode.clientWidth || 640)));
    var pad = W < 450 ? 30 : 44;
    var g, v;

    if (mode === 'kat') {
      var na = [h, p], nb = [-h, q];                      // nach außen, Länge a bzw. b
      var sqA = [B, C, add(C, na), add(B, na)];
      var sqB = [C, A, add(A, nb), add(C, nb)];
      var down = [0, -c];
      var reA = [H, B, add(B, down), add(H, down)];        // c · p
      var reB = [A, H, add(H, down), add(A, down)];        // c · q
      v = makeView(svg, sqA.concat(sqB, reA, reB), W, pad);
      g = el('g', {}, svg);
      v.poly(sqA, 'fa', g); v.poly(sqB, 'fb', g); v.poly(reA, 'fa', g); v.poly(reB, 'fb', g);
      if (cbGrid.checked) {
        v.grid(B, sub(C, B), na, g); v.grid(A, sub(C, A), nb, g);
        v.grid(H, [p, 0], down, g); v.grid(A, [q, 0], down, g);
      }
      v.poly(sqA, 'sa', g); v.poly(sqB, 'sb', g); v.poly(reA, 'sa', g); v.poly(reB, 'sb', g);
      v.line(C, H, 'alt', g); v.line(H, add(H, down), 'cut', g);
      v.poly([A, B, C], 'tri', g);
      v.txt(add(add(C, sub(B, C), 0.5), na, 0.62), 'a² = ' + fmt(a * a), 'lbl la', g);
      v.txt(add(add(C, sub(A, C), 0.5), nb, 0.62), 'b² = ' + fmt(b * b), 'lbl lb', g);
      if (v.k * p > 70) v.txt(mid(reA), 'c·p = ' + fmt(c * p), 'lbl la', g); else v.txt(mid(reA), fmt(c * p), 'lbl la', g);
      if (v.k * q > 70) v.txt(mid(reB), 'c·q = ' + fmt(c * q), 'lbl lb', g); else v.txt(mid(reB), fmt(c * q), 'lbl lb', g);
    } else {
      var sqH = [H, C, add(C, [-h, 0]), add(H, [-h, 0])];  // h² links an der Höhe
      var rePQ = [H, B, add(B, [0, -q]), add(H, [0, -q])]; // p · q unter p
      v = makeView(svg, [A, B, C].concat(sqH, rePQ), W, pad);
      g = el('g', {}, svg);
      v.poly([A, B, C], 'tri', g);
      v.poly(sqH, 'fh', g); v.poly(rePQ, 'fh', g);
      if (cbGrid.checked) { v.grid(H, [0, h], [-h, 0], g); v.grid(H, [p, 0], [0, -q], g); }
      v.poly(sqH, 'sh', g); v.poly(rePQ, 'sh', g);
      v.poly([A, B, C], 'tri-line', g);
      v.line(C, H, 'alt-h', g);
      // q nach unten geklappt: Bogen von A zur Ecke des Rechtecks
      var r = q * v.k, from = v.P(A), to = v.P([q, -q]);
      el('path', { d: 'M' + from[0] + ',' + from[1] + ' A' + r + ',' + r + ' 0 0 0 ' + to[0] + ',' + to[1], 'class': 'arc' }, g);
      v.txt(mid(sqH), 'h² = ' + fmt(h * h), 'lbl lh', g);
      v.txt(mid(rePQ), (v.k * p > 70 ? 'p·q = ' : '') + fmt(p * q), 'lbl lh', g);
      v.txt([q + p / 2, -q], 'p', 'side lh', g, 0, 16);
      v.txt([q, -q / 2], 'q', 'side lh', g, -14, 0);
    }
    // Beschriftung der Strecken
    var rr = Math.min(0.18 * Math.min(a, b), 0.8);
    var ua = [(B[0] - C[0]) / a, (B[1] - C[1]) / a], ub = [(A[0] - C[0]) / b, (A[1] - C[1]) / b];
    el('polyline', { points: v.pts([add(C, ua, rr), add(add(C, ua, rr), ub, rr), add(C, ub, rr)]), 'class': 'ra' }, g);
    v.txt(add(C, sub(B, C), 0.5), 'a', 'side la', g, 0, 0);
    v.txt(add(C, sub(A, C), 0.5), 'b', 'side lb', g, 0, 0);
    v.txt(add(H, [0, h / 2]), 'h', 'side lh', g, mode === 'kat' ? 12 : 12, 0);
    if (mode === 'kat') {
      v.txt([q + p / 2, 0], 'p', 'side', g, 0, 14);
      v.txt([q / 2, 0], 'q', 'side', g, 0, 14);
    }
    v.txt(A, 'A', 'pt', g, -12, 0); v.txt(B, 'B', 'pt', g, 12, 0); v.txt(C, 'C', 'pt', g, 0, -14); v.txt(H, 'H', 'pt', g, 10, mode === 'kat' ? -12 : 12);
    // a und b knapp außerhalb der Seite (Richtung nach außen), damit sie nicht mit h kollidieren
    var la = g.querySelectorAll('text.side.la')[0], lb = g.querySelectorAll('text.side.lb')[0];
    var ma = v.P(add(C, sub(B, C), 0.5)), mb = v.P(add(C, sub(A, C), 0.5));
    la.setAttribute('x', ma[0] + h / a * 16); la.setAttribute('y', ma[1] - p / a * 16);
    lb.setAttribute('x', mb[0] - h / b * 16); lb.setAttribute('y', mb[1] - q / b * 16);

    // Rechnung im Panel
    var out;
    if (mode === 'kat') {
      out = 'c = p + q = ' + fmt(p) + ' + ' + fmt(q) + ' = ' + fmt(c) +
        '<br><span class="ca">a² = c · p = ' + fmt(c) + ' · ' + fmt(p) + ' = <b>' + fmt(c * p) + '</b></span>' +
        '<br><span class="ca">a = √' + fmt(c * p) + ' ' + eqv(a) + '</span>' +
        '<br><span class="cb">b² = c · q = ' + fmt(c) + ' · ' + fmt(q) + ' = <b>' + fmt(c * q) + '</b></span>' +
        '<br><span class="cb">b = √' + fmt(c * q) + ' ' + eqv(b) + '</span>';
    } else {
      out = '<span class="ch">h² = p · q = ' + fmt(p) + ' · ' + fmt(q) + ' = <b>' + fmt(p * q) + '</b></span>' +
        '<br><span class="ch">h = √' + fmt(p * q) + ' <b>' + eqv(h) + '</b></span>';
    }
    $('k-calc').innerHTML = out;
    rp.value = p; rq.value = q;
    drawAnim();
  }

  function sync(input, range) {
    input.addEventListener('input', draw);
    range.addEventListener('input', function () { input.value = range.value; draw(); });
  }
  sync(ip, rp); sync(iq, rq);
  cbGrid.addEventListener('change', draw);
  document.querySelectorAll('[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      mode = btn.getAttribute('data-mode');
      document.querySelectorAll('[data-mode]').forEach(function (b2) { b2.setAttribute('aria-pressed', b2 === btn ? 'true' : 'false'); });
      $('k-note-kat').hidden = mode !== 'kat';
      $('k-note-h').hidden = mode === 'kat';
      draw();
    });
  });
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-preset').split(',');
      ip.value = v[0]; iq.value = v[1]; draw();
    });
  });

  // ---------- 2) Scherungs-Animation: Quadrat a² wird zum Rechteck c · p ----------
  var anim = $('anim'), tr = $('anim-t'), playBtn = $('anim-play'), stTxt = $('anim-txt');
  function lerp(P1, P2, t) { return [P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t]; }
  function rot(P0, O, ang) {
    var x = P0[0] - O[0], y = P0[1] - O[1], cs = Math.cos(ang), sn = Math.sin(ang);
    return [O[0] + x * cs - y * sn, O[1] + x * sn + y * cs];
  }
  function shape(G, t) {
    var A = G.A, B = G.B, C = G.C, H = G.H, n = [G.h, G.p], c = G.c;
    var S0 = [B, C, add(C, n), add(B, n)];
    var S1 = [B, A, add(A, n), add(B, n)];
    if (t <= 1) return S0.map(function (P0, i) { return lerp(P0, S1[i], t); });
    if (t <= 2) return S1.map(function (P0) { return rot(P0, B, (t - 1) * Math.PI / 2); });
    var S2 = S1.map(function (P0) { return rot(P0, B, Math.PI / 2); });
    var S3 = [B, add(B, [0, -c]), add(H, [0, -c]), H];
    return S2.map(function (P0, i) { return lerp(P0, S3[i], t - 2); });
  }
  function drawAnim() {
    var p = parse(ip.value), q = parse(iq.value);
    if (!(p > 0) || !(q > 0)) return;
    var G = geo(p, q), t = parseFloat(tr.value);
    // alle Zwischenstufen einschließen, damit nichts aus dem Bild ragt
    var all = [G.A, G.B, G.C];
    for (var s = 0; s <= 3; s += 0.25) all = all.concat(shape(G, s));
    var W = Math.round(Math.max(320, Math.min(520, anim.parentNode.clientWidth || 520)));
    var v = makeView(anim, all, W, 26);
    var g = el('g', {}, anim);
    var target = [G.H, G.B, add(G.B, [0, -G.c]), add(G.H, [0, -G.c])];
    var start = [G.B, G.C, add(G.C, [G.h, G.p]), add(G.B, [G.h, G.p])];
    v.poly(start, 'ghost', g); v.poly(target, 'ghost', g);
    v.poly([G.A, G.B, G.C], 'tri', g);
    v.line(G.C, G.H, 'alt', g);
    var S = shape(G, t);
    v.poly(S, 'fa moving', g);
    v.txt(mid(S), (t >= 2.999 ? 'c · p = ' : 'a² = ') + fmt(G.a * G.a), 'lbl la', g);
    v.txt(G.A, 'A', 'pt', g, -12, 0); v.txt(G.B, 'B', 'pt', g, 12, 0); v.txt(G.C, 'C', 'pt', g, 0, -14); v.txt(G.H, 'H', 'pt', g, -10, -12);
    stTxt.textContent = T.st[t <= 0.001 ? 0 : Math.min(3, Math.ceil(t - 1e-9))];
  }
  tr.addEventListener('input', drawAnim);
  var raf = null;
  playBtn.addEventListener('click', function () {
    if (raf) cancelAnimationFrame(raf);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { tr.value = 3; drawAnim(); playBtn.textContent = T.again; return; }
    var t0 = null, dur = 7500;
    function step(ts) {
      if (t0 == null) t0 = ts;
      var u = Math.min(1, (ts - t0) / dur);
      // je Schritt: kurz warten, dann bewegen
      var seg = u * 3, i = Math.floor(seg), f = seg - i;
      var e = f < 0.2 ? 0 : (f - 0.2) / 0.8; e = e * e * (3 - 2 * e);
      tr.value = Math.min(3, i + e);
      drawAnim();
      if (u < 1) raf = requestAnimationFrame(step); else { raf = null; playBtn.textContent = T.again; }
    }
    tr.value = 0; raf = requestAnimationFrame(step);
  });

  // ---------- 3) Rechner ----------
  var giv = $('giv'), x1 = $('x1'), x2 = $('x2'), l1 = $('l1'), l2 = $('l2'), out = $('out');
  function labels() {
    var pair = giv.value.split(',');
    l1.textContent = pair[0]; l2.textContent = pair[1];
  }
  function calc() {
    var pair = giv.value.split(','), u = parse(x1.value), w = parse(x2.value);
    if (!(u > 0) || !(w > 0)) { out.innerHTML = '<p class="warn">' + T.errNum + '</p>'; return; }
    var key = pair.join(''), L = [], p, q, c, a, b, h;
    function f(x) { return fmt(x); }
    if (key === 'pq') {
      p = u; q = w; c = p + q;
      L.push('c = p + q = ' + f(p) + ' + ' + f(q) + ' = ' + f(c));
    } else if (key === 'cp') {
      c = u; p = w; if (p >= c) return bad();
      q = c - p; L.push('q = c − p = ' + f(c) + ' − ' + f(p) + ' ' + eqv(q));
    } else if (key === 'ac') {
      a = u; c = w; if (a >= c) return bad();
      p = a * a / c; L.push('p = a² : c = ' + f(a) + '² : ' + f(c) + ' = ' + f(a * a) + ' : ' + f(c) + ' ' + eqv(p));
      q = c - p; L.push('q = c − p = ' + f(c) + ' − ' + f(p) + ' ' + eqv(q));
    } else if (key === 'ap') {
      a = u; p = w; if (p >= a) return bad();
      c = a * a / p; L.push('c = a² : p = ' + f(a) + '² : ' + f(p) + ' = ' + f(a * a) + ' : ' + f(p) + ' ' + eqv(c));
      q = c - p; L.push('q = c − p = ' + f(c) + ' − ' + f(p) + ' ' + eqv(q));
    } else if (key === 'hp') {
      h = u; p = w;
      q = h * h / p; L.push('q = h² : p = ' + f(h) + '² : ' + f(p) + ' = ' + f(h * h) + ' : ' + f(p) + ' ' + eqv(q));
      c = p + q; L.push('c = p + q = ' + f(p) + ' + ' + f(q) + ' ' + eqv(c));
    } else if (key === 'ab') {
      a = u; b = w; c = Math.hypot(a, b);
      L.push('c = √(a² + b²) = √(' + f(a * a) + ' + ' + f(b * b) + ') ' + eqv(c));
      p = a * a / c; L.push('p = a² : c = ' + f(a * a) + ' : ' + f(c) + ' ' + eqv(p));
      q = b * b / c; L.push('q = b² : c = ' + f(b * b) + ' : ' + f(c) + ' ' + eqv(q));
      h = a * b / c; L.push('h = a · b : c = ' + f(a) + ' · ' + f(b) + ' : ' + f(c) + ' = ' + f(a * b) + ' : ' + f(c) + ' ' + eqv(h));
    }
    if (h == null) { h = Math.sqrt(p * q); L.push('h = √(p · q) = √(' + f(p) + ' · ' + f(q) + ') = √' + f(p * q) + ' ' + eqv(h)); }
    if (a == null) { a = Math.sqrt(c * p); L.push('a = √(c · p) = √(' + f(c) + ' · ' + f(p) + ') = √' + f(c * p) + ' ' + eqv(a)); }
    if (b == null) { b = Math.sqrt(c * q); L.push('b = √(c · q) = √(' + f(c) + ' · ' + f(q) + ') = √' + f(c * q) + ' ' + eqv(b)); }
    out.innerHTML = L.map(function (l) { return '<div>' + l + '</div>'; }).join('') +
      '<div class="res"><b>' + T.wanted + ':</b> a ' + eqv(a) + ', b ' + eqv(b) + ', c ' + eqv(c) + ', h ' + eqv(h) + ', p ' + eqv(p) + ', q ' + eqv(q) + '</div>';
  }
  function bad() { out.innerHTML = '<p class="warn">' + T.err + '</p>'; }
  giv.addEventListener('change', function () { labels(); calc(); });
  x1.addEventListener('input', calc);
  x2.addEventListener('input', calc);

  var lastW = 0;
  window.addEventListener('resize', function () {
    var w = svg.parentNode.clientWidth;
    if (Math.abs(w - lastW) > 20) { lastW = w; draw(); }
  });
  svg.setAttribute('aria-label', T.figLabel);
  playBtn.textContent = T.play;
  labels(); calc(); draw();
})();
