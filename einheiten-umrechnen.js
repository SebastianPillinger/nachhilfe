// Einheiten umrechnen (DE und EN): Quadrat und Würfel, Umrechner mit Rechenweg, Übungen.
// Braucht terme.js (DOM-Helfer) und reveal.js (Aufdecken).
(function () {
  var X = window.TERM, $ = X.$, el = X.el, row = X.row, sp = X.sp, knob = X.knob, ri = X.ri, pick = X.pick, EN = X.EN;
  var NB = '\u202f', S = '\u00a0';
  var T = EN ? {
    rows: ['row', 'rows'], layers: ['layer', 'layers'], one: 'One', fullSq: 'Full!', fullCu: 'Full!',
    same: 'Same unit, nothing to do.', bad: 'Please enter a number, e.g. 3.5.',
    small: 'to a smaller unit: <b>multiply</b>', large: 'to a larger unit: <b>divide</b>',
    jumps: ['jump', 'jumps'], right: 'right', left: 'left',
    comma: 'Decimal point: {n} {p} to the {d}', places: ['place', 'places'],
    convert: 'Convert', add: 'Add'
  } : {
    rows: ['Reihe', 'Reihen'], layers: ['Schicht', 'Schichten'], one: 'Eine', fullSq: 'Voll!', fullCu: 'Voll!',
    same: 'Gleiche Einheit, nichts zu tun.', bad: 'Bitte eine Zahl eingeben, z. B. 3,5.',
    small: 'zur kleineren Einheit: <b>mal</b>', large: 'zur größeren Einheit: <b>dividiert</b>',
    jumps: ['Sprung', 'Sprünge'], right: 'rechts', left: 'links',
    comma: 'Komma: {n} {p} nach {d}', places: ['Stelle', 'Stellen'],
    convert: 'Umrechnen', add: 'Zusammenzählen'
  };

  // Einheiten von groß nach klein; exp[i] = Zehnerpotenz vom i-ten zum nächsten Feld
  var KINDS = {
    len: { u: ['km', 'm', 'dm', 'cm', 'mm'], exp: [3, 1, 1, 1], from: 'm', to: 'cm' },
    area: { u: ['km²', 'ha', 'a', 'm²', 'dm²', 'cm²', 'mm²'], exp: [2, 2, 2, 2, 2, 2], from: 'm²', to: 'cm²' },
    vol: { u: ['m³', 'dm³', 'cm³', 'mm³'], exp: [3, 3, 3], from: 'm³', to: 'dm³', also: { 'dm³': 'l', 'cm³': 'ml' } },
    lit: { u: ['hl', 'l', 'dl', 'cl', 'ml'], exp: [2, 1, 1, 1], from: 'l', to: 'ml' },
    mass: EN ? { u: ['t', 'kg', 'g', 'mg'], exp: [3, 3, 3], from: 'kg', to: 'g' }
      : { u: ['t', 'kg', 'dag', 'g', 'mg'], exp: [3, 2, 1, 3], from: 'kg', to: 'dag' }
  };

  // ---------- Zahlen als Ziffernfolge, damit das Verschieben des Kommas exakt bleibt ----------
  // {d: Ziffern, e: Stellen nach dem Komma}
  function parse(s) {
    s = String(s).replace(/[\s\u202f\u00a0]/g, '');
    var k = EN ? ',' : '.';
    if ((EN ? /^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/ : /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/).test(s)) s = s.split(k).join('');
    s = s.replace(',', '.');
    if (!/^(\d+\.?\d*|\.\d+)$/.test(s) || s.length > 14) return null;
    var p = s.split('.');
    return { d: p[0] + (p[1] || ''), e: (p[1] || '').length };
  }
  function shift(n, by) { return { d: n.d, e: n.e - by }; }
  function plain(n) {
    var d = n.d, e = n.e;
    while (e < 0) { d += '0'; e++; }
    while (d.length <= e) d = '0' + d;
    var a = d.slice(0, d.length - e).replace(/^0+(?=\d)/, ''), b = d.slice(d.length - e).replace(/0+$/, '');
    return [a, e ? b : ''];
  }
  function show(n) {
    var p = plain(n), a = p[0].length > 4 ? p[0].replace(/\B(?=(\d{3})+$)/g, NB) : p[0];
    return a + (p[1] ? (EN ? '.' : ',') + p[1] : '');
  }
  function pow(n) { return show({ d: '1' + new Array(n + 1).join('0'), e: 0 }); }
  function plural(n, w) { return n + ' ' + w[n === 1 ? 0 : 1]; }
  function nb(s) { return '<span class="m">' + s + '</span>'; }

  function route(k, a, b) {
    var i = k.u.indexOf(a), j = k.u.indexOf(b), ex = k.exp.slice(Math.min(i, j), Math.max(i, j));
    if (i > j) ex.reverse();
    return { i: i, j: j, ex: ex, sum: ex.reduce(function (x, y) { return x + y; }, 0), down: j > i };
  }
  function also(k, u) { return k.also && k.also[u] ? k.also[u] : ''; }

  // Rechenweg von Einheit a nach b
  function working(k, n, a, b, litre) {
    var r = route(k, a, b);
    if (r.i === r.j) return row(T.same);
    var res = shift(n, r.down ? r.sum : -r.sum), sign = r.down ? '·' : ' : ';
    var h = row(nb(sp('p1', a) + ' → ' + sp('hf', b)) + ', ' + plural(r.ex.length, T.jumps) + ' ' + (r.down ? T.small : T.large));
    if (r.ex.length > 1) h += row(nb(r.ex.map(pow).join('·')) + ' = ' + nb(pow(r.sum)));
    h += row(nb(show(n) + sign + pow(r.sum)) + ' = ' + nb(show(res)));
    h += row(T.comma.replace('{n}', r.sum).replace('{p}', T.places[r.sum === 1 ? 0 : 1]).replace('{d}', r.down ? T.right : T.left), 'hint');
    return h + row('<b>' + nb(show(n) + S + a) + ' = ' + nb(show(res) + S + b) + (litre && also(k, b) ? ' = ' + nb(show(res) + S + also(k, b)) : '') + '</b>', 'res');
  }

  // ---------- Quadrat: Reihen legen ----------
  (function square() {
    var svg = $('eu1-fig');
    if (!svg) return;
    var get = knob('eu1-n', draw), Q = 30, x0 = 62, y0 = 12;
    svg.setAttribute('viewBox', '0 0 ' + (x0 + 10 * Q + 14) + ' ' + (y0 + 10 * Q + 44));
    function draw() {
      var n = get(), i, j;
      svg.innerHTML = '';
      for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) {
        el('rect', { x: x0 + j * Q, y: y0 + (9 - i) * Q, width: Q, height: Q, 'class': 'q' + (i < n - 1 ? ' on' : i === n - 1 ? ' on new' : '') }, svg);
      }
      el('rect', { x: x0, y: y0, width: 10 * Q, height: 10 * Q, 'class': 'outline' }, svg);
      el('text', { x: x0 + 5 * Q, y: y0 + 10 * Q + 30, 'text-anchor': 'middle', 'class': 'lab' }, svg, '1 m = 10 dm');
      el('text', { x: 0, y: 0, transform: 'translate(' + (x0 - 18) + ' ' + (y0 + 5 * Q) + ') rotate(-90)', 'text-anchor': 'middle', 'class': 'lab' }, svg, '1 m = 10 dm');
      $('eu1-out').innerHTML = row(sp('hf', T.one + ' ' + T.rows[0]) + ' = 10 dm²') +
        (n > 0 ? row(sp('p1', plural(n, T.rows)) + ' = ' + nb(n + '·10') + ' = <b>' + nb(n * 10 + ' dm²') + '</b>') : '') +
        (n === 10 ? row(T.fullSq + ' 1 m² = 100 dm²', 'ok') : '');
    }
    draw();
  })();

  // ---------- Würfel: Schichten stapeln ----------
  (function cube() {
    var svg = $('eu2-fig');
    if (!svg) return;
    var get = knob('eu2-n', draw), Q = 17, CX = 196, BASE = 366, C = Math.cos(Math.PI / 6);
    svg.setAttribute('viewBox', '0 0 392 396');
    // x nach rechts vorne, y nach links vorne, z nach oben (die vordere Ecke ist (10|10))
    function P(x, y, z) { return (CX + (x - y) * C * Q).toFixed(1) + ',' + (BASE - 10 * Q + (x + y) / 2 * Q - z * Q).toFixed(1); }
    function quad(a, b, c, d, cls) { el('polygon', { points: [a, b, c, d].join(' '), 'class': cls }, svg); }
    function seg(a, b, cls) { a = a.split(','); b = b.split(','); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls }, svg); }
    function draw() {
      var n = get(), i, z;
      svg.innerHTML = '';
      quad(P(0, 0, 0), P(10, 0, 0), P(10, 10, 0), P(0, 10, 0), 'floor');
      [[0, 0], [10, 0], [0, 10]].forEach(function (c) { seg(P(c[0], c[1], n), P(c[0], c[1], 10), 'ghost'); });
      seg(P(0, 0, 10), P(10, 0, 10), 'ghost'); seg(P(0, 0, 10), P(0, 10, 10), 'ghost');
      if (n) {
        for (z = 0; z < n; z++) {
          var c = z === n - 1 ? ' new' : '';
          quad(P(10, 0, z), P(10, 10, z), P(10, 10, z + 1), P(10, 0, z + 1), 'side r' + c);
          quad(P(0, 10, z), P(10, 10, z), P(10, 10, z + 1), P(0, 10, z + 1), 'side l' + c);
        }
        quad(P(0, 0, n), P(10, 0, n), P(10, 10, n), P(0, 10, n), 'side t new');
        for (i = 1; i < 10; i++) {
          seg(P(i, 0, n), P(i, 10, n), 'gr'); seg(P(0, i, n), P(10, i, n), 'gr');
          seg(P(10, i, 0), P(10, i, n), 'gr'); seg(P(i, 10, 0), P(i, 10, n), 'gr');
        }
        for (z = 1; z < n; z++) { seg(P(10, 0, z), P(10, 10, z), 'gr'); seg(P(0, 10, z), P(10, 10, z), 'gr'); }
      }
      if (n < 10) { seg(P(10, 10, n), P(10, 10, 10), 'ghost'); seg(P(10, 0, 10), P(10, 10, 10), 'ghost'); seg(P(0, 10, 10), P(10, 10, 10), 'ghost'); }
      var a = P(5, 10, 0).split(','), b = P(10, 5, 0).split(',');
      el('text', { transform: 'translate(' + (a[0] - 13) + ' ' + (+a[1] + 23) + ') rotate(30)', 'text-anchor': 'middle', 'class': 'lab' }, svg, '10 dm');
      el('text', { transform: 'translate(' + (+b[0] + 13) + ' ' + (+b[1] + 23) + ') rotate(-30)', 'text-anchor': 'middle', 'class': 'lab' }, svg, '10 dm');
      a = P(0, 10, 5).split(',');
      el('text', { transform: 'translate(' + (a[0] - 12) + ' ' + a[1] + ') rotate(-90)', 'text-anchor': 'middle', 'class': 'lab' }, svg, '10 dm');
      $('eu2-out').innerHTML = row(sp('hf', T.one + ' ' + T.layers[0]) + ' = ' + nb('10·10') + ' = 100 dm³') +
        (n > 0 ? row(sp('p1', plural(n, T.layers)) + ' = ' + nb(n + '·100') + ' = <b>' + nb(n * 100 + ' dm³') + '</b>') : '') +
        (n === 10 ? row(T.fullCu + ' 1 m³ = 1000 dm³', 'ok') : '');
    }
    draw();
  })();

  // ---------- Umrechner ----------
  (function converter() {
    var inp = $('eu-in');
    if (!inp) return;
    var from = $('eu-from'), to = $('eu-to'), segs = document.querySelectorAll('#eu-kind button'), k;
    function fill(sel, val) {
      sel.innerHTML = '';
      k.u.forEach(function (u) { var o = document.createElement('option'); o.value = u; o.textContent = u + (also(k, u) ? ' = ' + also(k, u) : ''); sel.appendChild(o); });
      sel.value = val;
    }
    function draw() {
      var r = route(k, from.value, to.value), lo = Math.min(r.i, r.j), hi = Math.max(r.i, r.j), h = '';
      k.u.forEach(function (u, i) {
        if (i) {
          var on = i > lo && i <= hi;
          h += '<li class="jump' + (on ? ' on' : '') + '"><span>' + (on && !r.down ? ':' : '·') + S + pow(k.exp[i - 1]) + '</span><i aria-hidden="true">' + (on && !r.down ? '←' : '→') + '</i></li>';
        }
        h += '<li class="unit' + (i === r.i ? ' a' : i === r.j ? ' b' : '') + '">' + u + (also(k, u) ? '<small>= ' + also(k, u) + '</small>' : '') + '</li>';
      });
      $('eu-chain').innerHTML = h;
      var n = parse(inp.value);
      $('eu-out').innerHTML = n ? working(k, n, from.value, to.value, true) : row(T.bad, 'note');
    }
    function choose(b) {
      segs.forEach(function (s) { s.setAttribute('aria-pressed', s === b ? 'true' : 'false'); });
      k = KINDS[b.getAttribute('data-kind')];
      fill(from, k.from); fill(to, k.to);
      draw();
    }
    segs.forEach(function (b) { b.addEventListener('click', function () { choose(b); }); });
    inp.addEventListener('input', draw);
    from.addEventListener('change', draw); to.addEventListener('change', draw);
    $('eu-swap').addEventListener('click', function () { var a = from.value; from.value = to.value; to.value = a; from.dispatchEvent(new Event('change', { bubbles: true })); });
    choose(segs[1]);
  })();

  // ---------- Übungen ----------
  (function practice() {
    var q = $('eu-ex-q');
    if (!q) return;
    var NUMS = ['7', '12', '45', '250', '3800', '3.5', '0.8', '2.04', '0.06', '12.5', '640', '0.75', '9000'];
    // Paare, die im Alltag und in der Schule wirklich vorkommen
    var PAIRS = {
      len: [['m', 'cm'], ['km', 'm'], ['m', 'dm'], ['cm', 'mm'], ['dm', 'cm'], ['m', 'mm']],
      area: [['m²', 'dm²'], ['dm²', 'cm²'], ['cm²', 'mm²'], ['m²', 'cm²'], ['a', 'm²'], ['ha', 'a']],
      vol: [['m³', 'dm³'], ['dm³', 'cm³'], ['cm³', 'mm³']]
    };
    var HARD = [['area', 'ha', 'm²'], ['area', 'km²', 'ha'], ['area', 'm²', 'cm²'], ['area', 'dm²', 'mm²'], ['vol', 'm³', 'cm³'], ['lit', 'l', 'ml'], ['lit', 'hl', 'l'], ['mass', 't', 'kg'], ['mass', 'kg', 'g']];
    var SUMS = [['area', 'm²', 'dm²', 99], ['area', 'dm²', 'cm²', 99], ['area', 'ha', 'a', 99], ['vol', 'm³', 'dm³', 999], ['vol', 'dm³', 'cm³', 999], ['len', 'km', 'm', 999]];
    function num(s) { var p = s.split('.'); return { d: p.join(''), e: (p[1] || '').length }; }
    function ask(n, a, b) { return nb(show(n) + S + a) + ' = ' + nb('?' + S + b); }
    function simple(kind, a, b) {
      var k = KINDS[kind], n, r, p;
      if (ri(0, 1)) { r = a; a = b; b = r; }
      r = route(k, a, b);
      do { n = num(pick(NUMS)); p = plain(shift(n, r.down ? r.sum : -r.sum)); } while (p[0].length > 7 || p[1].length > 5);
      return [ask(n, a, b), working(k, n, a, b)];
    }
    // z. B. 3 m² 5 dm² = ? m²: Hier ist die Null dazwischen die Falle
    function sum() {
      var s = pick(SUMS), k = KINDS[s[0]], big = ri(2, 9), small = ri(0, 1) ? ri(2, 9) : ri(11, s[3]), r = route(k, s[2], s[1]);
      var part = shift({ d: String(small), e: 0 }, -r.sum), all = shift({ d: String(big * Math.pow(10, r.sum) + small), e: 0 }, -r.sum), u = S + s[1];
      return [nb(big + u) + ' ' + nb(small + S + s[2]) + ' = ' + nb('?' + u),
        row(T.convert + ': ' + nb(small + S + s[2]) + ' = ' + nb(small + ' : ' + pow(r.sum)) + ' = ' + nb(show(part) + u)) +
        row(T.add + ': ' + nb(big + ' + ' + show(part))) + row('<b>' + nb(show(all) + u) + '</b>', 'res')];
    }
    function litres() {
      var up = ri(0, 1), n, r = route(KINDS.vol, up ? 'dm³' : 'm³', up ? 'm³' : 'dm³'), res;
      n = num(pick(up ? ['750', '40', '2500', '85'] : ['0.3', '1.25', '4', '0.06']));
      res = shift(n, r.down ? 3 : -3);
      return [ask(n, up ? 'l' : 'm³', up ? 'm³' : 'l'), row('1 l = 1 dm³') + row(nb(show(n) + (r.down ? '·' : ' : ') + '1000') + ' = ' + nb(show(res))) +
        row('<b>' + nb(show(res) + S + (up ? 'm³' : 'l')) + '</b>', 'res')];
    }
    var LEVELS = ['len', 'area', 'vol', 'mix'], level = 1, last = '', segs = document.querySelectorAll('#eu-ex-seg button');
    function make() {
      if (level < 3) { var p = pick(PAIRS[LEVELS[level]]); return simple(LEVELS[level], p[0], p[1]); }
      var c = ri(0, 4);
      return c < 2 ? sum() : c === 2 ? litres() : simple.apply(null, pick(HARD));
    }
    function next() {
      var r;
      do { r = make(); } while (r[0] === last);
      last = r[0];
      q.innerHTML = r[0];
      $('eu-ex-sol').innerHTML = r[1];
    }
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        level = i;
        segs.forEach(function (s, j) { s.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        next();
      });
    });
    $('eu-ex-new').addEventListener('click', next);
    next();
  })();
})();
