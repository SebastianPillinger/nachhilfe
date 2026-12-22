// Terme umformen, Teil 2: Binomische Formeln (DE und EN).
// Braucht terme.js (Terme einlesen und rechnen) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, EN = X.EN, M = X.M;
  var $ = X.$, el = X.el, row = X.row, sp = X.sp, width = X.width, knob = X.knob, ri = X.ri, pick = X.pick;
  var letters = X.letters, vars = X.vars, mono = X.mono, poly = X.poly, paren = X.paren, gcd = X.gcd;
  var parseExpr = X.parseExpr, factorOf = X.factorOf, divide = X.divide, times = X.times, trivial = X.trivial;

  var T = EN ? {
    form: 'Write brackets like (2x + 3)², 3(x − 1)² or (x + 4)(x − 4).',
    bTwo: 'Each bracket needs exactly two different terms, e.g. (2x + 3).',
    len: 'A binomial formula gives two or three terms. Number of terms here: ',
    formula: 'Formula',
    swapNeg: 'Both signs in the bracket are minus. Squared, the minus disappears:',
    swapOrd: 'The first term is negative. Swap the order first:',
    each: 'No binomial formula fits directly. Multiply every term by every term:',
    shared: 'Same sign in both brackets: ', flips: 'Changes its sign: ',
    pre: 'Now multiply everything by the factor in front:',
    result: 'Result',
    first: 'First factor out', collect: 'First collect like terms',
    find: 'Two squares with a plus:', find3: 'Two squares with a minus between them:',
    mid: 'Check the middle:', midIs: 'matches the middle term ✓',
    signP: 'The middle has a plus, so it is (a + b)².', signM: 'The middle has a minus, so it is (a − b)².',
    more: 'It goes on: the bracket is a difference of squares again:',
    more2: 'It goes on: inside the bracket is a difference of squares:',
    no: 'No binomial formula fits here.',
    sum: 'There is a plus between the squares. A sum of squares a² + b² can\'t be split into brackets.',
    bothMinus: 'You need one plus and one minus: a² − b².',
    notSq: ' is not a perfect square.', notSqs: ' are not perfect squares.',
    need2: 'You need two squares with a plus in front (a² and b²). Here that is not the case.',
    midBad: 'but the middle term is ', still: 'You can still factor out: ',
    other: 'This only means that no binomial formula fits. There may be other ways to factorise.',
    a2: 'a²', ab: 'a·b', whole: 'whole square', gone2: 'gone twice',
    exp: 'Expand:', back: 'Write as brackets:', tricky: 'Factorise if a binomial formula fits:',
    missing: 'Only a² + b² would be ', missing2: '. The two orange rectangles are missing: '
  } : {
    form: 'Schreib Klammern so: (2x + 3)², 3(x − 1)² oder (x + 4)(x − 4).',
    bTwo: 'In jeder Klammer müssen genau zwei verschiedene Glieder stehen, z. B. (2x + 3).',
    len: 'Eine binomische Formel ergibt zwei oder drei Glieder. Anzahl hier: ',
    formula: 'Formel',
    swapNeg: 'Beide Vorzeichen in der Klammer sind minus. Beim Quadrieren fällt das Minus weg:',
    swapOrd: 'Das erste Glied ist negativ. Zuerst die Reihenfolge tauschen:',
    each: 'Keine binomische Formel passt direkt. Also jedes Glied mit jedem multiplizieren:',
    shared: 'Gleiches Vorzeichen in beiden Klammern: ', flips: 'Wechselt das Vorzeichen: ',
    pre: 'Jetzt noch alles mit dem Faktor davor multiplizieren:',
    result: 'Ergebnis',
    first: 'Zuerst herausheben', collect: 'Zuerst zusammenfassen',
    find: 'Zwei Quadrate mit Plus:', find3: 'Zwei Quadrate mit Minus dazwischen:',
    mid: 'Mitte prüfen:', midIs: 'stimmt mit der Mitte überein ✓',
    signP: 'In der Mitte steht plus, also (a + b)².', signM: 'In der Mitte steht minus, also (a − b)².',
    more: 'Es geht noch weiter: Die Klammer ist wieder eine Differenz von Quadraten:',
    more2: 'Es geht noch weiter: In der Klammer steht eine Differenz von Quadraten:',
    no: 'Hier passt keine binomische Formel.',
    sum: 'Zwischen den Quadraten steht ein Plus. Eine Summe a² + b² kann man nicht in Klammern zerlegen.',
    bothMinus: 'Es braucht ein Plus und ein Minus: a² − b².',
    notSq: ' ist kein Quadrat.', notSqs: ' sind keine Quadrate.',
    need2: 'Es braucht zwei Quadrate mit Plus davor (a² und b²). Das ist hier nicht der Fall.',
    midBad: 'aber in der Mitte steht ', still: 'Herausheben geht trotzdem: ',
    other: 'Das heißt nur, dass keine binomische Formel passt. Vielleicht kann man anders in Klammern zerlegen.',
    a2: 'a²', ab: 'a·b', whole: 'ganzes Quadrat', gone2: '2× weg',
    exp: 'Multipliziere aus:', back: 'Schreibe mit Klammern:', tricky: 'Zerlege in Klammern, falls eine binomische Formel passt:',
    missing: 'Nur a² + b² wäre ', missing2: '. Es fehlen die zwei orangen Rechtecke: '
  };

  // ---------- Rechnen mit Gliedern ----------
  function abs(t) { return { c: Math.abs(t.c), v: t.v }; }
  function neg(t) { return { c: -t.c, v: t.v }; }
  function same(s, t) { return s.c === t.c && letters(s) === letters(t); }
  function num(n) { return { c: n, v: {} }; }
  function combine(ts) {
    var out = [];
    ts.forEach(function (t) {
      var hit = out.filter(function (o) { return letters(o) === letters(t); })[0];
      if (hit) hit.c += t.c; else out.push({ c: t.c, v: t.v });
    });
    return out.filter(function (t) { return t.c !== 0; });
  }
  // Wurzel aus einem Glied, null wenn es kein Quadrat ist
  function root(t) {
    var r = Math.round(Math.sqrt(Math.abs(t.c))), v = {};
    if (r * r !== Math.abs(t.c)) return null;
    for (var k in t.v) { if (t.v[k] % 2) return null; if (t.v[k]) v[k] = t.v[k] / 2; }
    return { c: r, v: v };
  }
  function sq(t) { var s = mono(t); return /^(\d+|[a-zA-Z])$/.test(s) ? s + '²' : '(' + s + ')²'; }
  // "(3x)² = 9x²", aber nur "x²", wenn es nichts auszurechnen gibt
  function sqEq(t, turn) {
    var q = sq(t), r = mono(times(t, t));
    return q === r ? r : turn ? r + ' = ' + q : q + ' = ' + r;
  }
  function expand(a, b, type) {
    if (type === 3) return [times(a, a), neg(times(b, b))];
    var m = times(num(2), times(a, b));
    return [times(a, a), type === 1 ? m : neg(m), times(b, b)];
  }
  function bra(a, b, type) {
    var A = sp('p1', mono(a)), B = sp('p2', mono(b));
    var p = '(' + A + ' + ' + B + ')', m = '(' + A + ' ' + M + ' ' + B + ')';
    return sp('m', type === 1 ? p + '²' : type === 2 ? m + '²' : p + '\u2009·\u2009' + m);
  }
  function name(type) { return ['', '(a + b)² = a² + 2ab + b²', '(a ' + M + ' b)² = a² ' + M + ' 2ab + b²', '(a + b)·(a ' + M + ' b) = a² ' + M + ' b²'][type]; }
  function coloured(ts, type) {
    var cls = type === 3 ? ['p1', 'p2'] : ['p1', 'hf', 'p2'];
    return sp('m', ts.map(function (t, i) {
      return (i ? (t.c < 0 ? ' ' + M + ' ' : ' + ') : '') + sp(cls[i], mono(i ? abs(t) : t));
    }).join(''));
  }
  function result(l, r) { return row('<b>' + T.result + ': ' + sp('m', l) + ' = ' + r + '</b>', 'res'); }
  function preStr(f) { return f.c === -1 && !vars(f).length ? M : mono(f) + '\u2009·\u2009'; }

  // ---------- Klammern ausmultiplizieren ----------
  function readBrackets(s) {
    s = s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/[·⋅*×\s]/g, '').replace(/²/g, '^2');
    var m = /^([^()]*)((?:\([^()]+\)(?:\^2)?)+)$/.exec(s);
    if (!m) return { err: T.form };
    var pre = num(1);
    if (m[1] === '-') pre = num(-1);
    else if (m[1]) {
      var p = parseExpr(m[1], 1);
      if (p.err) return p;
      if (p.terms.length > 1) return { err: T.form };
      pre = p.terms[0];
    }
    var bs = [], err = null;
    m[2].replace(/\(([^()]+)\)(\^2)?/g, function (_, inner, e) {
      var q = parseExpr(inner);
      if (q.err) { err = err || q.err; return; }
      if (combine(q.terms).length !== 2 || q.terms.length !== 2) err = err || T.bTwo;
      bs.push(q.terms);
      if (e) bs.push(q.terms);
    });
    if (err) return { err: err };
    if (bs.length !== 2) return { err: T.form };
    return { pre: pre, bs: bs };
  }
  function bStr(ts) { return '(' + poly(ts) + ')'; }
  function forwardSteps(p) {
    var x = p.bs[0], y = p.bs[1], h = '', a, b, type = 0, out;
    var isSq = (same(x[0], y[0]) && same(x[1], y[1])) || (same(x[0], y[1]) && same(x[1], y[0]));
    var shown = isSq ? bStr(x) + '²' : bStr(x) + '\u2009·\u2009' + bStr(y);
    var left = (trivial(p.pre) && p.pre.c === 1 ? '' : preStr(p.pre)) + shown;
    if (isSq) {
      a = x[0]; b = x[1];
      if (a.c < 0 && b.c < 0) { h += row(T.swapNeg) + row(shown + ' = ' + bStr([neg(a), neg(b)]) + '²'); a = neg(a); b = neg(b); }
      else if (a.c < 0) { h += row(T.swapOrd) + row(shown + ' = ' + bStr([b, a]) + '²'); var t = a; a = b; b = t; }
      type = b.c > 0 ? 1 : 2;
      b = abs(b);
    } else {
      [0, 1].forEach(function (i) {
        [0, 1].forEach(function (j) {
          if (!type && same(x[i], y[j]) && same(x[1 - i], neg(y[1 - j]))) { type = 3; a = x[i]; b = abs(x[1 - i]); }
        });
      });
    }
    if (type) {
      out = expand(a, b, type);
      h += row(T.formula + ': ' + sp('m', name(type)));
      if (type === 3) h += row(T.shared + sp('p1', 'a = ' + mono(a)) + '<span class="gap2"></span>' + T.flips + sp('p2', 'b = ' + mono(b)));
      else h += row(sp('p1', 'a = ' + mono(a)) + '<span class="gap2"></span>' + sp('p2', 'b = ' + mono(b)));
      h += row(sp('p1', 'a² = ' + sqEq(a)));
      if (type !== 3) h += row(sp('hf', '2ab = 2·' + mono(a) + '·' + mono(b) + ' = ' + mono(abs(out[1]))));
      h += row(sp('p2', 'b² = ' + sqEq(b)));
    } else {
      var all = [];
      x.forEach(function (s) { y.forEach(function (u) { all.push(times(s, u)); }); });
      out = combine(all);
      h += row(T.each) + row(poly(all) + (out.length < all.length ? ' = ' + poly(out) : ''));
    }
    if (!(trivial(p.pre) && p.pre.c === 1)) {
      h += row(T.pre) + row(preStr(p.pre) + sp('m', '(' + poly(out) + ')'));
      out = out.map(function (t) { return times(p.pre, t); });
    }
    return h + result(left, type ? coloured(out, type) : poly(out));
  }

  // ---------- Rückwärts: Glieder in Klammern verwandeln ----------
  function match(ts) {
    var i, a, b;
    if (ts.length === 2) {
      var p = ts[0].c > 0 ? 0 : 1;
      if (ts[p].c < 0 || ts[1 - p].c > 0) return null;
      a = root(ts[p]); b = root(ts[1 - p]);
      return a && b ? { type: 3, a: a, b: b } : null;
    }
    if (ts.length !== 3) return null;
    for (i = 0; i < 3; i++) {
      var o = ts.filter(function (_, j) { return j !== i; });
      if (o[0].c < 0 || o[1].c < 0) continue;
      a = root(o[0]); b = root(o[1]);
      if (a && b && same(times(num(2), times(a, b)), abs(ts[i]))) return { type: ts[i].c > 0 ? 1 : 2, a: a, b: b, mid: ts[i] };
    }
    return null;
  }
  // Erst herausheben, dann Formel suchen (mit Minus nur, wenn es ohne nicht geht)
  function analyse(terms) {
    var ts = combine(terms), res = null;
    if (ts.length < 2 || ts.length > 3) return { ts: ts, m: null };
    [false, true].forEach(function (minus) {
      if (res) return;
      var f = factorOf(ts, minus), inner = ts.map(function (t) { return divide(t, f); }), m = match(inner);
      if (m) res = { ts: ts, f: f, inner: inner, m: m };
    });
    return res || { ts: ts, m: null };
  }
  function whyNot(ts) {
    if (ts.length < 2 || ts.length > 3) return row(T.len + ts.length + '.', 'note');
    var f = factorOf(ts, false), inner = ts.map(function (t) { return divide(t, f); }), h = '', r = '', i;
    if (!trivial(f)) h += row(T.first + ': ' + poly(ts) + ' = ' + sp('hf', mono(f)) + '\u2009·\u2009' + sp('m', '(' + poly(inner) + ')'));
    var bad = inner.filter(function (t) { return !root(t); }).map(function (t) { return mono(abs(t)); });
    if (inner.length === 2) {
      if (inner[0].c > 0 && inner[1].c > 0 && !bad.length) r = T.sum;
      else if (bad.length) r = bad.join(EN ? ' and ' : ' und ') + (bad.length > 1 ? T.notSqs : T.notSq);
      else r = T.bothMinus;
    } else {
      r = T.need2;
      // Mitte = das Glied, das am ehesten 2ab ist: passende Buchstaben zu den beiden Quadraten
      for (i = 0; i < 3; i++) {
        var o = inner.filter(function (_, j) { return j !== i; }), a = root(o[0]), b = root(o[1]);
        if (o[0].c < 0 || o[1].c < 0 || !a || !b) continue;
        r = T.mid + ' ' + sp('m', '2·' + mono(a) + '·' + mono(b) + ' = ' + mono(times(num(2), times(a, b)))) + ', ' + T.midBad + sp('m', mono(abs(inner[i]))) + ' ✗';
        if (letters(times(a, b)) === letters(inner[i])) break;
      }
    }
    h += row(r) + row('<b>' + T.no + '</b>', 'note');
    if (!trivial(f)) h += row(T.still + poly(ts) + ' = ' + sp('m', mono(f) + '\u2009·\u2009(' + poly(inner) + ')'));
    if (inner.length === 3) h += row(T.other, 'hint');
    return h;
  }
  function backwardSteps(terms) {
    var an = analyse(terms), h = '', m = an.m;
    if (an.ts.length < terms.length) h += row(T.collect + ': ' + poly(terms) + ' = ' + (poly(an.ts) || '0'));
    if (!m) return h + whyNot(an.ts);
    var hasF = !(trivial(an.f) && an.f.c === 1), f = hasF ? sp('hf', preStr(an.f)) : '';
    if (hasF) h += row(T.first + ': ' + poly(an.ts) + ' = ' + f + sp('m', '(' + poly(an.inner) + ')'));
    h += row(m.type === 3 ? T.find3 : T.find);
    h += row(sp('p1', sqEq(m.a, true) + ' → a = ' + mono(m.a)) + '<span class="gap2"></span>' +
      sp('p2', sqEq(m.b, true) + ' → b = ' + mono(m.b)));
    if (m.type !== 3) {
      h += row(T.mid + ' ' + sp('hf', '2ab = 2·' + mono(m.a) + '·' + mono(m.b) + ' = ' + mono(abs(m.mid))) + ' ' + T.midIs);
      h += row(m.type === 1 ? T.signP : T.signM);
    } else h += row(T.formula + ': ' + sp('m', 'a² ' + M + ' b² = (a + b)·(a ' + M + ' b)'));
    var res = bra(m.a, m.b, m.type);
    // z. B. x⁴ − 16 = (x² + 4)·(x² − 4) = (x² + 4)·(x + 2)·(x − 2)
    var a = m.a, b = m.b, front = '';
    if (m.type !== 1) for (;;) {
      var ra = root(a), rb = root(b);
      if (!ra || !rb) break;
      h += row(m.type === 3 ? T.more : T.more2) + row(sp('m', poly([a, neg(b)])) + ' = ' + bra(ra, rb, 3));
      if (m.type === 2) { res = bra(ra, rb, 1) + '\u2009·\u2009' + bra(ra, rb, 2); break; }
      front += sp('m', bStr([a, b])) + '\u2009·\u2009';
      res = front + bra(ra, rb, 3);
      a = ra; b = rb;
    }
    return h + result(poly(an.ts), f + res);
  }
  function solve(s) {
    var p;
    if (s.indexOf('(') >= 0 || s.indexOf(')') >= 0) {
      p = readBrackets(s);
      return p.err ? warn(p.err) : forwardSteps(p);
    }
    p = parseExpr(s);
    return p.err ? warn(p.err) : backwardSteps(p.terms);
  }
  function warn(s) { return '<p class="warn">' + s + '</p>'; }

  // ---------- Zeichnen ----------
  function block(g, x, y, w, h, u, cls) {
    el('rect', { x: x, y: y, width: w * u, height: h * u, 'class': 'part ' + cls }, g);
    for (var i = 1; i < w; i++) el('line', { x1: x + i * u, y1: y, x2: x + i * u, y2: y + h * u, 'class': 'gl' }, g);
    for (var j = 1; j < h; j++) el('line', { x1: x, y1: y + j * u, x2: x + w * u, y2: y + j * u, 'class': 'gl' }, g);
  }
  function label(g, x, y, s, cls) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': 'middle' }, g, s); }
  function inner(g, x, y, w, h, u, s, cls) {
    if (w * u >= s.length * 10 + 6 && h * u >= 22) label(g, x + w * u / 2, y + h * u / 2 + 6, s, 'inl ' + cls);
  }
  function start(svg, W, H) { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = ''; }
  function segment(sel, cb) {
    var bs = document.querySelectorAll(sel + ' button');
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        bs.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        cb(i);
      });
    });
  }
  // b muss kleiner als a bleiben (beim Tippen erst nach dem Verlassen des Felds korrigieren)
  function fixInput(id) { $(id).addEventListener('change', function () { $(id).value = $(id + '-r').value; }); }
  function pair(ga, gb, idB) {
    var a = ga(), b = gb();
    if (b >= a) { b = a - 1; $(idB + '-r').value = b; if (document.activeElement !== $(idB)) $(idB).value = b; }
    return [a, b];
  }

  // Intro: Quadrat mit Seite a + b in vier Teilen
  (function intro() {
    var svg = $('bf-intro');
    if (!svg) return;
    var A = 104, B = 56, x = 60, y = 40;
    [[x, y, A, A, 'p1', 'a²'], [x + A, y, B, A, 'hf', 'ab'], [x, y + A, A, B, 'hf', 'ab'], [x + A, y + A, B, B, 'p2', 'b²']].forEach(function (r) {
      el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], 'class': 'part ' + r[4] }, svg);
      label(svg, r[0] + r[2] / 2, r[1] + r[3] / 2 + 7, r[5], 'lab ' + r[4]);
    });
    label(svg, x + A / 2, y - 12, 'a', 'lab p1'); label(svg, x + A + B / 2, y - 12, 'b', 'lab p2');
    label(svg, x - 18, y + A / 2 + 7, 'a', 'lab p1'); label(svg, x - 18, y + A + B / 2 + 7, 'b', 'lab p2');
  })();

  // ---------- Schritt 1: (a + b)² ----------
  (function step1() {
    var svg = $('bf1-fig');
    if (!svg) return;
    var ga = knob('bf1-a', draw), gb = knob('bf1-b', draw), apart = false, GAP = 22;
    function place() {
      svg.querySelectorAll('.slide').forEach(function (g) {
        g.style.transform = apart ? 'translate(' + g.getAttribute('data-x') * GAP + 'px,' + g.getAttribute('data-y') * GAP + 'px)' : 'none';
      });
    }
    function draw() {
      var a = ga(), b = gb(), n = a + b, W = width(svg, 560);
      var u = Math.min(42, (W - 60 - GAP) / n, 340 / n), x0 = Math.max(44, (W - n * u - GAP) / 2), y0 = 38;
      start(svg, W, y0 + n * u + GAP + 12);
      function part(dx, dy, x, y, w, h, cls, s) {
        var g = el('g', { 'class': 'slide', 'data-x': dx, 'data-y': dy }, svg);
        block(g, x, y, w, h, u, cls);
        inner(g, x, y, w, h, u, s, cls);
        if (!dy) label(g, x + w * u / 2, y0 - 12, String(w), 'lab ' + (dx ? 'p2' : 'p1'));
        if (!dx) label(g, x0 - 20, y + h * u / 2 + 7, String(h), 'lab ' + (dy ? 'p2' : 'p1'));
      }
      part(0, 0, x0, y0, a, a, 'p1', a + '²');
      part(1, 0, x0 + a * u, y0, b, a, 'hf', a + '·' + b);
      part(0, 1, x0, y0 + a * u, a, b, 'hf', a + '·' + b);
      part(1, 1, x0 + a * u, y0 + a * u, b, b, 'p2', b + '²');
      place();
      $('bf1-out').innerHTML =
        row('(' + sp('p1', a) + ' + ' + sp('p2', b) + ')² = ' + sp('p1', a + '²') + ' + ' + sp('hf', '2·' + a + '·' + b) + ' + ' + sp('p2', b + '²')) +
        row('= ' + sp('p1', a * a) + ' + ' + sp('hf', 2 * a * b) + ' + ' + sp('p2', b * b) + ' = <b>' + n * n + '</b>') +
        row(T.missing + (a * a + b * b) + T.missing2 + sp('hf', 2 * a * b), 'hint');
    }
    segment('#bf1-seg', function (i) { apart = i === 1; place(); });
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritte 2 und 5: Term eingeben, Weg zeigen ----------
  function live(inId, outId, presetId) {
    var inp = $(inId);
    if (!inp) return;
    function run() { $(outId).innerHTML = solve(inp.value); }
    inp.addEventListener('input', run);
    document.querySelectorAll('#' + presetId + ' .chip').forEach(function (b) {
      b.addEventListener('click', function () { inp.value = b.textContent; run(); });
    });
    run();
  }
  live('bf2-in', 'bf2-out', 'bf2-presets');
  live('bf5-in', 'bf5-out', 'bf5-presets');

  // ---------- Schritt 3: (a − b)² in vier Bildern ----------
  (function step3() {
    var svg = $('bf3-fig');
    if (!svg) return;
    var ga = knob('bf3-a', draw), gb = knob('bf3-b', draw), step = 0;
    function draw() {
      var ab = pair(ga, gb, 'bf3-b'), a = ab[0], b = ab[1], d = a - b, W = width(svg, 560);
      var u = Math.min(42, (W - 110) / a, 320 / a), x0 = Math.max(50, (W - a * u) / 2), y0 = 40, xd = x0 + d * u, yd = y0 + d * u;
      start(svg, W, y0 + a * u + 46);
      // Gegangene Streifen bleiben als leerer Rahmen sichtbar
      if (step === 0) block(svg, x0, y0, a, a, u, 'p1');
      else {
        block(svg, x0, y0, d, d, u, 'p1');
        if (step === 1) block(svg, x0, yd, d, b, u, 'p1');
        else el('rect', { x: x0, y: yd, width: d * u, height: b * u, 'class': 'gone' }, svg);
        el('rect', { x: xd, y: y0, width: b * u, height: d * u, 'class': 'gone' }, svg);
        el('rect', { x: xd, y: yd, width: b * u, height: b * u, 'class': step === 2 ? 'gone twice' : 'gone' }, svg);
      }
      // Streifen a·b, der gerade abgezogen wird
      if (step === 1) el('rect', { x: xd, y: y0, width: b * u, height: a * u, 'class': 'strip' }, svg);
      if (step === 2) el('rect', { x: x0, y: yd, width: a * u, height: b * u, 'class': 'strip' }, svg);
      if (step === 0) inner(svg, x0, y0, a, a, u, a + '²', 'p1');
      if (step === 1) inner(svg, xd, y0, b, a, u, M + a + '·' + b, 'hf');
      if (step === 2) {
        inner(svg, x0, yd, d, b, u, M + a + '·' + b, 'hf');
        if (b * u >= 62) label(svg, xd + b * u / 2, yd + b * u / 2 + 6, T.gone2, 'inl flip');
      }
      if (step === 3) {
        inner(svg, x0, y0, d, d, u, d + '²', 'p1');
        inner(svg, xd, yd, b, b, u, '+' + b + '²', 'p2');
      }
      el('line', { x1: x0, y1: y0 - 9, x2: x0 + a * u, y2: y0 - 9, 'class': 'dim d1' }, svg);
      label(svg, x0 + a * u / 2, y0 - 18, String(a), 'lab p1');
      if (step) {
        el('line', { x1: xd, y1: y0 + a * u + 10, x2: x0 + a * u, y2: y0 + a * u + 10, 'class': 'dim d2' }, svg);
        label(svg, xd + b * u / 2, y0 + a * u + 34, String(b), 'lab p2');
        label(svg, x0 + d * u / 2, y0 + a * u + 34, a + ' ' + M + ' ' + b + ' = ' + d, 'cap');
      }
      var s1 = a * a, s2 = s1 - a * b, s3 = s2 - a * b;
      $('bf3-out').innerHTML =
        row(sp('p1', a + '² = ' + s1)) +
        (step > 0 ? row(s1 + ' ' + sp('hf', M + ' ' + a + '·' + b) + ' = ' + s2) : '') +
        (step > 1 ? row(s2 + ' ' + sp('hf', M + ' ' + a + '·' + b) + ' = ' + (s3 < 0 ? M + -s3 : s3)) : '') +
        (step > 2 ? row((s3 < 0 ? M + -s3 : s3) + ' ' + sp('p2', '+ ' + b + '²') + ' = <b>' + d * d + '</b> = (' + a + ' ' + M + ' ' + b + ')² ✓') : '');
      document.querySelectorAll('#bf3-text p').forEach(function (p, i) { p.hidden = i !== step; });
    }
    fixInput('bf3-b');
    segment('#bf3-seg', function (i) { step = i; draw(); });
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Schritt 4: a² − b² umlegen ----------
  (function step4() {
    var svg = $('bf4-fig');
    if (!svg) return;
    var ga = knob('bf4-a', draw), gb = knob('bf4-b', draw), moved = false;
    function place() {
      var g = svg.querySelector('.turn');
      g.style.transform = moved ? 'translateX(' + g.getAttribute('data-dx') + 'px) rotate(-90deg)' : 'translateX(0px) rotate(0deg)';
      svg.querySelectorAll('.st0').forEach(function (e) { e.style.opacity = moved ? 0 : 1; });
      svg.querySelectorAll('.st1').forEach(function (e) { e.style.opacity = moved ? 1 : 0; });
    }
    function draw() {
      var ab = pair(ga, gb, 'bf4-b'), a = ab[0], b = ab[1], d = a - b, W = width(svg, 620);
      var u = Math.min(42, (W - 90) / (a + b), 320 / a), x0 = Math.max(74, (W - (a + b) * u) / 2), y0 = 40, y1 = y0 + d * u;
      start(svg, W, y0 + a * u + 40);
      el('rect', { x: x0 + d * u, y: y1, width: b * u, height: b * u, 'class': 'gone' }, svg);
      block(svg, x0, y0, a, d, u, 'p1');
      var g = el('g', { 'class': 'turn', 'data-dx': a * u }, svg);
      g.style.transformOrigin = x0 + 'px ' + y1 + 'px';
      block(g, x0, y1, d, b, u, 'hf');
      var s0 = el('g', { 'class': 'st0' }, svg), s1 = el('g', { 'class': 'st1' }, svg);
      label(s0, x0 + a * u / 2, y0 - 12, 'a = ' + a, 'lab p1');
      label(s0, x0 - 38, y0 + a * u / 2 + 7, 'a = ' + a, 'lab p1');
      inner(s0, x0 + d * u, y1, b, b, u, M + b + '²', 'p2');
      label(s0, x0 + d * u + b * u / 2, y0 + a * u + 26, 'b = ' + b, 'lab p2');
      label(s1, x0 + (a + b) * u / 2, y0 - 12, 'a + b = ' + (a + b), 'lab');
      label(s1, x0 - 38, y0 + d * u / 2, 'a ' + M + ' b', 'lab');
      label(s1, x0 - 38, y0 + d * u / 2 + 22, '= ' + d, 'lab');
      place();
      $('bf4-out').innerHTML =
        row(sp('p1', a + '²') + ' ' + M + ' ' + sp('p2', b + '²') + ' = ' + a * a + ' ' + M + ' ' + b * b + ' = <b>' + (a * a - b * b) + '</b>') +
        row('(' + a + ' + ' + b + ')·(' + a + ' ' + M + ' ' + b + ') = ' + (a + b) + '·' + d + ' = <b>' + (a + b) * d + '</b> ✓');
    }
    fixInput('bf4-b');
    segment('#bf4-seg', function (i) { moved = i === 1; place(); });
    window.addEventListener('resize', draw);
    draw();
  })();

  // ---------- Übungen: Zufallsaufgaben ----------
  (function practice() {
    var q = $('bf-ex-q');
    if (!q) return;
    var level = 0, last = '';
    function v(l, e) { var o = {}; o[l] = e || 1; return o; }
    // Keine Buchstaben a und b, sonst stünde da "b = 2b"
    function rnd(maxA, maxB) {
      for (;;) {
        var x = pick(['x', 'y', 'u']), a = { c: Math.random() < 0.45 ? 1 : ri(2, maxA), v: v(x) };
        var b = Math.random() < 0.3 ? { c: ri(1, 5), v: v({ x: 'y', y: 'z', u: 'v' }[x]) } : num(ri(1, maxB));
        if (gcd(a.c, b.c) === 1) return { a: a, b: b, type: ri(1, 3) };
      }
    }
    function brackets(r) {
      var p = bStr([r.a, r.b]), m = bStr([r.a, neg(r.b)]);
      return r.type === 1 ? p + '²' : r.type === 2 ? m + '²' : Math.random() < 0.5 ? p + '·' + m : m + '·' + p;
    }
    function gen() {
      if (level === 0) return [T.exp, brackets(rnd(6, 9))];
      if (level === 1) { var r = rnd(6, 9); return [T.back, poly(expand(r.a, r.b, r.type))]; }
      var kind = pick(['factor', 'factor', 'minus', 'trap', 'trap', 'order', 'sign', 'twice']), s = rnd(3, 6), ts = expand(s.a, s.b, s.type), k;
      if (kind === 'factor') { k = num(ri(2, 5)); ts = ts.map(function (t) { return times(k, t); }); }
      if (kind === 'minus') { s.type = ri(1, 2); k = num(-ri(1, 3)); ts = expand(s.a, s.b, s.type).map(function (t) { return times(k, t); }); }
      if (kind === 'order') { s.type = ri(1, 2); ts = expand(s.a, s.b, s.type); ts = pick([[ts[1], ts[0], ts[2]], [ts[0], ts[2], ts[1]]]); }
      if (kind === 'sign') return [T.exp, bStr([neg(s.a), Math.random() < 0.5 ? s.b : neg(s.b)]) + '²'];
      if (kind === 'twice') { var l = pick(['x', 'y', 'u']); ts = [{ c: 1, v: v(l, 4) }, num(-pick([1, 16, 81]))]; }
      if (kind === 'trap') {
        if (Math.random() < 0.4) ts = [times(s.a, s.a), times(s.b, s.b)];
        else {
          ts = expand(s.a, s.b, ri(1, 2));
          if (Math.random() < 0.5) ts[2] = neg(ts[2]);
          else ts[1] = { c: ts[1].c + (ts[1].c > 0 ? 1 : -1) * pick([1, 2, 3]), v: ts[1].v };
        }
      }
      return [T.tricky, poly(ts)];
    }
    function show() {
      var t;
      do { t = gen(); } while (t[1] === last);
      last = t[1];
      $('bf-ex-t').textContent = t[0];
      q.textContent = t[1];
      $('bf-ex-sol').innerHTML = solve(t[1]);
    }
    segment('#bf-ex-seg', function (i) { level = i; show(); });
    $('bf-ex-new').addEventListener('click', show);
    show();
  })();

  // ---------- Rechner ----------
  live('bc-in', 'bc-out', 'bc-presets');
})();
