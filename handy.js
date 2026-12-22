// Lern-Tools am Handy (alle Tool-Seiten, DE und EN). Muss direkt nach main.js und vor dem Tool-Skript geladen werden.
// 1. Grafik jeder Übung in eine "Bühne" (.stage) legen, die am Handy oben stehen bleibt, während man die Regler bewegt.
// 2. Abschnitts-Leiste: zeigt, in welchem Abschnitt man ist, mit Zurück/Weiter und Inhaltsliste.
// 3. Ziehbare Punkte mit dem Finger leichter treffen, daneben normal scrollen.
// Aussehen: style.css, Abschnitt "Lern-Tools am Handy".
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    nav: 'Sections on this page', prev: 'Previous section', next: 'Next section', toc: 'Contents', start: 'Introduction'
  } : {
    nav: 'Abschnitte dieser Seite', prev: 'Voriger Abschnitt', next: 'Nächster Abschnitt', toc: 'Inhalt', start: 'Einleitung'
  };
  var main = document.querySelector('main');
  if (!main) return;

  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---------- 1. Bühne ----------
  // Seitenverhältnis als CSS-Variable, damit das CSS die Höhe begrenzen kann, ohne die Grafik zu verzerren
  function watchRatio(svg) {
    function set() {
      var v = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      if (v[2] > 0 && v[3] > 0) svg.style.setProperty('--ratio', (v[2] / v[3]).toFixed(4));
    }
    set();
    new MutationObserver(set).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  }
  main.querySelectorAll('.viz, .proof-wrap').forEach(function (viz) {
    var svgs = Array.prototype.filter.call(viz.querySelectorAll('svg'), function (s) { return !s.closest('.panel, .calc-out'); });
    if (!svgs.length) return;
    var stage = make('div', 'stage' + (svgs.length > 1 ? ' two' : ''));
    var title = viz.querySelector('.fx-show');
    var first = title || svgs[0];
    first.parentNode.insertBefore(stage, first);
    if (title) stage.appendChild(title);
    svgs.forEach(function (s) { stage.appendChild(s); watchRatio(s); });
    Array.prototype.forEach.call(viz.children, function (c) {
      if (c !== stage && !c.classList.contains('panel')) c.classList.add('viz-rest');
    });
    viz.classList.add('has-stage');
  });

  // ---------- 2. Abschnitts-Leiste ----------
  var secs = Array.prototype.filter.call(main.querySelectorAll('.wrap > section'), function (s) { return s.querySelector('h2'); });
  if (secs.length > 1) {
    var titles = secs.map(function (s) { return s.querySelector('h2').textContent.trim(); });
    var bar = make('nav', 'secbar');
    bar.setAttribute('aria-label', T.nav);
    var prev = make('button', 'secbar-go', '‹'), next = make('button', 'secbar-go', '›');
    var mid = make('button', 'secbar-now');
    var count = make('span', 'secbar-count'), name = make('span', 'secbar-name');
    var line = make('div', 'secbar-line'), fill = make('i');
    var list = make('ol', 'secbar-list');
    [prev, mid, next].forEach(function (b) { b.type = 'button'; });
    prev.setAttribute('aria-label', T.prev);
    next.setAttribute('aria-label', T.next);
    mid.setAttribute('aria-expanded', 'false');
    list.id = 'secbar-list';
    list.hidden = true;
    mid.setAttribute('aria-controls', list.id);
    mid.appendChild(count);
    mid.appendChild(name);
    line.appendChild(fill);
    [prev, mid, next, line, list].forEach(function (e) { bar.appendChild(e); });
    var links = titles.map(function (t, i) {
      var li = make('li'), b = make('button', null, t);
      b.type = 'button';
      b.addEventListener('click', function () { open(false); go(i); });
      li.appendChild(b);
      list.appendChild(li);
      return b;
    });
    main.insertBefore(bar, main.firstChild);

    var cur = null;
    var open = function (on) {
      list.hidden = !on;
      mid.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    var go = function (i) {
      if (i < 0) window.scrollTo({ top: 0 });
      else if (i < secs.length) secs[i].scrollIntoView({ block: 'start' });
    };
    var update = function () {
      if (!bar.offsetHeight) return; // am PC ausgeblendet
      var limit = bar.offsetHeight + 60, i = -1;
      secs.forEach(function (s, k) { if (s.getBoundingClientRect().top <= limit) i = k; });
      // Ganz unten kommt der letzte Abschnitt nicht mehr bis nach oben
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
      if (i === cur) return;
      cur = i;
      count.textContent = i < 0 ? T.toc : (i + 1) + '/' + secs.length;
      name.textContent = i < 0 ? T.start : titles[i].replace(/^(Schritt|Step) \d+: /, '');
      fill.style.width = (i + 1) / secs.length * 100 + '%';
      prev.disabled = i < 0;
      next.disabled = i === secs.length - 1;
      links.forEach(function (b, k) {
        if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    };
    prev.addEventListener('click', function () { open(false); go(cur - 1); });
    next.addEventListener('click', function () { open(false); go(cur + 1); });
    mid.addEventListener('click', function () { open(list.hidden); });
    document.addEventListener('click', function (ev) { if (!bar.contains(ev.target)) open(false); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !list.hidden) { open(false); mid.focus(); }
    });
    var waiting = false;
    var later = function () {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(function () { waiting = false; update(); });
    };
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    update();
  }

  // Serien-Leiste ist am Handy eine Zeile zum Wischen: aktuellen Teil in die Mitte holen, falls er nicht zu sehen ist
  var part = main.querySelector('.series [aria-current="page"]');
  if (part) {
    var row = part.parentNode;
    var pr = part.getBoundingClientRect(), rr = row.getBoundingClientRect();
    if (pr.right > rr.right) row.scrollLeft += pr.left - rr.left - (row.clientWidth - pr.width) / 2;
  }

  // ---------- 3. Ziehbare Punkte ----------
  var REACH = 30; // so viele Pixel neben dem Punkt darf der Finger landen
  function nearest(svg, x, y) {
    var best = null, dist = REACH;
    svg.querySelectorAll('.handle').forEach(function (h) {
      var r = h.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
      if (d < dist) { dist = d; best = h; }
    });
    return best;
  }
  main.querySelectorAll('svg').forEach(function (svg) {
    // Auf einem Punkt wird gezogen, sonst scrollt die Seite ganz normal
    svg.addEventListener('touchstart', function (ev) {
      var t = ev.touches[0];
      if (ev.touches.length === 1 && nearest(svg, t.clientX, t.clientY)) ev.preventDefault();
    }, { passive: false });
    svg.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType !== 'touch' || !ev.isTrusted || ev.target.closest('.handle')) return;
      var h = nearest(svg, ev.clientX, ev.clientY);
      if (h) h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: ev.pointerId, pointerType: 'touch', clientX: ev.clientX, clientY: ev.clientY }));
    });
  });
})();
