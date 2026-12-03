// Nachhilfe Sebastian Pillinger: Darkmode, Handy-Menü, Kontaktformular
(function () {
  var root = document.documentElement;

  // ---------- Darkmode ----------
  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function currentTheme() {
    return root.getAttribute('data-theme') || (systemDark() ? 'dark' : 'light');
  }
  function updateThemeButtons() {
    var dark = currentTheme() === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      var label = dark ? btn.getAttribute('data-label-light') : btn.getAttribute('data-label-dark');
      if (label) { btn.setAttribute('aria-label', label); btn.setAttribute('title', label); }
    });
  }
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      updateThemeButtons();
    });
  });
  updateThemeButtons();

  // ---------- Sprache merken ----------
  document.querySelectorAll('[data-set-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('lang', a.getAttribute('data-set-lang')); } catch (e) {}
    });
  });

  // ---------- Handy-Menü ----------
  var topbar = document.querySelector('.topbar');
  var menuBtn = document.querySelector('.menu-toggle');
  if (topbar && menuBtn) {
    var setOpen = function (open) {
      topbar.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    menuBtn.addEventListener('click', function () {
      setOpen(!topbar.classList.contains('open'));
    });
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  // ---------- Kontaktformular (FormSubmit ohne Seitenwechsel) ----------
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (!form || !status || !window.fetch) return; // ohne JavaScript: normaler Formular-Versand

  function show(text, ok) {
    status.textContent = text;
    status.className = 'form-status ' + (ok ? 'ok' : 'err');
    status.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    var oldText = btn.textContent;
    btn.textContent = form.getAttribute('data-msg-sending') || '…';

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });

    fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success === true || res.success === 'true') {
          form.reset();
          show(form.getAttribute('data-msg-ok'), true);
        } else {
          throw new Error('fail');
        }
      })
      .catch(function () {
        show(form.getAttribute('data-msg-err'), false);
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = oldText;
      });
  });
})();
