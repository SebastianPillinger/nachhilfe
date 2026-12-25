// Rechenkern für das Apfelmännchen (z² + c), läuft im Hintergrund in Web Workern.
//
// Normale Kommazahlen haben nur rund 16 Stellen, ab etwa 10^13-facher Vergrößerung würde das Bild zu Klötzchen.
// Darum wird hier so gerechnet:
// 1. Für EINEN Punkt (Referenz) wird die Folge z² + c mit beliebig vielen Stellen gerechnet (BigInt, Festkomma).
// 2. Für alle anderen Pixel wird nur der winzige Abstand d zu dieser Folge gerechnet: d → (2Z + d)·d + dc.
//    Dafür reichen normale Kommazahlen, weil sie sehr kleine Werte (bis etwa 10^-300) kennen.
// 3. Wird |Z + d| kleiner als |d|, springt der Pixel an den Anfang der Referenzfolge zurück (Rebasing), sonst gäbe es Bildfehler.
// 4. Solange d winzig ist, ist d² vernachlässigbar. Dann lassen sich viele Schritte zu einem zusammenfassen: d → A·d + B·dc (Tabelle "bla").
(function (root) {
  'use strict';

  var R2 = 65536;        // ab |z|² > R2 gilt der Punkt als "haut ab"
  var LN_R = Math.log(R2) / 2;
  var EPS = 1e-12;       // so klein muss d gegen Z sein, damit d² wegfallen darf

  // ---------- Festkommazahlen ----------
  function toNum(v, bits) {            // BigInt mit "bits" Nachkommastellen (binär) → normale Zahl
    if (bits > 1000) { v >>= BigInt(bits - 1000); bits = 1000; }
    return Number(v) * Math.pow(2, -bits);
  }
  function fromNum(x, bits) {          // normale Zahl → BigInt, auch für winzige Werte
    if (!x) return 0n;
    var e = Math.floor(Math.log2(Math.abs(x))), sh = Math.min(1000, 52 - e);
    var m = BigInt(Math.round(x * Math.pow(2, sh)));
    return bits >= sh ? m << BigInt(bits - sh) : m >> BigInt(sh - bits);
  }

  // ---------- Referenzfolge ----------
  function makeOrbit(cx, cy, bits) { return { cx: cx, cy: cy, bits: bits, x: 0n, y: 0n, re: [0], im: [0], out: false }; }
  function extendOrbit(o, len) {
    var B = BigInt(o.bits), B1 = BigInt(o.bits - 1), x = o.x, y = o.y, cx = o.cx, cy = o.cy, t, a, b;
    while (o.re.length < len && !o.out) {
      t = ((x * x - y * y) >> B) + cx;
      y = ((x * y) >> B1) + cy;
      x = t;
      a = toNum(x, o.bits); b = toNum(y, o.bits);
      o.re.push(a); o.im.push(b);
      if (a * a + b * b > R2) o.out = true;
    }
    o.x = x; o.y = y;
  }

  // ---------- Zusammengefasste Schritte ----------
  function buildBla(re, im, dc) {
    var n = re.length - 2, levels = [], i, l;
    if (n < 8) return levels;
    var ax = new Float64Array(n), ay = new Float64Array(n), bx = new Float64Array(n), by = new Float64Array(n), r = new Float64Array(n);
    for (i = 0; i < n; i++) {
      ax[i] = 2 * re[i + 1]; ay[i] = 2 * im[i + 1]; bx[i] = 1;
      r[i] = EPS * Math.hypot(ax[i], ay[i]);
    }
    for (l = 1; (n >> l) > 0; l++) {
      var m = n >> l, cx = new Float64Array(m), cy = new Float64Array(m), ex = new Float64Array(m), ey = new Float64Array(m), s = new Float64Array(m), any = false;
      for (i = 0; i < m; i++) {
        var p = 2 * i, q = p + 1;
        var a = Math.max(Math.abs(ax[p]), Math.abs(ay[p])) * 1.4143, b = Math.max(Math.abs(bx[p]), Math.abs(by[p])) * 1.4143;
        cx[i] = ax[q] * ax[p] - ay[q] * ay[p]; cy[i] = ax[q] * ay[p] + ay[q] * ax[p];
        ex[i] = ax[q] * bx[p] - ay[q] * by[p] + bx[q]; ey[i] = ax[q] * by[p] + ay[q] * bx[p] + by[q];
        var rad = Math.min(r[p], (r[q] - b * dc) / a);
        if (!(rad > 0) || !isFinite(cx[i] + cy[i] + ex[i] + ey[i])) rad = 0; else any = true;
        s[i] = rad;
      }
      ax = cx; ay = cy; bx = ex; by = ey; r = s;
      if (l >= 3) { if (!any) break; levels.push({ ax: ax, ay: ay, bx: bx, by: by, r: r, n: m }); }
    }
    return levels;
  }

  // ---------- Farben ----------
  var PALETTES = {
    ozean: [[4, 14, 52], [18, 78, 160], [88, 184, 226], [246, 252, 246], [255, 196, 74], [196, 82, 18], [58, 14, 44]],
    feuer: [[18, 2, 10], [112, 10, 22], [214, 54, 12], [255, 164, 32], [255, 246, 190], [226, 108, 50], [84, 14, 50]],
    wald: [[2, 24, 30], [8, 88, 84], [76, 186, 124], [236, 250, 180], [250, 204, 92], [130, 104, 34], [18, 48, 40]],
    neon: [[14, 4, 54], [102, 16, 176], [240, 40, 158], [255, 186, 214], [128, 238, 250], [18, 130, 226], [20, 24, 112]]
  };
  var LUTN = 2048, luts = {};
  function lut(name) {
    if (luts[name]) return luts[name];
    var c = PALETTES[name] || PALETTES.ozean, n = c.length, out = new Float32Array(LUTN * 3);
    for (var i = 0; i < LUTN; i++) {
      var p = i / LUTN * n, k = Math.floor(p), f = p - k;
      f = f * f * (3 - 2 * f);
      for (var j = 0; j < 3; j++) out[3 * i + j] = c[k][j] * (1 - f) + c[(k + 1) % n][j] * f;
    }
    return (luts[name] = out);
  }

  // ---------- Pixelzeilen y0 bis y1 rechnen ----------
  // m: w, h, y0, y1, px (Pixelbreite), cx, cy (Bildmitte), ox, oy (Bildmitte minus Referenz), max, pal; ref: re, im, bla
  function renderRows(m, ref) {
    var w = m.w, h = m.h, px = m.px, M = m.max, Zx = ref && ref.re, Zy = ref && ref.im, L = m.plain ? 0 : Zx.length - 1, bla = m.plain ? []  : ref.bla, nb = bla.length;
    var buf = new Uint8ClampedArray(w * (m.y1 - m.y0) * 4), hist = new Uint32Array(128), C = lut(m.pal);
    var plain = m.plain, tol = 1e-10 * px * px, o = 0, dlim = 0;   // plain: normale Kommazahlen reichen noch
    if (nb) for (var q = 0; q < bla[0].n; q++) if (bla[0].r[q] > dlim) dlim = bla[0].r[q];
    var iters = m.raw ? new Float64Array(w * (m.y1 - m.y0)) : null;
    for (var y = m.y0; y < m.y1; y++) {
      var cy = m.oy - (y + 0.5 - h / 2) * px;
      for (var x = 0; x < w; x++, o += 4) {
        var cx = m.ox + (x + 0.5 - w / 2) * px;
        var dx = 0, dy = 0, ex = 0, ey = 0, n = 0, it = 0, zx = 0, zy = 0, r2 = 0, esc = false, t = 0, ax = 0, ay = 0;
        var sx = 0, sy = 0, next = 16;
        if (plain) {
          var ca = m.cx + (x + 0.5 - w / 2) * px, cb = m.cy - (y + 0.5 - h / 2) * px, u = ca - 0.25, v = u * u + cb * cb;
          if (v * (v + u) < 0.25 * cb * cb || (ca + 1) * (ca + 1) + cb * cb < 0.0625) it = M;   // Hauptkörper und Kopf
          while (it < M) {
            t = 2 * (zx * ex - zy * ey) + px; ey = 2 * (zx * ey + zy * ex); ex = t;
            t = zx * zx - zy * zy + ca; zy = 2 * zx * zy + cb; zx = t;
            it++;
            r2 = zx * zx + zy * zy;
            if (r2 > R2) { esc = true; break; }
            ax = zx - sx; ay = zy - sy;
            if (ax * ax + ay * ay < tol) break;                                  // Folge wiederholt sich: Punkt liegt sicher innen
            if (it >= next) { sx = zx; sy = zy; next *= 2; }
          }
        } else while (it < M) {
          var small = nb > 0 && Math.max(Math.abs(dx), Math.abs(dy)) < dlim;
          if (small && n && ((n - 1) & 7) === 0) {
            var j = (n - 1) >> 3, best = null, bj = 0, step = 8, bs = 0, d = Math.max(Math.abs(dx), Math.abs(dy)) * 1.4143;
            for (var l = 0; l < nb; l++) {
              var lv = bla[l];
              if (j >= lv.n || !(d < lv.r[j])) break;
              best = lv; bj = j; bs = step;
              if (j & 1) break;
              j >>= 1; step *= 2;
            }
            if (best) {
              var Ax = best.ax[bj], Ay = best.ay[bj], Bx = best.bx[bj], By = best.by[bj];
              t = Ax * dx - Ay * dy + Bx * cx - By * cy; dy = Ax * dy + Ay * dx + Bx * cy + By * cx; dx = t;
              t = Ax * ex - Ay * ey + Bx * px; ey = Ax * ey + Ay * ex + By * px; ex = t;
              n += bs; it += bs;
              zx = Zx[n] + dx; zy = Zy[n] + dy; r2 = zx * zx + zy * zy;
              if (n >= L || r2 <= dx * dx + dy * dy || (r2 < 1e-280 && Math.abs(zx) + Math.abs(zy) < Math.abs(dx) + Math.abs(dy))) { dx = zx; dy = zy; n = 0; }
              continue;
            }
          }
          // Einzelschritte bis zur nächsten Stelle, an der die Tabelle greifen könnte
          var stop = small ? n + 8 - ((n + 7) & 7) : L;
          if (stop > L) stop = L;
          if (stop - n > M - it) stop = n + M - it;
          var n0 = n, jump = false;
          zx = Zx[n] + dx; zy = Zy[n] + dy;
          while (n < stop) {
            t = 2 * (zx * ex - zy * ey) + px; ey = 2 * (zx * ey + zy * ex); ex = t;   // Ableitung nach c, in Pixeln
            ax = zx + Zx[n]; ay = zy + Zy[n];
            t = ax * dx - ay * dy + cx; dy = ax * dy + ay * dx + cy; dx = t;
            n++;
            zx = Zx[n] + dx; zy = Zy[n] + dy; r2 = zx * zx + zy * zy;
            if (r2 > R2) { esc = true; break; }
            if (r2 <= dx * dx + dy * dy || (r2 < 1e-280 && Math.abs(zx) + Math.abs(zy) < Math.abs(dx) + Math.abs(dy))) { jump = true; break; }
          }
          it += n - n0;
          if (esc) break;
          if (jump || n >= L) { dx = zx; dy = zy; n = 0; }
        }
        buf[o + 3] = 255;
        if (!esc) { hist[127]++; if (iters) iters[o / 4] = -1; continue; }
        var lz = Math.log(r2) / 2, mu = it + 1 - Math.log2(lz / LN_R);
        if (iters) iters[o / 4] = mu;
        hist[Math.min(126, Math.floor(Math.log2(it + 1) * 6))]++;
        // Farbe aus der Schrittzahl, Relief und dünne Linien aus der Ableitung
        var e2 = ex * ex + ey * ey, ph = Math.sqrt(mu + 3) * 0.27 + 0.02 * Math.log2(mu + 3) - 0.6, ci, f = 1, lit = 1;
        ph -= Math.floor(ph);
        ci = Math.min(LUTN - 1, Math.floor(ph * LUTN)) * 3;
        if (e2 > 0 && e2 < 1e300) {
          var e = Math.sqrt(e2), dist = 2 * Math.sqrt(r2) * lz / e;
          var ux = (zx * ex + zy * ey) / e, uy = (zy * ex - zx * ey) / e, un = Math.sqrt(r2);
          lit = 0.80 + 0.34 * (ux * -0.6 + uy * 0.8) / un;
          f = Math.min(1, dist / 1.6); f = 0.24 + 0.76 * Math.sqrt(f);
        } else f = 0.24;
        f *= lit * 1.1;
        buf[o] = C[ci] * f; buf[o + 1] = C[ci + 1] * f; buf[o + 2] = C[ci + 2] * f;
      }
    }
    return { buf: buf, hist: hist, iters: iters };
  }

  // ---------- Kleine Apfelmännchen finden (für "Überrasch mich") ----------
  // Kleinste Periode, deren Mittelpunkt im Kreis mit Radius rad um c liegt
  function findPeriod(cx, cy, bits, rad, max) {
    var o = makeOrbit(cx, cy, bits), ex = 0, ey = 0, t;
    for (var n = 1; n <= max; n++) {
      var zx = o.re[n - 1], zy = o.im[n - 1];
      t = 2 * (zx * ex - zy * ey) + 1; ey = 2 * (zx * ey + zy * ex); ex = t;
      extendOrbit(o, n + 1);
      if (o.out) return 0;
      var z = Math.hypot(o.re[n], o.im[n]);
      if (z < Math.hypot(ex, ey) * rad) return n;
      if (n > 256) { o.re[n - 2] = o.im[n - 2] = 0; }
    }
    return 0;
  }
  // Newton-Verfahren auf z_p(c) = 0
  function nucleus(cx, cy, bits, p, rad) {
    var x0 = cx, y0 = cy;
    for (var k = 0; k < 40; k++) {
      var o = makeOrbit(cx, cy, bits), ex = 0, ey = 0, t;
      extendOrbit(o, p + 1);
      if (o.out && o.re.length < p + 1) return null;
      for (var n = 0; n < p; n++) { t = 2 * (o.re[n] * ex - o.im[n] * ey) + 1; ey = 2 * (o.re[n] * ey + o.im[n] * ex); ex = t; }
      var a = toNum(o.x, bits), b = toNum(o.y, bits), e = Math.hypot(ex, ey), ux = ex / e, uy = ey / e;
      if (!isFinite(e)) return null;
      var sx = (a * ux + b * uy) / e, sy = (b * ux - a * uy) / e;
      cx -= fromNum(sx, bits); cy -= fromNum(sy, bits);
      if (Math.hypot(toNum(cx - x0, bits), toNum(cy - y0, bits)) > rad * 4) return null;
      if (Math.hypot(sx, sy) < Math.pow(2, 12 - bits)) return { x: cx, y: cy, o: o };
    }
    return null;
  }
  // Größe im Vergleich zum ganzen Apfelmännchen, als log2
  function sizeLog(o, p) {
    var lx = 1, ly = 0, bx = 1, by = 0, t, q;
    for (var n = 1; n < p; n++) {
      t = 2 * (o.re[n] * lx - o.im[n] * ly); ly = 2 * (o.re[n] * ly + o.im[n] * lx); lx = t;
      q = Math.max(Math.abs(lx), Math.abs(ly)); var ux = lx / q, uy = ly / q, u2 = (ux * ux + uy * uy) * q;
      bx += ux / u2; by -= uy / u2;
    }
    return -(Math.log2(Math.hypot(bx, by)) + 2 * Math.log2(Math.hypot(lx, ly)));
  }
  // Von Apfelmännchen zu Apfelmännchen: immer knapp daneben zielen, dann wird das Muster reicher und der Weg tiefer
  function findTarget(x, y, rad, depth, rnd, maxPeriod) {
    var bits = 140, cx = fromNum(x, bits), cy = fromNum(y, bits), best = null, size = 0;
    for (var tries = 0; tries < 60; tries++) {
      var tx, ty, r;
      if (!best) { tx = cx + fromNum((rnd() - 0.5) * rad, bits); ty = cy + fromNum((rnd() - 0.5) * rad, bits); r = rad * 0.2; }
      else {
        var nb = Math.ceil(-size * 2.2) + 120, up = BigInt(nb - best.bits), a = 2 * Math.PI * rnd(), off = Math.pow(2, size * (0.62 + 0.2 * rnd()));
        bits = nb; tx = (best.x << up) + fromNum(off * Math.cos(a), nb); ty = (best.y << up) + fromNum(off * Math.sin(a), nb); r = off * 0.12;
      }
      var p = findPeriod(tx, ty, bits, r, maxPeriod);
      if (!p || (best && p <= best.p)) continue;
      var c = nucleus(tx, ty, bits, p, r);
      if (!c) continue;
      var s = sizeLog(c.o, p);
      if (!isFinite(s) || s > size - 4 || -s > depth * 1.6) continue;
      best = { x: c.x, y: c.y, bits: bits, p: p, size: s }; size = s;
      if (-s >= depth) return best;
    }
    return best && -best.size > depth * 0.5 ? best : null;
  }

  root.APFEL = { toNum: toNum, fromNum: fromNum, makeOrbit: makeOrbit, extendOrbit: extendOrbit, buildBla: buildBla, renderRows: renderRows, findPeriod: findPeriod, nucleus: nucleus, sizeLog: sizeLog, findTarget: findTarget };

  // ---------- Nachrichten ----------
  if (typeof importScripts !== 'function') return;
  var orbit = null, orbitId = 0, ref = null;
  root.onmessage = function (ev) {
    var m = ev.data;
    if (m.type === 'orbit') {
      if (!orbit || orbitId !== m.id) { orbit = makeOrbit(m.x, m.y, m.bits); orbitId = m.id; }
      extendOrbit(orbit, m.len);
      var re = Float64Array.from(orbit.re), im = Float64Array.from(orbit.im);
      root.postMessage({ type: 'orbit', id: m.id, len: m.len, out: orbit.out, re: re, im: im }, [re.buffer, im.buffer]);
    } else if (m.type === 'find') {
      root.postMessage({ type: 'found', id: m.id, target: findTarget(m.x, m.y, m.rad, m.depth, Math.random, m.maxPeriod) });
    } else if (m.type === 'ref') {
      ref = { re: m.re, im: m.im, bla: [], dc: -1 };
    } else if (m.type === 'rows') {
      if (!m.plain && ref.dc !== m.dc) { ref.bla = m.dc < 1e-3 ? buildBla(ref.re, ref.im, m.dc) : []; ref.dc = m.dc; }
      var out = renderRows(m, ref);
      root.postMessage({ type: 'rows', job: m.job, y0: m.y0, y1: m.y1, buf: out.buf, hist: out.hist }, [out.buf.buffer, out.hist.buffer]);
    }
  };
})(typeof self !== 'undefined' ? self : globalThis);
