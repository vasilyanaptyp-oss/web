/* Mobile sticky bar: visible when the hero buttons and the contact block are both out of view. */
(function () {
  var bar = document.querySelector('.sticky');
  var heroCta = document.querySelector('.hero .cta');
  var contact = document.getElementById('kontakt');
  if (!bar || !heroCta || !contact || !('IntersectionObserver' in window)) return;
  var heroSeen = true, contactSeen = false;
  function upd() { bar.classList.toggle('on', !heroSeen && !contactSeen); }
  new IntersectionObserver(function (e) { heroSeen = e[0].isIntersecting; upd(); }).observe(heroCta);
  new IntersectionObserver(function (e) { contactSeen = e[0].isIntersecting; upd(); }).observe(contact);
})();
