/* ELEKYS: hlavička, menu, vypínač v kontakte, lišta hovoru na telefóne, formulár (pripraví e-mail, nič neodosiela sám).
   Kábel a pohyb sú v js/cable.js; tento súbor funguje aj bez neho. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var top = doc.querySelector('.top');
  var menu = doc.getElementById('menu');
  var btn = doc.querySelector('.menu-btn');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    btn.setAttribute('aria-label', open ? 'Zavrieť menu' : 'Menu');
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

  /* vypínač: zapne svetlo v sekcii kontaktu (myšou, dotykom aj klávesnicou, je to <button role="switch">).
     Pri prechádzaní stránkou ho zapne prúd kábla (js/cable.js), raz; kliknutie ho prepína tam aj späť. */
  var sw = doc.getElementById('vypinac');
  var contact = doc.getElementById('kontakt');
  var swText = sw ? sw.querySelector('.switch-text') : null;
  var touched = false, litT = 0;
  function setLight(on, how) {
    if (!sw) return;
    var was = sw.getAttribute('aria-checked') === 'true';
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    if (swText) swText.textContent = on ? 'Svetlo svieti' : 'Zapnite svetlo';
    clearTimeout(litT);
    if (on && how === 'current') litT = setTimeout(function () { contact.classList.add('is-lit'); }, 180);  /* najprv cvaknutie páčky, potom svetlo */
    else contact.classList.toggle('is-lit', on);
    if (was !== on) doc.dispatchEvent(new CustomEvent('elekys:light', { detail: { on: on, how: how || 'auto' } }));
  }
  if (sw && contact) {
    sw.addEventListener('click', function () {
      touched = true;
      setLight(sw.getAttribute('aria-checked') !== 'true', 'user');
    });
    if (still) setLight(true, 'still');
  }
  window.elekysLightTouched = function () { return touched; };
  window.elekysLight = setLight;

  /* lepiaca lišta hovoru (len telefón): ukáže sa, keď hlavné tlačidlo odíde z obrazovky; skryje sa, keď je vidno
     iné biele tlačidlo hovoru (po krokoch, v kontakte) alebo kontakt, a pri písaní do formulára.
     Jedna biela tlačidlo na obrazovku: kým je vidno lištu alebo iné tlačidlo hovoru, tlačidlo v hlavičke je kontúrové. */
  var bar = doc.getElementById('callbar');
  var heroCta = doc.getElementById('hero-cta');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    var heroOut = false, contactIn = false, typing = false, otherIn = {};
    var barLink = bar.querySelector('a');
    var sync = function () {
      var mob = window.innerWidth < 720;
      var other = Object.keys(otherIn).some(function (k) { return otherIn[k]; });
      var on = heroOut && !contactIn && !typing && !other && mob;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (barLink) barLink.tabIndex = on ? 0 : -1;
      root.classList.toggle('hdr-quiet', mob && (on || other));
    };
    new IntersectionObserver(function (en) {
      heroOut = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      sync();
    }).observe(heroCta);
    if (contact) new IntersectionObserver(function (en) { contactIn = en[0].isIntersecting; sync(); }).observe(contact);
    Array.prototype.forEach.call(doc.querySelectorAll('.steps-call .btn, .contact-call'), function (el, i) {
      new IntersectionObserver(function (en) { otherIn[i] = en[0].isIntersecting; sync(); }).observe(el);
    });
    doc.addEventListener('focusin', function (e) { if (e.target.matches('input, textarea')) { typing = true; sync(); } });
    doc.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea')) { typing = false; sync(); } });
    window.addEventListener('resize', sync);
  }

  /* kábel a pohyb (GSAP + js/cable.js) sa načítajú až po udalosti load, aby nebrzdili prvý obraz (LCP);
     úvodná fotka je dovtedy v stave „vypnuté“, všetko čitateľné */
  function loadCable() {
    var g = doc.createElement('script');
    g.src = 'js/gsap.min.js?v=3.15.0';
    g.onload = g.onerror = function () {
      var c = doc.createElement('script');
      c.src = 'js/cable.js?v=2';
      doc.body.appendChild(c);
    };
    doc.body.appendChild(g);
  }
  /* až keď je prvý obraz vykreslený (LCP), aby skripty nesúperili s fotkou o linku */
  function afterPaint(cb) {
    var done = false;
    var go = function () { if (!done) { done = true; cb(); } };
    var PO = window.PerformanceObserver;
    if (PO && PO.supportedEntryTypes && PO.supportedEntryTypes.indexOf('largest-contentful-paint') > -1) {
      new PO(function (list) {
        if (list.getEntries().length) requestAnimationFrame(function () { setTimeout(go, 0); });
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(go, 2500);
    } else go();
  }
  var start = function () { afterPaint(loadCable); };
  if (doc.readyState === 'complete') start(); else window.addEventListener('load', start);

  /* formulár: kontrola polí, potom otvorí e-mail s pripravenou správou */
  var form = doc.getElementById('form');
  if (!form) return;
  var MAIL = 'martin.kyselica123@gmail.com';
  var rules = [
    ['f-name', 'e-name', function (v) { return v.length > 1; }],
    ['f-tel', 'e-tel', function (v) { return v.replace(/\D/g, '').length >= 9; }],
    ['f-msg', 'e-msg', function (v) { return v.length > 1; }]
  ];
  function check(r) {
    var el = doc.getElementById(r[0]);
    var err = doc.getElementById(r[1]);
    var ok = r[2](el.value.trim());
    el.closest('.field').classList.toggle('has-err', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    err.hidden = ok;
    return ok;
  }
  rules.forEach(function (r) {
    doc.getElementById(r[0]).addEventListener('input', function () {
      if (this.closest('.field').classList.contains('has-err')) check(r);
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    rules.forEach(function (r) {
      if (!check(r) && !firstBad) firstBad = doc.getElementById(r[0]);
    });
    if (firstBad) { firstBad.focus(); return; }
    var v = function (id) { return doc.getElementById(id).value.trim(); };
    var place = v('f-place');
    var subject = 'Dopyt z webu' + (place ? ': ' + place : '');
    var body = v('f-msg') + '\n\n' + v('f-name') + '\n' + v('f-tel') + (place ? '\n' + place : '');
    window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
