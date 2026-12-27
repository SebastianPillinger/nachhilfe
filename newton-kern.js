// Rechenkern für das Newton-Fraktal (z − p(z)/p'(z)), ohne Bild und ohne Bedienung. Läuft auch in Node (Tests).
//
// Die Grafikkarte kennt nur rund 7 Stellen. Trotzdem geht der Zoom bis 10^250:
// 1. Für EINEN Punkt im Bild wird die Folge mit beliebig vielen Stellen gerechnet (BigInt, Festkomma): makeOrbit.
// 2. Jeder Newton-Schritt zieht die Umgebung dieses Punktes auseinander. Nach genug Schritten ist aus dem winzigen
//    Ausschnitt ein gut sichtbares Stück geworden. Wohin der Bildpunkt u dabei kommt, sagt eine Potenzreihe
//    s0 + s1·u + … + s8·u^8 (local). Die ersten Schritte sind also für alle Pixel auf einmal erledigt.
// 3. Den Rest rechnet die Grafikkarte ganz normal weiter. Darum ist das Bild in jeder Tiefe gleich schnell da.
// Sonderfall: Liegt eine Stelle mit p'(z) = 0 im Bild ("Knoten" der Ketten), schickt der nächste Schritt sie ins
// Unendliche. Dafür gibt es die Form k / g(v), siehe pole.
(function (root) {
  'use strict';

  var ORDER = 8, FAR = Math.pow(2, 60);

  // ---------- Festkommazahlen (BigInt mit "bits" binären Nachkommastellen) ----------
  function toNum(v, bits) {
    var neg = v < 0n, a = neg ? -v : v, len = a.toString(16).length * 4, cut = len > 80 ? len - 80 : 0, e = cut - bits, n = Number(a >> BigInt(cut));
    n = e < -1000 ? n * Math.pow(2, -1000) * Math.pow(2, e + 1000) : e > 900 ? Infinity : n * Math.pow(2, e);
    return neg ? -n : n;
  }
  function fromNum(x, bits) {
    if (!x) return 0n;
    var sh = Math.min(1000, 52 - Math.floor(Math.log2(Math.abs(x)))), m = BigInt(Math.round(x * Math.pow(2, sh)));
    return bits >= sh ? m << BigInt(bits - sh) : m >> BigInt(sh - bits);
  }
  function shift(v, from, to) { return to >= from ? v << BigInt(to - from) : v >> BigInt(from - to); }

  // ---------- Komplexe Zahlen als [re, im] ----------
  function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function div(a, b) {
    var s = Math.max(Math.abs(b[0]), Math.abs(b[1])), x = b[0] / s, y = b[1] / s, q = (x * x + y * y) * s;
    return [(a[0] * x + a[1] * y) / q, (a[1] * x - a[0] * y) / q];
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function scale(a, k) { return [a[0] * k, a[1] * k]; }
  function abs(a) { return Math.hypot(a[0], a[1]); }

  // ---------- Polynome ----------
  // c[k] gehört zu z^k, der höchste Koeffizient ist 1
  function solve(c) {                  // alle Lösungen gleichzeitig (Durand-Kerner)
    var n = c.length - 1, r = [], big = 0, i, j, k;
    for (i = 0; i < n; i++) big = Math.max(big, Math.pow(abs(c[i]) / abs(c[n]), 1 / (n - i)));
    for (i = 0; i < n; i++) r.push([big * Math.cos(2 * Math.PI * i / n + 0.4), big * Math.sin(2 * Math.PI * i / n + 0.4)]);
    for (k = 0; k < 200; k++) {
      var move = 0;
      for (i = 0; i < n; i++) {
        var v = c[n], q = c[n];
        for (j = n - 1; j >= 0; j--) v = add(mul(v, r[i]), c[j]);
        for (j = 0; j < n; j++) if (j !== i) q = mul(q, sub(r[i], r[j]));
        if (!abs(q)) q = [1e-12, 0];
        var d = div(v, q); r[i] = sub(r[i], d); move = Math.max(move, abs(d));
      }
      if (move < 1e-15 * (1 + big)) break;
    }
    return r;
  }
  function makePoly(c, roots) {
    var n = c.length - 1, pure = c.slice(1, n).every(function (a) { return !a[0] && !a[1]; });
    var p = { n: n, c: c, pure: pure, centre: scale(c[n - 1], -1 / n), roots: roots || solve(c), big: {} };
    // Nahe an einer Lösung wird der Abstand d in einem Schritt zu bend·d²
    p.bend = p.roots.map(function (r) { var t = taylor(p, r); return abs(div(t[2], t[1])); });
    return p;
  }
  function fromRoots(r) {
    var c = [[1, 0]];
    r.forEach(function (x) {
      var o = [[0, 0]].concat(c);
      for (var i = 0; i < c.length; i++) o[i] = sub(o[i], mul(c[i], x));
      c = o;
    });
    return makePoly(c, r.map(function (x) { return [x[0], x[1]]; }));
  }
  function taylor(p, z) {              // Koeffizienten von p(z + d) nach d
    var t = p.c.map(function (a) { return [a[0], a[1]]; }), n = p.n;
    for (var i = 0; i < n; i++) for (var j = n - 1; j >= i; j--) t[j] = add(t[j], mul(t[j + 1], z));
    return t;
  }
  function bigCoef(p, bits) {
    return p.big[bits] || (p.big[bits] = p.c.map(function (a) { return [fromNum(a[0], bits), fromNum(a[1], bits)]; }));
  }
  // Ein Newton-Schritt mit vielen Stellen. Zurück: neuer Punkt und p'(z)
  function bigStep(p, x, y, bits) {
    var small = Math.max(Math.abs(toNum(x, bits)), Math.abs(toNum(y, bits)));
    // nahe bei 0 wird p' = n·z^(n−1) winzig, dafür braucht es mehr Stellen
    var extra = p.pure && small < 0.25 ? Math.ceil((small ? -Math.log2(small) : bits) * (p.n - 1) / 64) * 64 : 0;
    var w = bits + extra, B = BigInt(w), E = BigInt(extra), c = bigCoef(p, w), n = p.n, t;
    x <<= E; y <<= E;
    var a = c[n][0], b = c[n][1], u = 0n, v = 0n;
    for (var k = n - 1; k >= 0; k--) {
      t = ((u * x - v * y) >> B) + a; v = ((u * y + v * x) >> B) + b; u = t;
      t = ((a * x - b * y) >> B) + c[k][0]; b = ((a * y + b * x) >> B) + c[k][1]; a = t;
    }
    var q = u * u + v * v;
    if (!q) return null;
    return { x: (x - ((a * u + b * v) << B) / q) >> E, y: (y - ((b * u - a * v) << B) / q) >> E, d: [toNum(u, w), toNum(v, w)] };
  }

  // ---------- Folge eines Punktes ----------
  // Ein Eintrag je Station: z, Taylorkoeffizienten t, Ableitung a der bisherigen Schritte, Schrittzahl it,
  // lim = log2 von |a| durch die Weite, in der sich der nächste Schritt noch wie eine Gerade verhält (laufendes Maximum)
  function makeOrbit(p, x, y, bits) {
    return { p: p, x0: x, y0: y, bits0: bits, x: x, y: y, bits: bits, at: [], a: [1, 0], it: 0, lim: -1e9, end: false };
  }
  function station(o, i) {
    while (o.at.length <= i && !o.end) grow(o);
    return o.at[i];
  }
  function grow(o) {
    var p = o.p, z = [toNum(o.x, o.bits), toNum(o.y, o.bits)], t = taylor(p, z), s = bigStep(p, o.x, o.y, o.bits), e = { z: z, t: t, a: o.a, it: o.it, jump: false };
    o.at.push(e);
    if (s && !p.pure) t[1] = s.d;                       // genauer Wert, auch wenn sich in t fast alles weghebt
    var near = p.pure ? abs(z) / (p.n - 1) : abs(t[1]) / (2 * abs(t[2]) || 1e-300);
    o.lim = Math.max(o.lim, Math.log2(abs(o.a)) - Math.log2(Math.min(1, near)));
    e.lim = o.lim;
    if (!s || !(near > 0) || o.at.length > 6000) { o.end = true; return; }
    var steps = 1, q = Math.max(Math.abs(toNum(s.x, o.bits)), Math.abs(toNum(s.y, o.bits)));
    if (q > FAR) {                                      // weit draußen ist jeder Schritt nur "mal (1 − 1/n)"
      e.jump = true;
      while (q > FAR / 1e6) {
        s = bigStep(p, s.x, s.y, o.bits); steps++;
        q = Math.max(Math.abs(toNum(s.x, o.bits)), Math.abs(toNum(s.y, o.bits)));
      }
      var w = sub([toNum(s.x, o.bits), toNum(s.y, o.bits)], p.centre);
      e.next = w;
      o.a = mul(o.a, scale(mul(w, p.pure ? div([p.n - 1, 0], z) : div(scale(t[2], 2), t[1])), -1));
    } else o.a = mul(o.a, div(mul(scale(t[0], 2), t[2]), mul(t[1], t[1])));
    o.it += steps; o.x = s.x; o.y = s.y;
    if (abs(t[0]) < 1e-3 * abs(t[1]) || !abs(o.a)) o.end = true;     // schon bei einer Lösung
    // Was die Schritte an Genauigkeit verbraucht haben, muss nicht weiter mitgeschleppt werden
    var need = Math.max(192, Math.ceil((o.bits0 - Math.log2(abs(o.a)) + 64) / 64) * 64);
    if (need < o.bits) { o.x = shift(o.x, o.bits, need); o.y = shift(o.y, o.bits, need); o.bits = need; }
  }

  // ---------- Rechnen mit Potenzreihen in u (bis u^ORDER) ----------
  function sMul(a, b) {
    var o = [];
    for (var i = 0; i <= ORDER; i++) {
      var x = 0, y = 0;
      for (var j = 0; j <= i; j++) { var p = a[j], q = b[i - j]; x += p[0] * q[0] - p[1] * q[1]; y += p[0] * q[1] + p[1] * q[0]; }
      o.push([x, y]);
    }
    return o;
  }
  function sDiv(a, b) {
    var o = [];
    for (var i = 0; i <= ORDER; i++) {
      var r = a[i];
      for (var j = 1; j <= i; j++) r = sub(r, mul(b[j], o[i - j]));
      o.push(div(r, b[0]));
    }
    return o;
  }
  function sPoly(c, d) {               // c0 + c1·d + c2·d² + …, d ist eine Reihe
    var o = d.map(function () { return [0, 0]; }); o[0] = c[c.length - 1];
    for (var i = c.length - 2; i >= 0; i--) { o = sMul(o, d); o[0] = add(o[0], c[i]); }
    return o;
  }
  function size(d) { return d.reduce(function (s, a) { return s + abs(a); }, 0); }

  // Klingt die Reihe schnell genug ab, damit u^ORDER als letztes Glied reicht?
  function smooth(d) { var s = size(d.slice(1)); return isFinite(s) && abs(d[ORDER]) + abs(d[ORDER - 1]) / 4 <= 1e-4 * s; }

  // g(v) ∝ p'(z + w·v), so skaliert, dass der größte Koeffizient 1 ist. log = log2 des Faktors
  function denominator(p, e, w) {
    var g = [], i, n = p.n;
    if (p.pure) {
      var t = Math.max(abs(e.z), w), z = scale(e.z, 1 / t), f = w / t, b = 1, zp = [[1, 0]];
      for (i = 1; i < n; i++) zp.push(mul(zp[i - 1], z));
      for (i = 0; i < n; i++) { g.push(scale(zp[n - 1 - i], b * Math.pow(f, i))); b = b * (n - 1 - i) / (i + 1); }
      return { g: g, log: Math.log2(n) + (n - 1) * Math.log2(t) };
    }
    var m = 0;
    for (i = 0; i < n; i++) { g.push(scale(e.t[i + 1], (i + 1) * Math.pow(w, i))); m = Math.max(m, abs(g[i])); }
    return { g: g.map(function (a) { return scale(a, 1 / m); }), log: Math.log2(m) };
  }
  // Abstand d (Reihe) nach dem nächsten Schritt, ohne dass sich große Zahlen wegheben
  function advance(p, e, d) {
    var i, n = p.n, t = e.t;
    if (e.jump) {
      // Neu ist e.next · (g0/g − 1). Der konstante Teil wird eigens gerechnet, damit sich nichts weghebt
      var w = size(d), h = denominator(p, e, w), v = d.map(function (a) { return scale(a, 1 / w); }), c0 = [0, 0];
      var inv = sDiv(v.map(function (a, k) { return [k ? 0 : 1, 0]; }), sPoly(h.g, v));
      if (!smooth(inv)) return null;
      for (i = n - 1; i >= 1; i--) c0 = mul(add(c0, h.g[i]), v[0]);
      return inv.map(function (a, k) { return mul(e.next, k ? mul(h.g[0], a) : scale(mul(c0, a), -1)); });
    }
    var q = div(t[0], t[1]), up = [], lo = [];
    for (i = 0; i < n; i++) {
      up.push(add(scale(t[i + 1], i), i + 2 <= n ? scale(mul(q, t[i + 2]), i + 2) : [0, 0]));
      lo.push(scale(t[i + 1], i + 1));
    }
    return sDiv(sMul(d, sPoly(up, d)), sPoly(lo, d));
  }

  // ---------- Startwerte für die Grafikkarte ----------
  // Bildpunkt = Referenzpunkt + off + rad·u mit |u| ≤ 1
  function local(o, off, rad) {
    var p = o.p, reach = abs(off) + rad, lr = Math.log2(reach), lo = 0, i;
    // erster Teil: alles noch wie eine Gerade
    station(o, 0);
    while (station(o, lo + 1) && o.at[lo].lim + lr < -34) lo++;
    var lin = o.at.length - 1, from = 0, to = Math.min(lin, lo);
    while (from < to) { i = (from + to) >> 1; if (o.at[i].lim + lr >= -34) to = i; else from = i + 1; }
    i = from;
    var e = o.at[i], d = [mul(e.a, off), scale(e.a, rad)];
    while (d.length <= ORDER) d.push([0, 0]);
    var best = null, bestQ = -1;
    for (var guard = 0; guard < 4000; guard++) {
      var w = size(d), q = w / (abs(add(e.z, d[0])) || 1e-300);
      if (q > bestQ) { bestQ = q; best = { e: e, d: d, w: w }; }
      if (q > 0.02) break;
      if (abs(e.t[0]) < 0.02 * abs(e.t[1])) break;      // gleich bei einer Lösung, da ist alles glatt
      var nx = station(o, i + 1);
      if (!nx) break;
      var dn = advance(p, e, d);
      if (!dn || !smooth(dn)) {
        // Der nächste Schritt lässt sich nicht als Reihe schreiben: Knoten im Bild
        var pl = pole(p, e, d, w);
        if (pl) return pl;
        break;
      }
      e = nx; d = dn; i++;
    }
    var pq = pole(p, best.e, best.d, best.w);
    if (pq && best.e === o.at[o.at.length - 1]) return pq;
    var S = best.d.slice(); S[0] = add(best.e.z, S[0]);
    return { s: S, it: best.e.it, pole: false };
  }
  // z' = k / g(v), v = Reihe in u. Danach gleich so viele Schritte "mal (1 − 1/n)", wie es weit draußen geht
  function pole(p, e, d, w) {
    var h = denominator(p, e, w), lk = Math.log2(abs(e.t[0])) - h.log, n = p.n, keep = Math.log2(200 * n);
    if (lk < keep + 1) return null;
    var f = Math.log2(n / (n - 1)), j = Math.floor((lk - keep) / f), k = scale(e.t[0], -Math.pow(2, lk - j * f) / abs(e.t[0]));
    return { s: d.map(function (a) { return scale(a, 1 / w); }), it: e.it + 1 + j, pole: true, k: k, g: h.g };
  }

  // Dasselbe wie die Grafikkarte, für Tests und für den gezeigten Weg: Lösung (−1: keine) und Schritte ab Punkt z
  function run(p, z, max) {
    for (var i = 0, path = [z]; i < max; i++) {
      var t = taylor(p, z), d = div(t[0], t[1]);
      if (!isFinite(d[0] + d[1])) return { root: -1, path: path };
      if (abs(d) < 1e-7) break;
      z = sub(z, d); path.push(z);
    }
    var b = -1, m = 1e-3;
    p.roots.forEach(function (r, k) { var q = abs(sub(r, z)); if (q < m) { m = q; b = k; } });
    return { root: b, path: path };
  }
  function evalLocal(l, u) {           // Startwert eines Bildpunkts
    function hor(c, x) { var o = [0, 0]; for (var i = c.length - 1; i >= 0; i--) o = add(mul(o, x), c[i]); return o; }
    var v = hor(l.s, u);
    return l.pole ? div(l.k, hor(l.g, v)) : v;
  }

  // ---------- Flugziele ----------
  // Rückwärts gerechnet ziehen sich die Newton-Schritte zusammen. Wer lange rückwärts geht, landet auf dem Rand.
  function before(p, w) {              // alle Punkte, die ein Schritt nach w bringt
    var c = [], n = p.n;
    for (var k = 0; k <= n; k++) c.push(add(scale(p.c[k], 1 - k), k < n ? scale(mul(w, p.c[k + 1]), k + 1) : [0, 0]));
    return solve(c);
  }
  function slope(p, z) { var t = taylor(p, z); return div(mul(scale(t[0], 2), t[2]), mul(t[1], t[1])); }
  function farFromPole(p, z) { var t = taylor(p, z); return abs(t[1]) > 1e-3; }
  // Kreislauf, der sich beim Hineinzoomen möglichst stark dreht: kommt immer wieder an sich selbst vorbei
  function spiral(p) {
    var best = null, words = [];
    (function build(w) { if (w.length) words.push(w); if (w.length < (p.n > 4 ? 3 : 4)) for (var i = 0; i < p.n; i++) build(w.concat(i)); })([]);
    words.forEach(function (w) {
      var z = [0.31, 0.17], cyc = [], i, r, m = [1, 0];
      for (i = 0; i < w.length * 40; i++) { r = before(p, z).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); z = r[w[i % w.length]]; if (i >= w.length * 39) cyc.unshift(z); }
      if (!isFinite(z[0] + z[1])) return;
      var back = z;
      for (i = 0; i < w.length; i++) { m = mul(m, slope(p, cyc[i])); back = run1(p, back); }
      if (!(abs(sub(back, z)) < 1e-6) || !(abs(m) > 1.05) || abs(z) > 1.6) return;
      var turn = Math.abs(Math.atan2(m[1], m[0])) / Math.log(abs(m));
      if (!best || turn > best.turn + 1e-6) best = { turn: turn, cycle: cyc };
    });
    return best && best.cycle;
  }
  function run1(p, z) { var t = taylor(p, z); return sub(z, div(t[0], t[1])); }
  // Weg (normale Zahlen), dem der Punkt folgen soll, bis er um 2^bits vergrößert ist. Zurück ab dem Startpunkt.
  function makeGuide(p, kind, bits, rnd, cycle) {
    var g = [], grown = 0, z, i;
    if (kind === 'dreh' && cycle) {
      for (i = 0; grown < bits; i++) { z = cycle[i % cycle.length]; g.push(z); grown += Math.log2(abs(slope(p, z))); }
      return g;
    }
    z = p.roots[0]; z = [z[0] * 0.3 + 0.21, z[1] * 0.3 - 0.13];
    for (i = 0; i < 5000; i++) {
      var all = before(p, z).filter(function (r) { return isFinite(r[0] + r[1]) && farFromPole(p, r) && abs(r) < 40; });
      var last = grown > bits, near = all.filter(function (r) { return abs(r) < 1.1; });
      if (last && near.length) all = near;
      if (!all.length) return makeGuide(p, kind, bits, rnd, cycle);
      z = all[Math.floor(rnd() * all.length)];
      g.unshift(z); if (i > 30) grown += Math.log2(abs(slope(p, z)));
      if (last && near.length) return g;
    }
    return g;
  }
  // Startpunkt, dessen Folge wirklich diesem Weg folgt, mit "bits" Stellen
  function follow(p, guide, bits) {
    var need = [], a = 0, i, n = p.n;
    for (i = 0; i < guide.length; i++) { need.push(Math.max(128, Math.ceil((bits - a + 64) / 64) * 64)); a += Math.log2(abs(slope(p, guide[i]))); }
    i = guide.length - 1;
    var b = need[i], x = fromNum(guide[i][0], b), y = fromNum(guide[i][1], b);
    for (i--; i >= 0; i--) {
      var X = fromNum(guide[i][0], 64), Y = fromNum(guide[i][1], 64), at = 64, prec = 40, end = need[i];
      while (prec < end + 8) {
        prec = Math.min(end + 8, prec * 2 - 8);
        var w = Math.min(end + 16, prec + 24), B = BigInt(w), c = bigCoef(p, w), wx = shift(x, b, w), wy = shift(y, b, w), t;
        X = shift(X, at, w); Y = shift(Y, at, w); at = w;
        // Newton-Verfahren für p(z) − (z − w)·p'(z) = 0, Ableitung davon: −(z − w)·p''(z)
        var A = 0n, D = 0n, U = 0n, V = 0n, P = 0n, Q = 0n;
        for (var k = n; k >= 0; k--) {
          t = ((P * X - Q * Y) >> B) + U; Q = ((P * Y + Q * X) >> B) + V; P = t;
          t = ((U * X - V * Y) >> B) + A; V = ((U * Y + V * X) >> B) + D; U = t;
          t = ((A * X - D * Y) >> B) + c[k][0]; D = ((A * Y + D * X) >> B) + c[k][1]; A = t;
        }
        var ex = X - wx, ey = Y - wy, fx = A - ((ex * U - ey * V) >> B), fy = D - ((ex * V + ey * U) >> B);
        var gx = -((ex * P - ey * Q) >> B) * 2n, gy = -((ex * Q + ey * P) >> B) * 2n, q = gx * gx + gy * gy;
        if (!q) return null;
        X -= ((fx * gx + fy * gy) << B) / q; Y -= ((fy * gx - fx * gy) << B) / q;
      }
      x = X; y = Y; b = at;
    }
    return { x: shift(x, b, bits), y: shift(y, b, bits), bits: bits };
  }
  // Knoten: Stelle mit p'(z) = 0, mit vielen Stellen
  function knot(p, bits) {
    if (p.pure) return { x: 0n, y: 0n, bits: bits };
    var c = [], i, z;
    for (i = 1; i <= p.n; i++) c.push(scale(p.c[i], i / p.n));
    z = solve(c).sort(function (a, b) { return abs(a) - abs(b); })[0];
    var B = BigInt(bits), k = bigCoef(p, bits), x = fromNum(z[0], bits), y = fromNum(z[1], bits);
    for (var r = 0; r < 14; r++) {
      var U = 0n, V = 0n, P = 0n, Q = 0n, t;
      for (i = p.n; i >= 1; i--) {
        t = ((P * x - Q * y) >> B) + U; Q = ((P * y + Q * x) >> B) + V; P = t;
        t = ((U * x - V * y) >> B) + k[i][0] * BigInt(i); V = ((U * y + V * x) >> B) + k[i][1] * BigInt(i); U = t;
      }
      var q = P * P + Q * Q;
      if (!q) break;
      x -= ((U * P + V * Q) << B) / q; y -= ((V * P - U * Q) << B) / q;
    }
    return { x: x, y: y, bits: bits };
  }

  root.NEWTON = {
    ORDER: ORDER, toNum: toNum, fromNum: fromNum, shift: shift, makePoly: makePoly, fromRoots: fromRoots, makeOrbit: makeOrbit, local: local,
    evalLocal: evalLocal, run: run, bigStep: bigStep, spiral: spiral, makeGuide: makeGuide, follow: follow, knot: knot, station: station
  };
})(typeof self !== 'undefined' ? self : globalThis);
