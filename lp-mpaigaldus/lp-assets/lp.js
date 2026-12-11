/* Pildivaade galeriile. Ilma JS-ita avab link lihtsalt suure pildi. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lb]'));
  var dlg = document.getElementById('lb');
  if (!links.length || !dlg || typeof dlg.showModal !== 'function') return;
  var fig = dlg.querySelector('.lb-fig'), cap = dlg.querySelector('[data-cap]'), cur = 0, img = null;
  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], t = a.querySelector('img');
    if (!img) { img = document.createElement('img'); fig.appendChild(img); }
    img.src = a.getAttribute('href');
    img.alt = t ? t.alt : '';
    cap.textContent = (cur + 1) + ' / ' + links.length;
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(i); dlg.showModal(); });
  });
  dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('[data-prev]').addEventListener('click', function () { show(cur - 1); });
  dlg.querySelector('[data-next]').addEventListener('click', function () { show(cur + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-fig')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  dlg.addEventListener('close', function () { if (img) { img.remove(); img = null; } if (links[cur]) links[cur].focus(); });
})();
/* Galerii riba telefonis: kui riba jõuab ekraani lähedale, laadime kõik selle pildid, et libistades ei oleks tühje kaarte. */
(function () {
  var g = document.querySelector('.gal');
  if (!g || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    Array.prototype.forEach.call(g.querySelectorAll('img[loading="lazy"]'), function (im) { im.loading = 'eager'; });
    io.disconnect();
  }, { rootMargin: '600px 0px' });
  io.observe(g);
})();
