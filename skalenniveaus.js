// Lern-Tool Skalenniveaus (DE und EN): nominal, ordinal, Intervall, Ratio sowie diskret und stetig.
// Farben: nominal blau (n0), ordinal orange (n1), Intervall grün (n2), Ratio violett (n3).
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function $(id) { return document.getElementById(id); }
  function tr(de, en) { return EN ? en : de; }
  // Zahl mit höchstens d Nachkommastellen, Komma im Deutschen, echtes Minus
  function num(x, d) {
    var p = Math.pow(10, d == null ? 2 : d), r = Math.round(x * p) / p;
    var s = String(Math.abs(r));
    if (!EN) s = s.replace('.', ',');
    return (r < 0 ? '−' : '') + s;
  }
  function fix(x, d) { var s = x.toFixed(d); return EN ? s : s.replace('.', ','); }
  function text(x, y, s, cls, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>';
  }
  function press(list, i) {
    list.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  // Zahlenfeld und Regler koppeln
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { if (n.value !== '' && isFinite(+n.value)) { r.value = n.value; cb(); } });
    n.addEventListener('change', function () { n.value = r.value; cb(); });
    return function () { return +r.value; };
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var NAMES = tr(['Nominal', 'Ordinal', 'Intervall', 'Ratio'], ['Nominal', 'Ordinal', 'Interval', 'Ratio']);

  // Treppe mit vier Stufen; on = höchste hervorgehobene Stufe, words = Text in den Stufen
  function stairs(w, h, on, words) {
    var s = '', bw = w / 4, i;
    for (i = 0; i < 4; i++) {
      var top = h - (h - 30) * (i + 1) / 4, x = i * bw;
      s += '<g class="stufe n' + i + (i <= on ? '' : ' off') + '" data-i="' + i + '">' +
        '<rect x="' + (x + 2) + '" y="' + top + '" width="' + (bw - 4) + '" height="' + (h - top) + '" rx="6"/>' +
        text(x + bw / 2, top - 9, NAMES[i], 'sname') + text(x + bw / 2, top + 27, words[i], 'sword') + '</g>';
    }
    return s;
  }

  $('sk-intro').innerHTML = stairs(356, 210, 3, tr(['Namen', 'Reihung', 'Abstände', 'Verhältnis'], ['names', 'order', 'distances', 'ratios']));

  // ---------- Schritt 2: nominal, Balken mischen ----------
  (function nominal() {
    var D = [[tr('Hund', 'Dog'), 9], [tr('Katze', 'Cat'), 12], [tr('Fisch', 'Fish'), 3], [tr('Vogel', 'Bird'), 5]];
    var order = [0, 1, 2, 3], svg = $('sk1-fig'), W = 480, base = 250, bw = 105;
    svg.setAttribute('viewBox', '0 0 ' + W + ' 290');
    svg.innerHTML = line(20, base, W - 20, base, 'ax') + D.map(function (d) {
      var h = d[1] * 17;
      return '<g class="bar"><rect x="14" y="' + (base - h) + '" width="' + (bw - 28) + '" height="' + h + '" rx="4"/>' +
        text(bw / 2, base - h - 9, d[1], 'val') + text(bw / 2, base + 26, d[0], 'cat') + '</g>';
    }).join('');
    var bars = svg.querySelectorAll('.bar');
    function draw(mixed) {
      order.forEach(function (k, pos) { bars[k].style.transform = 'translateX(' + (30 + pos * bw) + 'px)'; });
      var o = order.map(function (k) { return D[k][0]; }).join(', ');
      $('sk1-out').innerHTML = '<div class="vrow">' + tr('Reihenfolge', 'Order') + ': ' + o + (mixed ? ' <span class="good">✓ ' + tr('genauso richtig', 'just as correct') + '</span>' : '') + '</div>' +
        '<div class="vrow">' + tr('Am häufigsten (Modus)', 'Most frequent (mode)') + ': <b>' + D[1][0] + '</b></div>';
    }
    $('sk1-mix').addEventListener('click', function () {
      var old = order.join();
      do { shuffle(order); } while (order.join() === old);
      draw(true);
    });
    draw(false);
  })();

  // ---------- Schritt 3: ordinal, Zeiten gegen Plätze ----------
  (function ordinal() {
    var svg = $('sk2-fig'), names = ['Anna', 'Ben', 'Clara'];
    svg.setAttribute('viewBox', '0 0 480 300');
    var ben = knob('sk2-b', draw), clara = knob('sk2-c', draw);
    function X(t) { return 40 + (t - 10) * 40; }
    function draw() {
      var t = [10, ben(), clara()], s = '', i;
      var ord = [0, 1, 2].sort(function (a, b) { return t[a] - t[b] || a - b; });
      s += text(10, 24, tr('Gemessene Zeit in Sekunden', 'Measured time in seconds'), 'cap', 'start');
      s += line(30, 100, 460, 100, 'ax');
      s += text(10, 276, tr('Rangliste', 'Ranking'), 'cap', 'start');
      ord.forEach(function (k, pos) {
        var rank = 1 + t.filter(function (v) { return v < t[k]; }).length, x = 100 + pos * 140;
        s += '<path class="link r' + k + '" d="M' + X(t[k]) + ' 100C' + X(t[k]) + ' 160 ' + x + ' 150 ' + x + ' 198"/>';
        s += '<circle class="run r' + k + '" cx="' + X(t[k]) + '" cy="100" r="9"/>';
        s += '<rect class="place r' + k + '" x="' + (x - 58) + '" y="198" width="116" height="50" rx="10"/>';
        s += text(x, 230, rank + '. ' + names[k], 'pl');
      });
      for (i = 10; i <= 20; i += 2) s += line(X(i), 95, X(i), 105, 'ax') + text(X(i), 128, i, 'tick');
      // Namen über den Punkten, bei wenig Platz gestaffelt
      var lastX = -99, lift = 0;
      ord.forEach(function (k) {
        lift = X(t[k]) - lastX < 52 ? (lift + 1) % 3 : 0;
        lastX = X(t[k]);
        s += text(X(t[k]), 82 - lift * 17, names[k], 'who r' + k);
      });
      svg.innerHTML = s;
      var g1 = t[ord[1]] - t[ord[0]], g2 = t[ord[2]] - t[ord[1]];
      $('sk2-out').innerHTML = '<div class="vrow">' + tr('Abstand vorne', 'Gap at the front') + ': <b>' + fix(g1, 1) + ' s</b></div>' +
        '<div class="vrow">' + tr('Abstand hinten', 'Gap at the back') + ': <b>' + fix(g2, 1) + ' s</b></div>' +
        '<div class="vrow hint">' + (g2 < 0.05
          ? tr('Gleiche Zeit: Beide teilen sich Platz 2.', 'Same time: they share 2nd place.')
          : tr('In der Rangliste steht nur 1., 2., 3. Wie knapp es war, siehst du dort nicht.', 'The ranking only says 1, 2, 3. It does not show how close it was.')) + '</div>';
    }
    all('#sk2-pre button').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-p').split(',');
        ['sk2-b', 'sk2-c'].forEach(function (id, i) { $(id).value = p[i]; $(id + '-r').value = p[i]; });
        draw();
      });
    });
    draw();
  })();

  // Vergleichstabelle für zwei Einheiten: Werte, Abstand, Quotient
  function units(u, a, b, q) {
    function row(name, c, cls) { return '<tr class="' + (cls || '') + '"><th scope="row">' + name + '</th><td>' + c[0] + '</td><td>' + c[1] + '</td></tr>'; }
    return '<table class="sk-units"><thead><tr><td></td><th scope="col">' + u[0] + '</th><th scope="col">' + u[1] + '</th></tr></thead><tbody>' +
      row('A', [num(a[0]), num(a[1])]) + row('B', [num(b[0]), num(b[1])]) +
      row('B − A', [num(b[0] - a[0]), num(b[1] - a[1])]) + row('B : A', q, 'q') + '</tbody></table>';
  }

  // ---------- Schritt 4: Intervall, Thermometer mit zwei Skalen ----------
  (function interval() {
    var svg = $('sk3-fig');
    svg.setAttribute('viewBox', '0 0 480 400');
    var A = knob('sk3-a', draw), B = knob('sk3-b', draw);
    function F(c) { return c * 9 / 5 + 32; }
    function Y(c) { return 350 - (c + 20) * 5; } // −20 °C bis 40 °C
    function draw() {
      var a = A(), b = B(), s = '', c, f, hi = Math.max(a, b);
      s += '<rect class="glass" x="222" y="38" width="36" height="336" rx="18"/>';
      s += '<rect class="merc" x="230" y="' + Y(hi) + '" width="20" height="' + (366 - Y(hi)) + '" rx="8"/>';
      s += text(196, 24, '°C', 'cap') + text(284, 24, '°F', 'cap');
      for (c = -20; c <= 40; c += 10) {
        s += line(210, Y(c), 222, Y(c), c === 0 ? 'ax zero' : 'ax') + text(203, Y(c) + 6, num(c), 'tick' + (c === 0 ? ' zero' : ''), 'end');
      }
      for (f = 0; f <= 100; f += 20) {
        var y = Y((f - 32) * 5 / 9);
        s += line(258, y, 270, y, f === 0 ? 'ax zero' : 'ax') + text(277, y + 6, num(f), 'tick' + (f === 0 ? ' zero' : ''), 'start');
      }
      [[a, 'A', 'n0'], [b, 'B', 'n1']].forEach(function (m, i) {
        // A links, B rechts
        var x1 = i ? 330 : 150, x2 = i ? 312 : 168, yy = Y(m[0]);
        s += '<g class="mark ' + m[2] + '">' + line(222, yy, 258, yy, 'cutline') +
          '<path d="M' + x1 + ' ' + (yy - 9) + 'L' + x2 + ' ' + yy + 'L' + x1 + ' ' + (yy + 9) + 'Z"/>' +
          text(i ? 340 : 140, yy + 7, m[1] + ' = ' + num(m[0]) + ' °C', 'big', i ? 'start' : 'end') + '</g>';
      });
      svg.innerHTML = s;
      var fa = F(a), fb = F(b);
      var none = tr('geht nicht', 'impossible');
      $('sk3-out').innerHTML = units(['°C', '°F'], [a, fa], [b, fb], [a === 0 ? none : num(b / a, 3), Math.abs(fa) < 1e-9 ? none : num(fb / fa, 3)]) +
        '<div class="vrow note">' + (a === b
          ? tr('Stell zwei verschiedene Temperaturen ein.', 'Choose two different temperatures.')
          : tr('B : A ist in jeder Einheit anders. Das Verhältnis sagt also nichts über die Wärme aus.', 'B : A is different in each unit. So the ratio says nothing about the warmth.')) + '</div>';
    }
    draw();
  })();

  // ---------- Schritt 5: Ratio, Lineal mit cm und Zoll ----------
  (function ratio() {
    var svg = $('sk4-fig');
    svg.setAttribute('viewBox', '0 0 480 270');
    var A = knob('sk4-a', draw), B = knob('sk4-b', draw), IN = 2.54;
    function X(c) { return 40 + c * 20; }
    function draw() {
      var a = A(), b = B(), s = '', i;
      [[a, 'A', 'n0', 20], [b, 'B', 'n1', 66]].forEach(function (m) {
        var w = X(m[0]) - 40, inside = w > 100;
        s += '<g class="mark ' + m[2] + '"><rect x="40" y="' + m[3] + '" width="' + w + '" height="34" rx="5"/>' +
          text(inside ? 52 : X(m[0]) + 10, m[3] + 24, m[1] + ' = ' + num(m[0]) + ' cm', 'big' + (inside ? ' in' : ''), 'start') + '</g>';
      });
      s += '<rect class="ruler" x="26" y="122" width="440" height="100" rx="8"/>' + line(40, 12, 40, 236, 'zeroline');
      for (i = 0; i <= 20; i++) {
        s += line(X(i), 122, X(i), i % 5 ? 131 : 138, i ? 'ax' : 'ax zero');
        if (i % 5 === 0) s += text(X(i), 157, i, 'tick' + (i ? '' : ' zero'));
      }
      for (i = 0; i * IN <= 20; i++) s += line(X(i * IN), 222, X(i * IN), 208, i ? 'ax' : 'ax zero') + text(X(i * IN), 201, i, 'tick' + (i ? '' : ' zero'));
      s += text(415, 176, 'cm', 'cap') + text(X(7 * IN) + 38, 202, tr('Zoll', 'inch'), 'cap');
      s += text(40, 258, tr('gemeinsamer Nullpunkt', 'shared zero'), 'tick zero', 'start');
      svg.innerHTML = s;
      var q = num(b / a);
      $('sk4-out').innerHTML = units(['cm', tr('Zoll', 'inch')], [a, a / IN], [b, b / IN], [q, q]) +
        '<div class="vrow ok">' + (a === b
          ? tr('Beide sind gleich lang.', 'Both have the same length.')
          : tr('B ist ' + q + '-mal so lang wie A, egal in welcher Einheit.', 'B is ' + q + ' times as long as A, in any unit.')) + '</div>';
    }
    draw();
  })();

  // ---------- Schritt 6: Celsius und Kelvin, Säulen ab dem absoluten Nullpunkt ----------
  (function kelvin() {
    var svg = $('skk-fig');
    svg.setAttribute('viewBox', '0 0 480 420');
    var A = knob('skk-a', draw), B = knob('skk-b', draw);
    function K(c) { return c + 273.15; }
    function Y(k) { return 372 - k * 0.55; }
    function draw() {
      var a = A(), b = B(), s = '', i;
      s += text(92, 22, '°C', 'cap', 'end') + text(388, 22, 'K', 'cap', 'start');
      s += line(110, Y(600), 110, Y(0), 'ax') + line(370, Y(600), 370, Y(0), 'ax');
      for (i = -200; i <= 300; i += 100) s += line(98, Y(K(i)), 110, Y(K(i)), i ? 'ax' : 'ax zero') + text(92, Y(K(i)) + 6, num(i), 'tick' + (i ? '' : ' zero'), 'end');
      for (i = 0; i <= 600; i += 100) s += line(370, Y(i), 382, Y(i), i ? 'ax' : 'ax zero') + text(388, Y(i) + 6, i, 'tick' + (i ? '' : ' zero'), 'start');
      [[a, 'A', 'n0', 177], [b, 'B', 'n1', 303]].forEach(function (m) {
        var y = Y(K(m[0]));
        s += '<g class="mark ' + m[2] + '"><rect x="' + (m[3] - 38) + '" y="' + y + '" width="76" height="' + (Y(0) - y) + '" rx="4"/>' +
          text(m[3], y - 10, m[1] + ' = ' + num(m[0]) + ' °C', 'big') + '</g>';
      });
      s += line(98, Y(0), 370, Y(0), 'zeroline') + text(240, 402, tr('absoluter Nullpunkt: −273,15 °C = 0 K', 'absolute zero: −273.15 °C = 0 K'), 'tick zero');
      svg.innerHTML = s;
      var ka = K(a), kb = K(b), q = num(kb / ka, 3);
      $('skk-out').innerHTML = units(['°C', 'K'], [a, ka], [b, kb], [a === 0 ? tr('geht nicht', 'impossible') : num(b / a, 3), q]) +
        '<div class="vrow ok">' + (a === b
          ? tr('Beide sind gleich warm.', 'Both are equally warm.')
          : tr('Nur Kelvin zählt: B ist rund ' + num(kb / ka) + '-mal so warm wie A.', 'Only kelvin counts: B is about ' + num(kb / ka) + ' times as warm as A.')) + '</div>';
    }
    all('#skk-pre button').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-p').split(',');
        ['skk-a', 'skk-b'].forEach(function (id, i) { $(id).value = p[i]; $(id + '-r').value = p[i]; });
        draw();
      });
    });
    draw();
  })();

  // ---------- Schritt 7: Treppe ----------
  (function climb() {
    var svg = $('sk5-fig'), chips = all('#sk5-lv button');
    var CAN = tr([
      ['Gleich oder verschieden?', 'Modus'],
      ['Größer oder kleiner?', 'Median'],
      ['Wie groß ist der Abstand?', 'arithmetisches Mittel'],
      ['Wievielmal so groß?', 'geometrisches Mittel']
    ], [
      ['Same or different?', 'mode'],
      ['Larger or smaller?', 'median'],
      ['How big is the distance?', 'arithmetic mean'],
      ['How many times as big?', 'geometric mean']
    ]);
    svg.setAttribute('viewBox', '0 0 480 270');
    function show(i) {
      press(chips, i);
      svg.innerHTML = stairs(480, 268, i, ['= &nbsp;≠', '&lt; &nbsp;&gt;', '+ &nbsp;−', '· &nbsp;:']);
      $('sk5-out').innerHTML = CAN.map(function (c, k) {
        var ok = k <= i;
        return '<div class="vrow can' + (ok ? '' : ' no') + '"><span class="' + (ok ? 'good' : 'bad') + '" aria-label="' + (ok ? tr('erlaubt', 'allowed') : tr('nicht erlaubt', 'not allowed')) + '">' + (ok ? '✓' : '✗') + '</span><span>' + c[0] + '<small>' + c[1] + '</small></span></div>';
      }).join('');
    }
    chips.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    svg.addEventListener('click', function (ev) { var g = ev.target.closest('.stufe'); if (g) show(+g.getAttribute('data-i')); });
    show(1);
  })();

  // ---------- Schritt 8: Drei Fragen ----------
  (function decide() {
    var svg = $('sk6-fig'), at = 0, done = -1;
    var Q = tr(['Kann man die Antworten sinnvoll ordnen?', 'Sind die Abstände gleich groß und messbar?', 'Gibt es einen echten Nullpunkt („gar nichts“)?'],
      ['Can you put the answers in a meaningful order?', 'Are the distances equal and measurable?', 'Is there a true zero (“nothing at all”)?']);
    var SHORT = tr(['Sinnvoll ordnen?', 'Gleiche Abstände?', 'Echter Nullpunkt?'], ['Meaningful order?', 'Equal distances?', 'True zero?']);
    var WHY = tr([
      'Die Antworten sind nur Namen. Du darfst zählen und den Modus angeben.',
      'Die Reihenfolge zählt, die Abstände nicht. Du darfst den Median angeben.',
      'Abstände sind sinnvoll, „doppelt so viel“ nicht. Du darfst den Mittelwert angeben.',
      'Alles ist erlaubt, auch „doppelt so viel“.'
    ], [
      'The answers are only names. You may count and give the mode.',
      'The order matters, the distances do not. You may give the median.',
      'Distances make sense, “twice as much” does not. You may give the mean.',
      'Everything is allowed, even “twice as much”.'
    ]);
    var yes = tr('ja', 'yes'), no = tr('nein', 'no');
    svg.setAttribute('viewBox', '0 0 480 372');
    function res(i, x, y) {
      return '<g class="stufe n' + i + (done === i ? ' hit' : done >= 0 ? ' off' : '') + '"><rect x="' + x + '" y="' + y + '" width="140" height="48" rx="24"/>' + text(x + 70, y + 31, NAMES[i], 'sname') + '</g>';
    }
    function draw() {
      var s = '', i, last = done < 0 ? at : done; // so viele Fragen wurden mit Ja beantwortet
      for (i = 0; i < 3; i++) {
        var y = 10 + i * 100, isNo = done === i, isYes = last > i;
        s += line(240, y + 28, 324, y + 28, 'way' + (isNo ? ' on' : '')) + text(290, y + 20, no, 'yn');
        s += line(125, y + 56, 125, y + 104, 'way' + (isYes ? ' on' : '')) + text(137, y + 84, yes, 'yn', 'start');
        s += '<rect class="ask' + (done < 0 && at === i ? ' now' : isYes || isNo ? ' was' : '') + '" x="10" y="' + y + '" width="230" height="56" rx="12"/>' + text(125, y + 35, (i + 1) + '. ' + SHORT[i], 'askt');
        s += res(i, 326, y + 4);
      }
      svg.innerHTML = s + res(3, 55, 314);
      $('sk6-q').innerHTML = done < 0 ? '<b>' + tr('Frage ', 'Question ') + (at + 1) + ':</b> ' + Q[at] : '<b class="n' + done + '">' + NAMES[done] + '</b><br>' + WHY[done];
      $('sk6-yn').hidden = done >= 0;
      $('sk6-re').hidden = done < 0 && at === 0;
    }
    $('sk6-y').addEventListener('click', function () { if (at === 2) done = 3; else at++; draw(); });
    $('sk6-n').addEventListener('click', function () { done = at; draw(); });
    $('sk6-re').addEventListener('click', function () { at = 0; done = -1; draw(); $('sk6-y').focus({ preventScroll: true }); });
    draw();
  })();

  // ---------- Schritt 9: diskret oder stetig, hineinzoomen ----------
  (function zoom() {
    var svg = $('sk7-fig'), seg = all('#sk7-seg button'), rng = $('sk7-z'), mode = 0;
    // from/step je Zoomstufe, win = Teilstrich, bei dem weiter hineingezoomt wird
    var S = [
      { from: [0, 2, 2.4, 2.46], win: [2, 4, 6], c: 'n0' },
      { from: [170, 172, 172.4, 172.46], win: [2, 4, 6], c: 'n2' }
    ];
    svg.setAttribute('viewBox', '0 0 480 372');
    function X(i) { return 40 + i * 40; }
    function draw() {
      var z = +rng.value, d = S[mode], s = '', k, i;
      press(seg, mode);
      for (k = 0; k <= z; k++) {
        var y = 40 + k * 95, step = Math.pow(10, -k);
        if (k > 0) {
          var w = d.win[k - 1], py = y - 95;
          s += '<path class="lens" d="M' + X(w) + ' ' + (py + 35) + 'H' + X(w + 1) + 'L' + X(10) + ' ' + (y - 12) + 'H' + X(0) + 'Z"/>';
        }
        s += line(X(0) - 14, y, X(10) + 14, y, 'ax');
        if (mode) s += line(X(0) - 14, y, X(10) + 14, y, 'full ' + d.c);
        for (i = 0; i <= 10; i++) {
          var v = d.from[k] + i * step, whole = Math.abs(v - Math.round(v)) < 1e-9;
          s += line(X(i), y - 6, X(i), y + 6, 'ax');
          if (!mode && whole) s += '<circle class="dot ' + d.c + '" cx="' + X(i) + '" cy="' + y + '" r="8"/>';
          if (i % (k ? 5 : 1) === 0 && (mode === 0 || i % 5 === 0)) s += text(X(i), y + 27, fix(v, k), 'tick');
        }
      }
      svg.innerHTML = s;
      var a = fix(d.from[z], z), b = fix(d.from[z] + 10 * Math.pow(10, -z), z);
      $('sk7-out').innerHTML = mode === 0
        ? '<div class="vrow"><b>' + tr('Diskret', 'Discrete') + '</b></div><div class="vrow">' + (z === 0
          ? tr('Jeder Punkt ist eine mögliche Antwort.', 'Every dot is a possible answer.')
          : z === 1 ? tr('Zwischen 2 und 3 Geschwistern gibt es nichts.', 'There is nothing between 2 and 3 siblings.')
            : tr('Hier ist alles leer. Auch genaueres Hinschauen hilft nicht.', 'Everything is empty here. Looking closer does not help.')) + '</div>'
        : '<div class="vrow"><b>' + tr('Stetig', 'Continuous') + '</b></div><div class="vrow">' + tr('Zwischen ' + a + ' cm und ' + b + ' cm ist jeder Wert möglich.', 'Every value between ' + a + ' cm and ' + b + ' cm is possible.') + '</div>';
      rng.setAttribute('aria-valuetext', tr('Zoomstufe ', 'Zoom level ') + z);
    }
    seg.forEach(function (b, i) { b.addEventListener('click', function () { mode = i; draw(); }); });
    rng.addEventListener('input', draw);
    draw();
  })();

  // ---------- Übungen ----------
  // [DE, EN, Skala 0–3, stetig 0/1, Begründung DE, Begründung EN]
  var EASY = [
    ['Augenfarbe', 'Eye colour', 0, 0, 'Farben sind nur Namen. Keine Augenfarbe ist „mehr“ als eine andere.', 'Colours are only names. No eye colour is “more” than another.'],
    ['Blutgruppe', 'Blood group', 0, 0, 'A, B, AB und 0 sind nur Bezeichnungen ohne Reihenfolge.', 'A, B, AB and O are only labels without an order.'],
    ['Lieblingsfach', 'Favourite subject', 0, 0, 'Die Fächer sind Namen. Man kann nur zählen, wie oft jedes vorkommt.', 'Subjects are names. You can only count how often each one occurs.'],
    ['Verkehrsmittel am Schulweg', 'Means of transport to school', 0, 0, 'Bus, Rad oder zu Fuß: nur Namen, keine Reihenfolge.', 'Bus, bike or on foot: only names, no order.'],
    ['Platzierung beim Skirennen', 'Placing in a ski race', 1, 0, 'Es gibt eine Reihenfolge, aber der Abstand zwischen 1. und 2. kann winzig oder riesig sein.', 'There is an order, but the gap between 1st and 2nd can be tiny or huge.'],
    ['T-Shirt-Größe (S, M, L, XL)', 'T-shirt size (S, M, L, XL)', 1, 0, 'S < M < L < XL ist eine Reihenfolge. Wie viel größer L als M ist, sagt sie nicht.', 'S < M < L < XL is an order. It does not say how much larger L is than M.'],
    ['Zufriedenheit (gar nicht, eher nicht, eher, sehr)', 'Satisfaction (not at all, rather not, fairly, very)', 1, 0, 'Man kann ordnen, aber die Abstände zwischen den Antworten sind nicht messbar.', 'You can order the answers, but the distances between them cannot be measured.'],
    ['Schärfe im Restaurant (mild, mittel, scharf)', 'Spiciness on the menu (mild, medium, hot)', 1, 0, 'Es gibt eine Reihenfolge, aber keine messbaren Abstände.', 'There is an order, but no measurable distances.'],
    ['Lufttemperatur in °C', 'Air temperature in °C', 2, 1, 'Abstände passen, aber 0 °C heißt nicht „keine Temperatur“. Dazwischen ist jeder Wert möglich.', 'Distances work, but 0 °C does not mean “no temperature”. Every value in between is possible.'],
    ['Geburtsjahr', 'Year of birth', 2, 0, 'Abstände in Jahren passen, aber das Jahr 0 ist willkürlich gewählt. Jahreszahlen sind ganze Zahlen, also diskret.', 'Distances in years work, but the start of the calendar was chosen arbitrarily. Years are whole numbers, so discrete.'],
    ['Körpergröße in cm', 'Height in cm', 3, 1, '0 cm heißt „gar keine Länge“. 180 cm ist doppelt so groß wie 90 cm. Größe wird gemessen, also stetig.', '0 cm means “no length at all”. 180 cm is twice as tall as 90 cm. Height is measured, so continuous.'],
    ['Anzahl der Geschwister', 'Number of siblings', 3, 0, '0 heißt „gar keine“, 4 sind doppelt so viele wie 2. Man zählt, also diskret.', '0 means “none at all”, 4 is twice as many as 2. You count, so discrete.'],
    ['Laufzeit über 100 m', 'Running time over 100 m', 3, 1, '0 s heißt „gar keine Zeit“. Zeit wird gemessen, also stetig.', '0 s means “no time at all”. Time is measured, so continuous.'],
    ['Masse eines Pakets in kg', 'Mass of a parcel in kg', 3, 1, '0 kg heißt „gar keine Masse“. 6 kg sind doppelt so viel wie 3 kg. Gemessen, also stetig.', '0 kg means “no mass at all”. 6 kg is twice as much as 3 kg. Measured, so continuous.'],
    ['Anzahl der Tore in einem Spiel', 'Number of goals in a match', 3, 0, '0 heißt „gar kein Tor“. Tore werden gezählt, also diskret.', '0 means “no goal at all”. Goals are counted, so discrete.']
  ];
  var HARD = [
    ['Postleitzahl', 'Postcode (as in Austria, e.g. 4563)', 0, 0, 'Sieht aus wie eine Zahl, ist aber nur ein Name für einen Ort. Ein Mittelwert von Postleitzahlen ergibt keinen Sinn.', 'It looks like a number but is only a name for a place. A mean of postcodes makes no sense.'],
    ['Rückennummer im Fußball', 'Shirt number in football', 0, 0, 'Nummer 10 ist nicht doppelt so gut wie Nummer 5. Die Zahl ist nur ein Name.', 'Number 10 is not twice as good as number 5. The number is only a name.'],
    ['Telefonnummer', 'Phone number', 0, 0, 'Mit Telefonnummern rechnet man nicht. Sie sind nur Namen aus Ziffern.', 'You do not calculate with phone numbers. They are only names made of digits.'],
    ['Geschwommen? (0 = nein, 1 = ja)', 'Been swimming? (0 = no, 1 = yes)', 0, 0, '0 und 1 sind hier nur Codes für „nein“ und „ja“.', '0 and 1 are only codes for “no” and “yes” here.'],
    ['Schulnote (1 bis 5)', 'Austrian school grade (1 to 5)', 1, 0, 'Es gibt eine Reihenfolge, aber der Schritt von 1 auf 2 ist nicht unbedingt so groß wie von 4 auf 5.', 'There is an order, but the step from 1 to 2 is not necessarily as big as from 4 to 5.'],
    ['Hotelsterne', 'Hotel stars', 1, 0, 'Vier Sterne sind besser als zwei, aber nicht „doppelt so gut“.', 'Four stars are better than two, but not “twice as good”.'],
    ['Höchster Schulabschluss', 'Highest level of education', 1, 0, 'Man kann die Abschlüsse ordnen, aber keine Abstände ausrechnen.', 'You can order the levels, but you cannot calculate distances.'],
    ['Lawinenwarnstufe (1 bis 5)', 'Avalanche danger level (1 to 5)', 1, 0, 'Stufe 4 ist gefährlicher als Stufe 2, aber nicht „doppelt so gefährlich“. Die Abstände sind nicht gleich.', 'Level 4 is more dangerous than level 2, but not “twice as dangerous”. The distances are not equal.'],
    ['Uhrzeit bei der Ankunft', 'Time of day on arrival', 2, 1, 'Abstände passen (von 8 bis 10 Uhr sind es 2 Stunden), aber 0 Uhr heißt nicht „keine Zeit“. Zeit läuft ohne Sprünge, also stetig.', 'Distances work (from 8:00 to 10:00 is 2 hours), but 0:00 does not mean “no time”. Time runs without jumps, so continuous.'],
    ['Wassertemperatur in °F', 'Water temperature in °F', 2, 1, 'Auch bei Fahrenheit ist der Nullpunkt willkürlich gewählt.', 'The zero of Fahrenheit was chosen arbitrarily, too.'],
    ['Temperatur in Kelvin', 'Temperature in kelvin', 3, 1, '0 K ist der absolute Nullpunkt, tiefer geht es nicht. Darum ist Kelvin im Unterschied zu °C eine Ratioskala.', '0 K is absolute zero, it cannot get colder. So unlike °C, kelvin is a ratio scale.'],
    ['Körpergröße, auf ganze cm gerundet', 'Height, rounded to whole cm', 3, 1, 'Gerundet wird nur beim Aufschreiben. Das Merkmal selbst kann jeden Zwischenwert annehmen, also stetig.', 'Only the written value is rounded. Height itself can take every value in between, so continuous.'],
    ['Zahl der Einwohner einer Stadt', 'Population of a city', 3, 0, 'Auch wenn die Zahlen riesig sind: Menschen werden gezählt, also diskret.', 'Even if the numbers are huge: people are counted, so discrete.'],
    ['Dauer eines Telefonats', 'Length of a phone call', 3, 1, 'Eine Dauer hat einen echten Nullpunkt (anders als die Uhrzeit). 10 Minuten sind doppelt so lang wie 5.', 'A length of time has a true zero (unlike the time of day). 10 minutes is twice as long as 5.'],
    ['Anzahl der Schritte pro Tag', 'Number of steps per day', 3, 0, '0 heißt „gar kein Schritt“. Schritte werden gezählt, also diskret.', '0 means “no step at all”. Steps are counted, so discrete.']
  ];
  (function quiz() {
    var level = 0, cur, bag = [], last = null, right = 0, total = 0, checked = false, pickS = -1, pickD = -1;
    var segs = all('#sk-ex-seg button'), bs = all('#sk-ex-s button'), bd = all('#sk-ex-d button');
    var DS = tr(['diskret', 'stetig'], ['discrete', 'continuous']);
    var check = $('sk-ex-check');
    function mark(list, pick, sol) {
      list.forEach(function (b, i) {
        b.setAttribute('aria-pressed', i === pick ? 'true' : 'false');
        b.classList.toggle('is-ok', checked && i === sol);
        b.classList.toggle('is-bad', checked && i === pick && i !== sol);
        b.disabled = checked;
      });
    }
    function draw() {
      mark(bs, pickS, cur[2]);
      mark(bd, pickD, cur[3]);
      $('sk-ex-dbox').hidden = level === 0;
      check.disabled = checked || pickS < 0 || (level > 0 && pickD < 0);
      $('sk-ex-sol').hidden = !checked;
      $('sk-ex-score').textContent = total ? tr(right + ' von ' + total + ' richtig', right + ' of ' + total + ' correct') : '';
    }
    function next() {
      if (!bag.length) {
        bag = shuffle((level === 2 ? HARD : EASY).slice());
        // gleiche Aufgabe nicht zweimal hintereinander
        if (bag[bag.length - 1] === last) bag.unshift(bag.pop());
      }
      cur = last = bag.pop();
      checked = false; pickS = pickD = -1;
      $('sk-ex-q').textContent = tr(cur[0], cur[1]);
      draw();
    }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { pickS = i; draw(); }); });
    bd.forEach(function (b, i) { b.addEventListener('click', function () { pickD = i; draw(); }); });
    check.addEventListener('click', function () {
      var ok = pickS === cur[2] && (level === 0 || pickD === cur[3]);
      checked = true; total++; if (ok) right++;
      var why = tr(cur[4], cur[5]);
      if (level > 0 && cur[2] < 2) why += tr(' Einzelne Kategorien sind immer diskret.', ' Separate categories are always discrete.');
      $('sk-ex-sol').innerHTML = '<div class="vrow"><span class="' + (ok ? 'good' : 'bad') + '">' + (ok ? '✓ ' + tr('Richtig', 'Correct') : '✗ ' + tr('Leider nicht', 'Not quite')) + '</span>: <b class="n' + cur[2] + '">' + NAMES[cur[2]] + '</b>' + (level > 0 ? ', <b>' + DS[cur[3]] + '</b>' : '') + '</div><div class="vrow why"></div>';
      $('sk-ex-sol').querySelector('.why').textContent = why;
      draw();
      $('sk-ex-new').focus({ preventScroll: true });
    });
    $('sk-ex-new').addEventListener('click', next);
    segs.forEach(function (b, i) {
      b.addEventListener('click', function () { level = i; bag = []; right = total = 0; press(segs, i); next(); });
    });
    next();
  })();
})();
