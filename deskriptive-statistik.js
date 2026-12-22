// Lern-Tool deskriptive Statistik (DE und EN): von n bis zur Standardabweichung.
// Farben: Minimum/Maximum/Quartile blau (n0), arithmetisches Mittel orange (n1), Median grün (n2), Modus violett (n3), Ausreißer rot.
// Quartile: Median der unteren/oberen Hälfte. Bei ungerader Anzahl kommt der mittlere Wert so zu beiden Hälften dazu
// (oder bleibt weg), dass jede Hälfte ungerade viele Werte hat. Das passt zur Definition in der Formelsammlung der Reifeprüfung.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function $(id) { return document.getElementById(id); }
  function tr(de, en) { return EN ? en : de; }
  // Zahl mit höchstens d Nachkommastellen, Komma im Deutschen, echtes Minus
  function num(x, d) {
    var p = Math.pow(10, d == null ? 2 : d), r = Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * p) / p;
    var s = String(Math.abs(r));
    if (!EN) s = s.replace('.', ',');
    return (r < 0 ? '−' : '') + s;
  }
  // "= 2,5" oder "≈ 2,33", je nachdem, ob gerundet wurde
  function eq(x) { return (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '= ' : '≈ ') + num(x); }
  function text(x, y, s, cls, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>';
  }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function press(list, i) { list.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function knob(id, cb) {
    var n = $(id), r = $(id + '-r');
    r.addEventListener('input', function () { n.value = r.value; cb(); });
    n.addEventListener('input', function () { if (n.value !== '' && isFinite(+n.value)) { r.value = n.value; cb(); } });
    n.addEventListener('change', function () { n.value = r.value; cb(); });
    return function () { return +r.value; };
  }
  var XQ = '<span class="xq">x</span>', Q1 = 'q<sub>1</sub>', Q3 = 'q<sub>3</sub>';

  // ---------- Rechnen ----------
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function mean(a) { return sum(a) / a.length; }
  function median(s) { var n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function halves(s) {
    var n = s.length, k = Math.floor(n / 2), withMid = n % 2 === 1 && k % 2 === 0;
    return { lo: s.slice(0, withMid ? k + 1 : k), hi: s.slice(withMid ? k : n - k), withMid: withMid };
  }
  function variance(a, m) { return sum(a.map(function (v) { return (v - m) * (v - m); })) / a.length; }
  function counts(s) {
    var out = [];
    s.forEach(function (v) { var l = out[out.length - 1]; if (l && l[0] === v) l[1]++; else out.push([v, 1]); });
    return out;
  }
  // Leeres Ergebnis: alle Werte kommen gleich oft vor, es gibt keinen Modus
  function modes(c) {
    var top = Math.max.apply(null, c.map(function (e) { return e[1]; }));
    var m = c.filter(function (e) { return e[1] === top; });
    return c.length > 1 && m.length === c.length ? [] : m.map(function (e) { return e[0]; });
  }
  function stats(a) {
    var s = sorted(a), h = halves(s), c = counts(s), m = mean(s), v = variance(s, m);
    return { s: s, n: s.length, min: s[0], max: s[s.length - 1], range: s[s.length - 1] - s[0], c: c, mo: modes(c), med: median(s),
      h: h, q1: median(h.lo), q3: median(h.hi), iqr: median(h.hi) - median(h.lo), sum: sum(s), m: m, v: v, sd: Math.sqrt(v) };
  }

  // Das Beispiel, das sich durch die ganze Seite zieht: Schulweg in km (null = keine Angabe)
  var ASKED = [5, 3, null, 20, 4, 5, 2, 9, 3, null, 4, 5];
  var DATA = ASKED.filter(function (v) { return v !== null; }), SORTED = sorted(DATA);

  // ---------- Bausteine für Grafiken ----------
  function card(x, y, w, h, t, cls) {
    return '<g class="kc ' + (cls || '') + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/>' + text(x + w / 2, y + h / 2 + 7, t, 'kt') + '</g>';
  }
  // Klammer unter/über einem Bereich
  function brace(x1, x2, y, t, cls, up) {
    var d = up ? 9 : -9;
    return '<g class="brace ' + cls + '"><path d="M' + x1 + ' ' + (y + d) + 'V' + y + 'H' + x2 + 'V' + (y + d) + '"/>' + text((x1 + x2) / 2, up ? y - 10 : y + 24, t, 'bt') + '</g>';
  }
  // Punkte über einer Zahlengeraden stapeln
  function dots(vals, X, y, r, cls) {
    var seen = {};
    return vals.map(function (v, i) {
      seen[v] = (seen[v] || 0) + 1;
      return '<circle class="pkt ' + (cls ? cls(v, i) : '') + '" cx="' + X(v) + '" cy="' + (y - r - 3 - (seen[v] - 1) * (2 * r + 2)) + '" r="' + r + '"/>';
    }).join('');
  }
  function axis(X, from, to, step, y) {
    var s = line(X(from) - 10, y, X(to) + 10, y, 'ax'), v;
    for (v = from; v <= to + 1e-9; v += step) s += line(X(v), y - 5, X(v), y + 5, 'ax') + text(X(v), y + 25, num(v), 'tick');
    return s;
  }

  // ---------- Einleitung ----------
  (function intro() {
    var X = function (v) { return 22 + v * 15.5; };
    $('ds-intro').innerHTML = dots(SORTED, X, 130, 9, function (v) { return v === 20 ? 'out' : ''; }) + axis(X, 0, 20, 5, 130) +
      text(X(4), 48, tr('typisch', 'typical'), 'cap') + text(X(20), 98, tr('Ausreißer', 'outlier'), 'cap red', 'end') +
      text(178, 184, tr('Schulweg in km', 'way to school in km'), 'cap');
  })();

  // ---------- Schritt 1: n, gültig, fehlend ----------
  (function missing() {
    var svg = $('ds1-fig'), off = ASKED.map(function (v) { return v === null; });
    var ALT = ASKED.map(function (v) { return v === null ? 6 : v; }); // Wert, falls eine leere Karte angetippt wird
    svg.setAttribute('viewBox', '0 0 480 190');
    var WORDS = tr(['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf'],
      ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven']);
    // Satz über der Grafik, passend zur Anzahl der leeren Karten
    function sentence(miss, n) {
      var w = '<strong>' + WORDS[miss] + '</strong>';
      if (miss === 0) return tr('<strong>Alle</strong> Kinder antworten, kein Wert <strong>fehlt</strong>. Alle Werte sind <strong>gültig</strong>.', '<strong>All</strong> children answer, so no value is <strong>missing</strong>. All values are <strong>valid</strong>.');
      if (miss === n) return tr('<strong>Kein</strong> Kind gibt etwas an, alle Werte <strong>fehlen</strong>. Kein Wert ist <strong>gültig</strong>.', '<strong>No</strong> child gives an answer, so all values are <strong>missing</strong>. No value is <strong>valid</strong>.');
      return (miss === 1
        ? tr(w + ' Kind gibt nichts an, sein Wert <strong>fehlt</strong>.', w + ' child gives no answer, so this value is <strong>missing</strong>.')
        : tr(w + ' Kinder geben nichts an, ihre Werte <strong>fehlen</strong>.', w + ' children give no answer, so their values are <strong>missing</strong>.')) + ' ' +
        (miss === n - 1 ? tr('Nur ein Wert ist <strong>gültig</strong>.', 'Only one value is <strong>valid</strong>.') : tr('Alle anderen Werte sind <strong>gültig</strong>.', 'All other values are <strong>valid</strong>.'));
    }
    function draw() {
      svg.innerHTML = off.map(function (o, i) {
        var x = 4 + (i % 6) * 80, y = 8 + Math.floor(i / 6) * 92;
        return '<g data-i="' + i + '" class="tap" tabindex="0" role="button" aria-label="' + tr('Kind ', 'Child ') + (i + 1) + ': ' + (o ? tr('keine Angabe', 'no answer') : ALT[i] + ' km') + '">' + card(x, y, 72, 80, o ? '–' : ALT[i], o ? 'leer' : 'n2') + '</g>';
      }).join('');
      var miss = off.filter(Boolean).length, n = off.length;
      $('ds1-text').innerHTML = sentence(miss, n);
      $('ds1-out').innerHTML = row(tr('Befragt', 'Asked') + ': <b>n = ' + n + '</b>') +
        row(tr('Fehlende Werte', 'Missing values') + ': <b>' + miss + '</b>') +
        row(tr('Gültige Werte', 'Valid values') + ': ' + n + ' − ' + miss + ' = <b class="n2">' + (n - miss) + '</b>');
    }
    function flip(ev) {
      var g = ev.target.closest('.tap');
      if (!g) return;
      var i = +g.getAttribute('data-i');
      off[i] = !off[i];
      draw();
      if (ev.type === 'keydown') svg.querySelector('[data-i="' + i + '"]').focus();
    }
    svg.addEventListener('click', flip);
    svg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flip(ev); } });
    draw();
  })();

  // ---------- Schritt 2: ordnen, Minimum, Maximum, Spannweite ----------
  (function order() {
    var svg = $('ds2-fig'), btn = $('ds2-go'), on = false;
    svg.setAttribute('viewBox', '0 0 480 190');
    // Zielplatz jeder Karte in der geordneten Liste
    var place = DATA.map(function (v, i) { return DATA.filter(function (w, k) { return w < v || (w === v && k < i); }).length; });
    svg.innerHTML = DATA.map(function (v, i) {
      var end = place[i] === 0 || place[i] === DATA.length - 1;
      return '<g class="slide" data-i="' + i + '">' + card(2, 60, 44, 56, v, end ? 'end' : '') + '</g>';
    }).join('') + '<g class="late">' + text(26, 44, 'Min', 'lab n0') + text(456, 44, 'Max', 'lab n0') + brace(26, 458, 142, tr('Spannweite', 'range') + ': 20 − 2 = 18', 'n0') + '</g>';
    function draw() {
      svg.classList.toggle('sorted', on);
      all('#ds2-fig .slide').forEach(function (g, i) { g.style.transform = 'translateX(' + (on ? place[i] : i) * 48 + 'px)'; });
      btn.textContent = on ? tr('Wieder durcheinander', 'Mix up again') : tr('Der Größe nach ordnen', 'Put in order');
      $('ds2-out').innerHTML = on
        ? row('Minimum: <b class="n0">2 km</b>') + row('Maximum: <b class="n0">20 km</b>') + row(tr('Spannweite', 'Range') + ': 20 − 2 = <b class="n0">18 km</b>')
        : row(tr('Noch durcheinander. Findest du den kleinsten und den größten Wert?', 'Still mixed up. Can you find the smallest and the largest value?'));
    }
    btn.addEventListener('click', function () { on = !on; draw(); });
    draw();
  })();

  // ---------- Schritt 3: Ausreißer mit freiem Auge ----------
  (function outlier() {
    var svg = $('ds3-fig'), rest = SORTED.slice(0, 9), val = knob('ds3-v', draw);
    svg.setAttribute('viewBox', '0 0 480 190');
    function X(v) { return 20 + v * 22; }
    function draw() {
      var v = val(), gap = v - 9, lv = gap <= 3 ? 0 : gap < 7 ? 1 : 2;
      svg.innerHTML = dots(rest.concat(v), X, 130, 10, function (w, i) { return i === 9 ? (lv === 2 ? 'out' : 'neu') : ''; }) + axis(X, 0, 20, 2, 130) +
        (gap > 1 ? brace(X(9), X(v), 92, tr('Lücke: ', 'gap: ') + gap + ' km', lv === 2 ? 'red' : 'grau', true) : '') +
        text(240, 182, tr('Schulweg in km', 'way to school in km'), 'cap');
      $('ds3-out').innerHTML = row([
        tr('<b>Kein Ausreißer.</b> Der Wert liegt noch bei den anderen.', '<b>Not an outlier.</b> The value is still close to the others.'),
        tr('<b>Grenzfall.</b> Hier darf man verschiedener Meinung sein.', '<b>Borderline.</b> People may see this differently.'),
        tr('<b class="bad">Ausreißer.</b> Der Wert liegt weit weg von allen anderen.', '<b class="bad">Outlier.</b> The value is far away from all the others.')
      ][lv]) + row(tr('Spannweite', 'Range') + ': ' + v + ' − 2 = <b>' + (v - 2) + ' km</b>');
    }
    draw();
  })();

  // Säulen; items: [Name, Höhe, Beschriftung, Klasse]
  function bars(items, W, base, unit) {
    var bw = (W - 20) / items.length;
    return line(10, base, W - 10, base, 'ax') + items.map(function (it, i) {
      var h = it[1] * unit, x = 10 + i * bw, w = Math.min(58, bw - 18);
      return '<g class="saeule ' + (it[3] || '') + '" data-i="' + i + '"><rect class="hit" x="' + x + '" y="10" width="' + bw + '" height="' + (base + 24) + '"/>' +
        '<rect x="' + (x + (bw - w) / 2) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="4"/>' +
        text(x + bw / 2, base - h - 10, it[2], 'val') + text(x + bw / 2, base + 25, it[0], 'cat') + '</g>';
    }).join('');
  }

  // ---------- Schritt 4: Häufigkeiten ----------
  (function freq() {
    var svg = $('ds4-fig'), seg = all('#ds4-seg button'), C = counts(SORTED), n = SORTED.length, mode = 0, sel = 3;
    svg.setAttribute('viewBox', '0 0 480 270');
    function draw() {
      press(seg, mode);
      svg.innerHTML = bars(C.map(function (c, i) {
        return [c[0], c[1], mode === 0 ? c[1] : mode === 1 ? num(c[1] / n) : num(c[1] / n * 100) + ' %', i === sel ? 'on' : ''];
      }), 480, 210, 54) + text(240, 262, tr('Schulweg in km', 'way to school in km'), 'cap');
      var c = C[sel], name = '<b>' + c[0] + ' km</b>';
      $('ds4-out').innerHTML = row(tr('Säule ', 'Bar ') + name) +
        row(tr('absolut', 'absolute') + ': <b>' + c[1] + '</b> ' + tr('(so oft kommt es vor)', '(how often it occurs)')) +
        (mode > 0 ? row(tr('relativ', 'relative') + ': ' + c[1] + ' : ' + n + ' = <b>' + num(c[1] / n) + '</b>') : '') +
        (mode > 1 ? row(tr('in Prozent', 'in per cent') + ': ' + num(c[1] / n) + ' · 100 = <b>' + num(c[1] / n * 100) + ' %</b>') : '') +
        row(tr('Probe: Alle Säulen zusammen ergeben ', 'Check: all bars add up to ') + ['10', '1', '100 %'][mode] + '.', 'hint');
    }
    seg.forEach(function (b, i) { b.addEventListener('click', function () { mode = i; draw(); }); });
    svg.addEventListener('click', function (ev) { var g = ev.target.closest('.saeule'); if (g) { sel = +g.getAttribute('data-i'); draw(); } });
    draw();
  })();

  // ---------- Schritt 5: Modus ----------
  (function modus() {
    var svg = $('ds5-fig'), chips = all('#ds5-ex button'), N = tr(['Schoko', 'Erdbeer', 'Vanille', 'Zitrone'], ['Chocolate', 'Strawberry', 'Vanilla', 'Lemon']);
    var EX = [[5, 2, 3, 1], [4, 1, 4, 2], [3, 3, 3, 3]];
    svg.setAttribute('viewBox', '0 0 480 250');
    function show(k) {
      press(chips, k);
      var top = Math.max.apply(null, EX[k]), m = N.filter(function (_, i) { return EX[k][i] === top; });
      if (m.length === N.length) m = [];
      svg.innerHTML = bars(N.map(function (name, i) { return [name, EX[k][i], EX[k][i], m.indexOf(name) >= 0 ? 'n3 on' : '']; }), 480, 212, 34);
      $('ds5-out').innerHTML = m.length
        ? row((m.length > 1 ? tr('Zwei Modi', 'Two modes') : tr('Modus', 'Mode')) + ': <b class="n3">' + m.join(tr(' und ', ' and ')) + '</b>') + row(tr('Der Modus ist die Eissorte, nicht die Zahl ' + top + '.', 'The mode is the flavour, not the number ' + top + '.'), 'hint')
        : row('<b>' + tr('Kein Modus', 'No mode') + '</b>') + row(tr('Alle Sorten kommen gleich oft vor.', 'All flavours occur equally often.'), 'hint');
    }
    chips.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0);
  })();

  // ---------- Schritt 6: Median ----------
  (function med() {
    var svg = $('ds6-fig'), seg = all('#ds6-seg button'), btn = $('ds6-go'), even = 0, k = 0;
    svg.setAttribute('viewBox', '0 0 480 150');
    function draw() {
      var s = even ? SORTED : SORTED.slice(0, 9), n = s.length, last = Math.ceil(n / 2) - 1, done = k === last, x0 = (480 - n * 48) / 2;
      press(seg, even);
      svg.innerHTML = s.map(function (v, i) {
        var gone = i < k || i >= n - k, x = x0 + i * 48 + 2;
        return card(x, 46, 44, 56, v, gone ? 'weg' : done ? 'n2 fill' : '') + (gone ? line(x + 5, 97, x + 39, 51, 'strich') : '');
      }).join('') + (done ? text(240, 32, 'Median = ' + num(median(s)), 'lab n2') : '');
      btn.textContent = done ? tr('Von vorne', 'Start again') : tr('Außen je einen wegstreichen', 'Cross out one on each side');
      $('ds6-out').innerHTML = done
        ? (even ? row(tr('Zwei bleiben übrig, nimm die Mitte davon:', 'Two are left, take the middle of them:')) + row('(4 + 5) : 2 = <b class="n2">' + num(4.5) + ' km</b>')
          : row(tr('Einer bleibt übrig:', 'One is left:')) + row('Median = <b class="n2">4 km</b>'))
        : row(tr('Noch ' + (n - 2 * k) + ' Werte übrig.', (n - 2 * k) + ' values left.'));
      btn.onclick = function () { k = done ? 0 : k + 1; draw(); };
    }
    seg.forEach(function (b, i) { b.addEventListener('click', function () { even = i; k = 0; draw(); }); });
    draw();
  })();

  // ---------- Schritt 7: Quartile und IQR ----------
  (function quart() {
    var svg = $('ds7-fig'), chips = all('#ds7-st button');
    svg.setAttribute('viewBox', '0 0 480 190');
    function X(i) { return i * 45.5 + (i < 5 ? 2 : 24); }
    function show(k) {
      press(chips, k);
      var s = SORTED.map(function (v, i) {
        var cls = (i === 2 && k >= 1) || (i === 7 && k >= 2) ? 'n0 fill' : (k === 1 && i > 4) || (k === 2 && i < 5) ? 'off' : '';
        return card(X(i), 60, 42, 56, v, cls);
      }).join('') + line(237.5, 50, 237.5, 126, 'mitte');
      s += text(237.5, 40, 'Median ' + num(4.5), 'lab n2');
      if (k === 1) s += brace(X(0), X(4) + 42, 142, tr('untere Hälfte', 'lower half'), 'grau');
      if (k === 2) s += brace(X(5), X(9) + 42, 142, tr('obere Hälfte', 'upper half'), 'grau');
      if (k >= 1) s += text(X(2) + 21, 40, 'q₁ = 3', 'lab n0');
      if (k >= 2) s += text(X(7) + 21, 40, 'q₃ = 5', 'lab n0');
      if (k === 3) s += brace(X(2) + 21, X(7) + 21, 142, 'IQR = 5 − 3 = 2', 'n0');
      svg.innerHTML = s;
      $('ds7-out').innerHTML = [
        row(tr('Der Median teilt die geordnete Liste in zwei Hälften mit je 5 Werten.', 'The median splits the ordered list into two halves with 5 values each.')),
        row(tr('Die Mitte der unteren Hälfte (2, 3, 3, 4, 4):', 'The middle of the lower half (2, 3, 3, 4, 4):')) + row(Q1 + ' = <b class="n0">3 km</b>'),
        row(tr('Die Mitte der oberen Hälfte (5, 5, 5, 9, 20):', 'The middle of the upper half (5, 5, 5, 9, 20):')) + row(Q3 + ' = <b class="n0">5 km</b>'),
        row('IQR = ' + Q3 + ' − ' + Q1 + ' = 5 − 3 = <b class="n0">2 km</b>') + row(tr('Der Ausreißer 20 stört hier nicht.', 'The outlier 20 does no harm here.'), 'ok')
      ][k];
    }
    chips.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0);
  })();

  // ---------- Schritt 8: arithmetisches Mittel, gerecht aufteilen ----------
  (function fair() {
    var svg = $('ds8-fig'), N = ['Anna', 'Ben', 'Clara', 'David'], ben = knob('ds8-b', draw), mix = $('ds8-mix');
    svg.setAttribute('viewBox', '0 0 480 290');
    mix.addEventListener('input', draw);
    function draw() {
      var v = [2, ben(), 3, 6], m = mean(v), t = +mix.value / 100, base = 250, u = 12.5, y = base - m * u;
      svg.innerHTML = line(10, base, 470, base, 'ax') + v.map(function (a, i) {
        var h = (a + (m - a) * t) * u, x = 36 + i * 116;
        return '<g class="saeule on n1"><rect x="' + x + '" y="' + (base - h) + '" width="60" height="' + h + '" rx="4"/>' +
          text(x + 30, base - h - 9, num(a + (m - a) * t, 1) + ' €', 'val') + text(x + 30, base + 26, N[i], 'cat') + '</g>';
      }).join('') + (t === 1 ? line(10, y, 470, y, 'mlinie') + text(472, y - 9, num(m), 'lab n1', 'end') : '');
      $('ds8-out').innerHTML = row(tr('Alles zusammenlegen', 'Put everything together') + ':<br>' + v.join(' + ') + ' = <b>' + sum(v) + ' €</b>') +
        row(tr('Auf 4 Kinder aufteilen', 'Share among 4 children') + ':<br>' + XQ + ' = ' + sum(v) + ' : 4 = <b class="n1">' + num(m) + ' €</b>');
    }
    draw();
  })();

  // ---------- Schritt 9: Median gegen Mittelwert ----------
  (function versus() {
    var svg = $('ds9-fig'), rest = SORTED.slice(0, 9), val = knob('ds9-v', draw);
    svg.setAttribute('viewBox', '0 0 480 230');
    function X(v) { return 42 + v * 13.8; }
    function mark(v, cls) { return '<g class="zeiger ' + cls + '">' + line(X(v), 38, X(v), 150, 'zl') + '</g>'; }
    function draw() {
      var v = val(), a = rest.concat(v), m = mean(a), md = median(sorted(a));
      svg.innerHTML = mark(md, 'n2') + mark(m, 'n1') + text(X(md) + 6, 26, 'Median ' + num(md), 'lab n2', 'end') + text(X(m) + (m - md < .6 ? 6 : 0), 26, tr('Mittelwert ', 'mean ') + num(m), 'lab n1', 'start') +
        dots(a, X, 150, 7, function (w, i) { return i === 9 ? 'out' : ''; }) + axis(X, 0, 30, 5, 150) + text(240, 208, tr('Schulweg in km', 'way to school in km'), 'cap');
      $('ds9-out').innerHTML = row('Median: <b class="n2">' + num(md) + ' km</b>') + row(tr('Mittelwert', 'Mean') + ': ' + sum(a) + ' : 10 = <b class="n1">' + num(m) + ' km</b>') +
        row(v > 14 ? tr('Nur 1 von 10 Kindern hat es weiter als 9 km, trotzdem zieht es den Mittelwert nach oben.', 'Only 1 of 10 children lives more than 9 km away, but it pulls the mean up.')
          : tr('Ohne weiten Ausreißer liegen beide nah beisammen.', 'Without a far outlier, both are close together.'), 'hint');
    }
    draw();
  })();

  // ---------- Schritt 10 und 11: Varianz und Standardabweichung ----------
  var GAMES = [[9, 13, 10, 7, 11], [8, 16, 10, 4, 12]], WHO = ['Anna', 'Ben'];
  function sgn(d) { return d > 0 ? '+' + num(d) : num(d); }
  // Tabelle mit Abständen und Quadraten
  function devTable(a, m) {
    return '<table class="sk-units ds-dev"><thead><tr><th scope="col">' + tr('Wert', 'Value') + '</th><th scope="col">' + tr('Abstand', 'Distance') + '</th><th scope="col">' + tr('Quadrat', 'Square') + '</th></tr></thead><tbody>' +
      a.map(function (v) { return '<tr><td>' + num(v) + '</td><td>' + sgn(v - m) + '</td><td>' + num((v - m) * (v - m)) + '</td></tr>'; }).join('') +
      '<tr class="q"><td>' + tr('Summe', 'Sum') + '</td><td>0</td><td>' + num(variance(a, m) * a.length) + '</td></tr></tbody></table>';
  }
  (function vari() {
    var svg = $('ds10-fig'), seg = all('#ds10-seg button'), U = 28;
    svg.setAttribute('viewBox', '0 0 480 330');
    function X(v) { return 240 + (v - 10) * U; }
    function show(k) {
      var a = GAMES[k], base = 250, s = '';
      press(seg, k);
      [-1, 1].forEach(function (side) {
        var y = base;
        a.map(function (v) { return v - 10; }).filter(function (d) { return d * side > 0; }).sort(function (p, q) { return Math.abs(q) - Math.abs(p); }).forEach(function (d) {
          var w = Math.abs(d) * U, x = side < 0 ? 240 - w : 240;
          y -= w;
          s += '<rect class="quad" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '"/>' +
            (w > 40 ? text(x + w / 2, y + w / 2 + 6, w > 70 ? Math.abs(d) + '² = ' + d * d : d * d, 'qt') : text(side < 0 ? x - 8 : x + w + 8, y + w / 2 + 6, d * d, 'qt', side < 0 ? 'end' : 'start'));
        });
      });
      s += line(240, 8, 240, base, 'mlinie') + axis(X, 2, 18, 2, base) + a.map(function (v) { return '<circle class="pkt" cx="' + X(v) + '" cy="' + base + '" r="8"/>'; }).join('');
      svg.innerHTML = s + text(240, 306, tr('Punkte pro Spiel', 'points per game'), 'cap');
      $('ds10-out').innerHTML = devTable(a, 10) + row(tr('Varianz', 'Variance') + ' = ' + num(variance(a, 10) * 5) + ' : 5 = <b>' + num(variance(a, 10)) + '</b>');
    }
    seg.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0);
  })();
  (function sd() {
    var svg = $('ds11-fig'), seg = all('#ds11-seg button');
    svg.setAttribute('viewBox', '0 0 480 190');
    function X(v) { return 240 + (v - 10) * 28; }
    function show(k) {
      var a = GAMES[k], v = variance(a, 10), s = Math.sqrt(v);
      press(seg, k);
      svg.innerHTML = '<rect class="band" x="' + X(10 - s) + '" y="52" width="' + (X(10 + s) - X(10 - s)) + '" height="72" rx="6"/>' + line(240, 44, 240, 124, 'mlinie') +
        text((X(10 - s) + 240) / 2, 78, '− ' + s, 'lab n1') + text((X(10 + s) + 240) / 2, 78, '+ ' + s, 'lab n1') + text(240, 34, tr('Mittelwert 10', 'mean 10'), 'lab n1') +
        axis(X, 2, 18, 2, 124) + a.map(function (p) { return '<circle class="pkt" cx="' + X(p) + '" cy="112" r="8"/>'; }).join('') + text(240, 180, tr('Punkte pro Spiel', 'points per game'), 'cap');
      $('ds11-out').innerHTML = row('s = √' + v + ' = <b class="n1">' + s + tr(' Punkte', ' points') + '</b>') +
        row(tr(WHO[k] + 's Spiele liegen typischerweise rund ' + s + ' Punkte vom Mittelwert 10 entfernt.', WHO[k] + '’s games are typically about ' + s + ' points away from the mean of 10.')) +
        row([tr('Kleine Streuung: Auf Anna ist Verlass.', 'Small spread: Anna is reliable.'), tr('Große Streuung: Bei Ben weiß man nie.', 'Large spread: with Ben you never know.')][k], 'hint');
    }
    seg.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0);
  })();

  // ---------- Rechenweg für beliebige Daten ----------
  function list(a) { return a.map(function (v) { return num(v, 4); }).join(EN ? ', ' : '; '); }
  function neg(v) { return v < 0 ? '(' + num(v, 4) + ')' : num(v, 4); }
  function medWay(s) {
    var n = s.length, a = s[n / 2 - 1], b = s[n / 2];
    return n % 2 ? tr((n + 1) / 2 + '. von ' + n + ' Werten', 'value no. ' + (n + 1) / 2 + ' of ' + n) : a === b ? tr('beide mittleren Werte sind gleich', 'both middle values are equal') : '(' + num(a, 4) + ' + ' + neg(b) + ') : 2';
  }
  function modeText(S) { return S.mo.length ? S.mo.map(function (v) { return num(v, 4); }).join(tr(' und ', ' and ')) : tr('keiner', 'none'); }
  var WAY = {
    order: function (S) { return [tr('Geordnet', 'Ordered'), list(S.s), '']; },
    min: function (S) { return ['Minimum', tr('kleinster Wert', 'smallest value'), num(S.min, 4), 'n0']; },
    max: function (S) { return ['Maximum', tr('größter Wert', 'largest value'), num(S.max, 4), 'n0']; },
    range: function (S) { return [tr('Spannweite', 'Range'), num(S.max, 4) + ' − ' + neg(S.min), num(S.range, 4), 'n0']; },
    mo: function (S) {
      var top = Math.max.apply(null, S.c.map(function (e) { return e[1]; }));
      return [tr('Modus', 'Mode'), S.mo.length ? tr('kommt ' + top + '-mal vor', 'occurs ' + top + (top === 1 ? ' time' : ' times')) : tr('alle Werte gleich oft', 'all values equally often'), modeText(S), 'n3'];
    },
    med: function (S) { return ['Median', medWay(S.s), num(S.med), 'n2']; },
    q1: function (S) { return [Q1, tr('Mitte von ', 'middle of ') + list(S.h.lo), num(S.q1), 'n0']; },
    q3: function (S) { return [Q3, tr('Mitte von ', 'middle of ') + list(S.h.hi), num(S.q3), 'n0']; },
    iqr: function (S) { return ['IQR', num(S.q3) + ' − ' + neg(S.q1), num(S.iqr), 'n0']; },
    m: function (S) { return [tr('Arithm. Mittel', 'Mean') + ' ' + XQ, num(S.sum, 4) + ' : ' + S.n, num(S.m), 'n1']; },
    v: function (S) { return [tr('Varianz', 'Variance') + ' s²', num(S.v * S.n) + ' : ' + S.n, num(S.v), '']; },
    sd: function (S) { return [tr('Standardabw.', 'Std. deviation') + ' s', '√' + num(S.v), num(S.sd), '']; }
  };
  function ways(keys, S) {
    return '<table class="ds-res"><tbody>' + keys.map(function (k) {
      if (k.charAt(0) === '#') return '<tr class="grp"><th colspan="3" scope="colgroup">' + k.slice(1) + '</th></tr>';
      var w = typeof WAY[k] === 'function' ? WAY[k](S) : null;
      return '<tr><th scope="row">' + w[0] + '</th><td' + (k === 'order' ? ' colspan="2"' : '') + '>' + w[1] + '</td>' + (k === 'order' ? '' : '<td class="erg"><b class="' + w[3] + '">' + w[2] + '</b></td>') + '</tr>';
    }).join('') + '</tbody></table>';
  }

  // ---------- Rechner ----------
  // Trennzeichen: Leerzeichen, Strichpunkt, Zeilenumbruch oder Komma mit Leerzeichen. Im Deutschen ist ein Komma zwischen Ziffern das Dezimalkomma,
  // außer ein Eintrag enthält mehrere Kommas (3,5,7).
  function parse(t) {
    var good = [], miss = 0, bad = [];
    t.replace(/[−–—]/g, '-').replace(EN ? /,/g : /,(?=\s|$)/g, ' ').split(/[\s;|]+/).filter(Boolean).forEach(function (tok) {
      (!EN && (tok.match(/,/g) || []).length > 1 ? tok.split(',') : [tok]).filter(Boolean).forEach(function (p) {
        if (/^(-+|x|\?|k\.?a\.?|n\.?a\.?)$/i.test(p)) miss++;
        else if (/^[+-]?(\d+([.,]\d+)?|[.,]\d+)$/.test(p)) good.push(+p.replace(',', '.'));
        else bad.push(p);
      });
    });
    return { good: good, miss: miss, bad: bad };
  }
  (function calc() {
    var inp = $('dsc-in'), svg = $('dsc-fig');
    svg.setAttribute('viewBox', '0 0 480 150');
    function draw() {
      var p = parse(inp.value), n = p.good.length, info = $('dsc-info'), out = $('dsc-out');
      info.textContent = '';
      if (p.bad.length) {
        info.className = 'ds-info bad';
        info.textContent = tr('Das verstehe ich nicht: ', 'I do not understand: ') + p.bad.slice(0, 3).join('  ');
      } else {
        info.className = 'ds-info';
        info.textContent = n ? tr('Erkannt: ', 'Read as: ') + list(p.good.slice(0, 40)) + (n > 40 ? ' …' : '') + (p.miss ? tr(' (dazu ' + p.miss + ' fehlend)', ' (plus ' + p.miss + ' missing)') : '') : tr('Gib mindestens einen Wert ein.', 'Enter at least one value.');
      }
      $('dsc-res').hidden = !n || p.bad.length > 0;
      if ($('dsc-res').hidden) { svg.innerHTML = ''; return; }
      var S = stats(p.good);
      // Punkteplot, damit man Ausreißer selbst sieht
      var lo = S.min, span = S.range || 1, seen = {}, top = Math.max.apply(null, S.c.map(function (e) { return e[1]; }));
      var r = Math.min(8, 100 / (2 * top + 1), 220 / Math.max(8, S.c.length));
      svg.innerHTML = line(14, 112, 466, 112, 'ax') + S.s.map(function (v) {
        seen[v] = (seen[v] || 0) + 1;
        return '<circle class="pkt" cx="' + (S.range ? 26 + (v - lo) / span * 428 : 240) + '" cy="' + (112 - r - 2 - (seen[v] - 1) * (2 * r + 1)) + '" r="' + r + '"/>';
      }).join('') + (S.range ? text(26, 138, num(S.min, 4), 'tick', 'start') + text(454, 138, num(S.max, 4), 'tick', 'end') : text(240, 138, num(S.min, 4), 'tick'));
      var fr = S.c.length <= 12 ? '<div class="ds-scroll"><table class="ds-freq"><tbody><tr><th scope="row">' + tr('Wert', 'Value') + '</th>' + S.c.map(function (e) { return '<td>' + num(e[0], 4) + '</td>'; }).join('') +
        '</tr><tr><th scope="row">' + tr('absolut', 'absolute') + '</th>' + S.c.map(function (e) { return '<td>' + e[1] + '</td>'; }).join('') +
        '</tr><tr><th scope="row">' + tr('relativ', 'relative') + '</th>' + S.c.map(function (e) { return '<td>' + num(e[1] / n * 100, 1) + ' %</td>'; }).join('') + '</tr></tbody></table></div>'
        : row(tr('Viele verschiedene Werte: Bilde dafür besser Klassen im <a href="statistik-rechner.html">Statistik-Rechner</a>.', 'Many different values: better group them into classes with the <a href="../statistik-rechner.html" hreflang="de">statistics calculator (in German)</a>.'), 'hint');
      out.innerHTML = '<table class="ds-res"><tbody><tr class="grp"><th colspan="3" scope="colgroup">' + tr('Überblick', 'Overview') + '</th></tr><tr><th scope="row">n</th><td>' + tr('gültig + fehlend', 'valid + missing') + '</td><td class="erg"><b>' + (n + p.miss) + '</b></td></tr><tr><th scope="row">' + tr('Gültig', 'Valid') + '</th><td>' + (n + p.miss) + ' − ' + p.miss + '</td><td class="erg"><b>' + n + '</b></td></tr></tbody></table>' +
        ways(['order', 'min', 'max', 'range'], S) + '<p class="ds-h">' + tr('Häufigkeiten', 'Frequencies') + '</p>' + fr +
        ways(['#' + tr('Lage: Was ist typisch?', 'Centre: what is typical?'), 'mo', 'med', 'q1', 'q3', 'm', '#' + tr('Streuung: Wie verschieden sind die Werte?', 'Spread: how different are the values?'), 'iqr', 'v', 'sd'], S) +
        (n <= 12 && n > 1 ? '<details class="ds-more"><summary>' + tr('Varianz Schritt für Schritt', 'Variance step by step') + '</summary>' + devTable(S.s, S.m) + '</details>' : '') +
        (n > 1 ? row(tr('Mit n − 1 (Stichprobe): s²', 'With n − 1 (sample): s²') + ' ' + eq(S.v * n / (n - 1)) + ', s ' + eq(Math.sqrt(S.v * n / (n - 1))), 'hint') : '') +
        row(tr('Ergebnisse sind auf 2 Nachkommastellen gerundet.', 'Results are rounded to 2 decimal places.'), 'hint');
    }
    inp.addEventListener('input', draw);
    all('#dsc-pre button').forEach(function (b) {
      b.addEventListener('click', function () { inp.value = b.getAttribute('data-v'); draw(); });
    });
    draw();
  })();

  // ---------- Übungen ----------
  (function quiz() {
    var level = 0, cur, right = 0, total = 0, counted = false, segs = all('#ds-ex-seg button'), fields = $('ds-ex-f'), sol = $('ds-ex-sol'), msg = $('ds-ex-msg');
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function many(n, a, b) { var r = []; while (r.length < n) r.push(rnd(a, b)); return r; }
    function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var L = { valid: tr('Gültige Werte', 'Valid values'), min: 'Minimum', max: 'Maximum', range: tr('Spannweite', 'Range'), mo: tr('Modus', 'Mode'), med: 'Median', q1: Q1, q3: Q3, iqr: 'IQR', m: tr('Arithm. Mittel', 'Mean'), v: tr('Varianz', 'Variance'), sd: tr('Standardabw.', 'Std. deviation') };
    // Jede Stufe: Daten würfeln, bis die Lösung schön ist
    var MAKE = [
      function () { for (;;) { var a = many(rnd(7, 9), rnd(0, 2) ? 1 : -5, 14), S = stats(a); if (S.mo.length === 1) return { a: a, ask: ['min', 'max', 'range', 'mo'] }; } },
      function () { for (;;) { var a = many(rnd(6, 12), 1, 20), S = stats(a); if (S.n % 4 !== 1 && S.iqr > 0) return { a: a, ask: ['med', 'q1', 'q3', 'iqr'] }; } },
      function () { for (;;) { var a = many(rnd(4, 6), 1, 16), S = stats(a); if (isInt(S.m) && S.v > 0 && isInt(S.sd)) return { a: a, ask: ['m', 'v', 'sd'] }; } },
      function () {
        for (;;) {
          var n = rnd(0, 1) ? 8 : 10, a = many(n - 1, 1, 9).concat(rnd(22, 40)), S = stats(a);
          if (S.mo.length === 1 && isInt(S.m * 10)) return { a: a, miss: rnd(1, 3), ask: ['valid', 'mo', 'med', 'm', 'iqr'] };
        }
      }
    ];
    function want(k) { return k === 'valid' ? cur.a.length : k === 'mo' ? cur.S.mo[0] : cur.S[k]; }
    function read(el) { var t = el.value.trim().replace(/[−–]/g, '-').replace(',', '.'); return t === '' ? NaN : +t; }
    function score() { $('ds-ex-score').textContent = total ? tr(right + ' von ' + total + ' auf Anhieb richtig', right + ' of ' + total + ' right first time') : ''; }
    function show() {
      sol.hidden = false;
      sol.innerHTML = (cur.miss ? row(tr('Gültige Werte', 'Valid values') + ': ' + (cur.a.length + cur.miss) + ' − ' + cur.miss + ' = <b>' + cur.a.length + '</b>') : '') +
        ways((level === 2 ? [] : ['order']).concat(cur.ask.filter(function (k) { return k !== 'valid' && k !== 'iqr'; }), cur.ask.indexOf('iqr') >= 0 ? (level === 3 ? ['q1', 'q3', 'iqr'] : ['iqr']) : []), cur.S) +
        (level === 2 ? devTable(cur.a, cur.S.m) : '');
      $('ds-ex-show').hidden = true;
    }
    function next() {
      cur = MAKE[level]();
      cur.S = stats(cur.a);
      shuffle(cur.a);
      counted = false;
      var t = cur.a.map(function (v) { return num(v); });
      for (var i = 0; i < (cur.miss || 0); i++) t.splice(rnd(0, t.length), 0, '–');
      $('ds-ex-q').innerHTML = t.map(function (v) { return '<span' + (v === '–' ? ' class="leer"' : '') + '>' + v + '</span>'; }).join(' ');
      $('ds-ex-hint').textContent = level === 3 ? tr('Ein Strich – heißt: keine Angabe.', 'A dash – means: no answer.') : '';
      fields.innerHTML = cur.ask.map(function (k) { return '<label><span>' + L[k] + '</span><input type="text" inputmode="' + (level === 0 ? 'text' : 'decimal') + '" autocomplete="off" data-k="' + k + '"></label>'; }).join('');
      msg.textContent = '';
      sol.hidden = true;
      $('ds-ex-show').hidden = false;
      score();
    }
    function check() {
      var els = all('#ds-ex-f input'), ok = 0;
      if (els.every(function (e) { return e.value.trim() === ''; })) { msg.className = 'ds-info'; msg.textContent = tr('Trag zuerst deine Ergebnisse ein.', 'Enter your results first.'); return; }
      els.forEach(function (e) {
        var good = Math.abs(read(e) - want(e.getAttribute('data-k'))) < 0.0051;
        if (good) ok++;
        e.classList.toggle('is-ok', good);
        e.classList.toggle('is-bad', !good);
        e.setAttribute('aria-invalid', good ? 'false' : 'true');
      });
      var full = ok === els.length;
      if (!counted && sol.hidden) { counted = true; total++; if (full) right++; score(); }
      msg.className = 'ds-info ' + (full ? 'good' : 'bad');
      msg.textContent = full ? tr('✓ Alles richtig!', '✓ All correct!') : tr(ok + ' von ' + els.length + ' richtig. Schau dir die roten Felder noch einmal an.', ok + ' of ' + els.length + ' correct. Have another look at the red boxes.');
      if (full) show();
    }
    $('ds-ex-check').addEventListener('click', check);
    fields.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') check(); });
    fields.addEventListener('input', function (ev) { ev.target.classList.remove('is-ok', 'is-bad'); ev.target.removeAttribute('aria-invalid'); });
    $('ds-ex-show').addEventListener('click', show);
    $('ds-ex-new').addEventListener('click', next);
    segs.forEach(function (b, i) { b.addEventListener('click', function () { level = i; right = total = 0; press(segs, i); next(); }); });
    next();
  })();
})();
