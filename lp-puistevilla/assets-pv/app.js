/* Puistevilla lisalehed: volume calculator (logic as on puistevilla.ee calculator.js) + mobile sticky call bar. */
(function () {
  var f = document.getElementById('kalk');
  if (f) {
    var num = function (v) { return parseFloat(String(v).replace(',', '.')) || 0; };
    var dec = function (v) { return new Intl.NumberFormat('et-EE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v); };
    var area = document.getElementById('pind'), thick = document.getElementById('paksus'), box = document.getElementById('muu');
    var rP = document.getElementById('r-pind'), rM = document.getElementById('r-maht'), lay = f.querySelector('.layer i'), lab = document.getElementById('kiht');
    var send = document.getElementById('saada'), town = f.getAttribute('data-town'), subj = f.getAttribute('data-subj');
    var calc = function () {
      var a = Math.max(0, num(area.value)), t = Math.max(0, num(thick.value)), v = a * t / 100;
      rP.textContent = dec(a) + ' m²';
      rM.textContent = dec(v) + ' m³';
      lab.textContent = dec(t).replace(/,0$/, '') + ' cm';
      lay.style.setProperty('--h', Math.min(100, t / 60 * 100) + '%');
      var body = ['Soovin pakkumist puistevilla paigaldusele.', 'Objekti asukoht: ' + town,
        'Soojustatav pind: ' + dec(a) + ' m²', 'Soovitud kihi paksus: ' + dec(t) + ' cm',
        'Arvestuslik puistevilla maht: ' + dec(v) + ' m³'].join('\n');
      send.href = 'mailto:puistevilla@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    };
    Array.prototype.forEach.call(f.querySelectorAll('[name="paksus"]'), function (r) {
      r.addEventListener('change', function () {
        if (r.value !== 'muu') thick.value = r.value;
        box.classList.toggle('on', r.value === 'muu');
        if (r.value === 'muu') thick.focus();
        calc();
      });
    });
    area.addEventListener('input', calc);
    thick.addEventListener('input', calc);
    calc();
  }
  var bar = document.querySelector('.sticky'), heroCta = document.querySelector('.hero .cta'), contact = document.getElementById('kontakt');
  if (!bar || !heroCta || !contact || !('IntersectionObserver' in window)) return;
  var heroSeen = true, contactSeen = false;
  var upd = function () { bar.classList.toggle('on', !heroSeen && !contactSeen); };
  new IntersectionObserver(function (e) { heroSeen = e[0].isIntersecting; upd(); }).observe(heroCta);
  new IntersectionObserver(function (e) { contactSeen = e[0].isIntersecting; upd(); }).observe(contact);
})();
