// Kopfrechen-Sprint: 60 Sekunden, so viele Aufgaben wie möglich.
// Stufen von Einmaleins bis Bruchrechnen. Highscore pro Stufe im Local Storage
// (nur im Browser, wird nirgends hingeschickt).
(function () {
  var game = document.getElementById('sprint');
  if (!game) return;

  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var MUL = EN ? '×' : '·';
  var DIV = EN ? '÷' : ':';
  var MINUS = '−';
  var DURATION = 60;
  var HS_KEY = 'sprint-highscore';

  var T = EN ? {
    start: 'Start', again: 'Play again', other: 'Choose another level',
    time: 's', points: 'Points', streak: 'Streak', best: 'Best',
    correct: 'correct', wrong: 'wrong', skipped: 'skipped',
    timeUp: 'Time\'s up!', newBest: 'New high score!', bestWas: 'Your high score',
    review: 'Practise these again', yours: 'your answer', none: 'Everything right. Brilliant!',
    reduce: 'Correct value, but reduce the fraction!', skip: 'Skip', ok: 'OK',
    learn: 'Explained here:', ready: 'Choose a level and press Start.',
    noBest: 'no high score yet', of: 'of'
  } : {
    start: 'Start', again: 'Nochmal spielen', other: 'Andere Stufe wählen',
    time: 's', points: 'Punkte', streak: 'Serie', best: 'Rekord',
    correct: 'richtig', wrong: 'falsch', skipped: 'übersprungen',
    timeUp: 'Zeit um!', newBest: 'Neuer Rekord!', bestWas: 'Dein Rekord',
    review: 'Diese Aufgaben nochmal üben', yours: 'deine Antwort', none: 'Alles richtig. Super!',
    reduce: 'Wert stimmt, aber noch kürzen!', skip: 'Überspringen', ok: 'OK',
    learn: 'Erklärt auf:', ready: 'Wähle eine Stufe und drück auf Start.',
    noBest: 'noch kein Rekord', of: 'von'
  };

  // ---------- Hilfen ----------
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function num(n) { return n < 0 ? MINUS + Math.abs(n) : String(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function frac(p, q) { return '<span class="fr"><span>' + p + '</span><span>' + q + '</span></span>'; }
  // Ergebnis als gekürzter Bruch oder ganze Zahl
  function rat(p, q) {
    if (q < 0) { p = -p; q = -q; }
    var g = gcd(p, q); p /= g; q /= g;
    return { p: p, q: q, s: q === 1 ? String(p) : p + '/' + q };
  }
  // Zähler 1..d-1, mit d teilerfremd (damit die Angabe schon gekürzt ist)
  function rp(d) { var p; do { p = ri(1, d - 1); } while (gcd(p, d) !== 1); return p; }
  function intAns(n) { return rat(n, 1); }
  function showAns(a) {
    if (a.q === 1) return num(a.p);
    return (a.p < 0 ? MINUS : '') + frac(Math.abs(a.p), a.q);
  }

  // ---------- Stufen ----------
  // r = Fortschritt 0..1, wird mit jeder richtigen Antwort größer
  var LEVELS = [
    { id: 'einmaleins', name: EN ? 'Times tables' : 'Einmaleins', sample: '7 ' + MUL + ' 8',
      gen: function (r) {
        var hi = r < 0.3 ? 5 : 10;
        var a = ri(2, hi), b = ri(2, 10);
        return { q: a + ' ' + MUL + ' ' + b, a: intAns(a * b) };
      } },
    { id: 'plusminus', name: EN ? 'Plus and minus' : 'Plus und Minus', sample: '47 + 38',
      gen: function (r) {
        var hi = r < 0.3 ? 20 : (r < 0.7 ? 60 : 100);
        var a = ri(2, hi), b = ri(2, hi);
        if (Math.random() < 0.5) return { q: a + ' + ' + b, a: intAns(a + b) };
        if (b > a) { var t = a; a = b; b = t; }
        return { q: a + ' ' + MINUS + ' ' + b, a: intAns(a - b) };
      } },
    { id: 'geteilt', name: EN ? 'Division' : 'Dividieren', sample: '56 ' + DIV + ' 7',
      gen: function (r) {
        var hi = r < 0.4 ? 6 : (r < 0.8 ? 10 : 12);
        var b = ri(2, hi), c = ri(2, hi);
        return { q: (b * c) + ' ' + DIV + ' ' + b, a: intAns(c) };
      } },
    { id: 'negativ', name: EN ? 'Negative numbers' : 'Negative Zahlen', sample: '(' + MINUS + '6) ' + MUL + ' (' + MINUS + '4)',
      gen: function (r) {
        var kinds = r < 0.3 ? ['add', 'sub'] : ['add', 'sub', 'subneg', 'mul', 'div'];
        var k = pick(kinds), hi = r < 0.5 ? 10 : 20;
        function nz() { var n = ri(1, hi); return Math.random() < 0.5 ? -n : n; }
        var a, b;
        if (k === 'add') { a = nz(); b = nz(); return { q: num(a) + ' + ' + par(b), a: intAns(a + b) }; }
        if (k === 'sub') { a = nz(); b = ri(1, hi); return { q: num(a) + ' ' + MINUS + ' ' + b, a: intAns(a - b) }; }
        if (k === 'subneg') { a = nz(); b = -ri(1, hi); return { q: num(a) + ' ' + MINUS + ' ' + par(b), a: intAns(a - b) }; }
        a = ri(2, 9) * (Math.random() < 0.5 ? -1 : 1); b = ri(2, 9) * (Math.random() < 0.6 ? -1 : 1);
        if (k === 'mul') return { q: par(a) + ' ' + MUL + ' ' + par(b), a: intAns(a * b) };
        return { q: num(a * b) + ' ' + DIV + ' ' + par(a), a: intAns(b) };
      } },
    { id: 'brueche', name: EN ? 'Fractions' : 'Bruchrechnen', sample: frac(1, 2) + ' + ' + frac(1, 4),
      gen: function (r) {
        var kinds = r < 0.3 ? ['same', 'of'] : ['same', 'diff', 'mul', 'of', 'div'];
        var k = pick(kinds), dens = [2, 3, 4, 5, 6, 8, 10], d, e, p, s;
        if (k === 'same') {
          d = pick([3, 4, 5, 6, 7, 8, 9, 10]); p = rp(d); s = rp(d);
          if (Math.random() < 0.5 || p <= s) return { q: frac(p, d) + ' + ' + frac(s, d), a: rat(p + s, d) };
          return { q: frac(p, d) + ' ' + MINUS + ' ' + frac(s, d), a: rat(p - s, d) };
        }
        if (k === 'diff') {
          d = pick(dens); do { e = pick(dens); } while (e === d);
          p = rp(d); s = rp(e);
          if (Math.random() < 0.6 || p * e <= s * d) return { q: frac(p, d) + ' + ' + frac(s, e), a: rat(p * e + s * d, d * e) };
          return { q: frac(p, d) + ' ' + MINUS + ' ' + frac(s, e), a: rat(p * e - s * d, d * e) };
        }
        if (k === 'mul') {
          d = ri(2, 9); e = ri(2, 9); p = rp(d); s = rp(e);
          return { q: frac(p, d) + ' ' + MUL + ' ' + frac(s, e), a: rat(p * s, d * e) };
        }
        if (k === 'div') {
          d = ri(2, 6); e = ri(2, 6); p = rp(d); s = rp(e);
          return { q: frac(p, d) + ' ' + DIV + ' ' + frac(s, e), a: rat(p * e, d * s) };
        }
        // Bruchteil von einer Zahl: 3/4 von 20
        d = pick([2, 3, 4, 5, 6, 8, 10]); p = rp(d); var n = d * ri(2, r < 0.5 ? 6 : 12);
        return { q: frac(p, d) + (EN ? ' of ' : ' von ') + n, a: intAns(n / d * p) };
      } },
    { id: 'prozent', name: EN ? 'Percent' : 'Prozent', sample: '25 % ' + (EN ? 'of' : 'von') + ' 80',
      gen: function (r) {
        var easy = [[10, 10], [50, 2], [25, 4], [20, 5], [1, 100], [5, 20]];
        var hard = [[75, 4], [15, 20], [12, 25], [40, 5], [30, 10], [2, 50], [60, 5], [35, 20]];
        var pr = r < 0.4 ? pick(easy) : pick(easy.concat(hard, hard));
        var p = pr[0], step = pr[1];
        if (r >= 0.4 && Math.random() < 0.3) {
          // Wie viel Prozent sind ...?
          var g = step * ri(1, 8), w = g * p / 100;
          if (w === Math.round(w)) return { q: EN ? (w + ' of ' + g + ' = ? %') : (w + ' von ' + g + ' = ? %'), a: intAns(p) };
        }
        var base = step * ri(1, r < 0.4 ? 10 : 20);
        return { q: p + ' % ' + (EN ? 'of ' : 'von ') + base, a: intAns(Math.round(base * p / 100)) };
      } },
    { id: 'quadrate', name: EN ? 'Squares, roots, powers' : 'Quadrate, Wurzeln, Potenzen', sample: '13², √144',
      gen: function (r) {
        var hi = r < 0.4 ? 12 : 20;
        var k = pick(r < 0.3 ? ['sq', 'sq', 'root'] : ['sq', 'root', 'root', 'pow2', 'pow']), n;
        if (k === 'sq') { n = ri(2, hi); return { q: n + '²', a: intAns(n * n) }; }
        if (k === 'root') { n = ri(2, hi); return { q: '√' + (n * n), a: intAns(n) }; }
        if (k === 'pow2') { n = ri(3, 10); return { q: '2<sup>' + n + '</sup>', a: intAns(Math.pow(2, n)) }; }
        var b = pick([3, 4, 5, 10]), e = b === 10 ? ri(2, 6) : (b === 3 ? ri(2, 4) : ri(2, 3));
        return { q: b + '<sup>' + e + '</sup>', a: intAns(Math.pow(b, e)) };
      } }
  ];
  LEVELS.push({ id: 'gemischt', name: EN ? 'Mixed' : 'Alles gemischt', sample: EN ? 'everything' : 'von allem etwas',
    gen: function (r) { return pick(LEVELS.slice(0, -1)).gen(r); } });

  // Passende Lern-Tools zum Nachlesen
  var LEARN = {
    negativ: [['gleichungen-klammern.html', EN ? 'Equations: x on both sides' : 'Gleichungen: x auf beiden Seiten'], ['lineare-funktionen.html', EN ? 'Linear functions' : 'Lineare Funktionen'], ['vektoren-addition.html', EN ? 'Vector addition' : 'Vektoren: Addition und Subtraktion']],
    prozent: [['prozentrechnen.html', EN ? 'Percentages' : 'Prozentrechnen'], ['zinsen.html', EN ? 'Simple interest' : 'Zinsen: Einfache Zinsen'], ['mischungsaufgaben.html', EN ? 'Mixture problems' : 'Mischungsaufgaben']],
    quadrate: [['gleichungen-quadratisch.html', EN ? 'Quadratic equations' : 'Quadratische Gleichungen'], ['binomische-formeln.html', EN ? 'Binomial formulas' : 'Binomische Formeln'], ['potenzregeln.html', EN ? 'Laws of exponents' : 'Potenzregeln'], ['pythagoras.html', EN ? 'Pythagorean theorem' : 'Satz des Pythagoras'], ['pythagoras-raum.html', EN ? 'Pythagoras in 3D' : 'Pythagoras im Raum'], ['binaersystem.html', EN ? 'Binary system' : 'Binärsystem'], ['ober-und-untersumme.html', EN ? 'Lower and upper sums' : 'Unter- und Obersumme']],
    plusminus: [['gleichungen.html', EN ? 'Equations' : 'Gleichungen'], ['dezimalsystem.html', EN ? 'Decimal system' : 'Dezimalsystem']],
    geteilt: [['gleichungen-mal-dividiert.html', EN ? 'Equations: times and divide' : 'Gleichungen: mal und dividiert'], ['einheiten-umrechnen.html', EN ? 'Converting units' : 'Einheiten umrechnen'], ['geschwindigkeit.html', EN ? 'Speed' : 'Geschwindigkeit'], ['bewegungsaufgaben.html', EN ? 'Motion problems' : 'Bewegungsaufgaben']],
    brueche: [['brueche-dezimalzahlen.html', EN ? 'Fractions and decimals' : 'Brüche und Dezimalzahlen'], ['bruchrechnen.html', EN ? 'Number next to a fraction' : 'Zahl neben dem Bruch'], ['gleichungen-brueche.html', EN ? 'Equations with fractions' : 'Gleichungen mit Brüchen']],
    einmaleins: [['herausheben.html', EN ? 'Factoring out' : 'Herausheben'], ['ableitungsregeln.html', EN ? 'Differentiation rules' : 'Ableitungsregeln']]
  };

  // ---------- Highscore ----------
  function loadHS() { try { return JSON.parse(localStorage.getItem(HS_KEY)) || {}; } catch (e) { return {}; } }
  function saveHS(hs) { try { localStorage.setItem(HS_KEY, JSON.stringify(hs)); } catch (e) {} }

  // ---------- DOM ----------
  function $(sel) { return game.querySelector(sel); }
  var startView = $('.sp-start'), playView = $('.sp-play'), endView = $('.sp-end');
  var levelBox = $('.sp-levels'), taskEl = $('.sp-task'), inputEl = $('.sp-input'), msgEl = $('.sp-msg');
  var timeEl = $('.sp-time'), barEl = $('.sp-bar span'), ptsEl = $('.sp-points'), streakEl = $('.sp-streak');

  var level = LEVELS[0], state = null;

  function renderLevels() {
    var hs = loadHS();
    levelBox.innerHTML = '';
    LEVELS.forEach(function (lv) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-level' + (lv === level ? ' active' : '');
      b.setAttribute('aria-pressed', lv === level ? 'true' : 'false');
      b.innerHTML = '<strong></strong><span class="sp-sample">' + lv.sample + '</span><span class="sp-hs"></span>';
      b.querySelector('strong').textContent = lv.name;
      b.querySelector('.sp-hs').textContent = hs[lv.id] ? T.best + ': ' + hs[lv.id] : T.noBest;
      b.addEventListener('click', function () { level = lv; renderLevels(); });
      levelBox.appendChild(b);
    });
  }

  function show(view) {
    [startView, playView, endView].forEach(function (v) { v.hidden = v !== view; });
  }

  function newTask() {
    var r = Math.min(1, state.correct / 12);
    var t, tries = 0;
    do { t = level.gen(r); tries++; } while (state.task && t.q === state.task.q && tries < 10);
    state.task = t;
    state.input = '';
    taskEl.innerHTML = t.q + ' <span class="sp-eq">=</span>';
    renderInput();
  }

  function renderInput() {
    var s = state.input;
    inputEl.classList.remove('bad');
    if (!s) { inputEl.innerHTML = '<span class="sp-caret"></span>'; return; }
    var neg = s.charAt(0) === '-', body = neg ? s.slice(1) : s, parts = body.split('/');
    var html = (neg ? MINUS : '') + (parts.length === 2 ? frac(parts[0] || '&nbsp;', (parts[1] || '&nbsp;') + '<span class="sp-caret"></span>') : body + '<span class="sp-caret"></span>');
    inputEl.innerHTML = html;
  }

  function parse(s) {
    var m = /^(-?)(\d+)(?:\/(\d+))?$/.exec(s);
    if (!m) return null;
    var p = parseInt(m[2], 10) * (m[1] ? -1 : 1), q = m[3] ? parseInt(m[3], 10) : 1;
    if (!q) return null;
    return { p: p, q: q };
  }

  function updateHud() {
    ptsEl.textContent = state.correct;
    streakEl.textContent = state.streak;
  }

  function type(ch) {
    if (!state || state.locked) return;
    var s = state.input;
    if (ch === '-') { s = s.charAt(0) === '-' ? s.slice(1) : '-' + s; }
    else if (ch === '/') { if (s.indexOf('/') >= 0 || !/\d$/.test(s)) return; s += '/'; }
    else if (s.replace(/\D/g, '').length < 6) s += ch;
    state.input = s;
    msgEl.textContent = '';
    renderInput();
    // Sofort weiter, wenn die Antwort genau stimmt
    if (s === state.task.a.s) right();
  }

  function back() {
    if (!state || state.locked) return;
    state.input = state.input.slice(0, -1);
    renderInput();
  }

  function right() {
    state.correct++; state.streak++;
    state.best = Math.max(state.best, state.streak);
    updateHud();
    game.classList.remove('flash-ok'); void game.offsetWidth; game.classList.add('flash-ok');
    newTask();
  }

  function wrong(skipped) {
    var t = state.task;
    state.mistakes.push({ q: t.q, a: t.a, given: skipped ? null : state.input });
    if (!skipped) state.wrong++; else state.skipped++;
    state.streak = 0;
    updateHud();
    state.locked = true;
    inputEl.classList.add('bad');
    msgEl.innerHTML = '';
    msgEl.appendChild(document.createTextNode((skipped ? T.skipped : T.wrong) + ': '));
    var sol = document.createElement('span');
    sol.innerHTML = t.q + ' = <strong>' + showAns(t.a) + '</strong>';
    msgEl.appendChild(sol);
    setTimeout(function () {
      if (!state || state.over) return;
      state.locked = false; msgEl.textContent = ''; newTask();
    }, skipped ? 700 : 1300);
  }

  function submit() {
    if (!state || state.locked || !state.input) return;
    var v = parse(state.input), a = state.task.a;
    if (v && v.p * a.q === a.p * v.q) {
      if (state.input === a.s) right();
      else { msgEl.textContent = T.reduce; }
      return;
    }
    wrong(false);
  }

  function skip() { if (state && !state.locked) wrong(true); }

  function tick() {
    var left = Math.max(0, DURATION - (Date.now() - state.t0) / 1000);
    timeEl.textContent = Math.ceil(left);
    barEl.style.width = (left / DURATION * 100) + '%';
    game.classList.toggle('hurry', left <= 10);
    if (left <= 0) finish();
  }

  function start() {
    state = { correct: 0, wrong: 0, skipped: 0, streak: 0, best: 0, mistakes: [], t0: Date.now(), task: null, input: '', locked: false, over: false };
    show(playView);
    game.classList.add('playing');
    $('.sp-level-name').textContent = level.name;
    msgEl.textContent = '';
    updateHud();
    newTask();
    tick();
    state.timer = setInterval(tick, 100);
    game.scrollIntoView({ block: 'start', behavior: 'smooth' });
    $('.sp-pad').focus({ preventScroll: true });
  }

  function finish() {
    clearInterval(state.timer);
    state.over = true;
    game.classList.remove('hurry', 'playing');
    var hs = loadHS(), old = hs[level.id] || 0, isNew = state.correct > old;
    if (isNew) { hs[level.id] = state.correct; saveHS(hs); }
    $('.sp-final').textContent = state.correct;
    $('.sp-final-level').textContent = level.name;
    $('.sp-record').textContent = isNew ? T.newBest : T.bestWas + ': ' + old;
    $('.sp-record').classList.toggle('new', isNew && state.correct > 0);
    $('.sp-stats').textContent = state.correct + ' ' + T.correct + ' · ' + state.wrong + ' ' + T.wrong + ' · ' + state.skipped + ' ' + T.skipped + ' · ' + T.streak + ' ' + state.best;

    var list = $('.sp-review');
    list.innerHTML = '';
    if (!state.mistakes.length) {
      var li = document.createElement('li'); li.className = 'sp-allright'; li.textContent = T.none; list.appendChild(li);
    }
    state.mistakes.forEach(function (m) {
      var li = document.createElement('li');
      li.innerHTML = m.q + ' = <strong>' + showAns(m.a) + '</strong>';
      var g = m.given === null ? null : parse(m.given), sp = document.createElement('span');
      sp.className = 'sp-given';
      if (m.given === null) sp.textContent = T.skipped;
      else sp.innerHTML = T.yours + ': ' + (g ? showAns({ p: g.p, q: g.q }) : m.given);
      li.appendChild(sp);
      list.appendChild(li);
    });

    var learn = $('.sp-learn');
    learn.innerHTML = '';
    var links = level.id === 'gemischt' ? [] : (LEARN[level.id] || []);
    learn.hidden = !links.length;
    if (links.length) {
      learn.appendChild(document.createTextNode(T.learn + ' '));
      links.forEach(function (l, i) {
        if (i) learn.appendChild(document.createTextNode(', '));
        var a = document.createElement('a'); a.href = l[0]; a.textContent = l[1]; learn.appendChild(a);
      });
    }
    show(endView);
    renderLevels();
    $('.sp-again').focus({ preventScroll: true });
  }

  // ---------- Eingabe ----------
  game.querySelectorAll('.sp-pad [data-k]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-k');
      if (k === 'back') back(); else if (k === 'ok') submit(); else if (k === 'skip') skip(); else type(k);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (!state || state.over || playView.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (/^\d$/.test(k)) type(k);
    else if (k === '-' || k === '−' || k === 'Subtract') type('-');
    else if (k === '/' || k === ':' || k === 'Divide') type('/');
    else if (k === 'Backspace') back();
    else if (k === 'Enter') submit();
    else if (k === 'Escape') skip();
    else return;
    e.preventDefault();
  });

  $('.sp-go').addEventListener('click', start);
  $('.sp-again').addEventListener('click', start);
  $('.sp-other').addEventListener('click', function () { state = null; show(startView); renderLevels(); });

  // Direkt-Link auf eine Stufe, z. B. spiele.html#sprint-prozent
  function fromHash() {
    var m = /^#sprint-([a-z]+)$/.exec(location.hash);
    if (!m) return;
    LEVELS.forEach(function (lv) { if (lv.id === m[1]) level = lv; });
    if (!state || state.over) { state = null; show(startView); }
    renderLevels();
    game.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
  renderLevels();
  show(startView);
})();
