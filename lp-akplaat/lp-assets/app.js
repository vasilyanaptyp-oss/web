/* AK Plaat lisalehed: mobiili kleepuv riba + stiilinäidete lightbox */
(function () {
  var bar = document.getElementById('mbar');
  var cta = document.getElementById('hero-cta');
  var kontakt = document.getElementById('kontakt');
  if (bar && cta && kontakt && 'IntersectionObserver' in window) {
    var ctaVis = true, kVis = false;
    var upd = function () {
      var on = !ctaVis && !kVis;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      var links = bar.querySelectorAll('a');
      for (var i = 0; i < links.length; i++) links[i].tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (e) { ctaVis = e[0].isIntersecting; upd(); }).observe(cta);
    new IntersectionObserver(function (e) { kVis = e[0].isIntersecting; upd(); }).observe(kontakt);
  }

  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lb-img');
  var links = Array.prototype.slice.call(document.querySelectorAll('.gal__a'));
  if (!lb || !lbImg || !links.length || typeof lb.showModal !== 'function') return;
  var cur = 0;
  var show = function (i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], t = a.querySelector('img');
    lbImg.src = a.getAttribute('href');
    lbImg.width = +a.getAttribute('data-w');
    lbImg.height = +a.getAttribute('data-h');
    lbImg.alt = t ? t.alt : '';
  };
  links.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      show(i);
      if (!lb.open) lb.showModal();
    });
  });
  lb.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-lb]');
    if (b) {
      var k = b.getAttribute('data-lb');
      if (k === 'close') lb.close();
      else show(cur + (k === 'next' ? 1 : -1));
    } else if (ev.target === lb) lb.close();
  });
  lb.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowRight') show(cur + 1);
    else if (ev.key === 'ArrowLeft') show(cur - 1);
  });
  lb.addEventListener('close', function () { lbImg.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; links[cur].focus(); });
})();
