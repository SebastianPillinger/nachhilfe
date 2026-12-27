// Bruchrechner mit Rechenweg (zwei Zahlen, vier Rechenarten), auf bruchrechnen.html und brueche-dezimalzahlen.html (DE und EN).
// Braucht die Felder #bc-a, #bc-op, #bc-b und die Ausgabe #bc-out.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var DEC = EN ? '.' : ',', DIV = EN ? '÷' : ':';
  function L(de, en) { return EN ? en : de; }
  function $(id) { return document.getElementById(id); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function n(x) { return String(x).replace('-', '−').replace('.', DEC); }
  function par(x) { return x < 0 ? '(' + n(x) + ')' : n(x); }
  function fr(z, d) { return '<span class="fr"><span>' + z + '</span><span>' + d + '</span></span>'; }
  function F(z, d) { return (z < 0 ? '−' : '') + fr(Math.abs(z), d); }
  function row(s, cls) { return '<div class="vrow' + (cls ? ' ' + cls : '') + '">' + s + '</div>'; }
  function red(z, d) { var g = gcd(z, d); return d / g === 1 ? n(z / g) : F(z / g, d / g); }
  function mixed(z, d) {
    var g = gcd(z, d), a = Math.abs(z / g), b = d / g;
    if (b === 1 || a < b) return red(z, d);
    return (z < 0 ? '−' : '') + '<span class="mix">' + Math.floor(a / b) + fr(a % b, b) + '</span>';
  }
  (function () {
    var ia = $('bc-a'), io = $('bc-op'), ib = $('bc-b'), out = $('bc-out');
    // "3", "-2/5", "2 1/2", "1,5" → { z, d, how }
    function parse(s) {
      s = s.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/ ?\/ ?/g, '/').replace(/^- /, '-');
      var m, g;
      if ((m = /^(-?)(\d{1,5}) (\d{1,5})\/(\d{1,5})$/.exec(s))) {
        if (+m[4] === 0) return 'zero';
        g = +m[2] * +m[4] + +m[3];
        return { z: m[1] ? -g : g, d: +m[4], w: m[1] ? 0 : +m[2], a: +m[3], how: (m[1] ? '−' : '') + '<span class="mix">' + +m[2] + fr(+m[3], +m[4]) + '</span> = ' + (m[1] ? '−(' : '') + +m[2] + ' + ' + fr(+m[3], +m[4]) + (m[1] ? ')' : '') + ' = ' + (m[1] ? '−' : '') + fr(+m[2] + ' · ' + +m[4] + ' + ' + +m[3], +m[4]) };
      }
      if ((m = /^(-?\d{1,5})\/(-?\d{1,5})$/.exec(s))) {
        if (+m[2] === 0) return 'zero';
        return { z: +m[2] < 0 ? -m[1] || 0 : +m[1] || 0, d: Math.abs(+m[2]) };
      }
      if ((m = /^(-?)(\d{1,5})(?:[.,](\d{1,3}))?$/.exec(s))) {
        var p = m[3] ? Math.pow(10, m[3].length) : 1, v = +m[2] * p + (m[3] ? +m[3] : 0);
        return { z: (m[1] ? -v : v) || 0, d: p, one: p === 1, how: (m[1] ? '−' : '') + m[2] + (m[3] ? DEC + m[3] : '') };
      }
      return null;
    }
    function P(z, d) { return z < 0 ? '(' + F(z, d) + ')' : F(z, d); }
    function r() {
      var a = parse(ia.value), b = parse(ib.value), o = io.value, t = '', z, d, h;
      function bad(s) { out.innerHTML = '<p class="warn">' + s + '</p>'; }
      if (a === 'zero' || b === 'zero') return bad(L('Unten darf nie 0 stehen: Durch 0 kann man nicht dividieren.', 'The bottom can never be 0: you cannot divide by 0.'));
      if (!a || !b) return bad(L('Bitte Zahlen wie 3, 2/5, 2 1/2 oder 1,5 eingeben.', 'Please enter numbers like 3, 2/5, 2 1/2 or 1.5.'));
      if (o === 'd' && b.z === 0) return bad(L('Durch 0 kann man nicht dividieren.', 'You cannot divide by 0.'));
      [a, b].forEach(function (f) { if (f.how) t += row(f.how + ' = ' + F(f.z, f.d) + (f.one ? '<span class="op">' + L('unsichtbarer Einser', 'invisible one') + '</span>' : '')); });
      if (o === 'p' || o === 'm') {
        h = lcm(a.d, b.d);
        var A = a.z * h / a.d, B = b.z * h / b.d, s = o === 'p' ? ' + ' : ' − ';
        if (a.d !== b.d) t += row(L('Gemeinsamer Nenner: ', 'Common denominator: ') + '<b>' + h + '</b>') + row(F(a.z, a.d) + s + P(b.z, b.d) + ' = ' + F(A, h) + s + P(B, h));
        z = o === 'p' ? A + B : A - B; d = h;
        t += row('= ' + fr(n(A) + s + par(B), h) + ' = <b>' + F(z, d) + '</b>');
      } else {
        var y = b.z, q = b.d;
        if (o === 'd') {
          y = b.z < 0 ? -b.d : b.d; q = Math.abs(b.z);
          t += row(L('Mit dem Kehrwert malnehmen: ', 'Multiply by the reciprocal: ') + F(a.z, a.d) + ' ' + DIV + ' ' + P(b.z, b.d) + ' = ' + F(a.z, a.d) + ' · ' + P(y, q));
        }
        z = a.z * y; d = a.d * q;
        t += row(F(a.z, a.d) + ' · ' + P(y, q) + ' = ' + fr(n(a.z) + ' · ' + par(y), a.d + ' · ' + q) + ' = <b>' + F(z, d) + '</b>');
      }
      var g = gcd(z, d), v = z / d, w = Math.round(v * 1e4) / 1e4;
      if (g > 1 && z !== 0) t += row(L('Kürzen durch ', 'Simplify by ') + g + ': ' + F(z, d) + ' = <b>' + red(z, d) + '</b>');
      if (d / g > 1 && Math.abs(z) > d) t += row(L('Als gemischte Zahl: ', 'As a mixed number: ') + '<b>' + mixed(z, d) + '</b>');
      if (d / g > 1 || z === 0) t += row(L('Als Kommazahl: ', 'As a decimal: ') + (Math.abs(w - v) < 1e-12 ? '' : '≈ ') + n(w), 'hint');
      // Zwei gemischte Zahlen: häufigster Fehler ist Ganze mal Ganze und Bruch mal Bruch
      if (o === 't' && a.w && b.w && a.a && b.a) {
        var fz = a.w * b.w * a.d * b.d + a.a * b.a, fd = a.d * b.d;
        t += row('<b class="rr">✗ ' + L('Nicht so: ', 'Not like this: ') + '</b>' + a.w + ' · ' + b.w + ' + ' + fr(a.a, a.d) + ' · ' + fr(b.a, b.d) + ' = ' + mixed(fz, fd) + L('. In jeder gemischten Zahl steckt ein Plus, darum zuerst umwandeln.', '. There is a plus inside each mixed number, so convert first.'), 'res txt');
      }
      out.innerHTML = t;
    }
    [ia, io, ib].forEach(function (e) { e.addEventListener('input', r); e.addEventListener('change', r); });
    r();
  })();
})();
