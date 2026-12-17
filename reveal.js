// "Selbst rechnen, dann aufdecken": Elemente mit data-reveal bleiben verdeckt,
// bis man auf den Knopf klickt. Ändert man danach Werte (Eingabe, Regler,
// Häkchen oder Ziehen in der Grafik derselben section), wird wieder verdeckt.
// data-reveal="..." kann einen eigenen Hinweistext mitgeben.
(function () {
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    tag: 'Practice',
    text: 'Work it out yourself first, then compare.',
    show: 'Show working and answer',
    hide: 'Hide again',
    again: 'Values changed: work it out again, then reveal.'
  } : {
    tag: 'Übung',
    text: 'Rechne zuerst selbst, dann vergleiche.',
    show: 'Rechenweg und Lösung zeigen',
    hide: 'Wieder verdecken',
    again: 'Neue Werte: Rechne wieder selbst, dann aufdecken.'
  };

  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  var n = 0;
  document.querySelectorAll('[data-reveal]').forEach(function (target) {
    n++;
    if (!target.id) target.id = 'reveal-' + n;
    var box = make('div', 'reveal' + (target.classList.contains('calc-steps') ? ' reveal-wide' : ''));
    target.parentNode.insertBefore(box, target);

    var prompt = make('div', 'reveal-prompt');
    var head = make('p', 'reveal-text');
    head.appendChild(make('span', 'reveal-tag', T.tag));
    var msg = make('span', null, target.getAttribute('data-reveal') || T.text);
    head.appendChild(msg);
    var show = make('button', 'btn btn-small reveal-show', T.show);
    show.type = 'button';
    show.setAttribute('aria-expanded', 'false');
    show.setAttribute('aria-controls', target.id);
    prompt.appendChild(head);
    prompt.appendChild(show);

    var hide = make('button', 'reveal-hide', T.hide);
    hide.type = 'button';
    hide.setAttribute('aria-controls', target.id);

    box.appendChild(prompt);
    box.appendChild(target);
    box.appendChild(hide);

    var baseText = msg.textContent;
    function open() {
      box.classList.add('open');
      show.setAttribute('aria-expanded', 'true');
      hide.focus({ preventScroll: true });
    }
    function close(changed) {
      if (!box.classList.contains('open')) return;
      box.classList.remove('open');
      show.setAttribute('aria-expanded', 'false');
      msg.textContent = changed ? T.again : baseText;
    }
    show.addEventListener('click', open);
    hide.addEventListener('click', function () { close(false); show.focus({ preventScroll: true }); });

    // Neue Werte in derselben section => wieder verdecken
    var scope = box.closest('section') || box.closest('.viz') || document.body;
    var fresh = function (ev) {
      if (box.contains(ev.target)) return;
      if (ev.target.closest && ev.target.closest('.reveal')) return;
      close(true);
    };
    scope.addEventListener('input', fresh);
    scope.addEventListener('change', fresh);
    scope.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('.seg button, .chip')) close(true);
    });
    scope.querySelectorAll('svg').forEach(function (svg) {
      svg.addEventListener('pointerdown', function (ev) { if (ev.target.closest('.handle')) close(true); });
      svg.addEventListener('keydown', function (ev) {
        if (/^Arrow/.test(ev.key) && ev.target.closest('.handle')) close(true);
      });
    });
  });
})();
