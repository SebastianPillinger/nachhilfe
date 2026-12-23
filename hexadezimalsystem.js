// Hexadezimalsystem: 16 Ziffern (0 bis F), Umrechnen Hex ↔ Dezimal ↔ Binär (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var HEX = '0123456789ABCDEF';
  var T = EN ? {
    dec: 'Decimal', bin: 'Binary', hex: 'Hex', rest: 'remainder', read: 'read the remainders from bottom to top',
    check: 'Check', zero: '0 stays 0.', place: 'place value', digit: 'digit', product: 'digit · place value',
    carry: function (k) { return k === 1 ? 'F + 1 = 10₁₆: the place becomes 0 and 1 is carried to the left.' : 'Both places are full: FF + 1 = 100₁₆.'; },
    max: 'Up to FF₁₆ = 255 here (2 places).', min: 'Below 0 is not possible here.',
    badDec: 'Please enter a whole number from 0 to 16,777,215.', badHex: 'A hex number only has the digits 0 to 9 and A to F (at most 6 places).',
    badBin: 'A binary number only has the digits 0 and 1 (at most 24 places).',
    groups: 'groups of 4 from the right, fill up with 0 on the left', each: 'each hex digit becomes 4 bits',
    viaHex: 'via hex: groups of 4', toDec: 'to decimal', toBin: 'to binary', toHex: 'to hex'
  } : {
    dec: 'Dezimal', bin: 'Binär', hex: 'Hex', rest: 'Rest', read: 'Reste von unten nach oben lesen',
    check: 'Probe', zero: '0 bleibt 0.', place: 'Stellenwert', digit: 'Ziffer', product: 'Ziffer · Stellenwert',
    carry: function (k) { return k === 1 ? 'F + 1 = 10₁₆: Die Stelle wird 0, links kommt 1 dazu (Übertrag).' : 'Beide Stellen sind voll: FF + 1 = 100₁₆.'; },
    max: 'Hier geht es bis FF₁₆ = 255 (2 Stellen).', min: 'Unter 0 geht es hier nicht.',
    badDec: 'Bitte eine ganze Zahl von 0 bis 16 777 215 eingeben.', badHex: 'Eine Hexzahl hat nur die Ziffern 0 bis 9 und A bis F (höchstens 6 Stellen).',
    badBin: 'Eine Binärzahl hat nur die Ziffern 0 und 1 (höchstens 24 Stellen).',
    groups: 'Vierergruppen von rechts, links mit 0 auffüllen', each: 'jede Hex-Ziffer wird zu 4 Bit',
    viaHex: 'über Hex: Vierergruppen', toDec: 'in Dezimal', toBin: 'in Binär', toHex: 'in Hex'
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
  function grp(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '\u202F'); }
  function sub(s, b) { return s + '<sub>' + b + '</sub>'; }
  function pad(s, n) { while (s.length < n) s = '0' + s; return s; }
  // Hex-Ziffer hervorheben, wenn Buchstabe
  function hx(s) { return String(s).replace(/[A-F]/g, function (m) { return '<span class="hl">' + m + '</span>'; }); }
  function clean(s) { return String(s).replace(/[\s\u202F.,]/g, '').toUpperCase(); }

  // ---------- Einstieg: 16 Ziffern ----------
  (function intro() {
    var svg = $('hx-intro'); if (!svg) return;
    svg.setAttribute('viewBox', '0 0 360 200');
    for (var d = 0; d < 16; d++) {
      var x = 8 + (d % 8) * 44, y = 10 + Math.floor(d / 8) * 92, L = d > 9;
      el('rect', { x: x, y: y, width: 38, height: 44, rx: 8, class: 'tile' + (L ? ' let' : '') }, svg);
      el('text', { x: x + 19, y: y + 32, 'text-anchor': 'middle', class: 'tile-d' + (L ? ' let' : '') }, svg, HEX[d]);
      if (L) el('text', { x: x + 19, y: y + 66, 'text-anchor': 'middle', class: 'cap' }, svg, d);
    }
  })();

  // ---------- Schritt 1: Zählen ----------
  (function count() {
    var svg = $('hx-count'); if (!svg) return;
    var out = $('hx-count-out'), v = 26;
    function show(extra) {
      var s = pad(v.toString(16).toUpperCase(), 2);
      clear(svg);
      svg.setAttribute('viewBox', '0 0 300 170');
      [16, 1].forEach(function (pv, k) {
        var x = 40 + k * 130, d = s[k], L = /[A-F]/.test(d);
        el('text', { x: x + 50, y: 24, 'text-anchor': 'middle', class: 'pv on' }, svg, pv + (EN ? 's' : 'er'));
        el('rect', { x: x, y: 36, width: 100, height: 96, rx: 14, class: 'tile' + (L ? ' let' : '') }, svg);
        el('text', { x: x + 50, y: 104, 'text-anchor': 'middle', class: 'tile-d big-d' + (L ? ' let' : '') }, svg, d);
        el('text', { x: x + 50, y: 160, 'text-anchor': 'middle', class: 'cap' }, svg, '= ' + HEX.indexOf(d) + ' · ' + pv);
      });
      out.innerHTML = row(T.hex + ' <b>' + sub(hx(v.toString(16).toUpperCase()), 16) + '</b> = ' +
        HEX.indexOf(s[0]) + ' · 16 + ' + HEX.indexOf(s[1]) + ' = <b>' + v + '</b>') + (extra || '');
    }
    document.querySelectorAll('[data-hx]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.getAttribute('data-hx');
        if (d === 0) { v = 0; return show(); }
        if (v + d > 255) return show(row(T.max, 'hint'));
        if (v + d < 0) return show(row(T.min, 'hint'));
        var before = v; v += d;
        var k = 0;
        if (d === 1 && before % 16 === 15) k = 1;
        show(k ? row(T.carry(k), 'note') : '');
      });
    });
    show();
  })();

  // ---------- Bausteine für den Rechenweg ----------
  // Hex -> Dezimal: Stellenwerttafel und Produkte
  function hexToDec(h) {
    var n = h.length, head = '', mid = '', body = '', parts = [], nums = [], sum = 0;
    for (var k = 0; k < n; k++) {
      var pv = Math.pow(16, n - 1 - k), d = HEX.indexOf(h[k]);
      head += '<th>' + grp(pv) + '</th>';
      mid += '<td class="on">' + hx(h[k]) + '</td>';
      body += '<td class="val">' + d + '</td>';
      if (d) { parts.push(d + ' · ' + grp(pv)); nums.push(grp(d * pv)); sum += d * pv; }
    }
    var html = '<div class="pwt-wrap"><table class="bs-pv-tab hx-tab"><tr>' + head + '</tr><tr>' + mid + '</tr>' +
      (/[A-F]/.test(h) ? '<tr>' + body + '</tr>' : '') + '</table></div>';
    if (!parts.length) return html + row('<b>' + sub('0', 16) + ' = 0</b>');
    html += row(sub(hx(h), 16) + ' = ' + parts.join(' + '));
    if (parts.length > 1) html += row('= ' + nums.join(' + '));
    return html + row('<b>= ' + grp(sum) + '</b>');
  }
  // Dezimal -> Basis (16 oder 2) mit Division
  function divTable(n, base) {
    var name = base === 16 ? 16 : 2;
    if (n === 0) return row(T.zero) + row('<b>0 = ' + sub('0', name) + '</b>');
    var rows = '', x = n, rests = [];
    while (x > 0) {
      var q = Math.floor(x / base), r = x % base;
      rests.push(HEX[r]);
      rows += '<tr><td>' + grp(x) + ' : ' + base + '</td><td>= ' + grp(q) + '</td><td class="rest">' +
        (r > 9 ? r + ' → ' + hx(HEX[r]) : r) + '</td></tr>';
      x = q;
    }
    var res = rests.slice().reverse().join('');
    return '<div class="bs-div"><table><tr><th></th><th></th><th>' + T.rest + '</th></tr>' + rows + '</table>' +
      '<div class="bs-up" aria-hidden="true"><span>↑</span></div></div>' +
      row('<span class="hint">' + T.read + '</span>') + row('<b>' + grp(n) + ' = ' + sub(hx(res), name) + '</b>');
  }
  // Hex -> Binär: jede Ziffer 4 Bit
  function hexToBin(h) {
    var head = '', body = '';
    for (var k = 0; k < h.length; k++) {
      head += '<th>' + hx(h[k]) + '</th>';
      body += '<td>' + pad(HEX.indexOf(h[k]).toString(2), 4) + '</td>';
    }
    var bin = h.split('').map(function (d) { return pad(HEX.indexOf(d).toString(2), 4); }).join('').replace(/^0+(?=\d)/, '');
    return '<div class="pwt-wrap"><table class="hx-nib"><tr>' + head + '</tr><tr>' + body + '</tr></table></div>' +
      row('<span class="hint">' + T.each + '</span>') + row('<b>' + sub(hx(h), 16) + ' = ' + sub(bin, 2) + '</b>');
  }
  // Binär -> Hex: Vierergruppen von rechts
  function binToHex(b) {
    var full = pad(b, Math.ceil(b.length / 4) * 4), head = '', body = '', res = '';
    for (var k = 0; k < full.length; k += 4) {
      var g = full.slice(k, k + 4), d = HEX[parseInt(g, 2)];
      var padded = k === 0 && full.length > b.length;
      head += '<th>' + (padded ? '<span class="padz">' + g.slice(0, full.length - b.length) + '</span>' + g.slice(full.length - b.length) : g) + '</th>';
      body += '<td>' + hx(d) + '</td>';
      res += d;
    }
    res = res.replace(/^0+(?=.)/, '');
    return '<div class="pwt-wrap"><table class="hx-nib bin-first"><tr>' + head + '</tr><tr>' + body + '</tr></table></div>' +
      row('<span class="hint">' + T.groups + '</span>') + row('<b>' + sub(b, 2) + ' = ' + sub(hx(res), 16) + '</b>');
  }

  // ---------- Schritt 2: Hex -> Dezimal ----------
  (function h2d() {
    var inp = $('hx-h2d'); if (!inp) return;
    var out = $('hx-h2d-out');
    function run() {
      var h = clean(inp.value).replace(/^0+(?=.)/, '');
      if (!/^[0-9A-F]{1,4}$/.test(h)) { out.innerHTML = '<p class="warn">' + T.badHex.replace('6', '4') + '</p>'; return; }
      out.innerHTML = hexToDec(h);
    }
    inp.addEventListener('input', run); run();
  })();

  // ---------- Schritt 3: Dezimal -> Hex ----------
  (function d2h() {
    var n = $('hx-d2h'); if (!n) return;
    var r = $('hx-d2h-r'), out = $('hx-d2h-out');
    function run() {
      var v = Math.max(0, Math.min(4095, Math.round(+String(n.value).replace(',', '.')) || 0));
      out.innerHTML = divTable(v, 16);
    }
    r.addEventListener('input', function () { n.value = r.value; run(); });
    n.addEventListener('input', function () { r.value = n.value; run(); });
    run();
  })();

  // ---------- Schritt 4: Hex <-> Binär ----------
  (function hb() {
    var inp = $('hx-hb'); if (!inp) return;
    var out = $('hx-hb-out'), lab = $('hx-hb-lab'), bH = $('hx-h2b'), bB = $('hx-b2h'), mode = 'h2b';
    function setMode(m) {
      mode = m;
      bH.setAttribute('aria-pressed', m === 'h2b'); bB.setAttribute('aria-pressed', m === 'b2h');
      lab.textContent = m === 'h2b' ? T.hex : T.bin;
      inp.value = m === 'h2b' ? '3F' : '1011010';
      run();
    }
    function run() {
      var s = clean(inp.value);
      if (mode === 'h2b') {
        s = s.replace(/^0+(?=.)/, '');
        if (!/^[0-9A-F]{1,6}$/.test(s)) { out.innerHTML = '<p class="warn">' + T.badHex + '</p>'; return; }
        out.innerHTML = hexToBin(s);
      } else {
        s = s.replace(/^0+(?=.)/, '');
        if (!/^[01]{1,24}$/.test(s)) { out.innerHTML = '<p class="warn">' + T.badBin + '</p>'; return; }
        out.innerHTML = binToHex(s);
      }
    }
    bH.addEventListener('click', function () { setMode('h2b'); });
    bB.addEventListener('click', function () { setMode('b2h'); });
    inp.addEventListener('input', run);
    setMode('h2b');
  })();

  // ---------- Rechner: jedes System in die zwei anderen ----------
  (function calc() {
    var inp = $('hc-in'); if (!inp) return;
    var out = $('hc-out'), lab = $('hc-lab'), mode = 'hex';
    var btn = { dec: $('hc-dec'), bin: $('hc-bin'), hex: $('hc-hex') };
    var start = { dec: '2024', bin: '11111111', hex: 'C0DE' };
    function setMode(m) {
      mode = m;
      for (var k in btn) btn[k].setAttribute('aria-pressed', k === m);
      lab.textContent = T[m];
      inp.value = start[m];
      run();
    }
    function h3(s) { return '<h3 class="hc-h">' + s + '</h3>'; }
    function run() {
      var s = clean(inp.value).replace(/^0+(?=.)/, ''), html = '', v, h, b;
      if (mode === 'dec') {
        if (!/^\d+$/.test(s) || +s > 16777215) { out.innerHTML = '<p class="warn">' + T.badDec + '</p>'; return; }
        v = +s; h = v.toString(16).toUpperCase();
        html = h3(T.toHex) + divTable(v, 16) + h3(T.toBin + ' (' + T.viaHex + ')') + hexToBin(h);
      } else if (mode === 'hex') {
        if (!/^[0-9A-F]{1,6}$/.test(s)) { out.innerHTML = '<p class="warn">' + T.badHex + '</p>'; return; }
        html = h3(T.toDec) + hexToDec(s) + h3(T.toBin) + hexToBin(s);
      } else {
        if (!/^[01]{1,24}$/.test(s)) { out.innerHTML = '<p class="warn">' + T.badBin + '</p>'; return; }
        h = parseInt(s, 2).toString(16).toUpperCase();
        html = h3(T.toHex) + binToHex(s) + h3(T.toDec + ' (' + T.viaHex.split(':')[0] + ')') + hexToDec(h);
      }
      out.innerHTML = html;
    }
    for (var k in btn) (function (k) { btn[k].addEventListener('click', function () { setMode(k); }); })(k);
    inp.addEventListener('input', run);
    setMode('hex');
  })();

  // ---------- Farbe mischen: Regler R, G, B und Hex-Code ----------
  (function color() {
    var inp = $('hx-col'); if (!inp) return;
    var out = $('hx-col-out'), svg = $('hx-col-fig');
    var keys = ['r', 'g', 'b'], names = EN ? ['Red', 'Green', 'Blue'] : ['Rot', 'Grün', 'Blau'];
    var num = {}, rng = {};
    keys.forEach(function (k) { num[k] = $('hx-' + k); rng[k] = $('hx-' + k + '-r'); });
    function hex2(v) { return pad(v.toString(16).toUpperCase(), 2); }
    function vals() {
      return keys.map(function (k) {
        var v = Math.round(+String(num[k].value).replace(',', '.'));
        if (!isFinite(v)) v = +rng[k].value;
        return Math.max(0, Math.min(255, v));
      });
    }
    function draw(v) {
      var code = v.map(hex2).join('');
      clear(svg);
      svg.setAttribute('viewBox', '0 0 320 230');
      el('rect', { x: 40, y: 10, width: 240, height: 150, rx: 18, class: 'hx-swatch', fill: '#' + code }, svg);
      var t = el('text', { x: 160, y: 206, 'text-anchor': 'middle', class: 'hx-code' }, svg);
      el('tspan', { class: 'hx-hash' }, t, '#');
      code.match(/../g).forEach(function (p, i) { el('tspan', { class: 'c' + keys[i] }, t, p); });
      return code;
    }
    function show(v) {
      draw(v);
      out.innerHTML = v.map(function (x, i) {
        var h = hex2(x);
        return row('<span class="c' + keys[i] + '">' + names[i] + '</span>: ' + x + ' = ' + Math.floor(x / 16) + ' · 16 + ' + (x % 16) +
          ' → <b>' + sub(hx(h), 16) + '</b>');
      }).join('');
    }
    // Regler und Zahlenfeld → Hex-Code
    function fromKnobs() {
      var v = vals();
      inp.value = v.map(hex2).join('');
      inp.classList.remove('bad');
      show(v);
    }
    keys.forEach(function (k) {
      rng[k].addEventListener('input', function () { num[k].value = rng[k].value; fromKnobs(); });
      num[k].addEventListener('input', function () {
        var v = +String(num[k].value).replace(',', '.');
        if (isFinite(v)) rng[k].value = Math.max(0, Math.min(255, Math.round(v)));
        fromKnobs();
      });
    });
    // Hex-Code → Regler
    inp.addEventListener('input', function () {
      var s = clean(inp.value).replace(/^#/, '');
      if (!/^[0-9A-F]{6}$/.test(s)) {
        inp.classList.add('bad');
        out.innerHTML = '<p class="warn">' + (EN ? 'Please enter 6 hex digits, e.g. FF8800.' : 'Bitte 6 Hex-Ziffern eingeben, z. B. FF8800.') + '</p>';
        return;
      }
      inp.classList.remove('bad');
      var v = [0, 1, 2].map(function (i) { return parseInt(s.slice(i * 2, i * 2 + 2), 16); });
      keys.forEach(function (k, i) { num[k].value = v[i]; rng[k].value = v[i]; });
      show(v);
    });
    fromKnobs();
  })();
})();
