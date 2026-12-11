/* Taketina lisalehed: etappide nooled ja piltide suurendus. Ilma raamistiketa. */
(function () {
  var t = document.querySelector('.track'), pv = document.querySelector('.steps-nav .pv'), nx = document.querySelector('.steps-nav .nx');
  if (t && pv && nx) {
    var step = function () { var li = t.querySelector('li'); return li ? li.getBoundingClientRect().width + 20 : 300; };
    var upd = function () { pv.disabled = t.scrollLeft < 4; nx.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4; };
    pv.addEventListener('click', function () { t.scrollBy({ left: -step(), behavior: 'smooth' }); });
    nx.addEventListener('click', function () { t.scrollBy({ left: step(), behavior: 'smooth' }); });
    t.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }
  var d = document.querySelector('dialog.lb'), items = [].slice.call(document.querySelectorAll('.gal button'));
  if (d && items.length && d.showModal) {
    var img = document.createElement('img'), cap = d.querySelector('.cap'), i = 0;
    var show = function (k) { if (!img.parentNode) d.insertBefore(img, d.firstChild); i = (k + items.length) % items.length; var b = items[i]; img.src = b.getAttribute('data-full'); img.alt = b.querySelector('img').alt; cap.textContent = b.querySelector('img').alt; };
    items.forEach(function (b, k) { b.addEventListener('click', function () { show(k); d.showModal(); }); });
    d.querySelector('.x').addEventListener('click', function () { d.close(); });
    d.querySelector('.pv').addEventListener('click', function () { show(i - 1); });
    d.querySelector('.nx').addEventListener('click', function () { show(i + 1); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }
})();
