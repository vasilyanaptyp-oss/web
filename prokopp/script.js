/* Prokopp OÜ: päis, menüü, etapid, fotod suurelt, hinnapäring (koostab e-kirja, ise ei saada). */
(function () {
  'use strict';
  var MAIL = 'info@prokopp.ee';
  var top = document.getElementById('top');
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menuu');
  var darkEls = [document.getElementById('pakkumine'), document.querySelector('.foot')];

  /* päis: foto peal läbipaistev, heledal heledaks, tumedal tumedaks */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = top.offsetHeight;
    var overDark = darkEls.some(function (el) {
      var r = el.getBoundingClientRect(); return r.top <= h / 2 && r.bottom > h / 2;
    });
    top.classList.toggle('is-dark', y > 24 && overDark);
    top.classList.toggle('is-solid', y > 24 && !overDark);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* menüü telefonis */
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.menu-btn__label').textContent = open ? 'Sulge' : 'Menüü';
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) { var first = menu.querySelector('a'); if (first) first.focus(); }
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
  });
  var mq = window.matchMedia('(min-width: 900px)');
  if (mq.addEventListener) mq.addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* sissesõidutee etapid */
  var stages = document.querySelector('[data-stages]');
  if (stages) {
    var imgs = stages.querySelectorAll('.stages__frame img');
    var tabs = stages.querySelectorAll('[role="tab"]');
    var cap = stages.querySelector('.stages__cap');
    var caps = [
      'Muru ja kännud tulevad sissesõidutee kohalt ära.',
      'Pinnas on välja kaevatud ja põhi tasandatud.',
      'Põhjale tuleb geotekstiil: see hoiab killustiku ja pinnase lahus.',
      'Killustik on laotatud ja tasandatud. Sissesõidutee on valmis.'
    ];
    var cur = 0;
    var show = function (i) {
      cur = (i + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === cur); if (k === cur) im.loading = 'eager'; });
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1; });
      cap.textContent = caps[cur];
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(cur + 1); tabs[cur].focus(); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(cur - 1); tabs[cur].focus(); }
      });
    });
    show(0);
    /* pühkimine telefonis */
    var frame = stages.querySelector('.stages__frame'), sx = null, sy = null, swiped = false;
    frame.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; swiped = false; });
    frame.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(cur + (dx < 0 ? 1 : -1)); }
    });
    frame.addEventListener('click', function (e) {   /* klõps parem pool = edasi, vasak = tagasi */
      if (swiped) { swiped = false; return; }
      var r = frame.getBoundingClientRect();
      show(cur + (e.clientX - r.left > r.width / 2 ? 1 : -1));
    });
    /* eellaadimine, kui plokk on lähedal */
    if ('IntersectionObserver' in window) {
      var pre = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { imgs.forEach(function (im) { im.loading = 'eager'; }); pre.disconnect(); }
      }, { rootMargin: '400px 0px' });
      pre.observe(frame);
    }
  }

  /* fotod suurelt */
  var lb = document.getElementById('lb');
  var all = Array.prototype.slice.call(document.querySelectorAll('.gal button'));
  var items = all;
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption'), lbI = 0, lastFocus = null;
  function lbShow(i) {
    lbI = (i + items.length) % items.length;
    var b = items[lbI];
    lbImg.src = b.getAttribute('data-full');
    lbImg.alt = b.querySelector('img').alt;
    lbCap.textContent = b.getAttribute('data-cap') + ' · ' + (lbI + 1) + '/' + items.length;
  }
  function lbOpen(btnEl) {
    items = all.filter(function (b) { return b.offsetParent !== null; }); /* ainult nähtavad fotod */
    var i = Math.max(0, items.indexOf(btnEl));
    lastFocus = document.activeElement;
    lbShow(i);
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  }
  function lbClose() {
    if (typeof lb.close === 'function' && lb.open) lb.close(); else lb.removeAttribute('open');
  }
  lb.addEventListener('close', function () { document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); });
  all.forEach(function (b) { b.addEventListener('click', function () { lbOpen(b); }); });
  lb.querySelector('.lb__prev').addEventListener('click', function () { lbShow(lbI - 1); });
  lb.querySelector('.lb__next').addEventListener('click', function () { lbShow(lbI + 1); });
  lb.querySelector('.lb__close').addEventListener('click', lbClose);
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') lbShow(lbI + 1);
    if (e.key === 'ArrowLeft') lbShow(lbI - 1);
  });

  /* ilmumine kerimisel */
  var revealEls = document.querySelectorAll('.h2, .svc__list li, .stages, .gal li, .machine__title, .machine__sub, .machine__facts > div, .machine__quote, .quote__title, .quote__steps, .form');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    revealEls.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* hinnapäring */
  var form = document.getElementById('paring');
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[name="teenus"]'));
  function val(name) { return (form.elements[name].value || '').trim(); }
  function chosen() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }

  /* teenuse rida -> märgitud vormis */
  document.querySelectorAll('[data-teenus]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-teenus');
      boxes.forEach(function (b) { if (b.value === v) b.checked = true; });
      setErr('too', 'e-too', false);
    });
  });

  function setErr(name, errId, bad) {
    var el = form.elements[name];
    el.setAttribute('aria-invalid', bad ? 'true' : 'false');
    document.getElementById(errId).hidden = !bad;
  }
  function validate() {
    var okWhat = chosen().length > 0 || val('too').length >= 3;
    var okK = val('kontakt').length >= 5;
    setErr('too', 'e-too', !okWhat);
    setErr('kontakt', 'e-kontakt', !okK);
    if (!okWhat) (boxes[0]).focus(); else if (!okK) form.elements.kontakt.focus();
    return okWhat && okK;
  }
  function buildMailto() {
    var t = chosen(), asukoht = val('asukoht');
    var subject = 'Hinnapäring' + (t.length ? ': ' + t.join(', ') : '');
    if (subject.length > 110) subject = subject.slice(0, 107) + '...';
    var body = [
      'Töö: ' + (t.length ? t.join(', ') : '-'),
      'Asukoht: ' + (asukoht || '-'),
      '',
      'Lühidalt tööst:',
      val('too') || '-',
      '',
      'Nimi: ' + (val('nimi') || '-'),
      'Telefon või e-post: ' + val('kontakt')
    ].join('\r\n');
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  window.prokoppMailto = buildMailto; /* kontrolliks */
  boxes.forEach(function (b) { b.addEventListener('change', function () { if (chosen().length) setErr('too', 'e-too', false); }); });
  form.elements.too.addEventListener('input', function () { if (val('too').length >= 3) setErr('too', 'e-too', false); });
  form.elements.kontakt.addEventListener('input', function () { if (val('kontakt').length >= 5) setErr('kontakt', 'e-kontakt', false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    window.location.href = buildMailto();
  });
})();
