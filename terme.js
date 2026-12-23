// Gemeinsame Bausteine der Serie "Terme umformen" (DE und EN):
// Terme einlesen, schreiben und damit rechnen, dazu kleine DOM-Helfer.
// Wird vor herausheben.js, binomische-formeln.js, gleichungen.js, mischungsaufgaben.js, geschwindigkeit.js und bewegungsaufgaben.js geladen.
window.TERM = (function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var M = '\u2212'; // echtes Minus
  var T = EN ? {
    empty: 'Please enter an expression, e.g. 12x² + 18x.',
    intOnly: 'Please use whole numbers only (no decimals or fractions).',
    syntax: 'I can\'t read that. Write it like 12x² + 18x or 4a^2b − 6ab.',
    two: 'You need at least two terms joined by + or −.',
    zero: 'A term with 0 in front is just 0. Leave it out.',
    big: 'Please use smaller numbers (up to 100000, powers up to 9).'
  } : {
    empty: 'Bitte einen Term eingeben, z. B. 12x² + 18x.',
    intOnly: 'Bitte nur ganze Zahlen verwenden (keine Kommazahlen oder Brüche).',
    syntax: 'Das kann ich nicht lesen. Schreib es zum Beispiel so: 12x² + 18x oder 4a^2b − 6ab.',
    two: 'Es braucht mindestens zwei Summanden, verbunden mit + oder −.',
    zero: 'Ein Summand mit 0 davor ist einfach 0. Lass ihn weg.',
    big: 'Bitte kleinere Zahlen verwenden (bis 100000, Hochzahlen bis 9).'
  };

  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function sp(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function width(svg, maxW) { return Math.round(Math.max(300, Math.min(maxW || 640, svg.parentNode.clientWidth || maxW || 640))); }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parseInt(n.value, 10); if (isFinite(v)) r.value = v; cb(); });
    return function () {
      var v = parseInt(n.value, 10);
      if (!isFinite(v)) v = parseInt(r.value, 10);
      return Math.max(parseInt(n.min, 10), Math.min(parseInt(n.max, 10), v));
    };
  }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------- Terme: Summanden als {c: Zahl, v: {x: Hochzahl}} ----------
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sup(n) { return String(n).split('').map(function (d) { return SUP[+d]; }).join(''); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function primes(n) {
    n = Math.abs(n); var r = [];
    for (var p = 2; p * p <= n; p++) while (n % p === 0) { r.push(p); n /= p; }
    if (n > 1) r.push(n);
    return r;
  }
  function vars(t) { return Object.keys(t.v).filter(function (k) { return t.v[k] > 0; }).sort(); }
  function letters(t) { return vars(t).map(function (k) { return k + (t.v[k] > 1 ? sup(t.v[k]) : ''); }).join(''); }
  function mono(t) {
    var body = letters(t), a = Math.abs(t.c);
    return (t.c < 0 ? M : '') + (a === 1 && body ? body : a + body);
  }
  function poly(ts) {
    return ts.map(function (t, i) {
      if (i === 0) return mono(t);
      return (t.c < 0 ? '\u00a0' + M + ' ' : '\u00a0+ ') + mono({ c: Math.abs(t.c), v: t.v });
    }).join('');
  }
  function paren(t) { return t.c < 0 ? '(' + mono(t) + ')' : mono(t); }

  // min: wie viele Summanden es mindestens sein müssen (Standard 2)
  function parseExpr(s, min) {
    s = String(s).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[·⋅*×]/g, '').replace(/\s+/g, '');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + m.split('').map(function (ch) { return SUP.indexOf(ch); }).join(''); });
    if (!s) return { err: T.empty };
    if (/[.,/]/.test(s)) return { err: T.intOnly };
    var terms = [], i = 0;
    while (i < s.length) {
      var sign = 1, signs = 0;
      while (i < s.length && (s[i] === '+' || s[i] === '-')) { if (s[i] === '-') sign = -sign; i++; signs++; }
      if (terms.length && !signs) return { err: T.syntax };
      var m = /^(\d*)((?:[a-zA-Z](?:\^\d+)?)*)/.exec(s.slice(i));
      if (!m || !m[0]) return { err: T.syntax };
      i += m[0].length;
      var c = m[1] ? parseInt(m[1], 10) : 1, v = {}, tooBig = false;
      m[2].replace(/([a-zA-Z])(?:\^(\d+))?/g, function (_, k, e) {
        v[k] = (v[k] || 0) + (e ? parseInt(e, 10) : 1);
        if (v[k] > 9) tooBig = true;
      });
      if (c === 0) return { err: T.zero };
      if (c > 100000 || tooBig) return { err: T.big };
      terms.push({ c: sign * c, v: v });
    }
    if (terms.length < (min || 2)) return { err: T.two };
    return { terms: terms };
  }

  function factorOf(terms, minus) {
    var g = terms.reduce(function (a, t) { return gcd(a, t.c); }, 0), v = {};
    vars(terms[0]).forEach(function (k) {
      var mn = Math.min.apply(null, terms.map(function (t) { return t.v[k] || 0; }));
      if (mn > 0) v[k] = mn;
    });
    return { c: minus ? -g : g, v: v };
  }
  function divide(t, f) {
    var v = {};
    for (var k in t.v) v[k] = t.v[k] - (f.v[k] || 0);
    return { c: t.c / f.c, v: v };
  }
  function times(f, t) {
    var v = {}, k;
    for (k in t.v) v[k] = t.v[k];
    for (k in f.v) v[k] = (v[k] || 0) + f.v[k];
    return { c: f.c * t.c, v: v };
  }
  function trivial(f) { return Math.abs(f.c) === 1 && !vars(f).length; }

  return {
    EN: EN, M: M,
    $: $, el: el, row: row, sp: sp, width: width, knob: knob, ri: ri, pick: pick, sup: sup, gcd: gcd, primes: primes, vars: vars, letters: letters, mono: mono, poly: poly, paren: paren, parseExpr: parseExpr, factorOf: factorOf, divide: divide, times: times, trivial: trivial
  };
})();
