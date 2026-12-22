// Serie "Gleichungen": alle interaktiven Bilder (DE und EN).
// Braucht terme.js und gleichungen.js. Jede Seite hat nur die Bilder, deren Elemente sie enthält.
(function () {
  var X = window.TERM, G = window.GLEICH, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, EN = X.EN, M = X.M;
  var fmt = G.fmt, DIV = G.DIV, segment = G.segment, x_ = G.xs();
  var T = EN ? {
    left: 'left', right: 'right', balanced: 'Balanced: x = ', isSol: ' is the solution ✓', heavyL: 'The left side is heavier. x is not ', heavyR: 'The right side is heavier. x is not ',
    off: 'Out of balance! Now do the same on the other side.', on: 'Still balanced. Is x on its own yet?', start: 'In balance. Get x on its own.', done: 'x is on its own: ',
    noX: 'There is no x on that side that you could take away.', noUnit: 'There is no weight left on that side.', firstOff: 'First make the scale balance again.',
    notYet: 'Dividing comes last: first only x may be on one side and only weights on the other.', gone: 'You have already divided. Start again or pick another equation.',
    never: 'The difference always stays the same. The scale never balances: no solution.', always: 'Both sides are always the same. Every x is a solution.',
    there: 'there', back: 'back', full: 'the whole x', oneSol: 'one solution', twoSol: 'two solutions', noSol: 'no solution', square: 'area', side: 'side',
    noNeg: 'No number squared gives a negative number: no solution.', zeroSq: 'Only 0² = 0: one solution.', D: 'Discriminant', zeros: 'The parabola cuts the x-axis ', times: ['not at all', 'once (it touches)', 'twice'],
    before: 'Before squaring only the upper curve counts. There is one intersection, at x = 3.', after: 'Squaring turns −3 and 3 into the same number. So the lower, dashed curve counts too, and x = −2 is added. That is the false solution.',
    exactLog: 'exactly', between: 'between'
  } : {
    left: 'links', right: 'rechts', balanced: 'Im Gleichgewicht: x = ', isSol: ' ist die Lösung ✓', heavyL: 'Links ist schwerer. x ist nicht ', heavyR: 'Rechts ist schwerer. x ist nicht ',
    off: 'Aus dem Gleichgewicht! Mach jetzt auf der anderen Seite dasselbe.', on: 'Immer noch im Gleichgewicht. Steht x schon allein?', start: 'Im Gleichgewicht. Bring x allein auf eine Seite.', done: 'x steht allein: ',
    noX: 'Auf dieser Seite ist kein x, das du wegnehmen kannst.', noUnit: 'Auf dieser Seite ist kein Gewicht mehr.', firstOff: 'Bring die Waage zuerst wieder ins Gleichgewicht.',
    notYet: 'Dividieren kommt zum Schluss: Zuerst dürfen auf einer Seite nur x und auf der anderen nur Gewichte liegen.', gone: 'Du hast schon dividiert. Fang von vorne an oder nimm eine andere Gleichung.',
    never: 'Der Unterschied bleibt immer gleich. Die Waage kommt nie ins Gleichgewicht: keine Lösung.', always: 'Beide Seiten sind immer gleich. Jedes x ist eine Lösung.',
    there: 'hin', back: 'zurück', full: 'das ganze x', oneSol: 'eine Lösung', twoSol: 'zwei Lösungen', noSol: 'keine Lösung', square: 'Fläche', side: 'Seite',
    noNeg: 'Keine Zahl zum Quadrat ergibt etwas Negatives: keine Lösung.', zeroSq: 'Nur 0² = 0: eine Lösung.', D: 'Diskriminante', zeros: 'Die Parabel schneidet die x-Achse ', times: ['gar nicht', 'einmal (sie berührt)', 'zweimal'],
    before: 'Vor dem Quadrieren zählt nur die obere Kurve. Es gibt einen Schnittpunkt, bei x = 3.', after: 'Beim Quadrieren wird aus −3 und 3 dieselbe Zahl. Darum zählt die untere, strichlierte Kurve plötzlich mit und x = −2 kommt dazu. Das ist die Scheinlösung.',
    exactLog: 'genau', between: 'zwischen'
  };

  function start(svg, W, H) { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = ''; }
  function text(g, x, y, cls, s, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' }, g, s); }
  function line(g, x1, y1, x2, y2, cls) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls }, g); }
  function par(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  function onResize(draw) { window.addEventListener('resize', draw); draw(); }
  function side(n, u) { // z. B. 3x + 1
    var a = n ? (n === 1 ? '' : n) + x_ : '';
    return a && u ? a + ' + ' + u : a || String(u);
  }

  // ---------- Waage ----------
  // s = {lx, l1, rx, r1}: so viele x-Päckchen und Einser-Gewichte liegen links und rechts, x = Gewicht eines Päckchens
  function drawScale(svg, s, x) {
    var W = width(svg, 560), H = 262, cx = W / 2, py = 196, arm = W * 0.27, pw = Math.min(W * 0.45, 236);
    var diff = s.lx * x + s.l1 - s.rx * x - s.r1, tilt = Math.max(-1, Math.min(1, diff / 4)) * 17;
    if (diff && Math.abs(tilt) < 6) tilt = diff > 0 ? 6 : -6;
    var old = +svg.getAttribute('data-tilt') || 0;
    svg.setAttribute('data-tilt', tilt);
    start(svg, W, H);
    svg.setAttribute('viewBox', '0 64 ' + W + ' ' + (H - 64)); // oben bleibt sonst viel leer
    el('path', { d: 'M' + cx + ' ' + (py + 4) + ' l-34 50 h68 z', 'class': 'foot' }, svg);
    var beam = el('g', { 'class': 'tilt' }, svg);
    line(beam, cx - arm, py, cx + arm, py, 'beam');
    beam.style.transformOrigin = cx + 'px ' + py + 'px';
    el('circle', { cx: cx, cy: py, r: 7, 'class': 'pin' }, svg);
    var plates = [[s.lx, s.l1, cx - arm], [s.rx, s.r1, cx + arm]].map(function (p) {
      var g = el('g', { 'class': 'tilt' }, svg), x0 = p[2] - pw / 2, y = py - 16;
      line(g, p[2], py, p[2], y, 'beam');
      el('rect', { x: x0, y: y, width: pw, height: 7, rx: 3.5, 'class': 'plate' }, g);
      var perX = Math.floor((pw - 6) / 38), perU = Math.floor((pw - 6) / 24), i, r, n;
      for (i = 0; i < p[0]; i++) {
        r = Math.floor(i / perX); n = Math.min(perX, p[0] - r * perX);
        var bx = p[2] - n * 19 + (i % perX) * 38 + 2;
        el('rect', { x: bx, y: y - 36 - r * 37, width: 34, height: 34, rx: 6, 'class': 'part px' }, g);
        text(g, bx + 17, y - 13 - r * 37, 'inl px', 'x');
      }
      var base = y - Math.ceil(p[0] / perX) * 37;
      for (i = 0; i < p[1]; i++) {
        r = Math.floor(i / perU); n = Math.min(perU, p[1] - r * perU);
        var ux = p[2] - n * 12 + (i % perU) * 24 + 12, uy = base - 12 - r * 23;
        el('circle', { cx: ux, cy: uy, r: 10.5, 'class': 'unit' }, g);
        text(g, ux, uy + 5, 'ut', '1');
      }
      return g;
    });
    function pose(t) {
      beam.style.transform = 'rotate(' + -Math.asin(t / arm) * 180 / Math.PI + 'deg)';
      plates[0].style.transform = 'translateY(' + t + 'px)';
      plates[1].style.transform = 'translateY(' + -t + 'px)';
    }
    pose(old);
    if (old !== tilt) { svg.getBoundingClientRect(); requestAnimationFrame(function () { pose(tilt); }); }
    return diff;
  }
  function read(b) { var p = b.getAttribute('data-p').split(',').map(Number); return { lx: p[0], l1: p[1], rx: p[2], r1: p[3], x: p[4] }; }
  function choose(id, cb) {
    var bs = document.querySelectorAll('#' + id + '-presets .chip');
    bs.forEach(function (b) { b.addEventListener('click', function () { bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); cb(read(b)); }); });
    return read(bs[0]);
  }

  // x ausprobieren: Regler für x, die Waage kippt
  function trial(id) {
    var svg = $(id + '-fig');
    if (!svg) return;
    var get = knob(id + '-x', draw), s = choose(id, function (n) { s = n; draw(); });
    function draw() {
      var x = get(), d = drawScale(svg, s, x), same = s.lx === s.rx;
      function calc(n, u) { return n ? (n > 1 ? n + '·' : '') + sp('cx', x) + (u ? ' + ' + u : '') + (n > 1 || u ? ' = ' + (n * x + u) : '') : String(u); }
      $(id + '-out').innerHTML = row('<b>' + side(s.lx, s.l1) + ' = ' + side(s.rx, s.r1) + '</b>') +
        row(T.left + ': ' + calc(s.lx, s.l1)) + row(T.right + ': ' + calc(s.rx, s.r1)) +
        (same ? row(s.l1 === s.r1 ? T.always : T.never, s.l1 === s.r1 ? 'ok' : 'note') :
          d ? row((d > 0 ? T.heavyL : T.heavyR) + x + '.', 'note') : row(T.balanced + x + T.isSol, 'ok'));
    }
    onResize(draw);
  }
  trial('gl1'); trial('gl12');

  // Auf beiden Seiten dasselbe tun: Knöpfe mit data-op
  function balance(id) {
    var svg = $(id + '-fig');
    if (!svg) return;
    var s0 = choose(id, function (n) { s0 = n; reset(); }), s, log;
    function reset() { s = { lx: s0.lx, l1: s0.l1, rx: s0.rx, r1: s0.r1 }; log = []; draw(T.start, 'hint'); }
    function eqn() { return [side(s.lx, s.l1), side(s.rx, s.r1)]; }
    function draw(msg, cls) {
      var d = drawScale(svg, s, s0.x), e = eqn();
      $(id + '-out').innerHTML = '<div class="eqs">' + log.map(function (l) {
        return '<span class="el">' + l[0] + '</span><span class="ee">=</span><span class="ero"><span class="er">' + l[1] + '</span><span class="eo">| ' + l[2] + '</span></span>';
      }).join('') + '<span class="el">' + e[0] + '</span><span class="ee' + (d ? ' flip' : '') + '">' + (d ? '≠' : '=') + '</span><span class="ero"><span class="er">' + e[1] + '</span></span></div>' + row(msg, cls);
    }
    function took(e, o) { // gleiche Schritte zusammenfassen: − 1, − 1, − 1 wird − 3
      var last = log[log.length - 1], kind = o === 'x' ? x_ : '';
      if (last && last[3] === o) { last[4]++; last[2] = M + ' ' + (o === 'x' ? last[4] : '') + (o === 'x' ? kind : last[4]); }
      else log.push([e[0], e[1], M + ' ' + (o === 'x' ? kind : 1), o, 1]);
    }
    function after() {
      var d = s.lx * s0.x + s.l1 - s.rx * s0.x - s.r1;
      if (d) return draw(T.off, 'note');
      if ((s.lx === 1 && !s.l1 && !s.rx) || (s.rx === 1 && !s.r1 && !s.lx)) return draw(T.done + '<b>x = ' + (s.lx ? s.r1 : s.l1) + '</b> ✓', 'ok');
      draw(T.on, 'hint');
    }
    var half = null; // Gleichung vor einem einseitigen Schritt
    document.querySelectorAll('#' + id + '-ops [data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var op = b.getAttribute('data-op'), e = eqn(), d = s.lx * s0.x + s.l1 - s.rx * s0.x - s.r1;
        if (op === 'reset') { half = null; return reset(); }
        if (op === 'l' || op === 'r') {
          var k = op === 'l' ? 'l1' : 'r1';
          if (!s[k]) return draw(T.noUnit, 'note');
          if (!d) half = e;
          s[k]--;
          if (d && s.lx * s0.x + s.l1 === s.rx * s0.x + s.r1) took(half, '1');
          return after();
        }
        if (d) return draw(T.firstOff, 'note');
        if (op === 'x' || op === '1') {
          var a = op === 'x' ? 'lx' : 'l1', c = op === 'x' ? 'rx' : 'r1';
          if (!s[a] || !s[c]) return draw(op === 'x' ? T.noX : T.noUnit, 'note');
          s[a]--; s[c]--; took(e, op);
          return after();
        }
        // Dividieren: nur noch x auf einer und Gewichte auf der anderen Seite
        var n = s.lx && !s.l1 && !s.rx ? s.lx : s.rx && !s.r1 && !s.lx ? s.rx : 0;
        if (n === 1) return draw(T.done + '<b>x = ' + (s.lx ? s.r1 : s.l1) + '</b> ✓', 'ok');
        if (!n) return draw(T.notYet, 'note');
        log.push([e[0], e[1], DIV + ' ' + n]);
        ['lx', 'l1', 'rx', 'r1'].forEach(function (k) { s[k] /= n; });
        after();
      });
    });
    window.addEventListener('resize', function () { drawScale(svg, s, s0.x); });
    reset();
  }
  balance('gl2'); balance('gl5'); balance('gl8');

  // ---------- Zahlenstrahl ----------
  function axis(svg, W, y, lo, hi, x0) {
    var u = (W - 2 * x0) / (hi - lo), k, step = u < 9 ? 5 : u < 17 ? 2 : 1;
    if (hi - lo > 60) step = 10;
    line(svg, x0 - 14, y, W - x0 + 14, y, 'axis');
    for (k = lo; k <= hi; k++) {
      var big = k % step === 0;
      line(svg, x0 + (k - lo) * u, y - (big ? 6 : 3), x0 + (k - lo) * u, y + (big ? 6 : 3), 'axis');
      if (big) text(svg, x0 + (k - lo) * u, y + 22, 'tick', fmt(k));
    }
    return function (v) { return x0 + (v - lo) * u; };
  }
  function arrow(svg, x1, x2, y, h, cls) { // Bogen von x1 nach x2, h nach oben positiv
    var s = h > 0 ? 1 : -1;
    el('path', { d: 'M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y - 2 * h) + ' ' + x2 + ' ' + y, 'class': 'jump ' + cls }, svg);
    var a = Math.atan2(2 * h, (x2 - x1) / 2), L = 11;
    [0.5, -0.5].forEach(function (d) {
      line(svg, x2, y, x2 - L * Math.cos(a + d), y - L * Math.sin(a + d), 'jump ' + cls);
    });
    return s;
  }

  // Plus und minus sind Gegenteile: hin und zurück springen
  (function jumps() {
    var svg = $('gl3-fig');
    if (!svg) return;
    var ga = knob('gl3-a', draw), gb = knob('gl3-b', draw), sign = 1;
    segment('gl3-seg', function (i) { sign = i ? -1 : 1; draw(); });
    function draw() {
      var a = ga(), b = gb(), x = b - sign * a, W = width(svg, 600), lo = Math.min(x, b) - 2, hi = Math.max(x, b) + 2;
      start(svg, W, 230);
      var px = axis(svg, W, 112, lo, hi, 26), mid = (px(x) + px(b)) / 2;
      arrow(svg, px(x), px(b), 104, 34, 'ja');
      text(svg, mid, 58, 'lab p1', T.there + ': ' + (sign > 0 ? '+' : M) + ' ' + a);
      arrow(svg, px(b), px(x), 142, -34, 'jb');
      text(svg, mid, 200, 'lab hf', T.back + ': ' + (sign > 0 ? M : '+') + ' ' + a);
      el('circle', { cx: px(x), cy: 112, r: 8, 'class': 'dotx' }, svg);
      el('circle', { cx: px(b), cy: 112, r: 8, 'class': 'dotb' }, svg);
      text(svg, px(x), 92, 'lab px', 'x');
      $('gl3-out').innerHTML = G.solve('x' + (sign > 0 ? '+' : '-') + a + '=' + b).html;
    }
    onResize(draw);
  })();

  // ---------- x dividiert durch n: Balken in n Teilen ----------
  (function parts() {
    var svg = $('gl6-fig');
    if (!svg) return;
    var gn = knob('gl6-n', draw), gk = knob('gl6-k', draw);
    function draw() {
      var n = gn(), k = gk(), W = width(svg, 600), x0 = 6, w = (W - 12) / n;
      start(svg, W, 150);
      text(svg, W / 2, 24, 'lab px', T.full + ' = ' + n + ' · ' + k + ' = ' + n * k);
      line(svg, x0, 38, W - 6, 38, 'dim px');
      for (var i = 0; i < n; i++) {
        el('rect', { x: x0 + i * w, y: 50, width: w, height: 50, 'class': 'part ' + (i ? 'px pale' : 'px') }, svg);
        text(svg, x0 + (i + 0.5) * w, 81, 'inl px', String(k));
      }
      text(svg, x0 + w / 2 < 40 ? x0 : x0 + w / 2, 126, 'cap', 'x ' + DIV + ' ' + n + ' = ' + k, x0 + w / 2 < 40 ? 'start' : 'middle');
      $('gl6-out').innerHTML = G.solve('x:' + n + '=' + k).html;
    }
    onResize(draw);
  })();

  // ---------- Rechenmaschine: hin und rückwärts ----------
  (function machine() {
    var svg = $('gl7-fig');
    if (!svg) return;
    var ga = knob('gl7-a', draw), gb = knob('gl7-b', draw), gc = knob('gl7-c', draw);
    function draw() {
      var a = ga(), b = gb(), c = gc(), W = width(svg, 620), u = W / 5, y1 = 62, y2 = 172, r = Math.min(26, u * 0.42);
      start(svg, W, 222);
      function at(i) { return u * (i + 0.5); }
      function go(y, i, j) { // Pfeil zwischen zwei Feldern
        var s = j > i ? 1 : -1, xa = at(i) + s * (r + 3), xb = at(j) - s * (r + 4);
        el('path', { d: 'M' + xa + ' ' + y + ' H' + xb + ' m' + -s * 6 + ' -5 l' + s * 6 + ' 5 l' + -s * 6 + ' 5', 'class': 'flow' }, svg);
      }
      function ball(i, y, s, cls) { el('circle', { cx: at(i), cy: y, r: r, 'class': 'part ' + cls }, svg); text(svg, at(i), y + 6, 'inl ' + cls, s); }
      function box(i, y, s, cls) { el('rect', { x: at(i) - r, y: y - 20, width: 2 * r, height: 40, rx: 7, 'class': 'part ' + cls }, svg); text(svg, at(i), y + 6, 'inl ' + cls, s); }
      text(svg, 4, 18, 'cap', T.there, 'start');
      ball(0, y1, 'x', 'px'); go(y1, 0, 1); box(1, y1, '· ' + a, 'p1'); go(y1, 1, 2); ball(2, y1, a + 'x', 'px'); go(y1, 2, 3); box(3, y1, (b < 0 ? M : '+') + ' ' + Math.abs(b), 'p1'); go(y1, 3, 4); ball(4, y1, fmt(c), 'p2');
      text(svg, W - 4, 130, 'cap', T.back, 'end');
      ball(4, y2, fmt(c), 'p2'); go(y2, 4, 3); box(3, y2, (b < 0 ? '+' : M) + ' ' + Math.abs(b), 'hf'); go(y2, 3, 2); ball(2, y2, fmt(c - b), 'px'); go(y2, 2, 1); box(1, y2, DIV + ' ' + a, 'hf'); go(y2, 1, 0); ball(0, y2, fmt((c - b) / a, 1), 'px');
      $('gl7-out').innerHTML = G.solve(a + 'x' + (b < 0 ? '-' + -b : '+' + b) + '=' + c).html;
    }
    $('gl7-b').addEventListener('change', draw);
    onResize(draw);
  })();

  // ---------- Bruchgleichung als Balken: x/a + x/b = c ----------
  (function fractions() {
    var svg = $('gl9-fig');
    if (!svg) return;
    var ga = knob('gl9-a', draw), gb = knob('gl9-b', draw), gc = knob('gl9-c', draw);
    function draw() {
      var a = ga(), b = gb(), c = gc(), n = a * b / X.gcd(a, b), na = n / a, nb = n / b, W = width(svg, 600), w = (W - 12) / n;
      start(svg, W, 236);
      function bar(y, from, count, cls, lab, all) {
        for (var i = 0; i < n; i++) {
          var on = all || (i >= from && i < from + count);
          el('rect', { x: 6 + i * w, y: y, width: w, height: 32, 'class': on ? 'part thin ' + (all ? (i < na ? 'p1' : i < na + nb ? 'hf' : 'px') : cls) : 'gone' }, svg);
        }
        text(svg, 6, y - 7, 'lab small ' + cls, lab, 'start');
      }
      bar(28, 0, na, 'p1', 'x/' + a + ' = ' + na + ' ' + (EN ? 'of' : 'von') + ' ' + n);
      bar(102, na, nb, 'hf', 'x/' + b + ' = ' + nb + ' ' + (EN ? 'of' : 'von') + ' ' + n);
      bar(176, 0, 0, 'px', T.full + ': ' + n + (EN ? ' parts' : ' Teile'), true);
      $('gl9-out').innerHTML = G.solve('x/' + a + '+x/' + b + '=' + c).html;
    }
    onResize(draw);
  })();

  // ---------- x² = a: zwei Zahlen mit demselben Quadrat ----------
  (function squares() {
    var svg = $('gl10-fig');
    if (!svg) return;
    var ga = knob('gl10-a', draw);
    function draw() {
      var a = ga(), W = width(svg, 600), r = Math.sqrt(Math.max(0, a)), whole = Math.round(r) === r, lab = whole ? fmt(r) : '√' + a;
      start(svg, W, 176);
      var px = axis(svg, W, 122, -7, 7, 24);
      if (a > 0) {
        [r, -r].forEach(function (v) { arrow(svg, px(0), px(v), 114, 30, 'ja'); el('circle', { cx: px(v), cy: 122, r: 8, 'class': 'dotx' }, svg); });
        text(svg, px(-r), 166, 'lab px', M + lab); text(svg, px(r), 166, 'lab px', lab);
        text(svg, W / 2, 26, 'lab p2', (whole ? '(' + M + lab + ')² = ' + lab + '² = ' : '(' + M + lab + ')² = (' + lab + ')² = ') + a);
      } else if (!a) { el('circle', { cx: px(0), cy: 122, r: 8, 'class': 'dotx' }, svg); text(svg, W / 2, 26, 'lab p2', '0² = 0'); }
      else text(svg, W / 2, 26, 'lab flip', 'x² = ' + fmt(a) + ' ✗');
      $('gl10-out').innerHTML = row('<b>' + x_ + '² = ' + fmt(a) + '</b>') + (a > 0 ? row(x_ + ' = ±' + (whole ? lab : G.rt(a) + ' ≈ ±' + fmt(r, 3))) + row(sp('p2', T.twoSol), 'ok') : row(a ? T.noNeg : T.zeroSq, a ? 'note' : 'ok'));
    }
    onResize(draw);
  })();

  // ---------- Koordinatensystem mit Kurven ----------
  function graph(svg, W, H, x0, x1, y0, y1) {
    start(svg, W, H);
    var p = 22, fx = function (x) { return p + (x - x0) * (W - 2 * p) / (x1 - x0); }, fy = function (y) { return H - p - (y - y0) * (H - 2 * p) / (y1 - y0); }, k;
    var ys = (H - 2 * p) / (y1 - y0) < 14 ? 5 : (H - 2 * p) / (y1 - y0) < 26 ? 2 : 1;
    for (k = Math.ceil(x0); k <= x1; k++) line(svg, fx(k), p, fx(k), H - p, 'grd');
    for (k = Math.ceil(y0 / ys) * ys; k <= y1; k += ys) line(svg, p, fy(k), W - p, fy(k), 'grd');
    line(svg, p - 6, fy(0), W - p + 6, fy(0), 'axis'); line(svg, fx(0), p - 6, fx(0), H - p + 6, 'axis');
    var xsz = (W - 2 * p) / (x1 - x0) < 24 ? 2 : 1;
    for (k = Math.ceil(x0 / xsz) * xsz; k <= x1; k += xsz) if (k) text(svg, fx(k), fy(0) + 17, 'tick', fmt(k));
    for (k = Math.ceil(y0 / ys) * ys; k <= y1; k += ys) if (k) text(svg, fx(0) - 6, fy(k) + 5, 'tick', fmt(k), 'end');
    return {
      x: fx, y: fy,
      curve: function (f, a, b, cls) {
        var d = '', on = false;
        for (var i = 0; i <= 200; i++) {
          var x = a + (b - a) * i / 200, y = f(x);
          if (!isFinite(y) || y < y0 - 0.001 || y > y1 + 0.001) { on = false; continue; }
          d += (on ? 'L' : 'M') + fx(x).toFixed(1) + ' ' + fy(y).toFixed(1); on = true;
        }
        el('path', { d: d, 'class': 'curve ' + cls }, svg);
      },
      dot: function (x, y, cls, s, dx, dy, anchor) {
        el('circle', { cx: fx(x), cy: fy(y), r: 7, 'class': cls }, svg);
        if (s) text(svg, fx(x) + (dx || 0), fy(y) + (dy || -14), 'inl ' + (cls === 'dotf' ? 'flip' : 'p2'), s, anchor);
      }
    };
  }

  // Diskriminante: Parabel y = x² − 4x + c hinauf und hinunter schieben
  (function discriminant() {
    var svg = $('gl11-fig');
    if (!svg) return;
    var gc = knob('gl11-c', draw);
    function draw() {
      var c = gc(), D = 16 - 4 * c, W = width(svg, 520), g = graph(svg, W, 300, -2, 6, -7, 9), n = D > 0 ? 2 : D === 0 ? 1 : 0, r = Math.sqrt(Math.max(0, D));
      g.curve(function (x) { return x * x - 4 * x + c; }, -2, 6, 'cv');
      if (n) (n === 2 ? [2 - r / 2, 2 + r / 2] : [2]).forEach(function (x) { g.dot(x, 0, 'dots'); });
      $('gl11-out').innerHTML = row('<b>' + x_ + '² ' + M + ' 4' + x_ + (c ? (c < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(c) : '') + ' = 0</b>') +
        row('D = b² ' + M + ' 4ac') + row('= (' + M + '4)² ' + M + ' 4·1·' + par(c) + ' = <b>' + fmt(D) + '</b>') +
        row(T.zeros + T.times[n] + ': <b>' + [T.noSol, T.oneSol, T.twoSol][n] + '</b>', n ? 'ok' : 'note');
    }
    onResize(draw);
  })();

  // ---------- Wurzel und Quadrat: Fläche und Seite ----------
  (function rootSquare() {
    var svg = $('gl13-fig');
    if (!svg) return;
    var gk = knob('gl13-k', draw);
    function draw() {
      var k = gk(), W = width(svg, 420), u = Math.min(30, (W - 70) / 9), s = k * u, x0 = (W - s) / 2, y0 = 14;
      start(svg, W, 9 * u + 54);
      el('rect', { x: x0, y: y0, width: s, height: s, 'class': 'part px' }, svg);
      for (var i = 1; i < k; i++) { line(svg, x0 + i * u, y0, x0 + i * u, y0 + s, 'gl'); line(svg, x0, y0 + i * u, x0 + s, y0 + i * u, 'gl'); }
      if (k > 2) text(svg, W / 2, y0 + s / 2 + 6, 'inl px', 'x = ' + k * k);
      line(svg, x0, y0 + s + 9, x0 + s, y0 + s + 9, 'dim d1');
      text(svg, W / 2, y0 + s + 32, 'lab p1', '√x = ' + k);
      $('gl13-out').innerHTML = G.solve('√x=' + k).html;
    }
    onResize(draw);
  })();

  // Woher die Scheinlösung kommt: √(x + 6) = x
  (function fakeSolution() {
    var svg = $('gl14-fig');
    if (!svg) return;
    var squared = false;
    segment('gl14-seg', function (i) { squared = i === 1; draw(); });
    function draw() {
      var W = width(svg, 540), g = graph(svg, W, 330, -7, 7, -4, 5);
      if (squared) g.curve(function (x) { return -Math.sqrt(x + 6); }, -6, 7, 'cv fake');
      g.curve(function (x) { return Math.sqrt(x + 6); }, -6, 7, 'cv');
      g.curve(function (x) { return x; }, -4, 5, 'cl');
      text(svg, g.x(-5), g.y(2), 'inl px', 'y = √(x + 6)');
      text(svg, g.x(1.5), g.y(0.8), 'inl hf', 'y = x', 'start');
      g.dot(3, 3, 'dots', 'x = 3', 0, -14);
      if (squared) g.dot(-2, -2, 'dotf', 'x = ' + M + '2', 2, -20, 'end');
      $('gl14-out').innerHTML = row(squared ? T.after : T.before);
    }
    onResize(draw);
  })();

  // ---------- Potenzen als Säulen ----------
  (function powers() {
    var svg = $('gl15-fig');
    if (!svg) return;
    var gb = knob('gl15-b', draw), gx = knob('gl15-x', draw);
    function draw() {
      var b = gb(), x = gx(), W = width(svg, 560), H = 300, n = 6, w = (W - 20) / (n + 1), top = Math.pow(b, x), max = Math.pow(b, Math.max(x, 3));
      start(svg, W, H);
      for (var i = 0; i <= n; i++) {
        var v = Math.pow(b, i), h = Math.min(1, v / max) * (H - 78), on = i === x;
        if (i <= x) {
          el('rect', { x: 10 + i * w + w * 0.14, y: H - 34 - h, width: w * 0.72, height: h, rx: 3, 'class': 'part ' + (on ? 'px' : 'p1') }, svg);
          text(svg, 10 + (i + 0.5) * w, H - 42 - h, on ? 'lab px' : 'lab small p1', String(v));
        }
        text(svg, 10 + (i + 0.5) * w, H - 12, on ? 'lab px' : 'tick', b + X.sup(i));
      }
      line(svg, 6, H - 34, W - 6, H - 34, 'axis');
      var f = []; for (i = 0; i < x; i++) f.push(b);
      $('gl15-out').innerHTML = row(b + '<sup>' + sp('cx', x) + '</sup>' + (x > 1 ? ' = ' + f.join('·') : '') + ' = <b>' + top + '</b>') + row('<b>' + b + '<sup>' + x_ + '</sup> = ' + top + ' → ' + x_ + ' = ' + x + '</b>');
    }
    onResize(draw);
  })();

  // Logarithmus ablesen: 2^x = a
  (function readLog() {
    var svg = $('gl16-fig');
    if (!svg) return;
    var ga = knob('gl16-a', draw);
    function draw() {
      var a = ga(), l = Math.log(a) / Math.LN2, W = width(svg, 540), g = graph(svg, W, 330, -1, 4.5, -2, 18), whole = Math.abs(l - Math.round(l)) < 1e-9;
      g.curve(function (x) { return Math.pow(2, x); }, -1, 4.5, 'cv');
      line(svg, g.x(0), g.y(a), g.x(l), g.y(a), 'read r1'); line(svg, g.x(l), g.y(a), g.x(l), g.y(0), 'read r2');
      g.dot(l, a, 'dots');
      text(svg, g.x(0) + 8, g.y(a) - 8, 'inl p1', String(a), 'start');
      text(svg, g.x(l), g.y(0) + 34, 'inl hf', (whole ? '' : '≈ ') + fmt(l, 2));
      text(svg, g.x(4.05) - 34, g.y(17), 'inl px', 'y = 2ˣ');
      $('gl16-out').innerHTML = row('<b>2<sup>' + x_ + '</sup> = ' + sp('p1', a) + '</b>') + row(x_ + ' = log<sub>2</sub>(' + sp('p1', a) + ') ' + (whole ? '= ' : '≈ ') + sp('hf', fmt(l, 3))) +
        row(whole ? T.exactLog + ': 2<sup>' + fmt(l) + '</sup> = ' + a + ' ✓' : T.between + ' ' + Math.floor(l) + (EN ? ' and ' : ' und ') + Math.ceil(l) + (EN ? ', because ' : ', denn ') + '2<sup>' + Math.floor(l) + '</sup> = ' + Math.pow(2, Math.floor(l)) + (EN ? ' and ' : ' und ') + '2<sup>' + Math.ceil(l) + '</sup> = ' + Math.pow(2, Math.ceil(l)), 'hint');
    }
    onResize(draw);
  })();

  // ---------- Einstiegsbilder ----------
  (function intros() {
    var s = $('gl-intro-scale');
    if (s) drawScale(s, { lx: 1, l1: 3, rx: 0, r1: 7 }, 4);
  })();
})();
