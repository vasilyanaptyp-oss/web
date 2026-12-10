// Phone call bar: visible only while the hero buttons and the contact block are both off screen.
(function () {
  var bar = document.querySelector('.callbar');
  var watch = [document.querySelector('.hero-cta'), document.getElementById('kontakt')].filter(Boolean);
  if (!bar || !watch.length || !('IntersectionObserver' in window)) return;
  var seen = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
    var any = false;
    seen.forEach(function (v) { if (v) any = true; });
    bar.classList.toggle('on', !any);
  });
  watch.forEach(function (el) { seen.set(el, true); io.observe(el); });
})();
