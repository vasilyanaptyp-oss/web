/* Mobiili helistamisriba: nähtav ainult siis, kui ükski [data-hidebar] plokk pole ekraanil. */
(function () {
  var bar = document.querySelector('.callbar');
  if (!bar || !('IntersectionObserver' in window)) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    bar.classList.toggle('on', seen.size === 0);
  });
  document.querySelectorAll('[data-hidebar]').forEach(function (t) { io.observe(t); });
})();
