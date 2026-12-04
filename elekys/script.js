/* ELEKYS: hlavička, menu, jemný pohyb pri posúvaní, formulár (pripraví e-mail, nič neodosiela sám). */
(function () {
  'use strict';
  var doc = document;
  var top = doc.querySelector('.top');
  var menu = doc.getElementById('menu');
  var btn = doc.querySelector('.menu-btn');
  var label = btn ? btn.querySelector('.menu-label') : null;

  /* hlavička dostane pozadie po prvom posune */
  function onScroll() {
    top.classList.toggle('is-solid', window.scrollY > 12 || doc.body.classList.contains('menu-open'));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobilné menu */
  function setMenu(open) {
    if (!menu || !btn) return;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (label) label.textContent = open ? 'Zavrieť' : 'Menu';
    doc.body.classList.toggle('menu-open', open);
    onScroll();
    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }
  if (btn) {
    btn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && !menu.hidden) setMenu(false);
    });
  }

  /* vodiče a postup sa „zapnú“, keď prídu do obrazu */
  var targets = doc.querySelectorAll('.svc-item, .steps-list');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    targets.forEach(function (t) { t.classList.add('is-on'); });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-on'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -18% 0px', threshold: 0.15 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-on'); });
  }

  /* formulár: kontrola polí, potom otvorí e-mail s pripravenou správou */
  var form = doc.getElementById('form');
  if (!form) return;
  var MAIL = 'martin.kyselica123@gmail.com';
  var rules = [
    ['f-name', 'e-name'],
    ['f-contact', 'e-contact'],
    ['f-msg', 'e-msg']
  ];
  function check(id, errId) {
    var el = doc.getElementById(id);
    var err = doc.getElementById(errId);
    var ok = el.value.trim().length > 1;
    el.closest('.field').classList.toggle('has-err', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    err.hidden = ok;
    return ok;
  }
  rules.forEach(function (r) {
    doc.getElementById(r[0]).addEventListener('input', function () {
      if (this.closest('.field').classList.contains('has-err')) check(r[0], r[1]);
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    rules.forEach(function (r) {
      if (!check(r[0], r[1]) && !firstBad) firstBad = doc.getElementById(r[0]);
    });
    if (firstBad) { firstBad.focus(); return; }
    var v = function (id) { return doc.getElementById(id).value.trim(); };
    var place = v('f-place');
    var subject = 'Dopyt z webu' + (place ? ': ' + place : '');
    var body = v('f-msg') + '\n\n' + v('f-name') + '\n' + v('f-contact') + (place ? '\n' + place : '');
    window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
