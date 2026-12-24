// Drehbares 3D-Koordinatensystem als SVG (ohne Bibliothek). Braucht vektoren.js, erweitert window.VEK um Space und m3.
// Achsen wie im Schulbuch: x nach vorne, y nach rechts, z nach oben. Parallelprojektion, damit parallele Pfeile parallel bleiben.
// Ziehen dreht (am Handy seitlich wischen, senkrecht scrollt die Seite), Pfeiltasten drehen auch.
(function () {
  var V = window.VEK; if (!V) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var el = V.el, RAD = Math.PI / 180;

  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(k, a) { return [k * a[0], k * a[1], k * a[2]]; }
  function unit(a) { return mul(1 / (len(a) || 1), a); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  V.m3 = { dot: dot, len: len, add: add, mul: mul, unit: unit, cross: cross };

  var START = { az: 32, el: 24 };
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // opt: draw(space), radius() = wie weit die Zeichnung vom Ursprung reicht, mid = Höhe des Ursprungs (0 oben, 1 unten),
  //      axis = Länge der Achsen, bare = ohne Achsen und Bodengitter (z. B. für Körper), start = {az, el} Startansicht, onTurn() = wird gerufen, sobald selbst gedreht wird
  V.Space = function (svg, opt) {
    var self = this, home = opt.start || START, az = home.az, elv = home.el, turned = false, drag = null, anim = 0;
    var W, H, cx, cy, u, right, up;
    var ax = opt.axis || 5, mid = opt.mid || 0.5;

    function camera() {
      var a = az * RAD, e = elv * RAD;
      right = [-Math.sin(a), Math.cos(a), 0];
      up = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
      self.eye = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; // zeigt zum Betrachter
    }
    this.P = function (p) { return [cx + u * dot(p, right), cy - u * dot(p, up)]; };
    this.line = function (p, q, cls, g) {
      var a = self.P(p), b = self.P(q);
      return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls }, g || self.layer);
    };
    this.poly = function (pts, cls, open) {
      return el(open ? 'polyline' : 'polygon', { points: pts.map(function (p) { return self.P(p).join(','); }).join(' '), 'class': cls }, self.layer);
    };
    this.arrow = function (p, q, cls, w) {
      var a = self.P(p), b = self.P(q), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      var g = el('g', { 'class': 'arrow ' + cls }, self.layer);
      var v = add(q, mul(-1, p));
      if (len(v) < 1e-9) return;
      if (L < 7) { // Pfeil zeigt genau zu uns (Punkt) oder von uns weg (Kreuz)
        el('circle', { cx: b[0], cy: b[1], r: 10, 'class': 'k3-end' }, g);
        if (dot(v, self.eye) > 0) el('circle', { cx: b[0], cy: b[1], r: 3.6, 'class': 'k3-dot' }, g);
        else el('path', { d: 'M' + (b[0] - 6) + ',' + (b[1] - 6) + 'l12,12m0,-12l-12,12', 'class': 'k3-end' }, g);
        return;
      }
      var ux = dx / L, uy = dy / L, hl = Math.min(16, L * 0.45), hw = hl * 0.55;
      var bx = b[0] - ux * hl, by = b[1] - uy * hl;
      el('line', { x1: a[0], y1: a[1], x2: bx + ux, y2: by + uy, 'stroke-width': w || 4 }, g);
      el('polygon', { points: [b[0], b[1], bx - uy * hw, by + ux * hw, bx + uy * hw, by - ux * hw].join(',') }, g);
    };
    // Name mit Vektorpfeil, ein Stück hinter der Spitze
    this.name = function (tip, name, cls) {
      var o = self.P([0, 0, 0]), b = self.P(tip), dx = b[0] - o[0], dy = b[1] - o[1], L = Math.hypot(dx, dy);
      var x = L < 7 ? b[0] + 24 : b[0] + dx / L * 18, y = L < 7 ? b[1] - 14 : b[1] + dy / L * 18;
      x = Math.max(12, Math.min(W - 12, x)); y = Math.max(16, Math.min(H - 10, y));
      var g = el('g', { 'class': 'vlabel ' + cls }, self.top);
      el('text', { x: x, y: y + 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, name);
      el('line', { x1: x - 6, y1: y - 10, x2: x + 4, y2: y - 10 }, g);
      el('polygon', { points: [x + 8, y - 10, x + 2, y - 13.5, x + 2, y - 6.5].join(',') }, g);
    };
    this.text = function (p, s, cls, dx, dy) {
      var a = self.P(p);
      return el('text', { x: a[0] + (dx || 0), y: a[1] + (dy || 0), 'class': cls, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, self.top, s);
    };
    // Zeichen für den rechten Winkel zwischen zwei Richtungen im Ursprung
    this.square = function (a, b, size) {
      var p = mul(size, unit(a)), q = mul(size, unit(b));
      self.poly([p, add(p, q), q], 'rangle', true);
    };

    function axes() {
      var g = el('g', { 'class': 'grid' }, self.layer), i, k;
      for (i = -ax; i <= ax; i++) { self.line([i, -ax, 0], [i, ax, 0], '', g); self.line([-ax, i, 0], [ax, i, 0], '', g); }
      ['x', 'y', 'z'].forEach(function (n, d) {
        function at(t) { var p = [0, 0, 0]; p[d] = t; return p; }
        self.line(at(-ax), at(0), 'k3-neg', g);
        var o = self.P(at(0)), e = self.P(at(ax + 0.6)), dx = e[0] - o[0], dy = e[1] - o[1], L = Math.hypot(dx, dy);
        if (L < 12) return; // Achse zeigt genau zu uns
        dx /= L; dy /= L;
        self.line(at(0), at(ax + 0.6), 'axis', g);
        el('polygon', { points: [e[0] + dx * 5, e[1] + dy * 5, e[0] - dx * 5 - dy * 4.5, e[1] - dy * 5 + dx * 4.5, e[0] - dx * 5 + dy * 4.5, e[1] - dy * 5 - dx * 4.5].join(','), 'class': 'k3-tip' }, g);
        el('text', { x: e[0] + dx * 17, y: e[1] + dy * 17, 'class': 'axl', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, n);
        if (L / (ax + 0.6) < 11) return;
        for (k = 2; k <= ax; k += 2) {
          var t = self.P(at(k));
          el('line', { x1: t[0] - dy * 3, y1: t[1] + dx * 3, x2: t[0] + dy * 3, y2: t[1] - dx * 3, 'class': 'axis' }, g);
          el('text', { x: t[0] - Math.abs(dy) * 11, y: t[1] + Math.abs(dx) * 12, 'class': 'tick', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g, String(k));
        }
      });
    }

    this.render = function () {
      W = Math.round(Math.max(320, Math.min(640, svg.parentNode.clientWidth || 640)));
      H = Math.round(W * 0.8);
      cx = W / 2; cy = H * mid;
      u = (H * Math.max(mid, 1 - mid) - 30) / Math.max(opt.bare ? 0 : ax + 0.6, opt.radius ? opt.radius() : 0);
      camera();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      self.layer = el('g', {}, svg);
      self.top = el('g', {}, svg);
      if (!opt.bare) axes();
      opt.draw(self);
      if (!turned) el('text', { x: W - 10, y: H - 12, 'class': 'k3-tipp', 'text-anchor': 'end' }, svg, EN ? '↻ Drag to rotate' : '↻ Ziehen zum Drehen');
    };

    function norm(d) { return ((d + 180) % 360 + 360) % 360 - 180; }
    function set(a, e) { az = norm(a); elv = Math.max(-90, Math.min(90, e)); self.render(); }
    // Blick aus Richtung dir (Vektor zum Betrachter), ohne dir zurück zur Startansicht
    this.lookFrom = function (dir) {
      var to = home;
      if (dir) {
        var d = unit(dir), flat = Math.hypot(d[0], d[1]);
        to = { az: flat < 1e-6 ? az : Math.atan2(d[1], d[0]) / RAD, el: Math.asin(Math.max(-1, Math.min(1, d[2]))) / RAD };
      }
      self.turnTo(to);
    };
    // Weich auf eine Ansicht {az, el} drehen
    this.turnTo = function (to) {
      cancelAnimationFrame(anim);
      if (still) { set(to.az, to.el); return; }
      var a0 = az, e0 = elv, da = norm(to.az - az), de = to.el - elv, t0 = null;
      anim = requestAnimationFrame(function step(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 800), s = k * k * (3 - 2 * k);
        set(a0 + da * s, e0 + de * s);
        if (k < 1) anim = requestAnimationFrame(step);
      });
    };
    function byHand(a, e) {
      cancelAnimationFrame(anim); turned = true; set(a, e);
      if (opt.onTurn) opt.onTurn();
    }

    svg.classList.add('k3');
    svg.setAttribute('tabindex', '0');
    svg.style.touchAction = 'pan-y pinch-zoom';
    svg.addEventListener('pointerdown', function (ev) {
      if (ev.button) return;
      drag = { x: ev.clientX, y: ev.clientY, az: az, el: elv, id: ev.pointerId };
      if (svg.setPointerCapture) svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      var k = 180 / Math.max(260, svg.getBoundingClientRect().width);
      byHand(drag.az - (ev.clientX - drag.x) * k, drag.el + (ev.clientY - drag.y) * k);
    });
    function stop() { drag = null; }
    svg.addEventListener('pointerup', stop);
    svg.addEventListener('pointercancel', stop);
    svg.addEventListener('keydown', function (ev) {
      var d = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[ev.key];
      if (!d) return;
      ev.preventDefault(); byHand(az + d[0], elv + d[1]);
    });
    window.addEventListener('resize', function () { if (!drag) self.render(); });
  };
})();
