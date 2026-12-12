/* AmperUp lisalehed: pildi suurendus (sama pilt, mida vajutati) */
(function () {
  var lb = document.getElementById('lb');
  if (!lb) return;
  var box = document.getElementById('lb-box'), cap = document.getElementById('lb-cap'), img = null;
  document.querySelectorAll('.zoom').forEach(function (b) {
    b.addEventListener('click', function () {
      img = document.createElement('img');
      img.id = 'lb-img';
      img.src = b.getAttribute('data-full');
      img.alt = b.querySelector('img').alt;
      box.replaceChildren(img);
      cap.textContent = b.getAttribute('data-cap');
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    });
  });
  function close() { if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.addEventListener('click', function (ev) { if (ev.target === lb) close(); });
  lb.addEventListener('close', function () { box.replaceChildren(); img = null; });
  /* menüü sulgub pärast lingile vajutamist */
  var menu = document.querySelector('details.menu');
  if (menu) menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
})();
