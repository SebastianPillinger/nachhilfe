// Lern-Tools-Übersicht: Suche über Titel, Kurztext, Thema und Stichwörter (data-k)
(function () {
  var form = document.getElementById('lt-search');
  var input = document.getElementById('lt-q');
  if (!form || !input) return;
  var count = document.getElementById('lt-count');
  var none = document.getElementById('lt-none');
  var chips = document.querySelector('.lt-chips');
  var topics = Array.prototype.slice.call(document.querySelectorAll('.lt-topic'));

  // Groß/klein, Umlaute (ö = oe = o), Akzente und Bindestriche spielen keine Rolle
  function norm(s) {
    return s.toLowerCase().replace(/ß/g, 'ss').replace(/²/g, '2').replace(/³/g, '3')
      .replace(/([aou])\u0308/g, '$1').replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u')
      .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[-\u2010-\u2015·.,;:()]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  var items = [];
  topics.forEach(function (t) {
    var head = t.querySelector('h2').textContent;
    t.querySelectorAll('.lt-group').forEach(function (g) {
      var h3 = g.querySelector('h3');
      g.querySelectorAll('li').forEach(function (li) {
        var text = norm([head, h3 ? h3.textContent : '', li.querySelector('strong').textContent,
          li.querySelector('small').textContent, li.getAttribute('data-k')].join(' '));
        items.push({ li: li, text: ' ' + text });
      });
    });
  });

  function search() {
    var words = norm(input.value).split(' ').filter(Boolean);
    var active = words.length > 0;
    var hits = 0;
    items.forEach(function (it) {
      // kurze Wörter (sin, ln, k) nur am Wortanfang, damit "sin" nicht "Zinsen" findet
      var ok = words.every(function (w) { return it.text.indexOf(w.length < 4 ? ' ' + w : w) >= 0; });
      it.li.hidden = !ok;
      if (ok) hits++;
    });
    document.querySelectorAll('.lt-group').forEach(function (g) { g.hidden = !g.querySelector('li:not([hidden])'); });
    topics.forEach(function (t) { t.hidden = !t.querySelector('li:not([hidden])'); });
    document.querySelectorAll('.lt-also').forEach(function (p) { p.hidden = active; });
    chips.hidden = active;
    none.hidden = hits > 0;
    count.textContent = !active || !hits ? '' : hits === 1 ? count.getAttribute('data-one') : count.getAttribute('data-many').replace('{n}', hits);
  }

  form.hidden = false;
  input.addEventListener('input', search);
  form.addEventListener('submit', function (e) { e.preventDefault(); search(); input.blur(); });
  document.getElementById('lt-clear').addEventListener('click', function () { input.value = ''; search(); input.focus(); });

  // Suche von der Startseite: lern-tools.html?q=...
  var q = /[?&]q=([^&#]*)/.exec(location.search);
  if (q) {
    try { input.value = decodeURIComponent(q[1].replace(/\+/g, ' ')); } catch (e) {}
    search();
  }
})();
