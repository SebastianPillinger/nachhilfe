// Vektoren: gemeinsame Bausteine (Koordinatensystem, Pfeile, ziehbare Punkte) und Teil 1 "Grundlagen".
// Weitere Teile können die Hilfsfunktionen in window.VEK nutzen.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var NS = 'http://www.w3.org/2000/svg';
  function $(id) { return document.getElementById(id); }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function fmt(x) {
    var r = Math.round(x * 100) / 100;
    if (Object.is(r, -0)) r = 0;
    var s = String(r).replace('.', EN ? '.' : ',');
    return s.replace('-', '−');
  }
  // Zahl in Klammern, wenn negativ (für Rechenwege wie 3 − (−2))
  function par(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  function parse(s) { return parseFloat(String(s).replace(',', '.').replace('−', '-').trim()); }

  // Vektor als Spalte (HTML)
  function col(arr, cls) {
    return '<span class="cv' + (cls ? ' ' + cls : '') + '">' + arr.map(function (v) { return '<span>' + v + '</span>'; }).join('') + '</span>';
  }
  function vec(name) { return '<span class="vec">' + name + '</span>'; }
  function pt(name, arr) { return name + ' = (' + arr.map(fmt).join(' | ') + ')'; }

  // ---------- Koordinatensystem mit Pfeilen und ziehbaren Punkten ----------
  function Board(svg, opt) {
    this.svg = svg; this.opt = opt; this.handles = [];
    var self = this;
    this.render = function () {
      var W = Math.round(Math.max(320, Math.min(opt.maxW || 640, svg.parentNode.clientWidth || 640)));
      var pad = 26;
      var u = (W - 2 * pad) / (opt.x1 - opt.x0);
      var H = Math.round(u * (opt.y1 - opt.y0) + 2 * pad);
      self.u = u; self.pad = pad; self.W = W; self.H = H;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var g = el('g', { 'class': 'grid' }, svg), i;
      for (i = Math.ceil(opt.x0); i <= opt.x1; i++) self.line([i, opt.y0], [i, opt.y1], i === 0 ? 'axis' : '', g);
      for (i = Math.ceil(opt.y0); i <= opt.y1; i++) self.line([opt.x0, i], [opt.x1, i], i === 0 ? 'axis' : '', g);
      var ga = el('g', { 'class': 'ticks' }, svg);
      for (i = Math.ceil(opt.x0); i <= opt.x1; i++) if (i !== 0 && (u > 30 || i % 2 === 0)) self.text([i, 0], String(i).replace('-', '−'), 'tick', ga, 0, 14);
      for (i = Math.ceil(opt.y0); i <= opt.y1; i++) if (i !== 0 && (u > 30 || i % 2 === 0)) self.text([0, i], String(i).replace('-', '−'), 'tick', ga, -10, 0);
      self.text([0, 0], '0', 'tick', ga, -9, 13);
      self.text([opt.x1, 0], 'x', 'axl', ga, -8, -10);
      self.text([0, opt.y1], 'y', 'axl', ga, 12, 8);
      var cid = (svg.id || 'b') + '-clip';
      var defs = el('defs', {}, svg), cp = el('clipPath', { id: cid }, defs);
      el('rect', { x: pad, y: pad, width: W - 2 * pad, height: H - 2 * pad }, cp);
      self.layer = el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
      self.top = el('g', {}, svg);
    };
    this.P = function (p) { return [self.pad + (p[0] - opt.x0) * self.u, self.pad + (opt.y1 - p[1]) * self.u]; };
    this.inv = function (x, y) { return [opt.x0 + (x - self.pad) / self.u, opt.y1 - (y - self.pad) / self.u]; };
    this.line = function (p, q, cls, g) { var a = self.P(p), b = self.P(q); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls || '' }, g || self.layer); };
    this.text = function (p, s, cls, g, dx, dy) { var a = self.P(p); return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls || '', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g || self.layer, s); };
    // Pfeil von p nach q
    this.arrow = function (p, q, cls, g, w) {
      var a = self.P(p), b = self.P(q), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      var gg = el('g', { 'class': 'arrow ' + (cls || '') }, g || self.layer);
      if (L < 1) return gg;
      var ux = dx / L, uy = dy / L, hl = Math.min(16, L * 0.45), hw = hl * 0.55;
      var bx = b[0] - ux * hl, by = b[1] - uy * hl;
      el('line', { x1: a[0], y1: a[1], x2: bx + ux * 1, y2: by + uy * 1, 'stroke-width': w || 3 }, gg);
      el('polygon', { points: [b[0], b[1], bx - uy * hw, by + ux * hw, bx + uy * hw, by - ux * hw].join(',') }, gg);
      return gg;
    };
    // Beschriftung eines Vektors mit Pfeil darüber, neben der Mitte eines Pfeils
    this.vlabel = function (p, q, name, cls, side) {
      var a = self.P(p), b = self.P(q), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, s = side || 1;
      var x = mx + (-dy / L) * 18 * s, y = my + (dx / L) * 18 * s;
      var g = el('g', { 'class': 'vlabel ' + (cls || '') }, self.top);
      var t = el('text', { x: x, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, name);
      var w = Math.max(10, name.length * 9);
      el('line', { x1: x - w / 2, y1: y - 11, x2: x + w / 2 - 2, y2: y - 11 }, g);
      el('polygon', { points: [x + w / 2 + 3, y - 11, x + w / 2 - 3, y - 14.5, x + w / 2 - 3, y - 7.5].join(',') }, g);
      return t;
    };
    this.point = function (p, name, cls, dx, dy) {
      var a = self.P(p);
      el('circle', { cx: a[0], cy: a[1], r: 5, 'class': 'pt ' + (cls || '') }, self.top);
      if (name) el('text', { x: a[0] + (dx == null ? 10 : dx), y: a[1] + (dy == null ? -12 : dy), 'class': 'ptl ' + (cls || '') }, self.top, name);
    };
    // ziehbarer Punkt: get() liefert [x,y], set([x,y]) speichert
    this.handle = function (get, set, cls, label) {
      var a = self.P(get());
      var h = el('circle', { cx: a[0], cy: a[1], r: 13, 'class': 'handle ' + (cls || ''), tabindex: 0, role: 'slider', 'aria-label': label || '' }, self.top);
      el('circle', { cx: a[0], cy: a[1], r: 6, 'class': 'hdot ' + (cls || ''), 'pointer-events': 'none' }, self.top);
      function clamp(v) {
        return [Math.max(opt.x0, Math.min(opt.x1, v[0])), Math.max(opt.y0, Math.min(opt.y1, v[1]))];
      }
      function move(ev) {
        var r = svg.getBoundingClientRect(), sx = self.W / r.width;
        var v = self.inv((ev.clientX - r.left) * sx, (ev.clientY - r.top) * sx);
        v = opt.snap() ? [Math.round(v[0]), Math.round(v[1])] : [Math.round(v[0] * 10) / 10, Math.round(v[1] * 10) / 10];
        set(clamp(v)); opt.onChange(h.getAttribute('class'));
      }
      h.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        self.dragging = { move: move };
        svg.setPointerCapture && svg.setPointerCapture(ev.pointerId);
      });
      h.addEventListener('keydown', function (ev) {
        var v = get().slice(), st = opt.snap() ? 1 : 0.1, k = ev.key;
        if (k === 'ArrowLeft') v[0] -= st; else if (k === 'ArrowRight') v[0] += st;
        else if (k === 'ArrowUp') v[1] += st; else if (k === 'ArrowDown') v[1] -= st; else return;
        ev.preventDefault(); set(clamp([Math.round(v[0] * 10) / 10, Math.round(v[1] * 10) / 10])); opt.onChange();
        var again = svg.querySelector('.handle.' + (cls || '').split(' ')[0]); if (again) again.focus();
      });
      return h;
    };
    svg.addEventListener('pointermove', function (ev) { if (self.dragging) self.dragging.move(ev); });
    function stop() { self.dragging = null; }
    svg.addEventListener('pointerup', stop);
    svg.addEventListener('pointercancel', stop);
    svg.style.touchAction = 'pan-y pinch-zoom'; // Ziehen nur auf den Punkten, siehe handy.js
  }

  window.VEK = { Board: Board, col: col, vec: vec, pt: pt, fmt: fmt, par: par, parse: parse, el: el };

  var T = EN ? {
    same: 'All these arrows are equally long and point the same way, so they are the same vector',
    snapOff: 'free', a: 'a'
  } : {
    same: 'Alle diese Pfeile sind gleich lang und gleich gerichtet, also derselbe Vektor',
    snapOff: 'frei', a: 'a'
  };

  // ---------- Teil 1, Grafik 1: ein Vektor, viele Pfeile, Verschiebung ----------
  var s1 = $('v-shift');
  if (s1) {
    var va = [3, 2], tail = [1, 1];
    var shape = [[1, 4], [3, 4], [2, 6]];
    var cbCopies = $('v-copies'), cbShift = $('v-move');
    var b1 = new Board(s1, { x0: -1, x1: 11, y0: -1, y1: 8, maxW: 640, snap: function () { return true; }, onChange: function () { draw1(); } });
    var draw1 = function () {
      b1.render();
      var tip = [tail[0] + va[0], tail[1] + va[1]];
      if (cbCopies.checked) {
        [[6, 0.5], [7, 3.5]].forEach(function (s) {
          b1.arrow(s, [s[0] + va[0], s[1] + va[1]], 'copy');
        });
      }
      if (cbShift.checked) {
        var moved = shape.map(function (p) { return [p[0] + va[0], p[1] + va[1]]; });
        el('polygon', { points: shape.map(function (p) { return b1.P(p).join(','); }).join(' '), 'class': 'shape' }, b1.layer);
        el('polygon', { points: moved.map(function (p) { return b1.P(p).join(','); }).join(' '), 'class': 'shape moved' }, b1.layer);
        shape.forEach(function (p, i) { b1.arrow(p, moved[i], 'copy'); });
      }
      b1.arrow(tail, tip, 'main', null, 4);
      b1.vlabel(tail, tip, T.a, 'main', 1);
      b1.handle(function () { return tip; }, function (v) {
        va = [Math.max(-5, Math.min(5, v[0] - tail[0])), Math.max(-4, Math.min(5, v[1] - tail[1]))];
        if (va[0] === 0 && va[1] === 0) va = [1, 0];
      }, 'hmain', EN ? 'Tip of vector a' : 'Spitze von Vektor a');
      $('v-shift-out').innerHTML = vec('a') + ' = ' + col([fmt(va[0]), fmt(va[1])]) +
        '<span class="hint" style="display:block;margin-top:.4rem">' +
        (EN ? fmt(va[0]) + ' to the ' + (va[0] >= 0 ? 'right' : 'left') + ', ' + fmt(Math.abs(va[1])) + ' ' + (va[1] >= 0 ? 'up' : 'down')
            : fmt(Math.abs(va[0])) + ' nach ' + (va[0] >= 0 ? 'rechts' : 'links') + ', ' + fmt(Math.abs(va[1])) + ' nach ' + (va[1] >= 0 ? 'oben' : 'unten')) + '</span>';
    };
    cbCopies.addEventListener('change', draw1);
    cbShift.addEventListener('change', draw1);
    draw1();
    window.addEventListener('resize', function () { if (!b1.dragging) draw1(); });
  }

  // ---------- Teil 1, Grafik 2: Ortsvektoren und Verbindungsvektor ----------
  var s2 = $('v-ab');
  if (s2) {
    var A = [3, 1], B = [6, 5];
    var cbSnap = $('v-snap'), cbOrt = $('v-ort'), cbBA = $('v-ba');
    var b2 = new Board(s2, { x0: -2, x1: 10, y0: -2, y1: 8, maxW: 640, snap: function () { return cbSnap.checked; }, onChange: function () { draw2(); } });
    var draw2 = function () {
      b2.render();
      var O = [0, 0];
      if (cbOrt.checked) {
        b2.arrow(O, A, 'ortA', null, 2.5); b2.arrow(O, B, 'ortB', null, 2.5);
        b2.vlabel(O, A, 'OA', 'ortA', 1); b2.vlabel(O, B, 'OB', 'ortB', -1);
      }
      if (A[0] !== B[0] || A[1] !== B[1]) {
        if (cbBA.checked) { b2.arrow(B, A, 'ba', null, 3); b2.vlabel(B, A, 'BA', 'ba', 1); }
        else {
          // Treppe: erst waagrecht, dann senkrecht (zeigt die Koordinaten des Vektors)
          var C = [B[0], A[1]];
          b2.line(A, C, 'step', null); b2.line(C, B, 'step', null);
          if (Math.abs(B[0] - A[0]) > 0.4) b2.text([(A[0] + B[0]) / 2, A[1]], fmt(B[0] - A[0]), 'stepl', null, 0, B[1] >= A[1] ? 14 : -14);
          if (Math.abs(B[1] - A[1]) > 0.4) b2.text([B[0], (A[1] + B[1]) / 2], fmt(B[1] - A[1]), 'stepl', null, B[0] >= A[0] ? 18 : -18, 0);
          b2.arrow(A, B, 'ab', null, 4); b2.vlabel(A, B, 'AB', 'ab', 1);
        }
      }
      b2.point(O, 'O', 'o', -16, -10);
      b2.handle(function () { return A; }, function (v) { A = v; }, 'hA', EN ? 'Point A' : 'Punkt A');
      b2.handle(function () { return B; }, function (v) { B = v; }, 'hB', EN ? 'Point B' : 'Punkt B');
      var la = b2.P(A), lb = b2.P(B);
      el('text', { x: la[0] - 14, y: la[1] + 22, 'class': 'ptl pA' }, b2.top, 'A');
      el('text', { x: lb[0] + 12, y: lb[1] - 14, 'class': 'ptl pB' }, b2.top, 'B');
      var ab = [B[0] - A[0], B[1] - A[1]];
      var out = '<div><span class="ca">' + pt('A', A) + '</span> &nbsp; <span class="cb">' + pt('B', B) + '</span></div>';
      if (cbBA.checked) {
        out += '<div class="vrow">' + vec('BA') + ' = A − B</div>' +
          '<div class="vrow">= ' + col([fmt(A[0]), fmt(A[1])], 'ca') + ' − ' + col([fmt(B[0]), fmt(B[1])], 'cb') + '</div>' +
          '<div class="vrow">= ' + col([fmt(A[0]) + ' − ' + par(B[0]), fmt(A[1]) + ' − ' + par(B[1])]) + ' = <b>' + col([fmt(-ab[0]), fmt(-ab[1])]) + '</b></div>' +
          '<p class="hint">' + (EN ? 'Same arrow, opposite direction: BA = −AB.' : 'Gleicher Pfeil, umgekehrte Richtung: BA = −AB.') + '</p>';
      } else {
        out += '<div class="vrow">' + vec('AB') + ' = B − A</div>' +
          '<div class="vrow">= ' + col([fmt(B[0]), fmt(B[1])], 'cb') + ' − ' + col([fmt(A[0]), fmt(A[1])], 'ca') + '</div>' +
          '<div class="vrow">= ' + col([fmt(B[0]) + ' − ' + par(A[0]), fmt(B[1]) + ' − ' + par(A[1])]) + ' = <b>' + col([fmt(ab[0]), fmt(ab[1])]) + '</b></div>';
      }
      $('v-ab-out').innerHTML = out;
    };
    [cbSnap, cbOrt, cbBA].forEach(function (c) { c.addEventListener('change', function () {
      if (c === cbSnap && cbSnap.checked) { A = [Math.round(A[0]), Math.round(A[1])]; B = [Math.round(B[0]), Math.round(B[1])]; }
      draw2();
    }); });
    draw2();
    window.addEventListener('resize', function () { if (!b2.dragging) draw2(); });
  }

  // ---------- Teil 1, Rechner ----------
  var calc = $('v-calc');
  if (calc) {
    var dim = $('vc-dim'), mode = $('vc-mode'), out = $('vc-out');
    function readRow(prefix) {
      var n = dim.value === '3' ? 3 : 2, r = [];
      for (var i = 0; i < n; i++) r.push(parse($(prefix + i).value));
      return r;
    }
    function layout() {
      document.querySelectorAll('.vc-z').forEach(function (e) { e.hidden = dim.value !== '3'; });
      var m = mode.value;
      $('vc-l1').innerHTML = EN ? 'Point A' : 'Punkt A';
      $('vc-l2').innerHTML = m === 'ab' ? (EN ? 'Point B' : 'Punkt B') : (EN ? 'Vector ' : 'Vektor ') + vec('AB');
    }
    function run() {
      var a = readRow('vc-a'), b = readRow('vc-b');
      if (a.concat(b).some(function (x) { return !isFinite(x); })) { out.innerHTML = '<p class="warn">' + (EN ? 'Please fill in all coordinates.' : 'Bitte alle Koordinaten ausfüllen.') + '</p>'; return; }
      var html;
      if (mode.value === 'ab') {
        var r = b.map(function (v, i) { return v - a[i]; });
        html = '<div class="vrow">' + vec('AB') + ' = B − A</div>' +
          '<div class="vrow">' + vec('AB') + ' = ' + col(b.map(fmt), 'cb') + ' − ' + col(a.map(fmt), 'ca') + ' = ' +
          col(b.map(function (v, i) { return fmt(v) + ' − ' + par(a[i]); })) + ' = <b>' + col(r.map(fmt)) + '</b></div>';
      } else {
        var e = a.map(function (v, i) { return v + b[i]; });
        html = '<div class="vrow">B = A + ' + vec('AB') + '</div>' +
          '<div class="vrow">B = ' + col(a.map(fmt), 'ca') + ' + ' + col(b.map(fmt)) + ' = ' +
          col(a.map(function (v, i) { return fmt(v) + ' + ' + par(b[i]); })) + ' = ' + col(e.map(fmt)) + '</div>' +
          '<div class="vrow"><b>B = (' + e.map(fmt).join(' | ') + ')</b></div>';
      }
      out.innerHTML = html;
    }
    dim.addEventListener('change', function () { layout(); run(); });
    mode.addEventListener('change', function () { layout(); run(); });
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    layout(); run();
  }
})();
