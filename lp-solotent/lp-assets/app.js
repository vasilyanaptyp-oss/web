/* Solotent OÜ lisalehed: lightbox + mobile call bar. No dependencies. */
(function () {
  var links = [].slice.call(document.querySelectorAll('a[data-lb]'));
  var lb = document.getElementById('lb');
  if (lb && links.length) {
    var holder = lb.querySelector('.lb-img'), cap = lb.querySelector('.lb-cap'), cur = 0, last = null;
    var show = function (i) {
      cur = (i + links.length) % links.length;
      var a = links[cur], im = holder.querySelector('img');
      if (!im) { im = document.createElement('img'); holder.appendChild(im); }
      im.src = a.getAttribute('href');
      im.alt = a.querySelector('img') ? a.querySelector('img').alt : '';
      im.width = +a.dataset.w; im.height = +a.dataset.h;
      cap.textContent = im.alt;
      lb.dataset.idx = String(cur);
    };
    var open = function (i) { last = document.activeElement; show(i); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); };
    var close = function () { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; if (last) last.focus(); };
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.pv').addEventListener('click', function () { show(cur - 1); });
    lb.querySelector('.nx').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === holder) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
  var bar = document.querySelector('.callbar'), hero = document.querySelector('[data-hero]'), contact = document.getElementById('kontakt');
  if (bar && hero && contact) {
    var tick = function () {
      var past = hero.getBoundingClientRect().bottom < 0;
      var atContact = contact.getBoundingClientRect().top < window.innerHeight * 0.85;
      bar.classList.toggle('on', past && !atContact);
    };
    window.addEventListener('scroll', tick, { passive: true }); window.addEventListener('resize', tick); tick();
  }
})();
