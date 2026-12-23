// Gemeinsame Bausteine für geschwindigkeit.js und bewegungsaufgaben.js (DE und EN):
// Zahlen und Zeiten schreiben, Fahrzeuge zeichnen, Achsen für das Weg-Zeit-Diagramm.
// Braucht terme.js.
window.BEWEG = (function () {
  var X = window.TERM, el = X.el, sp = X.sp, EN = X.EN, M = X.M, S = '\u00a0';
  var T = { about: EN ? 'about ' : 'rund ', time: EN ? 'Time' : 'Zeit', place: EN ? 'Position' : 'Ort' };

  // ---------- Zahlen und Zeiten ----------
  function round(n, d) { var f = Math.pow(10, d == null ? 4 : d); return Math.round((n + (n < 0 ? -1 : 1) * 1e-10) * f) / f; }
  function fmt(n, d) {
    var r = round(n, d), s = String(Math.abs(r));
    return (r < 0 ? M : '') + (EN ? s : s.replace('.', ','));
  }
  function exact(n, d) { return Math.abs(round(n, d) - n) < 1e-8; }
  function is(n, d) { return (exact(n, d) ? '= ' : '≈ ') + fmt(n, d); }
  function about(n, d) { return exact(n, d) ? '' : T.about; }
  function op(s) { return sp('op', '|&nbsp;' + s); }
  // Zeit t (in h oder s) als "1 h 30 min" bzw. "3 min 20 s"
  function clockTime(t, unit) {
    var big = unit === 'h' ? 'h' : 'min', small = unit === 'h' ? 'min' : 's', n = unit === 'h' ? t * 60 : t;
    if (unit === 'h' && n < 1) return clockTime(t * 3600, 's');
    var r = Math.round(n), h = Math.floor(r / 60), m = r % 60;
    if (unit === 's' && r < 60) return about(n, 1) + fmt(n, 1) + S + 's';
    return about(n, 0) + [h ? h + S + big : '', m || !h ? m + S + small : ''].filter(Boolean).join(' ');
  }

  // ---------- Grafik-Bausteine ----------
  function text(p, x, y, cls, s, anchor) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' }, p, s); }
  function line(p, x1, y1, x2, y2, cls) { return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls }, p); }
  function vehicle(svg, kind, cls, x, y, left) {
    var g = el('g', { 'class': 'veh ' + cls, transform: 'translate(' + x.toFixed(1) + ' ' + y + ')' + (left ? ' scale(-1 1)' : '') }, svg);
    if (kind === 'bike') {
      el('path', { d: 'M-11 5 L-3 -5 H7 L11 5 M-3 -5 L1 5 H-11 M1 5 L7 -5 L6 -9 H10', 'class': 'bk' }, g);
      el('circle', { cx: -11, cy: 5, r: 7, 'class': 'bk' }, g);
      el('circle', { cx: 11, cy: 5, r: 7, 'class': 'bk' }, g);
      el('path', { d: 'M1 4 L3 -4 L-4 -7 L2 -16 L8 -9', 'class': 'rider' }, g);
      el('circle', { cx: 5, cy: -21, r: 4.5, 'class': 'body' }, g);
    } else {
      el('path', { d: 'M-23 6 V-2 Q-23 -5 -19 -6 L-14 -7 L-8 -15 H6 L14 -7 L20 -5 Q23 -4 23 -1 V6 Z', 'class': 'body' }, g);
      el('path', { d: 'M-10 -7 L-6 -12 H-2 V-7 Z M1 -7 V-12 H5 L10 -7 Z', 'class': 'win' }, g);
      el('circle', { cx: -12, cy: 6, r: 5, 'class': 'wheel' }, g);
      el('circle', { cx: 12, cy: 6, r: 5, 'class': 'wheel' }, g);
    }
    return g;
  }
  function niceStep(max, n) {
    var raw = max / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), q = raw / p;
    return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p;
  }

  // Achsen samt Gitter; frame: {x0, x1, y0, y1}, u: Einheiten {t, s}. Gibt die Umrechnung in Pixel zurück.
  function axes(svg, f, tmax, smax, u, sName) {
    function px(v) { return f.x0 + (f.x1 - f.x0) * v / tmax; }
    function py(v) { return f.y0 - (f.y0 - f.y1) * v / smax; }
    var w = f.x1 - f.x0, sx = niceStep(tmax, w < 330 ? 5 : 8), sy = niceStep(smax, 5), k;
    for (k = 0; k * sx <= tmax + 1e-9; k++) {
      line(svg, px(k * sx), f.y0, px(k * sx), f.y1, 'grd');
      text(svg, px(k * sx), f.y0 + 18, 'num', fmt(k * sx));
    }
    for (k = 0; k * sy <= smax + 1e-9; k++) {
      line(svg, f.x0, py(k * sy), f.x1, py(k * sy), 'grd');
      text(svg, f.x0 - 7, py(k * sy) + 5, 'num', fmt(k * sy), 'end');
    }
    line(svg, f.x0, f.y0, f.x1 + 6, f.y0, 'axis'); line(svg, f.x0, f.y0, f.x0, f.y1 - 6, 'axis');
    text(svg, f.x1 + 6, f.y0 + 35, 'cap', T.time + ' (' + u.t + ')', 'end');
    text(svg, 2, f.y1 - 14, 'cap', (sName || T.place) + ' (' + u.s + ')', 'start');
    return { px: px, py: py };
  }
  // Senkrechter oder waagrechter Pfeil mit Spitze am Ende
  function arrow(svg, x1, y1, x2, y2, cls) {
    var len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    var ux = (x2 - x1) / len, uy = (y2 - y1) / len, h = Math.min(9, len * 0.6);
    var bx = x2 - ux * h, by = y2 - uy * h, w = h * 0.6;
    el('path', { d: 'M' + x1 + ' ' + y1 + ' L' + bx + ' ' + by, 'class': 'dl ' + cls }, svg);
    el('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (bx - uy * w) + ' ' + (by + ux * w) + ' L' + (bx + uy * w) + ' ' + (by - ux * w) + ' Z', 'class': 'dh ' + cls }, svg);
  }

  return { round: round, fmt: fmt, exact: exact, is: is, about: about, op: op, clockTime: clockTime, text: text, line: line, vehicle: vehicle, niceStep: niceStep, axes: axes, arrow: arrow };
})();
