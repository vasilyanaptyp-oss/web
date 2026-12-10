/* Mobilā zvana josla: redzama, kad nav redzamas augšējās pogas un kontaktu bloks. */
(function () {
  var bar = document.querySelector(".mbar");
  var watch = document.querySelectorAll("[data-cta]");
  if (!bar || !watch.length || !("IntersectionObserver" in window)) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    bar.classList.toggle("on", seen.size === 0);
  });
  watch.forEach(function (el) { io.observe(el); });
})();
