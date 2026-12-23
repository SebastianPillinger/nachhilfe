// Rechenweg-Prüfer: vergleicht jede Zeile einer Umformung mit der Zeile davor und findet die erste falsche.
// Rechnet mit den exakten Brüchen und Polynomen aus gleichungen.js (GLEICH.core). Derzeit für lineare Gleichungen.
//
// check(zeilen) ist reine Logik ohne DOM. Darunter: Eingabezeilen, Tasten, Beispiele.
window.PRUEFER = (function () {
  var X = window.TERM, C = window.GLEICH.core, $ = X.$, M = X.M;
  var Q = C.Q, O = Q(0), I = Q(1);
  var SIDE = ['links', 'rechts'], CAP = ['Links', 'Rechts'];
  var T = {
    hard: 'Der Prüfer kann derzeit nur lineare Gleichungen: x ohne Hochzahl, nicht unter einem Bruchstrich und nicht unter einer Wurzel.',
    letter: 'Hier steht ein anderer Buchstabe als in der Angabe.',
    small: 'Diese Zeile hat eine andere Lösung als die Zeile davor. Vermutlich sind hier mehrere Schritte auf einmal passiert. Mach nur einen Schritt pro Zeile, dann findest du die Stelle leichter.'
  };
  function m(s) { return '<span class="m">' + s + '</span>'; }

  // ---------- Polynome vergleichen ----------
  function zero(p) { return !C.monos(p).length; }
  function same(p, q) { return zero(minus(p, q)); }
  function minus(p, q) { return C.padd(p, C.pscale(q, Q(-1))); }
  function mono(c, k) { var p = []; for (var i = 0; i < k; i++) p.push(O); p.push(c); return p; }
  function parts(p) { return C.monos(p).map(function (t) { return mono(t.c, t.k); }); }
  // k mit q = k·p, sonst null
  function factor(p, q) {
    if (zero(p) || zero(q)) return null;
    var d = C.deg(p), k = C.div(C.at(q, d), C.at(p, d));
    return k.n && same(C.pscale(p, k), q) ? k : null;
  }
  // Lösungsmenge einer Zeile: 'all', 'none', 'hard' oder ein Bruch
  function solve(p) {
    var d = minus(p[0], p[1]);
    if (C.deg(d) > 1) return 'hard';
    if (C.deg(d) === 1) return C.div(C.neg(C.at(d, 0)), C.at(d, 1));
    return zero(d) ? 'all' : 'none';
  }
  function sameSol(a, b) { return typeof a === 'string' || typeof b === 'string' ? a === b && a !== 'hard' : C.eq(a, b); }
  function eqn(p) { return m(C.pstr(p[0]) + ' = ' + C.pstr(p[1])); }

  // ---------- Eine Zeile lesen ----------
  function poly(e) {
    if (C.has(e, 'r')) throw T.hard;
    var r = C.ratio(e);
    if (C.deg(r.d) > 0) throw T.hard;
    return C.pscale(r.n, C.div(I, r.d[0]));
  }
  // "3 · −2" schreiben viele ohne Klammer: hier erlaubt
  function tidy(s) {
    return s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '').replace(/([*·:÷\/+\-])-(\d+(?:[.,]\d+)?|[a-zA-Z])/g, '$1(-$2)');
  }
  // Rechenbefehl am Rand: "| − 5" -> {add}, "| : 3" -> {k}
  function command(s) {
    var t = tidy(s), h = /^([+\-*·:÷\/])(.+)$/.exec(t), p;
    if (!h) return null;
    try {
      if (h[1] === '+' || h[1] === '-') { p = poly(C.parse(t + '=0', true)[0]); return zero(p) ? null : { add: p }; }
      p = poly(C.parse(h[2] + '=0', true)[0]);
      if (C.deg(p) || zero(p)) return null;
      return { k: /[*·]/.test(h[1]) ? p[0] : C.div(I, p[0]) };
    } catch (e) { if (typeof e !== 'string') throw e; return null; }
  }
  function read(txt) {
    var cut = txt.split('|'), src = tidy(cut[0]), L = /^L=(?:\{(.*)\}|([ℝR]))$/.exec(src), r = { txt: src }, inner;
    if (L) {
      inner = L[2] ? 'R' : L[1];
      r.set = true;
      r.sol = !inner ? 'none' : /^[ℝR]$/.test(inner) ? 'all' : C.at(poly(C.parse(inner + '=0', true)[0]), 0);
      return r;
    }
    r.op = cut.length > 1 ? command(cut[1]) : null;
    r.e = C.parse(src, true);
    r.letter = r.e.letter;
    r.p = r.e.map(poly);
    r.raw = r.e.map(function (e) { return C.terms(e).map(function (t) { return { s: t.s, e: t.e, p: C.pscale(poly(t.e), Q(t.s)) }; }); });
    r.sol = solve(r.p);
    return r;
  }
  function messy(A, i) { return A.raw[i].length > Math.max(1, C.monos(A.p[i]).length) || A.raw[i].some(function (t) { return !C.plain(t.e); }); }
  function bracket(t) {
    // Glied der Form ± K·(a + b + …) oder ± (a + b + …)/n
    var e = t.e, k = Q(t.s), sum = null, ok = true;
    function walk(n) {
      if (n.t === '+' && C.has(n, 'x') && !sum) sum = n;
      else if (n.t === '*') n.a.forEach(walk);
      else if (n.t === '/' && !C.has(n.b, 'x')) { walk(n.a); k = C.div(k, C.at(poly(n.b), 0)); }
      else if (!C.has(n, 'x')) k = C.mul(k, C.at(poly(n), 0));
      else ok = false;
    }
    walk(e);
    return sum && ok ? { k: k, sum: sum, in: C.terms(sum).map(function (u) { return C.pscale(poly(u.e), Q(u.s)); }) } : null;
  }
  function anyBracket(A, i) { return A.raw[i].some(bracket); }

  // ---------- Was wurde gemacht? (für richtige Zeilen) ----------
  function apply(p, op) { return p.map(function (q) { return op.add ? C.padd(q, op.add) : C.pscale(q, op.k); }); }
  function opText(op) {
    if (op.add) return C.opAdd(C.monos(op.add));
    var inv = C.div(I, op.k);
    return inv.d === 1 && Math.abs(inv.n) !== 1 ? C.opDiv(inv) : C.opMul(op.k);
  }
  function stepOf(A, B, again) {
    var a = minus(B.p[0], A.p[0]), b = minus(B.p[1], A.p[1]), k;
    if (zero(a) && zero(b)) return { say: messy(A, 0) || messy(A, 1) ? 'ausgerechnet' : 'gleich geblieben' };
    if (same(a, b)) return { op: { add: a } };
    if (same(A.p[0], B.p[1]) && same(A.p[1], B.p[0])) return { say: 'Seiten getauscht' };
    k = factor(A.p[0], B.p[0]) || factor(A.p[1], B.p[1]);
    if (k && same(C.pscale(A.p[0], k), B.p[0]) && same(C.pscale(A.p[1], k), B.p[1])) return { op: { k: k } };
    if (!again) { k = stepOf(A, { p: [B.p[1], B.p[0]] }, true); if (k.op) return { swap: k.op }; }
    return { say: 'mehrere Schritte auf einmal' };
  }
  // Zwei Zeilen ohne Lösung, z. B. 5x + 5 = 5x + 9 und 5 = 10: "nie wahr" allein heißt noch nicht richtig gerechnet
  function wrongConst(A, B) {
    if (A.sol !== 'none' || B.sol !== 'none' || A.set || B.set) return false;
    var s = stepOf(A, B), k = factor(minus(A.p[0], A.p[1]), minus(B.p[0], B.p[1]));
    if (s.op || s.swap || (Math.abs(k.n) === 1 && k.d === 1)) return false;
    var c = [0, 1].map(function (i) { return C.at(B.p[i], 0); }), divided = Math.abs(k.n) === 1 && (!c[0].n || !c[1].n || c.every(function (q, i) { return C.eq(q, C.mul(k, C.at(A.p[i], 0))); }));
    return !divided && !A.p.some(function (p) { return p.some(function (c) { return c.d > 1; }); });
  }

  // ---------- Nächster sinnvoller Schritt ----------
  function next(A) {
    var L = A.p[0], R = A.p[1], a = C.at(L, 1), c = C.at(R, 1), n = 1, op;
    function go(o, say) { return { say: say, p: apply(A.p, o), op: o }; }
    A.raw.forEach(function (ts) { ts.forEach(function (t) { t.p.forEach(function (q) { if (!C.asDec(q)) n = n * q.d / X.gcd(n, q.d); }); }); });
    var i = zero(R) || !a.n ? 1 : 0;
    if (a.n && c.n || C.at(A.p[i], 0).n || messy(A, 0) || messy(A, 1)) {
      if (n > 1 && (a.n || c.n)) return go({ k: Q(n) }, 'Multipliziere beide Seiten mit ' + m(n) + ', dann sind die Brüche weg.');
      if (anyBracket(A, 0) || anyBracket(A, 1)) return { say: 'Multipliziere zuerst die Klammern aus und fass zusammen.', p: A.p };
      if (messy(A, 0) || messy(A, 1)) return { say: 'Fass zuerst auf jeder Seite zusammen.', p: A.p };
    }
    if (a.n && c.n) {
      if (C.eq(a, c)) return go({ add: mono(C.neg(a), 1) }, 'Bring alle x auf eine Seite.');
      op = { add: mono(C.neg(C.val(a) >= C.val(c) ? c : a), 1) };
      return go(op, 'Bring alle x auf eine Seite. Rechne auf beiden Seiten ' + m(opText(op)) + '.');
    }
    i = a.n ? 0 : 1;
    var own = C.at(A.p[i], 0), k = C.at(A.p[i], 1);
    if (!k.n) return null;
    if (own.n) { op = { add: [C.neg(own)] }; return go(op, 'Bring die Zahl weg, die beim x steht. Rechne auf beiden Seiten ' + m(opText(op)) + '.'); }
    if (!C.eq(k, I)) { op = { k: C.div(I, k) }; return go(op, 'Vor dem x steht noch ein Faktor. Rechne auf beiden Seiten ' + m(opText(op)) + '.'); }
    return null;
  }

  // ---------- Fehler erklären ----------
  // Ergebnis: {tip: kurzer Hinweis, why: Erklärung, right: richtige Zeile als Polynome}
  function err(tip, why, right) { return { tip: tip, why: why, right: right }; }
  // 3x + 5 wurde zu 8x oder 8 zusammengezählt
  function merged(want, got) {
    var a = C.at(want, 1), b = C.at(want, 0), s = C.add(a, b), g = C.monos(got);
    return a.n && b.n && s.n && g.length === 1 && C.eq(g[0].c, s);
  }
  function mergeErr(want, got, right) {
    return err('Hier wurden x und Zahlen vermischt.', m(C.pstr(want)) + ' lässt sich nicht weiter zusammenfassen. Glieder mit x und Zahlen ohne x sind verschiedene Dinge, darum ist es nicht ' + m(C.pstr(got)) + '.', right);
  }
  // Typische Fehler beim Ausmultiplizieren einer Klammer
  function badBrackets(t) {
    var b = bracket(t), r = [];
    if (!b || b.in.length < 2) return r;
    function put(kind, f) { r.push({ kind: kind, b: b, p: C.sum(b.in.map(function (p, i) { return C.pscale(p, i ? f : b.k); })) }); }
    var neg = b.k.n < 0, abs = Q(Math.abs(b.k.n), b.k.d);
    if (neg) put('sign', abs);
    if (!C.eq(abs, I)) { put('first', I); if (neg) put('first', Q(-1)); }
    return r;
  }
  function sideVariants(A, i) {
    var out = [{ p: A.p[i], bad: null }];
    A.raw[i].forEach(function (t) {
      badBrackets(t).forEach(function (v) { out.push({ p: C.padd(minus(A.p[i], t.p), v.p), bad: v }); });
    });
    return out;
  }
  function bracketErr(A, v, right) {
    var inner = '(' + C.show(v.b.sum) + ')', k = v.b.k, whole = C.at([k], 0), f = whole.n === -whole.d ? M : C.num(k) + '·';
    if (Math.abs(k.n) === 1 && k.d > 1) f = null;
    var good = C.list(v.b.in.reduce(function (r, p) { return r.concat(C.monos(C.pscale(p, k))); }, []));
    var calc = f ? '<br>' + m(f + inner + ' = ' + good) : '';
    return v.kind === 'sign'
      ? err('Schau dir das Minus vor der Klammer an.', 'Ein Minus vor der Klammer dreht <strong>jedes</strong> Vorzeichen in der Klammer um, nicht nur das erste.' + calc, right)
      : err('Schau dir die Klammer noch einmal an.', 'Der Faktor vor der Klammer gehört zu <strong>jedem</strong> Glied in der Klammer, nicht nur zum ersten.' + calc, right);
  }
  function calcErr(i, term, good, got, right) {
    return err('Der Schritt passt, aber ' + SIDE[i] + ' hast du dich verrechnet.', CAP[i] + ': ' + m(term + ' = ' + good) + ', nicht ' + m(got) + '.', right);
  }
  function plusOp(p, d) { return (zero(p) ? '0' : C.pstr(p)) + ' ' + C.opAdd(C.monos(d)); }
  function verb(d) { return C.monos(d)[0].c.n < 0 ? 'weggenommen' : 'dazugegeben'; }
  function absText(d) { var t = C.monos(d)[0]; return C.pstr(mono(Q(Math.abs(t.c.n), t.c.d), t.k)); }
  // Ist auf Seite i genau ein ganzes Glied verschwunden?
  function gone(A, B, i) {
    var d = minus(B.p[i], A.p[i]);
    return C.monos(d).length === 1 && C.monos(B.p[i]).length < C.monos(A.p[i]).length;
  }

  function oneSide(A, B, i) {
    var j = 1 - i, was = A.p[i], got = B.p[i], d = minus(got, was), k, hit = null;
    sideVariants(A, i).forEach(function (v) { if (v.bad && !hit && same(v.p, got)) hit = v.bad; });
    if (hit) return bracketErr(A, hit, A.p);
    if (merged(was, got)) return mergeErr(was, got, A.p);
    if (messy(A, i) && !gone(A, B, i)) {
      var all = A.raw[i].reduce(function (r, t) { return r.concat(bracket(t) ? bracket(t).in.reduce(function (q, p) { return q.concat(C.monos(C.pscale(p, bracket(t).k))); }, []) : C.monos(t.p)); }, []);
      var bad = [1, 0].filter(function (g) { return !C.eq(C.at(was, g), C.at(got, g)); }).map(function (g) {
        var ts = all.filter(function (t) { return t.k === g; });
        return m((ts.length ? C.list(ts) : '0') + (ts.length > 1 ? ' = ' + C.pstr(mono(C.at(was, g), g)) : '')) + ', nicht ' + m(C.pstr(mono(C.at(got, g), g)));
      });
      return err('Rechne die ' + (i ? 'rechte' : 'linke') + ' Seite noch einmal nach.',
        (anyBracket(A, i) ? 'Ausmultipliziert steht ' + SIDE[i] + ' ' + m(C.list(all)) + '. ' : '') + (bad.length ? 'Beim Zusammenfassen: ' + bad.join(' und ') + '.' : ''), A.p);
    }
    k = C.deg(was) === 1 && factor(was, got);
    if (k && (Math.abs(k.n) === 1 || k.d === 1)) {
      return err('Hast du auf beiden Seiten dasselbe gemacht?', CAP[i] + ' hast du ' + m(opText({ k: k })) + ' gerechnet, ' + SIDE[j] + ' nicht. Was du auf einer Seite machst, musst du auch auf der anderen machen.', apply(A.p, { k: k }));
    }
    if (C.monos(d).length === 1 && (gone(A, B, i) || C.monos(got).length > C.monos(was).length)) {
      return err('Hast du auf beiden Seiten dasselbe gemacht?', CAP[i] + ' hast du ' + m(absText(d)) + ' ' + verb(d) + ', ' + SIDE[j] + ' nicht. Was du auf einer Seite machst, musst du auch auf der anderen machen.', apply(A.p, { add: d }));
    }
    return err('Vergleiche die ' + (i ? 'rechte' : 'linke') + ' Seite mit der Zeile davor.', CAP[j] + ' ist alles gleich geblieben, aber ' + SIDE[i] + ' steht jetzt ' + m(C.pstr(got)) + ' statt ' + m(C.pstr(was)) + '. Vielleicht falsch abgeschrieben?', A.p);
  }

  function scaled(A, B) {
    var i, j, k, r;
    // Nur ein Teil einer Seite wurde multipliziert oder dividiert
    for (i = 0; i < 2; i++) {
      j = 1 - i; k = factor(A.p[i], B.p[i]);
      if (!k || C.eq(k, I)) continue;
      var ts = A.raw[j].length > 1 ? A.raw[j].map(function (t) { return t.p; }) : parts(A.p[j]);
      if (ts.length < 2 || ts.length > 6) continue;
      for (var b = 1; b < (1 << ts.length) - 1; b++) {
        r = C.sum(ts.map(function (p, n) { return b >> n & 1 ? C.pscale(p, k) : p; }));
        if (same(r, B.p[j])) {
          var o = m(opText({ k: k }));
          return err('Hast du wirklich jedes Glied erwischt?', o + ' gilt für <strong>jedes</strong> Glied der Gleichung. ' + CAP[j] + ' hast du ein Glied ausgelassen.', apply(A.p, { k: k }));
        }
      }
    }
    for (i = 0; i < 2; i++) {
      j = 1 - i;
      if (C.deg(A.p[i]) !== 1) continue;
      k = factor(A.p[i], B.p[i]);
      if (!k || C.eq(k, I) || !(Math.abs(k.n) === 1 || k.d === 1 || C.eq(C.at(B.p[i], 1), I))) continue;
      var want = C.pscale(A.p[j], k), got = B.p[j], op = opText({ k: k }), right = apply(A.p, { k: k }), inv = C.div(I, k);
      var wasT = C.monos(A.p[j]).length > 1 ? '(' + C.pstr(A.p[j]) + ')' : C.pstr(A.p[j]), term = wasT + ' ' + op, num = C.deg(A.p[j]) === 0 && C.deg(got) === 0;
      if (same(got, C.pscale(want, Q(-1)))) {
        return err('Schau dir das Vorzeichen an.', (k.n < 0 ? 'Du rechnest mit einer <strong>negativen</strong> Zahl, also dreht sich das Vorzeichen um: ' : 'Das Vorzeichen stimmt nicht: ') + m(term + ' = ' + C.pstr(want)) + ', nicht ' + m(C.pstr(got)) + '.', right);
      }
      if (num && (same(got, [C.add(A.p[j][0], C.neg(inv))]) || same(got, [C.add(A.p[j][0], inv)]))) {
        var plus = C.val(got[0]) > C.val(A.p[j][0]), n = m(C.num(Q(Math.abs(inv.n), inv.d)));
        return err('Welche Rechenart macht die Zahl beim x rückgängig?', 'Zwischen ' + m(C.num(inv)) + ' und x steht ein unsichtbares <strong>Mal</strong>. Das Gegenteil davon ist Dividieren, du hast aber ' + n + (plus ? ' dazugezählt' : ' abgezogen') + '. Richtig: ' + m(term + ' = ' + C.pstr(want)) + '.', right);
      }
      if (same(got, C.pscale(A.p[j], inv))) {
        return err('Schau dir die Rechenart an.', CAP[i] + ' hast du ' + m(op) + ' gerechnet, ' + SIDE[j] + ' aber genau das Gegenteil. Richtig: ' + m(term + ' = ' + C.pstr(want)) + '.', right);
      }
      if (num && A.p[j][0].n && same(got, [C.div(inv, A.p[j][0])])) {
        return err('Was gehört in den Zähler, was in den Nenner?', 'Du hast verkehrt herum dividiert. Richtig: ' + m(term + ' = ' + C.pstr(want)) + ', nicht ' + m(C.pstr(got)) + '.', right);
      }
      return calcErr(j, term, C.pstr(want), C.pstr(got), right);
    }
    return null;
  }

  function diagnose(A, B) {
    var d = [0, 1].map(function (i) { return minus(B.p[i], A.p[i]); }), i, j, r;
    if (zero(d[0]) || zero(d[1])) return oneSide(A, B, zero(d[0]) ? 1 : 0);
    // Glied auf die andere Seite gebracht, Vorzeichen nicht umgedreht
    if (zero(C.padd(d[0], d[1])) && C.monos(d[0]).length === 1) {
      i = gone(A, B, 0) ? 0 : gone(A, B, 1) ? 1 : -1;
      if (i >= 0) {
        j = 1 - i;
        return err('Schau dir das Vorzeichen an.', CAP[i] + ' hast du ' + m(absText(d[i])) + ' ' + verb(d[i]) + ', ' + SIDE[j] + ' aber ' + verb(d[j]) + '. Auf beiden Seiten muss dasselbe passieren: ' + m('| ' + opText({ add: d[i] })), apply(A.p, { add: d[i] }));
      }
    }
    r = scaled(A, B);
    if (r) return r;
    // Auf einer Seite ist ein Glied sauber weg, auf der anderen verrechnet
    for (i = 0; i < 2; i++) {
      if (!gone(A, B, i)) continue;
      j = 1 - i;
      var right = apply(A.p, { add: d[i] });
      if (merged(right[j], B.p[j])) return mergeErr(right[j], B.p[j], right);
      if (C.deg(d[j]) === C.deg(d[i])) return calcErr(j, plusOp(A.p[j], d[i]), C.pstr(right[j]), C.pstr(B.p[j]), right);
    }
    // Mehrere Schritte in einer Zeile: passt das Ergebnis zu einem typischen Fehler?
    var V = [sideVariants(A, 0), sideVariants(A, 1)], hit = null;
    if (typeof B.sol !== 'string') {
      V[0].forEach(function (l) { V[1].forEach(function (q) { if (!hit && (l.bad || q.bad) && sameSol(solve([l.p, q.p]), B.sol)) hit = l.bad || q.bad; }); });
      if (hit) { i = factor(A.p[1], B.p[1]) || factor(A.p[0], B.p[0]); return bracketErr(A, hit, i ? apply(A.p, { k: i }) : A.p); }
      for (i = 0; i < 2 && !hit; i++) parts(A.p[i]).forEach(function (t) {
        var p = []; p[i] = minus(A.p[i], t); p[1 - i] = C.padd(A.p[1 - i], t);
        if (!hit && sameSol(solve(p), B.sol)) hit = { t: t, i: i };
      });
      if (hit) {
        r = { add: C.pscale(hit.t, Q(-1)) };
        return err('Schau dir die Vorzeichen an.', 'Vermutlich ist ' + m(C.pstr(hit.t)) + ' auf die andere Seite gekommen, ohne dass sich das Vorzeichen umgedreht hat. Rechne auf beiden Seiten ' + m(opText(r)) + '.', apply(A.p, r));
      }
    }
    if (A.op) return err('Der Befehl am Rand und die neue Zeile passen nicht zusammen.', 'Rechne ' + m('| ' + opText(A.op)) + ' noch einmal auf beiden Seiten.', apply(A.p, A.op));
    var n = next(A);
    return err('Diese Zeile passt nicht zur Zeile davor.', T.small, n && n.p);
  }

  // ---------- Alle Zeilen prüfen ----------
  // rows: {st: 'start' | 'ok' | 'follow' | 'err' | 'unread', note, tip, why, right}; end: {st, html, tip}
  function rounded(A, B) {
    var c = /^[a-zA-Z]=-?\d+[.,](\d+)$/.exec(B.txt);
    return c && typeof A.sol !== 'string' && typeof B.sol !== 'string' && Math.abs(C.val(A.sol) - C.val(B.sol)) <= 0.5000001 * Math.pow(10, -c[1].length);
  }
  function done(B) {
    for (var i = 0; i < 2; i++) if (B.e[i].t === 'x' && !C.has(B.e[1 - i], 'x')) return true;
    return false;
  }
  function solHtml(s) { return s === 'none' ? 'es gibt keine Lösung, ' + m('L = { }') : s === 'all' ? 'jede Zahl ist eine Lösung, ' + m('L = ℝ') : m('<span class="cx">' + xname + '</span> = ' + C.num(s)); }
  var xname = 'x';
  function check(lines) {
    var rows = [], prev = null, bad = -1, first = null, noteR = '';
    for (var n = 0; n < lines.length; n++) {
      var B, row = { n: n };
      rows.push(row);
      try {
        B = read(lines[n]);
        if (!n) {
          if (B.set || !B.letter) throw 'In der Angabe muss eine Unbekannte vorkommen, zum Beispiel x.';
          if (B.sol === 'hard') throw T.hard;
          xname = B.letter;
        } else if (B.letter && B.letter !== xname) throw T.letter;
      } catch (e) {
        if (typeof e !== 'string') throw e;
        row.st = 'unread'; row.tip = e;
        return { rows: rows, end: { st: 'unread', html: n ? 'Zeile ' + (n + 1) + ' kann ich nicht prüfen.' : 'Diese Angabe kann ich nicht prüfen.' } };
      }
      C.setX(xname);
      if (!n) { row.st = 'start'; first = prev = B; continue; }
      var ok = sameSol(prev.sol, B.sol) && !wrongConst(prev, B), near = !ok && !prev.set && !B.set && rounded(prev, B);
      if (ok || near) {
        row.st = bad < 0 ? 'ok' : 'follow';
        if (near) { row.note = 'gerundet'; noteR = ' Dein Wert ist gerundet.'; }
        else if (!B.set && !prev.set) {
          var s = stepOf(prev, B);
          row.note = s.op ? m('| ' + opText(s.op)) : s.swap ? m('| ' + opText(s.swap)) + ', Seiten getauscht' : s.say;
          if (prev.op && s.op && !apply(prev.p, prev.op).every(function (p, i) { return same(p, B.p[i]); })) row.warn = 'Am Rand steht etwas anderes, als du gerechnet hast: Das war ' + m('| ' + opText(s.op)) + '.';
        }
      } else {
        row.st = 'err';
        if (bad < 0) bad = n;
        var x = prev.set || B.set ? err('Die Lösungsmenge passt nicht zur Zeile davor.', 'Aus der Zeile davor folgt: ' + solHtml(prev.sol) + '.', null) : diagnose(prev, B);
        row.tip = x.tip; row.why = x.why; row.right = x.right ? eqn(x.right) : '';
      }
      prev = B;
    }
    var end, last = prev, fin = last.set || done(last), t;
    if (bad >= 0) end = { st: 'err', html: '<strong>Zeile ' + (bad + 1) + ' stimmt nicht.</strong> ' + (bad > 1 ? 'Bis Zeile ' + bad + ' ist alles richtig.' : 'Hier ist gleich beim ersten Schritt etwas passiert.') };
    else if (lines.length === 1 && !fin) end = { st: 'go', html: 'Die Angabe kann ich lesen. Schreib jetzt deinen ersten Schritt in Zeile 2.' };
    else if (typeof last.sol === 'string' && !last.set && !last.letter) end = { st: 'ok', html: '<strong>Alles richtig!</strong> ' + (last.sol === 'none' ? 'Die letzte Zeile ist nie wahr: ' : 'Die letzte Zeile ist immer wahr: ') + solHtml(last.sol) + '.' };
    else if (fin) {
      end = { st: 'ok', html: '<strong>Alles richtig!</strong> ' + (typeof first.sol === 'string' ? '' : 'Die Lösung ist ' + (noteR ? 'genau ' : '')) + solHtml(first.sol).replace(/^[ej]/, function (c) { return c.toUpperCase(); }) + '.' + noteR };
      if (!last.set && last.e.some(function (e) { return !C.has(e, 'x') && (!C.plain(e) && !(e.t === '+' && e.a.length === 1) || shorten(e)); })) end.html += ' Du kannst die rechte Seite noch ausrechnen oder kürzen.';
    } else end = { st: 'go', html: '<strong>Bis hierher stimmt alles.</strong> Du bist aber noch nicht fertig: x soll allein auf einer Seite stehen.' };
    if (end.st === 'go') { t = next(last); end.tip = t ? t.say : ''; }
    return { rows: rows, end: end };
  }
  // 6/4 lässt sich kürzen, 6/3 ausrechnen
  function shorten(e) {
    if (e.t === '+' && e.a.length === 1) e = e.a[0].e;
    return e.t === '/' && e.a.t === 'n' && e.b.t === 'n' && X.gcd(e.a.v.n, e.b.v.n) > 1;
  }

  // ---------- Seite ----------
  var box = $('rw-rows');
  if (!box) return { check: check };
  var end = $('rw-end'), active = null, LIMIT = 15;
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function inputs() { return Array.prototype.slice.call(box.querySelectorAll('input')); }
  function nice(s) { return s.replace(/-/g, M).replace(/\*/g, '·'); }
  function number() {
    Array.prototype.forEach.call(box.children, function (r, i) {
      r.querySelector('.rw-n').textContent = i ? i + 1 : 'Angabe';
      var inp = r.querySelector('input');
      inp.setAttribute('aria-label', i ? 'Zeile ' + (i + 1) : 'Angabe, Zeile 1');
      inp.placeholder = i ? (i === 1 ? 'dein erster Schritt' : 'nächster Schritt') : 'z. B. 3x + 5 = 11';
      r.querySelector('.rw-del').hidden = !i;
    });
    $('rw-add').disabled = box.children.length >= LIMIT;
  }
  function clearFrom(r) {
    for (; r; r = r.nextElementSibling) { r.className = 'rw-row'; r.querySelector('.rw-st').innerHTML = ''; r.querySelector('.rw-msg').innerHTML = ''; }
    end.innerHTML = ''; end.className = 'rw-end';
  }
  function addRow(text, after) {
    if (box.children.length >= LIMIT) return null;
    var r = mk('li', 'rw-row'), inp = mk('input'), del = mk('button', 'rw-del', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>');
    r.appendChild(mk('span', 'rw-n'));
    inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'off'); inp.enterKeyHint = 'next'; inp.maxLength = 80;
    inp.value = nice(text || '');
    r.appendChild(inp);
    r.appendChild(mk('span', 'rw-st'));
    del.type = 'button'; del.setAttribute('aria-label', 'Zeile löschen'); del.title = 'Zeile löschen';
    r.appendChild(del);
    r.appendChild(mk('div', 'rw-msg'));
    box.insertBefore(r, after ? after.nextElementSibling : null);
    inp.addEventListener('focus', function () { active = inp; });
    inp.addEventListener('input', function () {
      var c = inp.selectionStart, v = nice(inp.value);
      if (v !== inp.value) { inp.value = v; inp.setSelectionRange(c, c); }
      clearFrom(r);
    });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var nx = r.nextElementSibling || (inp.value.trim() && addRow('', r));
        if (nx) nx.querySelector('input').focus();
      } else if (ev.key === 'Backspace' && !inp.value && r.previousElementSibling) { ev.preventDefault(); drop(r); }
      else if (ev.key === 'ArrowUp' && r.previousElementSibling) { ev.preventDefault(); r.previousElementSibling.querySelector('input').focus(); }
      else if (ev.key === 'ArrowDown' && r.nextElementSibling) { ev.preventDefault(); r.nextElementSibling.querySelector('input').focus(); }
    });
    inp.addEventListener('paste', function (ev) {
      var ls = ((ev.clipboardData && ev.clipboardData.getData('text')) || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (ls.length < 2) return;
      ev.preventDefault();
      clearFrom(r);
      inp.value = nice(ls[0]).slice(0, 80);
      var at = r;
      ls.slice(1).forEach(function (l) { at = addRow(l.slice(0, 80), at) || at; });
      at.querySelector('input').focus();
    });
    del.addEventListener('click', function () { drop(r); });
    number();
    return r;
  }
  function drop(r) {
    var p = r.previousElementSibling;
    clearFrom(r);
    box.removeChild(r);
    number();
    p.querySelector('input').focus();
  }
  function fill(lines) {
    box.innerHTML = ''; active = null;
    lines.forEach(function (l) { addRow(l); });
    clearFrom(box.firstElementChild);
  }
  var MARK = { ok: '✓', follow: '✓', err: '✗', unread: '?' };
  var WORD = { ok: 'richtig', follow: 'richtig weitergerechnet', err: 'falsch', unread: 'nicht lesbar' };
  function opener(label, html) {
    var w = mk('div'), b = mk('button', 'chip', label);
    b.type = 'button';
    b.addEventListener('click', function () { w.innerHTML = html; });
    w.appendChild(b);
    return w;
  }
  function run() {
    var used = [];
    inputs().forEach(function (i) { if (i.value.trim()) used.push(i); });
    clearFrom(box.firstElementChild);
    if (!used.length) { end.className = 'rw-end go'; end.textContent = 'Gib zuerst eine Gleichung ein.'; return; }
    var res = check(used.map(function (i) { return i.value; })), seen = false;
    res.rows.forEach(function (x, k) {
      var r = used[k].parentNode, msg = r.querySelector('.rw-msg');
      r.classList.add('is-' + x.st);
      if (MARK[x.st]) {
        var mark = mk('b', '', MARK[x.st]);
        mark.setAttribute('role', 'img'); mark.setAttribute('aria-label', WORD[x.st]);
        r.querySelector('.rw-st').appendChild(mark);
        if (x.note) r.querySelector('.rw-st').appendChild(mk('small', '', x.note));
      }
      if (x.st === 'follow' && !seen) { seen = true; msg.appendChild(mk('p', 'rw-soft', 'Ab hier hast du mit der falschen Zeile richtig weitergerechnet (Folgefehler).')); }
      if (x.warn) msg.appendChild(mk('p', 'rw-soft', x.warn));
      if (x.tip) msg.appendChild(mk('p', '', x.tip));
      if (x.why) msg.appendChild(opener('Erklärung zeigen', '<p>' + x.why + '</p>' + (x.right ? '<p>So wäre die Zeile richtig: <strong>' + x.right + '</strong></p>' : '')));
    });
    end.className = 'rw-end ' + res.end.st;
    end.innerHTML = '<p>' + res.end.html + '</p>';
    if (res.end.tip) end.appendChild(opener('Tipp für den nächsten Schritt', '<p>' + res.end.tip + '</p>'));
  }

  $('rw-check').addEventListener('click', run);
  $('rw-add').addEventListener('click', function () { var r = addRow(''); if (r) r.querySelector('input').focus(); });
  document.querySelectorAll('#rw-keys button').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); // Fokus bleibt im Eingabefeld
    b.addEventListener('click', function () {
      var i = active && box.contains(active) ? active : inputs().pop();
      i.focus();
      i.setRangeText(b.getAttribute('data-k'), i.selectionStart, i.selectionEnd, 'end');
      i.dispatchEvent(new Event('input'));
    });
  });
  document.querySelectorAll('[data-weg]').forEach(function (b) {
    b.addEventListener('click', function () { fill(b.getAttribute('data-weg').split(';')); $('rw-check').scrollIntoView({ block: 'nearest' }); });
  });
  document.querySelectorAll('[data-level]').forEach(function (b) {
    b.addEventListener('click', function () {
      fill([window.GLEICH.GENS[3][+b.getAttribute('data-level')](), '']);
      inputs()[1].focus();
    });
  });
  $('rw-new').addEventListener('click', function () { fill(['', '']); inputs()[0].focus(); });
  fill(box.getAttribute('data-start').split(';'));

  return { check: check };
})();
