// Satz des Pythagoras: interaktive Grafik, Umlege-Beweis und Rechner (DE und EN)
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    dec: '.', approx: '≈', hyp: 'hypotenuse', leg: 'leg',
    rest: 'Free area', area: 'Area',
    btnSplit: 'Move the triangles', btnBack: 'Move them back',
    proof1: 'Free area: one big square c²',
    proof2: 'Free area: the two squares a² + b²',
    errNum: 'Please enter two positive numbers.',
    errHyp: 'The hypotenuse c must be longer than the leg. Otherwise there is no right triangle.',
    figLabel: 'Right triangle with squares on all three sides'
  } : {
    dec: ',', approx: '≈', hyp: 'Hypotenuse', leg: 'Kathete',
    rest: 'Freie Fläche', area: 'Fläche',
    btnSplit: 'Dreiecke umlegen', btnBack: 'Zurück umlegen',
    proof1: 'Freie Fläche: ein großes Quadrat c²',
    proof2: 'Freie Fläche: die zwei Quadrate a² + b²',
    errNum: 'Bitte zwei positive Zahlen eingeben.',
    errHyp: 'Die Hypotenuse c muss länger sein als die Kathete. Sonst gibt es kein rechtwinkliges Dreieck.',
    figLabel: 'Rechtwinkliges Dreieck mit Quadraten an allen drei Seiten'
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
  // Zahl mit "=" oder "≈" davor, je nachdem ob gerundet wurde
  function eqv(x) { return (isInt(x * 100) ? '= ' : T.approx + ' ') + fmt(x); }
  function sq(x) { return x < 0 ? '(' + fmt(x) + ')²' : fmt(x) + '²'; }
  function parse(s) { return parseFloat(String(s).replace(',', '.').trim()); }

  // ---------- 1) Dreieck mit Quadraten ----------
  var svg = $('pyth-fig');
  var ia = $('pa'), ib = $('pb'), ra = $('pa-r'), rb = $('pb-r');
  var cbGrid = $('p-grid'), cbSplit = $('p-split');

  function draw() {
    var a = parse(ia.value), b = parse(ib.value);
    if (!(a > 0) || !(b > 0)) return;
    var c = Math.hypot(a, b);

    // Mathe-Koordinaten (y nach oben): C = rechter Winkel, A rechts, B oben
    var C = [0, 0], A = [b, 0], B = [0, a], n = [a, b];
    var add = function (p, q, f) { f = f == null ? 1 : f; return [p[0] + f * q[0], p[1] + f * q[1]]; };
    var minX = -a, maxX = b + a, minY = -b, maxY = a + b;
    // Zeichenfläche passend zur Breite, damit die Schrift am Handy lesbar bleibt
    var W = Math.round(Math.max(340, Math.min(600, svg.parentNode.clientWidth || 600))), H = W, pad = W < 450 ? 34 : 46;
    var k = Math.min((W - 2 * pad) / (maxX - minX), (H - 2 * pad) / (maxY - minY));
    var offX = (W - k * (maxX - minX)) / 2, offY = (H - k * (maxY - minY)) / 2;
    function P(p) { return [offX + (p[0] - minX) * k, offY + (maxY - p[1]) * k]; }
    function pts(arr) { return arr.map(function (p) { var q = P(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    function line(p, q, attrs, g) { var u = P(p), v = P(q); attrs.x1 = u[0]; attrs.y1 = u[1]; attrs.x2 = v[0]; attrs.y2 = v[1]; return el('line', attrs, g); }
    function txt(p, s, cls, g, dx, dy) { var u = P(p); return el('text', { x: u[0] + (dx || 0), y: u[1] + (dy || 0), 'class': cls, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, s); }

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var sqA = [C, B, [-a, a], [-a, 0]];
    var sqB = [C, A, [b, -b], [0, -b]];
    var sqC = [A, B, add(B, n), add(A, n)];
    var t = (b * b) / (c * c);                 // Höhenfußpunkt: AH = b²/c
    var Hf = add(A, [B[0] - A[0], B[1] - A[1]], t);

    var g = el('g', {}, svg);
    el('polygon', { points: pts(sqA), 'class': 'fa' }, g);
    el('polygon', { points: pts(sqB), 'class': 'fb' }, g);
    if (cbSplit.checked) {
      el('polygon', { points: pts([Hf, B, add(B, n), add(Hf, n)]), 'class': 'fa' }, g);
      el('polygon', { points: pts([A, Hf, add(Hf, n), add(A, n)]), 'class': 'fb' }, g);
    } else {
      el('polygon', { points: pts(sqC), 'class': 'fc' }, g);
    }

    // Kästchen (Einheitsquadrate)
    if (cbGrid.checked) {
      var gg = el('g', { 'class': 'grid' }, g);
      for (var i = 1; i < a - 1e-9; i++) { line([-i, 0], [-i, a], {}, gg); line([0, i], [-a, i], {}, gg); }
      for (i = 1; i < b - 1e-9; i++) { line([i, 0], [i, -b], {}, gg); line([0, -i], [b, -i], {}, gg); }
      var u = [(B[0] - A[0]) / c, (B[1] - A[1]) / c], v = [n[0] / c, n[1] / c];
      for (i = 1; i < c - 1e-9; i++) {
        line(add(A, u, i), add(add(A, u, i), n), {}, gg);
        line(add(A, v, i), add(add(A, v, i), [B[0] - A[0], B[1] - A[1]]), {}, gg);
      }
    }

    // Umrisse der Quadrate
    el('polygon', { points: pts(sqA), 'class': 'sa' }, g);
    el('polygon', { points: pts(sqB), 'class': 'sb' }, g);
    el('polygon', { points: pts(sqC), 'class': 'sc' }, g);
    if (cbSplit.checked) {
      line(C, Hf, { 'class': 'alt' }, g);
      line(Hf, add(Hf, n), { 'class': 'cut' }, g);
    }

    // Dreieck
    el('polygon', { points: pts([C, A, B]), 'class': 'tri' }, g);
    var r = Math.min(0.22 * Math.min(a, b), 0.9);
    el('polyline', { points: pts([[r, 0], [r, r], [0, r]]), 'class': 'ra' }, g);

    // Beschriftungen
    var la = 'a² = ' + fmt(a * a), lb = 'b² = ' + fmt(b * b), lc = 'c² = ' + fmt(c * c);
    txt([-a / 2, a / 2], la, 'lbl la', g);
    txt([b / 2, -b / 2], lb, 'lbl lb', g);
    var mc = add(add(A, [B[0] - A[0], B[1] - A[1]], 0.5), n, 0.5);
    if (cbSplit.checked) {
      // Teilflächen im großen Quadrat
      var ma = add(add(Hf, [B[0] - Hf[0], B[1] - Hf[1]], 0.5), n, 0.62);
      var mb = add(add(A, [Hf[0] - A[0], Hf[1] - A[1]], 0.5), n, 0.62);
      if (k * (a * a / c) > 44) txt(ma, fmt(a * a), 'lbl la', g);
      if (k * (b * b / c) > 44) txt(mb, fmt(b * b), 'lbl lb', g);
      txt(add(add(A, [B[0] - A[0], B[1] - A[1]], 0.5), n, 0.25), lc, 'lbl lc', g);
    } else {
      txt(mc, lc, 'lbl lc', g);
    }
    // Seiten (nur Buchstaben, die Werte stehen in den Quadraten und in der Rechnung)
    txt([0, a * 0.75], 'a', 'side la', g, -14, 0);
    txt([b * 0.75, 0], 'b', 'side lb', g, 0, 16);
    txt([b / 2, a / 2], 'c', 'side lc', g, -(a / c) * 18, (b / c) * 18);

    // Rechnung unter der Grafik
    var cs = c * c;
    $('p-calc').innerHTML =
      '<span class="ca">' + fmt(a) + '²</span> + <span class="cb">' + fmt(b) + '²</span> = ' +
      '<span class="ca">' + fmt(a * a) + '</span> + <span class="cb">' + fmt(b * b) + '</span> = <b>' + fmt(cs) + '</b> = c²' +
      '<br>c = √' + fmt(cs) + ' <b>' + eqv(c) + '</b>';
    ra.value = a; rb.value = b;
    drawProof(a, b);
  }

  function sync(input, range) {
    input.addEventListener('input', draw);
    range.addEventListener('input', function () { input.value = range.value; draw(); });
  }
  sync(ia, ra); sync(ib, rb);
  cbGrid.addEventListener('change', draw);
  cbSplit.addEventListener('change', draw);
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-preset').split(',');
      ia.value = v[0]; ib.value = v[1]; draw();
    });
  });

  // ---------- 2) Umlege-Beweis ----------
  var proof = $('proof'), proofBtn = $('proof-btn'), proofTxt = $('proof-txt');
  var moved = false;
  function drawProof(a, b) {
    var s = a + b, W = 420, pad = 10, k = (W - 2 * pad) / s;
    function P(p) { return [pad + p[0] * k, pad + (s - p[1]) * k]; }
    function pts(arr) { return arr.map(function (p) { var q = P(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    proof.setAttribute('viewBox', '0 0 ' + W + ' ' + W);
    while (proof.firstChild) proof.removeChild(proof.firstChild);

    // Bild 1: Dreiecke in den Ecken, in der Mitte bleibt c² frei
    var cA = el('g', { 'class': 'hole' + (moved ? ' off' : '') }, proof);
    el('polygon', { points: pts([[a, 0], [s, a], [b, s], [0, b]]), 'class': 'fc' }, cA);
    var m1 = P([s / 2, s / 2]);
    el('text', { x: m1[0], y: m1[1], 'class': 'lbl lc', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, cA, 'c²');
    // Bild 2: a² unten links, b² oben rechts
    var cB = el('g', { 'class': 'hole' + (moved ? '' : ' off') }, proof);
    el('polygon', { points: pts([[0, 0], [a, 0], [a, a], [0, a]]), 'class': 'fa' }, cB);
    el('polygon', { points: pts([[a, a], [s, a], [s, s], [a, s]]), 'class': 'fb' }, cB);
    var m2 = P([a / 2, a / 2]), m3 = P([a + b / 2, a + b / 2]);
    el('text', { x: m2[0], y: m2[1], 'class': 'lbl la', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, cB, 'a²');
    el('text', { x: m3[0], y: m3[1], 'class': 'lbl lb', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, cB, 'b²');

    // Die vier gleichen Dreiecke. Zum Umlegen wird jedes nur verschoben (nicht gedreht).
    var tris = [
      { p: [[0, 0], [a, 0], [0, b]], d: [0, a] },
      { p: [[s, 0], [s, a], [a, 0]], d: [0, 0] },
      { p: [[s, s], [b, s], [s, a]], d: [-b, 0] },
      { p: [[0, s], [0, b], [b, s]], d: [a, -b] }
    ];
    tris.forEach(function (t) {
      var dx = t.d[0] * k, dy = -t.d[1] * k;
      var gt = el('g', { 'class': 'mv', 'data-dx': dx, 'data-dy': dy }, proof);
      gt.style.transform = moved ? 'translate(' + dx + 'px,' + dy + 'px)' : 'translate(0px,0px)';
      el('polygon', { points: pts(t.p), 'class': 'tri' }, gt);
    });
    el('rect', { x: pad, y: pad, width: W - 2 * pad, height: W - 2 * pad, 'class': 'frame' }, proof);
    proofBtn.textContent = moved ? T.btnBack : T.btnSplit;
    proofTxt.textContent = moved ? T.proof2 : T.proof1;
  }
  proofBtn.addEventListener('click', function () {
    moved = !moved;
    proof.querySelectorAll('g.mv').forEach(function (gt) {
      var dx = gt.getAttribute('data-dx'), dy = gt.getAttribute('data-dy');
      gt.style.transform = moved ? 'translate(' + dx + 'px,' + dy + 'px)' : 'translate(0px,0px)';
    });
    var holes = proof.querySelectorAll('g.hole');
    holes[0].classList.toggle('off', moved);
    holes[1].classList.toggle('off', !moved);
    proofBtn.textContent = moved ? T.btnBack : T.btnSplit;
    proofTxt.textContent = moved ? T.proof2 : T.proof1;
  });

  // ---------- 3) Rechner: dritte Seite ausrechnen ----------
  var want = $('want'), x1 = $('x1'), x2 = $('x2'), l1 = $('l1'), l2 = $('l2'), out = $('out');
  function labels() {
    var w = want.value;
    var names = { c: ['a', 'b'], a: ['b', 'c'], b: ['a', 'c'] }[w];
    l1.textContent = names[0] + (names[0] === 'c' ? ' (' + T.hyp + ')' : ' (' + T.leg + ')');
    l2.textContent = names[1] + (names[1] === 'c' ? ' (' + T.hyp + ')' : ' (' + T.leg + ')');
    l1.setAttribute('data-n', names[0]); l2.setAttribute('data-n', names[1]);
  }
  function calc() {
    var w = want.value, p = parse(x1.value), q = parse(x2.value);
    var n1 = l1.getAttribute('data-n'), n2 = l2.getAttribute('data-n');
    if (!(p > 0) || !(q > 0)) { out.innerHTML = '<p class="warn">' + T.errNum + '</p>'; return; }
    var lines;
    if (w === 'c') {
      var r = Math.sqrt(p * p + q * q);
      lines = [
        'c = √(a² + b²)',
        'c = √(' + sq(p) + ' + ' + sq(q) + ')',
        'c = √(' + fmt(p * p) + ' + ' + fmt(q * q) + ')',
        'c = √' + fmt(p * p + q * q),
        '<b>c ' + eqv(r) + '</b>'
      ];
    } else {
      // n1 ist die Kathete, n2 = c
      if (q <= p) { out.innerHTML = '<p class="warn">' + T.errHyp + '</p>'; return; }
      var r2 = Math.sqrt(q * q - p * p);
      lines = [
        w + ' = √(c² − ' + n1 + '²)',
        w + ' = √(' + sq(q) + ' − ' + sq(p) + ')',
        w + ' = √(' + fmt(q * q) + ' − ' + fmt(p * p) + ')',
        w + ' = √' + fmt(q * q - p * p),
        '<b>' + w + ' ' + eqv(r2) + '</b>'
      ];
    }
    // Doppelte Zeilen weglassen (z. B. bei ganzen Zahlen)
    lines = lines.filter(function (l, i) { return i === 0 || l !== lines[i - 1]; });
    out.innerHTML = lines.map(function (l) { return '<div>' + l + '</div>'; }).join('');
  }
  want.addEventListener('change', function () { labels(); calc(); });
  x1.addEventListener('input', calc);
  x2.addEventListener('input', calc);

  var lastW = 0;
  window.addEventListener('resize', function () {
    var w = svg.parentNode.clientWidth;
    if (Math.abs(w - lastW) > 20) { lastW = w; draw(); }
  });

  svg.setAttribute('aria-label', T.figLabel);
  labels(); calc(); draw();
})();
