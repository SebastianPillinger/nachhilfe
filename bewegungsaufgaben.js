// Textaufgaben, Teil 3: Bewegungsaufgaben, Entgegenfahren und Einholen (DE und EN).
// Braucht terme.js (DOM-Helfer), bewegung.js (Zahlen, Fahrzeuge, Achsen) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var B0 = window.BEWEG, fmt = B0.fmt, exact = B0.exact, is = B0.is, about = B0.about, op = B0.op, clockTime = B0.clockTime, text = B0.text, line = B0.line, vehicle = B0.vehicle, niceStep = B0.niceStep;
  var EN = X.EN, M = X.M, S = '\u00a0', explorer = null;
  var T = EN ? {
    start: '▶ Go', pause: '❚❚ Pause', again: '↺ Again',
    gap: 'gap', head: 'head start', oneLap: 'one lap', delta: 'distance Δs',
    both: 'both at the same time', later: '{n} starts {x} later',
    drive: 'driving time t', diff: 'difference', atStart: ' = distance at the start ✓',
    metAt: 'They meet after {t}, {s} from where A started.', caughtAt: 'A catches B after {t}, {s} from where A started.', sinceFirst: ' (counted from the first start)',
    slowCatch: 'A is not faster than B. The lines never cross, so A never catches B.',
    earlyMeet: 'The one who starts first has covered the whole distance before the other one even sets off.',
    earlyCatch: 'A passes B before B even sets off.', sameCatch: 'Both start at the same place at the same time. There is nothing to catch up.',
    off: 'The meeting point is outside the graph (after {t}). Choose higher speeds or a shorter distance.', offCatch: 'The meeting point is outside the graph (after {t}). Make A faster or the distance shorter.',
    together: 'together', table: 'Put everything into the table:', eqMeet: 'Together they cover the whole distance:', eqCatch: 'A has to cover the head start and the distance of B:', eqSame: 'Both cover the same distance:',
    tIs: 't is the driving time of ', earlier: ' starts earlier and so drives longer: ',
    result: 'Answer', check: 'Check', convert: 'Convert', clock: 'Clock time', nextDay: ' (next day)', diagram: 'As a distance-time graph:', show: '↑ Show in the graph above',
    after: 'after ', meetA: 'They meet ', meetB: ' from where {n} started', catchA: 'The head start is made up ', catchC: '', catchB: ' from the start', lap: 'A laps B ',
    ofTime: ' of driving time', speed: 'The speed is ', dist: 'At the start they were ', dist2: ' apart',
    errNum: 'Please fill in every field with a number.', errV: 'Speeds must be greater than 0.', errS: 'The distance must be greater than 0.'
  } : {
    start: '▶ Losfahren', pause: '❚❚ Pause', again: '↺ Nochmal',
    gap: 'Abstand', head: 'Vorsprung', oneLap: 'eine Runde', delta: 'Weg Δs',
    both: 'beide gleichzeitig', later: '{n} startet {x} später',
    drive: 'Fahrzeit t', diff: 'Unterschied', atStart: ' = Abstand am Start ✓',
    metAt: 'Sie treffen sich nach {t}, {s} vom Start von A entfernt.', caughtAt: 'A holt B nach {t} ein, {s} vom Start von A entfernt.', sinceFirst: ' (ab dem ersten Start gezählt)',
    slowCatch: 'A ist nicht schneller als B. Die Linien schneiden sich nie, also holt A B nicht ein.',
    earlyMeet: 'Wer zuerst startet, hat schon die ganze Strecke geschafft, bevor der andere losfährt.',
    earlyCatch: 'A ist schon an B vorbei, bevor B losfährt.', sameCatch: 'Beide starten gleichzeitig am selben Ort. Es gibt nichts einzuholen.',
    off: 'Der Treffpunkt liegt außerhalb des Diagramms (nach {t}). Wähle höhere Geschwindigkeiten oder weniger Abstand.', offCatch: 'Der Treffpunkt liegt außerhalb des Diagramms (nach {t}). Mach A schneller oder den Abstand kleiner.',
    together: 'zusammen', table: 'Alles in die Tabelle eintragen:', eqMeet: 'Zusammen fahren sie die ganze Strecke:', eqCatch: 'A muss den Vorsprung und den Weg von B fahren:', eqSame: 'Beide fahren gleich weit:',
    tIs: 't ist die Fahrzeit von ', earlier: ' startet früher und fährt deshalb länger: ',
    result: 'Antwort', check: 'Probe', convert: 'Umrechnen', clock: 'Uhrzeit', nextDay: ' (nächster Tag)', diagram: 'So schaut es im Weg-Zeit-Diagramm aus:', show: '↑ Oben in der Grafik zeigen',
    after: 'nach ', meetA: 'Sie treffen sich ', meetB: ' vom Start von {n} entfernt', catchA: 'Der Vorsprung ist ', catchC: ' aufgeholt', catchB: ' vom Start entfernt', lap: 'A überrundet B ',
    ofTime: ' Fahrzeit', speed: 'Die Geschwindigkeit beträgt ', dist: 'Am Anfang waren sie ', dist2: ' voneinander entfernt',
    errNum: 'Bitte in jedes Feld eine Zahl eintragen.', errV: 'Geschwindigkeiten müssen größer als 0 sein.', errS: 'Die Entfernung muss größer als 0 sein.'
  };

  // ---------- Bewegung ----------
  // type 'meet': A startet bei 0, B bei s und kommt entgegen
  // type 'catch': A startet bei 0, B ist um s voraus, beide fahren in dieselbe Richtung
  // dA, dB: so viel später startet A bzw. B (eines davon ist 0)
  // tau: Zeit bis zum Treffpunkt ab dem ersten Start. Ohne Treffpunkt sagt why den Grund: 'early', 'slow' oder 'same'
  function motion(c) {
    var dA = c.dA || 0, dB = c.dB || 0, meet = c.type === 'meet', last = Math.max(dA, dB), why = '', tau = Infinity;
    function a(t) { return c.vA * Math.max(0, t - dA); }
    function b(t) { return c.s + (meet ? -1 : 1) * c.vB * Math.max(0, t - dB); }
    var gap = b(last) - a(last); // Abstand, sobald beide fahren
    if (!meet && !c.s && !last) why = 'same';
    else if (gap <= 0) why = 'early';
    else if (!meet && c.vA <= c.vB) why = 'slow';
    else tau = last + gap / (meet ? c.vA + c.vB : c.vA - c.vB);
    return { a: a, b: b, tau: tau, place: why ? NaN : a(tau), why: why };
  }

  // ---------- Weg-Zeit-Diagramm ----------
  // Text mit tiefgestelltem A oder B: "Δs" + A
  function deltaText(svg, x, y, cls, who, rest, anchor) {
    var t = text(svg, x, y, cls, 'Δs', anchor);
    el('tspan', { dy: 4, 'font-size': '.72em' }, t, who);
    if (rest) el('tspan', { dy: -4 }, t, rest);
    return t;
  }
  // t: bis hierher sind die Linien kräftig gezeichnet. Rechts stehen die Wege Δs bis zum Treffpunkt.
  function drawDiagram(svg, W, c, mo, tmax, smax, t, u) {
    var small = W < 480, H = small ? 262 : 340, meet = c.type === 'meet', dA = c.dA || 0, dB = c.dB || 0;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '';
    var f = { x0: 42, x1: W - (small ? 102 : 122), y0: H - 40, y1: 32 }, ax = B0.axes(svg, f, tmax, smax, u), px = ax.px, py = ax.py;
    var met = mo.tau <= tmax + 1e-9 && mo.place <= smax + 1e-9;
    var endA = Math.min(tmax, dA + (meet ? c.s : smax) / c.vA), endB = Math.min(tmax, dB + (meet ? c.s : smax - c.s) / c.vB);
    function path(g, d, end) {
      return [0, d, end].filter(function (v, i) { return i === 2 || v < end; }).map(function (v, i) { return (i ? 'L' : 'M') + px(v).toFixed(1) + ' ' + py(g(v)).toFixed(1); }).join(' ');
    }
    [[mo.a, dA, endA, 'wa', 'A', 'p1'], [mo.b, dB, endB, 'wb', 'B', 'hf']].forEach(function (g) {
      el('path', { d: path(g[0], g[1], g[2]), 'class': 'way pale ' + g[3] }, svg);
      if (t > 0) el('path', { d: path(g[0], g[1], Math.min(t, g[2])), 'class': 'way ' + g[3] }, svg);
      var tl = g[1] + ((met ? mo.tau : g[2]) - g[1]) * 0.4, side = meet ? g[4] === 'B' : g[4] === 'A';
      // Buchstabe neben die Linie, beim Einholen A darunter und B darüber
      text(svg, px(tl) + (side ? 8 : -8), py(g[0](tl)) + (side && !meet ? 12 : -8), 'inl ' + g[5], g[4], side ? 'start' : 'end');
    });
    if (met) {
      var mx = px(mo.tau), my = py(mo.place), xa = f.x1 + 14, xb = meet ? xa : xa + 13, ys = py(c.s);
      line(svg, mx, my, mx, f.y0, 'read'); line(svg, xb, my, f.x0, my, 'read');
      line(svg, f.x0, ys, xb, ys, 'from');
      B0.arrow(svg, xa, f.y0, xa, my, 'p1'); B0.arrow(svg, xb, ys, xb, my, 'hf');
      // Beschriftung der beiden Wege, mit genug Abstand zueinander
      var la = (f.y0 + my) / 2, lb = (ys + my) / 2, lo = f.y1 + 12, hi = f.y0 - 22, mid, two = 40;
      if (Math.abs(la - lb) < two) { mid = (la + lb) / 2; la = mid + two / 2; lb = mid - two / 2; }
      if (la > hi) { lb = Math.min(lb, hi - two); la = hi; }
      if (lb < lo) { la = Math.max(la, lo + two); lb = lo; }
      [[la, 'A', 'p1', mo.place], [lb, 'B', 'hf', Math.abs(c.s - mo.place)]].forEach(function (g) {
        deltaText(svg, xb + 9, g[0], 'inl ' + g[2], g[1], '', 'start');
        // so viele Kommastellen, wie rechts Platz haben
        for (var n = 2, lab; n >= 0; n--) {
          lab = (exact(g[3], n) ? '' : '≈') + fmt(g[3], n) + S + u.s;
          if (lab.length * 8.7 + (lab.charAt(0) === '≈' ? 3 : 0) <= W - xb - 9) break;
        }
        text(svg, xb + 9, g[0] + 17, 'dv ' + g[2], lab, 'start');
      });
      var right = mx > f.x1 - 60;
      text(svg, right ? mx - 7 : mx + 7, f.y0 - 7, 'inl p2', (exact(mo.tau, 2) ? '' : '≈ ') + fmt(mo.tau, 2) + ' ' + u.t, right ? 'end' : 'start');
    }
    if (t < mo.tau - 1e-9 || !met) [[mo.a, 'da', endA], [mo.b, 'db', endB]].forEach(function (g) { var v = Math.min(t, g[2]); el('circle', { cx: px(v), cy: py(g[0](v)), r: 6, 'class': g[1] }, svg); });
    if (met) el('circle', { cx: mx, cy: my, r: 7.5, 'class': 'mdot' }, svg);
  }

  // ---------- Straße ----------
  // Zwei Spuren, darunter die Wege als Balken
  function drawRoad(svg, c, mo, t, smax) {
    var W = width(svg, 640), k0 = W < 480, meet = c.type === 'meet', x0 = 30, x1 = W - 30;
    var rh = k0 ? 70 : 92, top = 4, base = top + rh, bh = k0 ? 20 : 26, y1 = base + (k0 ? 26 : 34), y2 = y1 + bh + 6, H = (meet ? y1 : y2) + bh + 4;
    function px(s) { return x0 + (x1 - x0) * s / smax; }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '';
    el('rect', { x: 0, y: top, width: W, height: rh, rx: 8, 'class': 'road' }, svg);
    line(svg, 6, top + rh / 2, W - 6, top + rh / 2, 'lane');
    var a = Math.min(mo.a(t), meet ? c.s : smax), b = Math.max(0, Math.min(mo.b(t), smax)), done = Math.abs(t - mo.tau) < 1e-9;
    if (done) el('rect', { x: px(a) - 3, y: top, width: 6, height: rh, 'class': 'meetbar' }, svg);
    var bike = !meet && c.vB <= 30;
    vehicle(svg, 'car', 'va', px(a), top + rh / 2 - (k0 ? 13 : 18));
    vehicle(svg, bike ? 'bike' : 'car', 'vb', px(b), base - (bike ? (k0 ? 14 : 16) : k0 ? 13 : 18), meet);
    var st = niceStep(smax, W < 420 ? 4 : 8);
    for (var k = 0; k * st <= smax + 1e-9; k++) {
      line(svg, px(k * st), base, px(k * st), base + 5, 'tk');
      text(svg, px(k * st), base + (k0 ? 18 : 22), 'num', fmt(k * st) + (k === 0 ? ' km' : ''));
    }
    // who: 'A' oder 'B' vor die Zahl schreiben, wenn genug Platz ist
    function bar(y, s1, s2, cls, lab, who) {
      var w = px(s2) - px(s1), x = (px(s1) + px(s2)) / 2, yt = y + bh / 2 + 6;
      if (w < 0.5) return;
      el('rect', { x: px(s1), y: y, width: w, height: bh, 'class': 'part ' + cls }, svg);
      if (who && w > lab.length * 9 + 58) deltaText(svg, x, yt, 'inl ' + cls, who, ' = ' + lab);
      else if (w > lab.length * 8 + 4) text(svg, x, yt, 'inl ' + cls, lab);
    }
    function km(n) { return fmt(n, 0) + ' km'; }
    bar(y1, 0, a, 'p1', km(a), done && 'A');
    if (meet) {
      if (!done && b > a) bar(y1, a, b, 'gap', T.gap);
      bar(y1, b, c.s, 'hf', km(c.s - b), done && 'B');
    } else {
      bar(y2, 0, c.s, 'gap', T.head);
      bar(y2, c.s, b, 'hf', km(b - c.s), done && 'B');
      if (done) line(svg, px(a), y1 - 4, px(a), y2 + bh + 4, 'joint');
    }
  }

  // ---------- Ausprobieren: Diagramm, Straße und Tabelle ----------
  // Die Achsen bleiben fix, damit man sieht, wie der Treffpunkt wandert
  explorer = (function () {
    var dia = $('bw-dia');
    if (!dia) return null;
    var TMAX = 5, SMAX = 200, U = { t: 'h', s: 'km' }, DEF = { meet: { s: 180, vA: 50, vB: 40, d: 0 }, 'catch': { s: 0, vA: 80, vB: 40, d: -90 } };
    var road = $('bw-road'), slider = $('bw-t'), play = $('bw-play'), delay = $('bw-d'), segs = document.querySelectorAll('#bw-type button');
    var gs = knob('bw-s', reset), ga = knob('bw-a', reset), gb = knob('bw-b', reset);
    var type = 'meet', c, mo, end, t = 0, raf = 0, atEnd = true;
    function put(id, v) { $(id).value = v; $(id + '-r').value = v; }
    function setType(n) {
      type = n;
      segs.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === n ? 'true' : 'false'); });
      // Beim Entgegenfahren braucht es einen Abstand, beim Einholen kann der Vorsprung auch nur Zeit sein
      [$('bw-s'), $('bw-s-r')].forEach(function (e) { e.min = n === 'meet' ? 20 : 0; });
    }
    function reset() {
      stop();
      var d = parseInt(delay.value, 10) / 60;
      c = { type: type, s: gs(), vA: ga(), vB: gb(), dA: d < 0 ? -d : 0, dB: d > 0 ? d : 0 };
      mo = motion(c);
      var met = mo.tau <= TMAX && mo.place <= SMAX, meet = type === 'meet';
      end = met ? mo.tau : Math.min(TMAX, Math.max(c.dA + (meet ? c.s : SMAX) / c.vA, c.dB + (meet ? c.s : SMAX - c.s) / c.vB));
      t = atEnd ? end : Math.min(t, end);
      $('bw-d-now').textContent = d ? T.later.replace('{n}', d > 0 ? 'B' : 'A').replace('{x}', clockTime(Math.abs(d), 'h')) : T.both;
      delay.setAttribute('aria-valuetext', $('bw-d-now').textContent);
      table(met);
      output($('bw-work'), solve({ type: type, want: 't', s: c.s, vA: c.vA, vB: c.vB, d: Math.abs(d), first: d > 0 ? 'A' : d < 0 ? 'B' : '', own: true }));
      draw();
    }
    function table(met) {
      var meet = type === 'meet', msg = $('bw-msg');
      function q(n, unit, d) { return (exact(n, d) ? '' : '≈ ') + fmt(n, d) + S + unit; }
      if (met) {
        msg.textContent = (meet ? T.metAt : T.caughtAt).replace('{t}', clockTime(mo.tau, 'h')).replace('{s}', q(mo.place, 'km', 1)) + (c.dA || c.dB ? T.sinceFirst : '');
      } else msg.textContent = mo.why ? T[mo.why + (meet ? 'Meet' : 'Catch')] : (meet ? T.off : T.offCatch).replace('{t}', clockTime(mo.tau, 'h'));
      msg.className = 'bw-msg' + (met ? '' : ' no');
      var sA = mo.place, sB = Math.abs(c.s - mo.place), ok = isFinite(mo.tau);
      function tr(n, cls, v, d, way) {
        return '<tr><th scope="row" class="' + cls + '">' + n + '</th><td>' + v + '</td><td>' + (ok ? q(mo.tau - d, 'h', 2) : '–') + '</td><td class="' + cls + '">' + (ok ? q(way, 'km', 1) : '–') + '</td></tr>';
      }
      $('bw-table').innerHTML = '<table class="mixtab"><thead><tr><th scope="col"></th><th scope="col">v (km/h)</th><th scope="col">' + T.drive + '</th><th scope="col">' + T.delta + ' = v·t</th></tr></thead><tbody>' +
        tr('A', 'p1', c.vA, c.dA, sA) + tr('B', 'hf', c.vB, c.dB, sB) +
        '<tr class="sum"><th scope="row">' + (meet ? T.together : T.diff) + '</th><td colspan="3">' + (ok ? sp('p1', fmt(sA, 1)) + ' ' + (meet ? '+' : M) + ' ' + sp('hf', fmt(sB, 1)) + ' = <b>' + fmt(c.s) + S + 'km</b>' + '<span class="bw-as">' + T.atStart + '</span>' : '–') + '</td></tr></tbody></table>';
    }
    function draw() {
      drawDiagram(dia, width(dia, 640), c, mo, TMAX, SMAX, t, U);
      drawRoad(road, c, mo, t, SMAX);
      slider.value = Math.round(1000 * t / end);
      var now = t < 1 / 120 ? '0' + S + 'min' : clockTime(Math.round(t * 60) / 60, 'h');
      $('bw-now').textContent = now;
      slider.setAttribute('aria-valuetext', now);
      play.textContent = raf ? T.pause : t >= end ? T.again : T.start;
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    play.addEventListener('click', function () {
      if (raf) { stop(); atEnd = false; draw(); return; }
      if (t >= end) t = 0;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { t = end; draw(); return; }
      var last = 0;
      function step(now) {
        if (last) t = Math.min(end, t + end * (now - last) / 5000);
        last = now;
        raf = t < end ? requestAnimationFrame(step) : 0;
        draw();
      }
      atEnd = true;
      raf = requestAnimationFrame(step);
      draw();
    });
    slider.addEventListener('input', function () { stop(); t = end * slider.value / 1000; atEnd = t >= end; draw(); });
    delay.addEventListener('input', reset);
    segs.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-v');
        setType(n); put('bw-s', DEF[n].s); put('bw-a', DEF[n].vA); put('bw-b', DEF[n].vB); delay.value = DEF[n].d; atEnd = true;
        reset();
      });
    });
    window.addEventListener('resize', draw);
    return {
      init: function () { setType('meet'); reset(); },
      // passt die Aufgabe auf die Regler und ins Diagramm?
      fits: function (q) {
        var m = motion(q), d = ((q.dB || 0) - (q.dA || 0)) * 60;
        return [q.s, q.vA, q.vB, d / 15].every(function (n) { return exact(n, 0); }) && q.s <= 200 && Math.min(q.vA, q.vB) >= 10 && Math.max(q.vA, q.vB) <= 120 && Math.abs(d) <= 120 && (q.type !== 'meet' || q.s >= 20) && m.tau <= TMAX && m.place <= SMAX;
      },
      set: function (q) {
        setType(q.type); put('bw-s', q.s); put('bw-a', q.vA); put('bw-b', q.vB); delay.value = ((q.dB || 0) - (q.dA || 0)) * 60; atEnd = true;
        reset();
        // offener Rechenweg gehört zu den alten Werten
        delay.dispatchEvent(new Event('change', { bubbles: true }));
        $('bw-try').scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    };
  })();

  // ---------- Rechenweg ----------
  // d: {type, want: 't' | 'v' | 's', s, vA, vB, t, d, first: 'A' | 'B', nA, nB, small: true für m und s, lap: true beim Überrunden, clock: Minuten seit 0:00}
  // d.d = Zeitvorsprung in h bzw. s, d.first hat ihn (beim Einholen meistens B)
  // want 'v': beim Entgegenfahren ist vB gesucht, beim Einholen vA
  function solve(d) {
    var meet = d.type === 'meet', u = d.small ? { t: 's', s: 'm', v: 'm/s' } : { t: 'h', s: 'km', v: 'km/h' };
    var nA = d.nA || 'A', nB = d.nB || 'B', vA = d.vA, vB = d.vB, s = d.s, dl = d.d || 0, t = d.t, first = d.first || (meet ? 'A' : 'B');
    var XT = sp('cx', 't'), XV = sp('cx', 'v'), XS = sp('cx', 's'), eq = '', head = '', A, B, ans;
    var need = [d.want === 't' ? 0 : t, d.want === 's' ? 0 : s, d.want === 'v' && !meet ? 1 : vA, d.want === 'v' && meet ? 1 : vB, dl];
    if (!need.every(isFinite)) return { err: T.errNum };
    if (need[2] <= 0 || need[3] <= 0) return { err: T.errV };
    if (meet && d.want !== 's' && s <= 0) return { err: T.errS };
    if (d.want === 't') {
      var bad = motion({ type: d.type, s: s, vA: vA, vB: vB, dA: first === 'B' ? dl : 0, dB: first === 'A' ? dl : 0 }).why;
      if (bad) return { err: T[bad + (meet ? 'Meet' : 'Catch')] };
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
        c = vA - vB;
        r(left + ' = ' + (s ? fmt(s) + ' + ' : '') + right);
        if (first === 'A' && dl) {
          rest = s - vA * dl;
          r(fmt(vA) + XT + ' + ' + fmt(vA * dl) + ' = ' + fmt(s) + ' + ' + fmt(vB) + XT, M + ' ' + fmt(vB) + XT);
          r((c === 1 ? '' : fmt(c)) + XT + ' + ' + fmt(vA * dl) + ' = ' + fmt(s), M + ' ' + fmt(vA * dl));
        } else {
          rest = s + vB * dl;
          if (dl) r(fmt(vA) + XT + ' = ' + (s ? fmt(s) + ' + ' : '') + fmt(vB) + XT + ' + ' + fmt(vB * dl));
          eq = eq.replace(/<\/div>$/, ' ' + op(M + ' ' + fmt(vB) + XT) + '</div>');
          if (dl && s) r((c === 1 ? '' : fmt(c)) + XT + ' = ' + fmt(s) + ' + ' + fmt(vB * dl));
        }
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
    B = [nB, showVB, cellT || strip(tB), showVB + '·' + (cellT || tB)];
    var tab = '<table class="mixtab"><thead><tr><th scope="col"></th>' + ['v (' + u.v + ')', 't (' + u.t + ')', T.delta + ' (' + u.s + ')'].map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      [A, B].concat(meet ? [[T.together, '', '', d.want === 's' ? XS : fmt(s)]] : s ? [[d.lap ? T.oneLap : T.head, '', '', fmt(s)]] : []).map(function (q, i) {
        return '<tr' + (i === 2 ? ' class="sum"' : '') + '><th scope="row">' + q[0] + '</th>' + q.slice(1).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    if (hasT) {
      if (u.t === 'h' && !exact(t, 0)) {
        var fr = t - Math.floor(t);
        eq += row(T.convert + ': ' + fmt(fr) + '·60 ' + is(fr * 60, 0) + ' min' + (t > 1 ? ', ' + fmt(t) + ' h ' + (exact(t * 60, 0) ? '= ' : '≈ ') + clockTime(t, 'h').replace(/^(rund|about) /, '') : ''));
      }
      ans = (d.lap ? T.lap : meet ? T.meetA : T.catchA) + T.after + '<b>' + clockTime(t, u.t) + '</b>' + (dl ? T.ofTime + ' (' + (first === 'A' ? nB : nA) + ')' : '') + (d.lap ? '' : (meet ? '' : T.catchC) + ', <b>' + km(wA) + '</b>' + (meet ? T.meetB.replace('{n}', nA) : T.catchB));
    } else if (d.want === 'v') ans = T.speed + '<b>' + about(meet ? vB : vA, 2) + fmt(meet ? vB : vA, 2) + S + u.v + '</b>';
    else ans = T.dist + '<b>' + km(s) + '</b>' + T.dist2;
    var clock = '';
    if (hasT && d.clock != null) {
      var end = Math.round(d.clock + (dl + t) * 60), hm = function (m) { m = m % 1440; return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
      clock = row(T.clock + ': ' + hm(d.clock) + (dl ? ' + ' + clockTime(dl, 'h') : '') + ' + ' + clockTime(t, 'h').replace(/^(rund|about) /, '') + (exact(t * 60, 0) ? ' = ' : ' ≈ ') + '<b>' + hm(end) + (EN ? '' : ' Uhr') + '</b>' + (end >= 1440 ? T.nextDay : ''), 'res');
    }
    function prod(v, q) { var ok = exact(v) && exact(q); return fmt(v) + '·' + fmt(q) + (ok ? ' = ' : ' ≈ ') + fmt(v * q, 2); }
    var chk = meet ? prod(vA, realA) + ', &ensp;' + prod(vB, realB) + ', &ensp;' + fmt(wA, 2) + ' + ' + fmt(wB, 2) + ' ' + (exact(wA, 2) && exact(wB, 2) ? '= ' : '≈ ') + fmt(s)
      : nA + ': ' + prod(vA, realA) + ', &ensp;' + nB + ': ' + (s ? fmt(s) + ' + ' : '') + prod(vB, realB).replace(/[=≈] .*$/, function (m) { return m.charAt(0) + ' ' + fmt(s + wB, 2); });
    var c2 = { type: d.type, s: s, vA: vA, vB: vB, dA: first === 'B' ? dl : 0, dB: first === 'A' ? dl : 0 };
    return {
      html: head + row(T.table) + tab + row(meet ? T.eqMeet : s ? T.eqCatch : T.eqSame) + eq + row(T.result + ': ' + ans + '.', 'res') + clock + row(T.check + ': ' + chk + ' ✓', 'hint') + (d.own ? '' : row(T.diagram, 'hint') + '<svg class="fig hfig sol-dia" role="img" aria-label="' + T.diagram.replace(':', '') + '"></svg>') + (d.own || !explorer || d.small || !explorer.fits(c2) ? '' : '<p><button type="button" class="btn btn-small bw-show">' + T.show + '</button></p>'),
      paint: function (box) {
        if (d.own) return; // das Diagramm steht schon darüber
        var mo = motion(c2), W = Math.max(280, Math.min(520, document.querySelector('main .wrap').clientWidth - 70));
        drawDiagram(box.querySelector('.sol-dia'), W, c2, mo, mo.tau * 1.2, meet ? s : mo.place * 1.15, mo.tau, u);
        var show = box.querySelector('.bw-show');
        if (show) show.addEventListener('click', function () { explorer.set(c2); });
      }
    };
  }
  function output(box, r) {
    box.innerHTML = r.err ? '<p class="warn">' + r.err + '</p>' : r.html;
    if (!r.err) r.paint(box);
  }

  if (explorer) explorer.init();
  // Knöpfe bei den festen Aufgaben: data-show="Art,Abstand,vA,vB,Verspätung A,Verspätung B" (in h)
  document.querySelectorAll('[data-show]').forEach(function (b) {
    var q = b.getAttribute('data-show').split(',');
    b.addEventListener('click', function () { explorer.set({ type: q[0], s: +q[1], vA: +q[2], vB: +q[3], dA: +q[4], dB: +q[5] }); });
  });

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

  B0.solve = solve;
  B0.motion = motion;
})();
