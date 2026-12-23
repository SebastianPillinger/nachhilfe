// Serie "Gleichungen" (DE und EN): Gleichungen einlesen, Schritt für Schritt lösen und anzeigen.
// Kann linear, Brüche (auch x im Nenner), quadratisch und Wurzeln. Alles wird mit exakten Brüchen gerechnet.
// Braucht terme.js (DOM-Helfer). Exponential- und Logarithmusgleichungen: gleichungen-logarithmus.js.
//
// Im HTML: data-solve="3x + 5 = 11" füllt ein Element mit dem Rechenweg,
// data-solve-in="id" macht dasselbe live mit einem Eingabefeld (Chips in #id-presets).
window.GLEICH = (function () {
  var X = window.TERM, $ = X.$, sp = X.sp, row = X.row, ri = X.ri, pick = X.pick, EN = X.EN, M = X.M;
  var DIV = EN ? '÷' : ':';
  var T = EN ? {
    empty: 'Please enter an equation, e.g. 3x + 5 = 11.', one: 'An equation needs exactly one equals sign.',
    syntax: 'I can\'t read that. Write it like 3x + 5 = 2(x − 4) or x/2 + 1 = 4.', letters: 'Please use only one unknown, e.g. x.',
    noX: 'There is no unknown in this equation.', big: 'Please use smaller numbers.', div0: 'You can\'t divide by 0.',
    hard: 'This equation is too complicated for this calculator. It handles x and x², fractions and one root per side.',
    expand: 'Expand the brackets:', work: 'Work it out:', collect: 'Combine like terms:', cancel: 'Cancel the denominators:',
    dom: 'Not allowed for x (the denominator would be 0): ', check: 'Check', left: 'left', right: 'right', result: 'Solution',
    none: 'No solution', nonSay: 'This is never true, whatever x is.', all: 'Every number is a solution', allSay: 'This is always true, whatever x is.',
    allBut: 'Every number except the forbidden ones is a solution',
    excluded: 'is not allowed, because a denominator would be 0. This solution is dropped.',
    zero: 'Bring everything to one side:', factor: 'c is missing, so factor out x:', product: 'A product is 0 when one of the factors is 0:',
    formula: 'Solution formula with', disc: 'Under the root:', negDisc: 'The number under the root is negative. There is no real solution.', oneSol: 'The root is 0, so there is only one solution.',
    rootBoth: 'Take the square root, with plus and minus:', negSq: 'A square is never negative. There is no real solution.', only0: 'Only 0 squared gives 0.',
    isolate: 'Get the root on its own:', square: 'Square both sides:', negRoot: 'A root is never negative. So there is no solution.',
    must: 'You squared, so the check is a must:', fake: 'false solution, dropped', domRoot: 'Under the root it must not be negative: ',
    approx: 'with the calculator', undef: 'not defined', x2gone: 'The x² cancel out:'
  } : {
    empty: 'Bitte eine Gleichung eingeben, z. B. 3x + 5 = 11.', one: 'Eine Gleichung braucht genau ein Ist-gleich-Zeichen.',
    syntax: 'Das kann ich nicht lesen. Schreib es zum Beispiel so: 3x + 5 = 2(x − 4) oder x/2 + 1 = 4.', letters: 'Bitte nur eine Unbekannte verwenden, z. B. x.',
    noX: 'In dieser Gleichung kommt keine Unbekannte vor.', big: 'Bitte kleinere Zahlen verwenden.', div0: 'Durch 0 darf man nicht dividieren.',
    hard: 'Diese Gleichung ist für den Rechner zu kompliziert. Er kann x und x², Brüche und eine Wurzel pro Seite.',
    expand: 'Klammern ausmultiplizieren:', work: 'Ausrechnen:', collect: 'Zusammenfassen:', cancel: 'Nenner kürzen:',
    dom: 'Für x verboten (der Nenner wäre 0): ', check: 'Probe', left: 'links', right: 'rechts', result: 'Lösung',
    none: 'Keine Lösung', nonSay: 'Das stimmt nie, egal was x ist.', all: 'Jede Zahl ist eine Lösung', allSay: 'Das stimmt immer, egal was x ist.',
    allBut: 'Jede Zahl außer den verbotenen ist eine Lösung',
    excluded: 'ist verboten, weil ein Nenner 0 wäre. Diese Lösung fällt weg.',
    zero: 'Alles auf eine Seite bringen:', factor: 'Das c fehlt, also x herausheben:', product: 'Ein Produkt ist 0, wenn einer der Faktoren 0 ist:',
    formula: 'Lösungsformel mit', disc: 'Unter der Wurzel:', negDisc: 'Unter der Wurzel steht eine negative Zahl. Es gibt keine reelle Lösung.', oneSol: 'Die Wurzel ist 0, also gibt es nur eine Lösung.',
    rootBoth: 'Wurzel ziehen, mit Plus und Minus:', negSq: 'Ein Quadrat ist nie negativ. Es gibt keine reelle Lösung.', only0: 'Nur 0 zum Quadrat ergibt 0.',
    isolate: 'Wurzel allein auf eine Seite:', square: 'Beide Seiten quadrieren:', negRoot: 'Eine Wurzel ist nie negativ. Also gibt es keine Lösung.',
    must: 'Du hast quadriert, also ist die Probe Pflicht:', fake: 'Scheinlösung, fällt weg', domRoot: 'Unter der Wurzel darf nichts Negatives stehen: ',
    approx: 'mit dem Taschenrechner', undef: 'nicht definiert', x2gone: 'Die x² fallen weg:'
  };

  // ---------- Exakte Brüche {n, d} mit d > 0 ----------
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function Q(n, d) {
    d = d == null ? 1 : d;
    if (d === 0) throw T.div0;
    if (Math.abs(n) > 1e13 || Math.abs(d) > 1e13) throw T.big;
    var g = gcd(n, d) || 1;
    if (d < 0) g = -g;
    return { n: n / g || 0, d: d / g };
  }
  var O = Q(0), I = Q(1);
  function add(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function neg(a) { return Q(-a.n, a.d); }
  function sub(a, b) { return add(a, neg(b)); }
  function mul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function div(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function val(a) { return a.n / a.d; }
  function eq(a, b) { return a.n === b.n && a.d === b.d; }
  function isSq(n) { var r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n; }
  function qroot(a) { return isSq(a.n) && isSq(a.d) ? Q(Math.sqrt(a.n), Math.sqrt(a.d)) : null; }
  function terminating(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }

  // ---------- Zahlen schreiben ----------
  var dec = false, colon = false, X_ = 'x'; // Schreibweise der aktuellen Gleichung
  function round(n, k) { var f = Math.pow(10, k == null ? 4 : k); return Math.round((n + (n < 0 ? -1 : 1) * 1e-11) * f) / f || 0; }
  function fmt(n, k) { var r = round(n, k), s = String(Math.abs(r)); return (r < 0 ? M : '') + (EN ? s : s.replace('.', ',')); }
  function fr(a, b) { return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function rt(s) { return '<span class="rt">√<span>' + s + '</span></span>'; }
  function asDec(a) { return dec && terminating(a.d); }
  function num(a) {
    if (a.d === 1 || asDec(a)) return fmt(val(a), 8);
    return (a.n < 0 ? M : '') + fr(Math.abs(a.n), a.d);
  }
  function par(a) { return a.n < 0 ? '(' + num(a) + ')' : num(a); }
  function xs() { return sp('cx', X_); }
  function pw(k) { return k ? xs() + (k > 1 ? X.sup(k) : '') : ''; }
  // Betrag eines Glieds c·x^k
  function monoAbs(c, k) {
    var a = Math.abs(c.n);
    if (!k || a === 0) return num(Q(a, c.d));
    if (c.d === 1 || asDec(c)) return (a === c.d ? '' : fmt(a / c.d, 8)) + pw(k);
    var top = (a === 1 ? '' : a) + pw(k);
    return colon ? top + ' ' + DIV + ' ' + c.d : fr(top, c.d);
  }
  // Liste von Gliedern [{c, k}]
  function list(ms) {
    if (!ms.length) return '0';
    return ms.map(function (m, i) {
      var s = monoAbs(m.c, m.k);
      return m.c.n < 0 ? (i ? ' ' + M + ' ' : M) + s : (i ? ' + ' : '') + s;
    }).join('');
  }
  // Rechenbefehl am Rand, z. B. "| − 3x"
  function opAdd(ms) { return ms.map(function (m) { return (m.c.n < 0 ? M : '+') + ' ' + monoAbs(m.c, m.k); }).join(' '); }

  // ---------- Polynome [c0, c1, c2, ...] ----------
  function trim(p) { p = p.slice(); while (p.length > 1 && p[p.length - 1].n === 0) p.pop(); return p; }
  function at(p, k) { return p[k] || O; }
  function padd(p, q) { var r = []; for (var i = 0; i < Math.max(p.length, q.length); i++) r.push(add(at(p, i), at(q, i))); return trim(r); }
  function pmul(p, q) {
    var r = [];
    p.forEach(function (a, i) { q.forEach(function (b, j) { r[i + j] = add(r[i + j] || O, mul(a, b)); }); });
    return trim(r);
  }
  function pscale(p, c) { return trim(p.map(function (a) { return mul(a, c); })); }
  function deg(p) { p = trim(p); return p.length - 1; }
  function monos(p) { var r = []; for (var i = p.length - 1; i >= 0; i--) if (p[i].n !== 0) r.push({ c: p[i], k: i }); return r; }
  function pstr(p) { return list(monos(p)); }
  function sum(ps) { return ps.reduce(padd, [O]); }
  // Lineares Polynom ohne gemeinsamen Faktor und mit positivem x: {k: Faktor, p: Polynom}
  function primitive(p) {
    var d = p.reduce(function (a, c) { return lcm(a, c.d); }, 1), g = p.reduce(function (a, c) { return gcd(a, c.n * d / c.d); }, 0);
    var k = Q(at(p, p.length - 1).n < 0 ? -g : g, d);
    return { k: k, p: pscale(p, div(I, k)) };
  }

  // ---------- Einlesen: Text -> Baum ----------
  // Knoten: n Zahl, x Unbekannte, + Summe [{s, e}], * Produkt, / Quotient, ^ Quadrat, r Wurzel
  // loose: auch Zeilen ohne Unbekannte erlauben (Rechenweg-Prüfer)
  function parse(src, loose) {
    var s = String(src).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[·⋅×]/g, '*').replace(/÷/g, ':').replace(/\s+/g, '')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/sqrt|wurzel|root/gi, '√').replace(/(\d),(\d)/g, '$1.$2'), i = 0, letter = null;
    if (!s) throw T.empty;
    var parts = s.split('=');
    if (parts.length !== 2) throw T.one;
    function expr() {
      var a = [], sg = 1;
      if (s[i] === '-' || s[i] === '+') { if (s[i] === '-') sg = -1; i++; }
      a.push({ s: sg, e: term() });
      while (s[i] === '+' || s[i] === '-') { sg = s[i] === '-' ? -1 : 1; i++; a.push({ s: sg, e: term() }); }
      return a.length === 1 && a[0].s > 0 ? a[0].e : { t: '+', a: a };
    }
    function term() {
      var e = factor();
      for (;;) {
        var c = s[i];
        if (c === '/' || c === ':') { i++; e = { t: '/', a: e, b: factor(), st: c }; }
        else if (c === '*' || (c && /[a-zA-Z(√\d]/.test(c))) {
          if (c === '*') i++;
          var f = factor();
          if (e.t === '*') e.a.push(f); else e = { t: '*', a: [e, f] };
        } else return e;
      }
    }
    function factor() {
      var e = primary();
      if (s[i] === '^') {
        if (s[i + 1] !== '2' || /\d/.test(s[i + 2] || '')) throw T.hard;
        i += 2; e = { t: '^', a: e };
      }
      return e;
    }
    function primary() {
      var c = s[i], m;
      if (c === '(') { i++; var e = expr(); if (s[i] !== ')') throw T.syntax; i++; return e; }
      if (c === '√') { i++; return { t: 'r', a: primary() }; }
      if ((m = /^\d+(\.\d+)?/.exec(s.slice(i)))) {
        i += m[0].length;
        var p = (m[1] || '.').length - 1;
        if (m[0].length > 9) throw T.big;
        if (p) dec = true;
        return { t: 'n', v: Q(Math.round(parseFloat(m[0]) * Math.pow(10, p)), Math.pow(10, p)) };
      }
      if (c && /[a-zA-Z]/.test(c)) {
        if (letter && letter !== c) throw T.letters;
        letter = c; i++;
        return { t: 'x' };
      }
      throw T.syntax;
    }
    dec = false;
    var out = parts.map(function (p) { s = p; i = 0; if (!p) throw T.syntax; var e = expr(); if (i < s.length) throw T.syntax; return e; });
    if (!letter && !loose) throw T.noX;
    X_ = letter || 'x';
    out.letter = letter;
    var all = parts.join('');
    colon = all.indexOf(':') >= 0 && all.indexOf('/') < 0;
    return out;
  }

  // ---------- Baum anzeigen; mit v wird x durch eine Zahl ersetzt ----------
  function show(e, v) {
    function atom(n) { return n.t === '+' || (n.t === '/' && n.st === ':') ? '(' + show(n, v) + ')' : n.t === 'x' && v ? par(v) : show(n, v); }
    switch (e.t) {
      case 'n': return num(e.v);
      case 'x': return v ? num(v) : xs();
      case '+': return e.a.map(function (t, i) {
        var h = t.e.t === '+' || (v && t.e.t === 'x' && (i || t.s < 0)) ? atom(t.e) : show(t.e, v);
        return t.s < 0 ? (i ? ' ' + M + ' ' : M) + h : (i ? ' + ' : '') + h;
      }).join('');
      case '*': return e.a.map(function (f, i) {
        var p = e.a[i - 1], x = f.t === 'x' || (f.t === '^' && f.a.t === 'x');
        return (i && !(p.t === 'n' && x && !v) ? '·' : '') + atom(f);
      }).join('');
      case '/': return e.st === ':' ? (e.a.t === '+' ? '(' + show(e.a, v) + ')' : show(e.a, v)) + ' ' + DIV + ' ' + atom(e.b) : fr(show(e.a, v), show(e.b, v));
      case '^': return (e.a.t === 'n' || e.a.t === 'x' ? atom(e.a) : '(' + show(e.a, v) + ')') + '²';
      case 'r': return rt(show(e.a, v));
    }
  }

  // ---------- Baum auswerten ----------
  // exakt mit Bruch v; null, wenn eine Wurzel nicht aufgeht; wirft 'undef' bei 0 im Nenner oder negativer Wurzel
  function exact(e, v) {
    var a, b;
    switch (e.t) {
      case 'n': return e.v;
      case 'x': return v;
      case '+': return e.a.reduce(function (r, t) { var q = exact(t.e, v); return r && q && add(r, t.s < 0 ? neg(q) : q); }, O);
      case '*': return e.a.reduce(function (r, f) { var q = exact(f, v); return r && q && mul(r, q); }, I);
      case '/': a = exact(e.a, v); b = exact(e.b, v); if (b && b.n === 0) throw 'undef'; return a && b && div(a, b);
      case '^': a = exact(e.a, v); return a && mul(a, a);
      case 'r': a = exact(e.a, v); if (a && a.n < 0) throw 'undef'; return a && qroot(a);
    }
  }
  function approx(e, x) {
    switch (e.t) {
      case 'n': return val(e.v);
      case 'x': return x;
      case '+': return e.a.reduce(function (r, t) { return r + t.s * approx(t.e, x); }, 0);
      case '*': return e.a.reduce(function (r, f) { return r * approx(f, x); }, 1);
      case '/': return approx(e.a, x) / approx(e.b, x);
      case '^': return Math.pow(approx(e.a, x), 2);
      case 'r': return Math.sqrt(approx(e.a, x));
    }
  }
  // als Bruch zweier Polynome {n, d}
  function ratio(e) {
    var a, b;
    switch (e.t) {
      case 'n': return { n: [e.v], d: [I] };
      case 'x': return { n: [O, I], d: [I] };
      case '+': return e.a.reduce(function (r, t) {
        b = ratio(t.e);
        var same = JSON.stringify(r.d) === JSON.stringify(b.d), s = pscale(b.n, Q(t.s));
        return same ? { n: padd(r.n, s), d: r.d } : { n: padd(pmul(r.n, b.d), pmul(s, r.d)), d: pmul(r.d, b.d) };
      }, { n: [O], d: [I] });
      case '*': return e.a.reduce(function (r, f) { b = ratio(f); return { n: pmul(r.n, b.n), d: pmul(r.d, b.d) }; }, { n: [I], d: [I] });
      case '/': a = ratio(e.a); b = ratio(e.b); if (deg(b.n) === 0 && b.n[0].n === 0) throw T.div0; return { n: pmul(a.n, b.d), d: pmul(a.d, b.n) };
      case '^': a = ratio(e.a); return { n: pmul(a.n, a.n), d: pmul(a.d, a.d) };
      case 'r': throw T.hard;
    }
  }
  function has(e, t) {
    if (e.t === t) return true;
    if (e.t === '+') return e.a.some(function (x) { return has(x.e, t); });
    if (e.t === '*') return e.a.some(function (x) { return has(x, t); });
    if (e.t === '/') return has(e.a, t) || has(e.b, t);
    return e.a && typeof e.a === 'object' ? has(e.a, t) : false;
  }
  function xInDen(e) {
    if (e.t === '+') return e.a.some(function (x) { return xInDen(x.e); });
    if (e.t === '*') return e.a.some(xInDen);
    if (e.t === '/') return has(e.b, 'x') || xInDen(e.a);
    return e.t === '^' || e.t === 'r' ? xInDen(e.a) : false;
  }
  function terms(e) { return e.t === '+' ? e.a : [{ s: 1, e: e }]; }
  // Ein Glied, an dem nichts auszurechnen ist (5, 3x, 2x/3, x : 4, 3x²)
  function plain(e) {
    function n(q) { return q.t === 'n'; }
    function v(q) { return q.t === 'x' || (q.t === '^' && q.a.t === 'x'); }
    function top(q) { return n(q) || v(q) || (q.t === '*' && q.a.length === 2 && n(q.a[0]) && v(q.a[1])); }
    return top(e) || (e.t === '/' && top(e.a) && n(e.b)) || (e.t === '*' && e.a.length === 2 && e.a[0].t === '/' && n(e.a[0].a) && n(e.a[0].b) && v(e.a[1]));
  }

  // ---------- Rechenweg sammeln ----------
  function Steps() { this.h = []; this.last = null; }
  Steps.prototype.eq = function (l, r, note) {
    if (this.last && this.last.l === l && this.last.r === r) return this;
    if (note) this.h.push('<span class="en">' + note + '</span>');
    this.last = { l: l, r: r, o: '' };
    this.h.push(this.last);
    return this;
  };
  Steps.prototype.op = function (o) { this.last.o = o; return this; };
  Steps.prototype.say = function (s, cls) { this.h.push('<span class="en' + (cls ? ' ' + cls : '') + '">' + s + '</span>'); return this; };
  Steps.prototype.html = function () {
    return '<div class="eqs">' + this.h.map(function (e) {
      return typeof e === 'string' ? e : '<span class="el">' + e.l + '</span><span class="ee">' + (e.r.indexOf('≈ ') ? '=' : '≈') + '</span><span class="ero"><span class="er">' + e.r.replace(/^≈ /, '') + '</span><span class="eo">' + (e.o ? '| ' + e.o : '') + '</span></span>';
    }).join('') + '</div>';
  };
  function opMul(c) { return '· ' + par(c); }
  function opDiv(c) { return DIV + ' ' + par(c); }

  // Lösungen: Liste {v: Bruch oder null, f: Kommazahl, h: Schreibweise}, dazu 'none' und 'all'
  function sol(v) { return { v: v, f: val(v), h: num(v) }; }

  // ---------- Linear: L und R höchstens Grad 1 ----------
  function linear(st, L, R, opt) {
    var a = at(L, 1), b = at(L, 0), c = at(R, 1), d = at(R, 0);
    st.eq(pstr([b, a]), pstr([d, c]));
    // x auf eine Seite: das kleinere x wegnehmen, dann bleibt es positiv
    if (a.n && c.n) {
      var left = val(a) >= val(c), t = left ? c : a;
      st.op(opAdd([{ c: neg(t), k: 1 }]));
      a = sub(a, t); c = sub(c, t);
      st.eq(pstr([b, a]), pstr([d, c]));
    }
    if (!a.n && !c.n) {
      var same = eq(b, d);
      st.say(same ? T.allSay : T.nonSay);
      return same ? 'all' : 'none';
    }
    // In Teil 1 noch ohne Division: −x auf die andere Seite bringen
    if (opt.plusX && (a.n === -a.d || c.n === -c.d)) {
      st.op('+ ' + xs());
      if (a.n) { a = O; c = I; } else { c = O; a = I; }
      st.eq(pstr([b, a]), pstr([d, c]));
    }
    var onL = !!a.n, k = onL ? a : c, own = onL ? b : d, other = onL ? d : b;
    function put(kk, oo, ot) { var x = pstr([oo, kk]), y = num(ot); return onL ? st.eq(x, y) : st.eq(y, x); }
    if (own.n) { st.op(opAdd([{ c: neg(own), k: 0 }])); other = sub(other, own); own = O; put(k, own, other); }
    if (k.d !== 1 && !asDec(k)) {
      var m = Math.abs(k.n) === 1 ? Q(k.n * k.d) : Q(k.d);
      st.op(opMul(m)); k = mul(k, m); other = mul(other, m); put(k, O, other);
    }
    if (!eq(k, I)) { st.op(opDiv(k)); other = div(other, k); k = I; put(k, O, other); }
    return [sol(other)];
  }

  // ---------- x² = v und (x + e)² = v ----------
  function rootStep(st, inner, v, lin) {
    if (v.n < 0) { st.say(T.negSq); return 'none'; }
    if (!v.n) { st.say(T.only0); st.eq(inner, '0'); return linSols(st, lin, [O]); }
    var r = qroot(v), h = r ? num(r) : rt(num(v));
    st.op('√').say(T.rootBoth).eq(inner, '±' + h);
    if (r) return linSols(st, lin, [r, neg(r)]);
    if (eq(at(lin, 1), I) && !at(lin, 0).n) return [1, -1].map(function (s) { return { v: null, f: s * Math.sqrt(val(v)), h: (s < 0 ? M : '') + h }; });
    var e = at(lin, 0), k = at(lin, 1);
    return [1, -1].map(function (s) {
      var top = (e.n ? num(neg(e)) : '') + (s < 0 ? ' ' + M + ' ' : ' + ') + h;
      return { v: null, f: (s * Math.sqrt(val(v)) - val(e)) / val(k), h: eq(k, I) ? top : fr(top, num(k)) };
    });
  }
  function linSols(st, lin, rs) {
    var seen = rs.map(function (r) { return div(sub(r, at(lin, 0)), at(lin, 1)); });
    if (at(lin, 0).n || !eq(at(lin, 1), I)) st.say(rs.map(function (r, i) {
      return '<span class="m">' + pstr(lin) + ' = ' + num(r) + ' → ' + xs() + (rs.length > 1 ? sb(i + 1) : '') + ' = ' + num(seen[i]) + '</span>';
    }).join('<br>'), 'case');
    return seen.map(sol);
  }
  function sb(i) { return '<sub>' + i + '</sub>'; }

  // ---------- Quadratisch: a·x² + b·x + c = 0 ----------
  function formulaSteps(st, a, b, c) {
    st.say(T.formula + ' <span class="m">a = ' + num(a) + '</span>, <span class="m">b = ' + num(b) + '</span>, <span class="m">c = ' + num(c) + '</span>:');
    var D = sub(mul(b, b), mul(Q(4), mul(a, c))), a2 = mul(Q(2), a), mb = neg(b);
    function x12(h) { st.say('<span class="m">' + xs() + '<sub>1,2</sub> = ' + h + '</span>', 'case'); }
    x12(fr((b.n < 0 ? M + '(' + num(b) + ')' : num(mb)) + ' ± ' + rt(par(b) + '² ' + M + ' 4·' + par(a) + '·' + par(c)), '2·' + par(a)));
    x12(fr(num(mb) + ' ± ' + rt(num(D)), num(a2)));
    if (D.n < 0) { st.say(T.negDisc); return 'none'; }
    if (!D.n) { st.say(T.oneSol); return [sol(div(mb, a2))]; }
    var r = qroot(D);
    if (r) {
      x12(fr(num(mb) + ' ± ' + num(r), num(a2)));
      return [r, neg(r)].map(function (q, i) {
        var s = div(add(mb, q), a2);
        st.say('<span class="m">' + xs() + sb(i + 1) + ' = ' + fr(num(mb) + (i ? ' ' + M + ' ' : ' + ') + num(r), num(a2)) + ' = ' + num(s) + '</span>', 'case');
        return sol(s);
      });
    }
    return [1, -1].map(function (s) { return { v: null, f: (val(mb) + s * Math.sqrt(val(D))) / val(a2), h: fr(num(mb) + (s < 0 ? ' ' + M + ' ' : ' + ') + rt(num(D)), num(a2)) }; });
  }
  function quadratic(st, L, R) {
    var P = padd(L, pscale(R, Q(-1))), a = at(P, 2), b = at(P, 1), c = at(P, 0), f;
    st.eq(pstr(L), pstr(R));
    if (!b.n) {
      // Nur x²: x² allein auf eine Seite
      var both = at(L, 2).n && at(R, 2).n, move = [];
      var onL = at(R, 2).n === 0 || (both && val(at(L, 2)) >= val(at(R, 2))), A = onL ? L : R, B = onL ? R : L;
      if (at(B, 2).n) move.push({ c: neg(at(B, 2)), k: 2 });
      if (at(A, 1).n) move.push({ c: neg(at(A, 1)), k: 1 });
      if (at(A, 0).n) move.push({ c: neg(at(A, 0)), k: 0 });
      var k = sub(at(A, 2), at(B, 2)), v = sub(at(B, 0), at(A, 0));
      function put() { var x = list([{ c: k, k: 2 }]); return onL ? st.eq(x, num(v)) : st.eq(num(v), x); }
      if (move.length) st.op(opAdd(move));
      put();
      if (k.d !== 1 && !asDec(k)) { st.op(opMul(Q(k.d))); v = mul(v, Q(k.d)); k = mul(k, Q(k.d)); put(); }
      if (!eq(k, I)) { st.op(opDiv(k)); v = div(v, k); k = I; put(); }
      return rootStep(st, xs(), v, [O, I]);
    }
    // Alles dorthin bringen, wo mehr x² sind, dann bleibt a positiv
    var turn = a.n < 0 && monos(R).length > 0, away = turn ? L : R;
    if (turn) { P = pscale(P, Q(-1)); a = neg(a); b = neg(b); c = neg(c); }
    function zero(h, note) { return turn ? st.eq('0', h, note) : st.eq(h, '0', note); }
    if (monos(away).length) {
      st.op(opAdd(monos(pscale(away, Q(-1)))));
      zero(pstr(P), T.zero);
    }
    f = primitive(P);
    if (!eq(f.k, I) && !dec) {
      st.op(f.k.n === f.k.d * -1 || f.k.d === 1 ? opDiv(f.k) : opMul(div(I, f.k)));
      P = f.p; zero(pstr(P)); a = at(P, 2); b = at(P, 1); c = at(P, 0);
    }
    if (!c.n) {
      zero(xs() + '·(' + pstr([b, a]) + ')', T.factor);
      var z = div(neg(b), a);
      st.say(T.product);
      st.say('<span class="m">' + xs() + sb(1) + ' = 0</span><br><span class="m">' + pstr([b, a]) + ' = 0 → ' + xs() + sb(2) + ' = ' + num(z) + '</span>', 'case');
      return [sol(O), sol(z)];
    }
    return formulaSteps(st, a, b, c);
  }
  function polySolve(st, L, R, opt) {
    L = trim(L); R = trim(R);
    var P = padd(L, pscale(R, Q(-1)));
    if (deg(P) > 2) throw T.hard;
    if (deg(P) === 2) return quadratic(st, L, R);
    if (deg(L) > 1) {
      st.eq(pstr(L), pstr(R));
      var hi = [];
      for (var i = deg(L); i > 1; i--) if (at(L, i).n) hi.push({ c: neg(at(L, i)), k: i });
      st.op(opAdd(hi));
      L = trim(L.slice(0, 2)); R = trim(R.slice(0, 2));
      st.eq(pstr(L), pstr(R), T.x2gone);
    }
    return linear(st, L, R, opt);
  }

  // ---------- Nenner: in Zahl und lineare Faktoren zerlegen ----------
  function denominator(p) {
    p = trim(p);
    if (deg(p) === 0) return { k: p[0], f: [] };
    var m = primitive(p);
    if (deg(p) === 1) return { k: m.k, f: [m.p] };
    if (deg(p) > 2) throw T.hard;
    var a = at(m.p, 2), b = at(m.p, 1), r = qroot(sub(mul(b, b), mul(Q(4), mul(a, at(m.p, 0)))));
    if (!r) throw T.hard;
    var fs = [r, neg(r)].map(function (q) { return primitive([div(sub(b, q), mul(Q(2), a)), I]).p; });
    return { k: div(at(p, 2), mul(at(fs[0], 1), at(fs[1], 1))), f: fs };
  }
  function countOf(fs, key) { return fs.filter(function (f) { return JSON.stringify(f) === key; }).length; }
  // Ganze Gleichung mal gemeinsamer Nenner
  function clearFractions(st, sides) {
    var hn = 1, need = {}, bad = [], all = sides.map(function (ts) {
      return ts.map(function (t) {
        var e = t.e, n, d, html;
        if (e.t === '/' && ratio(e.a).d.length === 1 && eq(ratio(e.a).d[0], I) && deg(ratio(e.b).d) === 0) {
          n = ratio(e.a).n; d = denominator(pmul(ratio(e.b).n, [div(I, ratio(e.b).d[0])]));
          html = show(e.a);
        } else {
          var r = ratio(e); n = r.n; d = denominator(r.d);
        }
        // Zahl im Nenner soll ganz sein, Zähler auch
        var q = n.reduce(function (a, c) { return lcm(a, c.d); }, 1), kk = mul(d.k, Q(q));
        if (q > 1 || kk.d > 1) { n = pscale(n, Q(q * kk.d)); kk = Q(kk.n); html = null; }
        if (!html) html = pstr(n);
        hn = lcm(hn, kk.n);
        d.f.forEach(function (f) {
          var key = JSON.stringify(f);
          need[key] = Math.max(need[key] || 0, countOf(d.f, key));
          var z = div(neg(at(f, 0)), at(f, 1));
          if (!bad.some(function (b) { return eq(b, z); })) bad.push(z);
        });
        return { s: t.s, n: n, k: kk, f: d.f, html: html, single: monos(n).length < 2, one: deg(n) === 0 && eq(n[0], I) };
      });
    });
    var keys = Object.keys(need), names = [];
    keys.forEach(function (k) { for (var i = 0; i < need[k]; i++) names.push(JSON.parse(k)); });
    function wrap(f, alone) { return monos(f).length > 1 && !alone ? '(' + pstr(f) + ')' : pstr(f); }
    if (bad.length) st.say(T.dom + bad.map(function (b) { return '<span class="m">' + xs() + ' = ' + num(b) + '</span>'; }).join(', ') + ' → <span class="m">D = ℝ \\ {' + bad.map(num).join('; ') + '}</span>');
    var total = (hn > 1 || !names.length ? [String(hn)] : []).concat(names.map(function (f) { return wrap(f); }));
    st.op('· ' + total.join('·').replace(/^(\d+)·(<span class="cx">)/, '$1$2'));
    var polys = all.map(function (ts) {
      var h = '';
      var ps = ts.map(function (t, i) {
        var k = Q(hn, t.k.n), left = keys.slice().reduce(function (r, key) {
          for (var j = countOf(t.f, key); j < need[key]; j++) r.push(JSON.parse(key));
          return r;
        }, []);
        var s = t.s * (k.n < 0 ? -1 : 1), ka = Q(Math.abs(k.n)), p = pscale(t.n, Q(s * ka.n)), bits = [];
        left.forEach(function (f) { p = pmul(p, f); });
        if (ka.n !== 1) bits.push(num(ka));
        var plus = t.single && !(monos(t.n)[0] && monos(t.n)[0].c.n < 0), number = plus && deg(t.n) === 0 && left.length > 0;
        if (number && !t.one) bits.push(t.html); // Zahlen nach vorne
        left.forEach(function (f) { bits.push(wrap(f)); });
        if (!(number || t.one) || !bits.length) bits.push(plus || (!bits.length && s > 0 && !i) ? t.html : '(' + t.html + ')');
        if (bits.length > 1 && /^\d+$/.test(bits[0]) && bits[1] === xs()) bits.splice(0, 2, bits[0] + bits[1]);
        h += (s < 0 ? (i ? ' ' + M + ' ' : M) : i ? ' + ' : '') + bits.join('·');
        return p;
      });
      return { h: h, ps: ps };
    });
    st.eq(polys[0].h, polys[1].h, T.cancel);
    return { polys: polys.map(function (p) { return p.ps; }), bad: bad };
  }
  function expandAndSolve(st, polys, opt) {
    var ex = polys.map(function (ps) { return ps.reduce(function (r, p) { return r.concat(monos(p)); }, []); });
    var S = polys.map(sum);
    st.eq(list(ex[0]), list(ex[1]), (st.last.l + st.last.r).indexOf('(') >= 0 ? T.expand : T.work);
    if (ex.some(function (e, i) { return e.length > monos(S[i]).length; })) st.eq(pstr(S[0]), pstr(S[1]), T.collect);
    else st.last = proxy(st.last, pstr(S[0]), pstr(S[1]));
    return polySolve(st, S[0], S[1], opt);
  }

  // ---------- Wurzelgleichungen ----------
  // Glied zerlegen in Zahl mal Wurzel, z. B. 2·√(x + 1)
  function rootTerm(t) {
    var e = t.e, k = Q(t.s), r = null;
    function walk(n) {
      if (n.t === 'r') { if (r) throw T.hard; r = n.a; }
      else if (n.t === '*') n.a.forEach(walk);
      else if (n.t === '/' && !has(n.b, 'r') && !has(n.b, 'x')) { walk(n.a); k = div(k, exact(n.b, O)); }
      else if (!has(n, 'x') && !has(n, 'r')) k = mul(k, exact(n, O));
      else throw T.hard;
    }
    walk(e);
    var p = ratio(r);
    if (deg(p.d) > 0) throw T.hard;
    return { k: k, p: pscale(p.n, div(I, p.d[0])) };
  }
  function kRoot(t) { var a = Q(Math.abs(t.k.n), t.k.d); return (t.k.n < 0 ? M : '') + (eq(a, I) ? '' : num(a) + '·') + rt(pstr(t.p)); }
  function rootEquation(st, sides) {
    var roots = [], rest = sides.map(function (ts, i) {
      return sum(ts.map(function (t) {
        if (has(t.e, 'r') && has(t.e, 'x')) { var r = rootTerm(t); r.side = i; roots.push(r); return [O]; }
        if (has(t.e, 'r')) throw T.hard;
        var q = ratio(t.e);
        if (deg(q.d) > 0) throw T.hard;
        return pscale(q.n, div(Q(t.s), q.d[0]));
      }));
    });
    if (roots.length > 2) throw T.hard;
    roots.forEach(function (r) {
      if (deg(r.p) === 1) {
        var z = div(neg(at(r.p, 0)), at(r.p, 1));
        st.say(T.domRoot + '<span class="m">' + xs() + (at(r.p, 1).n > 0 ? ' ≥ ' : ' ≤ ') + num(z) + '</span>');
      }
    });
    var A = roots[0], B = roots[1], S;
    if (B) {
      if (A.side === B.side || monos(rest[0]).length || monos(rest[1]).length) throw T.hard;
      if (A.side) { S = A; A = B; B = S; }
      st.op('( )²');
      S = [pscale(A.p, mul(A.k, A.k)), pscale(B.p, mul(B.k, B.k))];
      function sq(t) { var k2 = mul(t.k, t.k); return eq(k2, I) ? pstr(t.p) : num(k2) + '·(' + pstr(t.p) + ')'; }
      st.eq(sq(A), sq(B), T.square);
      return expandAndSolve(st, [[S[0]], [S[1]]], {});
    }
    var onL = !A.side, own = rest[A.side], other = rest[1 - A.side];
    function put(note) { return onL ? st.eq(kRoot(A), pstr(other), note) : st.eq(pstr(other), kRoot(A), note); }
    if (monos(own).length) { st.op(opAdd(monos(pscale(own, Q(-1))))); other = padd(other, pscale(own, Q(-1))); put(T.isolate); }
    if (!eq(A.k, I)) {
      if (Math.abs(A.k.n) === 1 && A.k.d !== 1) { st.op(opMul(div(I, A.k))); }
      else st.op(opDiv(A.k));
      other = pscale(other, div(I, A.k)); A.k = I; put(monos(own).length ? '' : T.isolate);
    }
    if (deg(other) === 0 && other[0].n < 0) { st.say(T.negRoot); return 'none'; }
    if (deg(other) > 1) throw T.hard;
    st.op('( )²');
    var q = deg(other) ? (monos(other).length === 1 && eq(at(other, 1), I) ? xs() : '(' + pstr(other) + ')') + '²' : num(other[0]) + '²', r2 = pmul(other, other);
    onL ? st.eq(pstr(A.p), q, T.square) : st.eq(q, pstr(A.p), T.square);
    onL ? st.eq(pstr(A.p), pstr(r2)) : st.eq(pstr(r2), pstr(A.p));
    return onL ? polySolve(st, A.p, r2, {}) : polySolve(st, r2, A.p, {});
  }

  // ---------- Probe ----------
  function test(sides, s) {
    var v = null, bad = false, f = [];
    try { v = s.v && sides.map(function (e) { return exact(e, s.v); }); } catch (e) { if (e !== 'undef') throw e; bad = true; }
    if (!bad) f = sides.map(function (e) { return approx(e, s.f); });
    var ok = !bad && (v && v[0] && v[1] ? eq(v[0], v[1]) : Math.abs(f[0] - f[1]) < 1e-7 * (1 + Math.abs(f[0])));
    function side(i) {
      if (s.v) {
        var h = show(sides[i], s.v), w = bad ? T.undef : v[i] ? num(v[i]) : null;
        if (w === null) return h + ' ≈ ' + fmt(f[i], 3);
        return h === w ? h : h + ' = ' + w;
      }
      return '≈ ' + fmt(f[i], 3);
    }
    var many = s.v ? '' : ' (' + T.approx + ')';
    return { ok: ok, h: '<span class="m">' + T.left + ': ' + side(0) + '</span><span class="gap2"></span><span class="m">' + T.right + ': ' + side(1) + ' ' + (ok ? sp('p2', '✓') : sp('flip', '✗')) + '</span>' + many };
  }
  function solText(s, i, n) {
    var tail = !s.v ? ' ≈ ' + fmt(s.f, 3) : s.v.d !== 1 && !asDec(s.v) ? (terminating(s.v.d) && round(s.f, 4) === s.f ? ' = ' : ' ≈ ') + fmt(s.f, terminating(s.v.d) ? 4 : 3) : '';
    return '<span class="m">' + xs() + (n > 1 ? sb(i + 1) : '') + ' = ' + s.h + tail + '</span>';
  }

  // ---------- Alles zusammen ----------
  function solve(src, opt) {
    opt = opt || {};
    try {
      var sides = parse(src), st = new Steps(), ts = sides.map(terms), out, bad = [], squared = false;
      st.eq(show(sides[0]), show(sides[1]));
      var withX = [];
      ts.forEach(function (list, i) { list.forEach(function (t) { if (has(t.e, 'x')) withX.push({ t: t, side: i }); }); });
      var rooted = sides.some(function (e) { return has(e, 'r'); }), den = sides.some(xInDen);
      var one = withX.length === 1 ? withX[0] : null, zeroR = !has(sides[1], 'x') && !has(sides[1], 'r') && exact(sides[1], O).n === 0;
      var sqF = one && !rooted && !den && squareForm(one.t);
      if (rooted) { squared = true; out = rootEquation(st, ts); }
      else if (sqF) out = solveSquare(st, ts, one, sqF);
      else if (one && zeroR && !one.side && ts[0].length === 1 && one.t.e.t === '*' && factors(one.t.e)) out = productZero(st, factors(one.t.e));
      else {
        var isPlain = ts.every(function (l) { return l.every(function (t) { return plain(t.e); }); });
        var polys, frac = false;
        if (!den) {
          polys = ts.map(function (l) { return l.map(function (t) { var r = ratio(t.e); return pscale(r.n, div(Q(t.s), r.d[0])); }); });
          frac = polys.some(function (l) { return l.some(function (p) { return p.some(function (c) { return !asDec(c) && c.d > 1; }); }); }) ||
            ts.some(function (l) { return l.some(function (t) { return t.e.t === '/' && !plain(t.e) && !dec; }); });
        }
        if (den || (frac && !(one && isPlain))) {
          var cl = clearFractions(st, ts); bad = cl.bad;
          out = expandAndSolve(st, cl.polys, opt);
        } else if (isPlain) {
          var S = polys.map(sum), more = polys.some(function (l, i) { return l.length > Math.max(1, monos(S[i]).length); });
          if (more) st.eq(pstr(S[0]), pstr(S[1]), T.collect);
          else st.last = proxy(st.h[0], pstr(S[0]), pstr(S[1]));
          out = polySolve(st, S[0], S[1], opt);
        } else out = expandAndSolve(st, polys, opt);
      }
      return finish(st, sides, out, bad, squared);
    } catch (e) {
      if (typeof e !== 'string') throw e;
      return { err: e === 'undef' ? T.div0 : e, html: '<p class="warn">' + (e === 'undef' ? T.div0 : e) + '</p>' };
    }
  }
  // Die erste Zeile steht schon so da, wie sie eingegeben wurde (z. B. "3 + x"). Sie soll nicht
  // umsortiert noch einmal kommen, der Rechenbefehl gehört aber trotzdem an diese Zeile.
  function proxy(shown, l, r) {
    return { l: l, r: r, set o(v) { shown.o = v; } };
  }
  function squareForm(t) {
    var k = Q(t.s), sq = null, ok = true;
    (t.e.t === '*' ? t.e.a : [t.e]).forEach(function (f) {
      if (f.t === '^' && f.a.t === '+' && has(f.a, 'x') && !sq) sq = f; else if (!has(f, 'x')) k = mul(k, exact(f, O)); else ok = false;
    });
    if (!ok || !sq) return null;
    var p = ratio(sq.a);
    return deg(p.n) === 1 && deg(p.d) === 0 ? { k: k, lin: pscale(p.n, div(I, p.d[0])) } : null;
  }
  function solveSquare(st, ts, one, f) {
    var own = O, other = O, k = f.k, onL = !one.side;
    ts.forEach(function (l, i) { l.forEach(function (t) { if (t === one.t) return; var v = mul(exact(t.e, O), Q(t.s)); if (i === one.side) own = add(own, v); else other = add(other, v); }); });
    function put() {
      var s = (k.n < 0 ? M : '') + (Math.abs(val(k)) === 1 ? '' : num(Q(Math.abs(k.n), k.d)) + '·') + '(' + pstr(f.lin) + ')²';
      return onL ? st.eq(s, num(other)) : st.eq(num(other), s);
    }
    if (own.n) { st.op(opAdd([{ c: neg(own), k: 0 }])); other = sub(other, own); put(); }
    if (!eq(k, I)) { st.op(Math.abs(k.n) === 1 && k.d > 1 ? opMul(div(I, k)) : opDiv(k)); other = div(other, k); k = I; put(); }
    return rootStep(st, pstr(f.lin), other, f.lin);
  }
  function factors(e) {
    var r = [], ok = true;
    e.a.forEach(function (f) {
      if (!has(f, 'x')) { if (exact(f, O).n === 0) ok = false; return; }
      var p; try { p = ratio(f.t === '^' ? f.a : f); } catch (x) { ok = false; return; }
      if (deg(p.n) !== 1 || deg(p.d)) ok = false; else r.push(pscale(p.n, div(I, p.d[0])));
    });
    return ok && r.length > 1 ? r : null;
  }
  function productZero(st, fs) {
    var zs = [];
    fs.forEach(function (f) { var z = div(neg(at(f, 0)), at(f, 1)); if (!zs.some(function (y) { return eq(y, z); })) zs.push(z); });
    st.say(T.product);
    st.say(fs.map(function (f, i) { return '<span class="m">' + pstr(f) + ' = 0' + (at(f, 0).n || !eq(at(f, 1), I) ? ' → ' + xs() + (zs.length === fs.length ? sb(i + 1) : '') + ' = ' + num(div(neg(at(f, 0)), at(f, 1))) : '') + '</span>'; }).join('<br>'), 'case');
    return zs.map(sol);
  }
  function setText(l) { return '<span class="m">L = {' + (l.length ? l.map(function (s) { return s.h; }).join(EN ? ', ' : '; ') : ' ') + '}</span>'; }
  function finish(st, sides, out, bad, squared) {
    var h = st.html(), good = [];
    if (out === 'all') return { sols: 'all', html: h + row('<b>' + (bad.length ? T.allBut : T.all) + ': ' + (bad.length ? '<span class="m">L = ℝ \\ {' + bad.map(num).join('; ') + '}</span>' : 'L = ℝ') + '</b>', 'res') };
    if (out !== 'none') {
      var many = out.length;
      if (squared) h += row(T.must, 'hint');
      out.forEach(function (s, i) {
        var forb = s.v && bad.some(function (b) { return eq(b, s.v); }), t;
        if (forb) { h += row(solText(s, i, many) + ' ' + T.excluded, 'note'); return; }
        t = test(sides, s);
        if (t.ok) good.push(s);
        h += row((squared || many > 1 ? solText(s, i, many) : T.check) + ': ' + t.h + (squared && !t.ok ? ' ' + sp('flip', T.fake) : ''), 'probe');
      });
      if (!squared && good.length + out.filter(function (s) { return s.v && bad.some(function (b) { return eq(b, s.v); }); }).length !== out.length) throw new Error('Probe: ' + JSON.stringify(out));
    }
    h += row('<b>' + (good.length ? T.result + ': ' + sp('p2', good.map(function (s, i) { return solText(s, i, good.length); }).join(', ')) + '<span class="gap2"></span>' : T.none + ': ') + setText(good) + '</b>', 'res');
    return { sols: good, html: h };
  }

  // ---------- Verbinden mit der Seite ----------
  function options() { return { plusX: document.body.getAttribute('data-teil') === '1' }; }
  document.querySelectorAll('[data-solve]').forEach(function (b) { b.innerHTML = solve(b.getAttribute('data-solve'), options()).html; });
  document.querySelectorAll('[data-solve-in]').forEach(function (b) {
    var id = b.getAttribute('data-solve-in'), inp = $(id);
    function run() { b.innerHTML = solve(inp.value, options()).html; }
    inp.addEventListener('input', run);
    document.querySelectorAll('#' + id + '-presets .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.hasAttribute('data-ins')) { inp.setRangeText(c.getAttribute('data-ins'), inp.selectionStart, inp.selectionEnd, 'end'); inp.focus(); } else inp.value = c.textContent;
        run();
      });
    });
    run();
  });

  // ---------- Übungen ----------
  // #gl-ex mit Stufen in #gl-ex-seg; gens = eine Funktion pro Stufe, liefert die Gleichung als Text
  function segment(id, cb) {
    var bs = document.querySelectorAll('#' + id + ' button');
    bs.forEach(function (b, i) { b.addEventListener('click', function () { bs.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); cb(i); }); });
  }
  function practice(gens, solver) {
    if (!gens.length || !$('gl-ex-q')) return;
    var level = 0, last = '';
    solver = solver || function (s) { var r = solve(s, options()); return { q: showEq(s), html: r.html }; };
    function next() {
      var s;
      do { s = gens[level](); } while (JSON.stringify(s) === last);
      last = JSON.stringify(s);
      var r = solver(s);
      $('gl-ex-q').innerHTML = r.q; $('gl-ex-sol').innerHTML = r.html;
    }
    segment('gl-ex-seg', function (i) { level = i; next(); });
    $('gl-ex-new').addEventListener('click', next);
    next();
  }
  function showEq(s) { var e = parse(s); return '<span class="m">' + show(e[0]) + '</span> = <span class="m">' + show(e[1]) + '</span>'; }
  function nz(a, b) { var n; do { n = ri(a, b); } while (!n); return n; }
  function sg(n) { return n < 0 ? ' - ' + -n : ' + ' + n; }       // "+ 3" oder "- 3"
  function cx(n) { return n === 1 ? 'x' : n === -1 ? '-x' : n + 'x'; }
  function lin(a, b) { return cx(a) + (b ? sg(b) : ''); }
  function coin(p) { return Math.random() < (p || 0.5); }
  function flip(l, r) { return coin(0.25) ? r + ' = ' + l : l + ' = ' + r; }

  var GENS = {
    1: [
      function () { var x = ri(1, 15), a = ri(1, 12); return coin() ? 'x + ' + a + ' = ' + (x + a) : 'x - ' + a + ' = ' + (x - a >= 0 ? x - a : x); },
      function () { var x = nz(-12, 12), a = nz(-12, 12); return 'x' + sg(a) + ' = ' + (x + a); },
      function () {
        var x = nz(-12, 12), a = nz(-12, 12), b = nz(-9, 9), k = ri(0, 4);
        return k === 0 ? (x + a) + ' = x' + sg(a) : k === 1 ? a + ' + x = ' + (x + a) : k === 2 ? a + ' - x = ' + (a - x) : k === 3 ? 'x' + sg(a) + sg(b) + ' = ' + (x + a + b) : (a - x) + ' = ' + a + ' - x';
      }
    ],
    2: [
      function () { var x = ri(2, 12), a = ri(2, 9); return coin() ? cx(a) + ' = ' + a * x : 'x : ' + a + ' = ' + x; },
      function () { var x = nz(-8, 10), a = ri(2, 9), b = nz(-12, 12); return coin(0.7) ? lin(a, b) + ' = ' + (a * x + b) : 'x : ' + a + sg(b) + ' = ' + (x + b); },
      function () {
        var x = nz(-9, 9), a = nz(-9, 9), b = nz(-12, 12), k = ri(0, 3);
        if (Math.abs(a) < 2) a = -4;
        if (k === 0) return b + (a < 0 ? ' - ' + cx(-a) : ' + ' + cx(a)) + ' = ' + (a * x + b);
        if (k === 1) return (a * x + b) + ' = ' + lin(a, b);
        if (k === 2) return lin(a, b) + ' = ' + (a * x + b + pick([1, 2, 3]));
        return 'x : (' + -Math.abs(a) + ')' + sg(b) + ' = ' + (x + b);
      }
    ],
    3: [
      function () { var x = nz(-6, 9), a = ri(2, 9), c, b = nz(-12, 12); do { c = ri(1, 9); } while (c === a); return lin(a, b) + ' = ' + lin(c, (a - c) * x + b); },
      function () {
        var x = nz(-6, 9), k = nz(-5, 6), e = nz(-7, 7), c = nz(-6, 6);
        if (Math.abs(k) < 2) k = 3;
        if (c === k) c = -c;
        return flip(k + '(x' + sg(e) + ')', lin(c, k * (x + e) - c * x));
      },
      function () {
        if (coin(0.2)) { var k = ri(2, 5), e = nz(-5, 5); return k + '(x' + sg(e) + ') = ' + lin(k, k * e + (coin() ? 0 : ri(1, 4))); }
        var x = nz(-5, 7), a = ri(2, 6), b = nz(-6, 6), p = ri(2, 5), q = nz(-6, 6), c = nz(-6, 6), m = coin(0.4) ? '' : ri(2, 4), mm = m || 1;
        if (a - mm * p === c) c = c === -1 ? 1 : c + 1 || 2;
        return lin(a, b) + ' - ' + m + '(' + lin(p, q) + ') = ' + lin(c, a * x + b - mm * (p * x + q) - c * x);
      }
    ],
    4: [
      function () { var a = ri(2, 6), b, s = coin() ? 1 : -1; do { b = ri(2, 6); } while (b === a); var l = a * b / X.gcd(a, b), x = l * ri(1, 4); return 'x/' + a + (s < 0 ? ' - ' : ' + ') + 'x/' + b + ' = ' + (x / a + s * x / b); },
      function () {
        var a = pick([2, 3, 4, 5]), b, x = nz(-6, 10), p, q, s = coin() ? 1 : -1;
        do { b = pick([2, 3, 4, 6]); } while (b === a);
        p = a * ri(1, 3) * (coin() ? 1 : -1) - x; q = b * ri(1, 3) * (coin() ? 1 : -1) - x;
        if (!p) p = a; if (!q) q = b;
        var v = (x + p) / a + s * (x + q) / b;
        return '(x' + sg(p) + ')/' + a + (s < 0 ? ' - ' : ' + ') + '(x' + sg(q) + ')/' + b + ' = ' + v;
      },
      function () {
        if (coin(0.35)) { var x = nz(-6, 8), k = nz(-6, 6), b = nz(-5, 5); return k * x + '/x' + sg(b) + ' = ' + (k + b); }
        if (coin(0.2)) { var e = nz(-5, 5); return 'x/(x' + sg(-e) + ') = ' + e + '/(x' + sg(-e) + ')'; }
        for (;;) {
          var y = nz(-6, 9), p = nz(-6, 6), q = nz(-6, 6), f = nz(-4, 4);
          if (p === q || !(y + p) || !(y + q)) continue;
          var g = X.gcd(y + p, y + q), m = f * (y + p) / g, n = f * (y + q) / g;
          if (m !== n) return m + '/(x' + sg(p) + ') = ' + n + '/(x' + sg(q) + ')';
        }
      }
    ],
    5: [
      function () { var r = ri(1, 9), k = ri(1, 4), c = nz(-9, 9), z = ri(0, 3); return z === 0 ? 'x^2 = ' + r * r : z === 1 ? (k > 1 ? k : '') + 'x^2' + sg(c) + ' = ' + (k * r * r + c) : z === 2 ? '(x' + sg(c) + ')^2 = ' + r * r : (k > 1 ? k : '') + 'x^2' + sg(-k * r * r) + ' = 0'; },
      function () { var a = ri(1, 5), z = nz(-7, 7), l = (a > 1 ? a : '') + 'x^2', b = -a * z; return coin() ? l + (b < 0 ? ' - ' + cx(-b) : ' + ' + cx(b)) + ' = 0' : l + ' = ' + cx(-b); },
      function () {
        var p = nz(-6, 7), q = nz(-6, 7), a = coin(0.6) ? 1 : ri(2, 3), b = -a * (p + q), c = a * p * q;
        if (!b) return 'x^2' + sg(-p * p) + ' = 0';
        var m = coin(0.35) ? nz(-4, 4) : 0;
        if (b - m === 0) m = 0;
        return (a > 1 ? a : '') + 'x^2' + (b - m < 0 ? ' - ' + cx(m - b) : ' + ' + cx(b - m)) + sg(c) + ' = ' + (m ? cx(-m) : '0');
      }
    ],
    6: [
      function () { var r = ri(1, 9), c = nz(-9, 9), k = ri(2, 4), z = ri(0, 2); return z === 0 ? '√x' + sg(c) + ' = ' + (r + c) : z === 1 ? k + '√x = ' + k * r : '√(x' + sg(c) + ') = ' + r; },
      function () { var a = ri(2, 5), x = ri(-3, 9), r, b; do { r = ri(1, 8); b = r * r - a * x; } while (!b); var c = nz(-6, 6), k = coin(0.4) ? ri(2, 3) : 1; return (k > 1 ? k : '') + '√(' + lin(a, b) + ')' + sg(c) + ' = ' + (k * r + c); },
      function () {
        if (coin(0.15)) return '√(x' + sg(nz(-9, 9)) + ') = ' + -ri(1, 6);
        // √(a·x + b) = x + c mit Lösungen p (echt) und q (oft Scheinlösung)
        for (;;) {
          var p = ri(-4, 10), q = ri(-6, 8), c = nz(-6, 6), a = 2 * c + p + q, b = c * c - p * q;
          if (p === q || p + c < 0 || !a || !b || Math.abs(a) > 9 || Math.abs(b) > 40) continue;
          return '√(' + lin(a, b) + ') = x' + sg(c);
        }
      }
    ]
  };
  practice(GENS[document.body.getAttribute('data-teil')] || []);

  return { solve: solve, practice: practice, segment: segment, fmt: fmt, fr: fr, rt: rt, xs: function () { X_ = 'x'; return xs(); }, Steps: Steps, DIV: DIV, GENS: GENS, showEq: showEq, nz: nz,
    // Bausteine für rechenweg-pruefer.js
    core: { Q: Q, add: add, neg: neg, mul: mul, div: div, val: val, eq: eq, at: at, padd: padd, pscale: pscale, deg: deg, monos: monos, sum: sum, list: list, pstr: pstr, num: num, par: par,
      opAdd: opAdd, opMul: opMul, opDiv: opDiv, parse: parse, show: show, ratio: ratio, has: has, terms: terms, plain: plain, asDec: asDec, setX: function (l) { X_ = l; } } };
})();
