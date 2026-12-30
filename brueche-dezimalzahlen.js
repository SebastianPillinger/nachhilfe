// Brüche und Dezimalzahlen: darstellen, erweitern, kürzen, gemeinsamer Nenner, + − · :, umwandeln, Dezimalzahlen rechnen (DE und EN).
// Eigenständig, braucht nur reveal.js für das Aufdecken.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  var DEC = EN ? '.' : ',', DIV = EN ? '÷' : ':';
  function L(de, en) { return EN ? en : de; }
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function n(x) { return String(x).replace('-', '−').replace('.', DEC); }
  function sp(cls, s) { return '<span class="' + cls + '">' + s + '</span>'; }
  function fr(z, d) { return '<span class="fr"><span>' + z + '</span><span>' + d + '</span></span>'; }
  function F(z, d) { return (z < 0 ? '−' : '') + fr(Math.abs(z), d); }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function red(z, d) { var g = gcd(z, d); return d / g === 1 ? n(z / g) : F(z / g, d / g); }
  function mixed(z, d) {
    var g = gcd(z, d), a = Math.abs(z / g), b = d / g;
    if (b === 1 || a < b) return red(z, d);
    return (z < 0 ? '−' : '') + '<span class="mix">' + Math.floor(a / b) + fr(a % b, b) + '</span>';
  }
  // " = gekürzt = gemischt", soweit es etwas Neues ist
  function tail(z, d) {
    var g = gcd(z, d), s = '';
    if (g > 1 || d === 1) s += ' = <b>' + red(z, d) + '</b>';
    if (d / g > 1 && Math.abs(z) > d) s += ' = <b>' + mixed(z, d) + '</b>';
    return s;
  }
  function knob(id, cb) {
    var i = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { i.value = r.value; cb(); });
    i.addEventListener('input', function () { var v = parseInt(i.value, 10); if (isFinite(v)) r.value = v; cb(); });
    return {
      get: function () {
        var v = parseInt(i.value, 10);
        if (!isFinite(v)) v = parseInt(r.value, 10);
        return Math.max(+i.min, Math.min(+i.max, v));
      },
      set: function (v) { i.value = r.value = v; },
      max: function (m) { if (+i.max !== m) { var v = this.get(); i.max = r.max = m; if (v > m) i.value = r.value = m; } }
    };
  }
  // Regler für Kommazahlen: zählt ganze Zehntel oder Hundertstel, zeigt die Kommazahl an
  function dknob(id, places, cb) {
    var r = $(id + '-r'), o = $(id);
    function show() { o.textContent = n(ds(+r.value, places)); r.setAttribute('aria-valuetext', o.textContent); }
    r.addEventListener('input', function () { show(); cb(); });
    show();
    return { get: function () { return +r.value; } };
  }
  function seg(id, cb) {
    var bs = $(id).querySelectorAll('button');
    function set(v) { bs.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === v ? 'true' : 'false'); }); }
    bs.forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-v')); cb(); }); });
    var get = function () { return $(id).querySelector('[aria-pressed="true"]').getAttribute('data-v'); };
    get.set = set;
    return get;
  }
  function run(f) { f(); window.addEventListener('resize', f); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------- Kommazahlen exakt: ganze Zahl v und s Stellen hinter dem Komma ----------
  // ds(48, 2) = "0.48"
  function ds(v, s) {
    var neg = v < 0, t = String(Math.abs(v));
    while (t.length <= s) t = '0' + t;
    return (neg ? '-' : '') + (s ? t.slice(0, -s) + '.' + t.slice(-s) : t);
  }
  function trim(v, s) { while (s > 0 && v % 10 === 0) { v /= 10; s--; } return { v: v, s: s }; }
  function D(v, s) { var t = trim(v, s); return n(ds(t.v, t.s)); }
  // Schriftlich dividieren (z, q > 0): Ganze, Ziffern mit Resten, rep = ab hier wiederholt es sich
  function ldiv(z, q, limit) {
    var r = z % q, res = { int: Math.floor(z / q), r0: r, st: [], rep: -1 }, seen = {};
    while (r && res.st.length < limit) {
      if (seen[r] != null) { res.rep = seen[r]; break; }
      seen[r] = res.st.length;
      var d = Math.floor(r * 10 / q), nr = r * 10 % q;
      res.st.push({ r: r, d: d, nr: nr });
      r = nr;
    }
    if (r && res.rep < 0 && seen[r] != null) res.rep = seen[r];
    res.end = r === 0;
    return res;
  }
  // Ergebnis der Division als Text, Periode mit Strich darüber
  function dtext(z, q) {
    var neg = z < 0, a = Math.abs(z), x = ldiv(a, q, 14);
    var d = x.st.map(function (s) { return s.d; }).join(''), t = (neg ? '−' : '') + x.int;
    if (x.end) return { h: t + (d ? DEC + d : ''), exact: true };
    if (x.rep >= 0 && d.length - x.rep <= 6) return { h: t + DEC + d.slice(0, x.rep) + sp('per', d.slice(x.rep)), exact: true, per: true };
    return { h: n(String(Math.round(z / q * 1e4) / 1e4)), exact: false };
  }

  // ---------- Umschalten: ein Schritt, mehrere Teile, sichtbar ist einer ----------
  // Adressen wie #s7 öffnen den richtigen Teil. Grafiken messen ihre Breite, darum nach dem Umschalten 'resize'.
  (function () {
    function show(p, focus) {
      if (!p.hidden) return;
      var list = p.parentNode.querySelector('.bd-tabs');
      list.querySelectorAll('button').forEach(function (b) {
        var on = b.getAttribute('aria-controls') === p.id;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        $(b.getAttribute('aria-controls')).hidden = !on;
        if (on && focus) b.focus();
      });
      window.dispatchEvent(new Event('resize'));
    }
    document.querySelectorAll('.bd-tabs').forEach(function (list) {
      var bs = Array.prototype.slice.call(list.querySelectorAll('button'));
      function go(b, focus) {
        show($(b.getAttribute('aria-controls')), focus);
        if (history.replaceState) history.replaceState(null, '', '#' + b.getAttribute('aria-controls'));
      }
      bs.forEach(function (b, i) {
        b.addEventListener('click', function () { go(b); });
        b.addEventListener('keydown', function (ev) {
          var k = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
          if (k) { ev.preventDefault(); go(bs[(i + k + bs.length) % bs.length], true); }
        });
      });
    });
    function jump(id) {
      var t = id && $(id), p = t && t.closest('.bd-tab');
      if (!p) return;
      show(p);
      p.closest('section').scrollIntoView({ block: 'start' });
    }
    function hash() { jump(location.hash.slice(1)); }
    window.addEventListener('hashchange', hash);
    window.addEventListener('load', hash);
    document.addEventListener('click', function (ev) { // gleicher Link noch einmal: kein hashchange
      var a = ev.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href') === location.hash) setTimeout(hash, 0);
    });
  })();

  // ---------- Bilder ----------
  function width(svg) { return Math.round(Math.max(290, Math.min(640, svg.parentNode.clientWidth || 640))); }
  function start(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); return width(svg); }
  function box(svg, w, h) { svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); }
  function rect(p, x, y, w, h, cls, more) { var a = { x: x, y: y, width: w, height: h, 'class': cls }; for (var k in more || {}) a[k] = more[k]; return el('rect', a, p); }
  function txt(p, x, y, s, cls, anchor) { return el('text', { x: x, y: y, 'class': cls || '', 'text-anchor': anchor || 'middle' }, p, s); }
  function sfr(p, x, y, z, d, cls) {
    var w = Math.max(String(z).length, String(d).length) * 9 + 6;
    txt(p, x, y, z, 'sf ' + (cls || ''));
    el('line', { x1: x - w / 2, x2: x + w / 2, y1: y + 5, y2: y + 5, 'class': 'sfl' }, p);
    txt(p, x, y + 20, d, 'sf ' + (cls || ''));
  }
  // Balken = ein Ganzes, in cut Stücke geteilt
  function bar(svg, x, y, w, h, cut, cls) {
    for (var c = 0; c < cut; c++) rect(svg, x + c * w / cut, y, w / cut, h, 'pc ' + cls(c));
    rect(svg, x, y, w, h, 'whole');
  }

  // ---------- Flächen und Strecken ----------
  (function () {
    var svg = $('z1-fig'), a, b, form, on = [], last = 0;
    // Teiler für ein möglichst quadratisches Muster
    function rows(q) { var r = 1; for (var i = 2; i * i <= q; i++) if (q % i === 0) r = i; return r; }
    function count() { return on.filter(Boolean).length; }
    function fromKnobs() {
      var q = b.get(); a.max(q);
      var z = a.get(); on = [];
      for (var i = 0; i < q; i++) on.push(i < z);
      draw();
    }
    function draw() {
      var q = b.get(), W = start(svg), H = 230, f = form(), pieces = [], i;
      box(svg, W, H);
      if (f === 'c') {
        var cx = W / 2, cy = H / 2, R = 104;
        for (i = 0; i < q; i++) {
          var p0 = i / q * 2 * Math.PI, p1 = (i + 1) / q * 2 * Math.PI;
          pieces.push(el('path', { d: 'M' + cx + ' ' + cy + 'L' + (cx + R * Math.sin(p0)) + ' ' + (cy - R * Math.cos(p0)) + 'A' + R + ' ' + R + ' 0 ' + (q < 2 ? 1 : 0) + ' 1 ' + (cx + R * Math.sin(p1)) + ' ' + (cy - R * Math.cos(p1)) + 'Z' }, svg));
        }
        el('circle', { cx: cx, cy: cy, r: R, 'class': 'whole' }, svg);
      } else if (f === 'l') {
        var x0 = 12, u = W - 24, y = 112;
        for (i = 0; i < q; i++) pieces.push(rect(svg, x0 + i * u / q, y - 7, u / q, 14, ''));
        for (i = 0; i <= q; i++) el('line', { x1: x0 + i * u / q, x2: x0 + i * u / q, y1: y - 18, y2: y + 18, 'class': 'ax' }, svg);
        txt(svg, W / 2, y + 52, L('ganze Strecke = 1', 'whole line = 1'), 'flab');
      } else {
        var r = f === 'q' ? rows(q) : 1, c = q / r, w = f === 'q' ? 208 : Math.min(420, W - 16), h = f === 'q' ? 208 : 130;
        var x = (W - w) / 2, y1 = (H - h) / 2;
        for (i = 0; i < q; i++) pieces.push(rect(svg, x + (i % c) * w / c, y1 + Math.floor(i / c) * h / r, w / c, h / r, ''));
        rect(svg, x, y1, w, h, 'whole');
      }
      pieces.forEach(function (p, k) {
        p.setAttribute('class', 'pc tap ' + (on[k] ? 'q1' : 'q0'));
        p.addEventListener('click', function () { on[k] = !on[k]; if (count()) a.set(count()); draw(); });
      });
      var z = count();
      $('z1-out').innerHTML = row(L('Unten: ', 'Bottom: ') + sp('nn', q) + L(' gleich große Teile', ' equal parts') + '. ' + L('Oben: ', 'Top: ') + sp('zz', z) + L(z === 1 ? ' Teil ist blau.' : ' Teile sind blau.', z === 1 ? ' part is blue.' : ' parts are blue.')) +
        row(L('Blau: ', 'Blue: ') + '<b>' + fr(sp('zz', z), sp('nn', q)) + '</b> &nbsp; ' + L('Grau: ', 'Grey: ') + fr(q - z, q), 'res');
    }
    a = knob('z1-a', fromKnobs); b = knob('z1-b', fromKnobs); form = seg('z1-form', draw);
    fromKnobs(); window.addEventListener('resize', draw);
  })();

  // ---------- Zahlenstrahl ----------
  (function () {
    var svg = $('z2-fig'), b, z = 5, aim = [3, 5], won, W, x0 = 20, u;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var bg = el('g', {}, svg), h = el('circle', { r: 13, 'class': 'handle hA', tabindex: 0, role: 'slider', 'aria-label': L('Punkt am Zahlenstrahl', 'Point on the number line') }, svg);
    var dot = el('circle', { r: 5, 'class': 'hdot hA', 'pointer-events': 'none' }, svg);
    svg.style.touchAction = 'pan-y pinch-zoom';
    function draw() {
      var q = b.get(), y = 86, i, x;
      W = width(svg); u = (W - 2 * x0) / 2;
      z = Math.max(0, Math.min(2 * q, z));
      box(svg, W, 160);
      while (bg.firstChild) bg.removeChild(bg.firstChild);
      for (i = 0; i < z; i++) {
        var xa = x0 + i * u / q, xb = x0 + (i + 1) * u / q, hh = Math.min(30, u / q * 0.7);
        el('path', { d: 'M' + xa + ' ' + (y - 4) + 'Q' + (xa + xb) / 2 + ' ' + (y - 4 - 2 * hh) + ' ' + xb + ' ' + (y - 4), 'class': 'hop' }, bg);
      }
      el('line', { x1: x0 - 12, x2: W - 4, y1: y, y2: y, 'class': 'ax' }, bg);
      el('path', { d: 'M' + (W - 12) + ' ' + (y - 6) + 'L' + (W - 3) + ' ' + y + 'L' + (W - 12) + ' ' + (y + 6), 'class': 'ax' }, bg);
      for (i = 0; i <= 2 * q; i++) {
        x = x0 + i * u / q;
        var whole = i % q === 0;
        el('line', { x1: x, x2: x, y1: y - (whole ? 14 : 8), y2: y + (whole ? 14 : 8), 'class': 'ax' }, bg);
        if (whole) txt(bg, x, y + 40, i / q, 'pval');
        else if (i === z || u / q >= 27) sfr(bg, x, y + 32, i, q, i === z ? 'cz' : 'mut');
      }
      x = x0 + z * u / q;
      [h, dot].forEach(function (c) { c.setAttribute('cx', x); c.setAttribute('cy', y); });
      h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', 2 * q); h.setAttribute('aria-valuenow', z); h.setAttribute('aria-valuetext', z + '/' + q);
      $('z2-out').innerHTML = row(L('Von 0 aus ', 'From 0: ') + sp('zz', z) + L(z === 1 ? ' Schritt zu je ' : ' Schritte zu je ', z === 1 ? ' step of ' : ' steps of ') + fr(1, sp('nn', q)) + ' → <b>' + fr(sp('zz', z), sp('nn', q)) + '</b>' + (z ? tail(z, q) : ' = <b>0</b>'));
      won = z * aim[1] === q * aim[0];
      $('z2-aim').innerHTML = L('Such den Punkt ', 'Find the point ') + fr(aim[0], aim[1]) + (won ? ' <b class="gg">✓ ' + L('Gefunden!', 'Found it!') + '</b>' : '');
    }
    function to(ev) {
      var r = svg.getBoundingClientRect();
      z = Math.round(((ev.clientX - r.left) / r.width * W - x0) / (u / b.get()));
      draw();
    }
    var drag = false;
    svg.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'touch' && ev.target !== h) return;
      drag = true; to(ev); if (ev.cancelable && ev.pointerType !== 'touch') ev.preventDefault(); h.focus({ preventScroll: true });
    });
    window.addEventListener('pointermove', function (ev) { if (drag) to(ev); });
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () { drag = false; }); });
    h.addEventListener('keydown', function (ev) {
      var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (d) { z += d; draw(); ev.preventDefault(); }
    });
    b = knob('z2-b', draw);
    $('z2-new').addEventListener('click', function () {
      var q, y;
      do { q = ri(2, 10); y = ri(1, 2 * q - 1); } while (gcd(y, q) > 1 || (y === aim[0] && q === aim[1]) || y * b.get() === z * q);
      aim = [y, q]; draw();
    });
    run(draw);
  })();

  // ---------- Erweitern ----------
  (function () {
    var a, b, k;
    function d() {
      var svg = $('z3-fig'), W = start(svg), q = b.get(); a.max(q);
      var z = a.get(), m = k.get(), gap = 44, w = Math.min(250, (W - gap - 8) / 2), h = Math.round(w * 0.72), x0 = (W - 2 * w - gap) / 2, i, j;
      box(svg, W, h + 60);
      [1, m].forEach(function (r, s) {
        var x = x0 + s * (w + gap);
        for (j = 0; j < r; j++) for (i = 0; i < q; i++) rect(svg, x + i * w / q, 4 + j * h / r, w / q, h / r, 'pc ' + (i < z ? 'q1' : 'q0'));
        for (j = 1; j < r; j++) el('line', { x1: x, x2: x + w, y1: 4 + j * h / r, y2: 4 + j * h / r, 'class': 'knife' }, svg);
        rect(svg, x, 4, w, h, 'whole');
        sfr(svg, x + w / 2, h + 28, z * r, q * r);
      });
      txt(svg, W / 2, h / 2 + 12, '=', 'eq');
      $('z3-out').innerHTML = row(fr(sp('zz', z), sp('nn', q)) + ' = ' + fr(sp('zz', z) + ' · ' + sp('kk', m), sp('nn', q) + ' · ' + sp('kk', m)) + ' = <b>' + fr(z * m, q * m) + '</b>') +
        row(L(m === 1 ? 'Mal 1 ändert nichts. Schneide weiter!' : 'Es sind ' + m + '-mal so viele Teile, aber jeder ist nur ' + ['', '', 'halb', 'ein Drittel', 'ein Viertel', 'ein Fünftel'][m] + ' so groß. Die blaue Fläche bleibt gleich.',
          m === 1 ? 'Times 1 changes nothing. Keep cutting!' : 'There are ' + m + ' times as many parts, but each one is only ' + ['', '', 'half', 'a third', 'a quarter', 'a fifth'][m] + ' the size. The blue area stays the same.'), 'hint txt');
    }
    a = knob('z3-a', d); b = knob('z3-b', d); k = knob('z3-k', d); run(d);
  })();

  // ---------- Kürzen ----------
  (function () {
    var list = [[18, 24], [12, 30], [24, 36], [30, 45], [28, 42], [40, 60], [36, 48], [27, 45], [35, 50], [42, 63], [20, 32], [54, 72]], ix = 0, st, msg;
    function reset() { st = [[list[ix][0], list[ix][1], 0]]; msg = ''; draw(); }
    function draw() {
      var svg = $('z4-fig'), W = start(svg), first = st[0], now = st[st.length - 1], u = W - 8;
      box(svg, W, 152);
      txt(svg, 4, 18, L('Am Anfang: ', 'At the start: ') + first[0] + '/' + first[1], 'flab', 'start');
      bar(svg, 4, 26, u, 40, first[1], function (c) { return c < first[0] ? 'q1' : 'q0'; });
      txt(svg, 4, 96, L('Jetzt: ', 'Now: ') + now[0] + '/' + now[1], 'pval', 'start');
      bar(svg, 4, 104, u, 40, now[1], function (c) { return c < now[0] ? 'q1' : 'q0'; });
      var t = fr(first[0], first[1]);
      st.slice(1).forEach(function (s) { t += ' <span class="cut">' + DIV + ' ' + s[2] + '</span> ' + fr(s[0], s[1]); });
      var done = gcd(now[0], now[1]) === 1;
      $('z4-out').innerHTML = row(t) + row(done ? '<b class="gg">✓ ' + L('Fertig gekürzt.', 'Fully simplified.') + '</b> ' + L('Keine Zahl teilt mehr oben und unten.', 'No number divides both top and bottom any more.') : (msg || L('Welche Zahl teilt oben und unten?', 'Which number divides both top and bottom?')), 'txt');
      $('z4-btns').querySelectorAll('button').forEach(function (b) { b.disabled = done; });
    }
    $('z4-btns').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = +b.getAttribute('data-k'), s = st[st.length - 1], bad = [s[0], s[1]].filter(function (x) { return x % k; });
        if (bad.length) msg = '<b class="rr">✗</b> ' + L(bad.join(' und ') + (bad.length > 1 ? ' sind' : ' ist') + ' nicht durch ' + k + ' teilbar.', bad.join(' and ') + (bad.length > 1 ? ' are' : ' is') + ' not divisible by ' + k + '.');
        else { msg = L('Gut! Geht noch etwas?', 'Good! Can you go further?'); st.push([s[0] / k, s[1] / k, k]); }
        draw();
      });
    });
    $('z4-new').addEventListener('click', function () { ix = (ix + 1) % list.length; reset(); });
    $('z4-back').addEventListener('click', reset);
    reset(); window.addEventListener('resize', draw);
  })();

  // ---------- gemeinsamer Nenner ----------
  (function () {
    var b, e;
    function mult(q, h, cls) { var a = []; for (var i = q; i <= h; i += q) a.push(i === h ? '<b class="kk">' + i + '</b>' : i); return sp(cls, q) + ': ' + a.join(', '); }
    function d() {
      var svg = $('z5-fig'), W = start(svg), q = b.get(), s = e.get(), h = lcm(q, s), u = W - 34;
      box(svg, W, 178);
      [[q, 'q1', 'q1b', 30], [s, 'q2', 'q2b', 100]].forEach(function (r) {
        txt(svg, 6, r[3] - 8, L('immer ', 'steps of ') + r[0] + L(' weiter', ''), 'flab', 'start');
        for (var i = 0; i < h / r[0]; i++) {
          var w = r[0] / h * u;
          rect(svg, 6 + i * w, r[3], w, 36, 'pc ' + (i % 2 ? r[2] : r[1]));
          txt(svg, 6 + (i + 1) * w - 5, r[3] + 24, (i + 1) * r[0], 'cnt', 'end');
        }
      });
      el('line', { x1: 6 + u, x2: 6 + u, y1: 14, y2: 146, 'class': 'meet' }, svg);
      txt(svg, 6 + u, 168, h, 'meett');
      var t = row(L('Vielfache von ', 'Multiples of ') + mult(q, h, 'zz')) + row(L('Vielfache von ', 'Multiples of ') + mult(s, h, 'ss')) +
        row(L('Gemeinsamer Nenner: ', 'Common denominator: ') + '<b class="kk">' + h + '</b>', 'res') +
        row(fr(1, sp('zz', q)) + ' = ' + (h === q ? fr(1, h) + L(' (passt schon)', ' (already fine)') : fr('1 · ' + h / q, sp('zz', q) + ' · ' + h / q) + ' = <b>' + fr(h / q, h) + '</b>') + ' &nbsp;&nbsp; ' +
          fr(1, sp('ss', s)) + ' = ' + (h === s ? fr(1, h) + L(' (passt schon)', ' (already fine)') : fr('1 · ' + h / s, sp('ss', s) + ' · ' + h / s) + ' = <b>' + fr(h / s, h) + '</b>'));
      $('z5-out').innerHTML = t;
    }
    b = knob('z5-b', d); e = knob('z5-d', d); run(d);
  })();

  // ---------- plus und minus ----------
  (function () {
    var a, b, c, e, op, st;
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get(), h = lcm(q, s), Z = z * h / q, Y = y * h / s, plus = op() === 'p', r = plus ? Z + Y : Z - Y, step = +st();
      var svg = $('z6-fig'), W = start(svg), gap = 8, u = (W - 8 - gap) / 2, o = plus ? ' + ' : ' − ';
      box(svg, W, 246);
      function line(i, name, cells, cut) {
        var y0 = i * 82 + 24;
        txt(svg, 4, y0 - 7, name, 'flab', 'start');
        for (var w = 0; w < 2; w++) if (w === 0 || cells.length > cut) bar(svg, 4 + w * (u + gap), y0, u, 42, cut, (function (w) { return function (k) { return cells[w * cut + k] || 'q0'; }; })(w));
      }
      function fill(k, cls) { var x = []; for (var i = 0; i < k; i++) x.push(cls); return x; }
      if (step === 1) {
        line(0, z + '/' + q, fill(z, 'q1'), q); line(1, y + '/' + s, fill(y, 'q2'), s);
      } else {
        line(0, z + '/' + q + (h === q ? '' : ' = ' + Z + '/' + h), fill(Z, 'q1'), h); line(1, y + '/' + s + (h === s ? '' : ' = ' + Y + '/' + h), fill(Y, 'q2'), h);
      }
      if (step === 3) line(2, Z + '/' + h + o + Y + '/' + h + ' = ' + n(r) + '/' + h, plus ? fill(Z, 'q1').concat(fill(Y, 'q2')) : r >= 0 ? fill(r, 'q1').concat(fill(Y, 'qg')) : fill(Y, 'qg'), h);
      var t;
      if (step === 1) t = q === s ? row(L('Die Teile sind schon gleich groß. Du kannst gleich zu 3 gehen.', 'The parts are already the same size. You can go straight to 3.'), 'txt')
        : row(L('Die blauen und grünen Teile sind verschieden groß. So kann man sie nicht zusammenzählen.', 'The blue and green parts have different sizes. You cannot add them like this.'), 'txt');
      else if (step === 2) t = q === s ? row(L('Der Nenner ist schon gleich: ', 'The denominators are already the same: ') + h) : row(L('Gemeinsamer Nenner: ', 'Common denominator: ') + '<b class="kk">' + h + '</b>') +
        row(fr(z, q) + ' = <b>' + fr(Z, h) + '</b> &nbsp;&nbsp; ' + fr(y, s) + ' = <b>' + fr(Y, h) + '</b>');
      else t = row(fr(z, q) + o + fr(y, s) + ' = ' + (q === s ? '' : fr(Z, h) + o + fr(Y, h) + ' = ') + fr(Z + o + Y, h) + ' = <b>' + F(r, h) + '</b>' + tail(r, h)) +
        (r < 0 ? row(L('Du nimmst mehr weg, als da ist. Darum ist das Ergebnis negativ.', 'You take away more than there is, so the answer is negative.'), 'hint txt') : '');
      $('z6-out').innerHTML = t;
    }
    a = knob('z6-a', d); b = knob('z6-b', d); c = knob('z6-c', d); e = knob('z6-d', d); op = seg('z6-op', d); st = seg('z6-st', d); run(d);
  })();

  // ---------- Rechteck mit Spalten (blau) und Zeilen (grün), gemeinsam violett ----------
  function grid(svg, a, cols, c, rws, la, lc) {
    var W = start(svg), w = Math.min(290, W - 110), h = Math.round(w * 0.78), x0 = (W - w) / 2, y0 = 26;
    box(svg, W, h + y0 + 6);
    for (var j = 0; j < rws; j++) for (var i = 0; i < cols; i++) rect(svg, x0 + i * w / cols, y0 + j * h / rws, w / cols, h / rws, 'pc ' + (i < a ? (j < c ? 'qx' : 'q1l') : (j < c ? 'q2l' : 'q0')));
    rect(svg, x0, y0, w, h, 'whole');
    txt(svg, x0 + a * w / cols / 2, y0 - 8, la, 'glab z');
    txt(svg, x0 - 8, y0 + c * h / rws / 2 + 5, lc, 'glab s', 'end');
  }

  // ---------- Ganze Zahl als Bruch, 2 = 2/1 ----------
  (function () {
    var k, b;
    function d() {
      var svg = $('ze-fig'), W = start(svg), m = k.get(), q = b.get(), step = Math.min(150, (W - 8) / 4), R = step / 2 - 6, cy = R + 6, x0 = (W - step * m) / 2;
      box(svg, W, 2 * R + 12);
      for (var w = 0; w < m; w++) {
        var cx = x0 + (w + 0.5) * step;
        el('circle', { cx: cx, cy: cy, r: R, 'class': 'pc q1' }, svg);
        for (var i = 0; q > 1 && i < q; i++) el('line', { x1: cx, y1: cy, x2: cx + R * Math.sin(i / q * 2 * Math.PI), y2: cy - R * Math.cos(i / q * 2 * Math.PI), 'class': 'slice' }, svg);
        el('circle', { cx: cx, cy: cy, r: R, 'class': 'whole' }, svg);
      }
      $('ze-out').innerHTML = row(sp('kk', m) + ' = ' + (q === 1 ? '<b>' + fr(sp('kk', m), sp('nn', 1)) + '</b>' : fr(sp('kk', m), 1) + ' = ' + fr(sp('kk', m) + ' · ' + sp('nn', q), '1 · ' + sp('nn', q)) + ' = <b>' + fr(m * q, sp('nn', q)) + '</b>')) +
        row(q === 1 ? L('Nicht geschnitten: ' + m + (m === 1 ? ' Stück, und das' : ' Stücke, und jedes') + ' ist eine ganze Pizza.', 'Not cut: ' + m + (m === 1 ? ' piece, and it' : ' pieces, and each one') + ' is a whole pizza.')
          : L(m * q + ' Stücke, je ' + q + ' ergeben eine ganze Pizza. Zusammen sind es noch immer ' + m + '.', m * q + ' pieces, ' + q + ' of them make a whole pizza. Together it is still ' + m + '.'), 'hint txt');
    }
    k = knob('ze-k', d); b = knob('ze-b', d); run(d);
  })();

  // ---------- Zahl mal Bruch, die Zahl gehört nach oben ----------
  (function () {
    var k, a, b;
    function d() {
      var svg = $('zk-fig'), W = start(svg), q = b.get(); a.max(q);
      var m = k.get(), z = a.get(), gap = 7, u = Math.min(300, (W - 8 - gap * (m - 1)) / m);
      box(svg, W, 160);
      txt(svg, 4, 18, m + L('-mal ', ' times ') + z + '/' + q, 'flab', 'start');
      txt(svg, 4, 98, L('zusammengeschoben: ', 'pushed together: ') + m * z + '/' + q, 'pval', 'start');
      for (var w = 0; w < m; w++) (function (w) {
        var x = 4 + w * (u + gap);
        bar(svg, x, 26, u, 42, q, function (c) { return c < z ? (w % 2 ? 'q1b' : 'q1') : 'q0'; });
        bar(svg, x, 106, u, 42, q, function (c) { var i = w * q + c; return i < m * z ? (Math.floor(i / z) % 2 ? 'q1b' : 'q1') : 'q0'; });
      })(w);
      $('zk-out').innerHTML = row(sp('kk', m) + ' · ' + fr(sp('zz', z), sp('nn', q)) + ' = ' + fr(sp('kk', m) + ' · ' + sp('zz', z), sp('nn', q)) + ' = <b>' + fr(m * z, q) + '</b>' + tail(m * z, q)) +
        row(L('Oben: ' + m + ' · ' + z + ' = ' + m * z + ' Stücke. Unten bleibt ' + q + ', weil die Stücke gleich groß bleiben.', 'Top: ' + m + ' · ' + z + ' = ' + m * z + ' pieces. The bottom stays ' + q + ', because the pieces stay the same size.'), 'hint txt');
    }
    k = knob('zk-k', d); a = knob('zk-a', d); b = knob('zk-b', d); run(d);
  })();

  // ---------- Bruch mal Bruch ----------
  (function () {
    var a, b, c, e;
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get(), g1 = gcd(z, s), g2 = gcd(y, q);
      grid($('z7-fig'), z, q, y, s, z + '/' + q, y + '/' + s);
      var t = row(fr(sp('zz', z), sp('zz', q)) + ' · ' + fr(sp('ss', y), sp('ss', s)) + ' = ' + fr(sp('zz', z) + ' · ' + sp('ss', y), sp('zz', q) + ' · ' + sp('ss', s)) + ' = <b class="kk">' + fr(z * y, q * s) + '</b>' + tail(z * y, q * s)) +
        row(L('Violett: ' + z * y + ' von ' + q * s + ' Feldern.', 'Purple: ' + z * y + ' of ' + q * s + ' boxes.'), 'hint');
      if (g1 > 1 || g2 > 1) t += row(L('Vorher kürzen: ', 'Simplify first: ') + [[g1, z, s], [g2, y, q]].filter(function (x) { return x[0] > 1; }).map(function (x) { return L(x[1] + ' und ' + x[2] + ' durch ' + x[0], x[1] + ' and ' + x[2] + ' by ' + x[0]); }).join(', ') +
        ' → ' + fr(z / g1 + ' · ' + y / g2, q / g2 + ' · ' + s / g1) + ' = <b>' + red(z * y, q * s) + '</b>', 'res');
      $('z7-out').innerHTML = t;
    }
    a = knob('z7-a', d); b = knob('z7-b', d); c = knob('z7-c', d); e = knob('z7-d', d); run(d);
  })();

  // ---------- gemischte Zahl mal gemischte Zahl ----------
  function mix(w, a, b) { return '<span class="mix">' + w + fr(a, b) + '</span>'; }
  (function () {
    var w, a, b, x, c, e, mode;
    function d() {
      var q = b.get(), s = e.get(); a.max(q - 1); c.max(s - 1);
      var W1 = w.get(), z = a.get(), W2 = x.get(), y = c.get(), A = W1 + z / q, B = W2 + y / s, ok = mode() === 'ok';
      var svg = $('zm-fig'), W = start(svg), f = Math.min((W - 90) / A, 250 / B), x0 = (W - A * f) / 2 + 18, y0 = 28;
      box(svg, W, 290);
      // vier Felder: [x, y, Breite, Höhe, Zähler, Nenner, beim Fehler dabei?]
      [[0, 0, W1, W2, W1 * W2, 1, true], [W1, 0, z / q, W2, z * W2, q, false], [0, W2, W1, y / s, W1 * y, s, false], [W1, W2, z / q, y / s, z * y, q * s, true]].forEach(function (r) {
        var on = ok || r[6], g = gcd(r[4], r[5]), t = r[4] / g + (r[5] / g > 1 ? '/' + r[5] / g : '');
        rect(svg, x0 + r[0] * f, y0 + r[1] * f, r[2] * f, r[3] * f, 'fld ' + (on ? 'qx' : 'miss'));
        if (r[2] * f > t.length * 9 + 4 && r[3] * f > 18) txt(svg, x0 + (r[0] + r[2] / 2) * f, y0 + (r[1] + r[3] / 2) * f + 6, on ? t : '?', on ? 'cnt' : 'missq');
      });
      txt(svg, x0 + W1 * f / 2, y0 - 9, W1, 'glab z'); txt(svg, x0 + (W1 + z / q / 2) * f, y0 - 9, z + '/' + q, 'glab z');
      txt(svg, x0 - 8, y0 + W2 * f / 2 + 6, W2, 'glab s', 'end'); txt(svg, x0 - 8, y0 + (W2 + y / s / 2) * f + 6, y + '/' + s, 'glab s', 'end');
      var p1 = W1 * q + z, p2 = W2 * s + y, bad = W1 * W2 * q * s + z * y;
      $('zm-out').innerHTML = ok ?
        row('1. ' + mix(W1, sp('zz', z), sp('zz', q)) + ' = ' + W1 + ' + ' + fr(z, q) + ' = ' + fr(W1 + ' · ' + q + ' + ' + z, q) + ' = <b>' + fr(p1, q) + '</b>') +
        row('2. ' + mix(W2, sp('ss', y), sp('ss', s)) + ' = ' + W2 + ' + ' + fr(y, s) + ' = ' + fr(W2 + ' · ' + s + ' + ' + y, s) + ' = <b>' + fr(p2, s) + '</b>') +
        row('3. ' + fr(p1, q) + ' · ' + fr(p2, s) + ' = ' + fr(p1 * p2, q * s) + tail(p1 * p2, q * s), 'res') :
        row(W1 + ' · ' + W2 + ' + ' + fr(z, q) + ' · ' + fr(y, s) + ' = ' + mixed(bad, q * s) + ' <b class="rr">✗</b>') +
        row(L('Ganze mal Ganze und Bruch mal Bruch: Zwei Felder fehlen, nämlich ', 'Whole times whole and fraction times fraction: two areas are missing, ') + W1 + ' · ' + fr(y, s) + L(' und ', ' and ') + fr(z, q) + ' · ' + W2 + '.') +
        row(L('Richtig ist ', 'The right answer is ') + '<b>' + mixed(p1 * p2, q * s) + '</b>.', 'res');
    }
    w = knob('zm-w', d); a = knob('zm-a', d); b = knob('zm-b', d); x = knob('zm-x', d); c = knob('zm-c', d); e = knob('zm-d', d); mode = seg('zm-m', d); run(d);
  })();

  // ---------- Wie oft passt b in a? a und b als Längen, max = Länge des Balkens ----------
  function fit(svg, a, b, max, la, lb, ticks) {
    var W = start(svg), u = W - 8, f = u / max, full = Math.floor(a / b + 1e-9), rest = a - full * b, i;
    box(svg, W, 172);
    txt(svg, 4, 20, L('Das hast du: ', 'You have: ') + la, 'flab', 'start');
    bar(svg, 4, 28, u, 42, ticks, function (c) { return (c + 0.5) * max / ticks < a ? 'q1' : 'q0'; });
    txt(svg, 4, 106, L('So oft passt es hinein: ', 'This is how often it fits: ') + lb, 'flab', 'start');
    rect(svg, 4, 114, u, 42, 'pc q0');
    for (i = 0; i < full; i++) {
      rect(svg, 4 + i * b * f, 114, b * f, 42, 'pc ' + (i % 2 ? 'q2b' : 'q2'));
      if (b * f > 17) txt(svg, 4 + (i + 0.5) * b * f, 141, i + 1, 'cnt');
    }
    if (rest > 1e-9) {
      rect(svg, 4 + full * b * f, 114, rest * f, 42, 'pc q2l');
      rect(svg, 4 + full * b * f, 114, Math.min(b, max - full * b) * f, 42, 'need');
    }
    rect(svg, 4, 114, u, 42, 'whole');
    el('line', { x1: 4 + a * f, x2: 4 + a * f, y1: 24, y2: 162, 'class': 'line100' }, svg);
  }

  // ---------- dividieren ----------
  (function () {
    var a, b, c, e;
    function d() {
      var q = b.get(), s = e.get(); a.max(q); c.max(s);
      var z = a.get(), y = c.get();
      fit($('z8-fig'), z / q, y / s, 1, z + '/' + q, y + '/' + s, q);
      $('z8-out').innerHTML = row(fr(z, q) + ' ' + DIV + ' ' + fr(sp('ss', y), sp('ss', s)) + ' = ' + fr(z, q) + ' · ' + fr(sp('ss', s), sp('ss', y)) + ' = <b>' + fr(z * s, q * y) + '</b>' + tail(z * s, q * y)) +
        row(fr(y, s) + L(' passt ', ' fits ') + mixed(z * s, q * y) + L('-mal in ', ' times into ') + fr(z, q) + '.', 'hint');
    }
    a = knob('z8-a', d); b = knob('z8-b', d); c = knob('z8-c', d); e = knob('z8-d', d); run(d);
  })();

  // ---------- Dezimalzahl → Bruch, Hunderterfeld ----------
  (function () {
    var v;
    function d() {
      var svg = $('z9-fig'), W = start(svg), w = 240, x0 = (W - w) / 2, h = v.get(), c = w / 10, t = Math.floor(h / 10), r = h % 10, i;
      box(svg, W, w + 8);
      for (i = 0; i < 100; i++) { var col = Math.floor(i / 10), ro = i % 10; rect(svg, x0 + col * c, 4 + ro * c, c, c, 'pc ' + (col < t ? 'd1' : i < h ? 'd2' : 'q0')); }
      for (i = 1; i < 10; i++) el('line', { x1: x0 + i * c, x2: x0 + i * c, y1: 4, y2: 4 + w, 'class': 'strip' }, svg);
      rect(svg, x0, 4, w, w, 'whole');
      var s = '0' + DEC + sp('t1', t) + (r ? sp('t2', r) : '');
      $('z9-out').innerHTML = row(s + ' = ' + sp('t1', t + L(' Zehntel', t === 1 ? ' tenth' : ' tenths')) + (r ? ' + ' + sp('t2', r + L(' Hundertstel', r === 1 ? ' hundredth' : ' hundredths')) : '')) +
        row(r ? L('2 Stellen hinter dem Komma, also 2 Nullen unten:', '2 digits after the point, so 2 zeros at the bottom:') : L('1 Stelle hinter dem Komma, also 1 Null unten:', '1 digit after the point, so 1 zero at the bottom:'), 'hint txt') +
        row(s + ' = <b>' + (r ? fr(h, 100) : fr(t, 10)) + '</b>' + (r ? (gcd(h, 100) > 1 ? ' = <b>' + red(h, 100) + '</b>' : '') : gcd(t, 10) > 1 ? ' = <b>' + red(t, 10) + '</b>' : ''));
    }
    v = dknob('z9-v', 2, d); run(d);
  })();

  // Knöpfe mit Beispielen: setzen einen Wert und rechnen neu
  function presets(id, cb) {
    $(id).querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { cb(b.getAttribute('data-n')); }); });
  }
  var PLACE = EN ? ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'] : ['Zehnteln', 'Hundertsteln', 'Tausendsteln', 'Zehntausendsteln'];

  // ---------- Dezimalzahl mit Ganzen, Stellenwert ----------
  (function () {
    var i = $('zs-in');
    function d() {
      var x = parse(i.value), o = $('zs-out');
      if (!x || x === 'zero' || x.v == null || x.v < 0 || x.s > 4) { o.innerHTML = '<p class="warn">' + L('Bitte eine Dezimalzahl mit höchstens 4 Stellen hinter dem Komma eingeben, zum Beispiel 4,07.', 'Please enter a decimal with at most 4 digits after the point, for example 4.07.') + '</p>'; return; }
      if (x.s === 0) { o.innerHTML = row(L('Das ist schon eine ganze Zahl: ', 'This is already a whole number: ') + '<b>' + x.v + '</b>'); return; }
      var P = Math.pow(10, x.s), w = Math.floor(x.v / P), f = x.v % P, dg = ds(x.v, x.s).split('.')[1], k, t = '<table class="stt"><tr><th>' + L('Ganze', 'Wholes') + '</th>';
      for (k = 1; k <= x.s; k++) t += '<th' + (k === x.s ? ' class="last"' : '') + '>' + fr(1, Math.pow(10, k)) + '</th>';
      t += '</tr><tr><td class="w">' + w + '</td>' + dg.split('').map(function (c, k) { return '<td' + (k === x.s - 1 ? ' class="last"' : '') + '>' + c + '</td>'; }).join('') + '</tr></table>';
      var m = function (a, b) { return w ? '<span class="mix">' + sp('kk', w) + fr(a, b) + '</span>' : fr(a, b); };
      t += row('1. ' + (w ? L('Vor dem Komma: ', 'Before the point: ') + sp('kk', w) + L(w === 1 ? ' Ganzes. Es bleibt stehen.' : ' Ganze. Sie bleiben stehen.', w === 1 ? ' whole. It stays.' : ' wholes. They stay.') : L('Vor dem Komma steht 0, also gibt es keine Ganzen.', 'There is a 0 before the point, so there are no wholes.')), 'txt') +
        row('2. ' + L('Die letzte Ziffer steht bei den ' + PLACE[x.s - 1] + '. Also kommt unten ', 'The last digit is in the ' + PLACE[x.s - 1] + ' place. So the bottom is ') + sp('nn', P) + L(' hin.', '.'), 'txt') +
        row('3. ' + n(ds(x.v, x.s)) + ' = ' + (f ? '<b>' + m(f, P) + '</b>' : '<b>' + w + '</b>') + (f && gcd(f, P) > 1 ? ' = <b>' + m(f / gcd(f, P), P / gcd(f, P)) + '</b>' + sp('op', L('gekürzt durch ', 'simplified by ') + gcd(f, P)) : ''), 'res');
      if (w && f) t += row(L('Oder alles in einen Bruch: ', 'Or all in one fraction: ') + fr(x.v, P) + (gcd(x.v, P) > 1 ? ' = ' + red(x.v, P) : ''), 'hint');
      o.innerHTML = t;
    }
    i.addEventListener('input', d);
    presets('zs-num', function (v) { i.value = v; d(); });
    d();
  })();

  // ---------- Bild: Ziffern in Kästchen, das Komma springt k Stellen (k < 0: nach links) ----------
  // gibt true zurück, wenn Nullen aufgefüllt wurden
  function hops(svg, v, e, k) {
    var W = start(svg), s = ds(v, e).split('.'), dg = (s[0] + (s[1] || '')).split(''), p = s[0].length, np, pad = dg.map(function () { return false; });
    while (Math.min(p, p + k) < 1) { dg.unshift('0'); pad.unshift(true); p++; }
    while (dg.length < Math.max(p, p + k)) { dg.push('0'); pad.push(true); }
    np = p + k;
    var gap = 14, bw = Math.min(56, (W - 16 - gap * (dg.length - 1)) / dg.length), x0 = (W - dg.length * bw - gap * (dg.length - 1)) / 2, y = 62, h = 66, i;
    function cx(pos) { return x0 + pos * (bw + gap) - gap / 2; }
    box(svg, W, 176);
    dg.forEach(function (c, i) {
      rect(svg, x0 + i * (bw + gap), y, bw, h, 'dig' + (pad[i] ? ' pad' : ''), { rx: 9 });
      txt(svg, x0 + i * (bw + gap) + bw / 2, y + 45, c, 'digt' + (pad[i] ? ' pad' : ''));
    });
    var dir = k > 0 ? 1 : -1;
    for (i = p; i !== np; i += dir) el('path', { d: 'M' + cx(i) + ' ' + (y - 6) + 'Q' + (cx(i) + cx(i + dir)) / 2 + ' ' + (y - 50) + ' ' + cx(i + dir) + ' ' + (y - 6), 'class': 'hopr' }, svg);
    el('path', { d: 'M' + (cx(np) - 6) + ' ' + (y - 15) + 'L' + cx(np) + ' ' + (y - 5) + 'L' + (cx(np) + 6) + ' ' + (y - 15), 'class': 'hopr' }, svg);
    txt(svg, cx(p), y + h - 2, DEC, 'com old'); txt(svg, cx(np), y + h - 2, DEC, 'com');
    txt(svg, cx(p), y + h + 30, L('alt', 'old'), 'flab'); txt(svg, cx(np), y + h + 30, L('neu', 'new'), 'flab newl');
    return pad.some(Boolean);
  }

  // ---------- Nenner 10, 100, 1000 ablesen ----------
  (function () {
    var a, seg0;
    function d() {
      var z = a.get(), k = +seg0(), P = Math.pow(10, k), pad = hops($('zh-fig'), z, 0, -k);
      $('zh-out').innerHTML = row(fr(sp('zz', z), sp('nn', P)) + ' = ' + z + ' ' + DIV + ' ' + P + ' = <b class="rr">' + n(ds(z, k)) + '</b>', 'bigr') +
        row(L(P + ' hat ' + k + (k === 1 ? ' Null' : ' Nullen') + ', also springt das Komma ' + k + (k === 1 ? ' Stelle' : ' Stellen') + ' nach links.', P + ' has ' + k + (k === 1 ? ' zero' : ' zeros') + ', so the point jumps ' + k + (k === 1 ? ' place' : ' places') + ' to the left.') + (pad ? L(' Leere Plätze bekommen eine 0 (orange).', ' Empty places get a 0 (orange).') : ''), 'hint txt') +
        (z % 10 === 0 ? row(L('Nullen ganz hinten kannst du weglassen: ', 'You can drop zeros at the very end: ') + n(ds(z, k)) + ' = <b>' + D(z, k) + '</b>', 'txt') : '');
    }
    a = knob('zh-a', d); seg0 = seg('zh-k', d);
    run(d);
  })();

  // ---------- Bruch → Dezimalzahl durch Erweitern ----------
  (function () {
    var i = $('zw-in'), svg = $('zw-fig');
    function big(x, y, z, q, c1, c2) {
      txt(svg, x, y - 12, z, 'bf ' + (c1 || '')); txt(svg, x, y + 34, q, 'bf ' + (c2 || ''));
      var w = Math.max(String(z).length, String(q).length) * 17 + 8;
      el('line', { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, 'class': 'bfl' }, svg);
    }
    function arc(x1, x2, y, up, s) {
      var h = up ? -30 : 30;
      el('path', { d: 'M' + x1 + ' ' + y + 'Q' + (x1 + x2) / 2 + ' ' + (y + h * 1.5) + ' ' + x2 + ' ' + y, 'class': 'arcv' }, svg);
      el('path', { d: 'M' + (x2 - 11) + ' ' + (y + h * 0.18) + 'L' + x2 + ' ' + y + 'L' + (x2 - 1) + ' ' + (y + h * 0.45), 'class': 'arcv' }, svg);
      txt(svg, (x1 + x2) / 2, y + (up ? -30 : 42), s, 'arct');
    }
    function d() {
      var x = parse(i.value), o = $('zw-out'), W = start(svg);
      box(svg, W, 176);
      if (!x || x === 'zero' || x.z <= 0 || x.k === 'dec' || x.k === 'int') { o.innerHTML = '<p class="warn">' + L('Bitte einen Bruch wie 7/20 eingeben.', 'Please enter a fraction like 7/20.') + '</p>'; return; }
      var T = [10, 100, 1000, 10000], g = gcd(x.z, x.d), z = x.z, q = x.d, fits = function (q) { return T.filter(function (p) { return p % q === 0; })[0]; };
      var p = fits(q), t = '', short = false;
      if (!p && g > 1) { short = true; z /= g; q /= g; p = q === 1 ? 10 : fits(q); }
      if (short) t += row(L('Zuerst kürzen: ', 'Simplify first: ') + fr(x.z, x.d) + ' = ' + fr(z, q), 'txt');
      if (!p) {
        big(W / 2 - 40, 88, z, q, 'zc', 'nc'); txt(svg, W / 2 + 40, 98, '✗', 'bf rc');
        o.innerHTML = t + row(L('Der Nenner ' + q + ' passt in keine der Zahlen 10, 100, 1000, … Dieser Weg geht hier nicht.', 'The bottom ' + q + ' does not fit into any of 10, 100, 1000, … This way does not work here.'), 'txt') + row(L('Nimm den nächsten Schritt: Dividieren.', 'Use the next step: dividing.'), 'hint');
        return;
      }
      T.forEach(function (c) {
        if (c > p) return;
        t += row(L('Passt ' + q + ' in ' + c + '? ', 'Does ' + q + ' fit into ' + c + '? ') + (c % q === 0 ? '<b class="gg">' + L('Ja, ', 'Yes, ') + c / q + L('-mal.', c / q === 1 ? ' time.' : ' times.') + '</b>' : L('Nein.', 'No.')), c % q ? 'hint' : 'txt');
      });
      var k = p / q, s = String(p).length - 1, r = n(ds(z * k, s));
      if (k === 1) t += row(L('Unten steht schon ', 'The bottom is already ') + p + '.', 'txt');
      if (k > 1) t += row(L('Unten: ', 'Bottom: ') + sp('nn', q) + ' · ' + sp('kk', k) + ' = ' + p) + row(L('Oben genauso: ', 'Same at the top: ') + sp('zz', z) + ' · ' + sp('kk', k) + ' = ' + z * k);
      t += row(fr(sp('zz', z), sp('nn', q)) + ' = ' + (k === 1 ? '' : fr(z + ' · ' + sp('kk', k), q + ' · ' + sp('kk', k)) + ' = ') + (k === 1 ? '' : fr(z * k, p) + ' = ') + '<b>' + r + '</b>' + (z * k % 10 === 0 ? ' = <b>' + D(z * k, s) + '</b>' : ''), 'res') +
        row(L(s + (s === 1 ? ' Null' : ' Nullen') + ' unten: Das Komma wandert ' + s + (s === 1 ? ' Stelle' : ' Stellen') + ' nach links.', s + (s === 1 ? ' zero' : ' zeros') + ' at the bottom: the point moves ' + s + (s === 1 ? ' place' : ' places') + ' to the left.'), 'hint txt');
      var x1 = W * 0.14, x2 = W * 0.47, x3 = W * 0.8;
      big(x1, 88, z, q, 'zc', 'nc'); txt(svg, (x1 + x2) / 2, 98, '=', 'bf'); big(x2, 88, z * k, p); txt(svg, (x2 + x3) / 2 - (W < 400 ? 4 : 0), 98, '=', 'bf'); txt(svg, x3 + 6, 98, r, 'bf');
      if (k > 1) { arc(x1 + 6, x2 - 8, 46, true, '· ' + k); arc(x1 + 6, x2 - 8, 132, false, '· ' + k); }
      o.innerHTML = t;
    }
    i.addEventListener('input', d);
    presets('zw-num', function (v) { i.value = v; d(); });
    run(d);
  })();

  // ---------- Schriftlich dividieren, Handgriff für Handgriff ----------
  // ops: {t: 'ask'|'rest'|'down'|'zero'|'end'|'stop', …}, i = Zeile, c = Spalte der letzten Ziffer
  function moves(z, q, limit) {
    var s = String(z), ops = [], p = 1, cur, dec = 0, line = 0, d, r, seen = {};
    while (p < s.length && +s.slice(0, p) < q) p++;
    cur = +s.slice(0, p);
    ops.push({ t: 'start', v: cur, p: p });
    for (;;) {
      d = Math.floor(cur / q); r = cur - d * q; line++;
      ops.push({ t: 'ask', v: cur, d: d, line: line - 1 });
      ops.push({ t: 'rest', v: cur, d: d, r: r, line: line, c: p - 1 });
      if (p < s.length) { cur = r * 10 + +s[p]; ops.push({ t: 'down', x: s[p], v: cur, r: r, line: line, c: p }); p++; continue; }
      if (r === 0) { ops.push({ t: 'end', line: line, c: p }); return ops; }
      if (seen[r] || dec === limit) { ops.push({ t: 'stop', rep: !!seen[r], r: r }); return ops; }
      seen[r] = true; dec++; cur = r * 10;
      ops.push({ t: 'zero', first: dec === 1, v: cur, r: r, line: line, c: p }); p++;
    }
  }
  (function () {
    var a, b, k = 0, key = '', svg = $('zd-fig');
    function d() {
      var z = a.get(), q = b.get(), M = moves(z, q, 4), i, o, s = String(z), res = '', done, last;
      if (key !== z + '/' + q) { key = z + '/' + q; k = 0; }
      k = Math.min(k, M.length - 1); done = M.slice(0, k + 1); last = done[k];
      var rl = M.filter(function (o) { return o.t === 'ask'; }).length, lines = rl + 1, cols = s.length + String(q).length + rl + 6;
      var W = start(svg), cw = Math.min(26, (W - 16) / cols), rh = 34, fs = Math.min(28, cw * 1.25), x0 = Math.max(8, (W - cols * cw) / 2);
      box(svg, W, lines * rh + 14);
      function put(col, line, c, cls) { el('text', { x: x0 + (col + 0.5) * cw, y: line * rh + 30, 'text-anchor': 'middle', 'class': 'hn ' + (cls || ''), style: 'font-size:' + fs + 'px' }, svg, c); }
      function word(col, line, w, cls) { String(w).split('').forEach(function (c, i) { put(col + i, line, c, cls); }); return col + String(w).length; }
      // Kopfzeile
      s.split('').forEach(function (c, i) { put(i, 0, c, last.t === 'start' && i < last.p || last.t === 'ask' && last.line === 0 && i < M[0].p || last.t === 'down' && i === last.c ? 'on' : 'zc'); });
      el('path', { d: 'M' + (x0 + 2) + ' 7Q' + (x0 + M[0].p * cw / 2) + ' -2 ' + (x0 + M[0].p * cw - 2) + ' 7', 'class': 'arcv' }, svg);
      var c = word(s.length + 0.5, 0, DIV) + 0.5; c = word(c, 0, q, 'nc') + 0.5; c = word(c, 0, '=') + 0.5;
      done.forEach(function (o, i) {
        var now = i === done.length - 1;
        if (o.t === 'ask') { put(c++, 0, o.d, now ? 'on' : ''); res += o.d; }
        if (o.t === 'rest') { var w = String(o.r); word(o.c - w.length + 1, o.line, w, now ? 'on' : ''); }
        if (o.t === 'down') put(o.c, o.line, o.x, now ? 'on' : '');
        if (o.t === 'zero') { put(o.c, o.line, '0', now ? 'on' : ''); if (o.first) { put(c - 0.2, 0, DEC, now ? 'on' : ''); c += 0.6; res += DEC; } }
        if (o.t === 'end') put(o.c, o.line, 'R', 'on');
        if (o.t === 'stop') put(c + 0.2, 0, '…', 'mutt');
      });
      // Erklärung zum aktuellen Handgriff
      var t = '';
      o = last;
      if (o.t === 'start') t = row(L('Schau von links: Passt die ' + q + ' in die erste Ziffer?', 'Look from the left: does ' + q + ' fit into the first digit?') + (o.p > 1 ? L(' Nein, zu klein. Nimm mehr Ziffern dazu.', ' No, too small. Take more digits.') : ''), 'txt') + row(o.v < q ? L('Die ganze Zahl ' + z + ' ist kleiner als ' + q + '. Das macht nichts, vorne kommt dann eine 0.', 'The whole number ' + z + ' is smaller than ' + q + '. That is fine, the answer starts with 0.') : L('Wir fangen mit ', 'We start with ') + '<b>' + o.v + '</b>' + L(' an (Bogen oben).', ' (arc on top).'), 'txt');
      if (o.t === 'ask') t = row(L('Wie oft passt ', 'How often does ') + sp('nn', q) + L(' in ', ' fit into ') + '<b>' + o.v + '</b>? <b class="rr">' + o.d + (EN ? (o.d === 1 ? ' time' : ' times') : '-mal') + '</b>', 'bigr') + row(o.d ? o.d + ' · ' + q + ' = ' + o.d * q + L(' passt. ', ' fits. ') + (o.d + 1) + ' · ' + q + ' = ' + (o.d + 1) * q + L(' wäre zu viel.', ' would be too much.') : L(o.v + ' ist kleiner als ' + q + ', also kommt eine 0 ins Ergebnis.', o.v + ' is smaller than ' + q + ', so a 0 goes into the answer.'), 'txt');
      if (o.t === 'rest') t = row(L('Rest: ', 'Remainder: ') + o.v + ' − ' + o.d * q + ' = <b class="rr">' + o.r + '</b>', 'bigr') + row(L('Schreib den Rest darunter. Er muss kleiner als ' + q + ' sein.', 'Write the remainder below. It must be smaller than ' + q + '.'), 'txt');
      if (o.t === 'down') t = row(L('Hol die nächste Ziffer herunter: ', 'Bring down the next digit: ') + '<b class="rr">' + o.x + '</b>', 'bigr') + row(L('Neben dem Rest ' + o.r + ' steht jetzt die ' + o.x + '. Weiter geht es mit ', 'The ' + o.x + ' now stands beside the remainder ' + o.r + '. Go on with ') + '<b>' + o.v + '</b>.', 'txt');
      if (o.t === 'zero') t = row(o.first ? L('Keine Ziffer mehr da, aber Rest ' + o.r + '. Setz ein ', 'No digit left, but remainder ' + o.r + '. Put a ') + '<b class="rr">' + L('Komma', 'point') + '</b>.' : L('Noch immer Rest ' + o.r + '.', 'Still remainder ' + o.r + '.'), 'bigr txt') + row(L('Häng an den Rest eine 0 an. Aus ' + o.r + ' wird ', 'Add a 0 to the remainder. ' + o.r + ' becomes ') + '<b>' + o.v + '</b>.', 'txt');
      if (o.t === 'end') t = row(z + ' ' + DIV + ' ' + q + ' = <b class="rr">' + res + '</b>', 'bigr') + row(L('Rest 0, fertig. Probe: ', 'Remainder 0, done. Check: ') + res + ' · ' + q + ' = ' + z, 'txt');
      if (o.t === 'stop') t = row(z + ' ' + DIV + ' ' + q + ' = <b>' + res + '…</b>', 'bigr') + row(o.rep ? L('Der Rest ' + o.r + ' war schon einmal da. Ab jetzt wiederholt sich alles. Das heißt Periode und kommt gleich als eigener Schritt.', 'We already had remainder ' + o.r + '. From now on everything repeats. This is a recurring decimal and has its own step soon.') : L('Hier geht es noch weiter. Wir hören nach 4 Stellen auf.', 'It goes on from here. We stop after 4 digits.'), 'txt');
      // Einmaleins als Hilfe
      var hit = o.t === 'ask' || o.t === 'rest' ? o.d : -1;
      for (i = 1, s = ''; i <= 9; i++) s += '<span' + (i === hit ? ' class="on"' : '') + '>' + i + ' · ' + q + ' = ' + i * q + '</span>';
      $('zd-out').innerHTML = t + '<div class="mal"><strong>' + L('Hilfe: das Einmaleins mit ' + q, 'Help: the ' + q + ' times table') + '</strong>' + s + '</div>';
      $('zd-back').disabled = k === 0; $('zd-next').disabled = $('zd-all').disabled = k === M.length - 1;
    }
    a = knob('zd-a', d); b = knob('zd-b', d);
    presets('zd-num', function (v) { v = v.split('/'); a.set(+v[0]); b.set(+v[1]); key = ''; d(); });
    $('zd-back').addEventListener('click', function () { k--; d(); });
    $('zd-next').addEventListener('click', function () { k++; d(); });
    $('zd-all').addEventListener('click', function () { k = 999; d(); });
    run(d);
  })();

  // ---------- Bruch → Dezimalzahl durch Dividieren, Schreibweise wie im Heft ----------
  function divLine(s, q) { return s.r * 10 + ' ' + DIV + ' ' + q + ' = ' + '<b>' + s.d + '</b>' + sp('op', L('Rest ', 'remainder ') + s.nr); }
  (function () {
    var a, b, k = 0, key = '', MAX = 8, svg = $('z10-fig');
    function d() {
      var z = a.get(), q = b.get(), x = ldiv(z, q, 60), t = '';
      if (key !== z + '/' + q) { key = z + '/' + q; k = 0; }
      var all = Math.min(x.st.length, MAX), cut = x.st.length > MAX, fin = k >= all, done = fin && !cut, i;
      k = Math.min(k, all);
      // Bild: Rechnung oben, darunter die Reste mit angehängter 0, je eine Stelle weiter rechts
      var W = start(svg), sz = String(z), cols = sz.length + String(q).length + String(x.int).length + all + 8, cw = Math.min(24, (W - 16) / cols), rh = 34, fs = Math.min(26, cw * 1.25), x0 = Math.max(8, (W - cols * cw) / 2);
      box(svg, W, (all + 2) * rh + 8);
      function put(col, line, s, cls) { return el('text', { x: x0 + (col + 0.5) * cw, y: line * rh + 26, 'text-anchor': 'middle', 'class': 'hn ' + (cls || ''), style: 'font-size:' + fs + 'px' }, svg, s); }
      function word(col, line, s, cls) { String(s).split('').forEach(function (c, i) { put(col + i, line, c, cls); }); return col + String(s).length; }
      var c = word(0, 0, z, 'zc'); c = word(c + 1, 0, DIV) + 1; c = word(c, 0, q, 'nc') + 1; c = word(c, 0, '=') + 1; c = word(c, 0, x.int);
      if (k || !all) { if (k) { put(c - 0.1, 0, DEC); c += 0.8; } }
      for (i = 0; i < k; i++) put(c + i, 0, x.st[i].d, i === k - 1 && !done ? 'on' : '');
      if (!fin || cut) put(c + k + 0.2, 0, '…', 'mutt');
      if (done && x.rep >= 0) el('line', { x1: x0 + (c + x.rep) * cw + 2, x2: x0 + (c + k) * cw - 2, y1: 4, y2: 4, 'class': 'perl' }, svg);
      function rest(line, v, cls) { var s = String(v), end = sz.length + line - 1; word(end - s.length + 1, line, s, cls); }
      for (i = 0; i < k; i++) rest(i + 1, x.st[i].r * 10, i === k - 1 && !done ? 'on' : done && i === x.rep ? 'rc' : '');
      if (fin && !cut) {
        if (x.rep >= 0) { rest(k + 1, x.st[x.rep].r * 10, 'rc'); el('text', { x: x0 + (sz.length + k + 1.2) * cw, y: (k + 1) * rh + 25, 'class': 'again' }, svg, L('war schon da!', 'seen before!')); }
        else { put(sz.length + k - 1, k + 1, '0'); put(sz.length + k, k + 1, 'R'); }
      }
      var dig = x.st.slice(0, k).map(function (s) { return s.d; }).join('');
      t += '<div class="bd-steps">' + row(z + ' ' + DIV + ' ' + q + ' = <b>' + x.int + '</b>' + sp('op', L('Rest ', 'remainder ') + x.r0)) +
        x.st.slice(0, k).map(function (s, i) { return row((i === 0 ? sp('op0', L('Komma setzen, 0 anhängen: ', 'Put the point, add a 0: ')) : '') + divLine(s, q)); }).join('') + '</div>';
      if (!fin) t += row(L('Häng an den Rest eine 0 an und dividiere weiter.', 'Add a 0 to the remainder and keep dividing.'), 'hint txt');
      else if (cut) t += row(L('Hier geht es noch lange weiter: Die Periode hat ' + (x.st.length - x.rep) + ' Ziffern. Gerundet: ', 'This goes on for a long time: ' + (x.st.length - x.rep) + ' digits repeat. Rounded: ') + '<b>≈ ' + n(String(Math.round(z / q * 1e4) / 1e4)) + '</b>', 'txt');
      else t += row(fr(z, q) + ' = <b>' + x.int + (k ? DEC : '') + (x.rep >= 0 ? dig.slice(0, x.rep) + sp('per', dig.slice(x.rep)) : dig) + '</b>', 'res bigr') +
        row(x.end ? L('Rest 0: fertig.', 'Remainder 0: done.') : L('Den Rest ' + x.st[x.rep].r + ' hatten wir schon. Ab dort wiederholt sich alles: Das ist die Periode.', 'We already had remainder ' + x.st[x.rep].r + '. From there everything repeats: a recurring decimal.'), 'hint txt');
      $('z10-out').innerHTML = t;
      $('z10-next').disabled = $('z10-all').disabled = fin;
    }
    a = knob('z10-a', d); b = knob('z10-b', d);
    presets('z10-num', function (v) { v = v.split('/'); a.set(+v[0]); b.set(+v[1]); key = ''; d(); });
    $('z10-next').addEventListener('click', function () { k++; d(); });
    $('z10-all').addEventListener('click', function () { k = 99; d(); });
    run(d);
  })();

  // ---------- Periode vorhersagen ----------
  (function () {
    var a, b;
    function d() {
      var z = a.get(), q = b.get(), g = gcd(z, q), r = q / g, f = [], m = r, p, good, bad, t = '';
      for (p = 2; m > 1; p++) while (m % p === 0) { f.push(p); m /= p; }
      good = f.filter(function (p) { return p === 2 || p === 5; }); bad = f.filter(function (p) { return p !== 2 && p !== 5; });
      t += row(g > 1 ? L('1. Kürzen: ', '1. Simplify: ') + fr(z, q) + ' = ' + red(z, q) : L('1. Kürzen: geht nicht, ', '1. Simplify: not possible, ') + fr(z, q) + L(' bleibt.', ' stays.'));
      if (r === 1) t += row(L('Das ist eine ganze Zahl.', 'That is a whole number.'), 'res');
      else {
        t += row(L('2. Nenner zerlegen: ', '2. Split the bottom: ') + r + ' = ' + f.map(function (p) { return '<b class="' + (p === 2 || p === 5 ? 'gg' : 'rr') + '">' + p + '</b>'; }).join(' · '));
        t += row('3. ' + (!bad.length ? L('Nur 2er und 5er: Die Dezimalzahl <b>hört auf</b>.', 'Only 2s and 5s: the decimal <b>ends</b>.') : !good.length ? L('Kein 2er und kein 5er: Die <b>Periode beginnt gleich</b> nach dem Komma.', 'No 2s and no 5s: it <b>repeats right after</b> the point.') : L('Gemischt: Zuerst kommen <b>andere Ziffern, dann die Periode</b>.', 'A mix: first come <b>other digits, then the repeating part</b>.')), 'txt');
        var e = dtext(z, q);
        t += row(fr(z, q) + (e.exact ? ' = ' : ' ≈ ') + '<b>' + e.h + '</b>' + (e.exact ? '' : sp('op', L('lange Periode, gerundet', 'long recurring part, rounded'))), 'res');
      }
      $('zp-out').innerHTML = t;
    }
    a = knob('zp-a', d); b = knob('zp-b', d); d();
  })();

  // ---------- Komma verschieben ----------
  (function () {
    var num = [375, 2], op, how;
    function d() {
      var k = +how() * (op() === 't' ? 1 : -1), pad = hops($('z11-fig'), num[0], num[1], k);
      var f = Math.pow(10, Math.abs(k)), v = k > 0 ? D(num[0] * f, num[1]) : D(num[0], num[1] - k);
      $('z11-out').innerHTML = row(D(num[0], num[1]) + ' ' + (k > 0 ? '·' : DIV) + ' ' + f + ' = <b class="rr">' + v + '</b>', 'bigr') +
        row(L(f + ' hat ' + Math.abs(k) + (Math.abs(k) === 1 ? ' Null' : ' Nullen') + ': Das Komma wandert ' + Math.abs(k) + (Math.abs(k) === 1 ? ' Stelle' : ' Stellen') + ' nach ' + (k > 0 ? 'rechts' : 'links') + '.',
          f + ' has ' + Math.abs(k) + (Math.abs(k) === 1 ? ' zero' : ' zeros') + ': the point moves ' + Math.abs(k) + (Math.abs(k) === 1 ? ' place' : ' places') + ' to the ' + (k > 0 ? 'right' : 'left') + '.') +
          (pad ? L(' Leere Plätze werden mit Nullen aufgefüllt (orange).', ' Empty places are filled with zeros (orange).') : ''), 'hint txt');
    }
    op = seg('z11-op', d); how = seg('z11-k', d);
    var chips = $('z11-num').querySelectorAll('button');
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        num = b.getAttribute('data-n').split('|').map(Number); d();
      });
    });
    run(d);
  })();

  // ---------- Zahlen lesen ----------
  // "3", "-2/5", "2 1/2", "1,5" → { z, d, k: int|frac|mix|dec, v, s }
  function parse(s) {
    s = s.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/ ?\/ ?/g, '/').replace(/^- /, '-');
    var m, g;
    if ((m = /^(-?)(\d{1,5}) (\d{1,5})\/(\d{1,5})$/.exec(s))) {
      if (+m[4] === 0) return 'zero';
      g = +m[2] * +m[4] + +m[3];
      return { z: m[1] ? -g : g, d: +m[4], k: 'mix', w: +m[2], a: +m[3] };
    }
    if ((m = /^(-?\d{1,5})\/(\d{1,5})$/.exec(s))) return +m[2] === 0 ? 'zero' : { z: +m[1] || 0, d: +m[2], k: 'frac' };
    if ((m = /^(-?)(\d{1,6})(?:[.,](\d{1,5}))?$/.exec(s))) {
      var p = m[3] ? m[3].length : 0, v = +(m[2] + (m[3] || ''));
      if (m[1]) v = -v || 0;
      return { z: v, d: Math.pow(10, p), k: p ? 'dec' : 'int', v: v, s: p };
    }
    return null;
  }

  // ---------- Untereinander schreiben (plus und minus) ----------
  function column(a, b, plus) {
    var S = Math.max(a.s, b.s), A = a.v * Math.pow(10, S - a.s), B = b.v * Math.pow(10, S - b.s), swap = !plus && A < B, t = '';
    if (swap) { var x = a; a = b; b = x; x = A; A = B; B = x; }
    var R = plus ? A + B : A - B, len = Math.max(String(A).length, String(B).length, String(R).length, S + 1);
    function digits(v, own) { // own = eigene Kommastellen, der Rest wird mit 0 aufgefüllt
      var s = ds(v, S).replace('.', ''), o = [];
      for (var i = 0; i < len; i++) { var j = i - (len - s.length); o.push(j < 0 ? '' : i >= len - S + own ? sp('nn', s[j]) : s[j]); }
      return o;
    }
    var car = [], c = 0, sa = String(A), sb = String(B);
    for (var i = len - 1; i >= 0; i--) {
      var da = +(sa[i - len + sa.length] || 0), db = +(sb[i - len + sb.length] || 0);
      car[i] = c ? '1' : '';
      c = plus ? (da + db + c > 9 ? 1 : 0) : (da - db - c < 0 ? 1 : 0);
    }
    function line(cls, sign, cells, comma) {
      var h = '<tr class="' + cls + '"><td>' + sign + '</td>';
      cells.forEach(function (x, i) { if (S && i === len - S) h += '<td class="cm">' + (comma ? DEC : '') + '</td>'; h += '<td>' + x + '</td>'; });
      return h + '</tr>';
    }
    var hasCarry = car.some(Boolean);
    t = '<table class="col">' + line('', '', digits(A, a.s), true) + line('', plus ? '+' : '−', digits(B, b.s), true) +
      (hasCarry ? line('car', '', car, false) : '') + line('sum', '', digits(R, S), true) + '</table>';
    return { h: t, v: swap ? -R : R, s: S, swap: swap, carry: hasCarry, filled: a.s !== b.s };
  }
  var OPS = { p: '+', m: '−', t: '·', d: DIV };
  function ask(a, b) { // beide positive Kommazahlen?
    return a && b && a !== 'zero' && b !== 'zero' && a.v != null && b.v != null && a.v >= 0 && b.v >= 0;
  }
  function columnOut(a, b, plus) {
    var c = column(a, b, plus);
    return (c.swap ? row(L('Die zweite Zahl ist größer. Rechne größer minus kleiner und schreib ein Minus davor.', 'The second number is bigger. Do bigger minus smaller and put a minus in front.'), 'hint txt') : '') + c.h +
      row(D(a.v, a.s) + ' ' + (plus ? '+' : '−') + ' ' + D(b.v, b.s) + ' = <b>' + D(c.v, c.s) + '</b>') +
      (c.filled ? row(sp('nn', '0') + L(' ist eine aufgefüllte Null.', ' is a zero that was filled in.') , 'hint') : '') +
      (c.carry ? row(L('Kleine 1: Übertrag in die nächste Stelle.', plus ? 'Small 1: carried to the next column.' : 'Small 1: borrowed, so subtract one more in that column.'), 'hint') : '');
  }

  // ---------- Dezimalzahlen plus und minus ----------
  (function () {
    var op, ia = $('z12-a'), ib = $('z12-b');
    function d() {
      var a = parse(ia.value), b = parse(ib.value);
      $('z12-out').innerHTML = ask(a, b) ? columnOut(a, b, op() === 'p') : '<p class="warn">' + L('Bitte zwei Zahlen wie 12,5 oder 3 eingeben.', 'Please enter two numbers like 12.5 or 3.') + '</p>';
    }
    op = seg('z12-op', d);
    [ia, ib].forEach(function (i) { i.addEventListener('input', d); });
    d();
  })();

  // ---------- Dezimalzahlen mal ----------
  (function () {
    var a, b;
    function d() {
      var x = a.get(), y = b.get();
      grid($('z13-fig'), x, 10, y, 10, D(x, 1), D(y, 1));
      $('z13-out').innerHTML = row('1. ' + L('Ohne Komma: ', 'Without the point: ') + sp('zz', x) + ' · ' + sp('ss', y) + ' = ' + sp('kk', x * y)) +
        row('2. ' + L('Stellen zählen: 1 + 1 = 2', 'Count the digits: 1 + 1 = 2')) +
        row('3. ' + D(x, 1) + ' · ' + D(y, 1) + ' = <b>' + n(ds(x * y, 2)) + '</b>' + (x * y % 10 === 0 ? ' = <b>' + D(x * y, 2) + '</b>' : ''), 'res') +
        row(L('Violett: ' + x * y + ' von 100 Feldern, also ' + x * y + ' Hundertstel.', 'Purple: ' + x * y + ' of 100 boxes, so ' + x * y + ' hundredths.'), 'hint txt');
    }
    a = dknob('z13-a', 1, d); b = dknob('z13-b', 1, d); run(d);
  })();

  // ---------- Dezimalzahlen dividieren ----------
  (function () {
    var a, b;
    function d() {
      var x = a.get(), y = b.get(), r = dtext(x, y);
      fit($('z14-fig'), x / 10, y / 10, 3, D(x, 1), D(y, 1), 30);
      $('z14-out').innerHTML = row(D(x, 1) + ' ' + DIV + ' ' + D(y, 1) + sp('op', L('beide Zahlen · 10', 'both numbers · 10'))) + row('= ' + x + ' ' + DIV + ' ' + y + (r.exact ? ' = ' : ' ≈ ') + '<b>' + r.h + '</b>') +
        row(L('Es passt ' + r.h + '-mal hinein.', 'It fits ' + r.h + ' times.'), 'hint');
    }
    a = dknob('z14-a', 1, d); b = dknob('z14-b', 1, d); run(d);
  })();

  // ---------- Bruchteil von einer Zahl ----------
  (function () {
    var g, a, b;
    function d() {
      var svg = $('z15-fig'), W = start(svg), G = g.get(), q = b.get(); a.max(q);
      var z = a.get(), one = dtext(G, q), r = dtext(G * z, q), u = W - 8, w = u / q;
      box(svg, W, 150);
      txt(svg, W / 2, 18, L('das Ganze: ', 'the whole: ') + G, 'pval');
      el('path', { d: 'M4 34V26H' + (4 + u) + 'V34', 'class': 'brk' }, svg);
      bar(svg, 4, 40, u, 50, q, function (c) { return c < z ? 'q1' : 'q0'; });
      if (G % q === 0) for (var i = 0; i < q; i++) txt(svg, 4 + (i + 0.5) * w, 71, G / q, i < z ? 'cnt' : 'cntd');
      el('path', { d: 'M4 96V104H' + (4 + z * w) + 'V96', 'class': 'brk b1' }, svg);
      txt(svg, Math.max(30, 4 + z * w / 2), 128, z + '/' + q, 'glab z');
      function eq(x) { return x.exact ? ' = ' : ' ≈ '; }
      $('z15-out').innerHTML = row(fr(z, q) + L(' von ', ' of ') + G + ' = ' + fr(z, q) + ' · ' + G) +
        row('1. ' + L('Ein Teil: ', 'One part: ') + G + ' ' + DIV + ' ' + sp('nn', q) + eq(one) + one.h) +
        row('2. ' + z + (z === 1 ? L(' Teil: ', ' part: ') : L(' Teile: ', ' parts: ')) + (one.exact && !one.per ? one.h + ' · ' + sp('zz', z) : fr(G + ' · ' + z, q)) + eq(r) + '<b>' + r.h + '</b>');
    }
    g = knob('z15-g', d); a = knob('z15-a', d); b = knob('z15-b', d); run(d);
  })();

  // ---------- Übung: selbst eintippen ----------
  (function () {
    var q, tries, done, right = 0, all = 0, last = '', inp = $('ub-in'), fb = $('ub-fb'), topic;
    function redFr(lo, hi) { var b, a; do { b = ri(lo || 2, hi || 9); a = ri(1, b - 1); } while (gcd(a, b) > 1); return [a, b]; }
    function dval(v, s) { return { z: v, d: Math.pow(10, s) }; }
    var G = {
      kuerz: function () {
        var f = redFr(2, 9), k = pick([2, 3, 4, 5, 6, 8, 9, 10]), a = f[0] * k, b = f[1] * k;
        return { t: L('Kürze so weit wie möglich: ', 'Simplify as far as possible: ') + fr(a, b), z: f[0], d: f[1], form: 'red', h: L('Such eine Zahl, durch die ' + a + ' und ' + b + ' teilbar sind.', 'Find a number that divides both ' + a + ' and ' + b + '.'), s: fr(a, b) + ' = ' + fr(a + ' ' + DIV + ' ' + k, b + ' ' + DIV + ' ' + k) + ' = ' + fr(f[0], f[1]) };
      },
      nenner: function () {
        var b, e; do { b = ri(2, 12); e = ri(2, 12); } while (b === e || lcm(b, e) > 60);
        var h = lcm(b, e), f = redFr(2, 6), k = ri(2, 6);
        if (Math.random() < 0.4) return { t: fr(f[0], f[1]) + ' = ' + fr('?', f[1] * k) + L(' &nbsp; Welche Zahl gehört nach oben?', ' &nbsp; Which number goes on top?'), z: f[0] * k, d: 1, form: 'int', h: L('Womit wurde unten malgenommen? Oben kommt dasselbe dazu.', 'What was the bottom multiplied by? Do the same on top.'), s: fr(f[0] + ' · ' + k, f[1] + ' · ' + k) + ' = ' + fr(f[0] * k, f[1] * k) };
        return { t: L('Kleinster gemeinsamer Nenner von ', 'Lowest common denominator of ') + fr(1, b) + L(' und ', ' and ') + fr(1, e) + '?', z: h, d: 1, form: 'int', h: L('Geh die Vielfachen von ' + Math.max(b, e) + ' durch, bis eines auch durch ' + Math.min(b, e) + ' teilbar ist.', 'Go through the multiples of ' + Math.max(b, e) + ' until one is also divisible by ' + Math.min(b, e) + '.'), s: h + ' = ' + b + ' · ' + h / b + ' = ' + e + ' · ' + h / e };
      },
      pm: function () {
        var f, g, h, plus = Math.random() < 0.5, r;
        do { f = redFr(2, 8); g = redFr(2, 8); h = lcm(f[1], g[1]); r = plus ? f[0] * h / f[1] + g[0] * h / g[1] : f[0] * h / f[1] - g[0] * h / g[1]; } while (r <= 0 || h > 40);
        var o = plus ? ' + ' : ' − ', A = f[0] * h / f[1], B = g[0] * h / g[1];
        return { t: fr(f[0], f[1]) + o + fr(g[0], g[1]), z: r, d: h, h: L('Gemeinsamer Nenner: ', 'Common denominator: ') + h, s: fr(A, h) + o + fr(B, h) + ' = ' + fr(r, h) + tail(r, h) };
      },
      zahl: function () {
        var f = redFr(2, 11), a = f[0], b = f[1], k = ri(2, 9), t = ri(0, 3), up = L('Die ' + k + ' neben dem Bruch steht eigentlich oben.', 'The ' + k + ' next to the fraction really belongs on top.');
        if (t === 0) return { t: k + ' · ' + fr(a, b) + ' = ' + fr('?', b) + L(' &nbsp; Welche Zahl gehört nach oben?', ' &nbsp; Which number goes on top?'), z: k * a, d: 1, form: 'int', noeq: true, h: up, s: k + ' · ' + fr(a, b) + ' = ' + fr(k + ' · ' + a, b) + ' = ' + fr(k * a, b) };
        if (t === 1) return { t: fr(a, b) + ' · ' + k, z: a * k, d: b, h: up, s: fr(a + ' · ' + k, b) + ' = ' + fr(a * k, b) + tail(a * k, b) };
        return { t: k + ' · ' + fr(a, b), z: k * a, d: b, h: up, s: fr(k + ' · ' + a, b) + ' = ' + fr(k * a, b) + tail(k * a, b) };
      },
      gem: function () {
        var f = redFr(2, 5), g = redFr(2, 5), u = ri(1, 3), v = ri(1, 3), p = u * f[1] + f[0], r = v * g[1] + g[0], t = ri(0, 3), F1 = mix(u, f[0], f[1]);
        if (t === 0) { u = ri(1, 6); p = u * f[1] + f[0]; return { t: L('Als ein Bruch: ', 'As one fraction: ') + mix(u, f[0], f[1]), z: p, d: f[1], form: 'frac', noeq: true, nomix: true, trap: [u * f[0], f[1], L('Du hast mal gerechnet. In der gemischten Zahl steckt aber ein Plus.', 'You multiplied. But there is a plus inside the mixed number.')], h: L('In der gemischten Zahl steckt ein Plus: ', 'There is a plus inside the mixed number: ') + u + ' + ' + fr(f[0], f[1]), s: fr(u + ' · ' + f[1] + ' + ' + f[0], f[1]) + ' = ' + fr(p, f[1]) }; }
        if (t === 1) { var k = ri(2, 5); return { t: F1 + ' · ' + k, z: p * k, d: f[1], h: L('Zuerst umwandeln: ', 'Convert first: ') + F1 + ' = ' + fr(p, f[1]), s: fr(p, f[1]) + ' · ' + fr(k, 1) + ' = ' + fr(p * k, f[1]) + tail(p * k, f[1]) }; }
        return { t: F1 + ' · ' + mix(v, g[0], g[1]), z: p * r, d: f[1] * g[1], trap: [u * v * f[1] * g[1] + f[0] * g[0], f[1] * g[1], L('Du hast Ganze mal Ganze und Bruch mal Bruch gerechnet. Wandle zuerst beide in Brüche um.', 'You did whole times whole and fraction times fraction. Turn both into fractions first.')], h: L('Zuerst beide umwandeln: ', 'Convert both first: ') + fr(p, f[1]) + L(' und ', ' and ') + fr(r, g[1]), s: fr(p, f[1]) + ' · ' + fr(r, g[1]) + ' = ' + fr(p * r, f[1] * g[1]) + tail(p * r, f[1] * g[1]) };
      },
      md: function () {
        var f = redFr(2, 7), g = redFr(2, 7), k = ri(2, 6), t = ri(1, 3);
        if (t === 1) return { t: fr(f[0], f[1]) + ' · ' + fr(g[0], g[1]), z: f[0] * g[0], d: f[1] * g[1], h: L('Oben mal oben, unten mal unten.', 'Top times top, bottom times bottom.'), s: fr(f[0] + ' · ' + g[0], f[1] + ' · ' + g[1]) + ' = ' + fr(f[0] * g[0], f[1] * g[1]) + tail(f[0] * g[0], f[1] * g[1]) };
        if (t === 2) return { t: fr(f[0], f[1]) + ' ' + DIV + ' ' + fr(g[0], g[1]), z: f[0] * g[1], d: f[1] * g[0], h: L('Den zweiten Bruch umdrehen, dann mal.', 'Flip the second fraction, then multiply.'), s: fr(f[0], f[1]) + ' · ' + fr(g[1], g[0]) + ' = ' + fr(f[0] * g[1], f[1] * g[0]) + tail(f[0] * g[1], f[1] * g[0]) };
        return { t: fr(f[0], f[1]) + ' ' + DIV + ' ' + k, z: f[0], d: f[1] * k, h: L('Durch eine Zahl: Sie kommt nach unten.', 'Divided by a number: it goes to the bottom.'), s: fr(f[0], f[1] + ' · ' + k) + ' = ' + fr(f[0], f[1] * k) + tail(f[0], f[1] * k) };
      },
      zd: function () { // Bruch → Dezimalzahl, endlich
        var b = pick([2, 4, 5, 5, 8, 10, 20, 20, 25, 25, 40, 50, 125, 200, 250, 500]), a, p = [10, 100, 1000].filter(function (t) { return t % b === 0; })[0], k = p / b, s = String(p).length - 1;
        do { a = ri(1, Math.random() < 0.3 && b < 10 ? 3 * b : Math.min(b - 1, 30)); } while (gcd(a, b) > 1);
        var div = b === 8 || b === 4;
        return { t: L('Als Dezimalzahl: ', 'As a decimal: ') + fr(a, b), z: a, d: b, form: 'dec', h: div ? L('Rechne ', 'Work out ') + a + ' ' + DIV + ' ' + b + L(' oder erweitere auf ', ' or expand to ') + p + '.' : L('Erweitere auf ' + p + ': ' + b + ' passt ' + k + '-mal hinein.', 'Expand to ' + p + ': ' + b + ' fits ' + k + (k === 1 ? ' time.' : ' times.')),
          s: fr(a, b) + (k === 1 ? '' : ' = ' + fr(a + ' · ' + k, b + ' · ' + k) + ' = ' + fr(a * k, p)) + ' = ' + D(a * k, s) };
      },
      sd: function () { // schriftlich dividieren, höchstens zwei Stellen hinter dem Komma
        var q = ri(3, 12), s = pick([0, 0, 1, 2]), P = Math.pow(10, s), z, i = 0;
        do { z = ri(q + 1, 60 * q); } while ((z * P % q || s && z * P / 10 % q === 0) && ++i < 5000);
        if (z * P % q) { z = q * ri(12, 90); P = 1; s = 0; }
        var v = z * P / q;
        return { t: z + ' ' + DIV + ' ' + q + ' = ?', z: z, d: q, form: 'dec', h: L('Von links: Wie oft passt ' + q + ' hinein? Rest darunter, nächste Ziffer herunterholen.', 'From the left: how often does ' + q + ' fit? Remainder below, bring down the next digit.'), s: z + ' ' + DIV + ' ' + q + ' = ' + D(v, s) + L('. Probe: ', '. Check: ') + D(v, s) + ' · ' + q + ' = ' + z, noeq: true };
      },
      zb: function () { // Dezimalzahl → Bruch, auch mit Ganzen und Nullen
        var s = pick([1, 2, 2, 2, 3]), P = Math.pow(10, s), f = s === 3 ? pick([125, 375, 625, 875, 5, 24, 256, 408, 52, 604]) : Math.random() < 0.3 && s === 2 ? ri(1, 9) : ri(1, P - 1);
        if (f % 10 === 0) f++;
        var w = Math.random() < 0.5 ? ri(1, 15) : 0, v = w * P + f, g = gcd(f, P), m = function (a, b) { return w ? mix(w, a, b) : fr(a, b); };
        return { t: L('Als Bruch: ', 'As a fraction: ') + n(ds(v, s)), z: v, d: P, form: 'frac', h: L((w ? 'Die ' + w + ' bleibt stehen. ' : '') + s + (s === 1 ? ' Stelle' : ' Stellen') + ' hinter dem Komma, also ' + s + (s === 1 ? ' Null' : ' Nullen') + ' unten.', (w ? 'The ' + w + ' stays. ' : '') + s + (s === 1 ? ' digit' : ' digits') + ' after the point, so ' + s + (s === 1 ? ' zero' : ' zeros') + ' at the bottom.'), s: n(ds(v, s)) + ' = ' + m(f, P) + (g > 1 ? ' = ' + m(f / g, P / g) : '') };
      },
      per: function () { // Welche Ziffern wiederholen sich?
        var f, x, dg;
        do { f = redFr(3, 22); x = ldiv(f[0], f[1], 30); dg = x.rep < 0 ? '0' : x.st.slice(x.rep).map(function (s) { return s.d; }).join(''); } while (dg[0] === '0' || dg.length > 2);
        return { t: fr(f[0], f[1]) + L(' als Dezimalzahl: Welche Ziffern stehen unter dem Strich (Periode)?', ' as a decimal: which digits are under the bar (recurring part)?'), z: +dg, d: 1, form: 'per', h: L('Dividiere ' + f[0] + ' : ' + f[1] + '. Sobald ein Rest zum zweiten Mal kommt, beginnt alles von vorne.', 'Divide ' + f[0] + ' ÷ ' + f[1] + '. As soon as a remainder appears again, everything repeats.'), s: f[0] + ' ' + DIV + ' ' + f[1] + ' = ' + dtext(f[0], f[1]).h };
      },
      dez: function () {
        var t = ri(0, 4), a, b, x, y;
        if (t < 2) {
          a = [ri(11, 99), 1]; b = [ri(101, 899), 2]; x = a[0] * 10; y = b[0];
          if (t === 0) return { t: D(a[0], 1) + ' + ' + D(y, 2), z: x + y, d: 100, form: 'num', h: L('Komma unter Komma. Fülle hinten mit 0 auf.', 'Point under point. Fill up with 0 at the end.'), s: n(ds(x, 2)) + ' + ' + n(ds(y, 2)) + ' = ' + D(x + y, 2) };
          if (x < y) { var m = x; x = y; y = m; }
          return { t: D(x, 2) + ' − ' + D(y, 2), z: x - y, d: 100, form: 'num', h: L('Komma unter Komma. Fülle hinten mit 0 auf.', 'Point under point. Fill up with 0 at the end.'), s: n(ds(x, 2)) + ' − ' + n(ds(y, 2)) + ' = ' + D(x - y, 2) };
        }
        if (t === 2) { a = ri(2, 12); b = ri(2, 9); if (a === 10) a = 11; return { t: D(a, 1) + ' · ' + D(b, 1), z: a * b, d: 100, form: 'num', h: L('Zuerst ohne Komma: ', 'First without the point: ') + a + ' · ' + b + L('. Dann 2 Stellen abstreichen.', '. Then 2 digits after the point.'), s: a + ' · ' + b + ' = ' + a * b + ' → ' + D(a * b, 2) }; }
        if (t === 3) { b = ri(2, 9); a = b * ri(2, 9); return { t: D(a, 1) + ' ' + DIV + ' ' + D(b, 1), z: a, d: b, form: 'num', h: L('Beide Zahlen mal 10, dann ist das Komma weg.', 'Multiply both numbers by 10, then the point is gone.'), s: a + ' ' + DIV + ' ' + b + ' = ' + a / b }; }
        a = ri(12, 989); if (a % 10 === 0) a++; b = pick([10, 100]);
        var mul = Math.random() < 0.5, k = String(b).length - 1;
        return { t: D(a, 2) + ' ' + (mul ? '·' : DIV) + ' ' + b, z: mul ? a * b : a, d: mul ? 100 : 100 * b, form: 'num', h: L('Das Komma wandert ' + k + (k === 1 ? ' Stelle' : ' Stellen') + ' nach ' + (mul ? 'rechts.' : 'links.'), 'The point moves ' + k + (k === 1 ? ' place' : ' places') + ' to the ' + (mul ? 'right.' : 'left.')), s: '= ' + (mul ? D(a * b, 2) : D(a, 2 + k)) };
      }
    };
    var PH = { red: L('z. B. 3/4', 'e.g. 3/4'), frac: L('z. B. 3/4', 'e.g. 3/4'), int: L('ganze Zahl', 'whole number'), dec: L('z. B. 0,75', 'e.g. 0.75'), num: L('z. B. 0,75', 'e.g. 0.75'), per: L('z. B. 6 oder 18', 'e.g. 6 or 18') };
    function next() {
      var t = topic(), k;
      do { k = t === 'mix' ? pick(Object.keys(G)) : t; q = G[k](); } while (q.t === last);
      last = q.t; tries = 0; done = false;
      $('ub-q').innerHTML = q.t + (!q.noeq && (k === 'pm' || k === 'zahl' || k === 'gem' || k === 'md' || k === 'dez') ? ' = ?' : '');
      inp.value = ''; inp.disabled = false; inp.placeholder = PH[q.form] || L('z. B. 5/6 oder 1 1/6', 'e.g. 5/6 or 1 1/6');
      fb.className = 'pq-fb'; fb.innerHTML = '&nbsp;';
      $('ub-ok').disabled = false;
    }
    function say(cls, s) { fb.className = 'pq-fb ' + cls; fb.innerHTML = s; }
    function finish(ok) {
      done = true; all++; if (ok) right++;
      inp.disabled = true; $('ub-ok').disabled = true;
      $('ub-score').textContent = L(right + ' von ' + all + ' richtig', right + ' of ' + all + ' correct');
      $('ub-new').focus({ preventScroll: true });
    }
    function check() {
      if (done) return;
      var x = parse(inp.value);
      if (!x || x === 'zero') return say('', L('Schreib Brüche mit /, zum Beispiel 3/4.', 'Write fractions with /, for example 3/4.'));
      var same = x.z * q.d === q.z * x.d;
      if (same && q.form === 'dec' && x.k !== 'dec' && x.k !== 'int') return say('', L('Der Wert stimmt. Schreib ihn noch als Dezimalzahl.', 'The value is right. Now write it as a decimal.'));
      if (same && (q.form === 'frac' || q.form === 'red') && x.k === 'dec') return say('', L('Der Wert stimmt. Schreib ihn noch als Bruch.', 'The value is right. Now write it as a fraction.'));
      if (same && q.nomix && x.k !== 'frac') return say('', L('Der Wert stimmt. Schreib ihn noch als einen Bruch.', 'The value is right. Now write it as one fraction.'));
      if (same && q.form === 'red' && gcd(x.z, x.d) > 1) return say('', L('Stimmt, aber es geht noch weiter zu kürzen.', 'Right, but you can simplify further.'));
      if (same) {
        var more = (x.k === 'frac' || x.k === 'mix') && gcd(x.z, x.d) > 1 ? L(' Gekürzt: ', ' Simplified: ') + (x.k === 'mix' ? mixed(x.z, x.d) : red(x.z, x.d)) : '';
        say('ok', '<b>' + L('Richtig!', 'Correct!') + '</b> ' + q.s + more);
        return finish(tries === 0);
      }
      tries++;
      var trap = q.trap && x.z * q.trap[1] === q.trap[0] * x.d;
      if (tries === 1) { say('no', '<b>' + L('Noch nicht.', 'Not yet.') + '</b> ' + (trap ? q.trap[2] : L('Tipp: ', 'Hint: ') + q.h)); inp.select(); return; }
      say('no', '<b>' + L('Leider nein.', 'Not quite.') + '</b> ' + L('So geht es: ', 'Here is how: ') + q.s);
      finish(false);
    }
    topic = seg('ub-top', next);
    $('ub-form').addEventListener('submit', function (ev) { ev.preventDefault(); check(); });
    $('ub-new').addEventListener('click', function () { next(); inp.focus({ preventScroll: true }); });
    next();
  })();

  // ---------- Umrechner Bruch ↔ Dezimalzahl ----------
  (function () {
    var i = $('ur-in'), o = $('ur-out');
    function r() {
      var x = parse(i.value), t = '';
      if (x === 'zero') { o.innerHTML = '<p class="warn">' + L('Unten darf nie 0 stehen.', 'The bottom can never be 0.') + '</p>'; return; }
      if (!x) { o.innerHTML = '<p class="warn">' + L('Bitte einen Bruch wie 3/8 oder 1 3/4 oder eine Dezimalzahl wie 0,35 eingeben.', 'Please enter a fraction like 3/8 or 1 3/4 or a decimal like 0.35.') + '</p>'; return; }
      var g = gcd(x.z, x.d), d = dtext(x.z, x.d), m = x.z < 0 ? '−' : '', abs = Math.abs(x.z);
      if (x.k === 'dec') {
        t += row(L(x.s + (x.s === 1 ? ' Stelle' : ' Stellen') + ' hinter dem Komma, also unten ', x.s + (x.s === 1 ? ' digit' : ' digits') + ' after the point, so the bottom is ') + x.d + ':') + row(n(ds(x.v, x.s)) + ' = <b>' + F(x.z, x.d) + '</b>');
        if (abs > x.d && abs % x.d) t += row(L('Oder Ganze stehen lassen: ', 'Or keep the wholes: ') + n(ds(x.v, x.s)) + ' = ' + m + mix(Math.floor(abs / x.d), abs % x.d, x.d));
      } else if (x.k === 'mix') t += row(m + '<span class="mix">' + x.w + fr(x.a, x.d) + '</span> = ' + m + fr(x.w + ' · ' + x.d + ' + ' + x.a, x.d) + ' = ' + F(x.z, x.d));
      if (x.z && g > 1 && x.d > 1) t += row(L('Kürzen durch ', 'Simplify by ') + g + ': ' + F(x.z, x.d) + ' = <b>' + red(x.z, x.d) + '</b>');
      if (x.d / g > 1 && abs > x.d && x.k !== 'mix') t += row(L('Gemischte Zahl: ', 'Mixed number: ') + '<b>' + mixed(x.z, x.d) + '</b>');
      if (x.k === 'int') t += row(m + abs + ' = <b>' + F(x.z, 1) + '</b>' + sp('op', L('unsichtbarer Einser', 'invisible one')));
      else if (x.k !== 'dec') {
        t += row(L('Dividieren: ', 'Divide: ') + m + abs + ' ' + DIV + ' ' + x.d + (d.exact ? ' = ' : ' ≈ ') + '<b>' + d.h + '</b>');
        var l = ldiv(abs, x.d, 14);
        if (l.st.length && l.st.length <= 7) t += '<div class="bd-steps">' + row(abs + ' ' + DIV + ' ' + x.d + ' = <b>' + l.int + '</b>' + sp('op', L('Rest ', 'remainder ') + l.r0)) + l.st.map(function (s) { return row(divLine(s, x.d)); }).join('') + '</div>';
        if (d.per) t += row(L('Der Strich zeigt die Periode: Diese Ziffern wiederholen sich endlos.', 'The bar marks the recurring part: these digits repeat forever.'), 'hint txt');
      }
      var p = dtext(x.z * 100, x.d);
      t += row(L('In Prozent: ', 'As a percentage: ') + (p.exact ? '' : '≈ ') + p.h + ' %', 'res');
      o.innerHTML = t;
    }
    i.addEventListener('input', r); r();
  })();

  // ---------- Rechner für Dezimalzahlen ----------
  (function () {
    var ia = $('dr-a'), io = $('dr-op'), ib = $('dr-b'), out = $('dr-out');
    function r() {
      var a = parse(ia.value), b = parse(ib.value), o = io.value, t;
      function bad(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (!ask(a, b)) return bad(L('Bitte zwei Zahlen wie 12,5 oder 3 eingeben (ohne Minus).', 'Please enter two numbers like 12.5 or 3 (no minus).'));
      if (o === 'd' && b.v === 0) return bad(L('Durch 0 kann man nicht dividieren.', 'You cannot divide by 0.'));
      if (o === 'p' || o === 'm') t = columnOut(a, b, o === 'p');
      else if (o === 't') {
        var P = a.v * b.v, s = a.s + b.s;
        t = row('1. ' + L('Ohne Komma: ', 'Without the point: ') + a.v + ' · ' + b.v + ' = ' + P) + row('2. ' + L('Stellen hinter dem Komma: ', 'Digits after the point: ') + a.s + ' + ' + b.s + ' = ' + s) +
          row('3. ' + n(ds(a.v, a.s)) + ' · ' + n(ds(b.v, b.s)) + ' = <b>' + n(ds(P, s)) + '</b>' + (s && P % 10 === 0 ? ' = <b>' + D(P, s) + '</b>' : ''));
      } else {
        var k = b.s, f = Math.pow(10, k), Z = a.v * Math.pow(10, k), Q = b.v * Math.pow(10, a.s), g = gcd(Z, Q), e = dtext(Z / g, Q / g);
        var A2 = D(a.v * f, a.s);
        t = (k ? row('1. ' + L('Beide Zahlen mal ', 'Both numbers times ') + f + L(', damit hinten kein Komma mehr steht:', ', so the second one has no point:')) + row(n(ds(a.v, a.s)) + ' ' + DIV + ' ' + n(ds(b.v, b.s)) + ' = ' + A2 + ' ' + DIV + ' ' + b.v)
          : row('1. ' + L('Die zweite Zahl hat kein Komma. Du kannst gleich dividieren.', 'The second number has no point. You can divide straight away.'))) +
          row('2. ' + A2 + ' ' + DIV + ' ' + b.v + (e.exact ? ' = ' : ' ≈ ') + '<b>' + e.h + '</b>') +
          (e.per ? row(L('Der Strich zeigt die Periode.', 'The bar marks the recurring part.'), 'hint') : e.exact ? row(L('Probe: ', 'Check: ') + e.h + ' · ' + n(ds(b.v, b.s)) + ' = ' + D(a.v, a.s), 'hint') : '');
      }
      out.innerHTML = t;
    }
    [ia, io, ib].forEach(function (x) { x.addEventListener('input', r); x.addEventListener('change', r); });
    r();
  })();
})();
