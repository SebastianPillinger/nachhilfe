// Unendlich ins Apfelmännchen zoomen (Mandelbrot-Menge z² + c), DE und EN.
// Gerechnet wird in apfelmaennchen-worker.js. Hier: Bilder ("frames") passend skaliert übereinanderlegen, damit das Zoomen
// flüssig bleibt, während im Hintergrund das nächste scharfe Bild entsteht. Beim Flug werden Bilder im Abstand
// "doppelte Vergrößerung" vorausgerechnet. Vergrößerung = 2^k.
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    pause: 'Pause', go: 'Keep flying', again: 'Fly again', start: 'Take off',
    mouse: 'Click or hold to zoom in, drag to move', touch: 'Hold your finger where you want to zoom in',
    end: 'There it is again! A tiny copy of the whole set, hidden {z} deep.', search: 'Looking for a new spot …', limit: 'This is as deep as this page goes: {z}.',
    black: 'You are inside the set, everything is black here. Zoom out and aim for the colourful edge.', none: 'No luck this time. Just press again.', times: 'Magnified {z}', x: '{n} times',
    cmp: 'If the whole picture were as big as the observable universe, this view would now be smaller than {o}.',
    cmp0: 'Imagine the whole picture is as big as the observable universe. Now fly in.', proton: 'one {n}th of a proton', alt: 'Section of the Mandelbrot set, magnified {z}',
    birdEnd: 'Here it is! {n}, magnified {z}.', birdFound: 'Found it! {n}, magnified {z}. That makes {a} of 5.', birdAll: 'You found all five birds! Hardly anyone manages that.', birdCount: '{a} of 5 found', birdShown: 'Being shown a bird does not count as finding it. Reload the page and look for it yourself.', shown: 'shown',
    birds: { leicht: 'The blue tit', mittel: 'The robin', schwer: 'The greenfinch', extrem: 'The raven', unmoeglich: 'The golden bird' },
    tips: {
      leicht: ['Tip 1: Look at the long spike on the left. From about 4 times on, it glints gold.', 'Tip 2: The blue tit sits right on top of the spike, a little to the right of its middle.'],
      mittel: ['Tip 1: The robin is at the very top. From about 100 times on, it glints gold.', 'Tip 2: Start at the large round bud at the top. A branch grows upwards from it and splits. Take the left side.', 'Tip 3: A small copy of the whole set sits on that branch. Just above it, a side branch goes off to the left. Look there.'],
      schwer: ['Tip 1: Look at the top right, about halfway between the middle and the top edge. The glint only starts at about 65,000 times.', 'Tip 2: A long twig sticks out to the right there. Follow it almost to its last big fork.'],
      extrem: ['Tip 1: This one is at the very bottom. The glint only starts at about 10⁹ times.', 'Tip 2: Go to the spot that mirrors the robin exactly at the bottom. From there it is a tiny bit to the left.'],
      unmoeglich: ['Tip 1: This one does not glint at all. It sits on the same twig as the greenfinch, but about 10²⁶ times deeper.', 'Tip 2: Honestly, nobody finds this one without the button. Or do you?']
    },
    full: 'Full screen', close: 'Leave full screen', dec: ',', error: 'Your browser is too old for this page.'
  } : {
    pause: 'Pause', go: 'Weiterfliegen', again: 'Nochmal fliegen', start: 'Losfliegen',
    mouse: 'Klicken oder gedrückt halten zum Hineinzoomen, ziehen zum Verschieben', touch: 'Halte den Finger dort, wo du hineinzoomen willst',
    end: 'Da ist es wieder! Ein winziges Apfelmännchen, versteckt bei {z}er Vergrößerung.', search: 'Suche eine neue Stelle …', limit: 'Tiefer geht es auf dieser Seite nicht: {z}.',
    black: 'Du bist mitten im Apfelmännchen, hier ist alles schwarz. Zoom heraus und ziel auf den bunten Rand.', none: 'Diesmal nichts gefunden. Drück einfach nochmal.', times: '{z} vergrößert', x: '{n}-fach',
    cmp: 'Wäre das ganze Bild so groß wie das sichtbare Universum, dann wäre dieser Ausschnitt jetzt kleiner als {o}.',
    cmp0: 'Stell dir vor, das ganze Bild ist so groß wie das sichtbare Universum. Und jetzt flieg hinein.', proton: 'ein {n}stel Proton', alt: 'Ausschnitt aus dem Apfelmännchen, {z} vergrößert',
    birdEnd: 'Da ist es! {n}, {z} vergrößert.', birdFound: 'Gefunden! {n}, {z} vergrößert. Stand: {a} von 5.', birdAll: 'Alle fünf Vögelchen gefunden! Das schafft fast niemand.', birdCount: '{a} von 5 gefunden', birdShown: 'Gezeigt zählt nicht als gefunden. Lade die Seite neu und such es selbst.', shown: 'gezeigt',
    birds: { leicht: 'Die Blaumeise', mittel: 'Das Rotkehlchen', schwer: 'Der Grünfink', extrem: 'Der Rabe', unmoeglich: 'Der Goldvogel' },
    tips: {
      leicht: ['Tipp 1: Schau auf die lange Spitze links. Ab etwa 4-facher Vergrößerung funkelt es golden.', 'Tipp 2: Die Blaumeise sitzt oben auf der Spitze, ein Stück rechts von der Mitte.'],
      mittel: ['Tipp 1: Das Rotkehlchen ist ganz oben. Ab etwa 100-facher Vergrößerung funkelt es golden.', 'Tipp 2: Starte beim großen runden Knopf ganz oben. Aus ihm wächst ein Ast nach oben, der sich teilt. Nimm die linke Seite.', 'Tipp 3: Auf diesem Ast sitzt ein kleines Apfelmännchen. Knapp darüber zweigt ein Ast nach links ab. Dort musst du suchen.'],
      schwer: ['Tipp 1: Schau rechts oben, etwa auf halber Höhe zwischen Mitte und oberem Rand. Es funkelt erst ab etwa 65.000-facher Vergrößerung.', 'Tipp 2: Dort ragt ein langer Zweig nach rechts. Folge ihm fast bis zur letzten großen Gabelung.'],
      extrem: ['Tipp 1: Es ist ganz unten. Es funkelt erst ab etwa 10⁹-facher Vergrößerung.', 'Tipp 2: Geh zu der Stelle, die unten genau spiegelverkehrt zum Rotkehlchen liegt. Von dort ist es ein winziges Stück weiter links.'],
      unmoeglich: ['Tipp 1: Hier funkelt gar nichts. Es sitzt auf demselben Zweig wie der Grünfink, aber rund 10²⁶-mal tiefer.', 'Tipp 2: Ehrlich, ohne den Knopf findet das niemand. Oder doch du?']
    },
    full: 'Vollbild', close: 'Vollbild schließen', dec: '.', error: 'Dein Browser ist für diese Seite leider zu alt.'
  };

  // Größen in Metern, vom Universum abwärts
  var SIZES = [
    [2e23, 'ein Galaxienhaufen', 'a galaxy cluster'], [1e21, 'die Milchstraße', 'the Milky Way'], [4e16, 'der Abstand zum nächsten Stern', 'the distance to the nearest star'],
    [9e12, 'unser Sonnensystem', 'our solar system'], [1.39e9, 'die Sonne', 'the sun'], [1.27e7, 'die Erde', 'the Earth'], [5.7e5, 'Österreich', 'Austria'],
    [2e4, 'eine Stadt', 'a city'], [100, 'ein Fußballfeld', 'a football pitch'], [1.7, 'ein Mensch', 'a person'], [0.023, 'eine 1-Euro-Münze', 'a 1 euro coin'],
    [5e-4, 'ein Sandkorn', 'a grain of sand'], [7e-6, 'ein rotes Blutkörperchen', 'a red blood cell'], [1e-7, 'ein Virus', 'a virus'], [1e-10, 'ein Atom', 'an atom'],
    [1e-14, 'ein Atomkern', 'an atomic nucleus'], [1.7e-15, 'ein Proton', 'a proton']
  ];

  // Flugziele: Mittelpunkte winziger Apfelmännchen. size = Größe gegenüber dem großen, als Hochzahl von 2
  var TARGETS = {
    spirale: { x: '-0.7448975050038461508909573500080298859500', y: '0.1121153714172233859274908937967066051057', size: -112.21 },
    elefant: { x: '0.2810278569005466367455435398679994271529', y: '0.0087630299768152689487909698774803721634', size: -112.18 },
    blitz: { x: '-0.18250728927788855572660874004421263120261', y: '1.02540358177100476530988187111089591149270', size: -115.62 },
    stern: { x: '-1.76940581782480067415540815863416814943213691997', y: '-0.05683291701052808517664681650884656373400673491', size: -135.77 },
    tief: { x: '-0.1446822894475811796445856698276656530144266520921858167670277659072675488266299465520667806514425673757598097711546883261536481401607637509540', y: '1.0264892854203908482324955111132070959319199826979048706314999631536578055677866405321644563502627358885319971060094763179559123305342098635533', size: -449.53 }
  };
  // Gegenden, in denen "Überrasch mich" sucht: x, y, Umkreis
  var AREAS = [[-0.7463, 0.1102, 0.01], [0.2822, 0.0105, 0.01], [-0.1592, 1.0338, 0.02], [-1.7687, 0.0017, 0.01], [-0.0879, 0.6545, 0.01], [-1.2561, 0.3803, 0.02], [0.3603, 0.6413, 0.01], [-0.5622, 0.6428, 0.01], [-1.4012, 0.0008, 0.01]];

  // Versteckte Vögelchen: x, y ist der Punkt auf dem Ast, h die Höhe (in Einheiten der Zahlenebene), from: ab welcher
  // Vergrößerung (2^from) es golden funkelt. c: Körper, Brust, Bauch, Flügel, Federn
  var BIRDS = {
    leicht: { x: '-1.5811', y: '0.0', h: 0.0055, from: 2, c: ['#3f86cf', '#ffd23f', '#fff6cf', '#24528f', '#a9cdf2'] },
    mittel: { x: '-0.1803658', y: '1.0543803', h: 8.2e-5, from: 6, c: ['#8a5a3a', '#f0572a', '#fbeedb', '#6a4128', '#a87650'] },
    schwer: { x: '0.403571231629', y: '0.605433312522', h: 1.18e-07, from: 16, c: ['#4f9a48', '#c6dc4a', '#f3f7cf', '#2f6a36', '#e8d94a'] },
    extrem: { x: '-0.1814776182978153', y: '-1.0538521086597563', h: 2.88e-11, from: 30, c: ['#3b4052', '#5c6480', '#aab1c6', '#23263a', '#7d86a6'] },
    unmoeglich: { x: '0.403623828752440381167170334583677933410', y: '0.605570428593655992210741816581681956423', h: 3.81e-34, from: 1e9, c: ['#f0b429', '#ffe58a', '#fffbe0', '#c98612', '#fff0b0'] }
  };
  var BIRD_BODY = 'M22 70L44 58C48 30 72 16 98 18C126 20 140 38 146 62C152 80 166 92 196 98L200 114L160 122C152 154 128 172 98 172C62 172 40 148 40 116C40 100 42 92 44 80Z';

  var KMAX = 830;          // Grenze: 2^830, also rund 10^250
  var SPAN_W = 3.5, SPAN_H = 2.7, HOME_X = -0.65;
  var MAX_PX = 480000, FINE_PX = 2200000, MAX_ITER = 500000, AHEAD = 4;
  var SPEEDS = [0.35, 0.6, 1, 1.6, 2.6];   // Verdopplungen pro Sekunde

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('ap-stage'), canvas = $('ap-canvas'), ctx = canvas.getContext('2d');
  var hint = $('ap-hint'), zoomOut = $('ap-zoom'), cmpOut = $('ap-cmp');
  var bFly = $('ap-fly'), bRandom = $('ap-random'), bHome = $('ap-home'), bFull = $('ap-full'), speed = $('ap-speed');
  var chips = document.querySelectorAll('[data-target]'), pals = document.querySelectorAll('[data-pal]');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  if (typeof BigInt !== 'function' || !window.Worker) { hint.textContent = T.error; hint.hidden = false; return; }

  // ---------- Festkommazahlen (BigInt mit "bits" binären Nachkommastellen) ----------
  function toNum(v, bits) { if (bits > 1000) { v >>= BigInt(bits - 1000); bits = 1000; } return Number(v) * Math.pow(2, -bits); }
  function fromNum(x, bits) {
    if (!x) return BigInt(0);
    var sh = Math.min(1000, 52 - Math.floor(Math.log2(Math.abs(x)))), m = BigInt(Math.round(x * Math.pow(2, sh)));
    return bits >= sh ? m << BigInt(bits - sh) : m >> BigInt(sh - bits);
  }
  function parse(s, bits) {
    var neg = s[0] === '-', p = s.replace('-', '').split('.'), v = (BigInt(p[0] + p[1]) << BigInt(bits)) / (BigInt(10) ** BigInt(p[1].length));
    return neg ? -v : v;
  }
  function shift(v, from, to) { return to >= from ? v << BigInt(to - from) : v >> BigInt(from - to); }
  // Abstand a − b zweier Punkte als normale Zahlen
  function diff(a, b) {
    var n = Math.max(a.bits, b.bits);
    return [toNum(shift(a.x, a.bits, n) - shift(b.x, b.bits, n), n), toNum(shift(a.y, a.bits, n) - shift(b.y, b.bits, n), n)];
  }
  function moved(p, dx, dy, bits) { return { x: shift(p.x, p.bits, bits) + fromNum(dx, bits), y: shift(p.y, p.bits, bits) + fromNum(dy, bits), bits: bits }; }
  function bitsFor(k) { return Math.ceil((k + 100) / 64) * 64; }

  // ---------- Zustand ----------
  var W = 0, H = 0, unit = 1;                 // unit: Breite eines CSS-Pixels bei Vergrößerung 1
  var view = home(), stamp = 0, movedAt = -1e9;  // stamp zählt jede Änderung des Ausschnitts
  var frames = [], jobs = [], pal = 'ozean', iterMax = 1000;
  var flight = null, target = null, anim = 0, animAt = null, hold = null, searching = 0, ended = false;
  var quality = 0.8, octave = 0, lastDone = 0;
  var visible = true, raf = 0, lazy = 0, last = 0, seq = 0, touched = false, hintTimer = 0;

  function home() { return { x: fromNum(HOME_X, 128), y: BigInt(0), bits: 128, k: 0 }; }
  function px(k) { return unit * Math.pow(2, -k); }

  // ---------- Worker ----------
  var here = document.currentScript.src, url = here.replace(/apfelmaennchen\.js/, 'apfelmaennchen-worker.js');
  var brain = new Worker(url), crew = [], ref = null, refSeq = 0;
  (function () {
    var n = Math.min(8, Math.max(2, (navigator.hardwareConcurrency || 4) - 1));
    for (var i = 0; i < n; i++) (function (w) {
      w.onmessage = function (ev) { w.busy = false; rowsDone(ev.data); pump(); };
      crew.push(w);
    })(new Worker(url));
  })();
  brain.onmessage = function (ev) {
    var m = ev.data;
    if (m.type === 'orbit' && ref && m.id === ref.id) { ref.re = m.re; ref.im = m.im; ref.out = m.out; ref.len = m.len; ref.asked = 0; ref.key = ++refSeq; pump(); }
    if (m.type === 'found' && m.id === searching) {
      searching = 0; bRandom.disabled = false;
      if (m.target) { setTarget(m.target, null); goHome(); fly(); } else say(T.none, 4000);
    }
  };

  // Referenzfolge für einen Auftrag: vorhandene weiterverwenden, verlängern oder neu anfordern
  function refReady(job) {
    var f = job.frame, need = job.max + 2, ok = ref && ref.bits >= f.k + 70;
    if (ok) { var d = diff(f, ref), s = px(f.k) * (W + H); ok = Math.abs(d[0]) < 6 * s && Math.abs(d[1]) < 6 * s; }
    if (!ok) {
      var c = flight ? flight.target : f, b = Math.max(bitsFor(f.k), flight ? bitsFor(flight.end) : 0);
      ref = { id: ++seq, x: shift(c.x, c.bits, b), y: shift(c.y, c.bits, b), bits: b, len: 0, key: 0, asked: 0, out: false };
    }
    if (ref.key && (ref.out || ref.len >= need)) return true;
    if (ref.asked < need) { ref.asked = Math.ceil(need * 1.5); brain.postMessage({ type: 'orbit', id: ref.id, x: ref.x, y: ref.y, bits: ref.bits, len: ref.asked }); }
    return false;
  }

  // ---------- Aufträge ----------
  function addJob(c, k, res, kind) {
    var w = Math.max(8, Math.round(W * res)), h = Math.max(8, Math.round(H * res)), cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var f = { x: c.x, y: c.y, bits: c.bits, k: k, res: res, canvas: cv, ctx: cv.getContext('2d'), done: false, soft: null, pal: pal, kind: kind, id: ++seq };
    var job = { id: seq, frame: f, w: w, h: h, px: W * px(k) / w, max: Math.min(MAX_ITER, Math.max(iterMax, 800 + 40 * k)), row: 0, left: h, step: Math.max(2, Math.ceil(h / 40)), hist: new Float64Array(128), stamp: stamp, begun: 0 };
    job.plain = job.px > 2e-13;
    frames.push(f); jobs.push(job);
    return job;
  }
  function dropJobs(test) {
    jobs = jobs.filter(function (j) {
      if (!test(j)) return true;
      frames.splice(frames.indexOf(j.frame), 1);
      return false;
    });
  }
  function nextRows(w) {
    for (var i = 0; i < jobs.length; i++) {
      var j = jobs[i], f = j.frame;
      if (j.row >= j.h) continue;
      if (!j.plain && !refReady(j)) return false;
      if (!j.begun) {
        j.begun = performance.now();
        j.cx = toNum(f.x, f.bits); j.cy = toNum(f.y, f.bits); j.off = [0, 0];
        if (!j.plain) { j.off = diff(f, ref); j.key = ref.key; }
        j.dc = j.plain ? 1 : Math.hypot(j.off[0], j.off[1]) + Math.hypot(j.w, j.h) / 2 * j.px;
      }
      if (!j.plain) {
        if (j.key !== ref.key) j.key = ref.key;
        if (w.key !== ref.key) { w.postMessage({ type: 'ref', re: ref.re, im: ref.im }); w.key = ref.key; }
      }
      var y1 = Math.min(j.h, j.row + j.step);
      w.postMessage({ type: 'rows', job: j.id, w: j.w, h: j.h, y0: j.row, y1: y1, px: j.px, cx: j.cx, cy: j.cy, ox: j.off[0], oy: j.off[1], dc: j.dc, max: j.max, pal: f.pal, plain: j.plain });
      j.row = y1; w.busy = true;
      return true;
    }
    return false;
  }
  function rowsDone(m) {
    var j = null, i;
    for (i = 0; i < jobs.length; i++) if (jobs[i].id === m.job) j = jobs[i];
    if (!j) return;
    j.frame.ctx.putImageData(new ImageData(m.buf, j.w, m.y1 - m.y0), 0, m.y0);
    for (i = 0; i < 128; i++) j.hist[i] += m.hist[i];
    j.left -= m.y1 - m.y0;
    if (!j.left) { jobs.splice(jobs.indexOf(j), 1); jobDone(j); wake(); }
    else if (!raf && !lazy) lazy = setTimeout(function () { lazy = 0; wake(); }, 150);   // im Stillstand reichen wenige Bilder pro Sekunde
  }
  // Wie viele Schritte braucht es wirklich? Entkommen noch viele Punkte erst ganz am Schluss, wird die Grenze erhöht.
  function tuneIterations(j) {
    var all = j.w * j.h, late = 0, mid = 0, b, n;
    for (b = 0; b < 127; b++) { n = Math.pow(2, (b + 0.5) / 6); if (n > j.max / 2) late += j.hist[b]; else if (n > j.max / 5) mid += j.hist[b]; }
    var few = (late > all * 0.008 && j.max < MAX_ITER) || (j.hist[127] > 0.95 * all && j.max < 40000);
    iterMax = Math.min(MAX_ITER, few ? j.max * (late > all * 0.05 || j.hist[127] > 0.9 * all ? 3 : 1.7) : late + mid < all * 0.004 ? Math.max(1000, iterMax * 0.6) : j.max);
    return few;
  }
  function jobDone(j) {
    var f = j.frame, now = performance.now(), few = tuneIterations(j);
    f.done = true; f.took = now - j.begun; f.few = few;
    if (f.kind === 'fly') {
      f.soft = feather(f.canvas);
      var t = now - Math.max(lastDone, j.begun); lastDone = now;
      octave = octave ? octave * 0.7 + t * 0.3 : t;
      var want = 1000 / SPEEDS[+speed.value];
      if (octave > want * 0.9) quality = Math.max(0.42, quality * 0.88); else if (octave < want * 0.45) quality = Math.min(1, quality * 1.1);
    } else {
      if (f.kind === 0) f.soft = feather(f.canvas);
      if (f.kind && f.k === view.k) { if (j.hist[127] > 0.985 * j.w * j.h) say(T.black); else if (hint.textContent === T.black) say(''); }
      // alles, was dieses Bild ersetzt, weg
      frames = frames.filter(function (g) { return g === f || !g.done || (g.pal === f.pal && !(g.k === f.k && g.res <= f.res && g.x === f.x && g.y === f.y)); });
    }
    prune();
  }
  function prune() {
    var spare = frames.filter(function (f) { return f.done && !(f.k === 0 && f.pal === pal); }).sort(function (a, b) { return Math.abs(b.k - view.k) - Math.abs(a.k - view.k); });
    while (spare.length > 9) { var f = spare.shift(); if (flight && f.kind === 'fly' && f.k > view.k - 1.01) continue; frames.splice(frames.indexOf(f), 1); }
  }
  // Rand weich auslaufen lassen, damit man beim Flug keine Kante sieht
  function feather(src) {
    var c = document.createElement('canvas'), w = c.width = src.width, h = c.height = src.height, g = c.getContext('2d'), e = 0.13, gr;
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-in';
    gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(e, '#000'); gr.addColorStop(1 - e, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(e, '#000'); gr.addColorStop(1 - e, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    return c;
  }

  // Auflösung: 0 = schnelle Vorschau, 1 = scharf, 2 = extra fein (geglättet)
  function resFor(pass) {
    var dpr = Math.min(3, window.devicePixelRatio || 1), full = Math.min(dpr, Math.sqrt(MAX_PX / (W * H)));
    return pass === 0 ? full * 0.3 : pass === 1 ? full : Math.min(2 * dpr, Math.sqrt(FINE_PX / (W * H)));
  }
  function pump() {
    if (!W) return;
    if (visible) { if (flight) feedFlight(); else feedView(); }
    for (var i = 0; i < crew.length; i++) if (!crew[i].busy && !nextRows(crew[i])) break;
  }
  function feedFlight() {
    while (flight.next <= flight.count && flight.next < flight.pos + AHEAD) {
      var k = Math.min(flight.end, flight.k0 + flight.next), c = flightCentre(k), j = addJob(c, k, resFor(1) * quality, 'fly');
      flight.keys[flight.next++] = j.frame;
    }
  }
  function feedView() {
    if (jobs.length) return;
    var best = -1, took = 0, few = false;
    frames.forEach(function (f) { if (f.done && f.pal === pal && f.k === view.k && f.x === view.x && f.y === view.y && f.kind !== 'fly' && f.kind > best) { best = f.kind; took = f.took; few = f.few; } });
    var moving = performance.now() - movedAt < 160 || hold || anim;
    if (few && !moving && best > 0) { addJob(view, view.k, resFor(best), best); return; }
    if (best < 0) addJob(view, view.k, resFor(0), 0);
    else if (best === 0 && !moving) addJob(view, view.k, resFor(1), 1);
    else if (best === 1 && !moving && resFor(2) > resFor(1) * 1.2 && took * Math.pow(resFor(2) / resFor(1), 2) < 9000) addJob(view, view.k, resFor(2), 2);
  }

  // ---------- Zeichnen ----------
  function draw() {
    var dpr = canvas.width / W;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#050b14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = flight || hold || anim || jobs.length || performance.now() - movedAt < 300 ? 'low' : 'high';
    var p = px(view.k);
    var list = [];
    frames.slice().sort(function (a, b) { return (a.pal === pal) - (b.pal === pal) || (a.k + Math.log2(a.res)) - (b.k + Math.log2(b.res)) || a.id - b.id; }).forEach(function (f) {
      if (f.kind === 'fly' && !f.done) return;
      var s = Math.pow(2, view.k - f.k);
      if (s > 300 || s < 0.004) return;
      var d = diff(f, view), w = W * s, h = H * s, x = W / 2 + d[0] / p - w / 2, y = H / 2 - d[1] / p - h / 2;
      if (x > W || y > H || x + w < 0 || y + h < 0) return;
      var soft = f.soft && f.k > 0.5 && s < (f.kind === 'fly' ? 1.3 : 0.999);
      if (f.done && !soft && x < 0.5 && y < 0.5 && x + w > W - 0.5 && y + h > H - 0.5) list = [];   // deckt alles darunter ab
      list.push([soft ? f.soft : f.canvas, x * dpr, y * dpr, w * dpr, h * dpr]);
    });
    list.forEach(function (i) { ctx.drawImage(i[0], i[1], i[2], i[3], i[4]); });
    Object.keys(BIRDS).forEach(function (n) { drawBird(dpr, n); });
  }

  // Aus der Ferne nur ein goldenes Funkeln, aus der Nähe das ganze Vögelchen
  var birdPath = null, found = {}, shown = {}, chosen = 'leicht';
  function birdSpot(n) {
    var b = BIRDS[n];
    if (!b.spot) { var bits = bitsFor(12 - Math.log2(b.h)); b.spot = { x: parse(b.x, bits), y: parse(b.y, bits), bits: bits }; }
    return b.spot;
  }
  function drawBird(dpr, name) {
    var b = BIRDS[name], end = -Math.log2(b.h);
    if (view.k < Math.min(b.from, end - 8) || view.k > end + 9) return;
    var p = px(view.k), d = diff(birdSpot(name), view), h = b.h / p, x = W / 2 + d[0] / p, y = H / 2 - d[1] / p;
    if (x < -h || x > W + h || y < -h || y - h > H || h > 5 * H) return;
    if (h < 5 && view.k < b.from) return;
    if (h < 16 && view.k >= b.from) {
      var q = Math.min(1, (view.k - b.from) / 1.5), s = 7 + 3 * q, g = 0.16 * s; y -= h / 2;
      ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); ctx.globalAlpha = 0.7 + 0.3 * q;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(30, 14, 0, .62)'; ctx.fill();   // dunkler Hof, damit es auch vor Gelb auffällt
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(g, -g); ctx.lineTo(s, 0); ctx.lineTo(g, g); ctx.lineTo(0, s); ctx.lineTo(-g, g); ctx.lineTo(-s, 0); ctx.lineTo(-g, -g); ctx.closePath();
      ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1400'; ctx.stroke(); ctx.fillStyle = '#ffd95e'; ctx.fill();
      ctx.globalAlpha = 1; return;
    }
    var z = h / 176 * dpr;
    birdPath = birdPath || new Path2D(BIRD_BODY);
    ctx.setTransform(z, 0, 0, z, x * dpr - 98 * z, y * dpr - 190 * z);
    ctx.globalAlpha = Math.max(0, Math.min(1, 2.5 - h / (2 * H)));      // wer weiter hineinzoomt, fliegt durch das Vögelchen hindurch
    ctx.lineJoin = ctx.lineCap = 'round';
    function line(t, w, c) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(new Path2D(t)); }
    function oval(a, b, u, v, c) { ctx.beginPath(); ctx.ellipse(a, b, u, v, 0, 0, 2 * Math.PI); ctx.fillStyle = c; ctx.fill(); }
    line('M84 168V188M84 188L72 190M84 188L95 190M112 168V188M112 188L100 190M112 188L123 190', 6, '#f0a03c');
    ctx.lineWidth = 15; ctx.strokeStyle = '#fff3d6'; ctx.stroke(birdPath); ctx.lineWidth = 7; ctx.strokeStyle = '#2b1a10'; ctx.stroke(birdPath);
    ctx.fillStyle = b.c[0]; ctx.fill(birdPath);
    ctx.save(); ctx.clip(birdPath);                                       // heller Bauch, bunte Brust
    oval(84, 150, 52, 40, b.c[2]); oval(58, 90, 40, 46, b.c[1]);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(20, 71); ctx.lineTo(47, 57); ctx.lineTo(45, 80); ctx.closePath(); ctx.fillStyle = '#ffc23c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(98, 92); ctx.bezierCurveTo(124, 82, 150, 98, 172, 112); ctx.bezierCurveTo(150, 142, 108, 146, 98, 92); ctx.fillStyle = b.c[3]; ctx.fill();
    line('M112 112Q130 124 150 116M118 126Q130 132 142 127', 4, b.c[4]);
    oval(74, 56, 9, 10, '#1d120b'); oval(71, 52, 3, 3.4, '#fff');
    ctx.globalAlpha = 1;
    if (!found[name] && !shown[name] && !flight && h > 55 && x > 0 && x < W && y > 0 && y - h / 2 < H) {
      found[name] = 1; saveBirds();
      var all = birdNames.filter(function (n) { return found[n]; }).length;
      say(all === 5 ? T.birdAll : T.birdFound.replace('{n}', T.birds[name]).replace('{z}', zoomText(view.k)).replace('{a}', all));
      if (chosen === name) chosen = birdNames.filter(function (n) { return !found[n]; })[0] || name;
      birdLabels();
    }
  }

  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function pow10(e) { return '10' + String(e).replace(/\d/g, function (d) { return SUP[d]; }); }
  function zoomText(k) {
    var e = k * Math.LOG10E * Math.LN2, n = Math.pow(10, e);
    if (e >= 6) return T.x.replace('{n}', pow10(Math.floor(e + 1e-9)));
    var r = n < 10 ? Math.round(n * 10) / 10 : Math.round(n / Math.pow(10, Math.floor(e) - 1)) * Math.pow(10, Math.floor(e) - 1);
    return T.x.replace('{n}', n < 10 ? String(r).replace('.', EN ? '.' : ',') : String(Math.round(r)).replace(/\B(?=(\d{3})+$)/g, T.dec));
  }
  var shownZoom = '', shownCmp = '';
  function labels() {
    var z = T.times.replace('{z}', zoomText(view.k)), c = T.cmp0;
    var lv = Math.log10(8.8e26) - view.k * Math.log10(2);
    if (lv <= Math.log10(SIZES[0][0])) {
      var o = SIZES[0], lp = Math.log10(1.7e-15) - lv;
      for (var i = 0; i < SIZES.length; i++) if (Math.log10(SIZES[i][0]) >= lv) o = SIZES[i];
      c = T.cmp.replace('{o}', lp >= 2 ? T.proton.replace('{n}', pow10(Math.floor(lp))) : o[EN ? 2 : 1]);
    }
    if (z !== shownZoom) { zoomOut.textContent = shownZoom = z; canvas.setAttribute('aria-label', T.alt.replace('{z}', zoomText(view.k))); }
    if (c !== shownCmp) cmpOut.textContent = shownCmp = c;
  }
  function say(text, ms) {
    clearTimeout(hintTimer); hint.textContent = text; hint.hidden = !text;
    if (ms) hintTimer = setTimeout(function () { hint.hidden = true; }, ms);
  }
  function buttons() {
    var b = flight ? T.pause : ended ? T.again : view.k > 0.01 && target && reachable() ? T.go : T.start;
    if (bFly.textContent !== b) bFly.textContent = b;
  }

  // ---------- Ausschnitt ändern ----------
  function setView(c, k) {
    view = { x: c.x, y: c.y, bits: c.bits, k: k };
    stamp++; movedAt = performance.now();
    if (!flight) dropJobs(function (j) { return j.frame.kind !== 0; });
  }
  function clampCentre(c) {
    var x = toNum(c.x, c.bits), y = toNum(c.y, c.bits), nx = Math.min(1, Math.max(-2.3, x)), ny = Math.min(1.5, Math.max(-1.5, y));
    return nx === x && ny === y ? c : { x: fromNum(nx, c.bits), y: fromNum(ny, c.bits), bits: c.bits };
  }
  function pan(dx, dy) { ended = false; setView(clampCentre(moved(view, -dx * px(view.k), dy * px(view.k), view.bits)), view.k); wake(); }
  function zoomAt(x, y, dk) {
    var k = Math.min(KMAX, Math.max(0, view.k + dk));
    if (view.k + dk > KMAX) say(T.limit.replace('{z}', zoomText(KMAX)), 4000);
    if (k === view.k) return;
    dk = k - view.k; ended = false;
    var g = (1 - Math.pow(2, -dk)) * px(view.k), c = moved(view, (x - W / 2) * g, -(y - H / 2) * g, Math.max(view.bits, bitsFor(k)));
    if (k < 1.5 && dk < 0) {                              // beim Herauszoomen sanft zur Mitte zurück
      var h = home(), d = diff(c, h), q = k / (k - dk);
      c = moved(h, d[0] * q, d[1] * q, c.bits);
    }
    setView(clampCentre(c), k); wake();
  }
  function goHome() {
    stopFlight(); anim = 0; hold = null; ended = false; dropJobs(function () { return true; });
    iterMax = 1000; setView(home(), 0); wake();
  }

  // ---------- Flug ----------
  function setTarget(t, name) {
    target = t;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-target') === name)); });
  }
  function preset(name) {
    var t = TARGETS[name], b = bitsFor(-t.size + 8);
    return { x: parse(t.x, b), y: parse(t.y, b), bits: b, size: t.size };
  }
  function flightEnd() { return Math.min(KMAX, Math.log2(Math.min(W, H) * unit / 3.4) - target.size); }
  function reachable() {
    var d = diff(view, target), s = px(view.k);
    return Math.abs(d[0]) < W * s * 0.8 && Math.abs(d[1]) < H * s * 0.8 && view.k < flightEnd() - 0.5;
  }
  function fly() {
    if (!W) return;
    if (!reachable()) goHome();
    anim = 0; hold = null; ended = false;
    dropJobs(function () { return true; });
    var end = flightEnd(), d = diff(view, target), s = px(view.k);
    flight = { target: target, k0: view.k, end: end, count: Math.ceil(end - view.k), pos: 0, v: 0, next: 0, keys: [], sx: d[0] / s, sy: d[1] / s };
    octave = 0; lastDone = 0;
    say(''); buttons(); wake(); pump();
  }
  // Am Anfang rückt das Ziel weich in die Bildmitte
  function flightCentre(k) {
    var u = Math.max(0, 1 - (k - flight.k0) / 3.5), f = u * u * (3 - 2 * u) * px(k);
    return moved(flight.target, flight.sx * f, flight.sy * f, Math.max(flight.target.bits, bitsFor(k)));
  }
  function stopFlight() {
    if (!flight) return;
    flight = null; dropJobs(function () { return true; });
    stamp++; buttons();
  }
  function flightStep(dt) {
    var f = flight, ready = -1;
    for (var i = Math.max(0, Math.floor(f.pos)); i < f.next && f.keys[i] && f.keys[i].done; i++) ready = i;
    if (ready < 0) return;
    var room = Math.min(ready, f.end - f.k0) - f.pos, v = Math.min(SPEEDS[+speed.value], Math.max(0, room) * 1.1);
    f.v += (v - f.v) * Math.min(1, dt * 4);
    f.pos += Math.min(Math.max(0, room), f.v * dt);
    var k = f.k0 + f.pos;
    if (f.end - k < 0.02 && ready >= f.count) k = f.end;
    setView(flightCentre(k), k);
    if (k === f.end) {
      stopFlight(); ended = true; movedAt = -1e9; buttons();
      say(target.bird ? T.birdEnd.replace('{n}', T.birds[target.bird]).replace('{z}', zoomText(k)) : T.end.replace('{z}', zoomText(k)));
    }
  }

  // ---------- Schleife ----------
  function wake() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = -1;                  // solange tick läuft, darf wake() keine zweite Schleife starten
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (flight) flightStep(dt);
    else if (hold) zoomAt(hold.x, hold.y, hold.dir * 1.5 * dt);
    else if (anim) {
      var a = Math.abs(anim) < 0.01 ? anim : anim * Math.min(1, dt * 9);
      anim -= a; if (Math.abs(anim) < 1e-6) anim = 0;
      zoomAt(animAt.x, animAt.y, a);
    }
    draw(); labels(); buttons(); pump();
    raf = visible && (flight || hold || anim || performance.now() - movedAt < 400) ? requestAnimationFrame(tick) : 0;
  }

  // ---------- Bedienung ----------
  function takeOver() {
    touched = true; stopFlight();
    if (hint.textContent !== T.search) say('');
  }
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
    if (count === 2) { takeOver(); anim = 0; pinch = pair(); start = null; return; }
    if (count > 2) return;
    wasFlying = !!flight; start = { x: p.x, y: p.y, drag: false };
    timer = setTimeout(function () { if (start && !start.drag) { takeOver(); anim = 0; hold = { x: start.x, y: start.y, dir: 1 }; start.held = true; wake(); } }, 260);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!ptr[e.pointerId]) return;
    var p = at(e), old = ptr[e.pointerId]; ptr[e.pointerId] = p;
    if (count === 2 && pinch) { var q = pair(); pan(q.x - pinch.x, q.y - pinch.y); zoomAt(q.x, q.y, Math.log2(q.d / pinch.d)); pinch = q; return; }
    if (hold) { hold.x = p.x; hold.y = p.y; return; }
    if (!start) return;
    if (!start.drag && Math.hypot(p.x - start.x, p.y - start.y) > 7) {
      if (e.pointerType === 'touch' && !isFull() && Math.abs(p.y - start.y) > Math.abs(p.x - start.x)) { start = null; clearTimeout(timer); return; }   // senkrecht wischen: Seite scrollt
      start.drag = true; clearTimeout(timer); takeOver(); anim = 0; old = start; canvas.classList.add('drag'); }
    if (start.drag) pan(p.x - old.x, p.y - old.y);
  });
  function up(e) {
    if (!ptr[e.pointerId]) return;
    delete ptr[e.pointerId]; count--;
    clearTimeout(timer); canvas.classList.remove('drag');
    if (start && !start.drag && !start.held && e.type === 'pointerup') { if (wasFlying) takeOver(); else glide(start.x, start.y, 2); }
    start = null; pinch = null; hold = null; movedAt = performance.now(); wake();
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  // Nur beim Zoomen das Scrollen der Seite anhalten
  canvas.addEventListener('touchmove', function (e) { if ((hold || count > 1 || (start && start.drag)) && e.cancelable) e.preventDefault(); }, { passive: false });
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
  [['ap-in', 1], ['ap-out', -1]].forEach(function (b) {
    var el = $(b[0]), t = 0, held = false;
    el.addEventListener('pointerdown', function () { held = false; t = setTimeout(function () { held = true; takeOver(); anim = 0; hold = { x: W / 2, y: H / 2, dir: b[1] }; wake(); }, 260); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(t); if (held) { hold = null; movedAt = performance.now(); wake(); } }); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('click', function () { if (!held) glide(W / 2, H / 2, b[1]); held = false; });
  });

  bFly.addEventListener('click', function () { touched = true; if (flight) stopFlight(); else { if (!target) setTarget(preset('spirale'), 'spirale'); fly(); } wake(); });
  bHome.addEventListener('click', function () { touched = true; goHome(); say(coarse ? T.touch : T.mouse, 5000); });
  bRandom.addEventListener('click', function () {
    touched = true; var a = AREAS[Math.floor(Math.random() * AREAS.length)];
    searching = ++seq; bRandom.disabled = true; say(T.search);
    brain.postMessage({ type: 'find', id: searching, x: a[0], y: a[1], rad: a[2], depth: 60 + 50 * Math.random(), maxPeriod: 900 });
  });
  // Vögelchen suchen: Auswahl, Tipps, Zähler. Nur selbst gefundene zählen, der Stand bleibt im Browser gespeichert.
  var birdNames = Object.keys(BIRDS), birdChips = document.querySelectorAll('[data-bird]'), tipNr = {};
  try { (localStorage.getItem('apfel-voegel') || '').split(',').forEach(function (n) { if (BIRDS[n]) found[n] = 1; }); } catch (e) { }
  function saveBirds() { try { localStorage.setItem('apfel-voegel', Object.keys(found).join(',')); } catch (e) { } }
  function birdLabels() {
    birdChips.forEach(function (c) {
      var n = c.getAttribute('data-bird');
      c.setAttribute('aria-pressed', String(n === chosen));
      c.querySelector('small').textContent = found[n] ? '✓' : shown[n] ? T.shown : '';
    });
    var all = Object.keys(found).length;
    $('ap-count').textContent = T.birdCount.replace('{a}', all); $('ap-reset').hidden = !all;
  }
  birdChips.forEach(function (c) { c.addEventListener('click', function () { chosen = c.getAttribute('data-bird'); $('ap-tip').textContent = ''; birdLabels(); }); });
  $('ap-tipbtn').addEventListener('click', function () { var l = T.tips[chosen], i = tipNr[chosen] || 0; $('ap-tip').textContent = l[i]; tipNr[chosen] = (i + 1) % l.length; });
  $('ap-reset').addEventListener('click', function () { found = {}; shown = {}; tipNr = {}; chosen = 'leicht'; try { localStorage.removeItem('apfel-voegel'); } catch (e) { } $('ap-tip').textContent = ''; goHome(); birdLabels(); });
  $('ap-find').addEventListener('click', function () {
    var b = BIRDS[chosen], s = birdSpot(chosen);
    touched = true;
    if (!found[chosen]) { shown[chosen] = 1; $('ap-tip').textContent = T.birdShown; }
    setTarget({ x: s.x, y: s.y + fromNum(b.h / 2, s.bits), bits: s.bits, size: Math.log2(b.h * 1.1), bird: chosen }, null);
    goHome(); fly(); birdLabels();
    if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  });
  birdLabels();
  chips.forEach(function (c) { c.addEventListener('click', function () { touched = true; var n = c.getAttribute('data-target'); setTarget(preset(n), n); goHome(); fly(); }); });
  pals.forEach(function (c) {
    c.addEventListener('click', function () {
      pal = c.getAttribute('data-pal');
      pals.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
      dropJobs(function () { return true; });
      if (flight) { var keep = ended; stopFlight(); ended = keep; fly(); }
      movedAt = -1e9; wake(); pump();
    });
  });
  $('ap-save').addEventListener('click', function () {
    draw();
    canvas.toBlob(function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = EN ? 'mandelbrot.png' : 'apfelmaennchen.png';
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
    var again = !!flight, first = !W, middle = unit * Math.min(W, H);
    if (again) stopFlight();
    W = w; H = h; unit = Math.max(SPAN_W / W, SPAN_H / H);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (!first && view.k > 0) setView(view, Math.max(0, view.k + Math.log2(unit * Math.min(W, H) / middle)));
    frames = []; jobs = []; movedAt = -1e9; stamp++;
    if (again) fly();
    wake(); pump();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize', resize);

  function setVisible(v) { if (v === visible) return; visible = v; if (v) { wake(); pump(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  var onScreen = true;
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; setVisible(onScreen && !document.hidden); }, { threshold: 0.05 }).observe(stage);
  document.addEventListener('visibilitychange', function () { setVisible(onScreen && !document.hidden); });

  // ---------- Start ----------
  resize(); setTarget(preset('spirale'), 'spirale');
  if (calm) say(coarse ? T.touch : T.mouse);
  else { fly(); say(coarse ? T.touch : T.mouse, 6000); }
  buttons(); labels(); wake();
})();
