// Dezimalsystem: Ziffern, Bündeln, Stellenwert, große Zahlen, Kommazahlen (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';

  // Stellen: Index 0 = Einer, positiv nach links, negativ nach rechts vom Komma
  var NAMES = EN ? {
    '8': ['HM', 'hundred millions'], '7': ['TM', 'ten millions'], '6': ['M', 'millions'],
    '5': ['HTh', 'hundred thousands'], '4': ['TTh', 'ten thousands'], '3': ['Th', 'thousands'],
    '2': ['H', 'hundreds'], '1': ['T', 'tens'], '0': ['O', 'ones'],
    '-1': ['t', 'tenths'], '-2': ['h', 'hundredths'], '-3': ['th', 'thousandths']
  } : {
    '8': ['HM', 'Hundertmillionen'], '7': ['ZM', 'Zehnmillionen'], '6': ['M', 'Millionen'],
    '5': ['HT', 'Hunderttausender'], '4': ['ZT', 'Zehntausender'], '3': ['T', 'Tausender'],
    '2': ['H', 'Hunderter'], '1': ['Z', 'Zehner'], '0': ['E', 'Einer'],
    '-1': ['z', 'Zehntel'], '-2': ['h', 'Hundertstel'], '-3': ['t', 'Tausendstel']
  };
  var SINGULAR = EN ? { '8': 'hundred million', '7': 'ten million', '6': 'million', '5': 'hundred thousand', '4': 'ten thousand',
    '3': 'thousand', '2': 'hundred', '1': 'ten', '0': 'one', '-1': 'tenth', '-2': 'hundredth', '-3': 'thousandth' }
    : { '8': 'Hundertmillion', '7': 'Zehnmillion', '6': 'Million', '5': 'Hunderttausender', '4': 'Zehntausender',
    '3': 'Tausender', '2': 'Hunderter', '1': 'Zehner', '0': 'Einer', '-1': 'Zehntel', '-2': 'Hundertstel', '-3': 'Tausendstel' };
  function unit(d, i) { return d === 1 ? SINGULAR[i] : NAMES[i][1]; }
  var T = EN ? {
    dec: '.', grp: ',', comma: 'point',
    bundle: function (n, a, b) { return '10 ' + a + ' are bundled into 1 ' + b + '.'; },
    max: 'Up to 999 here. For bigger numbers see step 4.',
    min: 'Below 0 is not possible here.',
    toBig: 'Please enter at most 9 digits before and 3 after the decimal point.',
    bad: 'Please enter a number, e.g. 3405.27',
    word: 'In words', value: 'value'
  } : {
    dec: ',', grp: '\u202F', comma: 'Komma',
    bundle: function (n, a, b) { return '10 ' + a + ' werden zu 1 ' + b + ' gebündelt.'; },
    max: 'Hier geht es bis 999. Größere Zahlen kommen in Schritt 4.',
    min: 'Unter 0 geht es hier nicht.',
    toBig: 'Bitte höchstens 9 Stellen vor und 3 nach dem Komma eingeben.',
    bad: 'Bitte eine Zahl eingeben, z. B. 3405,27',
    word: 'In Worten', value: 'Wert'
  };
  var PLURAL3 = EN ? ['ones', 'tens', 'hundreds'] : ['Einer', 'Zehner', 'Hunderter'];

  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function pc(i) { return 'p' + (i >= 0 ? i % 3 : 'd' + (-i)); } // Farbklasse pro Stelle
  function c(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }

  // Zahl als Ziffernfolge: { int: '3405', frac: '27' }
  function parseNum(s) {
    s = String(s).replace(/[\s\u202F\u00A0]/g, '');
    if (EN) s = s.replace(/,/g, ''); else s = s.replace(/\./g, '').replace(',', '.');
    if (!/^\d*(\.\d*)?$/.test(s) || s === '' || s === '.') return null;
    var p = s.split('.');
    var i = p[0].replace(/^0+(?=\d)/, '') || '0';
    var f = (p[1] || '').replace(/0+$/, '');
    return { int: i, frac: f };
  }
  function groupInt(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += T.grp;
      out += s[i];
    }
    return out;
  }
  function fmtNum(n) { return groupInt(n.int) + (n.frac ? T.dec + n.frac : ''); }
  function digitAt(n, i) {
    if (i >= 0) { var k = n.int.length - 1 - i; return k >= 0 ? +n.int[k] : 0; }
    return +(n.frac[-i - 1] || 0);
  }
  // Wert einer Stelle als Text: 100, 10, 1, 0,1 ...
  function placeValue(i) {
    if (i >= 0) return groupInt('1' + '0'.repeat(i));
    return '0' + T.dec + '0'.repeat(-i - 1) + '1';
  }

  // ---------- Zahlwörter ----------
  var DE1 = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
    'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  var DE10 = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  function de99(n) {
    if (n < 20) return DE1[n];
    var t = Math.floor(n / 10), e = n % 10;
    return e ? (e === 1 ? 'ein' : DE1[e]) + 'und' + DE10[t] : DE10[t];
  }
  function de999(n) {
    var h = Math.floor(n / 100), r = n % 100;
    return (h ? (h === 1 ? 'ein' : DE1[h]) + 'hundert' : '') + (r ? de99(r) : '');
  }
  function deWords(x) {
    if (x === 0) return 'null';
    var m = Math.floor(x / 1e6), t = Math.floor(x / 1000) % 1000, r = x % 1000, out = [];
    if (m) out.push(m === 1 ? 'eine Million' : de999(m) + ' Millionen');
    var rest = (t ? (t === 1 ? 'ein' : de999(t).replace(/eins$/, 'ein')) + 'tausend' : '') + (r ? de999(r) : '');
    if (rest) out.push(rest);
    return out.join(' ');
  }
  var EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function en99(n) { return n < 20 ? EN1[n] : EN10[Math.floor(n / 10)] + (n % 10 ? '-' + EN1[n % 10] : ''); }
  function en999(n) {
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(EN1[h] + ' hundred');
    if (r) out.push(en99(r));
    return out.join(' ');
  }
  function enWords(x) {
    if (x === 0) return 'zero';
    var m = Math.floor(x / 1e6), t = Math.floor(x / 1000) % 1000, r = x % 1000, out = [];
    if (m) out.push(en999(m) + ' million');
    if (t) out.push(en999(t) + ' thousand');
    if (r) out.push(en999(r));
    return out.join(' ');
  }
  function words(n) {
    var w = EN ? enWords(+n.int) : deWords(+n.int);
    if (n.frac) {
      var d = n.frac.split('').map(function (z) { return (EN ? EN1 : DE1)[+z]; }).join(' ');
      w += ' ' + T.comma + ' ' + d;
    }
    return w;
  }

  // ---------- Stellenwerttafel als HTML ----------
  // hi/lo: höchste und niedrigste Stelle; groups: Dreiergruppen kennzeichnen
  function table(n, hi, lo, groups) {
    var head = '', body = '', i;
    for (i = hi; i >= lo; i--) {
      var cls = pc(i) + (i === 0 && lo < 0 ? ' comma' : '') + (groups && i > 0 && i % 3 === 0 ? ' grp' : '');
      head += '<th class="' + cls + '" title="' + NAMES[i][1] + '">' + NAMES[i][0] + '</th>';
      var d = digitAt(n, i);
      var lead = i >= 0 && i > n.int.length - 1;
      body += '<td class="' + cls + (lead ? ' lead0' : '') + '">' + (lead ? '' : d) + '</td>';
    }
    return '<div class="pwt-wrap"><table class="pwt"><tr>' + head + '</tr><tr>' + body + '</tr></table></div>';
  }
  // Zerlegung: 3 · 1000 + 4 · 100 + ...
  function expand(n, skipZero) {
    var parts = [], hi = n.int.length - 1, lo = -n.frac.length;
    for (var i = hi; i >= lo; i--) {
      var d = digitAt(n, i);
      if (skipZero && d === 0 && !(hi === 0 && lo === 0)) continue;
      parts.push(c(pc(i), d + ' · ' + placeValue(i)));
    }
    return parts.join(' + ');
  }

  // Regler mit Zahlenfeld koppeln
  function knob(id, cb, dec) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = dec ? (+r.value).toFixed(2).replace('.', T.dec) : r.value; cb(); });
    n.addEventListener('input', function () {
      var v = parseFloat(String(n.value).replace(',', '.'));
      if (isFinite(v)) r.value = v; cb();
    });
    return function () {
      var v = parseFloat(String(n.value).replace(',', '.'));
      if (!isFinite(v)) v = parseFloat(r.value);
      return Math.max(parseFloat(r.min), Math.min(parseFloat(r.max), v));
    };
  }

  // ---------- Einstieg: die zehn Ziffern ----------
  (function intro() {
    var svg = $('dz-intro'); if (!svg) return;
    svg.setAttribute('viewBox', '0 0 360 230');
    for (var d = 0; d < 10; d++) {
      var x = 14 + (d % 5) * 68, y = 14 + Math.floor(d / 5) * 68;
      el('rect', { x: x, y: y, width: 58, height: 58, rx: 10, class: 'tile' }, svg);
      el('text', { x: x + 29, y: y + 41, 'text-anchor': 'middle', class: 'tile-d' }, svg, d);
    }
    el('text', { x: 180, y: 182, 'text-anchor': 'middle', class: 'cap' }, svg, EN ? 'and then?' : 'und dann?');
    var g = el('g', {}, svg);
    el('text', { x: 152, y: 220, 'text-anchor': 'end', class: 'big p1' }, g, '1');
    el('text', { x: 156, y: 220, class: 'big p0' }, g, '0');
    el('text', { x: 196, y: 214, class: 'cap' }, g, EN ? '= 1 ten, 0 ones' : '= 1 Zehner, 0 Einer');
  })();

  // ---------- Schritt 1: Bündeln ----------
  (function bundling() {
    var svg = $('dz-bundle'); if (!svg) return;
    var out = $('dz-bundle-out');
    var st = [3, 2, 1]; // E, Z, H
    var hl = -1, timers = [];
    var U = 6; // Kantenlänge eines Einers in Platte und Stange

    function draw() {
      clear(svg);
      svg.setAttribute('viewBox', '0 0 564 262');
      var cols = [{ x: 8, w: 356, i: 2 }, { x: 372, w: 96, i: 1 }, { x: 476, w: 80, i: 0 }];
      cols.forEach(function (col) {
        el('rect', { x: col.x, y: 4, width: col.w, height: 254, rx: 12, class: 'col-bg ' + pc(col.i) }, svg);
        el('text', { x: col.x + col.w / 2, y: 28, 'text-anchor': 'middle', class: 'col-h ' + pc(col.i) }, svg, PLURAL3[col.i]);
        el('text', { x: col.x + col.w / 2, y: 244, 'text-anchor': 'middle', class: 'col-d ' + pc(col.i) }, svg,
          st[col.i] > 9 ? '10' : st[col.i]);
      });
      var top = 46, k, x, y, q;
      // Hunderterplatten: 2 Reihen à 5, je 10 × 10 Einer
      for (k = 0; k < st[2]; k++) {
        x = 22 + (k % 5) * 68; y = top + Math.floor(k / 5) * 72;
        el('rect', { x: x, y: y, width: 10 * U, height: 10 * U, class: 'blk p2' + (hl === 2 && k === st[2] - 1 ? ' new' : '') }, svg);
        for (q = 1; q < 10; q++) {
          el('line', { x1: x + q * U, y1: y, x2: x + q * U, y2: y + 10 * U, class: 'blk-line' }, svg);
          el('line', { x1: x, y1: y + q * U, x2: x + 10 * U, y2: y + q * U, class: 'blk-line' }, svg);
        }
      }
      // Zehnerstangen: 2 Reihen à 5
      for (k = 0; k < st[1]; k++) {
        x = 388 + (k % 5) * 14; y = top + Math.floor(k / 5) * 72;
        var isNew = hl === 1 && k === st[1] - 1;
        el('rect', { x: x, y: y, width: U, height: 10 * U, class: 'blk p1' + (isNew ? ' new' : '') }, svg);
        for (q = 1; q < 10; q++) el('line', { x1: x, y1: y + q * U, x2: x + U, y2: y + q * U, class: 'blk-line' }, svg);
      }
      // Einerwürfel: 2 Spalten à 5
      for (k = 0; k < st[0]; k++) {
        x = 500 + Math.floor(k / 5) * 22; y = top + 6 + (k % 5) * 22;
        el('rect', { x: x, y: y, width: 10, height: 10, class: 'blk p0' }, svg);
      }
      // 10 gleiche markieren, die gleich gebündelt werden
      for (var i = 0; i < 2; i++) {
        if (st[i] === 10) {
          var box = i === 0 ? { x: 492, y: top - 2, w: 48, h: 118 } : { x: 380, y: top - 8, w: 80, h: 148 };
          el('rect', { x: box.x, y: box.y, width: box.w, height: box.h, rx: 8, class: 'bundle-box' }, svg);
        }
      }
    }
    function say(s) { out.innerHTML = s; }
    function status() {
      var v = st[2] * 100 + st[1] * 10 + st[0];
      say(row(c('p2', st[2] + ' H') + ' + ' + c('p1', st[1] + (EN ? ' T' : ' Z')) + ' + ' +
        c('p0', st[0] + (EN ? ' O' : ' E')) + ' = <b>' + v + '</b>'));
    }
    function stop() { timers.forEach(clearTimeout); timers = []; }
    // Schrittweise bündeln, mit kurzer Pause, damit man es sieht
    function settle() {
      for (var i = 0; i < 2; i++) {
        if (st[i] >= 10) {
          (function (i) {
            draw();
            say(row(T.bundle(10, PLURAL3[i], SINGULAR[i + 1]), 'note'));
            timers.push(setTimeout(function () {
              st[i] -= 10; st[i + 1] += 1; hl = i + 1; draw();
              timers.push(setTimeout(settle, 650));
            }, 900));
          })(i);
          return;
        }
      }
      hl = -1; draw(); status();
    }
    function finishNow() {
      stop();
      for (var i = 0; i < 2; i++) while (st[i] >= 10) { st[i] -= 10; st[i + 1]++; }
      hl = -1;
    }
    function add(d) {
      finishNow();
      var v = st[2] * 100 + st[1] * 10 + st[0];
      if (v + d > 999) { draw(); status(); say(out.innerHTML + row(T.max, 'hint')); return; }
      if (v + d < 0) { draw(); status(); say(out.innerHTML + row(T.min, 'hint')); return; }
      if (d === 1) { st[0]++; settle(); }
      else if (d === 10) { st[1]++; settle(); }
      else if (d === 100) { st[2]++; settle(); }
      else if (d === -1) {
        // Entbündeln: 1 Zehner aufmachen, wenn keine Einer da sind
        if (st[0] > 0) st[0]--;
        else if (st[1] > 0) { st[1]--; st[0] = 9; }
        else { st[2]--; st[1] = 9; st[0] = 9; }
        draw(); status();
      } else { st = [0, 0, 0]; draw(); status(); }
    }
    document.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () { add(+b.getAttribute('data-add')); });
    });
    draw(); status();
  })();

  // ---------- Schritt 2: 555 ----------
  (function same() {
    var svg = $('dz-555'); if (!svg) return;
    svg.setAttribute('viewBox', '0 0 420 200');
    var vals = ['500', '50', '5'];
    for (var k = 0; k < 3; k++) {
      var i = 2 - k, x = 120 + k * 64;
      el('rect', { x: x - 26, y: 14, width: 52, height: 62, rx: 10, class: 'tile ' + pc(i) }, svg);
      el('text', { x: x, y: 58, 'text-anchor': 'middle', class: 'tile-d ' + pc(i) }, svg, '5');
      var tx = 50 + k * 150;
      el('line', { x1: x, y1: 82, x2: tx, y2: 132, class: 'arr ' + pc(i) }, svg);
      el('text', { x: tx, y: 158, 'text-anchor': 'middle', class: 'val ' + pc(i) }, svg, vals[k]);
      el('text', { x: tx, y: 184, 'text-anchor': 'middle', class: 'cap' }, svg, '5 ' + PLURAL3[i]);
    }
  })();

  // ---------- Schritt 2: Stellenwerttafel ----------
  (function place() {
    var out = $('dz-place-out'); if (!out) return;
    var get = knob('dz-place', run);
    function run() {
      var v = Math.round(get());
      var n = { int: String(v), frac: '' };
      out.innerHTML = table(n, 3, 0) + row(fmtNum(n) + ' = ' + expand(n, false));
    }
    run();
  })();

  // ---------- Schritt 3: Null als Platzhalter ----------
  (function zero() {
    var a = $('dz-zero-a'), b = $('dz-zero-b'); if (!a) return;
    [[a, '35'], [b, '305']].forEach(function (p) {
      var n = { int: p[1], frac: '' };
      p[0].innerHTML = table(n, 2, 0) + row('<b>' + p[1] + '</b> = ' + expand(n, false));
    });
  })();

  // ---------- Schritt 4: große Zahlen ----------
  (function big() {
    var inp = $('dz-big'); if (!inp) return;
    var out = $('dz-big-out');
    function run() {
      var n = parseNum(inp.value);
      if (!n || n.frac) { out.innerHTML = '<p class="warn">' + T.bad.replace(/,27|\.27/, '') + '</p>'; return; }
      if (n.int.length > 9) { out.innerHTML = '<p class="warn">' + T.toBig + '</p>'; return; }
      out.innerHTML = table(n, 8, 0, true) + row('<b>' + fmtNum(n) + '</b>') + row(T.word + ': <b>' + words(n) + '</b>');
    }
    inp.addEventListener('input', run);
    run();
  })();

  // ---------- Schritt 5: Kommazahlen am Einerquadrat ----------
  (function decimals() {
    var svg = $('dz-square'); if (!svg) return;
    var out = $('dz-square-out');
    var get = knob('dz-dec', run, true);
    function run() {
      var v = Math.round(get() * 100);
      var z = Math.floor(v / 10), h = v % 10;
      clear(svg);
      svg.setAttribute('viewBox', '0 0 300 300');
      var S = 26, x0 = 20, y0 = 20;
      for (var col = 0; col < 10; col++) {
        for (var r = 0; r < 10; r++) {
          var cls = 'cell';
          if (col < z) cls += ' pd1';
          else if (col === z && r >= 10 - h) cls += ' pd2';
          el('rect', { x: x0 + col * S, y: y0 + r * S, width: S, height: S, class: cls }, svg);
        }
      }
      for (col = 1; col < 10; col++) el('line', { x1: x0 + col * S, y1: y0, x2: x0 + col * S, y2: y0 + 10 * S, class: 'strip' }, svg);
      el('rect', { x: x0, y: y0, width: 10 * S, height: 10 * S, class: 'unit' }, svg);
      var shown = (v / 100).toFixed(2).replace('.', T.dec);
      var html = table({ int: '0', frac: String(v % 100).padStart(2, '0') }, 0, -2) +
        row('<b>' + shown + '</b> = ' + c('pd1', z + ' ' + unit(z, -1)) + ' + ' + c('pd2', h + ' ' + unit(h, -2)));
      if (v < 100) html += row('= ' + v + ' ' + unit(v, -2), 'hint');
      else html = table({ int: '1', frac: '00' }, 0, -2) + row('<b>' + shown + '</b> = ' + c('p0', (EN ? '1 one' : '1 Einer')) + ' = 10 ' + NAMES['-1'][1]);
      out.innerHTML = html;
    }
    run();
  })();

  // ---------- Rechner ----------
  (function calc() {
    var inp = $('dc-in'); if (!inp) return;
    var out = $('dc-out');
    function run() {
      var n = parseNum(inp.value);
      if (!n) { out.innerHTML = '<p class="warn">' + T.bad + '</p>'; return; }
      if (n.int.length > 9 || n.frac.length > 3) { out.innerHTML = '<p class="warn">' + T.toBig + '</p>'; return; }
      var hi = Math.max(0, n.int.length - 1), lo = -n.frac.length;
      var html = table(n, hi, lo, true);
      var parts = [];
      for (var i = hi; i >= lo; i--) {
        var d = digitAt(n, i);
        if (d === 0) continue;
        parts.push(row(c(pc(i), '<b>' + d + '</b> ' + unit(d, i)) + ' <span class="op">' + T.value + ' ' + d + ' · ' + placeValue(i) +
          ' = ' + valueText(d, i) + '</span>'));
      }
      html += parts.join('');
      html += row(fmtNum(n) + ' = ' + expand(n, true), 'sum');
      html += row(T.word + ': <b>' + words(n) + '</b>');
      out.innerHTML = html;
    }
    function valueText(d, i) {
      if (i >= 0) return groupInt(d + '0'.repeat(i));
      return '0' + T.dec + '0'.repeat(-i - 1) + d;
    }
    inp.addEventListener('input', run);
    run();
  })();
})();
