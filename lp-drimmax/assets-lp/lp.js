/* Lightbox for "Tehtud tööd": opens exactly the clicked photo, arrows / Esc / swipe. */
(function () {
  var lb = document.getElementById('lb');
  if (!lb || typeof lb.showModal !== 'function') return;
  var items = Array.prototype.slice.call(document.querySelectorAll('.g[data-full]'));
  var img = document.getElementById('lb-img'), cap = document.getElementById('lb-cap');
  var i = 0, x0 = null;
  function show(n) {
    i = (n + items.length) % items.length;
    var a = items[i].querySelector('img');
    img.src = items[i].getAttribute('data-full');
    img.alt = a ? a.alt : '';
    cap.textContent = (a ? a.alt : '') + '  ' + (i + 1) + ' / ' + items.length;
  }
  items.forEach(function (b, n) {
    b.addEventListener('click', function () { show(n); lb.showModal(); });
  });
  lb.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lb]');
    if (t) {
      var k = t.getAttribute('data-lb');
      if (k === 'close') lb.close(); else show(i + (k === 'next' ? 1 : -1));
      return;
    }
    if (e.target === lb) lb.close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  });
  
})();
