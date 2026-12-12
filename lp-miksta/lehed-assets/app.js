// Lightbox for the "Tehtud tööd" gallery: opens the photo that was pressed, arrows, Esc, swipe.
(function () {
  var items = [].slice.call(document.querySelectorAll('.gal button[data-full]'));
  var lb = document.getElementById('lb');
  if (!items.length || !lb) return;
  var img = document.createElement('img'); // added on first open, so the page never holds an empty <img>
  var count = lb.querySelector('.count'), i = 0, last = null;
  function show(n) {
    i = (n + items.length) % items.length;
    if (!img.parentNode) lb.insertBefore(img, lb.querySelector('.next'));
    img.src = items[i].getAttribute('data-full');
    img.alt = items[i].querySelector('img').alt;
    count.textContent = (i + 1) + ' / ' + items.length;
  }
  function open(n) {
    last = document.activeElement; show(n);
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus();
  }
  function close() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; if (last) last.focus();
  }
  items.forEach(function (b, n) { b.addEventListener('click', function () { open(n); }); });
  lb.querySelector('.x').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', function () { show(i - 1); });
  lb.querySelector('.next').addEventListener('click', function () { show(i + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  });
})();
