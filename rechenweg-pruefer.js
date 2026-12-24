// Rechenweg-Prüfer: Der Schüler wählt den nächsten Umformungsschritt, die Seite rechnet die neue Zeile aus.
// Zwei Arten: aus 4 Schritten wählen oder den Schritt frei eingeben. Auf Wunsch bleibt die neue Zeile
// verdeckt, bis man sie am Papier selbst ausgerechnet hat.
// Rechnet mit den exakten Brüchen und Polynomen aus gleichungen.js (GLEICH.core). Für lineare Gleichungen.
//
// Oben reine Logik ohne DOM (read, doStep, next, choices, typed), ganz unten die Seite.
window.PRUEFER = (function () {
  var X = window.TERM, C = window.GLEICH.core, $ = X.$, M = X.M;
  var Q = C.Q, O = Q(0), I = Q(1);
  var T = {
    hard: 'Der Prüfer kann derzeit nur lineare Gleichungen: x ohne Hochzahl, nicht unter einem Bruchstrich und nicht unter einer Wurzel.',
    letter: 'Hier steht ein anderer Buchstabe als in der Angabe.'
  };
  function m(s) { return '<span class="m">' + s + '</span>'; }

  // ---------- Polynome ----------
  function zero(p) { return !C.monos(p).length; }
  function minus(p, q) { return C.padd(p, C.pscale(q, Q(-1))); }
  function mono(c, k) { var p = []; for (var i = 0; i < k; i++) p.push(O); p.push(c); return p; }
  // Lösungsmenge einer Zeile: 'all', 'none', 'hard' oder ein Bruch
  function solve(p) {
    var d = minus(p[0], p[1]);
    if (C.deg(d) > 1) return 'hard';
    if (C.deg(d) === 1) return C.div(C.neg(C.at(d, 0)), C.at(d, 1));
    return zero(d) ? 'all' : 'none';
  }
  // ---------- Eine Zeile lesen ----------
  function poly(e) {
    if (C.has(e, 'r')) throw T.hard;
    var r = C.ratio(e);
    if (C.deg(r.d) > 0) throw T.hard;
    return C.pscale(r.n, C.div(I, r.d[0]));
  }
  // "3 · −2" schreiben viele ohne Klammer: hier erlaubt
  function tidy(s) {
    return s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '').replace(/([*·:÷\/+\-])-(\d+(?:[.,]\d+)?|[a-zA-Z])/g, '$1(-$2)');
  }
  function read(txt) {
    var r = { txt: tidy(txt) }, src = r.txt;
    r.e = C.parse(src, true);
    r.letter = r.e.letter;
    r.p = r.e.map(poly);
    r.raw = r.e.map(function (e) { return C.terms(e).map(function (t) { return { s: t.s, e: t.e, p: C.pscale(poly(t.e), Q(t.s)) }; }); });
    r.sol = solve(r.p);
    return r;
  }
  function messy(A, i) { return A.raw[i].length > Math.max(1, C.monos(A.p[i]).length) || A.raw[i].some(function (t) { return !C.plain(t.e); }); }
  function bracket(t) {
    // Glied der Form ± K·(a + b + …) oder ± (a + b + …)/n
    var e = t.e, k = Q(t.s), sum = null, ok = true;
    function walk(n) {
      if (n.t === '+' && C.has(n, 'x') && !sum) sum = n;
      else if (n.t === '*') n.a.forEach(walk);
      else if (n.t === '/' && !C.has(n.b, 'x')) { walk(n.a); k = C.div(k, C.at(poly(n.b), 0)); }
      else if (!C.has(n, 'x')) k = C.mul(k, C.at(poly(n), 0));
      else ok = false;
    }
    walk(e);
    return sum && ok ? { k: k, sum: sum, in: C.terms(sum).map(function (u) { return C.pscale(poly(u.e), Q(u.s)); }) } : null;
  }
  function anyBracket(A, i) { return A.raw[i].some(bracket); }

  // Schritt als Text, z. B. "− 5" oder ": 3"
  function opText(op) {
    if (op.add) return C.opAdd(C.monos(op.add));
    var inv = C.div(I, op.k);
    return inv.d === 1 && Math.abs(inv.n) !== 1 ? C.opDiv(inv) : C.opMul(op.k);
  }
  // ---------- Schritte ----------
  // Schritt: {t: 'op', add: Polynom} | {t: 'op', k: Bruch} | {t: 'expand'} | {t: 'collect'}
  function addStep(c, k) { return { t: 'op', add: mono(c, k) }; }
  function mulStep(k) { return { t: 'op', k: k }; }
  function label(st) { return st.t === 'expand' ? 'Klammer auflösen' : st.t === 'collect' ? 'Zusammenfassen' : opText(st); }
  // Eine Seite als Liste von Gliedern: {c, k} für c·x^k oder {b, in} für b·(in)
  function split(A, i) {
    return A.raw[i].reduce(function (r, t) {
      var b = bracket(t);
      return r.concat(b ? { b: b.k, in: b.in.reduce(function (q, p) { return q.concat(C.monos(p)); }, []) } : C.monos(t.p));
    }, []);
  }
  function canCollect(A, i) {
    var plainRaw = A.raw[i].filter(function (t) { return !bracket(t); }), rest = C.sum(plainRaw.map(function (t) { return t.p; }));
    return plainRaw.length > Math.max(plainRaw.length === A.raw[i].length ? 1 : 0, C.monos(rest).length) || plainRaw.some(function (t) { return !C.plain(t.e); });
  }
  function text(ts, x) {
    function dec(q) { return String(Math.abs(C.val(q))).replace('.', ','); }
    function join(list, one) { return list.map(function (t, i) { return (neg(t) ? '-' : i ? '+' : '') + one(t); }).join('') || '0'; }
    function neg(t) { return (t.b || t.c).n < 0; }
    function simple(t) {
      var n = Math.abs(t.c.n), whole = t.c.d === 1 || C.asDec(t.c);
      if (!t.k) return whole ? dec(t.c) : n + '/' + t.c.d;
      return whole ? (n === t.c.d ? '' : dec(t.c)) + x : (n === 1 ? '' : n) + x + '/' + t.c.d;
    }
    return join(ts, function (t) {
      if (!t.b) return simple(t);
      var n = Math.abs(t.b.n), inner = '(' + join(t.in, simple) + ')';
      return t.b.d === 1 || C.asDec(t.b) ? (n === t.b.d ? '' : dec(t.b)) + inner : (n === 1 ? '' : n) + inner + '/' + t.b.d;
    });
  }
  function gather(ts) {
    var plainTs = ts.filter(function (t) { return !t.b; });
    return ts.filter(function (t) { return t.b; }).concat(C.monos(C.sum(plainTs.map(function (t) { return mono(t.c, t.k); }))));
  }
  // Wendet einen Schritt an und liefert die neue Zeile als Text
  function doStep(A, st) {
    C.parse(A.txt, true); // stellt die Schreibweise (Kommazahl oder Bruch) dieser Zeile wieder her
    return [0, 1].map(function (i) {
      var ts = split(A, i), d, at, sum;
      if (st.add) {
        // nur mit den Gliedern derselben Art verrechnen, der Rest bleibt stehen
        d = C.monos(st.add)[0]; at = -1; sum = d.c;
        ts = ts.filter(function (t, n) {
          if (t.b || t.k !== d.k) return true;
          sum = C.add(sum, t.c);
          if (at < 0) { at = n; return true; }
          return false;
        });
        if (at < 0) ts.push({ c: d.c, k: d.k }); else ts[at] = { c: sum, k: d.k };
        ts = ts.filter(function (t) { return t.b || t.c.n; });
      } else if (st.k) {
        ts = ts.reduce(function (r, t) {
          if (!t.b) return r.concat({ c: C.mul(t.c, st.k), k: t.k });
          var b = C.mul(t.b, st.k);
          return r.concat(C.eq(b, I) ? t.in : { b: b, in: t.in });
        }, []);
      } else if (st.t === 'expand') {
        ts = ts.reduce(function (r, t) { return r.concat(t.b ? t.in.map(function (u) { return { c: C.mul(u.c, t.b), k: u.k }; }) : t); }, []);
      } else if (canCollect(A, i)) ts = gather(ts);
      return text(ts, xname);
    }).join('=');
  }
  // Zwischenzeile: 3x + 5 − 5 = 20 − 5
  function between(A, st) {
    if (st.t !== 'op') return null;
    return A.e.map(function (e, i) {
      var h = C.show(e);
      if (st.k && C.terms(e).length > 1) h = '(' + h + ')';
      return h + ' ' + opText(st);
    });
  }
  function finished(A) {
    if (messy(A, 0) || messy(A, 1)) return false;
    if (!C.at(A.p[0], 1).n && !C.at(A.p[1], 1).n) return true;
    return [0, 1].some(function (i) { return A.e[i].t === 'x' && !C.has(A.e[1 - i], 'x'); });
  }
  // Nächster sinnvoller Schritt mit Begründung, null = fertig
  function next(A) {
    if (finished(A)) return null;
    C.parse(A.txt, true);
    var L = A.p[0], R = A.p[1], a = C.at(L, 1), c = C.at(R, 1), n = 1, i = zero(R) || !a.n ? 1 : 0;
    function give(st, say) { st.say = say; return st; }
    function count(q) { if (!C.asDec(q)) n = n * q.d / X.gcd(n, q.d); }
    [0, 1].forEach(function (s) { split(A, s).forEach(function (t) { count(t.b || t.c); }); });
    if (a.n && c.n || C.at(A.p[a.n ? 0 : 1], 0).n || messy(A, 0) || messy(A, 1)) {
      if (n > 1 && (a.n || c.n)) return give(mulStep(Q(n)), 'Wenn du beide Seiten mit ' + m(n) + ' multiplizierst, sind die Brüche weg.');
      if (anyBracket(A, 0) || anyBracket(A, 1)) return give({ t: 'expand' }, 'Löse zuerst die Klammer auf.');
      if (messy(A, 0) || messy(A, 1)) return give({ t: 'collect' }, 'Fass zuerst auf jeder Seite zusammen.');
    }
    if (a.n && c.n) return give(addStep(C.neg(C.val(a) >= C.val(c) ? c : a), 1), 'x steht auf beiden Seiten. Nimm das kleinere x weg.');
    i = a.n ? 0 : 1;
    var own = C.at(A.p[i], 0), k = C.at(A.p[i], 1);
    if (own.n) return give(addStep(C.neg(own), 0), 'Bring die Zahl weg, die beim x steht.');
    return give(mulStep(C.div(I, k)), k.n === -k.d ? 'Vor dem x steht noch ein Minus.' : 'Vor dem x steht noch ein Faktor. Mach ihn rückgängig.');
  }
  // Wie viele Schritte fehlen noch, wenn man immer den nächsten sinnvollen macht?
  function cost(A) {
    try {
      for (var n = 0, st; n < 15 && (st = next(A)); n++) A = read(doStep(A, st));
      return n;
    } catch (e) { if (typeof e !== 'string') throw e; return 15; } // Zahlen werden zu groß
  }
  // Mögliche Schritte in dieser Zeile, zuerst der sinnvolle, dann typische Verwechslungen
  function pool(A) {
    var good = next(A), r = [], seen = {}, i, a, b;
    function put(st) {
      var l = label(st);
      if (seen[l] || (st.k && (!st.k.n || C.eq(st.k, I)))) return;
      seen[l] = true; r.push(st);
    }
    if (!good) return r;
    put(good);
    // Klammer mit Faktor, der überall drinsteckt: gleich dividieren geht auch
    [0, 1].forEach(function (s) {
      split(A, s).forEach(function (t) {
        if (t.b && t.b.d === 1 && Math.abs(t.b.n) > 1) put(mulStep(C.div(I, t.b)));
      });
    });
    if (good.k) { var inv = C.div(I, good.k); put(mulStep(inv)); put(addStep(C.neg(inv), 0)); put(addStep(inv, 0)); }
    if (good.add) put({ t: 'op', add: C.pscale(good.add, Q(-1)) });
    if (canCollect(A, 0) || canCollect(A, 1)) put({ t: 'collect' });
    for (i = 0; i < 2; i++) {
      a = C.at(A.p[i], 1); b = C.at(A.p[i], 0);
      if (a.n && Math.abs(a.n) !== a.d) put(mulStep(C.div(I, a)));
      if (b.n) put(addStep(C.neg(b), 0));
      if (a.n) put(addStep(C.neg(a), 1));
      if (b.n) put(addStep(b, 0));
      if (a.n) put(addStep(a, 1));
    }
    [2, 3, 4, 5].forEach(function (n) { put(mulStep(Q(1, n))); });
    return r;
  }
  function choices(A) {
    // Klammer auflösen und Zusammenfassen haben eigene, feste Knöpfe
    var r = pool(A).filter(function (st) { return st.t === 'op'; }).slice(0, 4);
    for (var i = r.length - 1; i > 0; i--) { var j = X.ri(0, i), t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  // Kürzester Weg: der übliche, oder einer, der mit einem anderen ersten Schritt beginnt
  function best(A) {
    return pool(A).reduce(function (n, st) { try { return Math.min(n, 1 + cost(read(doStep(A, st)))); } catch (e) { return n; } }, cost(A));
  }

  var xname = 'x';
  function readLine(txt) {
    var B = read(txt);
    if (B.letter && B.letter !== xname) throw T.letter;
    C.setX(xname);
    return B;
  }
  function start(txt) {
    var A = read(txt);
    if (!A.letter) throw 'In der Gleichung muss eine Unbekannte vorkommen, zum Beispiel x.';
    if (C.deg(A.p[0]) > 1 || C.deg(A.p[1]) > 1) throw T.hard;
    xname = A.letter;
    return A;
  }
  // Freie Eingabe: Rechenzeichen und Zahl oder x-Term
  function typed(sign, val) {
    var v = val.trim(), s;
    if (!v) throw 'Gib eine Zahl oder ein Glied mit ' + xname + ' ein, zum Beispiel 5 oder 2' + xname + '.';
    if (/^[*·:÷\/]/.test(v)) { sign = v[0]; v = v.slice(1); }
    s = readLine(v + '=0').p[0];
    if (/[+\-]/.test(sign)) {
      if (zero(s)) throw 'Mit 0 ändert sich nichts.';
      if (C.monos(s).length > 1) throw 'Bitte nur ein Glied pro Schritt, zum Beispiel zuerst 2' + xname + ' und dann 3.';
      if (C.deg(s) > 1) throw T.hard;
      return { t: 'op', add: sign === '-' ? C.pscale(s, Q(-1)) : s };
    }
    var mal = /[*·]/.test(sign);
    if (C.deg(s)) throw (mal ? 'Mit ' : 'Durch ') + xname + ' darfst du hier nicht ' + (mal ? 'multiplizieren' : 'dividieren') + ', weil ' + xname + ' auch 0 sein könnte. Nimm eine Zahl.';
    if (zero(s)) throw mal ? 'Mal 0 ist verboten: Dann steht nur noch 0 = 0 da, und die Gleichung ist kaputt.' : 'Durch 0 darf man nicht dividieren.';
    if (C.eq(s[0], I)) throw 'Mit 1 ändert sich nichts.';
    return mulStep(mal ? s[0] : C.div(I, s[0]));
  }
  function allowed(A, st) {
    if (st.t === 'expand' && !anyBracket(A, 0) && !anyBracket(A, 1)) throw 'In dieser Zeile gibt es keine Klammer.';
    if (st.t === 'collect' && !canCollect(A, 0) && !canCollect(A, 1)) throw anyBracket(A, 0) || anyBracket(A, 1) ? 'Hier lässt sich erst etwas zusammenfassen, wenn die Klammer aufgelöst ist.' : 'In dieser Zeile ist schon alles zusammengefasst.';
  }

  var api = { start: start, read: readLine, doStep: doStep, next: next, choices: choices, typed: typed, finished: finished, best: best, cost: cost };
  var out = $('rw-lines');
  if (!out) return api;

  // ---------- Seite ----------
  var lines, steps, mode = 0, sign = '-', chosen = false, covered = false, offer = null, minimal = 0; // lines[n+1] entsteht aus lines[n] mit steps[n]
  function cur() { return lines[lines.length - 1]; }
  function guard(fn) { try { fn(); } catch (e) { if (typeof e !== 'string') throw e; C.setX(xname); say('warn', e); } }
  function button(html, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html;
    b.addEventListener('click', fn);
    return b;
  }
  function say(cls, html, more) {
    var f = $('rw-say');
    f.className = 'rw-say ' + (cls || ''); f.innerHTML = html ? '<p>' + html + '</p>' : '';
    if (more) f.appendChild(button('Erklärung zeigen', 'chip', function () { f.removeChild(this); f.insertAdjacentHTML('beforeend', more); }));
  }
  function showLine(A) { C.parse(A.txt, true); C.setX(xname); return A.e.map(function (e) { return C.show(e); }); }
  function rowHtml(h, op, cls) {
    function s(c, t) { return '<span class="' + c + (cls ? ' ' + cls : '') + '">' + t + '</span>'; }
    return s('el', h[0]) + s('ee', '=') + '<span class="ero">' + s('er', h[1]) + s('eo', op) + '</span>';
  }
  function draw() {
    var n = lines.length - 1, fin = finished(cur());
    out.innerHTML = lines.map(function (A, i) {
      var st = steps[i], h = '', mid;
      if (i === n && covered) return '<button type="button" class="rw-cover" id="rw-open"><strong>Rechne die neue Zeile am Papier.</strong> Dann hier tippen und vergleichen.</button>';
      if (i && i === n) { mid = between(lines[i - 1], steps[i - 1]); if (mid) h = rowHtml(mid, '', 'mid'); }
      return h + rowHtml(showLine(A), st ? '| ' + (st.t === 'op' ? opText(st) : '<span class="w">' + label(st) + '</span>') : '', i === n ? 'now' : '');
    }).join('');
    if (covered) $('rw-open').addEventListener('click', function () { covered = false; draw(); verdict(); });
    $('rw-back').disabled = $('rw-reset').disabled = !n;
    $('rw-tip').hidden = fin || covered;
    $('rw-choose').hidden = fin || covered || mode !== 0;
    $('rw-free').hidden = fin || covered || mode === 0;
    $('rw-done').hidden = !fin || covered;
    $('rw-q').classList.toggle('off', fin || covered);
    document.querySelectorAll('[data-do]').forEach(function (b) { b.disabled = fin || covered; });
    if (covered) { $('rw-val').blur(); return; } // damit Enter danach aufdeckt
    if (fin) finish();
    else if (mode === 0) {
      if (!offer) offer = choices(cur());
      var box = $('rw-four');
      box.innerHTML = '';
      offer.forEach(function (st) { C.setX(xname); box.appendChild(button('| ' + opText(st), 'rw-card', function () { guard(function () { take(st); }); })); });
    }
  }
  function finish() {
    var A = lines[0], s = A.sol, h, n = steps.length;
    if (s === 'none') h = 'Die letzte Zeile ist nie wahr. Es gibt <strong>keine Lösung</strong>: ' + m('L = { }');
    else if (s === 'all') h = 'Die letzte Zeile ist immer wahr. <strong>Jede Zahl</strong> ist eine Lösung: ' + m('L = ℝ');
    else {
      C.parse(A.txt, true); C.setX(xname);
      var v = C.num(C.at(C.padd([C.mul(C.at(A.p[0], 1), s)], [C.at(A.p[0], 0)]), 0));
      var side = A.e.map(function (e) { var w = C.show(e, s); return m(w === v ? w : w + ' = ' + v); });
      h = '<strong>Geschafft!</strong> ' + m('<span class="cx">' + xname + '</span> = ' + C.num(s)) + '</p><p>Probe: links ' + side[0] + ', rechts ' + side[1] + ' ✓';
    }
    $('rw-done').innerHTML = '<p>' + h + '</p>' + (n ? '<p>' + (n > minimal ? 'Du hast ' + n + ' Schritte gebraucht. Es geht auch mit ' + minimal + '. Findest du den kürzeren Weg?' : 'Du hast ' + n + (n === 1 ? ' Schritt' : ' Schritte') + ' gebraucht. Kürzer geht es kaum.') + '</p>' : '');
  }
  // Hat der letzte Schritt etwas gebracht?
  function verdict() {
    if (covered || finished(cur())) say('', '');
    else if (cost(cur()) < cost(lines[lines.length - 2])) say('good', 'Guter Schritt.');
    else say('meh', 'Das ist erlaubt, aber die Gleichung ist dadurch nicht einfacher geworden. Mach weiter oder geh mit „Zurück“ einen Schritt zurück.');
  }
  function take(st) {
    var A = cur(), B;
    allowed(A, st);
    if (lines.length > 25) throw 'Das sind schon sehr viele Schritte. Geh mit „Zurück“ ein Stück zurück oder fang von vorne an.';
    B = readLine(doStep(A, st));
    var four = choices(B); // meldet zu große Zahlen, bevor sich etwas ändert
    steps.push(st); lines.push(B); offer = four; chosen = false; covered = $('rw-hide').checked;
    draw(); verdict();
  }
  function begin(txt) {
    var A = start(txt);
    if (finished(A)) throw 'Diese Gleichung ist schon gelöst. Nimm eine schwierigere.';
    var four = choices(A), least = best(A);
    lines = [A]; steps = []; covered = false; offer = four; minimal = least;
    $('rw-val').value = '';
    draw(); say('', '');
  }
  function nice(inp) {
    inp.addEventListener('input', function () {
      var c = inp.selectionStart, v = inp.value.replace(/-/g, M).replace(/\*/g, '·');
      if (v !== inp.value) { inp.value = v; inp.setSelectionRange(c, c); }
    });
  }
  function onEnter(inp, fn) { nice(inp); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }
  function go() { guard(function () { take(typed(sign, $('rw-val').value.replace(/[\u2212\u2013]/g, '-'))); $('rw-val').value = ''; }); }
  onEnter($('rw-val'), go); onEnter($('rw-eq'), useOwn);
  function useOwn() { guard(function () { begin($('rw-eq').value); out.scrollIntoView({ block: 'nearest' }); }); }
  $('rw-go').addEventListener('click', go);
  $('rw-use').addEventListener('click', useOwn);
  document.querySelectorAll('#rw-sign button').forEach(function (b, i, all) {
    b.addEventListener('click', function () { all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); sign = b.getAttribute('data-s'); chosen = true; });
  });
  // Am PC einfach lostippen, ohne ins Feld zu klicken: Rechenzeichen, Zahl, Enter
  document.addEventListener('keydown', function (e) {
    var val = $('rw-val'), t = e.target, k = e.key, s;
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.defaultPrevented || mode !== 1) return;
    if (t !== val && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'checkbox') return;
    if (covered) {
      if (k === 'Enter' && !e.repeat && !/^(BUTTON|A)$/.test(t.tagName)) { e.preventDefault(); $('rw-open').click(); }
      return;
    }
    if (finished(cur())) return;
    s = { '+': '+', '-': '-', '\u2212': '-', '*': '*', '·': '*', ':': ':', '÷': ':', '/': ':' }[k];
    // Im leeren Feld wählt ein Rechenzeichen den Knopf. Nach · oder : gehört ein Minus aber zur Zahl, z. B. : (−3)
    if (s && !val.value && !(s === '-' && chosen && /[*:]/.test(sign))) {
      e.preventDefault();
      document.querySelector('#rw-sign [data-s="' + s + '"]').click();
      if (t !== val) val.focus();
    } else if (t !== val) {
      if (k === 'Enter' && val.value && !e.repeat && !/^(BUTTON|A)$/.test(t.tagName)) { e.preventDefault(); go(); }
      else if (s || k === 'Backspace' || /^[\d,.()]$/.test(k) || k.toLowerCase() === xname.toLowerCase()) val.focus(); // das Zeichen landet dann im Feld
    }
  });
  document.querySelectorAll('[data-do]').forEach(function (b) { b.addEventListener('click', function () { guard(function () { take({ t: b.getAttribute('data-do') }); }); }); });
  document.querySelectorAll('[data-k]').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); // Fokus bleibt im Eingabefeld
    b.addEventListener('click', function () {
      var i = $(b.parentNode.getAttribute('data-for')), k = b.getAttribute('data-k');
      i.focus(); i.setRangeText(k === 'x' ? xname : k, i.selectionStart, i.selectionEnd, 'end');
    });
  });
  window.GLEICH.segment('rw-mode', function (i) {
    mode = i;
    document.querySelectorAll('[data-m]').forEach(function (p) { p.hidden = +p.getAttribute('data-m') !== i; });
    draw(); say('', '');
  });
  $('rw-back').addEventListener('click', function () {
    lines.pop(); steps.pop(); covered = false; offer = null;
    draw(); say('', '');
  });
  $('rw-reset').addEventListener('click', function () { lines.length = 1; steps = []; covered = false; offer = null; draw(); say('', ''); });
  $('rw-tip').addEventListener('click', function () {
    var st = next(cur());
    C.setX(xname);
    say('', st.say, '<p>Zum Beispiel: ' + m(st.t === 'op' ? '| ' + opText(st) : label(st)) + '</p>');
    $('rw-say').querySelector('.chip').textContent = 'Schritt verraten';
  });
  document.querySelectorAll('[data-gen]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = b.getAttribute('data-gen').split(',');
      begin(window.GLEICH.GENS[+g[0]][+g[1]]());
      out.scrollIntoView({ block: 'nearest' });
    });
  });
  begin(out.getAttribute('data-start'));
  return api;
})();
