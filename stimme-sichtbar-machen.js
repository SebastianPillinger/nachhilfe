// Stimme sichtbar machen (Fourier-Analyse live), DE und EN.
// Ablauf: Mikrofon oder Beispielklang → Web Audio zerlegt den Klang in Frequenzen → Tasten, Kurve und Verlauf zeichnen.
// Der Ton wird nur im Browser ausgewertet: keine Aufnahme, kein Versand. Das Mikrofon wird nie auf den Lautsprecher gelegt.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    on: 'Turn on microphone', off: 'Turn off microphone', wait: 'Please allow the microphone …', pause: 'Pause picture', play: 'Resume',
    listen: 'Sing, whistle or hum now', quiet: 'I can’t hear a clear tone yet. Move closer to the microphone and hold one tone.',
    offMsg: 'The microphone is off. The picture stays until you start again.',
    denied: 'The microphone is blocked. Allow it for this page in your browser settings, or try one of the example sounds.',
    none: 'I can’t find a microphone. You can still try the example sounds.',
    busy: 'The microphone can’t be opened. Another program may be using it. Close it and try again.',
    old: 'This browser doesn’t allow microphone access here. Please open the page in an up-to-date browser.',
    lost: 'The connection to the microphone was lost. Turn it on again.',
    noAudio: 'This browser can’t analyse sound.',
    alt: 'Piano keyboard with the tones in the sound lighting up. The recent past scrolls upwards above it.',
    names: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
  } : {
    on: 'Mikrofon einschalten', off: 'Mikrofon ausschalten', wait: 'Bitte das Mikrofon erlauben …', pause: 'Bild anhalten', play: 'Weiter',
    listen: 'Jetzt singen, pfeifen oder summen', quiet: 'Ich höre noch keinen klaren Ton. Geh näher ans Mikrofon und halte einen Ton.',
    offMsg: 'Das Mikrofon ist aus. Das Bild bleibt stehen, bis du wieder startest.',
    denied: 'Das Mikrofon ist blockiert. Erlaube es für diese Seite in den Browser-Einstellungen oder probier einen der Beispielklänge.',
    none: 'Ich finde kein Mikrofon. Die Beispielklänge kannst du trotzdem ausprobieren.',
    busy: 'Das Mikrofon lässt sich nicht öffnen. Vielleicht verwendet es gerade ein anderes Programm. Schließ es und probier es noch einmal.',
    old: 'Dieser Browser erlaubt hier keinen Zugriff aufs Mikrofon. Öffne die Seite bitte in einem aktuellen Browser.',
    lost: 'Die Verbindung zum Mikrofon ist abgerissen. Schalte es noch einmal ein.',
    noAudio: 'Dieser Browser kann Klänge nicht auswerten.',
    alt: 'Klaviertastatur, auf der die Töne im Klang aufleuchten. Darüber läuft der Verlauf der letzten Sekunden nach oben.',
    names: ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'Ais', 'H']
  };

  var LOW = 36, HIGH = 108;          // Tasten C2 bis C8 (MIDI-Nummern)
  var SEMIS = HIGH - LOW + 1;
  var F_MIN = 60, F_MAX = 4250;      // Bereich für den Grundton
  var RANGE = 52;                    // so viele Dezibel unter dem lautesten Ton sind noch sichtbar
  var SPEED = 70;                    // Verlauf: Pixel pro Sekunde
  var ROWS = 8;                      // Zeilen in der Liste
  var DEMO = 5;                      // Dauer eines Beispielklangs in Sekunden
  var BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('st-canvas'), ctx = canvas.getContext('2d');
  var intro = $('st-intro'), hud = $('st-hud'), hudNote = $('st-note'), hudHz = $('st-hz'), hint = $('st-hint'), msg = $('st-msg');
  var bGo = $('st-go'), bMic = $('st-mic'), bPause = $('st-pause'), list = $('st-list');
  var chips = document.querySelectorAll('[data-sound]'), goText = bGo.lastChild;

  var W = 0, H = 0, KEYS = 0, SPEC = 0, FALL = 0;   // Höhen: Tastatur, Kurve, Verlauf
  var fall = document.createElement('canvas'), fctx = fall.getContext('2d'), row = 0; // Ringspeicher, row = neueste Zeile
  var cols = null, curve = null;
  var audio = null, analyser = null, freq = null, wave = null;
  var mode = 'idle';                 // idle, wait, mic, demo
  var stream = null, source = null, demo = null, ticket = 0;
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
  function peaks(hz) {
    var res = [], from = Math.max(3, Math.floor(55 / hz)), to = Math.min(freq.length - 4, Math.ceil(hertz(HIGH + 0.5) / hz));
    for (var i = from; i <= to; i++) {
      var d = freq[i];
      if (d < top - RANGE + 6 || d < freq[i - 1] || d <= freq[i + 1] || d < freq[i - 2] || d < freq[i + 2] || d < freq[i - 3] || d < freq[i + 3]) continue;
      var a = freq[i - 1], c = freq[i + 1], bend = a - 2 * d + c, off = bend ? (a - c) / (2 * bend) : 0;
      res.push({ f: (i + off) * hz, db: d - (a - c) * off / 4 });
    }
    return res;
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

    // Den Grundton jedes zweite Mal suchen, das reicht und spart Akku
    if (frames++ % 2) return;
    var f = rms > Math.max(0.0015, 3 * noise) ? pitch(wave, audio.sampleRate) : 0;
    recent.push(f);
    if (recent.length > 5) recent.shift();
    var heard = recent.filter(Boolean).sort(function (p, q) { return p - q; });
    if (heard.length < 3) { sound = null; return; }
    var f0 = heard[heard.length >> 1], parts = partials(f0, peaks(hz)), num = 0, den = 0;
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

  function drawKeys(lit) {
    var y = H - KEYS, s = W / SEMIS, m, i, c;
    function glow(v, first) { return first ? 'rgba(255,170,60,' + (0.35 + 0.65 * v) + ')' : 'rgba(60,140,215,' + (0.25 + 0.75 * v) + ')'; }
    ctx.fillStyle = '#eef3f8';
    ctx.fillRect(0, y, W, KEYS);
    for (m = LOW; m <= HIGH; m++) {
      i = m - LOW; c = m % 12;
      if (BLACK[c]) continue;
      var left = (m > LOW && BLACK[(c + 11) % 12] ? i - 0.5 : i) * s, right = (m < HIGH && BLACK[(c + 1) % 12] ? i + 1.5 : i + 1) * s;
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
      if (px - lastX > (p.k < 10 ? 24 : 32)) {
        ctx.font = '700 ' + (first ? 15 : 13) + 'px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(p.k + '×', Math.max(12, Math.min(W - 12, px)), py - 9);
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
    var f = Math.round(sound.f);
    hud.hidden = false;
    hudNote.textContent = name(sound.f);
    hudHz.textContent = f + ' Hz';
    cells.forEach(function (r, i) {
      var k = i + 1, p = sound.parts[k], v = p ? level(p.db) : 0;
      r.calc.textContent = k + ' · ' + f + ' Hz = ' + k * f + ' Hz';
      r.tone.textContent = name(k * sound.f);
      r.fill.style.width = Math.round(100 * v) + '%';
    });
  }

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
    raf = requestAnimationFrame(frame);
  }
  var heardOnce = false;
  function moving() { return !paused && (mode === 'mic' || mode === 'demo'); }
  function kick() { last = 0; if (moving() && !raf) raf = requestAnimationFrame(frame); }

  function ui() {
    intro.hidden = started;
    $('st-btns').hidden = !started;
    goText.textContent = mode === 'wait' ? T.wait : T.on;
    bMic.textContent = mode === 'mic' ? T.off : mode === 'wait' ? T.wait : T.on;
    bMic.disabled = bGo.disabled = mode === 'wait';
    bPause.disabled = !(mode === 'mic' || mode === 'demo');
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
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      if (mine !== ticket) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      source = audio.createMediaStreamSource(s);
      source.connect(analyser);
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
  bPause.addEventListener('click', function () {
    paused = !paused;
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
  // Wer die Seite verlässt oder den Tab wechselt, soll kein offenes Mikrofon zurücklassen
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    if (mode === 'mic') micOff(); else if (mode === 'demo') stopDemo();
  });
  window.addEventListener('pagehide', function () { if (mode !== 'idle') { stop(); ui(); } });

  canvas.setAttribute('aria-label', T.alt);
  if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
  size();
  ui();
})();
