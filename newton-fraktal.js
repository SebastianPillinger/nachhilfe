// Ins Newton-Fraktal zoomen, DE und EN. Gerechnet wird in newton-kern.js (viele Stellen, Startwerte) und auf der
// Grafikkarte (Newton-Schritte und Farben für jeden Pixel, siehe FRAG). Vergrößerung = 2^k.
// In Bewegung wird jedes Bild neu gerechnet, im Stillstand werden mehrere leicht versetzte Bilder gemittelt (glatte Kanten).
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en', N = window.NEWTON;
  var T = EN ? {
    pause: 'Pause', go: 'Keep flying', start: 'Take off',
    mouse: 'Click or hold to zoom in, drag to move', touch: 'Hold your finger where you want to zoom in',
    limit: 'This is as deep as this page goes: {z}.', times: 'Magnified {z}', x: '{n} times', dec: ',',
    digits: 'To say exactly where you are, you already need {n} decimal places.', digits0: 'The white dots are the solutions. Drag one and the whole picture changes.',
    path: 'Tap anywhere: the line shows how the method jumps to a solution.', pathM: 'Move the mouse: the line shows how the method jumps to a solution.',
    done1: 'From here it takes 1 step to reach a solution.', done: 'From here it takes {n} steps to reach a solution.', never: 'From here the method never arrives. It jumps around forever.',
    alt: 'Section of the Newton fractal, magnified {z}', full: 'Full screen', close: 'Leave full screen',
    error: 'Your browser cannot show this picture (it needs WebGL 2).', eq: 'Equation: {e}', own: 'your own, with {n} solutions'
  } : {
    pause: 'Pause', go: 'Weiterfliegen', start: 'Losfliegen',
    mouse: 'Klicken oder gedrückt halten zum Hineinzoomen, ziehen zum Verschieben', touch: 'Halte den Finger dort, wo du hineinzoomen willst',
    limit: 'Tiefer geht es auf dieser Seite nicht: {z}.', times: '{z} vergrößert', x: '{n}-fach', dec: '.',
    digits: 'Um genau zu sagen, wo du gerade bist, brauchst du schon {n} Nachkommastellen.', digits0: 'Die weißen Punkte sind die Lösungen. Zieh an einem, dann verändert sich das ganze Bild.',
    path: 'Tipp irgendwohin: Die Linie zeigt, wie das Verfahren zu einer Lösung springt.', pathM: 'Fahr mit der Maus übers Bild: Die Linie zeigt, wie das Verfahren zu einer Lösung springt.',
    done1: 'Von hier ist es 1 Schritt bis zu einer Lösung.', done: 'Von hier sind es {n} Schritte bis zu einer Lösung.', never: 'Von hier kommt das Verfahren nie an. Es springt für immer herum.',
    alt: 'Ausschnitt aus dem Newton-Fraktal, {z} vergrößert', full: 'Vollbild', close: 'Vollbild schließen',
    error: 'Dein Browser kann dieses Bild leider nicht zeigen (er braucht WebGL 2).', eq: 'Gleichung: {e}', own: 'deine eigene, mit {n} Lösungen'
  };

  // Koeffizienten von z^0 aufwärts
  var SHAPES = {
    drei: { c: [-1, 0, 0, 1], e: 'z³ = 1' }, vier: { c: [-1, 0, 0, 0, 1], e: 'z⁴ = 1' }, fuenf: { c: [-1, 0, 0, 0, 0, 1], e: 'z⁵ = 1' },
    loch: { c: [2, -2, 0, 1], e: 'z³ − 2z + 2 = 0' }
  };
  // Je Lösung drei Farben: dunkel, kräftig, hell
  var PALS = {
    bunt: [['#3d0713', '#e5304c', '#ffd0a6'], ['#04203f', '#1f86e8', '#c4f3ff'], ['#3f2500', '#f7a81b', '#fff6c2'], ['#032e22', '#16b378', '#d6ffd0'], ['#240a47', '#8d4be8', '#f3d3ff']],
    ozean: [['#020f2e', '#0f57b8', '#bfe9ff'], ['#022a2e', '#12a5a0', '#dcfff2'], ['#10133f', '#5a6cf0', '#e4e2ff'], ['#06283f', '#3bb2e8', '#f3fdff'], ['#1d3a2e', '#8fd3a0', '#fbffe2']],
    feuer: [['#2a0206', '#c81e1e', '#ffc48a'], ['#331400', '#f27a12', '#fff0a8'], ['#22021f', '#a0186a', '#ffb8c0'], ['#3a2600', '#f2b712', '#fffbe0'], ['#1c0a08', '#8a3a24', '#ffd9b0']],
    neon: [['#1c0040', '#d01cf0', '#ffc9f8'], ['#00203c', '#00b4f5', '#d2fff9'], ['#2c0028', '#ff2f8b', '#ffe0b8'], ['#04301a', '#1be07a', '#f2ffb0'], ['#2b2400', '#e8d020', '#ffffff']]
  };

  var KMAX = 831;                          // Grenze: 2^831, also rund 10^250
  var SPAN_W = 3.9, SPAN_H = 2.9, SPEEDS = [0.35, 0.7, 1.4, 3, 6];   // Verdopplungen pro Sekunde
  var PASSES = 12, MAX_PX = 5e6;

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('nf-stage'), canvas = $('nf-canvas'), over = $('nf-over'), pen = over.getContext('2d');
  var hint = $('nf-hint'), zoomOut = $('nf-zoom'), info = $('nf-info'), eqOut = $('nf-eq');
  var bFly = $('nf-fly'), bFull = $('nf-full'), bPath = $('nf-path'), speed = $('nf-speed');
  var shapeChips = document.querySelectorAll('[data-shape]'), goals = document.querySelectorAll('[data-goal]'), palChips = document.querySelectorAll('[data-pal]');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  // ---------- Grafikkarte ----------
  var VERT = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    '#version 300 es', 'precision highp float; precision highp int;',
    'uniform vec2 S[9], G[6], K, C[7], R[6], res, ext, jit, centre;',
    'uniform vec3 pal[18];',
    'uniform float bend[6], thr, dot1, base, alpha;',
    'uniform int n; uniform bool pole;',
    'out vec4 o;',
    'vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}',
    'vec2 div(vec2 a,vec2 b){float s=max(max(abs(b.x),abs(b.y)),1e-30);b/=s;return vec2(a.x*b.x+a.y*b.y,a.y*b.x-a.x*b.y)/(dot(b,b)*s);}',
    'void main(){',
    '  vec2 u=((gl_FragCoord.xy+jit)/res*2.-1.)*ext, z=S[8], d=vec2(0.);',        // d: Ableitung nach u
    '  for(int i=7;i>=0;i--){d=mul(d,u)+z;z=mul(z,u)+S[i];}',
    '  if(pole){vec2 g=G[n-1],h=vec2(0.);for(int i=n-2;i>=0;i--){h=mul(h,z)+g;g=mul(g,z)+G[i];}',
    '    vec2 w=div(K,g);d=-mul(mul(w,div(h,g)),d);z=w;}',
    '  d*=dot1;',                                                                  // jetzt je Bildschirmpunkt
    '  float it=0.,far=float(n-1)/float(n);bool ok=false;vec2 st=vec2(0.);',
    '  for(int i=0;i<170;i++){',
    '    if(dot(z,z)>1e7){z=centre+(z-centre)*far;d*=far;it+=1.;continue;}',      // weit draußen
    '    vec2 p=C[n],q=vec2(0.),r=vec2(0.);',
    '    for(int k=n-1;k>=0;k--){r=mul(r,z)+q;q=mul(q,z)+p;p=mul(p,z)+C[k];}',    // p, p\', p\'\'/2
    '    st=div(p,q);',
    '    if(dot(st,st)<thr*thr){ok=true;break;}',
    '    d=mul(d,2.*div(mul(st,r),q));z-=st;it+=1.;',
    '  }',
    '  vec3 c=vec3(.012,.016,.03);',
    '  if(ok){',
    '    int b=0;float m=1e9;for(int k=0;k<n;k++){float e=length(z-st-R[k]);if(e<m){m=e;b=k;}}',
    '    float a=length(st),l=-log(max(a*bend[b],1e-12)),l0=-log(thr*bend[b]);',
    '    float mu=it-log2(max(l/l0,.01))+1.;',                                     // Schrittzahl ohne Sprünge
    '    float e=max(length(d),1e-30),dist=a*l/e;',                                // Abstand zum Rand in Bildschirmpunkten
    '    float t=.5-.5*cos(6.2831853*(mu+base)/6.);',
    '    c=t<.5?mix(pal[3*b],pal[3*b+1],smoothstep(0.,.5,t)):mix(pal[3*b+1],pal[3*b+2],smoothstep(.5,1.,t)*.8);',
    '    vec2 nrm=div(st,d);nrm=nrm/max(length(nrm),1e-30);',                      // Relief: Licht von links oben
    '    float lit=.86+.3*dot(nrm,vec2(-.6,.8))*exp(-a*l/e/140.);',
    '    float f=clamp(dist/1.7,0.,1.);',
    '    c*=lit*(.2+.8*sqrt(f));',
    '    c+=vec3(1.,.93,.8)*.16*exp(-dist/9.)*f;',
    '  }',
    '  o=vec4(clamp(c,0.,1.),alpha);',
    '}'].join('\n');
  var SHOW = '#version 300 es\nprecision highp float;uniform sampler2D t;uniform vec2 res;out vec4 o;void main(){o=vec4(texture(t,gl_FragCoord.xy/res).rgb,1.);}';

  var gl, prog, show, tex, fbo, deep, texW = 0, texH = 0;
  function program(vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) || 'WebGL');
    var u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < c; i++) { var a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return { p: p, u: u };
  }
  function setupGl() {
    prog = program(VERT, FRAG); show = program(VERT, SHOW);
    deep = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.bindVertexArray(gl.createVertexArray());
    tex = gl.createTexture(); fbo = gl.createFramebuffer(); texW = 0;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  }
  try {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl || typeof BigInt !== 'function') throw new Error('WebGL');
    setupGl();
  } catch (e) { hint.textContent = T.error; hint.hidden = false; return; }

  // ---------- Zustand ----------
  var W = 0, H = 0, unit = 1;               // unit: Breite eines CSS-Pixels bei Vergrößerung 1
  var view = home(), poly = null, shape = 'drei', pal = 'bunt', orbit = null, cycle = null;
  var goal = 'dreh', target = null, flight = null, hold = null, anim = 0, animAt = null, grab = -1, trail = null, pathOn = false;
  var movedAt = -1e9, passes = 0, quality = 1, slow = 0, raf = 0, last = 0, visible = true, touched = false, hintTimer = 0;

  function home() { return { x: BigInt(0), y: BigInt(0), bits: 192, k: 0 }; }
  function px(k) { return unit * Math.pow(2, -k); }
  function bitsFor(k) { return Math.ceil((k + 170) / 64) * 64; }
  function diff(a, b) { var n = Math.max(a.bits, b.bits); return [N.toNum(N.shift(a.x, a.bits, n) - N.shift(b.x, b.bits, n), n), N.toNum(N.shift(a.y, a.bits, n) - N.shift(b.y, b.bits, n), n)]; }
  function moved(p, dx, dy, bits) { return { x: N.shift(p.x, p.bits, bits) + N.fromNum(dx, bits), y: N.shift(p.y, p.bits, bits) + N.fromNum(dy, bits), bits: bits }; }

  function setShape(name) {
    shape = name; poly = N.makePoly(SHAPES[name].c.map(function (a) { return [a, 0]; }));
    shapeChanged();
  }
  function shapeChanged() {
    // Farben bleiben bei ihrer Lösung: nach dem Winkel sortiert, die Lösung ganz rechts zuerst
    if (shape !== 'eigen') {
      var ang = function (r) { return (Math.atan2(r[1], r[0]) + 2 * Math.PI + 1e-6) % (2 * Math.PI); };
      var o = poly.roots.map(function (r, i) { return i; }).sort(function (a, b) { return ang(poly.roots[a]) - ang(poly.roots[b]); });
      poly.bend = o.map(function (i) { return poly.bend[i]; }); poly.roots = o.map(function (i) { return poly.roots[i]; });
    }
    orbit = null; cycle = null; target = null; trail = null;
    shapeChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-shape') === shape)); });
    eqOut.textContent = T.eq.replace('{e}', shape === 'eigen' ? T.own.replace('{n}', poly.n) : SHAPES[shape].e);
  }

  // ---------- Bild rechnen ----------
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function flat(a, len) { var o = new Float32Array(len); a.forEach(function (p, i) { o[2 * i] = p[0]; o[2 * i + 1] = p[1]; }); return o; }
  // Referenzpunkt: beim Flug das Ziel, sonst der alte, solange er nahe genug ist
  function reference() {
    var rad = Math.hypot(W, H) / 2 * px(view.k), d;
    if (flight) {
      if (!orbit || orbit.key !== target) { orbit = N.makeOrbit(poly, target.x, target.y, target.bits); orbit.key = target; }
    } else {
      if (orbit) { d = diff(view, { x: orbit.x0, y: orbit.y0, bits: orbit.bits0 }); if (Math.hypot(d[0], d[1]) > 1.3 * rad || orbit.bits0 < view.k + 100) orbit = null; }
      if (!orbit) {
        // Beim Zoomen bleibt der Punkt unter dem Finger liegen, dann reicht eine Folge für den ganzen Weg
        var at = hold || (anim ? animAt : null), b = bitsFor(view.k + 40), c = at ? moved(view, (at.x - W / 2) * px(view.k), (H / 2 - at.y) * px(view.k), b) : { x: N.shift(view.x, view.bits, b), y: N.shift(view.y, view.bits, b) };
        orbit = N.makeOrbit(poly, c.x, c.y, b);
      }
    }
    d = diff(view, { x: orbit.x0, y: orbit.y0, bits: orbit.bits0 });
    return N.local(orbit, d, rad);
  }
  function render(scale, pass) {
    var w = Math.max(16, Math.round(canvas.width * scale)), h = Math.max(16, Math.round(canvas.height * scale)), u = prog.u, n = poly.n;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (w !== texW || h !== texH) {
      gl.texImage2D(gl.TEXTURE_2D, 0, deep ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, deep ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      texW = w; texH = h;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (deep && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) { deep = false; texW = 0; render(scale, pass); return; }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.useProgram(prog.p);
    if (!pass) {                                  // Werte bleiben für die weiteren Durchgänge stehen
      var l = reference(), dia = Math.hypot(W, H), C = poly.c, bend = Math.max.apply(null, poly.bend);
      gl.uniform2fv(u.S, flat(l.s, 18)); gl.uniform1i(u.pole, l.pole ? 1 : 0);
      if (l.pole) { gl.uniform2fv(u.G, flat(l.g, 12)); gl.uniform2f(u.K, l.k[0], l.k[1]); }
      gl.uniform2fv(u.C, flat(C, 14)); gl.uniform1i(u.n, n); gl.uniform2fv(u.R, flat(poly.roots, 12));
      gl.uniform1fv(u.bend, new Float32Array(poly.bend.concat([1, 1, 1, 1, 1, 1]).slice(0, 6)));
      gl.uniform1f(u.thr, Math.min(0.02, 0.02 / bend)); gl.uniform2f(u.centre, poly.centre[0], poly.centre[1]);
      gl.uniform1f(u.dot1, 2 / dia); gl.uniform1f(u.base, l.it % 6);
      gl.uniform2f(u.ext, W / dia, H / dia);
      var cols = []; for (var i = 0; i < 6; i++) PALS[pal][i % 5].forEach(function (c) { cols = cols.concat(hex(c)); });
      gl.uniform3fv(u.pal, new Float32Array(cols));
    }
    gl.uniform2f(u.res, w, h);
    gl.uniform2f(u.jit, pass ? (pass * 0.7548777) % 1 - 0.5 : 0, pass ? (pass * 0.5698403) % 1 - 0.5 : 0);
    gl.uniform1f(u.alpha, 1 / (pass + 1));
    if (pass) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show.p); gl.uniform2f(show.u.res, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- Lösungspunkte und Weg ----------
  function toScreen(z) { var d = [N.toNum(view.x, view.bits), N.toNum(view.y, view.bits)], p = px(view.k); return { x: W / 2 + (z[0] - d[0]) / p, y: H / 2 - (z[1] - d[1]) / p }; }
  function toPlane(p) { var s = px(view.k); return [N.toNum(view.x, view.bits) + (p.x - W / 2) * s, N.toNum(view.y, view.bits) + (H / 2 - p.y) * s]; }
  function dots() { return view.k < 3; }
  function overlay() {
    var r = over.width / W, q = coarse ? 10 : 8;
    pen.setTransform(r, 0, 0, r, 0, 0); pen.clearRect(0, 0, W, H);
    if (!dots()) return;
    if (pathOn && trail) {
      var pts = trail.path.map(toScreen), i;
      pen.lineJoin = pen.lineCap = 'round'; pen.beginPath();
      pts.forEach(function (p) { pen.lineTo(p.x, p.y); });
      pen.strokeStyle = 'rgba(5, 11, 20, .85)'; pen.lineWidth = 6; pen.stroke(); pen.strokeStyle = '#fff'; pen.lineWidth = 2.5; pen.stroke();
      for (i = 0; i < pts.length - 1; i++) { pen.beginPath(); pen.arc(pts[i].x, pts[i].y, i ? 4 : 7, 0, 7); pen.fillStyle = i ? '#fff' : '#ffc46b'; pen.fill(); pen.lineWidth = 2; pen.strokeStyle = '#050b14'; pen.stroke(); }
    }
    pen.globalAlpha = Math.min(1, 3 - view.k);
    poly.roots.forEach(function (z, i) {
      var p = toScreen(z); pen.beginPath(); pen.arc(p.x, p.y, q + (grab === i ? 4 : 0), 0, 7);
      pen.fillStyle = '#fff'; pen.fill(); pen.lineWidth = 4; pen.strokeStyle = PALS[pal][i % 5][1]; pen.stroke();
      pen.beginPath(); pen.arc(p.x, p.y, q + 2.5 + (grab === i ? 4 : 0), 0, 7); pen.lineWidth = 1.5; pen.strokeStyle = '#050b14'; pen.stroke();
    });
    pen.globalAlpha = 1;
  }
  function rootAt(p) {
    var b = -1, m = coarse ? 28 : 18;
    if (dots() && !flight) poly.roots.forEach(function (z, i) { var s = toScreen(z), d = Math.hypot(s.x - p.x, s.y - p.y); if (d < m) { m = d; b = i; } });
    return b;
  }
  function moveRoot(i, p) {
    var z = toPlane(p), r = poly.roots.map(function (a) { return a.slice(); });
    z = [Math.max(-2.2, Math.min(2.2, z[0])), Math.max(-1.6, Math.min(1.6, z[1]))];
    if (r.some(function (o, j) { return j !== i && Math.hypot(o[0] - z[0], o[1] - z[1]) < 0.08; })) return;   // zwei Lösungen dürfen nicht zusammenfallen
    r[i] = z; poly = N.fromRoots(r); shape = 'eigen'; shapeChanged(); touch();
  }
  function showPath(p) {
    var f = N.run(poly, toPlane(p), 300), n = f.path.length - 1;
    // Ankunft zählt, sobald man den Abstand nicht mehr sieht
    if (f.root >= 0) while (n > 0 && Math.hypot(f.path[n - 1][0] - poly.roots[f.root][0], f.path[n - 1][1] - poly.roots[f.root][1]) < 0.01) n--;
    trail = { path: f.root < 0 ? f.path.slice(0, 40) : f.path.slice(0, n + 1), text: f.root < 0 ? T.never : n === 1 ? T.done1 : T.done.replace('{n}', n) };
    wake();
  }

  // ---------- Texte ----------
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function pow10(e) { return '10' + String(e).replace(/\d/g, function (d) { return SUP[d]; }); }
  function zoomText(k) {
    var e = k * Math.log10(2), n = Math.pow(10, e);
    if (e >= 6) return T.x.replace('{n}', pow10(Math.floor(e + 1e-9)));
    var r = n < 10 ? Math.round(n * 10) / 10 : Math.round(n / Math.pow(10, Math.floor(e) - 1)) * Math.pow(10, Math.floor(e) - 1);
    return T.x.replace('{n}', n < 10 ? String(r).replace('.', EN ? '.' : ',') : String(Math.round(r)).replace(/\B(?=(\d{3})+$)/g, T.dec));
  }
  function put(el, t) { if (el.textContent !== t) el.textContent = t; }
  function labels() {
    var z = zoomText(view.k), t = T.times.replace('{z}', z);
    if (zoomOut.textContent !== t) { zoomOut.textContent = t; canvas.setAttribute('aria-label', T.alt.replace('{z}', z)); }
    put(info, pathOn && dots() ? (trail ? trail.text : coarse ? T.path : T.pathM) : view.k < 3 ? T.digits0 : T.digits.replace('{n}', Math.ceil(-Math.log10(px(view.k)))));
    put(bFly, flight ? T.pause : target && view.k > 0.01 && reachable() ? T.go : T.start);
  }
  function say(text, ms) {
    clearTimeout(hintTimer); hint.textContent = text; hint.hidden = !text;
    if (ms) hintTimer = setTimeout(function () { hint.hidden = true; }, ms);
  }

  // ---------- Ausschnitt ändern ----------
  function touch() { passes = 0; movedAt = performance.now(); wake(); }
  function setView(c, k) { view = { x: c.x, y: c.y, bits: c.bits, k: k }; touch(); }
  function clampCentre(c) {
    var x = N.toNum(c.x, c.bits), y = N.toNum(c.y, c.bits), nx = Math.min(3, Math.max(-3, x)), ny = Math.min(3, Math.max(-3, y));
    return nx === x && ny === y ? c : { x: N.fromNum(nx, c.bits), y: N.fromNum(ny, c.bits), bits: c.bits };
  }
  function pan(dx, dy) { setView(clampCentre(moved(view, -dx * px(view.k), dy * px(view.k), view.bits)), view.k); }
  function zoomAt(x, y, dk) {
    var k = Math.min(KMAX, Math.max(0, view.k + dk));
    if (view.k + dk > KMAX) say(T.limit.replace('{z}', zoomText(KMAX)), 4000);
    if (k === view.k) return;
    dk = k - view.k;
    var g = (1 - Math.pow(2, -dk)) * px(view.k), c = moved(view, (x - W / 2) * g, -(y - H / 2) * g, Math.max(view.bits, bitsFor(k)));
    if (k < 1.5 && dk < 0) { var h = home(), d = diff(c, h), q = k / (k - dk); c = moved(h, d[0] * q, d[1] * q, c.bits); }   // beim Herauszoomen sanft zur Mitte zurück
    setView(clampCentre(c), k);
  }
  function goHome() { flight = null; anim = 0; hold = null; orbit = null; setView(home(), 0); }

  // ---------- Flug ----------
  function setGoal(name) { goal = name; target = null; goals.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-goal') === name)); }); }
  function makeTarget() {
    var bits = bitsFor(KMAX);
    if (goal === 'kette') target = N.knot(poly, bits);
    else {
      if (goal === 'dreh' && !cycle) cycle = N.spiral(poly);
      target = N.follow(poly, N.makeGuide(poly, goal, KMAX + 40, Math.random, cycle), bits) || N.knot(poly, bits);
    }
  }
  function reachable() { var d = diff(view, target), s = px(view.k); return Math.abs(d[0]) < W * s * 0.8 && Math.abs(d[1]) < H * s * 0.8 && view.k < KMAX - 0.5; }
  function fly() {
    if (!W) return;
    if (!target) makeTarget();
    if (!reachable()) goHome();
    anim = 0; hold = null; trail = null; setPath(false);
    var d = diff(view, target), s = px(view.k);
    flight = { k0: view.k, v: 0, sx: d[0] / s, sy: d[1] / s };
    say(''); touch();
  }
  function flightStep(dt) {
    flight.v += (SPEEDS[+speed.value] - flight.v) * Math.min(1, dt * 2);
    var k = Math.min(KMAX, view.k + flight.v * dt), u = Math.max(0, 1 - (k - flight.k0) / 3.5), f = u * u * (3 - 2 * u) * px(k);   // am Anfang rückt das Ziel weich in die Mitte
    setView(moved(target, flight.sx * f, flight.sy * f, target.bits), k);
    if (k === KMAX) { flight = null; say(T.limit.replace('{z}', zoomText(k))); }
  }

  // ---------- Schleife ----------
  function wake() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = -1;                                     // solange tick läuft, darf wake() keine zweite Schleife starten
    var gap = last ? now - last : 0, dt = gap ? Math.min(0.05, gap / 1000) : 0.016; last = now;
    if (!W) { raf = 0; return; }
    if (flight) flightStep(dt);
    else if (hold) zoomAt(hold.x, hold.y, hold.dir * 1.5 * dt);
    else if (anim) {
      var a = Math.abs(anim) < 0.01 ? anim : anim * Math.min(1, dt * 9);
      anim -= a; if (Math.abs(anim) < 1e-6) anim = 0;
      zoomAt(animAt.x, animAt.y, a);
    }
    var moving = flight || hold || anim || performance.now() - movedAt < 140, dpr = canvas.width / W;
    var fine = Math.min(1, Math.sqrt(MAX_PX / (canvas.width * canvas.height)));
    if (moving) {
      // Langsame Geräte: in Bewegung gröber rechnen, damit es flüssig bleibt
      if (gap && gap < 1000) { slow = slow * 0.85 + gap * 0.15; if (slow > 34) { quality = Math.max(0.3 / Math.min(dpr, 1.5), quality * 0.93); slow = 26; } else if (slow < 19) quality = Math.min(1, quality * 1.01); }
      if (!passes || flight) render(fine * quality, 0);
      passes = 0;
    } else if (passes < PASSES) { render(fine, passes); passes++; }
    overlay(); labels();
    raf = visible && (moving || passes < PASSES) ? requestAnimationFrame(tick) : 0;
  }

  // ---------- Bedienung ----------
  function takeOver() { touched = true; flight = null; say(''); }
  function glide(x, y, dk) { takeOver(); animAt = { x: x, y: y }; anim = Math.max(-8, Math.min(8, anim + dk)); wake(); }
  function at(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  var ptr = {}, count = 0, start = null, timer = 0, pinch = null, wasFlying = false;
  function pair() { var a = Object.keys(ptr).map(function (i) { return ptr[i]; }); return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.max(20, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)) }; }
  canvas.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    var p = at(e);
    if (!ptr[e.pointerId]) count++;
    ptr[e.pointerId] = p;
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
    clearTimeout(timer); hold = null;
    if (count === 2) { takeOver(); anim = 0; grab = -1; pinch = pair(); start = null; return; }
    if (count > 2) return;
    grab = rootAt(p);
    if (grab >= 0) { takeOver(); anim = 0; start = null; wake(); return; }
    wasFlying = !!flight; start = { x: p.x, y: p.y, drag: false };
    if (pathOn && dots()) { start.path = true; showPath(p); return; }
    timer = setTimeout(function () { if (start && !start.drag) { takeOver(); anim = 0; hold = { x: start.x, y: start.y, dir: 1 }; start.held = true; wake(); } }, 260);
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = at(e), old = ptr[e.pointerId];
    if (!old) {
      if (e.pointerType !== 'mouse') return;
      canvas.classList.toggle('grab', rootAt(p) >= 0);
      if (pathOn && dots()) showPath(p);
      return;
    }
    ptr[e.pointerId] = p;
    if (count === 2 && pinch) { var q = pair(); pan(q.x - pinch.x, q.y - pinch.y); zoomAt(q.x, q.y, Math.log2(q.d / pinch.d)); pinch = q; return; }
    if (grab >= 0) { moveRoot(grab, p); return; }
    if (hold) { hold.x = p.x; hold.y = p.y; return; }
    if (!start) return;
    if (start.path) { showPath(p); return; }
    if (!start.drag && Math.hypot(p.x - start.x, p.y - start.y) > 7) {
      if (e.pointerType === 'touch' && !isFull() && Math.abs(p.y - start.y) > Math.abs(p.x - start.x)) { start = null; clearTimeout(timer); return; }   // senkrecht wischen: Seite scrollt
      start.drag = true; clearTimeout(timer); takeOver(); anim = 0; old = start; canvas.classList.add('drag');
    }
    if (start.drag) pan(p.x - old.x, p.y - old.y);
  });
  function up(e) {
    if (!ptr[e.pointerId]) return;
    delete ptr[e.pointerId]; count--;
    clearTimeout(timer); canvas.classList.remove('drag');
    if (start && !start.drag && !start.held && !start.path && e.type === 'pointerup') { if (wasFlying) takeOver(); else glide(start.x, start.y, 2); }
    start = null; pinch = null; hold = null; grab = -1; touch();
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  // Nur beim Zoomen und Ziehen das Scrollen der Seite anhalten
  canvas.addEventListener('touchmove', function (e) { if ((hold || grab >= 0 || count > 1 || (start && (start.drag || start.path))) && e.cancelable) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('contextmenu', function (e) { if (coarse || hold) e.preventDefault(); });
  canvas.addEventListener('wheel', function (e) {
    var d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1), out = d > 0;
    if (out && !isFull() && (view.k < 0.01 || (flight && !touched)) && !e.ctrlKey) return;   // hier soll die Seite normal weiterscrollen
    e.preventDefault();
    var p = at(e); glide(p.x, p.y, Math.max(-0.7, Math.min(0.7, -d * (e.ctrlKey ? 0.012 : 0.004))));
  }, { passive: false });
  canvas.addEventListener('keydown', function (e) {
    var k = e.key, s = 60;
    if (k === '+' || k === '=') glide(W / 2, H / 2, 1); else if (k === '-') glide(W / 2, H / 2, -1);
    else if (/^Arrow/.test(k)) { takeOver(); pan(k === 'ArrowLeft' ? s : k === 'ArrowRight' ? -s : 0, k === 'ArrowUp' ? s : k === 'ArrowDown' ? -s : 0); }
    else return;
    e.preventDefault();
  });
  // Plus und Minus: antippen oder gedrückt halten
  [['nf-in', 1], ['nf-out', -1]].forEach(function (b) {
    var el = $(b[0]), t = 0, held = false;
    el.addEventListener('pointerdown', function () { held = false; t = setTimeout(function () { held = true; takeOver(); anim = 0; hold = { x: W / 2, y: H / 2, dir: b[1] }; wake(); }, 260); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(t); if (held) { hold = null; touch(); } }); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('click', function () { if (!held) glide(W / 2, H / 2, b[1]); held = false; });
  });

  function setPath(on) { pathOn = on; trail = null; bPath.setAttribute('aria-pressed', String(on)); canvas.classList.toggle('path', on); }
  bPath.addEventListener('click', function () { var on = !pathOn; takeOver(); if (on) goHome(); setPath(on); wake(); });
  bFly.addEventListener('click', function () { touched = true; if (flight) flight = null; else { if (target && view.k > KMAX - 1) target = null; fly(); } touch(); });
  $('nf-home').addEventListener('click', function () { touched = true; goHome(); say(coarse ? T.touch : T.mouse, 5000); });
  goals.forEach(function (c) { c.addEventListener('click', function () { touched = true; setGoal(c.getAttribute('data-goal')); goHome(); fly(); }); });
  shapeChips.forEach(function (c) { c.addEventListener('click', function () { takeOver(); setShape(c.getAttribute('data-shape')); goHome(); }); });
  palChips.forEach(function (c) {
    c.addEventListener('click', function () { pal = c.getAttribute('data-pal'); palChips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); }); touch(); });
  });
  $('nf-save').addEventListener('click', function () {
    canvas.toBlob(function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = EN ? 'newton-fractal.png' : 'newton-fraktal.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    }, 'image/png');
  });

  // Vollbild: eigene Ansicht über die ganze Seite (klappt auch am iPhone), dazu echtes Vollbild, wenn der Browser es kann
  function isFull() { return stage.classList.contains('full'); }
  function setFull(on) {
    if (on === isFull()) return;
    stage.classList.toggle('full', on); document.documentElement.classList.toggle('ap-lock', on);
    bFull.setAttribute('aria-pressed', String(on)); bFull.title = on ? T.close : T.full; bFull.setAttribute('aria-label', bFull.title);
    if (on && stage.requestFullscreen) stage.requestFullscreen().catch(function () { });
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () { });
    resize();
  }
  bFull.addEventListener('click', function () { setFull(!isFull()); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) setFull(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setFull(false); });

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
    if (!w || !h || (w === W && h === H && canvas.width === Math.round(w * dpr))) return;
    W = w; H = h; unit = Math.max(SPAN_W / W, SPAN_H / H);
    canvas.width = over.width = Math.round(W * dpr); canvas.height = over.height = Math.round(H * dpr);
    touch();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () { setupGl(); touch(); });

  function setVisible(v) { if (v === visible) return; visible = v; if (v) wake(); else if (raf > 0) { cancelAnimationFrame(raf); raf = 0; } }
  var onScreen = true;
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; setVisible(onScreen && !document.hidden); }, { threshold: 0.05 }).observe(stage);
  document.addEventListener('visibilitychange', function () { setVisible(onScreen && !document.hidden); });

  // ---------- Start ----------
  setShape('drei'); setGoal('dreh'); resize();
  if (!calm) fly();
  say(coarse ? T.touch : T.mouse, calm ? 0 : 6000);
  labels();
})();
