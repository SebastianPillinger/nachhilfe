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
    offKeys: 'The microphone is off while you play the keys.', past: 'last few seconds', sum: 'Together', period: '1 vibration of the lowest tone = {t} ms', at: 'At the line: ', wavesAlt: 'The tones in the sound as separate sine waves, and their sum at the bottom.', full: 'Up to 8 keys at once. Click a glowing key to release it.', keyOn: 'Key ',
    alt: 'Piano keyboard with the tones in the sound lighting up. The recent past scrolls upwards above it.',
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
    offKeys: 'Während du auf den Tasten spielst, ist das Mikrofon aus.', past: 'Verlauf der letzten Sekunden', sum: 'Zusammen', period: '1 Schwingung vom Grundton = {t} ms', at: 'An der Linie: ', wavesAlt: 'Die Töne im Klang als einzelne Sinusschwingungen, ganz unten ihre Summe.', full: 'Höchstens 8 Tasten gleichzeitig. Klick auf eine leuchtende Taste, dann lässt du sie wieder los.', keyOn: 'Taste ',
    alt: 'Klaviertastatur, auf der die Töne im Klang aufleuchten. Darüber läuft der Verlauf der letzten Sekunden nach oben.',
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
  var KEY_TONE = [0, 1, 0.3, 0.14, 0.07, 0.03]; // Klang der Tasten: Stärke von Ton 1×, 2×, 3×, …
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
    function glow(v, first) { return first ? 'rgba(255,170,60,' + (0.35 + 0.65 * v) + ')' : 'rgba(60,140,215,' + (0.25 + 0.75 * v) + ')'; }
    ctx.fillStyle = '#eef3f8';
    ctx.fillRect(0, y, W, KEYS);
    for (m in held) lit[m] = { v: 1, first: true };
    for (m = LOW; m <= HIGH; m++) {
      c = m % 12;
      if (BLACK[c]) continue;
      var edge = whiteKey(m), left = edge[0], right = edge[1];
      if (lit[m]) { ctx.fillStyle = glow(lit[m].v, lit[m].first); ctx.fillRect(left, y, right - left, KEYS); }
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
      if (lit[m]) { ctx.fillStyle = glow(lit[m].v, lit[m].first); ctx.fillRect((m - LOW) * s, y, s, KEYS * 0.6); }
    }
  }

  function render() {
    if (!W) return;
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

    // Grundton orange, Obertöne blau, jeweils mit dem Vielfachen beschriftet
    var lit = {}, lastX = -100;
    if (sound) sound.parts.forEach(function (p) {
      var v = level(p.db), px = xOf(p.f), m = Math.round(midi(p.f)), first = p.k === 1;
      if (v < 0.12 || m < LOW || m > HIGH || px < 0 || px > W) return;
      if (!lit[m] || lit[m].v < v) lit[m] = { v: v, first: first };
      var py = base - Math.max(curve[Math.min(W - 1, Math.floor(px))], v) * room;
      ctx.strokeStyle = first ? 'rgba(255,196,107,.8)' : 'rgba(169,210,245,.45)'; ctx.lineWidth = first ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, base); ctx.stroke();
      ctx.fillStyle = first ? '#ffc46b' : '#dcecfa';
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
    if (!sound) return;
    updateWaves();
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
    });
  }

  // ---------- Schwingungsbild ----------
  // Jeder Ton als eigene Sinuskurve, ganz unten die Summe. Alle Kurven im selben Maßstab, damit man die Höhen addieren kann.
  var wc = $('st-waves'), wx = wc.getContext('2d'), sumText = $('st-sum'), more = $('st-n'), moreOut = $('st-nout'), moreRow = $('st-nrow');
  var VW = 0, VH = 0, LEFT = 0, cursor = 0.13;
  // Startbild: ein erfundener Klang auf A3 mit schwächer werdenden Obertönen
  var tones = { f: 220, chord: false, list: [1, 0.55, 0.4, 0.28, 0.2, 0.15, 0.1, 0.08].map(function (a, i) { return { f: 220 * (i + 1), re: a, im: 0 }; }) };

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
    if (sound.tones) sound.tones.forEach(function (t) { res.push({ f: t.f, re: 1, im: 0 }); });
    else if (mode === 'keys') for (k = 1; k <= ROWS; k++) res.push({ f: k * sound.f, re: KEY_TONE[k] || 0, im: 0 });
    else {
      var m = [], max = 0;
      for (k = 1; k <= ROWS; k++) { m.push(measure(k * sound.f)); max = Math.max(max, m[k - 1].a); }
      if (!max) return;
      // Zeit so verschieben, dass der Grundton bei 0 beginnt. Sonst würde das Bild ständig durchlaufen.
      m.forEach(function (q, i) { var p = q.p - (i + 1) * m[0].p, a = q.a / max; res.push({ f: (i + 1) * sound.f, re: a * Math.cos(p), im: a * Math.sin(p) }); });
      if (tones.live && Math.abs(tones.f / sound.f - 1) < 0.04) res.forEach(function (q, i) { q.re = (q.re + tones.list[i].re) / 2; q.im = (q.im + tones.list[i].im) / 2; });
    }
    tones = { f: sound.tones ? sound.tones[0].f : sound.f, chord: !!sound.tones, live: mode !== 'keys', list: res };
    drawWaves();
  }

  function number(v) { var s = Math.abs(v).toFixed(2); return EN ? s : s.replace('.', ','); }

  function drawWaves() {
    if (!VW) return;
    var list = tones.chord ? tones.list : tones.list.slice(0, +more.value), n = list.length;
    moreRow.hidden = tones.chord;
    $('st-only').hidden = !tones.chord;
    moreOut.textContent = more.value;
    var x0 = LEFT, width = VW - LEFT - 12, foot = 30, sumH = Math.round((VH - foot) * 0.34), rowH = (VH - foot - sumH) / n;
    var span = (tones.chord ? 3 : 2) / tones.f, x, i, small = VW < 600;
    function value(q, u) { var a = 2 * Math.PI * q.f * u * span; return q.re * Math.sin(a) + q.im * Math.cos(a); }
    var sums = [], maxSum = 0, maxAmp = 0;
    for (x = 0; x <= width; x++) { var t = 0; for (i = 0; i < n; i++) t += value(list[i], x / width); sums.push(t); maxSum = Math.max(maxSum, Math.abs(t)); }
    list.forEach(function (q) { maxAmp = Math.max(maxAmp, Math.hypot(q.re, q.im)); });
    var unit = Math.min(Math.min(rowH * 0.47, 46) / (maxAmp || 1), sumH * 0.42 / (maxSum || 1));

    wx.clearRect(0, 0, VW, VH);
    wx.fillStyle = '#071220'; wx.fillRect(0, 0, VW, VH);
    wx.fillStyle = '#0d2540'; wx.fillRect(0, VH - foot - sumH, VW, sumH);
    // Eine Schwingung vom Grundton: genau dort fangen auch alle Obertöne wieder von vorne an
    if (!tones.chord) for (i = 0; i <= 2; i++) {
      wx.strokeStyle = 'rgba(255,196,107,.4)'; wx.lineWidth = 1; wx.setLineDash([4, 5]);
      wx.beginPath(); wx.moveTo(x0 + i * width / 2, 6); wx.lineTo(x0 + i * width / 2, VH - foot); wx.stroke(); wx.setLineDash([]);
    }
    function curveAt(mid, get, color, thick) {
      wx.strokeStyle = 'rgba(200,222,243,.22)'; wx.lineWidth = 1;
      wx.beginPath(); wx.moveTo(x0, mid); wx.lineTo(x0 + width, mid); wx.stroke();
      wx.beginPath();
      for (var px = 0; px <= width; px += 0.5) { var y = mid - get(px) * unit; if (px) wx.lineTo(x0 + px, y); else wx.moveTo(x0, y); }
      wx.strokeStyle = color; wx.lineWidth = thick; wx.lineJoin = 'round'; wx.stroke();
    }
    function label(mid, big, sub, color) {
      wx.textAlign = 'left'; wx.textBaseline = 'middle';
      wx.fillStyle = color; wx.font = '700 ' + (small ? 13 : 16) + 'px Inter, sans-serif'; wx.fillText(big, 10, sub ? mid - 8 : mid);
      if (sub) { wx.fillStyle = '#c9d9e8'; wx.font = '600 ' + (small ? 11 : 13) + 'px Inter, sans-serif'; wx.fillText(sub, 10, mid + 9); }
    }
    var cx = Math.round(cursor * width), terms = [], total = 0, dots = [];
    list.forEach(function (q, j) {
      var mid = rowH * (j + 0.5), main = tones.chord || j === 0, color = main ? '#ffc46b' : '#7db8ec', v = value(q, cx / width);
      curveAt(mid, function (px) { return value(q, px / width); }, color, 2.2);
      label(mid, (tones.chord ? '' : (j + 1) + '×  ') + name(q.f), Math.round(tones.chord ? q.f : (j + 1) * Math.round(tones.f)) + ' Hz', color);
      dots.push([mid - v * unit, color]);
      v = Math.round(v * 100) / 100; terms.push(v); total += v;
    });
    var smid = VH - foot - sumH / 2;
    curveAt(smid, function (px) { var a = Math.floor(px); return a >= width ? sums[sums.length - 1] : sums[a] + (sums[Math.min(a + 1, sums.length - 1)] - sums[a]) * (px - a); }, '#fff', 3.2);
    label(smid, T.sum, '', '#fff');
    dots.push([smid - sums[Math.min(cx, sums.length - 1)] * unit, '#fff']);

    // Verschiebbare Linie
    wx.strokeStyle = 'rgba(255,255,255,.75)'; wx.lineWidth = 1.5;
    wx.beginPath(); wx.moveTo(x0 + cx, 4); wx.lineTo(x0 + cx, VH - foot); wx.stroke();
    dots.forEach(function (d) { wx.beginPath(); wx.arc(x0 + cx, d[0], 5, 0, 2 * Math.PI); wx.fillStyle = d[1]; wx.fill(); wx.strokeStyle = '#071220'; wx.lineWidth = 1.5; wx.stroke(); });
    if (!tones.chord) {
      var ms = (1000 / tones.f).toFixed(1);
      wx.strokeStyle = '#ffc46b'; wx.fillStyle = '#ffc46b'; wx.lineWidth = 1.5;
      wx.beginPath(); wx.moveTo(x0, VH - foot + 7); wx.lineTo(x0 + width / 2, VH - foot + 7); wx.stroke();
      [0, 0.5].forEach(function (u) { wx.beginPath(); wx.moveTo(x0 + u * width, VH - foot + 3); wx.lineTo(x0 + u * width, VH - foot + 11); wx.stroke(); });
      wx.font = '600 ' + (small ? 11 : 13) + 'px Inter, sans-serif'; wx.textAlign = 'left'; wx.textBaseline = 'alphabetic';
      wx.fillText(T.period.replace('{t}', EN ? ms : ms.replace('.', ',')), x0, VH - 6);
    }
    sumText.textContent = T.at + terms.map(function (v, j) { return (j ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : '') + number(v); }).join('') + ' = ' + (total < -0.004 ? '−' : '') + number(total);
  }

  function sizeWaves() {
    var b = wc.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(b.width), h = Math.round(b.height);
    if (!w || (w === VW && h === VH)) return;
    VW = w; VH = h; LEFT = w < 600 ? 72 : 118;
    wc.width = Math.round(w * d); wc.height = Math.round(h * d);
    wx.setTransform(d, 0, 0, d, 0, 0);
    drawWaves();
  }
  function moveLine(ev) {
    var b = wc.getBoundingClientRect();
    cursor = Math.max(0, Math.min(1, (ev.clientX - b.left - LEFT) / (VW - LEFT - 12)));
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
    bMic.disabled = bGo.disabled = mode === 'wait';
    bPause.disabled = mode === 'idle' || mode === 'wait';
    bFree.hidden = !heldKeys().length;
    strip.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', held[b.getAttribute('data-key')] ? 'true' : 'false'); });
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
    top = -60; noise = 0.002; recent = []; sound = null; silent = 0; frames = 0; heardOnce = false;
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
    osc.setPeriodicWave(audio.createPeriodicWave(new Float32Array(6), new Float32Array(KEY_TONE)));
    osc.frequency.value = hertz(m);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.02);
    osc.connect(gain); gain.connect(bus);
    osc.onended = function () { gain.disconnect(); };
    osc.start(now);
    held[m] = { osc: osc, gain: gain };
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
    render();
    kick();
  }
  function resume() { paused = false; audio.resume(); }

  function wait(sec) {
    demo.end = audio.currentTime + sec;
    demo.timer = setTimeout(function () { show(); stopDemo(); }, sec * 1000);
  }
  function stopDemo() { stop(); ui(); }

  // ---------- Startbild ----------
  // Bis zum ersten Start liegt eine erfundene Melodie im Verlauf, damit man sieht, was kommt
  function clear() { row = 0; fctx.fillStyle = 'rgb(7,18,32)'; fctx.fillRect(0, 0, fall.width, fall.height); cols.fill(0); curve.fill(0); }
  function preview() {
    clear();
    var tune = [57, 60, 64, 62, 60, 59, 57, 60];
    for (var y = 0; y < fall.height; y++) {
      var u = y / 62, i = Math.floor(u), part = u - i, m = tune[i % tune.length], loud = part < 0.06 || part > 0.88 ? 0 : 1;
      m += 0.18 * Math.sin(y / 3);
      cols.fill(0);
      for (var k = 1; k <= 12 && loud; k++) {
        var c = (m + 12 * Math.log(k) / Math.LN2 - LOW + 0.5) / SEMIS * W, w = Math.max(2.2, W / SEMIS * (k < 3 ? 0.8 : 0.45)), amp = 1 - 0.055 * k - (k % 3 === 0 ? 0.12 : 0);
        for (var x = Math.max(0, Math.floor(c - 3 * w)); x < Math.min(W, c + 3 * w); x++) cols[x] = Math.max(cols[x], amp * Math.exp(-Math.pow((x - c) / w, 2) / 2));
      }
      push();
    }
    curve.set(cols);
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
