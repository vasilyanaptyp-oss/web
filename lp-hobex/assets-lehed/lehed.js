// Hobex lisalehed: photo viewer (same behaviour as hobex.ee gallery.js) + mobile call bar.
(function () {
  var viewer = document.querySelector('.photo-viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    var img = viewer.querySelector('.photo-viewer-image');
    var links = [], current = 0, opener = null;
    var show = function (i) {
      current = (i + links.length) % links.length;
      var link = links[current];
      img.src = link.getAttribute('href');
      img.alt = link.querySelector('img').alt;
    };
    document.querySelectorAll('.gallery-tile').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        opener = link;
        links = Array.prototype.slice.call(link.closest('.photo-gallery').querySelectorAll('.gallery-tile'));
        show(links.indexOf(link));
        viewer.showModal();
        document.body.classList.add('photo-open');
      });
    });
    viewer.querySelector('.photo-viewer-close').addEventListener('click', function () { viewer.close(); });
    viewer.querySelector('.photo-viewer-previous').addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
    viewer.querySelector('.photo-viewer-next').addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });
    viewer.addEventListener('close', function () {
      document.body.classList.remove('photo-open');
      img.removeAttribute('src');
      links = [];
      if (opener) opener.focus({ preventScroll: true });
    });
  }

  // Call bar: visible on phones only while neither the hero buttons nor the contact block are on screen.
  var bar = document.querySelector('.callbar');
  if (bar && 'IntersectionObserver' in window) {
    var seen = new Map();
    var targets = document.querySelectorAll('.hero .actions, #kontakt');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen.set(en.target, en.isIntersecting); });
      var anyVisible = false;
      seen.forEach(function (v) { if (v) anyVisible = true; });
      bar.classList.toggle('show', !anyVisible);
      bar.setAttribute('aria-hidden', anyVisible ? 'true' : 'false');
    });
    targets.forEach(function (t) { seen.set(t, true); io.observe(t); });
  }
})();
