// Sternenjagd: Mit f(x) = k·x + d zielen und alle Sterne treffen (DE und EN).
// Das Raumschiff schwebt bei (0 | d) auf der y-Achse, der Laser schießt mit Steigung k in beide Richtungen.
// Bewusst keine Vorschau der Geraden: erst überlegen, dann schießen.
// Neue Stufe: Eintrag in LEVELS (gen liefert { stars, lines, holes }), Texte in beiden Sprachen.
// Rekord pro Stufe im Local Storage (nur im Browser, wird nirgends hingeschickt).
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var MINUS = '−', HS_KEY = 'sternenjagd-rekord', SKIES = 5, EXTRA = 2;
  var HOLE_R = 0.42; // so nah (in Einheiten) am Mittelpunkt schluckt ein Schwarzes Loch den Laser

  // ---------- Rechnen ----------
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function rat(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); return { p: p / g, q: q / g }; }
  // Gerade L = { p, q, d } mit k = p/q
  function at(L, x) { return L.p * x / L.q + L.d; }
  function onLine(L, s) { return Math.abs(L.p * s.x + (L.d - s.y) * L.q) < 1e-9; }
  function through(a, b) { var k = rat(b.y - a.y, b.x - a.x); return { p: k.p, q: k.q, d: a.y - k.p * a.x / k.q }; }
  function dist(L, s) { return Math.abs(L.p * s.x + (L.d - s.y) * L.q) / Math.hypot(L.p, L.q); }

  // Wie weit kommt der Laser vom Schiff (x = 0) nach links und rechts?
  function reach(L, holes, R) {
    var lo = -R, hi = R, m = L.p / L.q;
    (holes || []).forEach(function (h) {
      if (dist(L, h) >= HOLE_R) return;
      var x = (h.x + m * (h.y - L.d)) / (1 + m * m); // Lotfußpunkt
      if (x > 0) hi = Math.min(hi, x); else lo = Math.max(lo, x);
    });
    return { lo: lo, hi: hi, blocked: lo > -R || hi < R };
  }
  function hits(L, stars, holes, R) {
    var r = reach(L, holes, R), out = [];
    stars.forEach(function (s, i) { if (onLine(L, s) && s.x >= r.lo && s.x <= r.hi) out.push(i); });
    return out;
  }

  // ---------- Himmel erzeugen ----------
  function points(L, X, Y, zero) {
    var a = [];
    for (var x = -X; x <= X; x++) {
      if ((x === 0 && !zero) || (L.p * x) % L.q) continue;
      var y = at(L, x);
      if (Math.abs(y) <= Y) a.push({ x: x, y: y });
    }
    return a;
  }
  function some(a, n) {
    a = a.slice();
    var o = [];
    while (o.length < n && a.length) o.push(a.splice(ri(0, a.length - 1), 1)[0]);
    return o;
  }
  function slope(ps, qs) { var k; do { k = rat(pick(ps) * pick([1, -1]), pick(qs)); } while (qs[0] > 1 && k.q === 1); return k; }
  function apart(st, min) {
    return st.every(function (a, i) { return st.every(function (b, j) { return i >= j || Math.hypot(a.x - b.x, a.y - b.y) >= min; }); });
  }
  function until(f) { for (var i = 0; i < 20000; i++) { var r = f(); if (r) return r; } throw new Error('Kein Himmel gefunden'); }
  function byX(a, b) { return a.x - b.x || a.y - b.y; }

  // Sterne auf einer Geraden, optional einer davon auf der y-Achse
  function single(ps, qs, n, o) {
    return until(function () {
      var k = slope(ps, qs), L = { p: k.p, q: k.q, d: ri(-o.D, o.D) };
      var st = some(points(L, o.X, o.Y), n - (o.axis ? 1 : 0));
      if (o.axis) st.push({ x: 0, y: L.d });
      if (st.length < n || !apart(st, 2)) return null;
      if (o.side && st[0].x * st[1].x < 0) return null;
      return { stars: st.sort(byX), lines: [L], holes: [] };
    });
  }
  // Zwei Geraden mit n1 und n2 Sternen
  function twoLines(n1, n2) {
    return until(function () {
      var L = [n1, n2].map(function () { var k = slope([1, 1, 2, 3], [1, 1, 2]); return { p: k.p, q: k.q, d: ri(-4, 4) }; });
      if (L[0].p * L[1].q === L[1].p * L[0].q) return null;
      var a = some(points(L[0], 7, 5), n1), b = some(points(L[1], 7, 5), n2);
      if (a.length < n1 || b.length < n2) return null;
      if (a.some(function (s) { return onLine(L[1], s); }) || b.some(function (s) { return onLine(L[0], s); })) return null;
      var st = a.concat(b).sort(byX);
      if (!apart(st, 1.9)) return null;
      return { stars: st, lines: L, holes: [] };
    });
  }
  function collinear(st, L) { return st.filter(function (s) { return onLine(L, s); }).length; }
  function threeTwo() {
    return until(function () {
      var g = twoLines(3, 2), n = 0;
      // Genau eine Dreierreihe, sonst gäbe es mehrere Lösungen
      for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) {
        if (g.stars[i].x !== g.stars[j].x && collinear(g.stars, through(g.stars[i], g.stars[j])) > 2) n++;
      }
      for (var x = -7; x <= 7; x++) if (g.stars.filter(function (s) { return s.x === x; }).length > 2) return null;
      return n === 3 ? g : null;
    });
  }
  // Alle Aufteilungen von 4 Sternen in 2 Paare, die mit zwei freien Schüssen klappen
  function pairings(g) {
    var s = g.stars;
    return [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].filter(function (o) {
      return [[o[0], o[1]], [o[2], o[3]]].every(function (pr) {
        var a = s[pr[0]], b = s[pr[1]];
        return a.x !== b.x && hits(through(a, b), [a, b], g.holes, 8).length === 2;
      });
    }).length;
  }
  function withHoles() {
    return until(function () {
      var g = twoLines(2, 2), i, j;
      for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) {
        if (g.stars[i].x !== g.stars[j].x && collinear(g.stars, through(g.stars[i], g.stars[j])) > 2) return null;
      }
      if (pairings(g) < 2) return null; // ohne Löcher gäbe es mehrere Wege
      for (var t = 0; t < 30; t++) {
        g.holes = [];
        while (g.holes.length < 2) { var h = { x: ri(-6, 6), y: ri(-5, 5) }; if (Math.abs(h.x) > 1) g.holes.push(h); }
        if (!apart(g.holes, 2)) continue;
        if (!apart(g.stars.concat(g.holes), 1.4)) continue;
        if (g.holes.some(function (h) { return g.lines.some(function (L) { return dist(L, h) < 0.7; }); })) continue;
        if (pairings(g) === 1) return g;
      }
      return null;
    });
  }

  var N = { X: 7, Y: 5, D: 4 };
  function opt(o) { var r = {}, k; for (k in N) r[k] = N[k]; for (k in o) r[k] = o[k]; return r; }
  var LEVELS = [
    { name: EN ? 'Set the height' : 'Höhe einstellen', sample: 'f(x) = 2x + ?', lockK: true,
      task: EN ? 'The slope k is fixed. At which height d does the ship have to hover?' : 'Die Steigung k ist fix. Auf welcher Höhe d muss das Schiff schweben?',
      gen: function (i) { return single(i < 2 ? [1] : [1, 2, 3], [1], 2, opt({ side: i > 2 })); } },
    { name: EN ? 'Take aim' : 'Richtung zielen', sample: 'f(x) = ?x + 1', lockD: true,
      task: EN ? 'The height d is fixed. Which slope k hits the star?' : 'Die Höhe d ist fix. Welche Steigung k trifft den Stern?',
      gen: function (i) { return single(i < 2 ? [1, 2] : [1, 2, 3, 4], [1], 1, opt({})); } },
    { name: EN ? 'k and d' : 'k und d', sample: 'f(x) = ?x + ?',
      task: EN ? 'One star is on the y-axis. Set k and d.' : 'Ein Stern liegt auf der y-Achse. Stell k und d ein.',
      gen: function () { return single([1, 2, 3, 4], [1], 2, opt({ axis: true })); } },
    { name: EN ? 'Fractions' : 'Brüche', sample: 'k = 3/4', frac: true,
      task: EN ? 'Now k is a fraction: Δy on top, Δx below.' : 'Jetzt ist k ein Bruch: oben Δy, unten Δx.',
      gen: function (i) { return single([1, 2, 3, 4, 5], i < 2 ? [2, 3] : [3, 4, 5], 2, opt({ axis: true })); } },
    { name: EN ? 'No star on the axis' : 'Kein Stern auf der Achse', sample: 'd = y ' + MINUS + ' k·x', frac: true,
      task: EN ? 'No star is on the y-axis. Find k first, then calculate d.' : 'Kein Stern liegt auf der y-Achse. Such zuerst k, dann rechne d aus.',
      gen: function (i) { return single([1, 2, 3], i < 2 ? [1] : [2, 3], 2, opt({ side: i > 1 })); } },
    { name: EN ? 'Two shots, five stars' : 'Zwei Schüsse, fünf Sterne', sample: '3 + 2', frac: true, multi: true,
      task: EN ? 'Two shots are enough for all five stars. Which three are on one line?' : 'Zwei Schüsse reichen für alle fünf Sterne. Welche drei liegen auf einer Geraden?',
      gen: threeTwo },
    { name: EN ? 'Black holes' : 'Schwarze Löcher', sample: EN ? '4 stars, 2 holes' : '4 Sterne, 2 Löcher', frac: true, multi: true,
      task: EN ? 'Two shots, four stars. Black holes swallow your laser, so only one plan works.' : 'Zwei Schüsse, vier Sterne. Schwarze Löcher schlucken den Laser, darum klappt nur ein Plan.',
      gen: withHoles },
    { name: EN ? 'Flying blind' : 'Blindflug', sample: 'A = (12 | ' + MINUS + '7)', frac: true, blind: true,
      task: EN ? 'Fog! You only know the coordinates, so you have to calculate.' : 'Nebel! Du kennst nur die Koordinaten. Jetzt hilft nur Rechnen.',
      gen: function (i) { return single([1, 2, 3, 4, 5], i < 2 ? [1] : [2, 3, 4], 2, { X: 20, Y: 15, D: 15, side: i > 2 }); } }
  ];
  function make(level, i) {
    var g = LEVELS[level].gen(i), names = 'ABCDE';
    g.stars.forEach(function (s, n) { s.name = names[n]; });
    return g;
  }
  window.STERNENJAGD = { levels: LEVELS, make: make, hits: hits, through: through, pairings: pairings, onLine: onLine };

  var game = document.getElementById('jagd');
  if (!game) return;

  // ---------- Texte ----------
  var T = EN ? {
    best: 'High score', noBest: 'no high score yet', of: 'of', fixed: 'fixed',
    fog: 'Fog', hitAll: 'All stars hit!', lost: 'Out of shots. This is how it works:', plus: 'points', plus1: 'point', next: 'Next sky', finish: 'See result',
    some: function (n) { return n === 1 ? '1 star hit.' : n + ' stars hit.'; },
    swallowed: 'A black hole swallowed your laser.',
    miss: function (s, y, diff, up) { return 'Star ' + s.name + ': at x = ' + num(s.x) + ' your laser is at height ' + y + ', but the star is at height ' + num(s.y) + '. That is ' + diff + (up ? ' too high.' : ' too low.'); },
    left: function (n) { return n === 1 ? '1 shot left.' : n + ' shots left.'; },
    way: 'Show the working', line: 'Line', from: function (a, b) { return 'From ' + a + ' to ' + b; }, ship: 'the ship',
    tipK: function (a, b, dx, dy) { return 'From ' + a + ' to ' + b + ' you go ' + dx + ' to the right and ' + Math.abs(dy) + (dy < 0 ? ' down' : ' up') + '. k = Δy / Δx.'; },
    tipD: function (a, dx, dy) { return 'Start at star ' + a + ' and follow the slope to the y-axis: ' + Math.abs(dx) + (dx > 0 ? ' to the right' : ' to the left') + ' and ' + Math.abs(dy) + (dy < 0 ? ' down' : ' up') + '.'; },
    tipDk: ' Then d = y − k·x, with the coordinates of one star.',
    tipSet: function (n) { return 'These stars are on one line: ' + n + '.'; },
    newBest: 'New high score!', bestWas: 'Your high score:', sky: 'Star map', alt: 'Star map with coordinate system. ', star: 'Star', hole: 'Black hole at', hit: 'hit',
    great: ['Keep practising, you will get there.', 'Good hunting!', 'Excellent!', 'Perfect! Every shot was right.']
  } : {
    best: 'Rekord', noBest: 'noch kein Rekord', of: 'von', fixed: 'fix',
    fog: 'Nebel', hitAll: 'Alle Sterne getroffen!', lost: 'Keine Schüsse mehr. So geht es:', plus: 'Punkte', plus1: 'Punkt', next: 'Nächster Himmel', finish: 'Ergebnis ansehen',
    some: function (n) { return n === 1 ? '1 Stern getroffen.' : n + ' Sterne getroffen.'; },
    swallowed: 'Ein Schwarzes Loch hat deinen Laser geschluckt.',
    miss: function (s, y, diff, up) { return 'Stern ' + s.name + ': Bei x = ' + num(s.x) + ' ist dein Laser auf Höhe ' + y + ', der Stern aber auf Höhe ' + num(s.y) + '. Das ist um ' + diff + (up ? ' zu hoch.' : ' zu tief.'); },
    left: function (n) { return n === 1 ? 'Noch 1 Schuss.' : 'Noch ' + n + ' Schüsse.'; },
    way: 'Rechenweg ansehen', line: 'Gerade', from: function (a, b) { return 'Von ' + a + ' nach ' + b; }, ship: 'dem Schiff',
    tipK: function (a, b, dx, dy) { return 'Von ' + a + ' ' + (b === T.ship ? 'zum Schiff' : 'zu ' + b) + ' gehst du ' + dx + ' nach rechts und ' + Math.abs(dy) + (dy < 0 ? ' hinunter' : ' hinauf') + '. k = Δy / Δx.'; },
    tipD: function (a, dx, dy) { return 'Starte bei Stern ' + a + ' und geh mit der Steigung bis zur y-Achse: ' + Math.abs(dx) + (dx > 0 ? ' nach rechts' : ' nach links') + ' und ' + Math.abs(dy) + (dy < 0 ? ' hinunter' : ' hinauf') + '.'; },
    tipDk: ' Danach d = y − k·x, mit den Koordinaten von einem Stern.',
    tipSet: function (n) { return 'Diese Sterne liegen auf einer Geraden: ' + n + '.'; },
    newBest: 'Neuer Rekord!', bestWas: 'Dein Rekord:', sky: 'Sternenkarte', alt: 'Sternenkarte mit Koordinatensystem. ', star: 'Stern', hole: 'Schwarzes Loch bei', hit: 'getroffen',
    great: ['Dranbleiben, das wird.', 'Gute Jagd!', 'Ausgezeichnet!', 'Perfekt! Jeder Schuss hat gepasst.']
  };
  function num(n) { return n < 0 ? MINUS + Math.abs(n) : String(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function fr(p, q) { // Zahl oder gekürzter Bruch als HTML
    var r = rat(p, q);
    if (r.q === 1) return num(r.p);
    return (r.p < 0 ? MINUS : '') + '<span class="fr"><span>' + Math.abs(r.p) + '</span><span>' + r.q + '</span></span>';
  }
  function term(L, noK, noD) { // f(x) = k·x + d
    var r = rat(L.p, L.q), k;
    if (noK) k = '<i class="jk">?</i>·x';
    else if (!r.p) k = '';
    else k = '<i class="jk">' + (r.q === 1 && Math.abs(r.p) === 1 ? (r.p < 0 ? MINUS : '') : fr(r.p, r.q)) + '</i>' + (r.q === 1 && Math.abs(r.p) === 1 ? '' : '·') + 'x';
    var d = noD ? ' + <i class="jd">?</i>' : !k ? '<i class="jd">' + num(L.d) + '</i>' : !L.d ? '' : (L.d < 0 ? ' ' + MINUS + ' ' : ' + ') + '<i class="jd">' + Math.abs(L.d) + '</i>';
    return 'f(x) = ' + k + d;
  }

  // ---------- Elemente ----------
  function $(s) { return game.querySelector(s); }
  var el = {
    start: $('.sj-start'), play: $('.sj-play'), end: $('.sj-end'), levels: $('.sp-levels'), svg: $('.sj-sky'),
    task: $('.sj-task'), msg: $('.sj-msg'), f: $('.sj-f'), ctrl: $('.sj-ctrl'), fire: $('.sj-fire'), tip: $('.sj-tip'),
    after: $('.sj-after'), way: $('.sj-way'), next: $('.sj-next'), k: $('.sj-k'), d: $('.sj-d'), den: $('.sj-den')
  };
  var inp = { p: $('[data-v="p"] input'), q: $('[data-v="q"] input'), d: $('[data-v="d"] input') };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = { level: 0, run: 0 };

  function loadHS() { try { return JSON.parse(localStorage.getItem(HS_KEY)) || {}; } catch (e) { return {}; } }
  function saveHS(h) { try { localStorage.setItem(HS_KEY, JSON.stringify(h)); } catch (e) {} }

  // ---------- Himmel zeichnen ----------
  var NS = 'http://www.w3.org/2000/svg';
  var view = { u: 40, R: 8, H: 6, step: 1 };
  function X(x) { return 340 + x * view.u; }
  function Y(y) { return 260 - y * view.u; }
  function add(parent, tag, at, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  function starPath(cx, cy, r) {
    var p = '';
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      p += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1);
    }
    return p + 'Z';
  }
  // Teil der Geraden zwischen x = a und x = b, auf den Kartenrand begrenzt
  function clip(L, a, b) {
    var m = L.p / L.q, top = 6.5 * 40 / view.u;
    if (m) {
      var u = (-top - L.d) / m, v = (top - L.d) / m;
      a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v));
    }
    return [a, b];
  }
  function seg(parent, L, a, b, cls) {
    var c = clip(L, a, b);
    if (c[1] < c[0]) return null;
    return add(parent, 'line', { x1: X(c[0]), y1: Y(at(L, c[0])), x2: X(c[1]), y2: Y(at(L, c[1])), 'class': cls });
  }
  function draw(o) {
    o = o || {};
    var lv = LEVELS[S.level], svg = el.svg, g = S.sky;
    var fog = lv.blind && !S.over;
    view = lv.blind ? { u: 16, R: 20, H: 15, step: 5 } : { u: 40, R: 8, H: 6, step: 1 };
    var edge = 340 / view.u;
    svg.textContent = '';
    for (var i = 0; i < 60; i++) add(svg, 'circle', { cx: (Math.abs(Math.sin(i * 12.9 + 1) * 43758.5) % 1 * 680).toFixed(0), cy: (Math.abs(Math.sin(i * 78.2 + 2) * 24634.6) % 1 * 520).toFixed(0), r: i % 3 ? 0.9 : 1.5, 'class': 'dust' });
    if (fog) {
      for (i = 0; i < 9; i++) add(svg, 'ellipse', { cx: 60 + (i * 83) % 600, cy: 60 + (i * 131) % 420, rx: 170, ry: 80, 'class': 'fog' });
      g.stars.forEach(function (s, n) {
        add(svg, 'path', { d: starPath(170, 205 + n * 100, 24), 'class': 'star' });
        add(svg, 'text', { x: 215, y: 219 + n * 100, 'class': 'coord' }, s.name + ' = (' + num(s.x) + ' | ' + num(s.y) + ')');
      });
      describe(true);
      return;
    }
    for (var n = -view.R; n <= view.R; n += view.step) {
      add(svg, 'line', { x1: X(n), x2: X(n), y1: 0, y2: 520, 'class': n ? 'grid' : 'axis' });
      if (n && (view.step > 1 || n % 2 === 0)) add(svg, 'text', { x: X(n), y: Y(0) + 24, 'class': 'num', 'text-anchor': 'middle' }, num(n));
    }
    for (n = -view.H; n <= view.H; n += view.step) {
      add(svg, 'line', { x1: 0, x2: 680, y1: Y(n), y2: Y(n), 'class': n ? 'grid' : 'axis' });
      if (n && (view.step > 1 || n % 2 === 0)) add(svg, 'text', { x: X(0) - 24, y: Y(n) + 7, 'class': 'num', 'text-anchor': 'end' }, num(n));
    }
    add(svg, 'text', { x: 662, y: Y(0) - 10, 'class': 'num', 'text-anchor': 'middle' }, 'x');
    add(svg, 'text', { x: X(0) + 14, y: 20, 'class': 'num' }, 'y');
    g.holes.forEach(function (h) {
      add(svg, 'circle', { cx: X(h.x), cy: Y(h.y), r: HOLE_R * view.u + 7, 'class': 'halo' });
      add(svg, 'circle', { cx: X(h.x), cy: Y(h.y), r: HOLE_R * view.u, 'class': 'hole' });
    });
    S.shots.forEach(function (s, i) {
      if (o.skipLast && i === S.shots.length - 1) return;
      seg(svg, s.L, Math.max(s.r.lo, -edge), Math.min(s.r.hi, edge), 'old' + (s.good ? ' good' : ''));
    });
    if (S.over && !S.won) g.lines.forEach(function (L) { seg(svg, L, -edge, edge, 'sol'); });
    if (S.tri) {
      var a = S.tri[0], b = S.tri[1];
      add(svg, 'path', { d: 'M' + X(a.x) + ' ' + Y(a.y) + 'H' + X(b.x), 'class': 'dx' });
      add(svg, 'path', { d: 'M' + X(b.x) + ' ' + Y(a.y) + 'V' + Y(b.y), 'class': 'dy' });
    }
    S.beam = add(svg, 'g', {});
    // Raumschiff: schwebt bei (0 | d)
    var sh = add(svg, 'g', { 'class': 'ship', transform: 'translate(' + X(0) + ' ' + Y(S.d) + ')' });
    add(sh, 'path', { d: 'M-11 -5a11 12 0 0 1 22 0Z', 'class': 'dome' });
    add(sh, 'ellipse', { cx: 0, cy: 0, rx: 24, ry: 8, 'class': 'hull' });
    S.shipEl = sh;
    S.starEls = g.stars.map(function (s, i) {
      var st = add(svg, 'g', { 'class': 'st' + (S.hit[i] ? ' hit' : '') + (S.ring && S.ring.indexOf(i) >= 0 ? ' ring' : '') });
      if (S.ring && S.ring.indexOf(i) >= 0) add(st, 'circle', { cx: X(s.x), cy: Y(s.y), r: 24, 'class': 'mark' });
      add(st, 'path', { d: starPath(X(s.x), Y(s.y), 17), 'class': 'star' });
      add(st, 'text', { x: X(s.x) + 17, y: Y(s.y) - 13, 'class': 'name' }, s.name);
      return st;
    });
    describe(false);
  }
  function describe(fog) {
    var g = S.sky;
    el.svg.setAttribute('aria-label', (fog ? T.fog + '. ' : T.alt) + g.stars.map(function (s, i) {
      return T.star + ' ' + s.name + ' (' + num(s.x) + ' | ' + num(s.y) + ')' + (S.hit[i] ? ' ' + T.hit : '');
    }).concat(g.holes.map(function (h) { return T.hole + ' (' + num(h.x) + ' | ' + num(h.y) + ')'; })).join(', '));
  }

  // ---------- Eingabe ----------
  var LIM = { p: [-20, 20], q: [1, 9], d: [-15, 15] };
  function dMax() { return LEVELS[S.level].blind ? 15 : 6; }
  function setVal(v, n, keepText) {
    var lo = v === 'd' ? -dMax() : LIM[v][0], hi = v === 'd' ? dMax() : LIM[v][1];
    S[v] = Math.max(lo, Math.min(hi, n));
    if (!keepText) inp[v].value = num(S[v]);
    showF();
  }
  function showF() {
    var lv = LEVELS[S.level];
    el.f.innerHTML = '<span>' + term({ p: S.p, q: S.q, d: S.d }) + '</span>';
    el.k.classList.toggle('locked', !!lv.lockK);
    if (S.shipEl && !(lv.blind && !S.over)) S.shipEl.setAttribute('transform', 'translate(' + X(0) + ' ' + Y(S.d) + ')');
  }
  function busy() { return S.over || S.flying; }
  game.querySelectorAll('.sj-step').forEach(function (box) {
    var v = box.getAttribute('data-v'), input = inp[v], timer;
    box.querySelectorAll('button').forEach(function (b) {
      var dir = b.getAttribute('data-dir') === '+' ? 1 : -1;
      function step() { if (!busy()) setVal(v, S[v] + dir); }
      function stop() { clearTimeout(timer); timer = null; }
      b.addEventListener('click', step);
      b.addEventListener('pointerdown', function () { // gedrückt halten: weiterzählen
        stop();
        timer = setTimeout(function rep() { step(); timer = setTimeout(rep, 110); }, 450);
      });
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (n) { b.addEventListener(n, stop); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    input.addEventListener('input', function () {
      if (busy()) return;
      var n = parseInt(input.value.replace(MINUS, '-'), 10);
      if (!isNaN(n)) setVal(v, n, true);
    });
    input.addEventListener('focus', function () { input.select(); });
    input.addEventListener('blur', function () { input.value = num(S[v]); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (!busy()) setVal(v, S[v] + (e.key === 'ArrowUp' ? 1 : -1)); }
      if (e.key === 'Enter') { e.preventDefault(); fire(); }
    });
  });

  // ---------- Spielablauf ----------
  function show(name) {
    ['start', 'play', 'end'].forEach(function (n) { el[n].hidden = n !== name; });
    game.classList.toggle('playing', name === 'play');
  }
  function buildLevels() {
    var hs = loadHS();
    el.levels.textContent = '';
    LEVELS.forEach(function (lv, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-level' + (i === S.level ? ' active' : '');
      b.setAttribute('aria-pressed', i === S.level ? 'true' : 'false');
      b.innerHTML = '<strong>' + (i + 1) + ' ' + lv.name + '</strong><span class="sp-sample">' + lv.sample + '</span><span class="sp-hs">' +
        (hs[i] != null ? T.best + ': ' + hs[i] + ' ' + T.of + ' ' + SKIES * 3 : T.noBest) + '</span>';
      b.addEventListener('click', function () { S.level = i; buildLevels(); el.levels.children[i].focus(); });
      el.levels.appendChild(b);
    });
  }
  function begin() {
    S.run++;
    S.n = 0; S.points = 0; S.log = [];
    show('play');
    newSky();
    game.scrollIntoView({ block: 'start' });
  }
  function newSky() {
    var lv = LEVELS[S.level];
    S.sky = make(S.level, S.n);
    S.hit = S.sky.stars.map(function () { return false; });
    S.shots = []; S.over = S.won = S.flying = S.tipped = false; S.tri = S.ring = S.shipEl = null;
    S.max = S.sky.lines.length + EXTRA;
    var L = S.sky.lines[0];
    S.p = lv.lockK ? L.p : 0; S.q = 1; S.d = lv.lockD ? L.d : 0;
    ['p', 'q', 'd'].forEach(function (v) { inp[v].value = num(S[v]); });
    el.k.classList.toggle('locked', !!lv.lockK);
    el.d.classList.toggle('locked', !!lv.lockD);
    el.den.hidden = !lv.frac;
    el.k.classList.toggle('frac', !!lv.frac);
    [['p', lv.lockK], ['q', lv.lockK], ['d', lv.lockD]].forEach(function (a) {
      inp[a[0]].disabled = !!a[1];
      inp[a[0]].parentNode.querySelectorAll('button').forEach(function (b) { b.hidden = !!a[1]; });
    });
    el.task.textContent = lv.task;
    el.ctrl.hidden = false; el.after.hidden = true; el.tip.disabled = el.fire.disabled = false;
    message('');
    draw(); showF(); hud();
  }
  function message(html, cls) { el.msg.innerHTML = html; el.msg.className = 'sj-msg' + (cls ? ' ' + cls : ''); }
  function hud() {
    $('.sp-level-name').textContent = (S.level + 1) + ' ' + LEVELS[S.level].name;
    $('.sj-n').textContent = (S.n + 1) + '/' + SKIES;
    $('.sj-points').textContent = S.points;
    var left = S.max - S.shots.length, h = '';
    for (var i = 0; i < S.max; i++) h += '<i' + (i < left ? '' : ' class="off"') + '></i>';
    $('.sj-shots').innerHTML = h;
    $('.sj-shots').setAttribute('aria-label', T.left(left));
  }

  function fire() {
    if (busy()) return;
    var L = { p: S.p, q: S.q, d: S.d }, R = LEVELS[S.level].blind ? 21.25 : 8.5;
    var r = reach(L, S.sky.holes, R), got = hits(L, S.sky.stars, S.sky.holes, R);
    var fresh = got.filter(function (i) { return !S.hit[i]; });
    var shot = { L: L, r: r, good: fresh.length > 0 };
    S.shots.push(shot);
    S.flying = true;
    el.fire.disabled = el.tip.disabled = true;
    message('');
    hud();
    var run = S.run, fog = LEVELS[S.level].blind;
    function done() {
      if (run !== S.run) return;
      fresh.forEach(function (i) { S.hit[i] = true; });
      S.flying = false;
      judge(shot, fresh);
    }
    if (still || fog) { done(); return; }
    draw({ skipLast: true });
    var t0 = null, c = clip(L, r.lo, r.hi), far = Math.max(-c[0], c[1], 0.01);
    var glow = add(S.beam, 'line', { 'class': 'beam glow' }), core = add(S.beam, 'line', { 'class': 'beam' });
    requestAnimationFrame(function tick(t) {
      if (run !== S.run) return;
      if (t0 === null) t0 = t;
      var e = Math.min(1, (t - t0) / 650) * far, a = Math.max(c[0], -e), b = Math.min(c[1], e);
      [glow, core].forEach(function (n) {
        n.setAttribute('x1', X(a)); n.setAttribute('y1', Y(at(L, a))); n.setAttribute('x2', X(b)); n.setAttribute('y2', Y(at(L, b)));
      });
      fresh.forEach(function (i) { var s = S.sky.stars[i]; if (s.x >= a - 1e-9 && s.x <= b + 1e-9) S.starEls[i].classList.add('hit', 'pop'); });
      if (t - t0 < 800) requestAnimationFrame(tick); else done();
    });
  }

  function judge(shot, fresh) {
    var open = S.sky.stars.filter(function (s, i) { return !S.hit[i]; });
    if (!open.length) { finish(true); return; }
    var left = S.max - S.shots.length;
    if (!left) { finish(false); return; }
    el.fire.disabled = false;
    el.tip.disabled = S.tipped;
    var m = [];
    if (fresh.length) { m.push(T.some(fresh.length)); S.tri = S.ring = null; }
    if (shot.r.blocked) m.push(T.swallowed);
    if (!fresh.length && !shot.r.blocked) {
      var near = open.slice().sort(function (a, b) { return Math.abs(at(shot.L, a.x) - a.y) - Math.abs(at(shot.L, b.x) - b.y); })[0];
      // Bei einer Geraden durch mehrere Sterne den nennen, der noch nicht passt
      var yp = shot.L.p * near.x + shot.L.d * shot.L.q, q = shot.L.q, df = yp - near.y * q;
      if (df) m.push(T.miss(near, fr(yp, q), fr(Math.abs(df), q), df > 0));
    } else if (fresh.length && S.sky.lines.length === 1) {
      var o = open[0], y2 = shot.L.p * o.x + shot.L.d * shot.L.q, d2 = y2 - o.y * shot.L.q;
      if (d2) m.push(T.miss(o, fr(y2, shot.L.q), fr(Math.abs(d2), shot.L.q), d2 > 0));
    }
    m.push(T.left(left));
    message(m.join(' '), fresh.length ? 'part' : 'miss');
    draw(); hud();
    if (S.sky.lines.length === 1) S.hit = S.hit.map(function () { return false; }); // eine Gerade muss alle Sterne zugleich treffen
  }

  function finish(won) {
    S.over = true; S.won = won; S.tri = S.ring = null;
    var pts = won ? Math.max(1, 3 - (S.shots.length - S.sky.lines.length) - (S.tipped ? 1 : 0)) : 0;
    S.points += pts;
    message(won ? '<strong>' + T.hitAll + '</strong> +' + pts + ' ' + (pts === 1 ? T.plus1 : T.plus) : T.lost, won ? 'win' : 'miss');
    draw(); hud();
    el.ctrl.hidden = true; el.after.hidden = false;
    el.way.innerHTML = '<summary>' + T.way + '</summary>' + S.sky.lines.map(working).join('');
    el.way.open = !won;
    el.next.textContent = S.n + 1 < SKIES ? T.next : T.finish;
    el.next.focus({ preventScroll: true });
  }

  // Welche zwei Punkte legen die Gerade fest? (Stufe 2: Schiff und Stern)
  function twoPoints(L) {
    var on = S.sky.stars.filter(function (s) { return onLine(L, s); });
    if (LEVELS[S.level].lockD) on = [{ x: 0, y: L.d, name: '' }, on[0]].sort(byX);
    return [on[0], on[on.length - 1]];
  }
  function who(s) { return s.name || T.ship; }
  function working(L, i) {
    var t = twoPoints(L), a = t[0], b = t[1], lv = LEVELS[S.level], h = '';
    if (S.sky.lines.length > 1) h += '<p><strong>' + T.line + ' ' + (i + 1) + ': ' + S.sky.stars.filter(function (s) { return onLine(L, s); }).map(who).join(', ') + '</strong></p>';
    var dy = b.y - a.y, dx = b.x - a.x, s = a.name ? a : b, kx = L.p * s.x / L.q;
    if (!lv.lockK) {
      h += '<p>k = <span class="fr"><span>Δy</span><span>Δx</span></span> = <span class="fr"><span>' + num(b.y) + ' ' + MINUS + ' ' + par(a.y) + '</span><span>' + num(b.x) + ' ' + MINUS + ' ' + par(a.x) + '</span></span> = <span class="fr"><span>' + num(dy) + '</span><span>' + dx + '</span></span>' + (dx === L.q && dx > 1 ? '' : ' = <i class="jk">' + fr(L.p, L.q) + '</i>') + '</p>';
    }
    if (!lv.lockD) {
      var kk = L.p < 0 ? '(' + fr(L.p, L.q) + ')' : fr(L.p, L.q);
      h += '<p>d = y ' + MINUS + ' k·x = ' + num(s.y) + ' ' + MINUS + ' ' + kk + '·' + par(s.x) + ' = ' + num(s.y) + ' ' + MINUS + ' ' + par(kx) + ' = <i class="jd">' + num(L.d) + '</i></p>';
    }
    return h + '<p><strong>' + term(L) + '</strong></p>';
  }

  function tip() {
    if (busy() || S.tipped) return;
    S.tipped = true;
    el.tip.disabled = true;
    var lv = LEVELS[S.level], g = S.sky, L = g.lines.filter(function (l) { return g.stars.some(function (s, i) { return !S.hit[i] && onLine(l, s); }); })[0], t = twoPoints(L), a = t[0], b = t[1];
    if (lv.multi) {
      S.ring = [];
      g.stars.forEach(function (s, i) { if (onLine(L, s)) S.ring.push(i); });
      message(T.tipSet(S.ring.map(function (i) { return g.stars[i].name; }).join(', ')), 'part');
    } else if (lv.lockK) {
      var s = Math.abs(a.x) < Math.abs(b.x) ? a : b;
      S.tri = [a, b];
      message(T.tipD(s.name, -s.x, L.d - s.y), 'part');
    } else {
      S.tri = [a, b];
      message(T.tipK(who(a), who(b), b.x - a.x, b.y - a.y) + (g.stars.length > 1 && g.stars.every(function (s) { return s.x; }) ? T.tipDk : ''), 'part');
    }
    draw();
  }

  function next() {
    S.n++;
    if (S.n < SKIES) { newSky(); return; }
    var hs = loadHS(), old = hs[S.level], max = SKIES * 3;
    if (old == null || S.points > old) { hs[S.level] = S.points; saveHS(hs); }
    show('end');
    $('.sp-final-level').textContent = LEVELS[S.level].name;
    $('.sp-final').textContent = S.points + ' / ' + max;
    var fresh = S.points > 0 && (old == null || S.points > old);
    $('.sp-record').textContent = fresh ? T.newBest : T.bestWas + ' ' + Math.max(old || 0, S.points) + ' ' + T.of + ' ' + max;
    $('.sp-record').classList.toggle('new', fresh);
    $('.sp-stats').textContent = T.great[S.points === max ? 3 : S.points >= 11 ? 2 : S.points >= 6 ? 1 : 0];
    $('.sj-up').hidden = S.level === LEVELS.length - 1;
    game.scrollIntoView({ block: 'start' });
  }
  function toStart() { S.run++; buildLevels(); show('start'); }

  $('.sp-go').addEventListener('click', begin);
  el.fire.addEventListener('click', fire);
  el.tip.addEventListener('click', tip);
  el.next.addEventListener('click', next);
  $('.sj-quit').addEventListener('click', toStart);
  $('.sp-again').addEventListener('click', begin);
  $('.sp-other').addEventListener('click', toStart);
  $('.sj-up').addEventListener('click', function () { S.level++; begin(); });

  // Direkt zu einer Stufe: sternenjagd.html#stufe-4
  function fromHash() {
    var m = /^#stufe-(\d)$/.exec(location.hash);
    if (m && LEVELS[m[1] - 1]) { S.level = m[1] - 1; toStart(); game.scrollIntoView({ block: 'start' }); }
  }
  window.addEventListener('hashchange', fromHash);
  buildLevels(); show('start'); fromHash();
  window.STERNENJAGD.state = S; // zum Testen
})();
