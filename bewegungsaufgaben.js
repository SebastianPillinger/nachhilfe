// Textaufgaben, Teil 2: Bewegungsaufgaben, Entgegenfahren und Einholen (DE und EN).
// Braucht terme.js (DOM-Helfer) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var EN = X.EN, M = X.M, S = '\u00a0';
  var T = EN ? {
    start: '▶ Go', pause: '❚❚ Pause', again: '↺ Again',
    time: 'Time', wayA: 'Distance A', wayB: 'Distance B', gap: 'Gap', head: 'head start',
    carWay: 'Distance car', bikeWay: 'Distance bike',
    shrinkMeet: 'Every hour the gap shrinks by {x} km.', shrinkCatch: 'Every hour the gap shrinks by {x} km.',
    never: 'The gap never gets smaller. The car does not catch the bike.',
    met: 'Gap 0: they meet ✓', caught: 'Gap 0: caught up ✓',
    place: 'Position', perHour: 'in 1 h',
    together: 'together', table: 'Put everything into the table:', eqMeet: 'Together they cover the whole distance:', eqCatch: 'When one catches the other, both are at the same place:',
    tIs: 't is the driving time of ', earlier: ' starts earlier and so drives longer: ',
    result: 'Answer', check: 'Check', convert: 'Convert', clock: 'Clock time', nextDay: ' (next day)', diagram: 'As a distance-time graph:',
    about: 'about ', after: 'after ', meetA: 'They meet ', meetB: ' from where {n} started', catchA: 'The head start is made up ', catchC: '', catchB: ' from the start', lap: 'A laps B ',
    ofTime: ' of driving time', speed: 'The speed is ', dist: 'At the start they were ', dist2: ' apart',
    errNum: 'Please fill in every field with a number.', errV: 'Speeds must be greater than 0.', errS: 'The distance must be greater than 0.',
    errHead: 'Without a head start there is nothing to catch up. Enter a head start in distance or in time.',
    errSlow: 'A is not faster than B. Then the gap never gets smaller and A never catches B.',
    errEarly: 'The one who starts first covers the whole distance before the other one even sets off.',
    errClock: 'Please write the clock time like 8:30, or leave the field empty.'
  } : {
    start: '▶ Losfahren', pause: '❚❚ Pause', again: '↺ Nochmal',
    time: 'Zeit', wayA: 'Weg A', wayB: 'Weg B', gap: 'Abstand', head: 'Vorsprung',
    carWay: 'Weg Auto', bikeWay: 'Weg Rad',
    shrinkMeet: 'Jede Stunde wird der Abstand um {x} km kleiner.', shrinkCatch: 'Jede Stunde wird der Abstand um {x} km kleiner.',
    never: 'Der Abstand wird nie kleiner. Das Auto holt das Rad nicht ein.',
    met: 'Abstand 0: Sie treffen sich ✓', caught: 'Abstand 0: eingeholt ✓',
    place: 'Ort', perHour: 'in 1 h',
    together: 'zusammen', table: 'Alles in die Tabelle eintragen:', eqMeet: 'Zusammen fahren sie die ganze Strecke:', eqCatch: 'Beim Einholen sind beide am selben Ort:',
    tIs: 't ist die Fahrzeit von ', earlier: ' startet früher und fährt deshalb länger: ',
    result: 'Antwort', check: 'Probe', convert: 'Umrechnen', clock: 'Uhrzeit', nextDay: ' (nächster Tag)', diagram: 'So schaut es im Weg-Zeit-Diagramm aus:',
    about: 'rund ', after: 'nach ', meetA: 'Sie treffen sich ', meetB: ' vom Start von {n} entfernt', catchA: 'Der Vorsprung ist ', catchC: ' aufgeholt', catchB: ' vom Start entfernt', lap: 'A überrundet B ',
    ofTime: ' Fahrzeit', speed: 'Die Geschwindigkeit beträgt ', dist: 'Am Anfang waren sie ', dist2: ' voneinander entfernt',
    errNum: 'Bitte in jedes Feld eine Zahl eintragen.', errV: 'Geschwindigkeiten müssen größer als 0 sein.', errS: 'Die Entfernung muss größer als 0 sein.',
    errHead: 'Ohne Vorsprung gibt es nichts einzuholen. Trag einen Vorsprung als Weg oder als Zeit ein.',
    errSlow: 'A ist nicht schneller als B. Dann wird der Abstand nie kleiner und A holt B nie ein.',
    errEarly: 'Wer zuerst startet, hat schon die ganze Strecke geschafft, bevor der andere losfährt.',
    errClock: 'Bitte die Uhrzeit so schreiben: 8:30. Oder lass das Feld leer.'
  };

  // ---------- Zahlen und Zeiten ----------
  function round(n, d) { var f = Math.pow(10, d == null ? 4 : d); return Math.round((n + (n < 0 ? -1 : 1) * 1e-10) * f) / f; }
  function fmt(n, d) {
    var r = round(n, d), s = String(Math.abs(r));
    return (r < 0 ? M : '') + (EN ? s : s.replace('.', ','));
  }
  function exact(n, d) { return Math.abs(round(n, d) - n) < 1e-8; }
  function is(n, d) { return (exact(n, d) ? '= ' : '≈ ') + fmt(n, d); }
  function about(n, d) { return exact(n, d) ? '' : T.about; }
  function parse(s) {
    s = String(s).replace(/\s/g, '').replace(',', '.');
    return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
  }
  function op(s) { return sp('op', '|&nbsp;' + s); }
  // Zeit t (in h oder s) als "1 h 30 min" bzw. "3 min 20 s"
  function clockTime(t, unit) {
    var big = unit === 'h' ? 'h' : 'min', small = unit === 'h' ? 'min' : 's', n = unit === 'h' ? t * 60 : t;
    if (unit === 'h' && n < 1) return clockTime(t * 3600, 's');
    var r = Math.round(n), h = Math.floor(r / 60), m = r % 60;
    if (unit === 's' && r < 60) return about(n, 1) + fmt(n, 1) + S + 's';
    return about(n, 0) + [h ? h + S + big : '', m || !h ? m + S + small : ''].filter(Boolean).join(' ');
  }

  // ---------- Bewegung ----------
  // type 'meet': A startet bei 0, B bei s und kommt entgegen
  // type 'catch': A startet bei 0, B ist um s voraus, beide fahren nach rechts
  // dA, dB: so viel später startet A bzw. B
  function motion(c) {
    var dA = c.dA || 0, dB = c.dB || 0, meet = c.type === 'meet', tau;
    if (meet) tau = (c.s + c.vA * dA + c.vB * dB) / (c.vA + c.vB);
    else tau = c.vA > c.vB ? (c.s + c.vA * dA - c.vB * dB) / (c.vA - c.vB) : Infinity;
    function a(t) { return c.vA * Math.max(0, t - dA); }
    function b(t) { return meet ? c.s - c.vB * Math.max(0, t - dB) : c.s + c.vB * Math.max(0, t - dB); }
    return { a: a, b: b, tau: tau, place: isFinite(tau) ? a(tau) : NaN };
  }

  // ---------- Grafik-Bausteine ----------
  function text(p, x, y, cls, s, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' }, p, s); }
  function line(p, x1, y1, x2, y2, cls) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls }, p); }
  function vehicle(svg, kind, cls, x, y, left) {
    var g = el('g', { 'class': 'veh ' + cls, transform: 'translate(' + x.toFixed(1) + ' ' + y + ')' + (left ? ' scale(-1 1)' : '') }, svg);
    if (kind === 'bike') {
      el('path', { d: 'M-11 5 L-3 -5 H7 L11 5 M-3 -5 L1 5 H-11 M1 5 L7 -5 L6 -9 H10', 'class': 'bk' }, g);
      el('circle', { cx: -11, cy: 5, r: 7, 'class': 'bk' }, g);
      el('circle', { cx: 11, cy: 5, r: 7, 'class': 'bk' }, g);
      el('path', { d: 'M1 4 L3 -4 L-4 -7 L2 -16 L8 -9', 'class': 'rider' }, g);
      el('circle', { cx: 5, cy: -21, r: 4.5, 'class': 'body' }, g);
    } else {
      el('path', { d: 'M-23 6 V-2 Q-23 -5 -19 -6 L-14 -7 L-8 -15 H6 L14 -7 L20 -5 Q23 -4 23 -1 V6 Z', 'class': 'body' }, g);
      el('path', { d: 'M-10 -7 L-6 -12 H-2 V-7 Z M1 -7 V-12 H5 L10 -7 Z', 'class': 'win' }, g);
      el('circle', { cx: -12, cy: 6, r: 5, 'class': 'wheel' }, g);
      el('circle', { cx: 12, cy: 6, r: 5, 'class': 'wheel' }, g);
    }
    return g;
  }
  function niceStep(max, n) {
    var raw = max / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), q = raw / p;
    return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
  }

  // Straße mit zwei Spuren, darunter die Wege als Balken
  function drawRoad(svg, c, mo, t, smax) {
    var W = width(svg, 640), x0 = 30, x1 = W - 30, meet = c.type === 'meet', H = meet ? 192 : 222;
    function px(s) { return x0 + (x1 - x0) * s / smax; }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '';
    el('rect', { x: 0, y: 12, width: W, height: 92, rx: 8, 'class': 'road' }, svg);
    line(svg, 6, 58, W - 6, 58, 'lane');
    var a = mo.a(t), b = mo.b(t), done = Math.abs(a - b) < 1e-6 * smax;
    if (done) el('rect', { x: px(a) - 3, y: 12, width: 6, height: 92, 'class': 'meetbar' }, svg);
    vehicle(svg, 'car', 'va', px(a), 40);
    vehicle(svg, meet ? 'car' : 'bike', 'vb', px(b), meet ? 86 : 88, meet);
    var st = niceStep(smax, W < 420 ? 4 : 7);
    for (var k = 0; k * st <= smax + 1e-9; k++) {
      line(svg, px(k * st), 104, px(k * st), 111, 'tk');
      text(svg, px(k * st), 127, 'num', fmt(k * st) + (k === 0 ? ' km' : ''));
    }
    function bar(y, s1, s2, cls, lab) {
      var w = px(s2) - px(s1);
      if (w < 0.5) return;
      el('rect', { x: px(s1), y: y, width: w, height: 28, 'class': 'part ' + cls }, svg);
      if (lab && w > lab.length * 9 + 8) text(svg, (px(s1) + px(s2)) / 2, y + 20, 'inl ' + cls, lab);
    }
    if (meet) {
      bar(144, 0, a, 'p1', fmt(a, 0) + ' km');
      if (!done) bar(144, a, b, 'gap', T.gap);
      bar(144, b, c.s, 'hf', fmt(c.s - b, 0) + ' km');
    } else {
      bar(144, 0, a, 'p1', fmt(a, 0) + ' km');
      bar(180, 0, c.s, 'gap', T.head);
      bar(180, c.s, b, 'hf', fmt(b - c.s, 0) + ' km');
      if (done) line(svg, px(a), 138, px(a), 214, 'joint');
    }
  }

  // Weg-Zeit-Diagramm; t: bis hierher kräftig gezeichnet
  function drawDiagram(svg, W, c, mo, tmax, smax, t, u, showMeet) {
    var H = 300, x0 = 52, x1 = W - 22, y0 = H - 40, y1 = 34;
    function px(v) { return x0 + (x1 - x0) * v / tmax; }
    function py(v) { return y0 - (y0 - y1) * v / smax; }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '';
    var sx = niceStep(tmax, W < 420 ? 4 : 6), sy = niceStep(smax, 5), k;
    for (k = 0; k * sx <= tmax + 1e-9; k++) {
      line(svg, px(k * sx), y0, px(k * sx), y1, 'grd');
      text(svg, px(k * sx), y0 + 18, 'num', fmt(k * sx));
    }
    for (k = 0; k * sy <= smax + 1e-9; k++) {
      line(svg, x0, py(k * sy), x1, py(k * sy), 'grd');
      text(svg, x0 - 7, py(k * sy) + 5, 'num', fmt(k * sy), 'end');
    }
    line(svg, x0, y0, x1 + 8, y0, 'axis'); line(svg, x0, y0, x0, y1 - 8, 'axis');
    text(svg, x1 + 8, y0 + 34, 'cap', T.time + ' (' + u.t + ')', 'end');
    text(svg, 4, 16, 'cap', T.place + ' (' + u.s + ')', 'start');
    function path(f, d, end) {
      var pts = [0, d || 0, end].filter(function (v) { return v <= end; });
      return pts.map(function (v, i) { return (i ? 'L' : 'M') + px(v).toFixed(1) + ' ' + py(f(v)).toFixed(1); }).join(' ');
    }
    // B kann beim Entgegenfahren schon vor tmax am Ziel sein, A ebenso
    var endA = c.type === 'meet' ? Math.min(tmax, (c.dA || 0) + smax / c.vA) : tmax, endB = c.type === 'meet' ? Math.min(tmax, (c.dB || 0) + c.s / c.vB) : tmax;
    [[mo.a, c.dA, endA, 'wa'], [mo.b, c.dB, endB, 'wb']].forEach(function (g) {
      el('path', { d: path(g[0], g[1], g[2]), 'class': 'way pale ' + g[3] }, svg);
      if (t > 0) el('path', { d: path(g[0], g[1], Math.min(t, g[2])), 'class': 'way ' + g[3] }, svg);
    });
    if (showMeet && isFinite(mo.tau)) {
      var mx = px(mo.tau), my = py(mo.place);
      line(svg, mx, my, mx, y0, 'read'); line(svg, mx, my, x0, my, 'read');
      el('circle', { cx: mx, cy: my, r: 7, 'class': 'mdot' }, svg);
      text(svg, mx > W - 110 ? mx - 7 : mx + 7, y0 - 8, 'inl p2', about(mo.tau, 2).replace(T.about, '≈ ') + fmt(mo.tau, 2) + ' ' + u.t, mx > W - 110 ? 'end' : 'start');
      text(svg, x0 + 8, my - 8, 'inl p2', about(mo.place, 2).replace(T.about, '≈ ') + fmt(mo.place, 2) + ' ' + u.s, 'start');
    } else {
      [[mo.a, 'da'], [mo.b, 'db']].forEach(function (g) { el('circle', { cx: px(t), cy: py(g[0](t)), r: 6, 'class': g[1] }, svg); });
    }
  }
  function limits(c, mo) {
    var never = !isFinite(mo.tau), end = never ? 3 : mo.tau;
    return { end: end, tmax: end * 1.2, smax: c.type === 'meet' ? c.s : Math.max(mo.a(end), mo.b(end)) * (never ? 1 : 1.15) };
  }

  // ---------- Intro ----------
  (function intro() {
    var svg = $('bw-intro');
    if (!svg) return;
    el('rect', { x: 4, y: 26, width: 332, height: 84, rx: 8, 'class': 'road' }, svg);
    line(svg, 10, 68, 330, 68, 'lane');
    el('rect', { x: 185, y: 26, width: 6, height: 84, 'class': 'meetbar' }, svg);
    vehicle(svg, 'car', 'va', 60, 52);
    vehicle(svg, 'car', 'vb', 290, 95, true);
    [[92, 172, 47, 'aa'], [258, 204, 90, 'ab']].forEach(function (a) {
      var d = a[1] > a[0] ? -9 : 9;
      el('path', { d: 'M' + a[0] + ' ' + a[2] + ' H' + a[1] + ' m' + d + ' -6 l' + -d + ' 6 l' + d + ' 6', 'class': 'way ' + (a[3] === 'aa' ? 'wa' : 'wb') }, svg);
    });
    text(svg, 188, 134, 'lab p2', EN ? 'meeting point' : 'Treffpunkt');
  })();

  // ---------- Schritt 1: Weg = Geschwindigkeit mal Zeit ----------
  (function step1() {
    var svg = $('bw1-fig');
    if (!svg) return;
    var gv = knob('bw1-v', draw), gt = knob('bw1-t', draw);
    function draw() {
      var v = gv(), t = gt(), W = width(svg, 640), x0 = 26, x1 = W - 30, u = (x1 - x0) / 480;
      svg.setAttribute('viewBox', '0 0 ' + W + ' 160');
      svg.innerHTML = '';
      el('rect', { x: 0, y: 12, width: W, height: 48, rx: 8, 'class': 'road' }, svg);
      vehicle(svg, 'car', 'va', x0 + v * t * u, 42);
      for (var i = 0; i < t; i++) {
        var w = v * u, x = x0 + i * w;
        el('rect', { x: x, y: 76, width: w, height: 34, 'class': 'part p1' }, svg);
        if (w > 58) text(svg, x + w / 2, 99, 'inl p1', v + ' km');
        if (w > 26) text(svg, x + w / 2, 128, 'cap', '1 h');
      }
      text(svg, x0, 152, 'cap', t + ' · ' + v + ' km = ' + v * t + ' km', 'start');
      $('bw1-out').innerHTML = row('s = v·t') + row('s = ' + sp('p1', v) + '·' + t + ' = <b>' + v * t + ' km</b>');
    }
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Szene mit Zeitregler und Abspielen ----------
  // id: Vorsilbe der Elemente (id-s, id-a, id-b, id-t, id-play, id-road, id-dia, id-out)
  function scene(id, type) {
    var road = $(id + '-road');
    if (!road) return;
    var dia = $(id + '-dia'), out = $(id + '-out'), state = $(id + '-state'), slider = $(id + '-t'), play = $(id + '-play'), show = $(id + '-now');
    var gs = knob(id + '-s', reset), ga = knob(id + '-a', reset), gb = knob(id + '-b', reset);
    var c, mo, L, t = 0, raf = 0;
    function reset() {
      stop();
      c = { type: type, s: gs(), vA: ga(), vB: gb() };
      mo = motion(c); L = limits(c, mo); t = 0;
      slider.max = 1000;
      draw();
    }
    function draw() {
      var end = t >= L.end, done = end && isFinite(mo.tau), a = mo.a(t), b = mo.b(t);
      drawRoad(road, c, mo, t, L.smax);
      if (dia) drawDiagram(dia, width(dia, 640), c, mo, L.tmax, L.smax, t, { t: 'h', s: 'km' }, done);
      slider.value = Math.round(1000 * t / L.end);
      var now = clockTime(Math.round(t * 60) / 60, 'h');
      if (t < 1 / 120) now = '0' + S + 'min';
      show.textContent = now;
      slider.setAttribute('aria-valuetext', now);
      play.textContent = raf ? T.pause : end ? T.again : T.start;
      var meet = type === 'meet', wb = meet ? c.s - b : b - c.s;
      out.innerHTML =
        row((meet ? T.wayA : T.carWay) + ': ' + sp('p1', fmt(a, 0) + ' km')) +
        row((meet ? T.wayB : T.bikeWay) + ': ' + sp('hf', fmt(wb, 0) + ' km')) +
        row(T.gap + ': <b>' + fmt(Math.abs(b - a), 0) + ' km</b>') +
        row(meet ? T.shrinkMeet.replace('{x}', sp('p1', c.vA) + ' + ' + sp('hf', c.vB) + ' = ' + (c.vA + c.vB))
          : c.vA > c.vB ? T.shrinkCatch.replace('{x}', sp('p1', c.vA) + ' ' + M + ' ' + sp('hf', c.vB) + ' = ' + (c.vA - c.vB)) : T.never, isFinite(mo.tau) ? 'hint' : 'note');
      var msg = done ? (meet ? T.met : T.caught) : '';
      if (state.textContent !== msg) state.textContent = msg;
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    play.addEventListener('click', function () {
      if (raf) { stop(); draw(); return; }
      if (t >= L.end) t = 0;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { t = L.end; draw(); return; }
      var last = 0;
      function step(now) {
        if (last) t = Math.min(L.end, t + L.end * (now - last) / 5000);
        last = now;
        raf = t < L.end ? requestAnimationFrame(step) : 0;
        draw();
      }
      raf = requestAnimationFrame(step);
      draw();
    });
    slider.addEventListener('input', function () { stop(); t = L.end * slider.value / 1000; draw(); });
    window.addEventListener('resize', draw);
    reset();
  }
  scene('bw2', 'meet');
  scene('bw4', 'meet');
  scene('bw5', 'catch');
  scene('bw7', 'catch');

  // ---------- Rechenweg ----------
  // d: {type, want: 't' | 'v' | 's', s, vA, vB, t, d, first: 'A' | 'B', nA, nB, small: true für m und s, lap: true beim Überrunden, clock: Minuten seit 0:00}
  // d.d = Zeitvorsprung in h bzw. s; beim Einholen startet immer B zuerst
  // want 'v': beim Entgegenfahren ist vB gesucht, beim Einholen vA
  function solve(d) {
    var meet = d.type === 'meet', u = d.small ? { t: 's', s: 'm', v: 'm/s' } : { t: 'h', s: 'km', v: 'km/h' };
    var nA = d.nA || 'A', nB = d.nB || 'B', vA = d.vA, vB = d.vB, s = d.s, dl = d.d || 0, t = d.t, first = meet ? d.first || 'A' : 'B';
    var XT = sp('cx', 't'), XV = sp('cx', 'v'), XS = sp('cx', 's'), eq = '', head = '', A, B, ans;
    var need = [d.want === 't' ? 0 : t, d.want === 's' ? 0 : s, d.want === 'v' && !meet ? 1 : vA, d.want === 'v' && meet ? 1 : vB, dl];
    if (!need.every(isFinite)) return { err: T.errNum };
    if (need[2] <= 0 || need[3] <= 0) return { err: T.errV };
    if (meet && d.want !== 's' && s <= 0) return { err: T.errS };
    if (d.want === 't') {
      if (meet && (first === 'A' ? vA : vB) * dl >= s) return { err: T.errEarly };
      if (!meet && s + dl <= 0) return { err: T.errHead };
      if (!meet && vA <= vB) return { err: T.errSlow };
    }
    function r(x, o) { eq += row(x + (o ? ' ' + op(o) : ''), 'eq'); }
    function km(n) { return about(n, 2) + fmt(n, 2) + S + u.s; }
    var tA = XT, tB = XT;
    if (d.want === 't') {
      if (dl) {
        var early = '(' + XT + ' + ' + fmt(dl) + ')';
        if (first === 'A') tA = early; else tB = early;
        head = row(T.tIs + (first === 'A' ? nB : nA) + '. ' + (first === 'A' ? nA : nB) + T.earlier + XT + ' + ' + fmt(dl));
      }
      var left = fmt(vA) + '·' + tA, right = fmt(vB) + '·' + tB, vf = first === 'A' ? vA : vB, c, rest;
      if (meet) {
        c = vA + vB; rest = s - vf * dl;
        r(left + ' + ' + right + ' = ' + fmt(s));
        if (dl) {
          r(first === 'A' ? fmt(vA) + XT + ' + ' + fmt(vA * dl) + ' + ' + fmt(vB) + XT + ' = ' + fmt(s) : fmt(vA) + XT + ' + ' + fmt(vB) + XT + ' + ' + fmt(vB * dl) + ' = ' + fmt(s));
          r(fmt(c) + XT + ' + ' + fmt(vf * dl) + ' = ' + fmt(s), M + ' ' + fmt(vf * dl));
        }
      } else {
        c = vA - vB; rest = s + vB * dl;
        r(left + ' = ' + (s ? fmt(s) + ' + ' : '') + right);
        if (dl) r(fmt(vA) + XT + ' = ' + (s ? fmt(s) + ' + ' : '') + fmt(vB) + XT + ' + ' + fmt(vB * dl));
        eq = eq.replace(/<\/div>$/, ' ' + op(M + ' ' + fmt(vB) + XT) + '</div>');
        if (dl && s) r(fmt(c) + XT + ' = ' + fmt(s) + ' + ' + fmt(vB * dl));
      }
      r((c === 1 ? '' : fmt(c)) + XT + ' = ' + fmt(rest) + (c === 1 ? ' ' + u.t : ''), c === 1 ? '' : ': ' + fmt(c));
      t = rest / c;
      if (c !== 1) r(XT + ' ' + is(t) + ' ' + u.t);
    } else if (d.want === 'v') {
      var known = (meet ? vA : vB) * t, all;
      if (meet) {
        all = s - known;
        if (all <= 0) return { err: T.errS };
        r(fmt(vA) + '·' + fmt(t) + ' + ' + XV + '·' + fmt(t) + ' = ' + fmt(s));
        r(fmt(known) + ' + ' + (t === 1 ? '' : fmt(t)) + XV + ' = ' + fmt(s), M + ' ' + fmt(known));
      } else {
        all = s + known;
        r(XV + '·' + fmt(t) + ' = ' + fmt(s) + ' + ' + fmt(vB) + '·' + fmt(t));
      }
      r((t === 1 ? '' : fmt(t)) + XV + ' = ' + fmt(all), t === 1 ? '' : ': ' + fmt(t));
      if (meet) vB = all / t; else vA = all / t;
      if (t !== 1) r(XV + ' ' + is(all / t));
    } else {
      s = (vA + vB) * t;
      r(fmt(vA) + '·' + fmt(t) + ' + ' + fmt(vB) + '·' + fmt(t) + ' = ' + XS);
      r(fmt(vA * t) + ' + ' + fmt(vB * t) + ' = ' + XS);
      r(XS + ' ' + is(s));
    }
    var realA = t + (first === 'A' ? dl : 0), realB = t + (first === 'B' ? dl : 0), wA = vA * realA, wB = vB * realB;
    var hasT = d.want === 't', cellT = hasT ? null : fmt(t), showVA = d.want === 'v' && !meet ? XV : fmt(vA), showVB = d.want === 'v' && meet ? XV : fmt(vB);
    function strip(x) { return x.replace(/^\(|\)$/g, ''); }
    A = [nA, showVA, cellT || strip(tA), showVA + '·' + (cellT || tA)];
    B = [nB, showVB, cellT || strip(tB), (!meet && s ? fmt(s) + ' + ' : '') + showVB + '·' + (cellT || tB)];
    var tab = '<table class="mixtab"><thead><tr><th scope="col"></th>' + ['v (' + u.v + ')', 't (' + u.t + ')', (EN ? 'distance (' : 'Weg (') + u.s + ')'].map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      [A, B].concat(meet ? [[T.together, '', '', d.want === 's' ? XS : fmt(s)]] : []).map(function (q, i) {
        return '<tr' + (i === 2 ? ' class="sum"' : '') + '><th scope="row">' + q[0] + '</th>' + q.slice(1).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    if (hasT) {
      if (u.t === 'h' && !exact(t, 0)) {
        var fr = t - Math.floor(t);
        eq += row(T.convert + ': ' + fmt(fr) + '·60 ' + is(fr * 60, 0) + ' min' + (t > 1 ? ', ' + fmt(t) + ' h ' + (exact(t * 60, 0) ? '= ' : '≈ ') + clockTime(t, 'h').replace(T.about, '') : ''));
      }
      ans = (d.lap ? T.lap : meet ? T.meetA : T.catchA) + T.after + '<b>' + clockTime(t, u.t) + '</b>' + (dl ? T.ofTime + ' (' + (first === 'A' ? nB : nA) + ')' : '') + (d.lap ? '' : (meet ? '' : T.catchC) + ', <b>' + km(wA) + '</b>' + (meet ? T.meetB.replace('{n}', nA) : T.catchB));
    } else if (d.want === 'v') ans = T.speed + '<b>' + about(meet ? vB : vA, 2) + fmt(meet ? vB : vA, 2) + S + u.v + '</b>';
    else ans = T.dist + '<b>' + km(s) + '</b>' + T.dist2;
    var clock = '';
    if (hasT && d.clock != null) {
      var end = Math.round(d.clock + (dl + t) * 60), hm = function (m) { m = m % 1440; return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
      clock = row(T.clock + ': ' + hm(d.clock) + (dl ? ' + ' + clockTime(dl, 'h') : '') + ' + ' + clockTime(t, 'h').replace(T.about, '') + (exact(t * 60, 0) ? ' = ' : ' ≈ ') + '<b>' + hm(end) + (EN ? '' : ' Uhr') + '</b>' + (end >= 1440 ? T.nextDay : ''), 'res');
    }
    function prod(v, q) { var ok = exact(v) && exact(q); return fmt(v) + '·' + fmt(q) + (ok ? ' = ' : ' ≈ ') + fmt(v * q, 2); }
    var chk = meet ? prod(vA, realA) + ', &ensp;' + prod(vB, realB) + ', &ensp;' + fmt(wA, 2) + ' + ' + fmt(wB, 2) + ' ' + (exact(wA, 2) && exact(wB, 2) ? '= ' : '≈ ') + fmt(s)
      : nA + ': ' + prod(vA, realA) + ', &ensp;' + nB + ': ' + (s ? fmt(s) + ' + ' : '') + prod(vB, realB).replace(/[=≈] .*$/, function (m) { return m.charAt(0) + ' ' + fmt(s + wB, 2); });
    var c2 = { type: d.type, s: s, vA: vA, vB: vB, dA: first === 'B' ? dl : 0, dB: first === 'A' ? dl : 0 };
    return {
      html: head + row(T.table) + tab + row(meet ? T.eqMeet : T.eqCatch) + eq + row(T.result + ': ' + ans + '.', 'res') + clock + row(T.check + ': ' + chk + ' ✓', 'hint') + row(T.diagram, 'hint') + '<svg class="fig hfig sol-dia" role="img" aria-label="' + T.diagram.replace(':', '') + '"></svg>',
      paint: function (box) {
        var mo = motion(c2), L = limits(c2, mo);
        drawDiagram(box.querySelector('.sol-dia'), Math.max(280, Math.min(520, document.querySelector('main .wrap').clientWidth - 70)), c2, mo, L.tmax, L.smax, L.end, u, true);
      }
    };
  }
  function output(box, r) {
    box.innerHTML = r.err ? '<p class="warn">' + r.err + '</p>' : r.html;
    if (!r.err) r.paint(box);
  }

  // ---------- Übungen ----------
  (function practice() {
    var q = $('bw-ex-q');
    if (!q) return;
    var SAME = EN ? [
      { n: 'train', pl: 'trains', v: [60, 180, 10] }, { n: 'car', pl: 'cars', v: [40, 120, 10] }, { n: 'e-bike', pl: 'e-bikes', v: [14, 26, 2] }
    ] : [
      { n: 'Zug', pl: 'Züge', v: [60, 180, 10] }, { n: 'Auto', pl: 'Autos', v: [40, 120, 10] }, { n: 'E-Bike', pl: 'E-Bikes', v: [14, 26, 2] }
    ];
    // schneller Verfolger, langsameres Fahrzeug; ein/der = "Ein ...", acc = "den ..."
    var CHASE = EN ? [
      { a: 'Car', ein: 'A car', der: 'the car', va: [60, 100, 10], b: 'Bike', bein: 'A bike', acc: 'the bike', vb: [15, 25, 5] },
      { a: 'Car', ein: 'A car', der: 'the car', va: [90, 130, 10], b: 'Truck', bein: 'A truck', acc: 'the truck', vb: [60, 80, 10] },
      { a: 'Express', ein: 'An express train', der: 'the express train', va: [140, 200, 10], b: 'Freight', bein: 'A freight train', acc: 'the freight train', vb: [70, 100, 10] },
      { a: 'Moped', ein: 'A moped', der: 'the moped', va: [40, 45, 5], b: 'Bike', bein: 'A bike', acc: 'the bike', vb: [15, 25, 5] }
    ] : [
      { a: 'Auto', ein: 'Ein Auto', der: 'das Auto', va: [60, 100, 10], b: 'Rad', bein: 'Ein Rad', acc: 'das Rad', vb: [15, 25, 5] },
      { a: 'Auto', ein: 'Ein Auto', der: 'das Auto', va: [90, 130, 10], b: 'LKW', bein: 'Ein LKW', acc: 'den LKW', vb: [60, 80, 10] },
      { a: 'Schnellzug', ein: 'Ein Schnellzug', der: 'der Schnellzug', va: [140, 200, 10], b: 'Güterzug', bein: 'Ein Güterzug', acc: 'den Güterzug', vb: [70, 100, 10] },
      { a: 'Moped', ein: 'Ein Moped', der: 'das Moped', va: [40, 45, 5], b: 'Rad', bein: 'Ein Rad', acc: 'das Rad', vb: [15, 25, 5] }
    ];
    var TIMES = [0.5, 0.75, 1.25, 1.5, 1.75, 2, 2.5, 3];
    function sp3(r) { return r[0] + r[2] * ri(0, (r[1] - r[0]) / r[2]); }
    function whole(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
    function nice(t) { return whole(t * 60) && whole(t * 100) && t >= 0.2 && t <= 4; }
    function V(n) { return fmt(n) + S + 'km/h'; }
    function K(n) { return fmt(n) + S + 'km'; }
    function hm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) + (EN ? '' : ' Uhr'); }
    // immer neu würfeln, bis die Zahlen schön aufgehen
    function roll(f) { for (;;) { var r = f(); if (r) return r; } }
    function same() {
      return roll(function () {
        var k = pick(SAME), vA = sp3(k.v), vB = sp3(k.v), t = pick(TIMES), s = (vA + vB) * t;
        return vA !== vB && whole(s) && s <= 500 ? { k: k, d: { type: 'meet', want: 't', s: s, vA: vA, vB: vB, t: t, nA: cap(k.n) + ' A', nB: cap(k.n) + ' B' } } : null;
      });
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function chase() { var k = pick(CHASE); return { k: k, d: { type: 'catch', want: 't', s: 0, vA: sp3(k.va), vB: sp3(k.vb), nA: k.a, nB: k.b } }; }
    var MAKE = {
      meet: function () {
        var o = same(), d = o.d;
        o.text = EN ? 'Two ' + o.k.pl + ' start at the same time from two towns ' + K(d.s) + ' apart and travel towards each other. ' + d.nA + ' travels at ' + V(d.vA) + ', ' + d.nB + ' at ' + V(d.vB) + '. When and where do they meet?'
          : 'Zwei ' + o.k.pl + ' starten gleichzeitig in zwei Orten, die ' + K(d.s) + ' voneinander entfernt sind, und fahren einander entgegen. ' + d.nA + ' fährt mit ' + V(d.vA) + ', ' + d.nB + ' mit ' + V(d.vB) + '. Wann und wo treffen sie sich?';
        return o;
      },
      'catch': function () {
        var o = roll(function () { var c = chase(), t = pick([0.2, 0.25, 0.4, 0.5, 0.75, 1, 1.5]); c.d.s = (c.d.vA - c.d.vB) * t; return whole(c.d.s) && c.d.s >= 3 && c.d.s <= 60 ? c : null; }), d = o.d;
        o.text = EN ? o.k.bein + ' travels at ' + V(d.vB) + ' and already has a head start of ' + K(d.s) + '. ' + o.k.ein + ' follows at ' + V(d.vA) + '. When and where does ' + o.k.der + ' catch up with ' + o.k.acc + '?'
          : o.k.bein + ' fährt mit ' + V(d.vB) + ' und hat schon ' + K(d.s) + ' Vorsprung. ' + o.k.ein + ' fährt mit ' + V(d.vA) + ' hinterher. Wann und wo holt ' + o.k.der + ' ' + o.k.acc + ' ein?';
        return o;
      },
      lateCatch: function (clock) {
        var o = roll(function () { var c = chase(); c.d.d = pick([0.25, 0.5, 0.75, 1, 1.5, 2]); return nice(c.d.vB * c.d.d / (c.d.vA - c.d.vB)) ? c : null; }), d = o.d, m = d.d * 60;
        if (clock) d.clock = ri(12, 32) * 30;
        var when = clock ? hm(d.clock + m) : clockTime(d.d, 'h');
        o.text = EN ? o.k.bein + ' sets off ' + (clock ? 'at ' + hm(d.clock) + ' ' : '') + 'at a speed of ' + V(d.vB) + '. ' + (clock ? 'At ' + when : when + ' later') + ' ' + o.k.ein.charAt(0).toLowerCase() + o.k.ein.slice(1) + ' follows from the same place at ' + V(d.vA) + '. ' + (clock ? 'At what time' : 'After what driving time') + ' does ' + o.k.der + ' catch up with ' + o.k.acc + ', and where?'
          : o.k.bein + ' fährt ' + (clock ? 'um ' + hm(d.clock) + ' ' : '') + 'mit ' + V(d.vB) + ' los. ' + (clock ? 'Um ' + when : when + ' später') + ' fährt ' + o.k.ein.charAt(0).toLowerCase() + o.k.ein.slice(1) + ' vom selben Ort mit ' + V(d.vA) + ' hinterher. ' + (clock ? 'Um wie viel Uhr' : 'Nach welcher Fahrzeit') + ' holt ' + o.k.der + ' ' + o.k.acc + ' ein, und wo?';
        return o;
      },
      lateMeet: function (clock) {
        var o = roll(function () { var c = same(), t = pick(TIMES), dl = pick([0.25, 0.5, 1, 1.5]); c.d.d = dl; c.d.first = pick(['A', 'B']); c.d.s = (c.d.vA + c.d.vB) * t + (c.d.first === 'A' ? c.d.vA : c.d.vB) * dl; return whole(c.d.s) && c.d.s <= 600 ? c : null; }), d = o.d;
        var fA = d.first === 'A', n1 = fA ? d.nA : d.nB, n2 = fA ? d.nB : d.nA, v1 = fA ? d.vA : d.vB, v2 = fA ? d.vB : d.vA;
        if (clock) d.clock = ri(12, 32) * 30;
        var when = clock ? hm(d.clock + d.d * 60) : clockTime(d.d, 'h');
        o.text = EN ? 'Two towns are ' + K(d.s) + ' apart. ' + n1 + ' sets off in one town ' + (clock ? 'at ' + hm(d.clock) + ' ' : '') + 'at a speed of ' + V(v1) + '. ' + (clock ? 'At ' + when : when + ' later') + ' ' + n2 + ' sets off in the other town and comes towards it at ' + V(v2) + '. ' + (clock ? 'At what time and where' : 'When and where') + ' do they meet?'
          : 'Zwei Orte sind ' + K(d.s) + ' voneinander entfernt. ' + n1 + ' fährt ' + (clock ? 'um ' + hm(d.clock) + ' ' : '') + 'im einen Ort mit ' + V(v1) + ' los. ' + (clock ? 'Um ' + when : when + ' später') + ' startet ' + n2 + ' im anderen Ort und kommt mit ' + V(v2) + ' entgegen. ' + (clock ? 'Um wie viel Uhr und wo' : 'Wann und wo') + ' treffen sie sich?';
        return o;
      },
      speed: function () {
        var o = same(), d = o.d; d.want = 'v';
        o.text = EN ? 'Two ' + o.k.pl + ' start at the same time ' + K(d.s) + ' apart, travel towards each other and meet after ' + clockTime(d.t, 'h') + '. ' + d.nA + ' travels at ' + V(d.vA) + '. How fast is ' + d.nB + '?'
          : 'Zwei ' + o.k.pl + ' starten gleichzeitig ' + K(d.s) + ' voneinander entfernt, fahren einander entgegen und treffen sich nach ' + clockTime(d.t, 'h') + '. ' + d.nA + ' fährt mit ' + V(d.vA) + '. Wie schnell fährt ' + d.nB + '?';
        return o;
      },
      speedCatch: function () {
        var o = roll(function () { var c = chase(); c.d.t = pick([0.25, 0.5, 0.75, 1.5]); c.d.s = (c.d.vA - c.d.vB) * c.d.t; return whole(c.d.s) && c.d.s <= 60 ? c : null; }), d = o.d; d.want = 'v';
        o.text = EN ? o.k.bein + ' travels at ' + V(d.vB) + ' and has a head start of ' + K(d.s) + '. How fast must ' + o.k.ein.charAt(0).toLowerCase() + o.k.ein.slice(1) + ' go to catch up in exactly ' + clockTime(d.t, 'h') + '?'
          : o.k.bein + ' fährt mit ' + V(d.vB) + ' und hat ' + K(d.s) + ' Vorsprung. Wie schnell muss ' + o.k.ein.charAt(0).toLowerCase() + o.k.ein.slice(1) + ' fahren, um ' + o.k.acc + ' in genau ' + clockTime(d.t, 'h') + ' einzuholen?';
        return o;
      },
      dist: function () {
        var o = same(), d = o.d; d.want = 's';
        o.text = EN ? 'Two ' + o.k.pl + ' start at the same time and travel towards each other at ' + V(d.vA) + ' and ' + V(d.vB) + '. They meet after ' + clockTime(d.t, 'h') + '. How far apart were they at the start?'
          : 'Zwei ' + o.k.pl + ' starten gleichzeitig und fahren einander mit ' + V(d.vA) + ' und ' + V(d.vB) + ' entgegen. Sie treffen sich nach ' + clockTime(d.t, 'h') + '. Wie weit waren sie am Anfang voneinander entfernt?';
        return o;
      },
      track: function () {
        var o = roll(function () { var s = pick([200, 400]), a = ri(4, 7), b = ri(2, a - 1); return whole(s / (a - b)) ? { d: { type: 'catch', want: 't', s: s, vA: a, vB: b, small: true, lap: true, nA: 'A', nB: 'B' } } : null; }), d = o.d;
        o.text = EN ? 'Two people run on a ' + d.s + S + 'm track. They start together in the same direction, A at ' + d.vA + S + 'm/s and B at ' + d.vB + S + 'm/s. After what time does A lap B for the first time?'
          : 'Zwei Personen laufen auf einer Laufbahn mit ' + d.s + S + 'm Länge. Sie starten gemeinsam in dieselbe Richtung, A mit ' + d.vA + S + 'm/s und B mit ' + d.vB + S + 'm/s. Nach welcher Zeit überrundet A zum ersten Mal B?';
        return o;
      }
    };
    var LEVELS = [['meet'], ['catch'], ['lateCatch', 'lateMeet'], ['clockCatch', 'clockMeet', 'speed', 'speedCatch', 'dist', 'track']];
    var level = 0, last = '', segs = document.querySelectorAll('#bw-ex-seg button');
    function show() {
      var opts = LEVELS[level].filter(function (k) { return LEVELS[level].length < 3 || k !== last; }), k = last = pick(opts);
      var o = k === 'clockCatch' ? MAKE.lateCatch(true) : k === 'clockMeet' ? MAKE.lateMeet(true) : MAKE[k]();
      q.textContent = o.text;
      output($('bw-ex-sol'), solve(o.d));
    }
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        level = i;
        segs.forEach(function (s, j) { s.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        show();
      });
    });
    $('bw-ex-new').addEventListener('click', show);
    show();
  })();

  // ---------- Rechner ----------
  (function calc() {
    var out = $('bc-out');
    if (!out) return;
    function run() {
      var meet = $('bc-type').value === 'meet', small = $('bc-unit').value === 'ms', delay = parse($('bc-d').value || '0'), first = $('bc-first').value;
      $('bc-s-word').textContent = meet ? (EN ? 'Distance between them' : 'Entfernung') : (EN ? 'Head start' : 'Vorsprung');
      document.querySelectorAll('#bw-calc .us').forEach(function (e) { e.textContent = small ? 'm' : 'km'; });
      document.querySelectorAll('#bw-calc .uv').forEach(function (e) { e.textContent = small ? 'm/s' : 'km/h'; });
      $('bc-ud').textContent = small ? 's' : 'min';
      $('bc-first-box').hidden = !meet;
      $('bc-d-word').textContent = meet ? (EN ? 'starts earlier by' : 'startet früher um') : (EN ? 'B starts earlier by' : 'B startet früher um');
      $('bc-clock-box').hidden = small;
      var d = { type: meet ? 'meet' : 'catch', want: 't', s: parse($('bc-s').value), vA: parse($('bc-a').value), vB: parse($('bc-b').value), d: small ? delay : delay / 60, first: first, small: small };
      var ck = $('bc-clock').value.trim(), m = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(ck);
      if (!small && ck) {
        if (!m || +m[1] > 23 || +(m[2] || 0) > 59) { output(out, { err: T.errClock }); return; }
        d.clock = +m[1] * 60 + +(m[2] || 0);
      }
      var r = solve(d);
      if (!r.err && !small && delay) r.html = row(fmt(delay) + ' min = ' + fmt(delay) + ' : 60 ' + is(delay / 60) + ' h') + r.html;
      output(out, r);
    }
    document.querySelectorAll('#bw-calc input, #bw-calc select').forEach(function (e) { e.addEventListener('input', run); });
    run();
  })();

  window.BEWEG = { solve: solve, motion: motion };
})();
