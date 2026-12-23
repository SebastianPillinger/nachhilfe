// Prozentrechnen: von, um, auf, mal 1,1 / mal 0,9 / durch 1,1 (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var DEC = EN ? '.' : ',', NB = '\u202f', PC = '\u00a0%', DIV = EN ? '÷' : ':';
  function L(de, en) { return EN ? en : de; }
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function round(x, d) { var f = Math.pow(10, d); return Math.round((x + (x < 0 ? -1 : 1) * 1e-10) * f) / f; }
  // Zahl mit höchstens d Nachkommastellen, Tausendertrenner, Minus als −
  function num(x, d) {
    var r = round(x, d == null ? 2 : d);
    var s = String(Math.abs(r)).split('.');
    var ip = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : NB);
    return (r < 0 ? '−' : '') + ip + (s[1] ? DEC + s[1] : '');
  }
  function eq(x, d) { d = d == null ? 2 : d; return (Math.abs(x - round(x, d)) < 1e-9 ? '= ' : '≈ ') + num(x, d); }
  function fac(x) { return num(x, 4); }
  function pct(x) { return num(x, 2) + PC; }
  function parse(s) { return parseFloat(String(s).replace(/[\s\u202f]/g, '').replace(',', '.').replace('−', '-')); }
  function fr(z, n) { return '<span class="fr"><span>' + z + '</span><span>' + n + '</span></span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function sp(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { var v = parse(n.value); if (isFinite(v)) r.value = v; cb(); });
    return {
      get: function () {
        var v = parse(n.value);
        if (!isFinite(v)) v = parseFloat(r.value);
        return Math.max(parseFloat(n.min), Math.min(parseFloat(n.max), v));
      },
      set: function (v) { n.value = v; r.value = v; cb(); }
    };
  }
  function seg(id, cb) {
    var bs = $(id).querySelectorAll('button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cb();
      });
    });
    return function () { return $(id).querySelector('[aria-pressed="true"]').getAttribute('data-v'); };
  }
  // Knöpfe mit Startwerten: data-set="p:10,G:200"
  function chips(id, map) {
    $(id).querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        b.getAttribute('data-set').split(',').forEach(function (s) { var a = s.split(':'); map[a[0]].set(parseFloat(a[1])); });
      });
    });
  }

  // ---------- Waagrechte Balken in Prozent, 100 % immer gleich lang ----------
  // rows: [{ name, val, segs: [{ p, cls, t, tc }] }], max = Prozent am rechten Rand
  function bars(svg, rows, max) {
    var W = Math.round(Math.max(290, Math.min(680, svg.parentNode.clientWidth || 680)));
    var x0 = 8, bw = W - 16, top = 6, rh = 96, bh = 38, H = top + rows.length * rh;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var x100 = x0 + bw * 100 / max;
    rows.forEach(function (r, i) {
      var y = top + i * rh + 24, x = x0;
      var lab = el('text', { x: x0, y: y - 8, 'class': 'flab' }, svg, r.name + ':');
      el('tspan', { dx: 8, 'class': 'pval' }, lab, r.val);
      el('rect', { x: x0, y: y, width: x100 - x0, height: bh, 'class': 'ghost100' }, svg);
      var end = 0;
      r.segs.forEach(function (s) {
        var w = Math.max(0, bw * s.p / max);
        if (w > 0) el('rect', { x: x, y: y, width: w, height: bh, 'class': s.cls }, svg);
        if (s.t && s.p > 0) {
          var tw = s.t.length * 8.6;
          if (w > tw + 10) el('text', { x: x + w / 2, y: y + bh / 2 + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'class': s.dark ? 'inlab dk' : 'inlab' }, svg, s.t);
          else {
            // passt nicht hinein: darunter schreiben, nicht über den Rand oder das vorige Schild
            var tx = Math.max(x0 + tw / 2, end + tw / 2 + 8, Math.min(W - 8 - tw / 2, x + w / 2));
            el('text', { x: tx, y: y + bh + 17, 'text-anchor': 'middle', 'class': 'outlab ' + (s.tc || '') }, svg, s.t);
            end = tx + tw / 2;
          }
        }
        x += w;
      });
    });
    if (max > 100) el('line', { x1: x100, y1: top + 20, x2: x100, y2: H - 28, 'class': 'line100' }, svg);
    svg.querySelectorAll('.outlab').forEach(function (t) { svg.appendChild(t); }); // Schilder über die Linie
  }
  function run(f) { f(); window.addEventListener('resize', f); }

  // ---------- Schritt 1: p % von G ----------
  (function () {
    var G, p;
    function d() {
      var g = G.get(), q = p.get(), A = g * q / 100;
      bars($('p1-fig'), [
        { name: L('das Ganze', 'the whole'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L(pct(q) + ' davon', pct(q) + ' of it'), val: num(A), segs: [{ p: q, cls: 'barZ', t: pct(q), tc: 'cz' }] }
      ], 100);
      $('p1-out').innerHTML =
        row('1' + PC + ': &nbsp;' + num(g) + ' ' + DIV + ' 100 ' + eq(g / 100, 4)) +
        row(pct(q) + ': &nbsp;' + num(g / 100, 4) + ' · ' + num(q) + ' <b class="cz">' + eq(A) + '</b>') +
        row(L('Kurz: ', 'Short: ') + num(g) + ' · ' + sp('cf', fac(q / 100)) + ' <b class="cz">' + eq(A) + '</b>', 'res');
    }
    G = knob('p1-G', d); p = knob('p1-p', d);
    chips('p1-ch', { p: p }); run(d);
  })();

  // ---------- Schritt 2: p % mehr ----------
  (function () {
    var G, p;
    function d() {
      var g = G.get(), q = p.get(), f = 1 + q / 100;
      bars($('p2-fig'), [
        { name: L('vorher', 'before'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nachher', 'after'), val: num(g * f), segs: [{ p: 100, cls: 'barK', t: '100' + PC }, { p: q, cls: 'barZ', t: '+' + pct(q), tc: 'cz' }] }
      ], 200);
      $('p2-out').innerHTML =
        row('<b>' + L('Langer Weg', 'Long way') + '</b>') +
        row(pct(q) + L(' von ', ' of ') + num(g) + ' ' + eq(g * q / 100)) +
        row(num(g) + ' + ' + num(g * q / 100) + ' <b>' + eq(g * f) + '</b>') +
        '<div class="res">' + row('<b>' + L('Kurzer Weg', 'Short way') + '</b>') +
        row('100' + PC + ' + ' + pct(q) + ' = ' + pct(100 + q) + ' = ' + sp('cf', fac(f))) +
        row(num(g) + ' · ' + sp('cf', fac(f)) + ' <b>' + eq(g * f) + '</b>') + '</div>';
    }
    G = knob('p2-G', d); p = knob('p2-p', d); run(d);
  })();

  // ---------- Schritt 3: p % weniger ----------
  (function () {
    var G, p;
    function d() {
      var g = G.get(), q = p.get(), f = 1 - q / 100;
      bars($('p3-fig'), [
        { name: L('vorher', 'before'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nachher', 'after'), val: num(g * f), segs: [{ p: 100 - q, cls: 'barK', t: pct(100 - q) + L(' bleiben', ' left'), tc: 'cK' }, { p: q, cls: 'barGone', t: '−' + pct(q), tc: 'cr', dark: true }] }
      ], 100);
      $('p3-out').innerHTML =
        row('<b>' + L('Langer Weg', 'Long way') + '</b>') +
        row(pct(q) + L(' von ', ' of ') + num(g) + ' ' + eq(g * q / 100)) +
        row(num(g) + ' − ' + num(g * q / 100) + ' <b>' + eq(g * f) + '</b>') +
        '<div class="res">' + row('<b>' + L('Kurzer Weg', 'Short way') + '</b>') +
        row('100' + PC + ' − ' + pct(q) + ' = ' + pct(100 - q) + ' = ' + sp('cf', fac(f))) +
        row(num(g) + ' · ' + sp('cf', fac(f)) + ' <b>' + eq(g * f) + '</b>') + '</div>';
    }
    G = knob('p3-G', d); p = knob('p3-p', d); run(d);
  })();

  // Balken für "nachher" bei Faktor f
  function after(f) {
    var P = f * 100;
    if (P > 100 + 1e-9) return [{ p: 100, cls: 'barK', t: '100' + PC }, { p: P - 100, cls: 'barZ', t: '+' + pct(P - 100), tc: 'cz' }];
    return [{ p: P, cls: 'barK', t: pct(P), tc: 'cK' }, { p: 100 - P, cls: 'barGone', t: '−' + pct(100 - P), tc: 'cr', dark: true }];
  }
  function meaning(f) {
    var c = round(f * 100 - 100, 6);
    if (c === 0) return L('bleibt gleich', 'stays the same');
    return c > 0 ? L(pct(c) + ' mehr', pct(c) + ' more') : L(pct(-c) + ' weniger', pct(-c) + ' less');
  }

  // ---------- Schritt 4: um oder auf ----------
  (function () {
    var p, m, g = 200;
    function d() {
      var q = p.get(), k = m(), f = k === 'up' ? 1 + q / 100 : k === 'down' ? 1 - q / 100 : q / 100, h;
      // Knöpfe zeigen immer den eingestellten Prozentwert
      var lab = {
        up: L('um ' + pct(q) + ' erhöhen', 'increase by ' + pct(q)),
        down: L('um ' + pct(q) + ' senken', 'decrease by ' + pct(q)),
        to: q === 100 ? L('auf 100' + PC + ' lassen', 'keep at 100' + PC) : q > 100 ? L('auf ' + pct(q) + ' erhöhen', 'increase to ' + pct(q)) : L('auf ' + pct(q) + ' senken', 'decrease to ' + pct(q))
      };
      $('p4-seg').querySelectorAll('button').forEach(function (b) { b.textContent = lab[b.getAttribute('data-v')]; });
      if (f < 0) {
        bars($('p4-fig'), [{ name: L('vorher', 'before'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] }, { name: L('nachher', 'after'), val: '?', segs: [] }], 300);
        $('p4-out').innerHTML = '<p class="warn">' + L('Um mehr als 100 % senken geht nicht: Nach 100 % ist nichts mehr da.', 'You cannot decrease by more than 100 %: after 100 % nothing is left.') + '</p>';
        return;
      }
      bars($('p4-fig'), [
        { name: L('vorher', 'before'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nachher', 'after'), val: num(g * f), segs: after(f) }
      ], 300);
      h = row('<b>' + lab[k] + '</b>');
      if (k === 'up') h += row(pct(q) + L(' kommen dazu: ', ' are added: ') + '100' + PC + ' + ' + pct(q) + ' = ' + pct(100 + q));
      else if (k === 'down') h += row(pct(q) + L(' kommen weg: ', ' are taken away: ') + '100' + PC + ' − ' + pct(q) + ' = ' + pct(100 - q));
      else h += row(L('Am Ende sind es genau ', 'At the end there is exactly ') + pct(q) + '.');
      h += '<div class="res">' + row(num(g) + ' · ' + sp('cf', fac(f)) + ' <b>' + eq(g * f) + '</b>');
      if (k === 'to' && q !== 100) h += row(L('Das sind ', 'That is ') + '<b>' + meaning(f) + '</b>.');
      $('p4-out').innerHTML = h + '</div>';
    }
    p = knob('p4-p', d); m = seg('p4-seg', d); run(d);
  })();

  // ---------- Schritt 5: Was bedeutet mal 1,1? ----------
  (function () {
    var f;
    function d() {
      var v = f.get(), P = v * 100, c = P - 100;
      bars($('p5-fig'), [
        { name: L('vorher', 'before'), val: '100' + PC, segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nachher', 'after') + ' (· ' + fac(v) + ')', val: pct(P), segs: after(v) }
      ], 250);
      var h = row(sp('cf', '· ' + fac(v)) + L(' heißt: ', ' means: ') + fac(v) + ' · 100 = ' + pct(P));
      if (Math.abs(c) < 1e-9) h += row(L('Mal 1 ändert nichts.', 'Times 1 changes nothing.'));
      else h += row(c > 0 ? pct(P) + ' − 100' + PC + ' = ' + pct(c) : '100' + PC + ' − ' + pct(P) + ' = ' + pct(-c));
      h += row('<b>' + meaning(v) + '</b>', 'res');
      $('p5-out').innerHTML = h;
    }
    f = knob('p5-f', d); chips('p5-ch', { f: f }); run(d);
  })();

  // ---------- Schritt 6: rückwärts, durch 1,1 ----------
  (function () {
    var N, p, m, trap = $('p6-trap');
    function d() {
      var n = N.get(), q = p.get(), up = m() === 'up', P = up ? 100 + q : 100 - q, f = P / 100, alt = n / f;
      var wrong = up ? 1 - q / 100 : 1 + q / 100, wr = n * wrong;
      var rows = [
        { name: L('nachher (bekannt)', 'after (known)'), val: num(n), segs: up ? [{ p: 100, cls: 'barK', t: '100' + PC }, { p: q, cls: 'barZ', t: '+' + pct(q), tc: 'cz' }] : [{ p: P, cls: 'barK', t: pct(P), tc: 'cK' }, { p: q, cls: 'barGone', t: '−' + pct(q), tc: 'cr', dark: true }] },
        { name: L('vorher (gesucht)', 'before (wanted)'), val: num(alt), segs: [{ p: 100, cls: 'barAlt', t: '100' + PC }] }
      ];
      if (trap.checked) rows.push({ name: L('Falle: ', 'Trap: ') + num(n) + ' · ' + fac(wrong), val: num(wr), segs: [{ p: wr / alt * 100, cls: 'barTax', t: pct(wr / alt * 100), tc: 'cr' }] });
      bars($('p6-fig'), rows, 160);
      var h = row(L('vorher', 'before') + ' · ' + sp('cf', fac(f)) + ' = ' + num(n) + ' &nbsp;<span class="op">| ' + DIV + ' ' + fac(f) + '</span>') +
        row(L('vorher', 'before') + ' = ' + num(n) + ' ' + DIV + ' ' + sp('cf', fac(f)) + ' <b class="ch">' + eq(alt) + '</b>') +
        row(L('Probe: ', 'Check: ') + num(alt) + ' · ' + fac(f) + ' ' + (Math.abs(alt - round(alt, 2)) < 1e-9 ? '=' : '≈') + ' ' + num(n) + ' ✓', 'hint');
      if (trap.checked) h += row(num(n) + ' · ' + fac(wrong) + ' ' + eq(wr) + L(' ist falsch: Hier wären es ', ' is wrong: this takes ') + pct(q) + L(' von ' + num(n) + ', nicht vom alten Wert.', ' of ' + num(n) + ', not of the old value.'), 'res cr');
      $('p6-out').innerHTML = h;
    }
    N = knob('p6-N', d); p = knob('p6-p', d); m = seg('p6-seg', d);
    trap.addEventListener('change', d); run(d);
  })();

  // ---------- Schritt 7: zwei Änderungen hintereinander ----------
  (function () {
    var a, b, g = 200;
    function sg(x) { return (x < 0 ? '−' : '+') + pct(Math.abs(x)); }
    function d() {
      var x = a.get(), y = b.get(), f1 = 1 + x / 100, f2 = 1 + y / 100, f = f1 * f2;
      bars($('p7-fig'), [
        { name: L('Start', 'start'), val: num(g), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nach ', 'after ') + sg(x), val: num(g * f1), segs: [{ p: f1 * 100, cls: 'barZ', t: pct(f1 * 100) }] },
        { name: L('dann ', 'then ') + sg(y), val: num(g * f), segs: [{ p: f * 100, cls: 'barAlt', t: pct(f * 100) }] }
      ], 225);
      $('p7-out').innerHTML =
        row(num(g) + ' · ' + sp('cf', fac(f1)) + ' ' + eq(g * f1)) +
        row(num(g * f1) + ' · ' + sp('cf', fac(f2)) + ' <b>' + eq(g * f) + '</b>') +
        '<div class="res">' + row(L('Zusammen: ', 'Together: ') + fac(f1) + ' · ' + fac(f2) + ' = ' + sp('cf', fac(f))) +
        row('<b>' + meaning(f) + '</b>') + '</div>';
    }
    a = knob('p7-a', d); b = knob('p7-b', d); run(d);
  })();

  // ---------- Schritt 8: Prozentsatz gesucht ----------
  (function () {
    var A, B;
    function d() {
      var a = A.get(), b = B.get(), f = b / a, c = Math.abs(f - 1) < 1e-9;
      bars($('p8-fig'), [
        { name: L('vorher', 'before'), val: num(a), segs: [{ p: 100, cls: 'barK', t: '100' + PC }] },
        { name: L('nachher', 'after'), val: num(b), segs: after(f) }
      ], Math.max(200, f * 100));
      $('p8-out').innerHTML =
        row(L('Faktor', 'factor') + ' = ' + num(b) + ' ' + DIV + ' ' + num(a) + ' ' + eq(f, 4).replace(/^(. )(.*)$/, '$1' + sp('cf', '$2'))) +
        row((Math.abs(f - round(f, 4)) < 1e-9 ? '= ' : '≈ ') + pct(f * 100)) +
        row('<b>' + meaning(f) + '</b>', 'res');
    }
    A = knob('p8-a', d); B = knob('p8-b', d); run(d);
  })();

  // ---------- Übung: Welche Rechnung passt? ----------
  (function () {
    var box = $('pq-opts'), fb = $('pq-fb'), q, done, right = 0, all = 0, last = '';
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function mul(f) { return { s: '· ' + fac(f), v: f }; }
    function dv(f) { return { s: DIV + ' ' + fac(f), v: 1 / f }; }
    function make(hard) {
      var p = pick(hard ? [4, 5, 8, 20, 25, 30] : [10, 20, 25, 30, 40, 5]), r = p / 100, P = pct(p);
      var easy = [
        { t: L('Der Preis steigt um ' + P + '.', 'The price rises by ' + P + '.'), a: mul(1 + r), w: [mul(r), mul(1 - r), mul(1 + r / 10), dv(1 + r)], e: '100' + PC + ' + ' + P + ' = ' + pct(100 + p) + ' = ' + fac(1 + r) },
        { t: L('Alles ist um ' + P + ' billiger.', 'Everything is ' + P + ' cheaper.'), a: mul(1 - r), w: [mul(r), mul(1 + r), dv(1 + r), dv(1 - r)], e: '100' + PC + ' − ' + P + ' = ' + pct(100 - p) + ' = ' + fac(1 - r) },
        { t: L('Berechne ' + P + ' von einem Betrag.', 'Work out ' + P + ' of an amount.'), a: mul(r), w: [mul(1 + r), mul(1 - r), dv(r), mul(p)], e: L('„von“ heißt mal: ', '“of” means times: ') + P + ' = ' + fac(r) },
        { t: L('Der Vorrat sinkt auf ' + P + '.', 'The stock drops to ' + P + '.'), a: mul(r), w: [mul(1 - r), mul(1 + r), dv(1 + r), dv(r)], e: L('„auf“ sagt, was am Ende da ist: ', '“to” tells you what is there at the end: ') + P + ' = ' + fac(r) }
      ];
      var c = 100 + p, tough = [
        { t: L('Nach einer Erhöhung um ' + P + ' kennst du den neuen Preis. Gesucht ist der alte.', 'After an increase of ' + P + ' you know the new price. Find the old one.'), a: dv(1 + r), w: [mul(1 - r), mul(1 + r), dv(1 - r), dv(r)], e: L('Hin war es · ' + fac(1 + r) + ', zurück also ' + DIV + ' ' + fac(1 + r), 'Forwards it was · ' + fac(1 + r) + ', so backwards it is ' + DIV + ' ' + fac(1 + r)) },
        { t: L('Nach ' + P + ' Rabatt kennst du den Aktionspreis. Gesucht ist der alte Preis.', 'After a discount of ' + P + ' you know the sale price. Find the old price.'), a: dv(1 - r), w: [mul(1 + r), mul(1 - r), dv(1 + r), dv(r)], e: L('Hin war es · ' + fac(1 - r) + ', zurück also ' + DIV + ' ' + fac(1 - r), 'Forwards it was · ' + fac(1 - r) + ', so backwards it is ' + DIV + ' ' + fac(1 - r)) },
        { t: L('Die Zahl der Besucher steigt auf ' + pct(c) + '.', 'The number of visitors rises to ' + pct(c) + '.'), a: mul(c / 100), w: [mul(1 + c / 100), mul(r), dv(c / 100), mul(1 + r / 10)], e: L('„auf“ sagt, was am Ende da ist: ', '“to” tells you what is there at the end: ') + pct(c) + ' = ' + fac(c / 100) },
        { t: L('Die Zahl der Besucher steigt um ' + pct(c) + '.', 'The number of visitors rises by ' + pct(c) + '.'), a: mul(1 + c / 100), w: [mul(c / 100), mul(r), dv(c / 100), mul(2 + r / 10)], e: '100' + PC + ' + ' + pct(c) + ' = ' + pct(100 + c) + ' = ' + fac(1 + c / 100) },
        { t: L('Zuerst ' + P + ' teurer, dann ' + P + ' billiger.', 'First ' + P + ' up, then ' + P + ' down.'), a: mul(1 - r * r), w: [mul(1), mul(1 + r), mul(1 - r), mul(1 + r * r)], e: fac(1 + r) + ' · ' + fac(1 - r) + ' = ' + fac(1 - r * r) }
      ];
      return pick(hard ? tough : easy);
    }
    function next() {
      do { q = make(lev() === 'hard'); } while (q.t === last);
      last = q.t; done = false;
      var o = [q.a];
      q.w.forEach(function (w) { if (o.length < 4 && o.every(function (x) { return Math.abs(x.v - w.v) > 1e-6; })) o.push(w); });
      for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
      $('pq-q').textContent = q.t;
      box.textContent = ''; fb.innerHTML = '&nbsp;'; fb.className = 'pq-fb';
      o.forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = x.s;
        b.addEventListener('click', function () { answer(b, x); });
        if (x === q.a) b.setAttribute('data-ok', '');
        box.appendChild(b);
      });
    }
    function answer(b, x) {
      if (done) return;
      done = true; all++;
      var ok = x === q.a;
      if (ok) right++; else b.classList.add('is-no');
      box.querySelectorAll('.chip').forEach(function (c) { c.disabled = true; if (c.hasAttribute('data-ok')) c.classList.add('is-ok'); });
      fb.className = 'pq-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? L('Richtig!', 'Correct!') : L('Leider nein, richtig ist ', 'Not quite, the answer is ') + q.a.s + '.') + '</b> ' + q.e;
      $('pq-score').textContent = L(right + ' von ' + all + ' richtig', right + ' of ' + all + ' correct');
    }
    var lev = seg('pq-seg', next);
    $('pq-new').addEventListener('click', next);
    next();
  })();

  // ---------- Rechner ----------
  (function () {
    var mode = $('pc-mode'), out = $('pc-out'), ia = $('pc-a'), ib = $('pc-b');
    var LAB = {
      of: [L('Grundwert (das Ganze)', 'Base value (the whole)'), L('Prozentsatz in %', 'Percentage in %')],
      up: [L('Alter Wert', 'Old value'), L('Um wie viel % mehr?', 'By how many % more?')],
      down: [L('Alter Wert', 'Old value'), L('Um wie viel % weniger?', 'By how many % less?')],
      to: [L('Alter Wert', 'Old value'), L('Auf wie viel %?', 'To how many %?')],
      bup: [L('Neuer Wert', 'New value'), L('Er war um so viel % gestiegen', 'It had gone up by this many %')],
      bdown: [L('Neuer Wert', 'New value'), L('Er war um so viel % gesunken', 'It had gone down by this many %')],
      ch: [L('Alter Wert', 'Old value'), L('Neuer Wert', 'New value')]
    };
    function r() {
      var m = mode.value, a = parse(ia.value), b = parse(ib.value), f, h;
      $('pc-la').textContent = LAB[m][0]; $('pc-lb').textContent = LAB[m][1];
      function bad(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (!isFinite(a) || !isFinite(b)) return bad(L('Bitte beide Werte ausfüllen.', 'Please fill in both values.'));
      if (a < 0 || b < 0 || (m === 'ch' && a === 0)) return bad(L('Bitte positive Werte eingeben.', 'Please use positive values.'));
      if (m === 'ch') {
        f = b / a;
        out.innerHTML = row(L('Faktor', 'factor') + ' = ' + num(b, 4) + ' ' + DIV + ' ' + num(a, 4) + ' ' + eq(f, 4)) +
          row((Math.abs(f - round(f, 4)) < 1e-9 ? '= ' : '≈ ') + pct(f * 100) + ' &nbsp;→&nbsp; <b>' + meaning(f) + '</b>');
        return;
      }
      if ((m === 'down' && b > 100) || (m === 'bdown' && b >= 100)) return bad(L('So viel kann nicht wegkommen.', 'You cannot take away that much.'));
      var add = m === 'up' || m === 'bup', sub = m === 'down' || m === 'bdown';
      f = add ? 1 + b / 100 : sub ? 1 - b / 100 : b / 100;
      h = row(add || sub ? '100' + PC + (add ? ' + ' : ' − ') + num(b, 4) + PC + ' = ' + num(f * 100, 4) + PC + ' = ' + sp('cf', num(f, 6)) : num(b, 4) + PC + ' = ' + fr(num(b, 4), '100') + ' = ' + sp('cf', num(f, 6)));
      if (m === 'bup' || m === 'bdown') h += row(num(a, 4) + ' ' + DIV + ' ' + sp('cf', num(f, 6)) + ' <b>' + eq(a / f) + '</b>') + row(L('Alter Wert, also vor der Änderung', 'Old value, i.e. before the change'), 'hint');
      else h += row(num(a, 4) + ' · ' + sp('cf', num(f, 6)) + ' <b>' + eq(a * f) + '</b>');
      out.innerHTML = h;
    }
    [mode, ia, ib].forEach(function (e) { e.addEventListener('input', r); e.addEventListener('change', r); });
    r();
  })();
})();
