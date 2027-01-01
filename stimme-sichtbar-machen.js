// Stimme sichtbar machen (Fourier-Analyse live), DE und EN.
// Ablauf: Mikrofon oder Beispielklang → Web Audio zerlegt den Klang in Frequenzen → Tasten, Kurve und Verlauf zeichnen.
// Der Ton wird nur im Browser ausgewertet: keine Aufnahme, kein Versand. Das Mikrofon wird nie auf den Lautsprecher gelegt.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    on: 'Turn on microphone', off: 'Turn off microphone', wait: 'Please allow the microphone …', pause: 'Pause picture', play: 'Resume',
    listen: 'Sing, whistle or hum now', quiet: 'I can’t hear a clear tone yet. Move closer to the microphone and hold one tone. If only whistling is missing, see the tip below.',
    offMsg: 'The microphone is off. The picture stays until you start again.',
    denied: 'The microphone is blocked. Allow it for this page in your browser settings, or try one of the example sounds.',
    none: 'I can’t find a microphone. You can still try the example sounds.',
    busy: 'The microphone can’t be opened. Another program may be using it. Close it and try again.',
    old: 'This browser doesn’t allow microphone access here. Please open the page in an up-to-date browser.',
    lost: 'The connection to the microphone was lost. Turn it on again.',
    noAudio: 'This browser can’t analyse sound.',
    offKeys: 'The microphone is off while you play the keys.', past: 'last few seconds', sum: 'together', empty: 'Press a key, sing or whistle', more: 'Press several keys and you will see what they add up to.', period: '1 vibration of the lowest tone = {t} ms', at: 'At the line: ', wavesAlt: 'The tones in the sound as sine waves in one diagram, with their sum in white.', full: 'Up to 8 keys at once. Click a glowing key to release it.', keyOn: 'Key ',
    alt: 'Piano keyboard. A sine wave rises from every sounding key.',
    octaves: 'octaves',
    steps: ['Same note', 'Minor second', 'Major second', 'Minor third', 'Major third', 'Fourth', 'Tritone', 'Fifth', 'Minor sixth', 'Major sixth', 'Minor seventh', 'Major seventh', 'Octave'],
    dur: '{t} major', moll: '{t} minor', dim: '{t} diminished', aug: '{t} augmented',
    repeat1: 'The pattern repeats after every single vibration of {t}. It doesn’t get simpler than that.',
    repeat: 'The pattern almost exactly repeats after just {n} vibrations of {t}. It looks regular.',
    repeatLong: 'The pattern only repeats after about {n} vibrations of {t}. It looks restless.',
    noRepeat: 'Nothing repeats within the 16 vibrations shown. The pattern is very long.',
    hits: 'Meeting (green): {g} · Close but not equal, so they rub (red): {b}',
    rub0: 'Hardly any friction ({p} % of C4 and C♯4 together).', rub1: 'Some friction ({p} % of C4 and C♯4 together).', rub2: 'Strong friction ({p} % of C4 and C♯4 together).', rubAvg: 'This is the average of all pairs.',
    moodDur: 'Major sounds bright to many people. Now press “Minor” and compare: the friction stays almost the same, but the pattern gets longer.',
    moodMoll: 'Minor sounds gloomy to many people. The friction hardly differs from major, only the pattern is longer (10 instead of 4 vibrations). The picture alone doesn’t explain the sadness. A large part of it is habit.',
    names: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
  } : {
    on: 'Mikrofon einschalten', off: 'Mikrofon ausschalten', wait: 'Bitte das Mikrofon erlauben …', pause: 'Bild anhalten', play: 'Weiter',
    listen: 'Jetzt singen, pfeifen oder summen', quiet: 'Ich höre noch keinen klaren Ton. Geh näher ans Mikrofon und halte einen Ton. Fehlt nur das Pfeifen, hilft dir der Tipp weiter unten.',
    offMsg: 'Das Mikrofon ist aus. Das Bild bleibt stehen, bis du wieder startest.',
    denied: 'Das Mikrofon ist blockiert. Erlaube es für diese Seite in den Browser-Einstellungen oder probier einen der Beispielklänge.',
    none: 'Ich finde kein Mikrofon. Die Beispielklänge kannst du trotzdem ausprobieren.',
    busy: 'Das Mikrofon lässt sich nicht öffnen. Vielleicht verwendet es gerade ein anderes Programm. Schließ es und probier es noch einmal.',
    old: 'Dieser Browser erlaubt hier keinen Zugriff aufs Mikrofon. Öffne die Seite bitte in einem aktuellen Browser.',
    lost: 'Die Verbindung zum Mikrofon ist abgerissen. Schalte es noch einmal ein.',
    noAudio: 'Dieser Browser kann Klänge nicht auswerten.',
    offKeys: 'Während du auf den Tasten spielst, ist das Mikrofon aus.', past: 'Verlauf der letzten Sekunden', sum: 'zusammen', empty: 'Drück eine Taste, sing oder pfeif', more: 'Drück mehrere Tasten, dann siehst du in Weiß, was zusammen herauskommt.', period: '1 Schwingung vom Grundton = {t} ms', at: 'An der Linie: ', wavesAlt: 'Die Töne im Klang als Sinusschwingungen in einem Diagramm, ihre Summe in Weiß.', full: 'Höchstens 8 Tasten gleichzeitig. Klick auf eine leuchtende Taste, dann lässt du sie wieder los.', keyOn: 'Taste ',
    alt: 'Klaviertastatur. Aus jeder klingenden Taste steigt eine Sinuswelle auf.',
    octaves: 'Oktaven',
    steps: ['Derselbe Ton', 'Kleine Sekunde', 'Große Sekunde', 'Kleine Terz', 'Große Terz', 'Quarte', 'Tritonus', 'Quinte', 'Kleine Sext', 'Große Sext', 'Kleine Septime', 'Große Septime', 'Oktave'],
    dur: '{t}-Dur', moll: '{t}-Moll', dim: '{t} vermindert', aug: '{t} übermäßig',
    repeat1: 'Das Muster wiederholt sich nach jeder einzelnen Schwingung von {t}. Einfacher geht es nicht.',
    repeat: 'Das Muster wiederholt sich fast genau schon nach {n} Schwingungen von {t}. Es sieht regelmäßig aus.',
    repeatLong: 'Das Muster wiederholt sich erst nach rund {n} Schwingungen von {t}. Es sieht unruhig aus.',
    noRepeat: 'In den 16 gezeigten Schwingungen wiederholt sich nichts. Das Muster ist sehr lang.',
    hits: 'Treffen sich (grün): {g} · Knapp daneben, reiben sich (rot): {b}',
    rub0: 'Kaum Reibung ({p} % von C4 und Cis4 zusammen).', rub1: 'Etwas Reibung ({p} % von C4 und Cis4 zusammen).', rub2: 'Starke Reibung ({p} % von C4 und Cis4 zusammen).', rubAvg: 'Das ist der Durchschnitt aller Paare.',
    moodDur: 'Dur klingt für viele hell. Drück jetzt „Moll“ und vergleich: Die Reibung bleibt fast gleich, aber das Muster wird länger.',
    moodMoll: 'Moll klingt für viele düster. Die Reibung ist kaum anders als bei Dur, nur das Muster ist länger (10 statt 4 Schwingungen). Das Traurige erklärt das Bild allein nicht. Ein großer Teil davon ist Gewohnheit.',
    names: ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'Ais', 'H']
  };

  var LOW = 36, HIGH = 108;          // Tasten C2 bis C8 (MIDI-Nummern)
  var SEMIS = HIGH - LOW + 1;
  var F_MIN = 60, F_MAX = 4250;      // Bereich für den Grundton
  var RANGE = 52;                    // so viele Dezibel unter dem lautesten Ton sind noch sichtbar
  var SPEED = 70;                    // Verlauf: Pixel pro Sekunde
  var ROWS = 8;                      // Zeilen in der Liste
  var MAX_KEYS = 8;                  // so viele Tasten gleichzeitig
  var DEMO = 5;                      // Dauer eines Beispielklangs in Sekunden
  var KEY_TONE = [0, 1, 0.5, 0.3, 0.2, 0.12, 0.08]; // Klang der Tasten: Stärke von Ton 1×, 2×, 3×, …
  var BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('st-canvas'), ctx = canvas.getContext('2d');
  var intro = $('st-intro'), hud = $('st-hud'), hudNote = $('st-note'), hudHz = $('st-hz'), hint = $('st-hint'), msg = $('st-msg');
  var bGo = $('st-go'), bMic = $('st-mic'), bPause = $('st-pause'), bFree = $('st-free'), bOff = $('st-off'), strip = $('st-strip'), list = $('st-list');
  var chips = document.querySelectorAll('[data-sound]'), goText = bGo.lastChild;

  var W = 0, H = 0, KEYS = 0, SPEC = 0, FALL = 0;   // Höhen: Tastatur, Kurve, Verlauf
  var fall = document.createElement('canvas'), fctx = fall.getContext('2d'), row = 0; // Ringspeicher, row = neueste Zeile
  var cols = null, curve = null;
  var audio = null, analyser = null, freq = null, wave = null;
  var mode = 'idle';                 // idle, wait, mic, demo, keys
  var stream = null, source = null, demo = null, ticket = 0;
  var held = {}, bus = null;         // gedrückte Tasten: { MIDI-Nummer: { osc, gain } }
  var paused = false, raf = 0, last = 0, due = 0;
  var top = -60, noise = 0.002, recent = [], sound = null, silent = 0, frames = 0, listed = 0;

  // ---------- Töne ----------
  function midi(f) { return 69 + 12 * Math.log(f / 440) / Math.LN2; }
  function hertz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function name(f) { var m = Math.round(midi(f)); return T.names[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }
  function xOf(f) { return (midi(f) - LOW + 0.5) / SEMIS * W; }

  // Grundton über die Ähnlichkeit des Klangs mit sich selbst, um τ verschoben (McLeod-Verfahren).
  // Passt der Klang nach τ Abtastwerten wieder genau auf sich, dann ist die Frequenz = Abtastrate / τ.
  function pitch(buf, rate) {
    var len = Math.round(rate * 0.034), maxLag = Math.min(Math.ceil(rate / F_MIN), buf.length - len - 1);
    var step = rate > 50000 ? 2 : 1, start = buf.length - len - maxLag - 1, n = new Float32Array(maxLag + 1);
    for (var lag = 0; lag <= maxLag; lag++) {
      var a = 0, b = 0;
      for (var i = start, end = start + len; i < end; i += step) {
        var p = buf[i], q = buf[i + lag];
        a += p * q;
        b += p * p + q * q;
      }
      n[lag] = b ? 2 * a / b : 0;
    }
    var l = 1, tops = [], best = 0;
    while (l < maxLag && n[l] > 0) l++;
    while (l < maxLag) {
      while (l < maxLag && n[l] <= 0) l++;
      var peak = l;
      while (l < maxLag && n[l] > 0) { if (n[l] > n[peak]) peak = l; l++; }
      if (peak > 1 && peak < maxLag && n[peak] >= n[peak - 1] && n[peak] >= n[peak + 1]) { tops.push(peak); best = Math.max(best, n[peak]); }
    }
    if (best < 0.8) return 0;
    for (var j = 0; j < tops.length; j++) {
      var t = tops[j];
      if (n[t] < 0.9 * best) continue;
      var bend = n[t - 1] - 2 * n[t] + n[t + 1], f = rate / (t + (bend ? (n[t - 1] - n[t + 1]) / (2 * bend) : 0));
      return f >= F_MIN && f <= F_MAX ? f : 0;
    }
    return 0;
  }

  // Spitzen im Spektrum: { f, db }
  function peaks(hz, least) {
    var res = [], from = Math.max(3, Math.floor(55 / hz)), to = Math.min(freq.length - 4, Math.ceil(hertz(HIGH + 0.5) / hz));
    for (var i = from; i <= to; i++) {
      var d = freq[i];
      if (d < least || d < freq[i - 1] || d <= freq[i + 1] || d < freq[i - 2] || d < freq[i + 2] || d < freq[i - 3] || d < freq[i + 3]) continue;
      var a = freq[i - 1], c = freq[i + 1], bend = a - 2 * d + c, off = bend ? (a - c) / (2 * bend) : 0;
      res.push({ f: (i + off) * hz, db: d - (a - c) * off / 4 });
    }
    return res;
  }

  // Pfeifen: ein einzelner heller Ton, der weit aus dem Rauschen ragt. Das geht auch, wenn Atem und
  // Raumbrummen den Vergleich in pitch() stören oder das Pfeifen leiser ist als das Brummen.
  function whistle(hz) {
    var from = Math.floor(450 / hz), to = Math.min(freq.length - 4, Math.ceil(F_MAX / hz)), best = null;
    var floor = Array.prototype.slice.call(freq, from, to).sort(function (a, b) { return a - b; })[(to - from) >> 1];
    var all = peaks(hz, Math.max(floor + 12, -90));
    all.forEach(function (p) { if (p.f > 450 && p.f < F_MAX && (!best || p.db > best.db)) best = p; });
    if (!best || best.db < -80 || best.db < floor + 25) return 0;
    // Andere kräftige Töne daneben: dann ist es eine Stimme oder ein Instrument.
    // Unter 450 Hz zählt nur ein passender Grundton, sonst stört jedes Raumbrummen.
    return all.some(function (p) {
      var k = best.f / p.f, near = Math.round(k);
      return p.db > best.db - 18 && (p.f > 450 ? Math.abs(k - 1) > 0.08 : p.f > 120 && near < 4 && Math.abs(k - near) < 0.02 * near);
    }) ? 0 : best.f;
  }

  // Zu jedem Vielfachen k · f0 die stärkste passende Spitze
  function partials(f0, all) {
    var res = [];
    all.forEach(function (p) {
      var k = Math.round(p.f / f0);
      if (k < 1 || Math.abs(p.f - k * f0) > 0.18 * f0) return;
      if (!res[k] || res[k].db < p.db) res[k] = { k: k, f: p.f, db: p.db };
    });
    return res;
  }

  // Gespielte Tasten sind bekannt, da muss nichts gesucht werden. Übrige Spitzen sind Obertöne.
  function chord(hz) {
    var keys = heldKeys();
    if (!keys.length) return null;
    var tones = keys.map(function (m) { var f = hertz(m), i = Math.round(f / hz); return { m: m, k: 1, f: f, db: Math.max(freq[i - 1], freq[i], freq[i + 1]) }; });
    if (keys.length === 1) {
      var one = partials(tones[0].f, peaks(hz, top - RANGE + 6));
      one[1] = tones[0];
      return { f: tones[0].f, parts: one };
    }
    var over = peaks(hz, top - RANGE + 6).filter(function (p) {
      return tones.every(function (t) { return Math.abs(p.f - t.f) > 0.03 * t.f; }) &&
        tones.some(function (t) { var k = Math.round(p.f / t.f); return k > 1 && Math.abs(p.f - k * t.f) < Math.max(hz, 0.01 * p.f); });
    }).map(function (p) { return { k: 0, f: p.f, db: p.db }; });
    return { tones: tones, parts: over.concat(tones).sort(function (a, b) { return a.f - b.f; }) };
  }
  function heldKeys() { return Object.keys(held).map(Number).sort(function (a, b) { return a - b; }); }

  function level(db) { return Math.max(0, Math.min(1, (db - top + RANGE) / RANGE)); }

  function analyse(dt) {
    analyser.getFloatFrequencyData(freq);
    analyser.getFloatTimeDomainData(wave);
    var hz = audio.sampleRate / analyser.fftSize, i, max = -200, sum = 0, n = 2048;
    for (i = Math.floor(55 / hz); i < freq.length && i * hz < 4500; i++) if (freq[i] > max) max = freq[i];
    for (i = wave.length - n; i < wave.length; i++) sum += wave[i] * wave[i];
    var rms = Math.sqrt(sum / n);
    top = Math.max(max, top - 9 * dt, -66);       // lautester Ton, sinkt langsam ab
    noise = Math.min(Math.max(rms, 0.0003), noise * (1 + 0.04 * dt), 0.01);

    for (var x = 0; x < W; x++) {
      var m = LOW - 0.5 + x / W * SEMIS, a = hertz(m) / hz, b = hertz(m + SEMIS / W) / hz, d;
      if (b - a < 1) { i = Math.floor(a); d = freq[i] + (freq[i + 1] - freq[i]) * (a - i); }
      else for (d = -200, i = Math.floor(a); i <= b; i++) if (freq[i] > d) d = freq[i];
      cols[x] = isFinite(d) ? level(d) : 0;
    }

    if (mode === 'keys') { sound = chord(hz); return; }
    // Den Grundton jedes zweite Mal suchen, das reicht und spart Akku
    if (frames++ % 2) return;
    var f = whistle(hz) || (rms > Math.max(0.0015, 3 * noise) ? pitch(wave, audio.sampleRate) : 0);
    recent.push(f);
    if (recent.length > 5) recent.shift();
    var heard = recent.filter(Boolean).sort(function (p, q) { return p - q; });
    if (heard.length < 3) { sound = null; return; }
    var f0 = heard[heard.length >> 1], parts = partials(f0, peaks(hz, top - RANGE + 6)), num = 0, den = 0;
    parts.forEach(function (p) { if (p.k <= 6) { var w = Math.pow(10, (p.db - top) / 20); num += w * p.f / p.k; den += w; } });
    if (!den) { sound = null; return; }
    sound = { f: num / den, parts: parts };
  }

  // ---------- Zeichnen ----------
  // Ton 1×, 2×, 3×, … oder erste, zweite, dritte gedrückte Taste. Überall auf der Seite dieselben Farben.
  var COLORS = ['255,180,80', '105,180,245', '105,215,135', '255,130,175', '180,150,255', '80,220,212', '255,122,88', '214,226,90'], PALE = '150,180,210';
  function tint(c, a) { return 'rgba(' + c + ',' + a + ')'; }

  var RAMP = (function () {
    var stops = [[0, 7, 18, 32], [0.22, 14, 46, 78], [0.45, 38, 112, 176], [0.66, 125, 184, 236], [0.82, 255, 196, 107], [1, 255, 250, 235]], res = new Uint8Array(256 * 3);
    for (var i = 0; i < 256; i++) {
      var v = Math.pow(i / 255, 1.7), j = 1;
      while (stops[j][0] < v) j++;
      var a = stops[j - 1], b = stops[j], t = (v - a[0]) / (b[0] - a[0]);
      for (var c = 0; c < 3; c++) res[3 * i + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * t;
    }
    return res;
  })();
  var line = null;

  function push() {
    row = (row + fall.height - 1) % fall.height;
    for (var x = 0; x < W; x++) {
      var i = Math.round(cols[x] * 255) * 3;
      line.data[4 * x] = RAMP[i]; line.data[4 * x + 1] = RAMP[i + 1]; line.data[4 * x + 2] = RAMP[i + 2]; line.data[4 * x + 3] = 255;
    }
    fctx.putImageData(line, 0, row);
  }

  // Linker und rechter Rand einer weißen Taste
  function whiteKey(m) {
    var i = m - LOW, c = m % 12, s = W / SEMIS;
    return [(m > LOW && BLACK[(c + 11) % 12] ? i - 0.5 : i) * s, (m < HIGH && BLACK[(c + 1) % 12] ? i + 1.5 : i + 1) * s];
  }
  // Welche Taste liegt an dieser Stelle? 0 = keine
  function keyAt(x, y) {
    if (y < H - KEYS || y > H || x < 0 || x >= W) return 0;
    var m = LOW + Math.floor(x / W * SEMIS);
    if (BLACK[m % 12] && y < H - KEYS * 0.4) return m;
    for (m = LOW; m <= HIGH; m++) if (!BLACK[m % 12] && x < whiteKey(m)[1]) return m;
    return HIGH;
  }

  function drawKeys(lit) {
    var y = H - KEYS, s = W / SEMIS, m, c;
    function glow(q) { return tint(q.color, 0.35 + 0.65 * q.v); }
    ctx.fillStyle = '#eef3f8';
    ctx.fillRect(0, y, W, KEYS);
    for (m in held) lit[m] = { v: 1, color: held[m].color };
    for (m = LOW; m <= HIGH; m++) {
      c = m % 12;
      if (BLACK[c]) continue;
      var edge = whiteKey(m), left = edge[0], right = edge[1];
      if (lit[m]) { ctx.fillStyle = glow(lit[m]); ctx.fillRect(left, y, right - left, KEYS); }
      ctx.fillStyle = 'rgba(20,33,46,.35)';
      ctx.fillRect(right - 0.5, y, 1, KEYS);
      if (c === 0) {
        ctx.fillStyle = '#3b4a59'; ctx.font = '600 ' + (W < 600 ? 9 : 11) + 'px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        if (right + 4 < W) ctx.fillText('C' + (m / 12 - 1), left + 2, H - 5);
      }
    }
    for (m = LOW; m <= HIGH; m++) if (BLACK[m % 12]) {
      ctx.fillStyle = '#14212e';
      ctx.fillRect((m - LOW) * s, y, s, KEYS * 0.6);
      if (lit[m]) { ctx.fillStyle = glow(lit[m]); ctx.fillRect((m - LOW) * s, y, s, KEYS * 0.6); }
    }
  }

  // ---------- Schwingungen, die aus den Tasten kommen ----------
  // Jede klingende Taste schickt ihre Sinuswelle nach oben, stark verlangsamt. Alle Wellen steigen gleich schnell,
  // deshalb gilt wie in echt: doppelte Frequenz = halbe Wellenlänge.
  var rising = {};      // { Kennung: { f, a, goal, color, label, main, turn } }
  var view = 'wellen';  // oder 'verlauf'

  function follow(dt) {
    var id;
    for (id in rising) rising[id].goal = 0;
    if (sound) sound.parts.forEach(function (p) {
      var m = Math.round(midi(p.f)), v = level(p.db), key = p.m && held[p.m];
      if (v < 0.12 || m < LOW || m > HIGH || p.k > ROWS) return;
      id = p.m ? 'taste' + p.m : mode === 'keys' ? 'oberton' + m : 'ton' + p.k;
      var q = rising[id] || (rising[id] = { a: 0, turn: 0 });
      q.f = p.f;
      q.goal = p.m ? 1 : Math.sqrt(Math.pow(10, (p.db - top) / 20)); // Wurzel, damit auch schwache Töne sichtbar bleiben
      q.main = p.m || (mode !== 'keys' && p.k === 1);
      q.color = key ? key.color : mode === 'keys' ? PALE : COLORS[p.k - 1];
      q.label = mode === 'keys' ? (p.m ? name(p.f) : '') : p.k + '×';
    });
    for (id in rising) {
      var r = rising[id];
      r.a += (r.goal - r.a) * Math.min(1, dt * 9);
      r.turn = (r.turn + dt * (W < 600 ? 75 : 105) / waveLength(r.f)) % 1;
      if (!r.goal && r.a < 0.03) delete rising[id];
    }
  }
  function waveLength(f) { return 82 * (H - KEYS) / f; } // Pixel; bei 220 Hz passen knapp drei Wellen ins Bild

  function renderWaves() {
    var base = H - KEYS, lit = {}, lastX = -100, all = Object.keys(rising).map(function (id) { return rising[id]; });
    ctx.fillStyle = 'rgb(7,18,32)'; ctx.fillRect(0, 0, W, H);
    all.sort(function (a, b) { return (a.main ? 1 : 0) - (b.main ? 1 : 0) || a.f - b.f; });
    all.forEach(function (q) {
      var m = Math.round(midi(q.f)), x = (m - LOW + 0.5) / SEMIS * W, len = waveLength(q.f), wide = Math.min(W < 600 ? 13 : 30, len * 0.42) * q.a;
      if (!BLACK[m % 12]) { var e = whiteKey(m); x = (e[0] + e[1]) / 2; }
      lit[m] = { v: q.main ? 1 : q.a, color: q.color };
      ctx.beginPath();
      for (var y = 0; y <= base; y += 1.5) { // y = Höhe über der Taste
        var px = x + wide * Math.min(1, y / 46) * Math.sin(2 * Math.PI * (q.turn - y / len));
        if (y) ctx.lineTo(px, base - y); else ctx.moveTo(px, base);
      }
      ctx.lineJoin = 'round';
      if (q.main) { ctx.strokeStyle = tint(q.color, 0.2); ctx.lineWidth = 10; ctx.stroke(); }
      ctx.strokeStyle = tint(q.color, q.main ? 1 : 0.4 + 0.5 * q.a); ctx.lineWidth = q.main ? 3.4 : 2; ctx.stroke();
      q.x = x;
    });
    var fade = ctx.createLinearGradient(0, 0, 0, base * 0.3);
    fade.addColorStop(0, 'rgba(7,18,32,1)'); fade.addColorStop(1, 'rgba(7,18,32,0)');
    ctx.fillStyle = fade; ctx.fillRect(0, 0, W, base * 0.3);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    all.sort(function (a, b) { return a.f - b.f; }).forEach(function (q) {
      if (!q.label || q.a < 0.1 || q.x - lastX < 27) return;
      ctx.font = '700 ' + (q.main ? 14 : 12) + 'px Inter, sans-serif';
      var w = ctx.measureText(q.label).width + 8;
      ctx.fillStyle = 'rgba(7,18,32,.85)'; ctx.fillRect(q.x - w / 2, base - 22, w, 18);
      ctx.fillStyle = tint(q.color, 1); ctx.fillText(q.label, Math.max(w / 2, Math.min(W - w / 2, q.x)), base - 12);
      lastX = q.x;
    });
    drawKeys(lit);
  }

  function render() {
    if (!W) return;
    if (view === 'wellen') { renderWaves(); return; }
    var base = H - KEYS, room = SPEC - 30, x;
    // Verlauf: neueste Zeile direkt über der Kurve, ältere wandern nach oben
    ctx.fillStyle = 'rgb(7,18,32)';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, FALL);
    ctx.scale(1, -1);
    ctx.drawImage(fall, 0, row, W, fall.height - row, 0, 0, W, fall.height - row);
    if (row) ctx.drawImage(fall, 0, 0, W, row, 0, fall.height - row, W, row);
    ctx.restore();
    var fade = ctx.createLinearGradient(0, 0, 0, FALL * 0.45);
    fade.addColorStop(0, 'rgba(7,18,32,.92)'); fade.addColorStop(1, 'rgba(7,18,32,0)');
    ctx.fillStyle = fade; ctx.fillRect(0, 0, W, FALL * 0.45);

    ctx.fillStyle = 'rgba(200,222,243,.75)'; ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    if (started) ctx.fillText('↑ ' + T.past, W - 10, FALL - 9);

    // Kurve: wie stark ist welche Frequenz gerade?
    ctx.fillStyle = '#0a1c30'; ctx.fillRect(0, FALL, W, SPEC);
    ctx.fillStyle = 'rgba(200,222,243,.16)'; ctx.fillRect(0, FALL, W, 1);
    ctx.beginPath(); ctx.moveTo(0, base);
    for (x = 0; x < W; x++) ctx.lineTo(x, base - curve[x] * room);
    ctx.lineTo(W, base); ctx.closePath();
    var fill = ctx.createLinearGradient(0, base - room, 0, base);
    fill.addColorStop(0, 'rgba(125,184,236,.75)'); fill.addColorStop(1, 'rgba(47,127,193,.12)');
    ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath();
    for (x = 0; x < W; x++) if (x) ctx.lineTo(x, base - curve[x] * room); else ctx.moveTo(x, base - curve[x] * room);
    ctx.strokeStyle = '#a9d2f5'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();

    // Jeder Ton in seiner Farbe, mit dem Vielfachen beschriftet
    var lit = {}, lastX = -100;
    if (sound) sound.parts.forEach(function (p) {
      var v = level(p.db), px = xOf(p.f), m = Math.round(midi(p.f)), first = p.k === 1;
      if (v < 0.12 || m < LOW || m > HIGH || px < 0 || px > W) return;
      var color = p.m && held[p.m] ? held[p.m].color : mode === 'keys' ? PALE : COLORS[p.k - 1] || PALE;
      if (!lit[m] || lit[m].v < v) lit[m] = { v: v, color: color };
      var py = base - Math.max(curve[Math.min(W - 1, Math.floor(px))], v) * room;
      ctx.strokeStyle = tint(color, first ? 0.9 : 0.5); ctx.lineWidth = first ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, base); ctx.stroke();
      ctx.fillStyle = tint(color, 1);
      ctx.beginPath(); ctx.arc(px, py, first ? 5 : 3.2, 0, 2 * Math.PI); ctx.fill();
      if ((p.k || p.m) && px - lastX > (p.m && sound.tones ? 30 : p.k < 10 ? 24 : 32)) {
        ctx.font = '700 ' + (first ? 15 : 13) + 'px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(sound.tones ? name(p.f) : p.k + '×', Math.max(12, Math.min(W - 12, px)), py - 9);
        lastX = px;
      }
    });
    drawKeys(lit);
  }

  // ---------- Anzeige daneben ----------
  var cells = [];
  (function () {
    for (var k = 1; k <= ROWS; k++) {
      var li = document.createElement('li'), r = {};
      ['calc', 'tone', 'bar'].forEach(function (c) { r[c] = document.createElement('span'); r[c].className = 'st-' + c; li.appendChild(r[c]); });
      r.fill = document.createElement('i');
      r.bar.appendChild(r.fill);
      r.calc.textContent = k + ' · f';
      r.tone.textContent = '–';
      list.appendChild(li);
      cells.push(r);
    }
  })();

  // Bei Stille bleibt der letzte Ton stehen, nur blasser
  function show() {
    hud.classList.toggle('old', !sound);
    list.classList.toggle('old', !sound);
    if (mode === 'keys') hud.hidden = !heldKeys().length;
    if (!sound) return;
    if (mode !== 'keys') updateWaves();
    hud.hidden = false;
    hud.classList.toggle('many', !!sound.tones);
    if (sound.tones) { // Akkord: eine Zeile pro Taste
      hudNote.textContent = sound.tones.map(function (t) { return name(t.f); }).join(' ');
      hudHz.textContent = '';
      cells.forEach(function (r, i) {
        var t = sound.tones[i];
        r.calc.textContent = t ? T.keyOn + (i + 1) + ': ' + Math.round(t.f) + ' Hz' : '–';
        r.tone.textContent = t ? name(t.f) : '–';
        r.fill.style.width = t ? Math.round(100 * level(t.db)) + '%' : '0';
        if (t && held[t.m]) r.fill.style.background = tint(held[t.m].color, 1);
      });
      list.classList.add('chord');
      return;
    }
    list.classList.remove('chord');
    var f = Math.round(sound.f);
    hudNote.textContent = name(sound.f);
    hudHz.textContent = f + ' Hz';
    cells.forEach(function (r, i) {
      var k = i + 1, p = sound.parts[k], v = p ? level(p.db) : 0;
      r.calc.textContent = k + ' · ' + f + ' Hz = ' + k * f + ' Hz';
      r.tone.textContent = name(k * sound.f);
      r.fill.style.width = Math.round(100 * v) + '%';
      r.fill.style.background = tint(COLORS[i], 1);
    });
  }

  // ---------- Schwingungsbild ----------
  // Alle Töne in einem Achsenkreuz übereinander, darüber in Weiß die Summe.
  var wc = $('st-waves'), wx = wc.getContext('2d'), sumText = $('st-sum'), more = $('st-n'), moreOut = $('st-nout'), moreRow = $('st-nrow');
  var VW = 0, VH = 0, LEFT = 10, cursor = 0.13;
  // Startbild: ein erfundener Klang auf A3 mit schwächer werdenden Obertönen
  var tones = { f: 220, keys: false, list: [1, 0.55, 0.4, 0.28, 0.2, 0.15, 0.1, 0.08].map(function (a, i) { return { f: 220 * (i + 1), re: a, im: 0, color: COLORS[i] }; }) };

  // Stärke und Startlage (Phase) der Schwingung mit Frequenz f, gemessen am echten Signal
  function measure(f) {
    var rate = audio.sampleRate, n = Math.min(wave.length, Math.round(rate * 0.085)), from = wave.length - n, c = 0, s = 0, w = 2 * Math.PI * f / rate;
    for (var i = 0; i < n; i++) {
      var x = wave[from + i] * (1 - Math.cos(2 * Math.PI * i / n)), a = w * (i - n / 2);
      c += x * Math.cos(a); s += x * Math.sin(a);
    }
    return { a: 2 * Math.hypot(c, s) / n, p: Math.atan2(c, s) };
  }

  function updateWaves() {
    var res = [], k;
    if (mode === 'keys') heldKeys().forEach(function (m) { res.push({ f: hertz(m), re: 1, im: 0, color: held[m].color }); });
    else {
      var m = [], max = 0;
      for (k = 1; k <= ROWS; k++) { m.push(measure(k * sound.f)); max = Math.max(max, m[k - 1].a); }
      if (!max) return;
      // Zeit so verschieben, dass der Grundton bei 0 beginnt. Sonst würde das Bild ständig durchlaufen.
      m.forEach(function (q, i) { var p = q.p - (i + 1) * m[0].p, a = q.a / max; res.push({ f: (i + 1) * sound.f, re: a * Math.cos(p), im: a * Math.sin(p), color: COLORS[i] }); });
      if (tones.live && tones.list.length === ROWS && Math.abs(tones.f / sound.f - 1) < 0.04) res.forEach(function (q, i) { q.re = (q.re + tones.list[i].re) / 2; q.im = (q.im + tones.list[i].im) / 2; });
    }
    tones = { f: mode === 'keys' ? (res.length ? res[0].f : 0) : sound.f, keys: mode === 'keys', live: mode !== 'keys', list: res };
    drawWaves();
  }

  function number(v) { var s = Math.abs(v).toFixed(2); return EN ? s : s.replace('.', ','); }

  function drawWaves() {
    if (!VW) return;
    var list = tones.keys ? tones.list : tones.list.slice(0, +more.value), n = list.length, small = VW < 600;
    moreRow.hidden = tones.keys;
    $('st-only').hidden = !tones.keys;
    moreOut.textContent = more.value;
    wx.fillStyle = '#0a1c30'; wx.fillRect(0, 0, VW, VH);
    if (!n) {
      wx.fillStyle = '#c9d9e8'; wx.font = '600 ' + (small ? 14 : 16) + 'px Inter, sans-serif'; wx.textAlign = 'center'; wx.textBaseline = 'middle';
      wx.fillText(T.empty, VW / 2, VH / 2);
      sumText.textContent = T.more;
      return;
    }

    // Legende oben, bricht am Handy in mehrere Zeilen um
    var lx = 12, ly = 17;
    function legend(text, color, thick) {
      wx.font = '700 ' + (small ? 12 : 14) + 'px Inter, sans-serif';
      var w = wx.measureText(text).width + 24;
      if (lx + w > VW - 8) { lx = 12; ly += 19; }
      wx.strokeStyle = color; wx.lineWidth = thick; wx.lineCap = 'round';
      wx.beginPath(); wx.moveTo(lx, ly); wx.lineTo(lx + 14, ly); wx.stroke(); wx.lineCap = 'butt';
      wx.fillStyle = color; wx.textAlign = 'left'; wx.textBaseline = 'middle'; wx.fillText(text, lx + 20, ly + 1);
      lx += w + (small ? 8 : 14);
    }
    list.forEach(function (q, j) { legend((tones.keys ? '' : (j + 1) + '× ') + name(q.f) + (small && n > 4 ? '' : ' ' + Math.round(tones.keys ? q.f : (j + 1) * Math.round(tones.f)) + ' Hz'), tint(q.color, 1), 3); });
    if (n > 1) legend(T.sum, '#fff', 5);

    var foot = tones.keys ? 10 : 30, head = ly + 14, x0 = LEFT, width = VW - LEFT - 10, mid = (head + VH - foot) / 2, half = (VH - foot - head) / 2 - 3;
    var span = (tones.keys && n > 1 ? 3 : 2) / tones.f, x, i;
    function value(q, u) { var a = 2 * Math.PI * q.f * u * span; return q.re * Math.sin(a) + q.im * Math.cos(a); }
    function total(u) { var t = 0; for (var j = 0; j < n; j++) t += value(list[j], u); return t; }
    var max = 0;
    list.forEach(function (q) { max = Math.max(max, Math.hypot(q.re, q.im)); });
    for (x = 0; x <= width; x++) max = Math.max(max, Math.abs(total(x / width)));
    var unit = half / (max || 1);

    // Eine Schwingung vom Grundton: danach wiederholt sich alles
    if (!tones.keys) for (i = 0; i <= 2; i++) {
      wx.strokeStyle = 'rgba(255,196,107,.45)'; wx.lineWidth = 1; wx.setLineDash([4, 5]);
      wx.beginPath(); wx.moveTo(x0 + i * width / 2, head); wx.lineTo(x0 + i * width / 2, VH - foot); wx.stroke(); wx.setLineDash([]);
    }
    wx.strokeStyle = 'rgba(200,222,243,.35)'; wx.lineWidth = 1;
    wx.beginPath(); wx.moveTo(x0, mid); wx.lineTo(x0 + width, mid); wx.stroke();
    function curveAt(get, color, thick) {
      wx.beginPath();
      for (var px = 0; px <= width; px += 0.5) { var y = mid - get(px / width) * unit; if (px) wx.lineTo(x0 + px, y); else wx.moveTo(x0, y); }
      wx.strokeStyle = color; wx.lineWidth = thick; wx.lineJoin = 'round'; wx.stroke();
    }
    var cx = Math.round(cursor * width), terms = [], sum = 0, dots = [];
    list.forEach(function (q) {
      var v = value(q, cx / width);
      curveAt(function (u) { return value(q, u); }, tint(q.color, 0.95), 2.2);
      dots.push([mid - v * unit, tint(q.color, 1)]);
      v = Math.round(v * 100) / 100; terms.push(v); sum += v;
    });
    if (n > 1) {
      curveAt(total, 'rgba(10,28,48,.8)', 8); // dunkler Rand, damit die Summe obenauf liegt
      curveAt(total, '#fff', 4);
      dots.push([mid - total(cx / width) * unit, '#fff']);
    }

    // Verschiebbare Linie
    wx.strokeStyle = 'rgba(255,255,255,.7)'; wx.lineWidth = 1.5;
    wx.beginPath(); wx.moveTo(x0 + cx, head); wx.lineTo(x0 + cx, VH - foot); wx.stroke();
    dots.forEach(function (d) { wx.beginPath(); wx.arc(x0 + cx, d[0], 5.5, 0, 2 * Math.PI); wx.fillStyle = d[1]; wx.fill(); wx.strokeStyle = '#071220'; wx.lineWidth = 1.5; wx.stroke(); });
    if (!tones.keys) {
      var ms = (1000 / tones.f).toFixed(1);
      wx.strokeStyle = '#ffc46b'; wx.fillStyle = '#ffc46b'; wx.lineWidth = 1.5;
      wx.beginPath(); wx.moveTo(x0, VH - foot + 7); wx.lineTo(x0 + width / 2, VH - foot + 7); wx.stroke();
      [0, 0.5].forEach(function (u) { wx.beginPath(); wx.moveTo(x0 + u * width, VH - foot + 3); wx.lineTo(x0 + u * width, VH - foot + 11); wx.stroke(); });
      wx.font = '600 ' + (small ? 11 : 13) + 'px Inter, sans-serif'; wx.textAlign = 'left'; wx.textBaseline = 'alphabetic';
      wx.fillText(T.period.replace('{t}', EN ? ms : ms.replace('.', ',')), x0, VH - 6);
    }
    // Rechnung in den Farben der Kurven
    sumText.textContent = n > 1 ? T.at : tones.keys ? T.more : '';
    if (n > 1) {
      terms.forEach(function (v, j) {
        var s = document.createElement('span'), sign = v < 0 ? '−' : j ? '+' : '';
        s.textContent = (j ? ' ' : '') + sign + (j ? ' ' : '') + number(v);
        s.style.setProperty('--c', tint(list[j].color, 1));
        sumText.appendChild(s);
      });
      sumText.appendChild(document.createTextNode(' = ' + (sum < -0.004 ? '−' : '') + number(sum)));
    }
  }

  function sizeWaves() {
    updateFit();
    var b = wc.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(b.width), h = Math.round(b.height);
    if (!w || (w === VW && h === VH)) return;
    VW = w; VH = h;
    wc.width = Math.round(w * d); wc.height = Math.round(h * d);
    wx.setTransform(d, 0, 0, d, 0, 0);
    drawWaves();
  }
  function moveLine(ev) {
    var b = wc.getBoundingClientRect();
    cursor = Math.max(0, Math.min(1, (ev.clientX - b.left - LEFT) / (VW - LEFT - 10)));
    drawWaves();
  }
  wc.addEventListener('pointermove', moveLine);
  wc.addEventListener('pointerdown', moveLine);
  more.addEventListener('input', drawWaves);
  wc.setAttribute('aria-label', T.wavesAlt);

  function setHint(text) { if (hint.textContent !== text) hint.textContent = text; hint.hidden = !text; }

  // ---------- Ablauf ----------
  function frame(now) {
    raf = 0;
    if (!moving()) return;
    var dt = last ? Math.min((now - last) / 1000, 0.1) : 0, x;
    last = now;
    analyse(dt);
    for (x = 0; x < W; x++) curve[x] = Math.max(cols[x], curve[x] - 2.2 * dt);
    follow(dt);
    due += dt * SPEED;
    while (due >= 1) { push(); due--; }
    render();
    if (now - listed > 120) { show(); listed = now; }
    if (mode === 'mic') {
      silent = sound ? 0 : silent + dt;
      if (sound) heardOnce = true;
      setHint(silent > 5 ? T.quiet : heardOnce ? '' : T.listen);
    }
    // Alle Tasten losgelassen: kurz ausklingen lassen, dann bleibt das Bild stehen
    if (mode === 'keys') {
      silent = heldKeys().length ? 0 : silent + dt;
      if (silent > 0.8) { stop(); ui(); return; }
    }
    raf = requestAnimationFrame(frame);
  }
  var heardOnce = false;
  function moving() { return !paused && (mode === 'mic' || mode === 'demo' || mode === 'keys'); }
  function kick() { last = 0; if (moving() && !raf) raf = requestAnimationFrame(frame); }

  function ui() {
    intro.hidden = started;
    $('st-btns').hidden = !started;
    goText.textContent = mode === 'wait' ? T.wait : T.on;
    bMic.textContent = mode === 'mic' ? T.off : mode === 'wait' ? T.wait : T.on;
    bOff.hidden = mode !== 'mic';
    updateFit();
    bMic.disabled = bGo.disabled = mode === 'wait';
    bPause.disabled = mode === 'idle' || mode === 'wait';
    bFree.hidden = !heldKeys().length;
    strip.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', held[b.getAttribute('data-key')] ? 'true' : 'false'); if (held[b.getAttribute('data-key')]) b.style.setProperty('--c', tint(held[b.getAttribute('data-key')].color, 1)); });
    bPause.textContent = paused ? T.play : T.pause;
    chips.forEach(function (b) { b.setAttribute('aria-pressed', mode === 'demo' && demo && demo.id === b.getAttribute('data-sound') ? 'true' : 'false'); });
  }
  var started = false;

  function prepare() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) { msg.textContent = T.noAudio; return false; }
    if (!audio) {
      audio = new A();
      analyser = audio.createAnalyser();
      analyser.fftSize = audio.sampleRate > 50000 ? 16384 : 8192;
      analyser.smoothingTimeConstant = 0;
      freq = new Float32Array(analyser.frequencyBinCount);
      wave = new Float32Array(analyser.fftSize);
    }
    // iPhone: muss direkt beim Antippen passieren
    if (audio.state !== 'running') audio.resume();
    return true;
  }

  // Alles aus. Das Bild bleibt stehen.
  function stop() {
    ticket++;
    if (source) { source.disconnect(); source = null; }
    if (stream) { stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); stream = null; }
    if (demo) {
      var g = demo.gain.gain, now = audio.currentTime;
      clearTimeout(demo.timer);
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + 0.06);
      demo.osc.stop(now + 0.08);
      demo = null;
    }
    heldKeys().forEach(release);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    mode = 'idle';
    paused = false;
    setHint('');
  }

  // Neuer Start: Startbild weg, Messwerte zurücksetzen
  function begin(m) {
    if (!started) { started = true; clear(); }
    mode = m;
    paused = false;
    top = -60; noise = 0.002; recent = []; sound = null; rising = {}; silent = 0; frames = 0; heardOnce = false;
    curve.fill(0);
    ui();
    kick();
  }

  function micOn() {
    if (!prepare()) return;
    stop();
    msg.textContent = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = T.old; ui(); return; }
    var mine = ticket;
    mode = 'wait';
    ui();
    // Die Filter fürs Telefonieren würden Pfeifen und Obertöne wegrechnen
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, voiceIsolation: false } }).then(function (s) {
      if (mine !== ticket) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      source = audio.createMediaStreamSource(s);
      // Brummen und Trittschall unter der tiefsten Stimme wegfiltern
      var low = audio.createBiquadFilter(), low2 = audio.createBiquadFilter();
      low.type = low2.type = 'highpass'; low.frequency.value = low2.frequency.value = 70;
      source.connect(low); low.connect(low2); low2.connect(analyser);
      s.getAudioTracks()[0].onended = function () { stop(); msg.textContent = T.lost; ui(); };
      if (audio.state !== 'running') audio.resume();
      begin('mic');
    }).catch(function (e) {
      if (mine !== ticket) return;
      stop();
      var n = e && e.name;
      msg.textContent = n === 'NotAllowedError' || n === 'SecurityError' ? T.denied : n === 'NotFoundError' || n === 'OverconstrainedError' ? T.none : T.busy;
      ui();
    });
  }
  function micOff() { stop(); msg.textContent = T.offMsg; ui(); }

  // Beispielklänge: Stärke der Obertöne 1, 2, 3, …
  function bump(f, at, width) { return Math.exp(-Math.pow((f - at) / width, 2)); }
  var SOUNDS = {
    gabel: { f: 440, amp: function (k) { return k === 1 ? 1 : 0; } },
    pfeifen: { f: 1000, slide: [1000, 1500, 1200, 2000, 1000], amp: function (k) { return k === 1 ? 1 : k === 2 ? 0.02 : 0; } },
    geige: { f: 220, wobble: 5, amp: function (k) { return 1 / k; } },
    // Vokale: Mund und Rachen verstärken bestimmte Frequenzbereiche (Formanten)
    aaa: { f: 220, wobble: 3, amp: function (k, f) { return (0.12 + bump(f, 800, 260) * 2.2 + bump(f, 1200, 260) * 1.6 + bump(f, 2700, 400) * 0.8) / k; } },
    iii: { f: 220, wobble: 3, amp: function (k, f) { return (0.03 + bump(f, 280, 150) * 1.6 + bump(f, 2300, 350) * 2.4 + bump(f, 3100, 400) * 2) / k; } }
  };

  function play(id) {
    if (!prepare()) return;
    stop();
    msg.textContent = '';
    var s = SOUNDS[id], now = audio.currentTime + 0.03, n = Math.min(40, Math.floor(12000 / s.f)), im = new Float32Array(n + 1), k;
    for (k = 1; k <= n; k++) im[k] = s.amp(k, k * s.f);
    var osc = audio.createOscillator(), gain = audio.createGain();
    osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(n + 1), im));
    osc.frequency.setValueAtTime(s.f, now);
    if (s.slide) s.slide.forEach(function (f, i) { if (i) osc.frequency.linearRampToValueAtTime(f, now + DEMO * i / (s.slide.length - 1)); });
    if (s.wobble) for (k = 1; k <= DEMO * 40; k++) osc.frequency.linearRampToValueAtTime(s.f + s.wobble * Math.min(1, k / 60, (DEMO * 40 - k) / 40) * Math.sin(2 * Math.PI * 5 * k / 40), now + k / 40);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    osc.connect(gain);
    gain.connect(analyser);
    gain.connect(audio.destination);
    osc.start(now);
    source = gain;
    demo = { id: id, osc: osc, gain: gain, timer: 0 };
    osc.onended = function () { gain.disconnect(); };
    wait(DEMO);
    begin('demo');
  }
  // ---------- Tasten spielen ----------
  // Ein Klick drückt die Taste, der nächste lässt sie los. So klingen auch mit der Maus mehrere zugleich.
  function toggle(m) {
    if (held[m]) { if (paused) resume(); release(m); after(); return; }
    if (heldKeys().length >= MAX_KEYS) { msg.textContent = T.full; return; }
    if (!prepare()) return;
    if (mode !== 'keys') {
      var hadMic = mode === 'mic' || mode === 'wait';
      stop();
      msg.textContent = hadMic ? T.offKeys : '';
      begin('keys');
    } else msg.textContent = '';
    if (paused) resume();
    if (!bus) { bus = audio.createGain(); bus.gain.value = 0.15; bus.connect(analyser); bus.connect(audio.destination); }
    var osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(KEY_TONE.length), new Float32Array(KEY_TONE)));
    osc.frequency.value = hertz(m);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.02);
    osc.connect(gain); gain.connect(bus);
    osc.onended = function () { gain.disconnect(); };
    osc.start(now);
    var used = heldKeys().map(function (k) { return held[k].color; });
    held[m] = { osc: osc, gain: gain, color: COLORS.filter(function (c) { return used.indexOf(c) < 0; })[0] };
    after();
  }
  function release(m) {
    var h = held[m], now = audio.currentTime;
    delete held[m];
    h.gain.gain.cancelScheduledValues(now);
    h.gain.gain.setTargetAtTime(0, now, 0.04);
    h.osc.stop(now + 0.4);
  }
  // Je mehr Tasten, desto leiser jede einzelne, sonst übersteuert es
  function after() {
    bus.gain.setTargetAtTime(0.15 / Math.sqrt(Math.max(1, heldKeys().length)), audio.currentTime, 0.02);
    ui();
    updateWaves();
    render();
    kick();
  }
  function resume() { paused = false; audio.resume(); }

  function wait(sec) {
    demo.end = audio.currentTime + sec;
    demo.timer = setTimeout(function () { show(); stopDemo(); }, sec * 1000);
  }
  function stopDemo() { stop(); ui(); }

  // ---------- Passen die Töne zusammen? ----------
  var fit = $('st-fit'), chordChips = document.querySelectorAll('[data-chord]');
  var GREEN = '#5fd38d', RED = '#ff6b6b';
  // Einfache Verhältnisse für 0 bis 11 Halbtöne. Ein Klavier trifft sie fast, aber nicht ganz genau.
  var RATIOS = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [7, 5], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8]];
  var SHOWN = 16;       // so viele Schwingungen vom tiefsten Ton zeigt das Muster
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  // Verhältnis aller Tasten in ganzen Zahlen, z. B. [4, 5, 6]
  function ratio(keys) {
    var parts = keys.map(function (m) { var d = m - keys[0], q = RATIOS[d % 12]; return [q[0] * Math.pow(2, Math.floor(d / 12)), q[1]]; });
    var base = parts.reduce(function (a, q) { return a * q[1] / gcd(a, q[1]); }, 1);
    var whole = parts.map(function (q) { return q[0] * base / q[1]; }), g = whole.reduce(gcd);
    return whole.map(function (v) { return v / g; });
  }

  // Reibung zweier Sinustöne nach Plomp, Levelt und Sethares: 0 = gar keine, 1 = am stärksten.
  // Ganz nah beieinander schweben sie nur langsam, weit auseinander hört das Ohr sie getrennt.
  function rub(f, g) {
    var d = 0.24 / (0.0207 * Math.min(f, g) + 18.96) * Math.abs(f - g);
    return (Math.exp(-3.5 * d) - Math.exp(-5.75 * d)) / 0.18;
  }
  // Reibung zweier Klänge samt Obertönen
  function friction(f, g) {
    var sum = 0;
    for (var i = 1; i < KEY_TONE.length; i++) for (var k = 1; k < KEY_TONE.length; k++) sum += KEY_TONE[i] * KEY_TONE[k] * rub(i * f, k * g);
    return sum;
  }
  var FULL = friction(hertz(60), hertz(61)); // 100 % = C4 und Cis4 zusammen

  // Zeichenfläche passend zur Breite vorbereiten
  function board(id, h) {
    var c = $(id), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(c.parentNode.clientWidth), g = c.getContext('2d');
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.fillStyle = '#0a1c30'; g.fillRect(0, 0, w, h);
    g.lineJoin = 'round'; g.textBaseline = 'middle';
    return { g: g, w: w, h: h };
  }
  function font(g, size, weight) { g.font = (weight || 700) + ' ' + size + 'px Inter, sans-serif'; }

  // 1. Summe über 16 Schwingungen des tiefsten Tons, jede Wiederholung bekommt einen Streifen
  function drawPattern(keys, low) {
    var b = board('st-pattern', 150), g = b.g, x0 = 8, width = b.w - 16, mid = 75, x, i;
    if (low < SHOWN) for (i = 0; i * low < SHOWN; i++) {
      var a = x0 + width * i * low / SHOWN, e = Math.min(x0 + width, a + width * low / SHOWN);
      g.fillStyle = i % 2 ? 'rgba(95,211,141,.07)' : 'rgba(95,211,141,.2)'; g.fillRect(a, 0, e - a, b.h);
      g.fillStyle = GREEN; g.fillRect(a, 0, 1.5, b.h);
      font(g, 12); g.textAlign = 'left';
      if (e - a > 18) g.fillText(i + 1, a + 6, 11);
    }
    g.strokeStyle = 'rgba(200,222,243,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, mid); g.lineTo(x0 + width, mid); g.stroke();
    var f0 = hertz(keys[0]), fs = keys.map(function (m) { return hertz(m) / f0; });
    g.beginPath();
    for (x = 0; x <= width; x += 0.5) {
      var s = 0;
      for (i = 0; i < fs.length; i++) s += Math.sin(2 * Math.PI * fs[i] * SHOWN * x / width);
      var y = mid - s / fs.length * 54;
      if (x) g.lineTo(x0 + x, y); else g.moveTo(x0, y);
    }
    g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke();
  }

  // 2. Obertöne jeder Taste auf einer Linie: grün = treffen sich, rot = knapp daneben
  function drawOvertones(keys) {
    var rowH = keys.length > 4 ? 26 : 38, b = board('st-over', 16 + rowH * keys.length), g = b.g, f0 = hertz(keys[0]), top = hertz(keys[keys.length - 1]) * 6.4;
    var left = 46, good = 0, bad = 0;
    function px(f) { return left + 10 + (b.w - left - 26) * Math.log(f / f0) / Math.log(top / f0); }
    function py(r) { return b.h - 8 - rowH * (r + 0.5); }
    keys.forEach(function (m, r) { g.fillStyle = 'rgba(200,222,243,.2)'; g.fillRect(left, py(r), b.w - left - 8, 1); });
    for (var r = 0; r < keys.length; r++) for (var q = r + 1; q < keys.length; q++) for (var i = 1; i <= 6; i++) for (var k = 1; k <= 6; k++) {
      var f = i * hertz(keys[r]), h = k * hertz(keys[q]), cents = Math.abs(1200 * Math.log(f / h) / Math.LN2), match = cents < 20;
      if (!match && (cents > 320 || rub(f, h) < 0.6)) continue;
      if (match) good++; else bad++;
      g.strokeStyle = match ? GREEN : RED; g.lineWidth = match ? 4 : 2;
      g.beginPath(); g.moveTo(px(f), py(r)); g.lineTo(px(h), py(q)); g.stroke();
    }
    keys.forEach(function (m, r) {
      font(g, 13); g.textAlign = 'left'; g.fillStyle = tint(held[m].color, 1); g.fillText(name(hertz(m)), 8, py(r));
      for (var i = 1; i <= 6; i++) {
        g.beginPath(); g.arc(px(i * hertz(m)), py(r), keys.length > 4 || b.w < 420 ? 7.5 : 9, 0, 2 * Math.PI); g.fillStyle = tint(held[m].color, 1); g.fill();
        g.fillStyle = '#071220'; font(g, 11, 800); g.textAlign = 'center'; g.fillText(i, px(i * hertz(m)), py(r) + 0.5);
      }
    });
    return [good, bad];
  }

  // 3. Reibung des tiefsten Tons mit jedem möglichen zweiten Ton
  function drawFriction(keys) {
    var b = board('st-rub', 190), g = b.g, f0 = hertz(keys[0]), far = keys[keys.length - 1] - keys[0] > 12 ? 24 : 12, x0 = 12, width = b.w - 24, base = b.h - 26, max = 0, ys = [], x;
    for (x = 0; x <= width; x++) { var v = friction(f0, f0 * Math.pow(2, (x / width * (far + 0.5)) / 12)); ys.push(v); max = Math.max(max, v); }
    function y(v) { return base - v / max * (base - 34); }
    g.beginPath(); g.moveTo(x0, base); ys.forEach(function (v, i) { g.lineTo(x0 + i, y(v)); }); g.lineTo(x0 + width, base); g.closePath();
    var fill = g.createLinearGradient(0, 30, 0, base); fill.addColorStop(0, 'rgba(255,107,107,.6)'); fill.addColorStop(1, 'rgba(95,211,141,.15)'); g.fillStyle = fill; g.fill();
    g.beginPath(); ys.forEach(function (v, i) { if (i) g.lineTo(x0 + i, y(v)); else g.moveTo(x0, y(v)); }); g.strokeStyle = '#ffb3b3'; g.lineWidth = 2; g.stroke();
    for (var s = 0; s <= far; s++) {
      var m = keys[0] + s, px = x0 + width * s / (far + 0.5), on = held[m], black = BLACK[m % 12];
      if (on || !black || (width / far > 40)) {
        g.fillStyle = on ? tint(on.color, 1) : '#9fb4c8'; font(g, on ? 13 : 11, on ? 800 : 600); g.textAlign = s ? 'center' : 'left'; g.fillText(name(hertz(m)).replace(/\d/, ''), s ? px : px - 6, base + 14);
      }
      if (on && s) {
        var top = y(ys[Math.round(width * s / (far + 0.5))]);
        g.strokeStyle = tint(on.color, 1); g.lineWidth = 2; g.beginPath(); g.moveTo(px, base); g.lineTo(px, top); g.stroke();
        g.fillStyle = tint(on.color, 1); g.beginPath(); g.arc(px, top, 6, 0, 2 * Math.PI); g.fill();
        font(g, 13); g.strokeStyle = '#0a1c30'; g.lineWidth = 5;
        var label = ratio([keys[0], m]).join(':'), lx = Math.min(px, b.w - 24), ly = top - 20;
        g.strokeText(label, lx, ly); g.fillText(label, lx, ly);
      }
    }
  }

  // Name des Dreiklangs oder Abstands
  function chordName(keys) {
    var set = {}, tone, kinds = { '0,4,7': 'dur', '0,3,7': 'moll', '0,3,6': 'dim', '0,4,8': 'aug' }, res = null;
    if (keys.length === 2) {
      var gap = keys[1] - keys[0], oct = Math.floor((gap - 1) / 12);
      return { text: T.steps[gap - 12 * oct] + (oct ? ' + ' + (oct > 1 ? oct + ' ' + T.octaves : T.steps[12]) : '') };
    }
    keys.forEach(function (m) { set[m % 12] = 1; });
    for (tone in set) {
      var kind = kinds[Object.keys(set).map(function (c) { return (c - tone + 12) % 12; }).sort(function (a, b) { return a - b; }).join()];
      if (kind && (!res || +tone === keys[0] % 12)) res = { kind: kind, text: T[kind].replace('{t}', T.names[tone]) };
    }
    return res || { text: '' };
  }

  function updateFit() {
    var keys = heldKeys();
    chordChips.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-chord') === keys.join() ? 'true' : 'false'); });
    fit.hidden = keys.length < 2;
    if (fit.hidden) return;
    var q = ratio(keys), low = q[0], what = chordName(keys), sum = 0, pairs = 0;
    for (var i = 0; i < keys.length; i++) for (var k = i + 1; k < keys.length; k++) { sum += friction(hertz(keys[i]), hertz(keys[k])); pairs++; }
    var part = Math.round(100 * sum / pairs / FULL), names = keys.map(function (m) { return name(hertz(m)); });
    $('st-verdict').textContent = (what.text ? what.text + ': ' : '') + names.join(' : ') + (q[q.length - 1] < 100 ? ' ≈ ' + q.join(' : ') : '');
    drawPattern(keys, low);
    $('st-pattern-t').textContent = low >= SHOWN ? T.noRepeat : (low === 1 ? T.repeat1 : low < 8 ? T.repeat : T.repeatLong).replace('{n}', low).replace('{t}', names[0]);
    var hits = drawOvertones(keys);
    $('st-over-t').textContent = T.hits.replace('{g}', hits[0]).replace('{b}', hits[1]);
    drawFriction(keys);
    $('st-rub-t').textContent = (part < 20 ? T.rub0 : part < 65 ? T.rub1 : T.rub2).replace('{p}', part) + (keys.length > 2 ? ' ' + T.rubAvg : '');
    $('st-bar').style.width = Math.min(100, part) + '%';
    var mood = what.kind === 'dur' ? T.moodDur : what.kind === 'moll' ? T.moodMoll : '';
    $('st-mood').textContent = mood; $('st-mood').hidden = !mood;
  }

  // Knöpfe zum Vergleichen: genau diese Tasten drücken
  function press(keys) {
    var now = heldKeys();
    if (keys.join() === now.join()) keys = [];
    now.forEach(function (m) { if (keys.indexOf(m) < 0) release(m); });
    keys.forEach(function (m) { if (!held[m]) toggle(m); });
    if (bus) after();
  }
  chordChips.forEach(function (b) { b.addEventListener('click', function () { if (paused) resume(); press(b.getAttribute('data-chord').split(',').map(Number)); }); });

  // ---------- Startbild ----------
  // Bis zum ersten Start stehen vier erfundene Töne im Bild, damit man sieht, was kommt
  function clear() { row = 0; fctx.fillStyle = 'rgb(7,18,32)'; fctx.fillRect(0, 0, fall.width, fall.height); cols.fill(0); curve.fill(0); }
  function preview() {
    clear();
    [1, 0.75, 0.62, 0.52].forEach(function (a, i) { rising['ton' + (i + 1)] = { f: 220 * (i + 1), a: a, goal: a, color: COLORS[i], label: '', main: !i, turn: 0 }; });
  }

  function size() {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width), h = Math.round(r.height);
    if (!w || (w === W && h === H)) return;
    var old = null, oldCurve = curve, oldW = W;
    if (started) { // Verlauf in die neue Größe mitnehmen
      old = document.createElement('canvas'); old.width = W; old.height = fall.height;
      var o = old.getContext('2d');
      o.drawImage(fall, 0, -row); o.drawImage(fall, 0, fall.height - row);
    }
    W = w; H = h;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    KEYS = W < 600 ? 50 : 66;
    SPEC = Math.round((H - KEYS) * 0.42);
    FALL = H - KEYS - SPEC;
    fall.width = W; fall.height = FALL;
    line = fctx.createImageData(W, 1);
    cols = new Float32Array(W); curve = new Float32Array(W);
    if (started) {
      clear();
      fctx.drawImage(old, 0, 0, W, old.height);
      for (var x = 0; x < W; x++) curve[x] = oldCurve[Math.min(oldW - 1, Math.floor(x * oldW / W))];
    } else preview();
    render();
  }

  // ---------- Bedienung ----------
  bGo.addEventListener('click', function () { micOn(); });
  bMic.addEventListener('click', function () { if (mode === 'mic') micOff(); else micOn(); });
  bOff.addEventListener('click', micOff);
  bPause.addEventListener('click', function () {
    paused = !paused;
    if (mode === 'keys') { if (paused) audio.suspend(); else audio.resume(); }
    if (mode === 'demo') { // Beispielklang mit anhalten
      if (paused) { clearTimeout(demo.timer); demo.left = Math.max(0.1, demo.end - audio.currentTime); audio.suspend(); }
      else { audio.resume(); wait(demo.left); }
    }
    ui();
    kick();
  });
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-sound');
      if (mode === 'demo' && demo.id === id) stopDemo(); else play(id);
    });
  });
  canvas.addEventListener('click', function (ev) {
    var r = canvas.getBoundingClientRect(), m = keyAt(ev.clientX - r.left, ev.clientY - r.top);
    if (m) toggle(m);
  });
  canvas.addEventListener('mousemove', function (ev) {
    var r = canvas.getBoundingClientRect();
    canvas.style.cursor = keyAt(ev.clientX - r.left, ev.clientY - r.top) ? 'pointer' : '';
  });
  bFree.addEventListener('click', function () { if (paused) resume(); heldKeys().forEach(release); msg.textContent = ''; after(); });
  // Große Tasten fürs Handy, seitlich verschiebbar
  (function () {
    var white = 0;
    for (var m = LOW; m <= HIGH; m++) {
      var b = document.createElement('button'), black = BLACK[m % 12];
      b.type = 'button';
      b.className = black ? 'black' : 'white';
      b.setAttribute('data-key', m);
      b.setAttribute('aria-label', name(hertz(m)));
      b.style.setProperty('--i', white);
      if (!black) { white++; b.textContent = name(hertz(m)); }
      b.addEventListener('click', function () { toggle(+this.getAttribute('data-key')); });
      strip.firstElementChild.appendChild(b);
    }
    strip.firstElementChild.style.setProperty('--n', white);
    strip.scrollLeft = 14 * 44; // Start bei C4
  })();
  document.querySelectorAll('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      view = b.getAttribute('data-view');
      document.querySelectorAll('[data-view]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render();
    });
  });
  // Wer die Seite verlässt oder den Tab wechselt, soll kein offenes Mikrofon zurücklassen
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    if (mode === 'mic') micOff(); else if (mode === 'demo' || mode === 'keys') stopDemo();
  });
  window.addEventListener('pagehide', function () { if (mode !== 'idle') { stop(); ui(); } });

  canvas.setAttribute('aria-label', T.alt);
  if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
  if (window.ResizeObserver) new ResizeObserver(sizeWaves).observe(wc); else window.addEventListener('resize', sizeWaves);
  sizeWaves();
  size();
  ui();
})();
