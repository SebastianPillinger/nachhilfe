// Binärsystem: zwei Ziffern, Stellenwerte verdoppeln sich, Umrechnung in beide Richtungen (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var T = EN ? {
    on: 'on = 1', off: 'off = 0', dec: 'Decimal', bin: 'Binary', rest: 'remainder', read: 'read the remainders from bottom to top',
    check: 'Check', carry: function (k) { return k === 1 ? '1 + 1 = 10₂: the place becomes 0 and 1 is carried to the left.' : 'Several places are full at once: each becomes 0, the carry moves on to the left.'; },
    max: 'Up to 15 here (4 places). Step 2 has more places.', min: 'Below 0 is not possible here.',
    badDec: 'Please enter a whole number from 0 to 1,000,000.', badBin: 'A binary number only has the digits 0 and 1 (at most 24 places).',
    add: 'add the place values with a 1', zero: '0 stays 0.'
  } : {
    on: 'an = 1', off: 'aus = 0', dec: 'Dezimal', bin: 'Binär', rest: 'Rest', read: 'Reste von unten nach oben lesen',
    check: 'Probe', carry: function (k) { return k === 1 ? '1 + 1 = 10₂: Die Stelle wird 0, links kommt 1 dazu (Übertrag).' : 'Mehrere Stellen sind auf einmal voll: Jede wird 0, der Übertrag wandert weiter nach links.'; },
    max: 'Hier geht es bis 15 (4 Stellen). In Schritt 2 gibt es mehr Stellen.', min: 'Unter 0 geht es hier nicht.',
    badDec: 'Bitte eine ganze Zahl von 0 bis 1 000 000 eingeben.', badBin: 'Eine Binärzahl hat nur die Ziffern 0 und 1 (höchstens 24 Stellen).',
    add: 'Stellenwerte mit einer 1 addieren', zero: '0 bleibt 0.'
  };

  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function c(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function grp(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '\u202F'); }
  function b2(s) { return s + '<sub>2</sub>'; }
  function pad(s, n) { while (s.length < n) s = '0' + s; return s; }

  // Lampenreihe zeichnen: bits als String, Stellenwerte darüber
  function lamps(svg, bits, o) {
    o = o || {};
    clear(svg);
    var n = bits.length, gap = o.gap || 74, W = n * gap + 20, H = o.values === false ? 130 : 160;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var top = o.values === false ? 10 : 40;
    for (var k = 0; k < n; k++) {
      var cx = 10 + gap / 2 + k * gap, on = bits[k] === '1', pv = Math.pow(2, n - 1 - k);
      if (o.values !== false) el('text', { x: cx, y: 24, 'text-anchor': 'middle', class: 'pv' + (on ? ' on' : '') }, svg, pv);
      if (on) el('circle', { cx: cx, cy: top + 30, r: 30, class: 'glow' }, svg);
      el('circle', { cx: cx, cy: top + 30, r: 22, class: 'bulb' + (on ? ' on' : '') }, svg);
      el('rect', { x: cx - 9, y: top + 52, width: 18, height: 10, rx: 2, class: 'socket' }, svg);
      el('text', { x: cx, y: top + 100, 'text-anchor': 'middle', class: 'bit' + (on ? ' on' : '') }, svg, bits[k]);
    }
  }

  // ---------- Einstieg ----------
  (function intro() {
    var svg = $('bs-intro'); if (!svg) return;
    lamps(svg, '1011', { values: false, gap: 70 });
    svg.setAttribute('viewBox', '0 0 300 160');
    el('text', { x: 150, y: 150, 'text-anchor': 'middle', class: 'cap' }, svg, T.on + ', ' + T.off);
  })();

  // ---------- Schritt 1: Zählen ----------
  (function count() {
    var svg = $('bs-count'); if (!svg) return;
    var out = $('bs-count-out'), v = 5;
    function show(extra) {
      var s = pad(v.toString(2), 4);
      lamps(svg, s);
      out.innerHTML = row(T.dec + ' <b>' + v + '</b> = ' + T.bin + ' <b>' + b2(v.toString(2)) + '</b>') + (extra || '');
    }
    document.querySelectorAll('[data-bs]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.getAttribute('data-bs');
        if (d === 0) { v = 0; return show(); }
        if (v + d > 15) return show(row(T.max, 'hint'));
        if (v + d < 0) return show(row(T.min, 'hint'));
        var before = v; v += d;
        var carries = 0;
        if (d === 1) { var x = before; while (x & 1) { carries++; x >>= 1; } }
        show(carries ? row(T.carry(carries), 'note') : '');
      });
    });
    show();
  })();

  // ---------- Schritt 2: Bits schalten ----------
  (function toggles() {
    var box = $('bs-bits'); if (!box) return;
    var out = $('bs-bits-out');
    var state = [0, 0, 0, 0, 1, 0, 1, 1]; // 11
    var btns = [];
    state.forEach(function (_, k) {
      var pv = Math.pow(2, 7 - k);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'bs-bit';
      b.innerHTML = '<span class="bs-pv">' + pv + '</span><span class="bs-lamp" aria-hidden="true"></span><span class="bs-d"></span>';
      b.addEventListener('click', function () { state[k] = 1 - state[k]; run(); });
      box.appendChild(b); btns.push(b);
    });
    function run() {
      var sum = 0, parts = [];
      state.forEach(function (s, k) {
        var pv = Math.pow(2, 7 - k);
        btns[k].setAttribute('aria-pressed', s ? 'true' : 'false');
        btns[k].setAttribute('aria-label', pv + ': ' + s);
        btns[k].querySelector('.bs-d').textContent = s;
        if (s) { sum += pv; parts.push(pv); }
      });
      var bin = state.join('').replace(/^0+(?=\d)/, '');
      out.innerHTML = row('<b>' + b2(bin) + '</b> = ' + (parts.length ? parts.map(function (p) { return c('on', p); }).join(' + ') : '0') + ' = <b>' + sum + '</b>');
    }
    run();
  })();

  // ---------- Division durch 2 als Tabelle ----------
  function divTable(n) {
    if (n === 0) return row(T.zero) + row('<b>0 = ' + b2('0') + '</b>');
    var rows = '', x = n, rests = [];
    while (x > 0) {
      var q = Math.floor(x / 2), r = x % 2;
      rests.push(r);
      rows += '<tr><td>' + grp(x) + ' : 2</td><td>= ' + grp(q) + '</td><td class="rest">' + r + '</td></tr>';
      x = q;
    }
    var bin = rests.slice().reverse().join('');
    var check = [];
    for (var k = 0; k < bin.length; k++) if (bin[k] === '1') check.push(grp(Math.pow(2, bin.length - 1 - k)));
    return '<div class="bs-div"><table><tr><th></th><th></th><th>' + T.rest + '</th></tr>' + rows + '</table>' +
      '<div class="bs-up" aria-hidden="true"><span>↑</span></div></div>' +
      row(c('hint', T.read)) + row('<b>' + grp(n) + ' = ' + b2(bin) + '</b>') +
      row(T.check + ': ' + check.join(' + ') + ' = ' + grp(n), 'hint');
  }
  // Binär -> Dezimal mit Stellenwerten
  function binSteps(bin) {
    var n = bin.length, head = '', body = '', parts = [], sum = 0;
    for (var k = 0; k < n; k++) {
      var pv = Math.pow(2, n - 1 - k), on = bin[k] === '1';
      head += '<th' + (on ? ' class="on"' : '') + '>' + grp(pv) + '</th>';
      body += '<td' + (on ? ' class="on"' : '') + '>' + bin[k] + '</td>';
      if (on) { parts.push(grp(pv)); sum += pv; }
    }
    return '<div class="pwt-wrap"><table class="bs-pv-tab"><tr>' + head + '</tr><tr>' + body + '</tr></table></div>' +
      row(c('hint', T.add)) +
      row('<b>' + b2(bin) + '</b> = ' + (parts.length ? parts.join(' + ') : '0') + ' = <b>' + grp(sum) + '</b>');
  }

  // ---------- Schritt 3: Dezimal -> Binär ----------
  (function toBin() {
    var n = $('bs-div'); if (!n) return;
    var r = $('bs-div-r'), out = $('bs-div-out');
    function run() {
      var v = Math.max(0, Math.min(255, Math.round(+String(n.value).replace(',', '.')) || 0));
      out.innerHTML = divTable(v);
    }
    r.addEventListener('input', function () { n.value = r.value; run(); });
    n.addEventListener('input', function () { r.value = n.value; run(); });
    run();
  })();

  // ---------- Rechner ----------
  (function calc() {
    var inp = $('bc-in'); if (!inp) return;
    var out = $('bc-out'), lab = $('bc-lab');
    var bD = $('bc-d2b'), bB = $('bc-b2d'), mode = 'd2b';
    function setMode(m) {
      mode = m;
      bD.setAttribute('aria-pressed', m === 'd2b'); bB.setAttribute('aria-pressed', m === 'b2d');
      lab.textContent = m === 'd2b' ? T.dec : T.bin;
      inp.value = m === 'd2b' ? '45' : '101101';
      inp.setAttribute('inputmode', 'numeric');
      run();
    }
    function run() {
      var s = inp.value.replace(/[\s\u202F.,]/g, '');
      if (mode === 'd2b') {
        if (!/^\d+$/.test(s) || +s > 1e6) { out.innerHTML = '<p class="warn">' + T.badDec + '</p>'; return; }
        out.innerHTML = divTable(+s);
      } else {
        s = s.replace(/₂$/, '');
        if (!/^[01]+$/.test(s) || s.length > 24) { out.innerHTML = '<p class="warn">' + T.badBin + '</p>'; return; }
        out.innerHTML = binSteps(s.replace(/^0+(?=\d)/, ''));
      }
    }
    bD.addEventListener('click', function () { setMode('d2b'); });
    bB.addEventListener('click', function () { setMode('b2d'); });
    inp.addEventListener('input', run);
    setMode('d2b');
  })();
})();
