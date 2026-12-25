// Funktionen-Achterbahn (DE und EN).
// Ablauf: Stücke (Gerade, Parabel, …) → compile() macht daraus Funktionen mit f, f′ und f″ → step() lässt den Wagen darauf fahren.
// Gerechnet wird in Metern, ohne Reibung. Auf glatten Stellen hält die Schiene den Wagen fest, an Knick und Sprung kann er abheben.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    types: { g: 'Line', p: 'Parabola', s: 'Sine', v: 'Connector', l: 'Gap' },
    hi: 'Max', lo: 'Min', go: 'Start', stop: 'Stop', again: 'Again', height: 'Height f(x)', slope: 'Slope f′(x)', speed: 'Speed', feel: 'Feels like',
    piece: 'Piece {n}', width: ['Length of the piece', 'shorter', 'longer'], dock: 'Connect to the previous piece automatically',
    lk: ['Slope', 'downhill', 'uphill'], ld: ['Move up and down', 'lower', 'higher'], pa: ['Shape', 'hill', 'valley'], pp: ['Vertex left / right', 'left', 'right'], pq: ['Vertex up / down', 'lower', 'higher'],
    sa: ['Height of the waves', 'flat', 'tall'], sb: ['Number of waves', 'few', 'many'], sc: ['Waves left / right', 'left', 'right'], sd: ['Move up and down', 'lower', 'higher'], ve: ['Height at the end', 'lower', 'higher'], vs: ['Height at the start', 'lower', 'higher'], vm: ['Slope at the start', 'downhill', 'uphill'],
    less: 'less', more: 'more', pivot: 'The line turns around its starting point, so d changes along with k.', drag: 'You can also drag the white points in the picture.', wave: 'one wave',
    landing: 'Landing at x = {x}: flight path slope {a}, track slope {b}', lfit: ', fits', lbad: ', crash', ledge: 'The car hits the track from below at x = {x}', lnone: 'The car lands on no track',
    fixed: 'This piece is fixed. You can change piece {n}.',
    vinfo: 'The connector calculates a cubic function that fits both neighbours in height and slope.',
    linfo: 'No rails here. The car has to fly.', gapf: 'no rails', forx: 'for {a} ≤ x ≤ {b}',
    smooth: 'smooth: same height, same slope {m}', kink: 'Kink: slope {a} on the left, {b} on the right', jump: 'Jump: height {a} on the left, {b} on the right', air: 'The car flies here',
    max: 'Maximum: slope 0, you feel light', min: 'Minimum: slope 0, you get pressed down', fly: 'Take-off!', land: 'Landed smoothly', bump: 'Bump! There is a kink',
    f0: 'lifts you out of your seat', f1: 'butterflies in your stomach', f2: 'normal', f3: 'presses you into your seat', f4: 'really heavy',
    done: 'You made it! Top speed {v} km/h, strongest push {g} g, {t} s of butterflies.', bumps1: ' There was one bump.', bumps: ' There were {n} bumps.', heavy: ' Real coasters mostly stay below 5 g, so your riders need a break.',
    stuck: 'Not enough speed: at x = {x} the car rolls back. The hill ahead is {h} m high, but its energy only lasts up to {e} m.',
    crashEdge: 'Crash at x = {x}: the track jumps up by {h} m.', crashKink: 'Crash at x = {x}: the kink is too sharp ({a}°).', crashLand: 'Crash landing at x = {x}: the flight path and the track are {a}° apart.',
    crashGround: 'Crash at x = {x}: there was no track left to land on.', ok: ' Don’t worry, your riders are fine.',
    stars: ' Stars: {a} of {b}.', path: 'Flight path', emax: 'energy lasts up to {e} m', copied: 'Link copied. Send it to someone and they can ride your track.', copy: 'Here is the link to your track:',
    alt: 'Roller coaster made of {n} functions. Use the arrow keys to move the car.', next: 'Next challenge', solved: 'solved', here: 'Slope {m} at x = {x}',
    hintGo: 'Press Start or drag the car', task: 'Challenge {n}: ', finish: 'Finish'
  } : {
    types: { g: 'Gerade', p: 'Parabel', s: 'Sinus', v: 'Verbindung', l: 'Lücke' },
    hi: 'H', lo: 'T', go: 'Losfahren', stop: 'Stopp', again: 'Nochmal', height: 'Höhe f(x)', slope: 'Steigung f′(x)', speed: 'Tempo', feel: 'Gefühl',
    piece: 'Stück {n}', width: ['Länge des Stücks', 'kürzer', 'länger'], dock: 'Automatisch an das vorige Stück anschließen',
    lk: ['Steigung', 'bergab', 'bergauf'], ld: ['Hinauf und hinunter', 'tiefer', 'höher'], pa: ['Form', 'Berg', 'Tal'], pp: ['Scheitel links / rechts', 'links', 'rechts'], pq: ['Scheitel hoch / tief', 'tiefer', 'höher'],
    sa: ['Höhe der Wellen', 'flach', 'hoch'], sb: ['Anzahl der Wellen', 'wenige', 'viele'], sc: ['Wellen links / rechts', 'links', 'rechts'], sd: ['Hinauf und hinunter', 'tiefer', 'höher'], ve: ['Höhe am Ende', 'tiefer', 'höher'], vs: ['Höhe am Anfang', 'tiefer', 'höher'], vm: ['Steigung am Anfang', 'bergab', 'bergauf'],
    less: 'weniger', more: 'mehr', pivot: 'Die Gerade dreht sich um ihren Anfangspunkt, darum ändert sich d mit k mit.', drag: 'Du kannst auch die weißen Punkte im Bild ziehen.', wave: 'eine Welle',
    landing: 'Landung bei x = {x}: Flugbahn Steigung {a}, Schiene {b}', lfit: ', passt', lbad: ', Crash', ledge: 'Der Wagen stößt bei x = {x} von unten an die Schiene', lnone: 'Der Wagen landet auf keiner Schiene',
    fixed: 'Dieses Stück ist fix. Verändern kannst du Stück {n}.',
    vinfo: 'Die Verbindung berechnet selbst eine Funktion 3. Grades, die bei beiden Nachbarn in Höhe und Steigung passt.',
    linfo: 'Hier fehlen die Schienen. Der Wagen muss fliegen.', gapf: 'keine Schienen', forx: 'für {a} ≤ x ≤ {b}',
    smooth: 'glatt: gleiche Höhe, gleiche Steigung {m}', kink: 'Knick: links Steigung {a}, rechts {b}', jump: 'Sprung: links Höhe {a}, rechts {b}', air: 'Hier fliegt der Wagen',
    max: 'Hochpunkt: Steigung 0, du wirst leicht', min: 'Tiefpunkt: Steigung 0, du wirst schwer', fly: 'Abgehoben!', land: 'Sanft gelandet', bump: 'Rums! Da ist ein Knick',
    f0: 'hebt dich aus dem Sitz', f1: 'Kribbeln im Bauch', f2: 'normal', f3: 'drückt dich in den Sitz', f4: 'richtig schwer',
    done: 'Geschafft! Höchsttempo {v} km/h, stärkster Druck {g} g, {t} s Kribbeln im Bauch.', bumps1: ' Einmal hat es gerumst.', bumps: ' Es hat {n}-mal gerumst.', heavy: ' Echte Bahnen bleiben meist unter 5 g, deine Fahrgäste brauchen eine Pause.',
    stuck: 'Zu wenig Schwung: Bei x = {x} rollt der Wagen zurück. Der Berg davor ist {h} m hoch, seine Energie reicht aber nur bis {e} m.',
    crashEdge: 'Crash bei x = {x}: Die Bahn springt dort um {h} m nach oben.', crashKink: 'Crash bei x = {x}: Der Knick ist zu scharf ({a}°).', crashLand: 'Bruchlandung bei x = {x}: Flugbahn und Schiene liegen {a}° auseinander.',
    crashGround: 'Crash bei x = {x}: Da war keine Schiene mehr zum Landen.', ok: ' Keine Sorge, den Fahrgästen geht es gut.',
    stars: ' Sterne: {a} von {b}.', path: 'Flugbahn', emax: 'Energie reicht bis {e} m', copied: 'Link kopiert. Schick ihn weiter, dann kann jemand anderer deine Bahn fahren.', copy: 'Hier ist der Link zu deiner Bahn:',
    alt: 'Achterbahn aus {n} Funktionen. Mit den Pfeiltasten verschiebst du den Wagen.', next: 'Nächste Aufgabe', solved: 'gelöst', here: 'Steigung {m} bei x = {x}',
    hintGo: 'Fahr los oder zieh am Wagen', task: 'Aufgabe {n}: ', finish: 'Ziel'
  };

  var G = 9.81, V0 = 2;                       // Fallbeschleunigung, kleiner Schubs am Start
  var GAP = 0.25, SMOOTH = 3, SHARP = 25;     // Sprung ab 0,25 m, Knick ab 3°, Crash ab 25°
  var COLORS = ['#5fb0f5', '#ffb454', '#5ad18a', '#b79bff', '#ff8fb8', '#4fd6d6', '#ffe066', '#ff9b85'];
  var MAXP = 8, WMIN = 4, WMAX = 45;

  // ---------- Stücke ----------
  // w Länge, dock automatisch anschließen, Werte je Art: Gerade k, h (Höhe am Anfang); Parabel a, p (ab Anfang), q; Sinus a, b, c (ab Anfang), d; Verbindung e (Höhe am Ende), nach einer Lücke auch s und m (Höhe und Steigung am Anfang).
  // free: welche Regler in einer Aufgabe offen sind
  function L(w, k, h, dock, free) { return { t: 'g', w: w, k: k, h: h, dock: dock, free: free }; }
  function P(w, a, p, q, dock, free) { return { t: 'p', w: w, a: a, p: p, q: q, dock: dock, free: free }; }
  function S(w, a, b, c, d, dock) { return { t: 's', w: w, a: a, b: b, c: c, d: d, dock: dock }; }
  function V(w, e, s, m) { return { t: 'v', w: w, e: e, s: s === undefined ? 8 : s, m: m || 0 }; }
  function X(w) { return { t: 'l', w: w }; }

  var PRESETS = {
    klassiker: function () { return [P(10, 0.04, 20, 5, false), L(5, -0.8, 9, true), P(16, 0.05, 8, 1.8, true), P(16, -0.05, 8, 8.2, true), P(12, 0.04, 10, 1, true)]; },
    wellen: function () { return [P(14, 0.05, 14, 4, false), S(42, 2, 0.3, 5.5, 6, true), L(6, 0, 4, true)]; },
    sprung: function () { return [P(18, 0.05, 18, 4, false), P(10, 0.03, 0, 4, true), X(18), L(8, -0.3, 9.5, false), V(16, 2)]; },
    knick: function () { return [L(12, -0.8, 18, false), L(10, -0.5, 8.4, true), L(8, -0.2, 3.4, true), P(20, -0.01, 10, 3, true)]; }
  };

  var LEVELS = [
    { edit: 1, make: function () { var b = PRESETS.klassiker(); b[1] = L(5, -0.8, 14, false, ['h']); b[2] = P(16, 0.05, 8, 1.8, false); return b; },
      de: 'Stück 2 hängt in der Luft. Ändere <strong>d</strong>, bis die Bahn zusammenpasst.', en: 'Piece 2 is floating. Change <strong>d</strong> until the track fits together.' },
    { edit: 1, clean: true, make: function () { var b = PRESETS.klassiker(); b[1] = L(5, 0.3, 9, true, ['k']); return b; },
      de: 'Alles hängt zusammen, aber es kracht. Ändere die Steigung <strong>k</strong> von Stück 2, bis der Wagen ohne Rums ins Ziel kommt.', en: 'Everything is connected, but it still crashes. Change the slope <strong>k</strong> of piece 2 until the car reaches the finish without a bump.' },
    { edit: 0, energy: true, make: function () { return [P(10, -0.03, 0, 10, false, ['q']), V(14, 5), P(16, -0.06, 8, 15, false), V(16, 2)]; },
      de: 'Der Wagen schafft den Berg nicht. Ändere <strong>q</strong>. Wie tief kannst du den Start legen, damit es gerade noch klappt?', en: 'The car can’t get over the hill. Change <strong>q</strong>. What is the lowest start that still gets over it?' },
    { edit: 2, stars: [[30, 12]], make: function () { return [P(10, -0.03, 0, 17, false), V(12, 5), P(16, -0.06, 5, 8, false, ['p', 'q']), V(18, 2)]; },
      de: 'Der Stern liegt bei (30 | 12). Mach ihn zum <strong>Hochpunkt</strong> von Stück 3 und fahr ins Ziel.', en: 'The star is at (30 | 12). Make it the <strong>maximum</strong> of piece 3 and ride to the finish.' },
    { edit: 2, stars: [[26, 11], [29, 12.68], [35, 11.72]], make: function () { return [P(10, -0.03, 0, 17, false), V(14, 5), P(14, -0.03, 4, 8, false, ['a', 'p', 'q']), V(18, 2)]; },
      de: 'Drei Sterne, eine Parabel. Finde <strong>a</strong>, <strong>p</strong> und <strong>q</strong>, damit der Wagen alle drei einsammelt.', en: 'Three stars, one parabola. Find <strong>a</strong>, <strong>p</strong> and <strong>q</strong> so that the car collects all three.' },
    { edit: 3, make: function () { return [P(18, 0.05, 18, 4, false), P(10, 0.03, 0, 4, true), X(18), L(8, 0.4, 4, false, ['k', 'h']), V(16, 2)]; },
      de: 'Der große Sprung. Die gestrichelte Linie ist die Flugbahn. Stell Stück 4 mit <strong>k</strong> und <strong>d</strong> so hin, dass der Wagen sanft darauf landet.', en: 'The big jump. The dashed line is the flight path. Use <strong>k</strong> and <strong>d</strong> to place piece 4 so that the car lands on it smoothly.' }
  ];

  // ---------- Zahlen und Formeln ----------
  function num(x, d) {
    var s = (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, '');
    s = s.replace('-', '−');
    return EN ? s : s.replace('.', ',');
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function plus(x, d) { var s = num(Math.abs(x), d); return s === '0' ? '' : (x < 0 ? ' − ' : ' + ') + s; }
  function shift(p, d) { var s = plus(-p, d); return s ? '(x' + s + ')' : 'x'; }
  function coef(a, d, rest) { var s = num(a, d); if (s === '0') return ''; if (s === '1') return rest; if (s === '−1') return '−' + rest; return s + '·' + rest; }
  function sum(first, tail) { if (first) return first + tail; return tail ? tail.replace(/^ \+ /, '').replace(/^ − /, '−') : '0'; }
  function parabola(a, p, q, d) { return sum(coef(a, d || 3, shift(p, 1) + '²'), plus(q, 2)); }
  function deg(m) { return Math.atan(m) * 180 / Math.PI; }

  // ---------- Bahn berechnen ----------
  function compile(ps) {
    var segs = [], x = 0;
    ps.forEach(function (p, i) { segs.push({ i: i, t: p.t, x0: x, x1: x + p.w, solid: p.t !== 'l' }); x += p.w; });
    function put(s, f, d1, d2) { s.f = f; s.d = d1; s.d2 = d2; }
    ps.forEach(function (p, i) {
      var s = segs[i], L0 = s.x0, prev = segs[i - 1], pp = ps[i - 1];
      var docked = canDock(ps, i) && p.dock, y0 = docked ? prev.f(L0) : 0;
      s.docked = docked;
      if (p.t === 'g') {
        var h = docked ? y0 : p.h, k = p.k; s.h = h; s.off = h - k * L0;
        put(s, function (x) { return h + k * (x - L0); }, function () { return k; }, function () { return 0; });
        s.txt = sum(coef(k, 2, 'x'), plus(s.off, 2));
      } else if (p.t === 'p') {
        var a = p.a, v = L0 + p.p, q = docked ? y0 - a * p.p * p.p : p.q; s.off = q;
        put(s, function (x) { return a * (x - v) * (x - v) + q; }, function (x) { return 2 * a * (x - v); }, function () { return 2 * a; });
        s.txt = parabola(a, v, q);
      } else if (p.t === 's') {
        var A = p.a, b = p.b, c = L0 + p.c, d = docked ? y0 - A * Math.sin(b * (L0 - c)) : p.d; s.off = d;
        put(s, function (x) { return A * Math.sin(b * (x - c)) + d; }, function (x) { return A * b * Math.cos(b * (x - c)); }, function (x) { return -A * b * b * Math.sin(b * (x - c)); });
        s.txt = sum(coef(A, 2, 'sin(' + coef(b, 2, shift(c, 1)) + ')'), plus(d, 2));
      }
      if (pp && pp.t === 'v') cubic(i - 1, s);
      if (p.t === 'v' && (i === ps.length - 1 || ps[i + 1].t === 'v' || ps[i + 1].t === 'l')) cubic(i, null);
    });
    // Funktion 3. Grades: Höhe und Steigung an beiden Enden vorgegeben
    function cubic(i, right) {
      var s = segs[i], q = segs[i - 1], w = ps[i].w, L0 = s.x0;
      var yl = q.solid ? q.f(L0) : ps[i].s, ml = q.solid ? q.d(L0) : ps[i].m;
      var yr = right && right.f ? right.f(s.x1) : ps[i].e, mr = right && right.f ? right.d(s.x1) : 0, D = yr - yl;
      var a = (ml + mr) / (w * w) - 2 * D / (w * w * w), b = 3 * D / (w * w) - (2 * ml + mr) / w;
      s.ends = !(right && right.f);
      put(s, function (x) { x -= L0; return ((a * x + b) * x + ml) * x + yl; }, function (x) { x -= L0; return (3 * a * x + 2 * b) * x + ml; }, function (x) { return 6 * a * (x - L0) + 2 * b; });
      var u = shift(L0, 0), t = coef(a, 4, u + '³');
      [[b, 3, u + '²'], [ml, 2, u]].forEach(function (c) { var z = coef(Math.abs(c[0]), c[1], c[2]); if (z) t = t ? t + (c[0] < 0 ? ' − ' : ' + ') + z : (c[0] < 0 ? '−' : '') + z; });
      s.txt = sum(t, plus(yl, 2));
    }
    var tr = { segs: segs, end: x, joints: [], ext: [], low: 0, top: 0 };
    segs.forEach(function (s, i) {
      if (!s.solid) return;
      for (var n = 0; n <= 60; n++) { var y = s.f(s.x0 + (s.x1 - s.x0) * n / 60); tr.low = Math.min(tr.low, y); tr.top = Math.max(tr.top, y); }
      var r = segs[i + 1]; if (!r) return;
      var J = { x: s.x1, yl: s.f(s.x1), ml: s.d(s.x1), i: i };
      if (!r.solid) J.kind = 'air';
      else { J.yr = r.f(s.x1); J.mr = r.d(s.x1); J.turn = deg(J.mr) - deg(J.ml); J.kind = Math.abs(J.yr - J.yl) > GAP ? 'jump' : Math.abs(J.turn) > SMOOTH ? 'kink' : 'smooth'; }
      tr.joints.push(J);
    });
    extrema(tr);
    return tr;
  }
  function canDock(ps, i) { return i > 0 && 'gps'.indexOf(ps[i].t) >= 0 && 'gps'.indexOf(ps[i - 1].t) >= 0; }
  function segAt(tr, x) { for (var i = 0; i < tr.segs.length - 1; i++) if (x < tr.segs[i].x1) return tr.segs[i]; return tr.segs[tr.segs.length - 1]; }

  // Hoch- und Tiefpunkte: f′ wechselt das Vorzeichen, auch genau an einem glatten Übergang
  function extrema(tr) {
    var sign = 0, zero = 0;
    tr.segs.forEach(function (s, i) {
      var J = tr.joints.filter(function (j) { return j.i === i - 1; })[0];
      if (!s.solid || (J && J.kind !== 'smooth') || (i && !J)) sign = 0;
      if (!s.solid) return;
      var n = Math.max(40, Math.round((s.x1 - s.x0) * 20));
      for (var k = 0; k <= n; k++) {
        var x = s.x0 + (s.x1 - s.x0) * k / n, m = s.d(x), g = Math.abs(m) < 1e-6 ? 0 : m > 0 ? 1 : -1;
        if (!g) { zero++; continue; }
        if (sign && g !== sign && zero < 5) {
          var a = Math.max(s.x0, x - (s.x1 - s.x0) / n * (zero + 1)), b = x;
          for (var r = 0; r < 40; r++) { var c = (a + b) / 2; if (s.d(c) * g > 0) b = c; else a = c; }
          tr.ext.push({ x: b, y: s.f(b), max: g < 0 });
        }
        sign = g; zero = 0;
      }
    });
  }

  // ---------- Fahrt ----------
  function ride(tr) { return { x: 0, y: tr.segs[0].f(0), v: V0, E: G * tr.segs[0].f(0) + V0 * V0 / 2, seg: 0, mode: 'track', t: 0, vmax: V0, gmax: 1, air: 0, bumps: 0, felt: 1, ang: 0, flights: [], ev: [], back: 0, end: null }; }
  function felt(s, x, v) { var m = s.d(x), c = Math.sqrt(1 + m * m); return 1 / c + s.d2(x) / (c * c * c) * v * v / G; }

  function step(tr, r, dt) {
    if (r.end) return;
    r.t += dt;
    var s, m;
    if (r.mode === 'fly') {
      var fy = r.y; r.vy -= G * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.ang = Math.atan2(r.vy, r.vx); r.felt = 0; r.air += dt;
      var p = r.flights[r.flights.length - 1]; if (r.x - p.pts[p.pts.length - 1][0] > 0.25) p.pts.push([r.x, r.y]);
      s = segAt(tr, r.x);
      if (r.x > tr.end) return over('ground');
      if (!s.solid) { if (r.y < 0) over('ground'); return; }
      var ty = s.f(r.x);
      if (r.y > ty) return;
      p.pts.push([r.x, r.y]);
      if (ty - r.y > GAP + 0.02 && ty - fy > GAP) return r.y < 0 && ty > r.y + 1 ? over('ground') : over('edge', { h: num(ty - r.y, 1) });
      m = s.d(r.x); var diff = (r.ang - Math.atan(m)) * 180 / Math.PI;
      p.land = { x: r.x, a: r.vy / r.vx, b: m, ok: Math.abs(diff) <= SHARP };
      if (Math.abs(diff) > SHARP) return over('land', { a: num(Math.abs(diff), 0) });
      r.v = Math.hypot(r.vx, r.vy) * Math.cos(diff * Math.PI / 180); r.y = ty; r.E = G * ty + r.v * r.v / 2; r.seg = s.i; r.mode = 'track'; r.ang = Math.atan(m);
      if (r.t - p.t > 0.25) r.ev.push(Math.abs(diff) > 12 ? 'bump' : 'land'); else r.ev.push('bump');
      if (Math.abs(diff) > 12 || r.t - p.t <= 0.25) r.bumps++;
      return;
    }
    s = tr.segs[r.seg]; m = s.d(r.x);
    var c = Math.sqrt(1 + m * m), old = r.x, v = r.v - G * m / c * dt;
    r.x += v / c * dt;
    var X = r.x >= s.x1 ? s.x1 : r.x < s.x0 ? s.x0 : null;
    if (X !== null && !(r.x < 0) && cross(X, v > 0)) return;
    if (r.x < 0) { r.x = 0; r.y = tr.segs[0].f(0); return over('stuck', stuck(old)); }
    if (r.x >= tr.end) { r.x = tr.end; return over('done'); }
    s = tr.segs[r.seg]; r.y = s.f(r.x);
    var e = 2 * (r.E - G * r.y);
    if (e > 0.6 && !r.back) v = (v < 0 ? -1 : 1) * Math.sqrt(e);      // Energie bleibt genau erhalten
    if (v < 0 && !r.back) { r.back = r.t; r.turn = r.x; }
    if (r.back) { v *= Math.exp(-0.7 * dt); if (r.t - r.back > 4.5) { r.v = v; return over('stuck', stuck(r.turn)); } }
    r.v = v; r.ang = Math.atan(s.d(r.x)); r.felt = felt(s, r.x, v);
    r.vmax = Math.max(r.vmax, Math.abs(v)); if (!r.back) r.gmax = Math.max(r.gmax, r.felt);
    if (r.felt < 0.35) r.air += dt;

    function cross(X, fwd) {
      var a = tr.segs[r.seg], b = tr.segs[r.seg + (fwd ? 1 : -1)];
      if (!b) return false;
      if (!b.solid) { if (fwd) { fly(X, a); return true; } r.x = X; over('ground'); return true; }
      var ya = a.f(X), yb = b.f(X), turn = (deg(b.d(X)) - deg(a.d(X))) * (fwd ? 1 : -1);
      if (yb - ya > GAP) { r.x = X; r.y = ya; over('edge', { h: num(yb - ya, 1) }); return true; }
      if (fwd && (ya - yb > GAP || turn < -SMOOTH)) { fly(X, a); return true; }
      if (Math.abs(turn) > SHARP) { r.x = X; r.y = ya; over('kink', { a: num(Math.abs(turn), 0) }); return true; }
      if (turn > SMOOTH) { r.bumps++; r.ev.push('bump'); r.E = G * yb + (r.E - G * ya) * Math.pow(Math.cos(turn * Math.PI / 180), 2); }
      else r.E += G * (yb - ya);
      r.seg += fwd ? 1 : -1; r.ev.push('joint');
      return false;
    }
    function fly(X, a) {
      var w = Math.atan(a.d(X)); r.x = X + 1e-6; r.y = a.f(X); r.vx = v * Math.cos(w); r.vy = v * Math.sin(w); r.mode = 'fly';
      r.flights.push({ i: a.i, t: r.t, pts: [[X, r.y]], a: -G / (2 * r.vx * r.vx), p: X + r.vx * r.vy / G, q: r.y + r.vy * r.vy / (2 * G) }); r.ev.push('fly');
    }
    function stuck(x) {
      var h = -1e9, k; for (k = x; k <= tr.end; k += 0.1) { var q = segAt(tr, k); if (!q.solid) break; var y = q.f(k); if (y < h - 0.3 && h > r.E / G) break; h = Math.max(h, y); }
      return { x: num(x, 1), h: num(h, 1), e: num(r.E / G, 1) };
    }
    function over(kind, o) { o = o || {}; if (!o.x) o.x = num(r.x, 1); r.end = { kind: kind, o: o }; }
  }
  function simulate(tr) { var r = ride(tr), n = 0; while (!r.end && n++ < 60000) step(tr, r, 1 / 480); return r; }

  // ---------- Zustand ----------
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('fa-stage'), canvas = $('fa-canvas'), ctx = canvas.getContext('2d');
  var bGo = $('fa-go'), hint = $('fa-hint'), msg = $('fa-msg'), list = $('fa-list'), ed = $('fa-edit'), task = $('fa-task'), bNext = $('fa-next');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pieces, track, plan, sel = 0, level = -1, preset = 'klassiker', solved = {};
  var r = null, run = false, cx = 0, got = {}, bits = [], shake = 0, hintT = 0, starPop = [];
  var act = null, ghost = null, hold = false;    // welcher Regler gerade zählt, Kurve vor dem Ziehen, Bild stillhalten
  var opt = { slow: false, follow: false, slope: false, sound: false };
  var W = 0, H = 0, view = null, cam = 0, raf = 0, last = 0, acc = 0, seen = true, extSeen = 0;

  function rebuild(keepMsg) {
    track = compile(pieces); plan = simulate(track);
    $('fa-add').disabled = pieces.length >= MAXP; $('fa-del').disabled = pieces.length < 2;
    if (run || r) { run = false; r = null; cx = 0; }
    cx = Math.min(cx, track.end); bits = []; got = {}; shake = 0;
    if (keepMsg) msg.classList.add('old'); else say('');
    bGo.lastChild.nodeValue = T.go; bGo.classList.remove('stop');
    canvas.setAttribute('aria-label', fill(T.alt, { n: pieces.length }));
    wake();
  }
  function load(ps, lv, name) {
    pieces = ps; level = lv; preset = name || ''; sel = lv >= 0 ? LEVELS[lv].edit : 0; act = null; ghost = null; hold = false; cx = 0;
    document.querySelectorAll('[data-track]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-track') === preset); });
    document.querySelectorAll('[data-level]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-level') === lv); });
    task.hidden = lv < 0; if (lv >= 0) task.firstElementChild.innerHTML = '<strong>' + fill(T.task, { n: lv + 1 }) + '</strong>' + LEVELS[lv][EN ? 'en' : 'de'];
    bNext.hidden = true; $('fa-build').hidden = lv >= 0;
    rebuild(); drawList(); drawEditor(); tell(T.hintGo, 6);
  }
  function say(s, kind) { msg.textContent = s; msg.className = 'fa-msg' + (kind ? ' ' + kind : ''); }
  function tell(s, sec) { hint.textContent = s; hint.hidden = !s; hintT = sec || 1.3; }

  // ---------- Liste und Regler ----------
  function drawList() {
    list.innerHTML = '';
    track.segs.forEach(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-piece'; b.setAttribute('aria-pressed', i === sel);
      b.innerHTML = '<i style="background:' + (s.solid ? COLORS[i % 8] : 'transparent') + '"></i><span><b>' + T.types[s.t] + '</b> <span class="fa-f">' + (s.solid ? 'f<sub>' + (i + 1) + '</sub>(x) = ' + s.txt : T.gapf) + '</span></span><small>' + fill(T.forx, { a: num(s.x0, 0), b: num(s.x1, 0) }) + '</small>';
      b.addEventListener('click', function () { select(i); });
      li.appendChild(b);
      var J = track.joints.filter(function (j) { return j.i === i; })[0];
      if (J) {
        var p = document.createElement('p'); p.className = 'fa-joint ' + J.kind;
        p.textContent = J.kind === 'air' ? landing(i) : fill(T[J.kind], J.kind === 'jump' ? { a: num(J.yl, 1), b: num(J.yr, 1) } : { a: num(J.ml, 2), b: num(J.mr || 0, 2), m: num(J.ml, 2) });
        li.appendChild(p);
      }
      list.appendChild(li);
    });
  }
  function landing(i) {
    var f = (plan.flights || []).filter(function (f) { return f.i === i; })[0], e = plan.end; if (!f) return T.air;
    if (f.land) return fill(T.landing, { x: num(f.land.x, 1), a: num(f.land.a, 2), b: num(f.land.b, 2) }) + (f.land.ok ? T.lfit : T.lbad);
    return e && e.kind === 'edge' ? fill(T.ledge, e.o) : T.lnone;
  }
  function select(i) { act = null; ghost = null; sel = i; drawList(); drawEditor(); wake(); }

  // Regler je Stück. col: Farbe, gleich in Formel, Regler und Bild. sym: Buchstabe in der Formel.
  function ranges(p, s) {
    var x0 = s.x0, R = [], after = sel && !track.segs[sel - 1].solid;
    function add(key, sym, col, words, min, max, st, get, set) { R.push({ key: key, sym: sym, col: col, words: words, min: min, max: max, st: st, get: get, set: set || function (v) { p[key] = v; } }); }
    function own(key) { return function () { return p[key]; }; }
    // Höhe verstellen löst das Stück vom Nachbarn
    function lift(key) { return function (v) { undock(p, s); p[key] = v; }; }
    if (p.t === 'g') {
      add('k', 'k', 'gr', T.lk, -3, 3, 0.05, own('k'));
      add('h', 'd', 'or', T.ld, -5, 45, 0.1, function () { return s.h; }, lift('h'));
    } else if (p.t === 'p') {
      add('a', 'a', 'gr', T.pa, -0.2, 0.2, 0.005, own('a'));
      add('p', 'p', 'bl', T.pp, x0 - 25, x0 + p.w + 25, 0.5, function () { return x0 + p.p; }, function (v) { p.p = v - x0; });
      add('q', 'q', 'or', T.pq, -15, 45, 0.1, function () { return s.off; }, lift('q'));
    } else if (p.t === 's') {
      add('a', 'a', 'gr', T.sa, 0.5, 8, 0.1, own('a'));
      add('b', 'b', 'vi', T.sb, 0.1, 0.8, 0.01, own('b'));
      add('c', 'c', 'bl', T.sc, x0, x0 + Math.ceil(2 * Math.PI / p.b), 0.5, function () { return x0 + p.c; }, function (v) { p.c = v - x0; });
      add('d', 'd', 'or', T.sd, -5, 45, 0.1, function () { return s.off; }, lift('d'));
    } else if (p.t === 'v') {
      if (after) { add('s', '', 'or', T.vs, 0, 45, 0.1, own('s')); add('m', '', 'gr', T.vm, -2, 2, 0.05, own('m')); }
      if (s.ends) add('e', '', 'bl', T.ve, 0, 45, 0.1, own('e'));
    }
    if (level < 0) add('w', '', 'gy', T.width, WMIN, WMAX, 1, own('w'));
    else R = R.filter(function (o) { return p.free && p.free.indexOf(o.key) >= 0; });
    return R;
  }
  function undock(p, s) { if (p.dock && s.docked) { if (p.t === 'g') p.h = s.h; if (p.t === 'p') p.q = s.off; if (p.t === 's') p.d = s.off; p.dock = false; } }

  // Formel mit denselben Farben wie die Regler
  function colored(p, s) {
    function c(col, x, d) { return '<b class="' + col + '">' + num(x, d) + '</b>'; }
    function sg(col, x, d) { return (x < 0 ? ' − ' : ' + ') + c(col, Math.abs(x), d); }
    var x0 = s.x0;
    if (p.t === 'g') return c('gr', p.k, 2) + '·x' + sg('or', s.off, 2);
    if (p.t === 'p') return c('gr', p.a, 3) + '·(x' + sg('bl', -(x0 + p.p), 1) + ')²' + sg('or', s.off, 2);
    if (p.t === 's') return c('gr', p.a, 2) + '·sin(' + c('vi', p.b, 2) + '·(x' + sg('bl', -(x0 + p.c), 1) + '))' + sg('or', s.off, 2);
    return s.txt;
  }

  function drawEditor() {
    var p = pieces[sel], s = track.segs[sel], lv = level >= 0;
    ed.innerHTML = '';
    var h = document.createElement('p'); h.className = 'fa-eh'; h.innerHTML = '<i style="background:' + COLORS[sel % 8] + '"></i><strong>' + fill(T.piece, { n: sel + 1 }) + ': ' + T.types[p.t] + '</strong>';
    ed.appendChild(h);
    if (lv && !p.free) { note(fill(T.fixed, { n: LEVELS[level].edit + 1 })); return; }
    if (!lv) {
      var g = document.createElement('div'); g.className = 'presets'; g.setAttribute('role', 'group');
      Object.keys(T.types).forEach(function (t) {
        if (t === 'l' && (sel === 0 || sel === pieces.length - 1)) return;
        if (t === 'v' && sel === 0) return;
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = T.types[t]; b.setAttribute('aria-pressed', p.t === t);
        b.addEventListener('click', function () { if (p.t !== t) { change(sel, t); own(); } });
        g.appendChild(b);
      });
      ed.appendChild(g);
    }
    if (p.t === 'v') note(T.vinfo);
    if (p.t === 'l') note(T.linfo);
    if ('gps'.indexOf(p.t) >= 0) { var f = document.createElement('p'); f.className = 'fa-big'; f.id = 'fa-big'; ed.appendChild(f); }
    if (!lv && canDock(pieces, sel)) {
      var l = document.createElement('label'); l.className = 'fa-dock'; l.innerHTML = '<input type="checkbox" id="fa-dock"> <span></span>'; l.lastChild.textContent = T.dock;
      l.firstChild.addEventListener('change', function () { if (this.checked) p.dock = true; else undock(p, track.segs[sel]); edited(); });
      ed.appendChild(l);
    }
    var box = document.createElement('div'); box.className = 'fa-sl'; ed.appendChild(box);
    ranges(p, s).forEach(function (o) {
      var d = document.createElement('div'), id = 'fa-s-' + o.key; d.className = 'fa-row ' + o.col; d.setAttribute('data-key', o.key);
      d.innerHTML = '<label for="' + id + '"><span>' + o.words[0] + '</span><output></output></label><div><button type="button" aria-label="' + o.words[0] + ': ' + T.less + '">−</button><input type="range" id="' + id + '" step="' + o.st + '"><button type="button" aria-label="' + o.words[0] + ': ' + T.more + '">+</button></div><p aria-hidden="true"><span>' + o.words[1] + '</span><span>' + o.words[2] + '</span></p>';
      var inp = d.querySelector('input'), bs = d.querySelectorAll('button');
      function cur() { return ranges(p, track.segs[sel]).filter(function (q) { return q.key === o.key; })[0]; }
      function to(v) { var c = cur(); act = o.key; c.set(+Math.max(c.min, Math.min(c.max, v)).toFixed(3)); edited(); }
      inp.addEventListener('pointerdown', function () { grip(o.key); });
      inp.addEventListener('input', function () { if (!ghost) grip(o.key); to(+inp.value); });
      ['change', 'pointerup', 'pointercancel', 'blur'].forEach(function (e) { inp.addEventListener(e, loose); });
      bs[0].addEventListener('click', function () { to(snap(cur(), -1)); }); bs[1].addEventListener('click', function () { to(snap(cur(), 1)); });
      d.addEventListener('pointerenter', function (e) { if (!hold && e.pointerType === 'mouse') { act = o.key; wake(); } });
      d.addEventListener('pointerleave', function (e) { if (!hold && e.pointerType === 'mouse') { act = null; wake(); } });
      inp.addEventListener('focus', function () { act = o.key; wake(); });
      box.appendChild(d);
    });
    if (p.t === 'g' && s.x0 && ed.querySelector('[data-key="k"]') && ed.querySelector('[data-key="h"]')) note(T.pivot);
    if (handles().length) note(T.drag);
    refresh();
    function own() { mark(); rebuild(true); drawList(); drawEditor(); }
    function note(t) { var q = document.createElement('p'); q.className = 'kz-tip'; q.textContent = t; ed.appendChild(q); }
  }
  // Ein Schritt weiter, dabei auf dem Raster des Reglers bleiben
  function snap(o, dir) { var n = o.get() / o.st, r = Math.round(n); return (Math.abs(n - r) < 1e-6 ? r + dir : dir > 0 ? Math.ceil(n) : Math.floor(n)) * o.st; }
  function grip(key) { act = key; ghost = track.segs[sel]; hold = true; }
  function loose() { if (hold) { hold = false; ghost = null; wake(); } }
  function edited() { mark(); rebuild(true); drawList(); refresh(); }
  function mark() { if (level < 0 && preset) { preset = ''; document.querySelectorAll('[data-track]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); } }
  function refresh() {
    var p = pieces[sel], s = track.segs[sel], f = $('fa-big'), k = $('fa-dock');
    if (f) f.innerHTML = 'f<sub>' + (sel + 1) + '</sub>(x) = ' + colored(p, s);
    if (k) k.checked = !!p.dock;
    ranges(p, s).forEach(function (o) {
      var d = ed.querySelector('[data-key="' + o.key + '"]'); if (!d) return;
      var inp = d.querySelector('input'), v = o.get();
      inp.min = Math.min(o.min, Math.floor(v)); inp.max = Math.max(o.max, Math.ceil(v)); inp.value = v;
      var t = (o.sym ? o.sym + ' = ' : '') + num(o.key === 'h' ? s.off : v, o.key === 'a' && p.t === 'p' ? 3 : 2) + (o.key === 'w' || !o.sym && o.key !== 'm' ? ' m' : '');
      d.querySelector('output').textContent = t; inp.setAttribute('aria-valuetext', t);
    });
  }

  // ---------- Punkte zum Ziehen im Bild ----------
  function handles() {
    var p = pieces[sel], s = track.segs[sel], H = [], keys = {};
    ranges(p, s).forEach(function (o) { keys[o.key] = o; });
    function put(key, v) { var o = keys[key]; if (o) o.set(+(Math.max(o.min, Math.min(o.max, Math.round(v / o.st) * o.st))).toFixed(3)); }
    if (p.t === 'g') {
      if (keys.h) H.push({ x: s.x0, y: s.h, key: 'h', to: function (x, y) { put('h', y); } });
      if (keys.k) H.push({ x: s.x1, y: s.f(s.x1), key: 'k', to: function (x, y) { put('k', (y - track.segs[sel].h) / p.w); } });
    } else if (p.t === 'p' && (keys.p || keys.q)) H.push({ x: s.x0 + p.p, y: s.off, key: 'S', to: function (x, y) {
      var t = track.segs[sel], y0 = t.f(t.x0); put('p', x);
      // Angeschlossen: Der Anfang bleibt, wo er ist, dafür passt sich die Öffnung an
      if (t.docked) { if (Math.abs(p.p) >= 1) put('a', (y0 - y) / (p.p * p.p)); } else put('q', y);
    } });
    else if (p.t === 's' && keys.d) H.push({ x: s.x0 + p.c + Math.PI / 2 / p.b, y: s.off + p.a, key: 'S', to: function (x, y) { var t = track.segs[sel], per = 2 * Math.PI / p.b, c = x - Math.PI / 2 / p.b - s.x0; put('c', s.x0 + ((c % per) + per) % per); if (!t.docked) put('d', y - p.a); } });
    else if (p.t === 'v') {
      if (keys.s) H.push({ x: s.x0, y: p.s, key: 's', to: function (x, y) { put('s', y); } });
      if (keys.e) H.push({ x: s.x1, y: p.e, key: 'e', to: function (x, y) { put('e', y); } });
    }
    return H;
  }

  // Aktuelle Höhe übernehmen, wenn nicht mehr automatisch angeschlossen wird
  function freeze(p, s) { var c = function (v) { return Math.round(Math.max(-15, Math.min(45, v)) * 10) / 10; }; if (p.t === 'g') p.h = c(s.h); if (p.t === 'p') p.q = c(s.off); if (p.t === 's') p.d = c(s.off); }

  // Neues Stück so anlegen, dass es zuerst einmal glatt anschließt
  function fresh(t, w, y, m, landing) {
    y = Math.floor(y * 10) / 10;
    if (t === 'g') return L(w, Math.max(-2, Math.min(2, Math.round(m * 10) / 10)), y, true);
    if (t === 'p') { var a = m < -0.05 ? 0.05 : -0.04, p = Math.round(Math.max(-10, Math.min(w + 10, -m / (2 * a))) * 2) / 2; if (Math.abs(p) > 0.4) a = Math.round(-m / (2 * p) * 100) / 100 || a; return P(w, Math.max(-0.2, Math.min(0.2, a)), p, Math.round((y - a * p * p) * 10) / 10, true); }
    if (t === 's') { var c = m < -0.05 ? 15.5 : 5; return S(w, 2, 0.3, c, Math.floor((y + 2 * Math.sin(0.3 * c)) * 10) / 10, true); }
    if (t === 'v') { m = Math.round(Math.max(-2, Math.min(2, m)) * 20) / 20; return V(w, landing ? Math.max(2, Math.round((y + m * w) * 10) / 10) : 2, y, m); }
    return X(w);
  }
  function change(i, t) {
    var s = track.segs[i], j = i - 1, next = pieces[i + 1];
    while (j > 0 && !track.segs[j].solid) j--;
    var y = i ? track.segs[j].f(track.segs[j].x1) : s.f ? s.f(0) : 12, m = i && track.segs[i - 1].solid ? track.segs[j].d(track.segs[j].x1) : i ? 0 : -0.5;
    // Nach einer Lücke: gleich dort anfangen, wo der Wagen vorbeifliegt
    var fl = i && !track.segs[i - 1].solid && (plan.flights || []).filter(function (f) { return f.i === j; })[0];
    if (fl) { var fy = fl.a * (s.x0 - fl.p) * (s.x0 - fl.p) + fl.q; if (fy > 0.5) { y = fy; m = 2 * fl.a * (s.x0 - fl.p); } }
    if ((t === 'v' || t === 'l') && next && track.segs[i + 1].solid) { freeze(next, track.segs[i + 1]); }
    var n = fresh(t, pieces[i].w, y, m, !!fl);
    if (!i) { y = Math.round(y * 2) / 2; if (t === 'g') n.h = y; if (t === 'p') { n.a = 0.04; n.p = 12; n.q = Math.round((y - 0.04 * 144) * 2) / 2; } if (t === 's') { n.c = 0; n.d = y; } n.dock = false; }
    pieces[i] = n;
  }

  // ---------- Darstellung ----------
  function size() {
    var b = stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!b.width) return;
    W = b.width; H = b.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); view = null; wake();
  }
  function overview() {
    var top = track.top, low = track.low, small = W < 560, h = stripTop();
    (plan.flights || []).forEach(function (f) { f.pts.forEach(function (p) { top = Math.max(top, p[1]); }); });
    (level >= 0 && LEVELS[level].stars || []).forEach(function (s) { top = Math.max(top, s[1]); });
    var l = small ? 24 : 38, sc = Math.min((W - l - (small ? 16 : 34)) / Math.max(track.end, 25), (h - (small ? 92 : 62)) / (top - low + 2.5));
    var x = l + Math.max(0, (W - l - 34 - track.end * sc) / 2), foot = small ? 52 : 46;
    var y = h - foot + low * sc, spare = (h - (small ? 92 : 62)) - (top - low + 2.5) * sc;
    return { s: sc, x: x, y: y - Math.max(0, spare) * 0.3 };
  }
  function stripTop() { return opt.slope ? H * (W < 560 ? 0.58 : 0.68) : H; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  var moving = false;
  function smoothView(dt) {
    var o = overview(), want = opt.follow ? 1 : 0, p = place();
    cam += (want - cam) * (calm || !view ? 1 : Math.min(1, dt * 4));
    if (Math.abs(want - cam) < 0.002) cam = want;
    if (cam > 0) {
      var sc = Math.max(o.s * 1.4, W / (W < 560 ? 22 : 34)), h = stripTop();
      var f = { s: sc, x: W * (W < 560 ? 0.27 : 0.4) - p.x * sc, y: h * (W < 560 ? 0.74 : 0.56) + p.y * sc };
      o = { s: lerp(o.s, f.s, cam), x: lerp(o.x, f.x, cam), y: lerp(o.y, f.y, cam) };
    }
    moving = false;
    if (hold && view) return;                       // beim Ziehen bleibt der Maßstab gleich, sonst verschiebt sich alles
    if (view && !cam && !calm) {
      var far = Math.abs(o.s - view.s) * track.end + Math.abs(o.x - view.x) + Math.abs(o.y - view.y), k = Math.min(1, dt * 7);
      if (far > 0.5) { moving = true; o = { s: lerp(view.s, o.s, k), x: lerp(view.x, o.x, k), y: lerp(view.y, o.y, k) }; }
    }
    view = o;
  }
  function sx(x) { return view.x + x * view.s; }
  function sy(y) { return view.y - y * view.s; }
  function place() {
    if (r) return { x: r.x, y: r.y, ang: r.ang, v: Math.abs(r.v), g: r.felt, fly: r.mode === 'fly', m: r.mode === 'fly' ? r.vy / r.vx : track.segs[r.seg].d(r.x) };
    var s = segAt(track, cx); if (!s.solid) { s = track.segs[s.i - 1]; }
    var x = Math.min(Math.max(cx, s.x0), s.x1), e = 2 * (G * track.segs[0].f(0) + V0 * V0 / 2 - G * s.f(x)), v = e > 0 ? Math.sqrt(e) : 0;
    return { x: x, y: s.f(x), ang: Math.atan(s.d(x)), m: s.d(x), v: v, g: felt(s, x, v), fly: false };
  }

  function text(s, x, y, col, size, al) { ctx.font = '700 ' + (size || 13) + 'px Inter, sans-serif'; ctx.textAlign = al || 'left'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function halo(s, x, y, col, size, al) { ctx.font = '700 ' + (size || 13) + 'px Inter, sans-serif'; ctx.textAlign = al || 'left'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(7,18,32,.85)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }

  function draw() {
    var small = W < 560, h = stripTop(), p = place(), i, x, y;
    ctx.save();
    var sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0a1a33'); sky.addColorStop(0.65, '#1b3a63'); sky.addColorStop(1, '#3b4f7d');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (i = 0; i < 46; i++) { ctx.globalAlpha = 0.25 + (i * 37 % 50) / 100; ctx.fillStyle = '#fff'; ctx.fillRect(rnd(i) * W, rnd(i + 99) * h * 0.6, i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); }
    ctx.globalAlpha = 1;
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 9, (Math.random() - 0.5) * shake * 9);
    ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, W + 40, h + 20); ctx.clip();
    // Boden
    var gy = sy(0); ctx.fillStyle = '#1d3b2f'; ctx.fillRect(-20, gy, W + 40, H); ctx.fillStyle = '#2f6b4a'; ctx.fillRect(-20, gy, W + 40, 3);
    // Raster und Achsen
    var st = [1, 2, 5, 10, 20].filter(function (n) { return n * view.s >= (small ? 34 : 44); })[0] || 20, x0 = Math.floor((-view.x) / view.s / st) * st, x1 = (W - view.x) / view.s;
    ctx.lineWidth = 1;
    for (x = Math.max(0, x0); x <= x1; x += st) { ctx.strokeStyle = 'rgba(219,231,243,.09)'; ctx.beginPath(); ctx.moveTo(sx(x), 0); ctx.lineTo(sx(x), h); ctx.stroke(); text(num(x, 0), sx(x), Math.min(gy, h - 24) + 17, '#c9d9e8', small ? 11 : 13, 'center'); }
    var yt = view.y / view.s, ax = Math.max(sx(0), small ? 20 : 26);
    for (y = Math.ceil(-(h - view.y) / view.s / st) * st; y <= yt; y += st) { if (!y) continue; ctx.strokeStyle = 'rgba(219,231,243,.09)'; ctx.beginPath(); ctx.moveTo(0, sy(y)); ctx.lineTo(W, sy(y)); ctx.stroke(); if (sy(y) > 12 && (gy < h - 24 || sy(y) < h - 30)) text(num(y, 0), ax - 5, sy(y) + 4, '#c9d9e8', small ? 11 : 13, 'right'); }
    ctx.strokeStyle = 'rgba(219,231,243,.45)'; ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();

    // Energie-Linie: so hoch kommt der Wagen
    if ((level >= 0 && LEVELS[level].energy) || (r && r.end && r.end.kind === 'stuck')) {
      var e = (r ? r.E : plan.E) / G; if (!r) e = track.segs[0].f(0) + V0 * V0 / (2 * G);
      ctx.setLineDash([7, 6]); ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx(0), sy(e)); ctx.lineTo(sx(track.end), sy(e)); ctx.stroke(); ctx.setLineDash([]);
      halo(fill(T.emax, { e: num(e, 1) }), Math.min(W - 10, sx(track.end)), sy(e) + 18, '#ffe066', small ? 11 : 13, 'right');
    }

    // Stützen
    track.segs.forEach(function (s) {
      if (!s.solid) return;
      ctx.strokeStyle = 'rgba(160,185,210,.4)'; ctx.lineWidth = Math.max(1.5, view.s * 0.14); ctx.beginPath();
      for (var q = Math.ceil(s.x0 / 3) * 3; q <= s.x1; q += 3) { var ty = s.f(q); if (ty > 0.4) { ctx.moveTo(sx(q), sy(ty)); ctx.lineTo(sx(q), gy); } }
      ctx.stroke();
    });
    // Schienen
    track.segs.forEach(function (s, n) {
      if (!s.solid) return;
      var N = Math.max(24, Math.round((s.x1 - s.x0) * 4)), pt = [], k;
      for (k = 0; k <= N; k++) { var q = s.x0 + (s.x1 - s.x0) * k / N, m = s.d(q), c = Math.sqrt(1 + m * m); pt.push([sx(q), sy(s.f(q)), m / c, 1 / c]); }
      var off = Math.max(4, view.s * 0.45), col = COLORS[n % 8];
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (n === sel) { path(pt, 0); ctx.strokeStyle = col; ctx.globalAlpha = 0.25; ctx.lineWidth = Math.max(16, view.s * 0.9); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = 'rgba(219,231,243,.4)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (k = 0; k <= N; k += 2) { ctx.moveTo(pt[k][0], pt[k][1]); ctx.lineTo(pt[k][0] + pt[k][2] * off, pt[k][1] + pt[k][3] * off); } ctx.stroke();
      path(pt, off); ctx.strokeStyle = 'rgba(219,231,243,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      path(pt, 0); ctx.strokeStyle = col; ctx.lineWidth = small ? 3.5 : 4.5; ctx.stroke();
    });
    function path(pt, o) { ctx.beginPath(); pt.forEach(function (a, k) { ctx[k ? 'lineTo' : 'moveTo'](a[0] + a[2] * o, a[1] + a[3] * o); }); }

    // Flugbahn: vor dem Start als Vorschau, dünn weitergezeichnet bis zum Boden
    var fl = r && (run || !r.end) ? r.flights : plan.flights;
    fl.forEach(function (f) {
      if (f.pts.length < 6) return;
      if (!run) { ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (var z = f.pts[0][0], yy = f.pts[0][1]; yy > 0 && z < track.end + 20; z += 0.5) { yy = f.a * (z - f.p) * (z - f.p) + f.q; ctx.lineTo(sx(z), sy(yy)); } ctx.stroke(); }
      ctx.setLineDash([3, 7]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); f.pts.forEach(function (a, k) { ctx[k ? 'lineTo' : 'moveTo'](sx(a[0]), sy(a[1])); }); ctx.stroke(); ctx.setLineDash([]);
      if (!run && !act) { var q = f.pts[Math.floor(f.pts.length / 2)], lab = T.path + ': ' + parabola(f.a, f.p, f.q, 3); ctx.font = '700 ' + (small ? 11 : 14) + 'px Inter, sans-serif'; var tw = ctx.measureText(lab).width / 2 + 8; halo(lab, Math.max(tw, Math.min(W - tw, sx(q[0]))), sy(q[1]) - 14, '#fff', small ? 11 : 14, 'center'); }
    });

    // Übergänge
    track.joints.forEach(function (j) {
      if (j.kind === 'air') return;
      ctx.beginPath(); ctx.arc(sx(j.x), sy(j.yl), small ? 4.5 : 6, 0, 7); ctx.fillStyle = j.kind === 'smooth' ? '#5ad18a' : j.kind === 'kink' ? '#ffb020' : '#ff4d4d'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#071220'; ctx.stroke();
      if (j.kind === 'jump') { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ff4d4d'; ctx.beginPath(); ctx.moveTo(sx(j.x), sy(j.yl)); ctx.lineTo(sx(j.x), sy(j.yr)); ctx.stroke(); ctx.setLineDash([]); }
    });
    // Hoch- und Tiefpunkte
    track.ext.forEach(function (e) {
      var X = sx(e.x), Y = sy(e.y); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 11, Y); ctx.lineTo(X + 11, Y); ctx.stroke();
      halo((e.max ? T.hi : T.lo) + (view.s > 13 ? ' (' + num(e.x, 1) + ' | ' + num(e.y, 1) + ')' : ''), X, e.max ? Y - 12 : Y + (small ? 21 : 26), '#fff', small ? 12 : 14, 'center');
    });
    // Ziel
    var ls = track.segs[track.segs.length - 1], fx = sx(track.end), fy = sy(ls.f(track.end)), fh = Math.max(30, view.s * 3);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - fh); ctx.stroke();
    var u = fh / 8; for (i = 0; i < 12; i++) { ctx.fillStyle = (i + Math.floor(i / 4)) % 2 ? '#14212e' : '#fff'; ctx.fillRect(fx - (i % 4 + 1) * u, fy - fh + Math.floor(i / 4) * u, u + 0.5, u + 0.5); }
    // Sterne
    if (level >= 0) (LEVELS[level].stars || []).forEach(function (s, n) { star(sx(s[0]), sy(s[1]), Math.max(9, view.s * 0.75), got[n]); });

    if (!run) guide(small);
    // Tangente und Wagen
    var cs = Math.max(small ? 9.5 : 10, view.s * 0.95), X = sx(p.x), Y = sy(p.y), broken = r && r.end && 'edge kink land ground'.indexOf(r.end.kind) >= 0;
    if (!broken) {
      var c = Math.cos(p.ang), sn = Math.sin(p.ang), len = cs * 5.5, tc = p.m > 0.02 ? '#7ee2a4' : p.m < -0.02 ? '#ff9b85' : '#fff';
      ctx.strokeStyle = tc; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X - c * len, Y + sn * len); ctx.lineTo(X + c * len, Y - sn * len); ctx.stroke();
      cart(X, Y, p.ang, cs, p.g);
    } else cart(X, Y, p.ang + 0.7, cs, 0);
    if (!run) handles().forEach(function (q) { ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), small ? 9 : 10, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = COLORS[sel % 8]; ctx.stroke(); });
    bits.forEach(function (b) { ctx.globalAlpha = Math.max(0, Math.min(1, b.life)); ctx.fillStyle = b.c; ctx.fillRect(sx(b.x) - 3, sy(b.y) - 3, 6, 6); }); ctx.globalAlpha = 1;
    ctx.restore();

    if (opt.slope) strip(h, p, small);
    ctx.restore();
    hud(p);
  }

  // Zum gewählten Stück: die ganze Funktion dünn weitergezeichnet und ein Pfeil für den Regler, der gerade zählt
  var INK = { gr: '#7ee2a4', or: '#ffb454', bl: '#7cc4ff', vi: '#c9b3ff', gy: '#ffffff' };
  function curve(s, a, b) { ctx.beginPath(); for (var k = 0; k <= 160; k++) { var x = a + (b - a) * k / 160; ctx[k ? 'lineTo' : 'moveTo'](sx(x), sy(s.f(x))); } ctx.stroke(); }
  function guide(small) {
    var p = pieces[sel], s = track.segs[sel], x0 = s.x0, a = -view.x / view.s, b = (W - view.x) / view.s;
    if (s.solid && p.t !== 'v') { ctx.setLineDash([2, 6]); ctx.globalAlpha = 0.75; ctx.strokeStyle = COLORS[sel % 8]; ctx.lineWidth = 2; curve(s, a, b); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    if (ghost && ghost.solid) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 5; curve(ghost, ghost.x0, ghost.x1); }
    var o = act && ranges(p, s).filter(function (q) { return q.key === act; })[0]; if (!o) return;
    var c = INK[o.col], v = (o.sym ? o.sym + ' = ' : '') + num(act === 'h' ? s.off : o.get(), act === 'a' && p.t === 'p' ? 3 : 2) + (o.sym || act === 'm' ? '' : ' m'), xm = (x0 + s.x1) / 2, S = x0 + p.p;
    function line(x1, y1, x2, y2, d) { ctx.setLineDash(d || []); ctx.strokeStyle = c; ctx.lineWidth = d ? 2 : 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
    function tip(x, y, dx, dy) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + dx * 9, y + dy * 9); ctx.lineTo(x - dy * 7, y - dx * 7); ctx.lineTo(x + dy * 7, y + dx * 7); ctx.fill(); }
    function both(x, y, vert, n) { n = n || 34; if (vert) { line(x, y - n, x, y + n); tip(x, y - n, 0, -1); tip(x, y + n, 0, 1); } else { line(x - n, y, x + n, y); tip(x - n, y, -1, 0); tip(x + n, y, 1, 0); } }
    function label(x, y, al) { halo(v, Math.max(8, Math.min(W - 8, x)), Math.max(18, y), c, small ? 14 : 17, al); }
    var X, Y;
    if (act === 'h') { X = sx(x0); Y = sy(s.h); both(X, Y, true); label(X + 16, Y - 28); }
    else if (act === 'k' || act === 'm') { var q = act === 'k' ? x0 : x0, w = p.w * (act === 'k' ? 1 : 0.4), y0 = s.f(q), m = o.get(); line(sx(q), sy(y0), sx(q + w), sy(y0)); line(sx(q + w), sy(y0), sx(q + w), sy(y0 + m * w)); if (act === 'm') line(sx(q), sy(y0), sx(q + w), sy(y0 + m * w), [5, 5]); label(sx(q + w) + 12, sy(y0 + m * w / 2) + 5); }
    else if (p.t === 'p' && act === 'p') { X = sx(S); Y = sy(s.off); line(X, Y, X, sy(0), [5, 5]); both(X, Y, false); label(X + 50, Y + 6); }
    else if (act === 'q') { X = sx(S); Y = sy(s.off); line(sx(0), Y, X, Y, [5, 5]); both(X, Y, true); label(X + 16, Y - 28); }
    else if (p.t === 'p' && act === 'a') { X = sx(xm); Y = sy(s.f(xm)); label(X, Y - (small ? 26 : 34), 'center'); }
    else if (act === 'a') { X = x0 + p.c + Math.PI / 2 / p.b; line(sx(x0), sy(s.off), sx(s.x1), sy(s.off), [5, 5]); line(sx(X), sy(s.off), sx(X), sy(s.off + p.a)); label(sx(X) + 14, sy(s.off + p.a / 2) + 5); }
    else if (act === 'b') { X = x0 + p.c + Math.PI / 2 / p.b; Y = sy(s.off + p.a) - 14; var X2 = X + 2 * Math.PI / p.b; line(sx(X), Y, sx(X2), Y); tip(sx(X) + 9, Y, -1, 0); tip(sx(X2) - 9, Y, 1, 0); halo(v + ' (' + T.wave + ')', Math.max(80, Math.min(W - 80, sx((X + X2) / 2))), Y - 10, c, small ? 14 : 17, 'center'); }
    else if (act === 'c') { X = sx(x0 + p.c); Y = sy(s.off); line(X, Y, X, sy(0), [5, 5]); both(X, Y, false); label(X, Y - 20, 'center'); }
    else if (act === 'd') { Y = sy(s.off); line(sx(0), Y, sx(s.x1), Y, [5, 5]); both(sx(xm), Y, true); label(sx(xm) + 16, Y - 28); }
    else if (act === 'e' || act === 's') { X = sx(act === 'e' ? s.x1 : x0); Y = sy(o.get()); both(X, Y, true); label(X + (act === 'e' ? -16 : 16), Y - 28, act === 'e' ? 'right' : 'left'); }
    else if (act === 'w') { Y = s.solid ? Math.min(sy(0) - 6, Math.max(sy(s.f(x0)), sy(s.f(s.x1))) + 26) : sy(track.segs[sel - 1].f ? track.segs[sel - 1].f(x0) : 4); line(sx(x0), Y, sx(s.x1), Y); tip(sx(x0) + 9, Y, -1, 0); tip(sx(s.x1) - 9, Y, 1, 0); label(sx(xm), Y - 10, 'center'); }
  }

  // Kurve von f′ direkt unter der Bahn, gleiche x-Achse
  function strip(h, p, small) {
    var top = h, hh = H - h, m = 1, foot = small ? 58 : 12;
    ctx.fillStyle = '#071220'; ctx.fillRect(-10, top, W + 20, hh + 10); ctx.fillStyle = 'rgba(219,231,243,.35)'; ctx.fillRect(-10, top, W + 20, 1.5);
    track.segs.forEach(function (s) { if (s.solid) for (var k = 0; k <= 40; k++) m = Math.max(m, Math.abs(s.d(s.x0 + (s.x1 - s.x0) * k / 40))); });
    var bot = H - foot, mid = (top + 10 + bot) / 2, q = (bot - top - 16) / 2 / m;
    ctx.strokeStyle = 'rgba(219,231,243,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(W, mid); ctx.stroke();
    track.ext.forEach(function (e) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(sx(e.x), sy(e.y)); ctx.lineTo(sx(e.x), mid); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(sx(e.x), mid, 4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); });
    ctx.lineWidth = 3;
    track.segs.forEach(function (s) {
      if (!s.solid) return;
      var N = Math.max(30, Math.round((s.x1 - s.x0) * 4)), k;
      for (k = 0; k < N; k++) { var a = s.x0 + (s.x1 - s.x0) * k / N, b = s.x0 + (s.x1 - s.x0) * (k + 1) / N; ctx.strokeStyle = s.d((a + b) / 2) >= 0 ? '#7ee2a4' : '#ff9b85'; ctx.beginPath(); ctx.moveTo(sx(a), mid - s.d(a) * q); ctx.lineTo(sx(b), mid - s.d(b) * q); ctx.stroke(); }
    });
    if (!p.fly) { ctx.beginPath(); ctx.arc(sx(p.x), mid - p.m * q, 6, 0, 7); ctx.fillStyle = '#ffc46b'; ctx.fill(); }
    halo('f′(x)', 8, top + 18, '#fff', small ? 12 : 14); halo('0', W - 8, mid - 6, '#c9d9e8', 12, 'right');
  }
  function rnd(i) { var v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }   // immer gleicher Sternenhimmel
  function star(X, Y, R, on) {
    ctx.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * 0.45 : R; ctx[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } ctx.closePath();
    ctx.fillStyle = on ? '#ffd84d' : 'rgba(255,216,77,.25)'; ctx.fill(); ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Wagen mit zwei Fahrgästen. Sind sie leicht, gehen die Arme hoch.
  function cart(X, Y, ang, s, g) {
    ctx.save(); ctx.translate(X, Y); ctx.rotate(-ang); ctx.lineCap = 'round';
    var up = Math.max(0, Math.min(1, (1 - g) / 0.8)), low = Math.max(0, Math.min(1, (g - 1.5) / 3)) * s * 0.3, lift = Math.max(0, Math.min(1, -g / 2)) * s * 0.35;
    [-0.75, 0.55].forEach(function (o, k) {
      var hx = o * s, hy = -s * 2.05 + low - lift;
      ctx.strokeStyle = k ? '#ffb454' : '#7db8ec'; ctx.lineWidth = s * 0.55; ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.75); ctx.lineTo(hx, -s * 0.8); ctx.stroke();
      ctx.strokeStyle = '#ffd9b8'; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.moveTo(hx + s * 0.15, hy + s * 0.75); ctx.lineTo(hx + s * lerp(0.65, 0.45, up), hy + s * lerp(0.95, -0.75, up)); ctx.stroke();
      ctx.fillStyle = '#ffd9b8'; ctx.beginPath(); ctx.arc(hx, hy, s * 0.42, 0, 7); ctx.fill();
      ctx.fillStyle = k ? '#7a3b12' : '#2b1d14'; ctx.beginPath(); ctx.arc(hx, hy - s * 0.05, s * 0.44, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = '#14212e'; ctx.beginPath(); ctx.arc(hx + s * 0.2, hy, s * 0.07, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + s * 0.2, hy + s * 0.2, s * (0.06 + 0.1 * up), 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-1.5 * s, -1.25 * s); ctx.lineTo(1.05 * s, -1.25 * s); ctx.quadraticCurveTo(1.9 * s, -1.1 * s, 1.75 * s, -0.4 * s); ctx.lineTo(-1.5 * s, -0.4 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc46b'; ctx.fillRect(-1.5 * s, -0.85 * s, 3.2 * s, 0.17 * s);
    [-0.95, 1].forEach(function (o) { ctx.fillStyle = '#0c151e'; ctx.beginPath(); ctx.arc(o * s, -0.33 * s, 0.36 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#c9d9e8'; ctx.beginPath(); ctx.arc(o * s, -0.33 * s, 0.14 * s, 0, 7); ctx.fill(); });
    ctx.restore();
  }

  var out = { m: $('fa-m'), h: $('fa-h'), v: $('fa-v'), g: $('fa-g'), t: $('fa-gt') };
  function hud(p) {
    var g = p.g;
    set(out.m, p.fly ? '–' : num(p.m, 2)); out.m.style.color = p.fly ? '#fff' : p.m > 0.02 ? '#7ee2a4' : p.m < -0.02 ? '#ff9b85' : '#fff';
    set(out.h, num(p.y, 1) + ' m'); set(out.v, num(p.v * 3.6, 0) + ' km/h'); set(out.g, num(g, 1) + ' g');
    set(out.t, g < -0.05 ? T.f0 : g < 0.35 ? T.f1 : g < 1.8 ? T.f2 : g < 4 ? T.f3 : T.f4);
  }
  function set(el, s) { if (el.textContent !== s) el.textContent = s; }

  // ---------- Ablauf ----------
  function start() {
    if (run) { rebuild(); return; }
    if (r) { r = null; } loose(); act = null;
    r = ride(track); run = true; acc = 0; got = {}; bits = []; extSeen = 0; tell('', 0); say(''); bNext.hidden = true; cx = 0;
    bGo.lastChild.nodeValue = T.stop; bGo.classList.add('stop'); sound.on(); wake();
  }
  function advance(dt) {
    acc += Math.min(dt, 0.05) * (opt.slow ? 0.25 : 0.7);
    while (acc >= 1 / 480 && !r.end) {
      acc -= 1 / 480; var ox = r.x; step(track, r, 1 / 480);
      track.ext.forEach(function (e, k) { if (!r.back && r.mode === 'track' && ox < e.x && r.x >= e.x) tell(e.max ? T.max : T.min, 1.4); });
      if (level >= 0) (LEVELS[level].stars || []).forEach(function (s, n) { if (!got[n] && Math.hypot(r.x - s[0], r.y - s[1]) < 0.4) { got[n] = 1; burst(s[0], s[1], 14, ['#ffd84d', '#fff'], 5); sound.ping(); } });
      while (r.ev.length) { var ev = r.ev.shift(); if (ev === 'joint') { sound.clack(0.25); continue; } if (ev === 'bump' && !calm) shake = 0.8; tell(T[ev], 1.2); sound.clack(ev === 'bump' ? 1 : 0.4); }
    }
    if (r.end) finish();
  }
  function finish() {
    run = false; sound.off();
    bGo.lastChild.nodeValue = T.again; bGo.classList.remove('stop');
    var e = r.end, lv = level >= 0 ? LEVELS[level] : null, ok = e.kind === 'done', n = Object.keys(got).length;
    if (ok) {
      var s = fill(T.done, { v: num(r.vmax * 3.6, 0), g: num(r.gmax, 1), t: num(r.air, 1) });
      if (r.bumps) s += r.bumps > 1 ? fill(T.bumps, { n: r.bumps }) : T.bumps1;
      if (lv && lv.stars) s += fill(T.stars, { a: n, b: lv.stars.length });
      if (r.gmax > 6) s += T.heavy;
      var win = !lv || (!(lv.clean && r.bumps) && !(lv.stars && n < lv.stars.length));
      say(s, win ? 'good' : 'warn');
      if (win) { burst(r.x, r.y + 3, 60, COLORS, 11); if (lv) { solved[level] = 1; ticks(); bNext.hidden = level === LEVELS.length - 1; } }
      tell('', 0);
    } else if (e.kind === 'stuck') { say(fill(T.stuck, e.o), 'warn'); tell('', 0); }
    else {
      say(fill(T['crash' + { edge: 'Edge', kink: 'Kink', land: 'Land', ground: 'Ground' }[e.kind]], e.o) + T.ok, 'bad'); tell('', 0);
      burst(r.x, r.y + 0.5, 40, ['#ffb454', '#ff6b4a', '#ffe066', '#c9d9e8'], 9); if (!calm) shake = 1.4; sound.clack(1.6);
    }
  }
  function ticks() { document.querySelectorAll('[data-level]').forEach(function (b) { var k = +b.getAttribute('data-level'); if (solved[k] && !b.querySelector('span')) { var s = document.createElement('span'); s.textContent = ' ✓'; s.setAttribute('aria-label', T.solved); b.appendChild(s); } }); }
  function burst(x, y, n, cols, v) { if (calm) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.3, q = v * (0.3 + Math.random()); bits.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q + v * 0.5, life: 0.8 + Math.random() * 0.9, c: cols[i % cols.length] }); } }

  function wake() { if (!raf && W) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0; var dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016; last = t;
    if (run) advance(dt);
    bits = bits.filter(function (b) { b.life -= dt; b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.life > 0; });
    shake = Math.max(0, shake - dt * 2.5);
    if (hintT > 0) { hintT -= dt; if (hintT <= 0) hint.hidden = true; }
    smoothView(dt); draw(); if (run) sound.speed(Math.abs(r.mode === 'fly' ? 0 : r.v), r.felt);
    if (seen && (moving || run || bits.length || shake || hintT > 0 || cam !== (opt.follow ? 1 : 0))) raf = requestAnimationFrame(frame);
  }

  // ---------- Ton (erst nach Klick) ----------
  var sound = (function () {
    var ac, noise, filt, vol;
    function make() {
      if (ac) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ac = new A(); var b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noise = ac.createBufferSource(); noise.buffer = b; noise.loop = true; filt = ac.createBiquadFilter(); filt.type = 'bandpass'; filt.Q.value = 0.8; vol = ac.createGain(); vol.gain.value = 0;
      noise.connect(filt); filt.connect(vol); vol.connect(ac.destination); noise.start();
    }
    function tone(f, f2, len, g, type) { if (!ac || !opt.sound) return; var o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(v); v.connect(ac.destination); o.start(); o.stop(t + len); }
    return {
      on: function () { if (opt.sound) { make(); if (ac && ac.state === 'suspended') ac.resume(); } },
      off: function () { if (vol) vol.gain.setTargetAtTime(0, ac.currentTime, 0.1); },
      speed: function (v) { if (!vol) return; var t = ac.currentTime; vol.gain.setTargetAtTime(opt.sound ? Math.min(0.22, v * 0.011) : 0, t, 0.05); filt.frequency.setTargetAtTime(120 + v * 45, t, 0.05); },
      clack: function (g) { tone(170, 55, 0.16, Math.min(0.5, 0.3 * g), 'square'); },
      ping: function () { tone(880, 1320, 0.35, 0.18, 'sine'); }
    };
  })();

  // ---------- Bahn als Link ----------
  var KEYS = { g: ['k', 'h'], p: ['a', 'p', 'q'], s: ['a', 'b', 'c', 'd'], v: ['e', 's', 'm'], l: [] };
  var LIM = { gk: [-3, 3], gh: [-15, 45], pa: [-0.2, 0.2], pp: [-60, 90], pq: [-15, 45], sa: [0.5, 8], sb: [0.1, 0.8], sc: [0, 63], sd: [-15, 45], ve: [0, 45], vs: [0, 45], vm: [-2, 2] };
  function encode() { return pieces.map(function (p) { return p.t + [p.w, p.dock ? 1 : 0].concat(KEYS[p.t].map(function (k) { return Math.round(p[k] * 1000) / 10; })).join('*'); }).join('_'); }
  function decode(s) {
    var ps = s.split('_'), res = [];
    if (!ps[0] || ps.length > MAXP) return null;
    for (var i = 0; i < ps.length; i++) {
      var t = ps[i].charAt(0), n = ps[i].slice(1).split(ps[i].indexOf('*') < 0 ? '.' : '*').map(Number);
      if (t === 'v' && n.length === 3) n.push(800, 0);      // Links von früher
      if (!KEYS[t] || n.length !== KEYS[t].length + 2 || n.some(function (v) { return !isFinite(v); })) return null;
      if ((t === 'v' && !i) || (t === 'l' && (!i || i === ps.length - 1))) return null;
      var p = { t: t, w: Math.round(Math.max(WMIN, Math.min(WMAX, n[0]))), dock: !!n[1] };
      KEYS[t].forEach(function (k, j) { var l = LIM[t + k]; p[k] = Math.max(l[0], Math.min(l[1], n[j + 2] / 100)); });
      res.push(p);
    }
    return res;
  }

  // ---------- Bedienung ----------
  bGo.addEventListener('click', start);
  bNext.addEventListener('click', function () { load(LEVELS[level + 1].make(), level + 1); });
  document.querySelectorAll('[data-track]').forEach(function (b) { b.addEventListener('click', function () { var n = b.getAttribute('data-track'); load(PRESETS[n](), -1, n); }); });
  document.querySelectorAll('[data-level]').forEach(function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-level'); load(LEVELS[n].make(), n); }); });
  document.querySelectorAll('[data-opt]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-opt'); opt[k] = !opt[k]; b.setAttribute('aria-pressed', opt[k]); if (k === 'sound') { if (opt.sound) sound.on(); else sound.off(); } wake(); });
  });
  $('fa-add').addEventListener('click', function () {
    if (pieces.length >= MAXP) return;
    var s = track.segs[sel], m = s.solid ? s.d(s.x1) : 0, y = s.solid ? s.f(s.x1) : 8, next = pieces[sel + 1];
    var n = fresh(m < -0.05 || y > 3 ? 'p' : 'g', 12, y, m);
    pieces.splice(sel + 1, 0, n); sel++;
    if (next && 'gps'.indexOf(next.t) >= 0 && s.t !== 'l') next.dock = true;
    after();
  });
  $('fa-del').addEventListener('click', function () {
    if (pieces.length < 2) return;
    pieces.splice(sel, 1); sel = Math.max(0, sel - 1);
    if (pieces[0].t === 'v' || pieces[0].t === 'l') pieces[0] = L(12, -0.6, 14, false);
    if (pieces[pieces.length - 1].t === 'l') pieces[pieces.length - 1] = V(12, 2);
    after();
  });
  function after() { act = null; mark(); rebuild(); drawList(); drawEditor(); }
  $('fa-share').addEventListener('click', function () {
    var url = location.href.split('#')[0] + '#bahn=' + encode();
    function show() { say(T.copy + ' ' + url); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say(T.copied); }, show); else show();
  });

  // Wagen ziehen oder Stück antippen
  var grab = null;
  function toX(e) { return (e.clientX - canvas.getBoundingClientRect().left - view.x) / view.s; }
  function scrub(x) { if (r) rebuild(true); cx = Math.max(0, Math.min(track.end, x)); var p = place(); cx = p.x; tell(fill(T.here, { m: num(p.m, 2), x: num(p.x, 1) }), 2.5); wake(); }
  function hit(e) {
    if (run) return null; var b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = null, d = 26;
    handles().forEach(function (q, i) { var n = Math.hypot(sx(q.x) - x, sy(q.y) - y); if (n < d) { d = n; best = i; } });
    return best;
  }
  var pull = null, px = 0, py = 0;
  // Am Handy: Auf einem Punkt wird gezogen, sonst scrollt die Seite wie gewohnt
  canvas.addEventListener('touchstart', function (e) { if (e.touches.length === 1 && hit(e.touches[0]) !== null) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', function (e) {
    if (run || e.button) return;
    var h = hit(e); if (h === null) return;
    if (r) { r = null; cx = 0; }
    var b = canvas.getBoundingClientRect(), q = handles()[h]; pull = h; px = sx(q.x) - (e.clientX - b.left); py = sy(q.y) - (e.clientY - b.top); grip(handles()[h].key === 'S' ? null : handles()[h].key); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
  });
  canvas.addEventListener('pointermove', function (e) {
    if (run) return;
    if (pull === null) { if (!grab) canvas.classList.toggle('grip', hit(e) !== null); return; }
    var b = canvas.getBoundingClientRect(), q = handles()[pull]; if (!q) return;
    q.to((e.clientX - b.left + px - view.x) / view.s, (view.y - (e.clientY - b.top + py)) / view.s); edited();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { if (pull !== null) { pull = null; loose(); } }); });
  canvas.addEventListener('pointerdown', function (e) { if (run || e.button || pull !== null) return; grab = { x: e.clientX, y: e.clientY, off: place().x - toX(e), moved: false }; if (Math.abs(grab.off) * view.s > 40) grab.off = 0; });
  canvas.addEventListener('pointermove', function (e) { if (!grab || run) return; if (!grab.moved && Math.abs(e.clientX - grab.x) < 6) return; if (!grab.moved) { grab.moved = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} } if (opt.follow) { scrub(place().x + (e.clientX - grab.x) / view.s); grab.x = e.clientX; } else scrub(toX(e) + grab.off); });
  canvas.addEventListener('pointerup', function (e) { if (grab && !grab.moved && !run) { var x = toX(e); if (x >= 0 && x <= track.end) select(segAt(track, x).i); } grab = null; });
  canvas.addEventListener('pointercancel', function () { grab = null; });
  canvas.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); }
    else if (!run && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); scrub(place().x + (e.key === 'ArrowRight' ? 0.5 : -0.5)); }
  });
  if (window.IntersectionObserver) new IntersectionObserver(function (a) { seen = a[a.length - 1].isIntersecting; if (seen) wake(); else sound.off(); }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (document.hidden) sound.off(); else wake(); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);

  window.ACHTERBAHN = { compile: compile, simulate: simulate, PRESETS: PRESETS, LEVELS: LEVELS };   // zum Testen

  var mHash = /^#bahn=([\w.*\-]+)$/.exec(location.hash), own = mHash && decode(mHash[1]);
  if (own) load(own, -1); else load(PRESETS.klassiker(), -1, 'klassiker');
  size();
})();
