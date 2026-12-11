/* bigbrother.ee lisalehed: tööaja indikaator, dome-kaamera (nagu avalehel), video, mobiili nupp */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tööaja indikaator: roheline tööajal, punane muul ajal (Europe/Tallinn), nagu avalehel
  (function(){
    var T = {paevad:[1,2,3,4,5], algus:8, lopp:17};
    function uuenda(){
      var n = new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Tallinn'}));
      var tootab = T.paevad.indexOf(n.getDay()) !== -1 && n.getHours() >= T.algus && n.getHours() < T.lopp;
      document.documentElement.style.setProperty('--status', tootab ? '#2ECC5E' : '#FF3B30');
      var kast = document.querySelector('.silm'), tekst = document.querySelector('.silm-tekst');
      if(kast) kast.title = tootab ? 'Oleme tööl (E–R 8–17)' : 'Väljaspool tööaega, kirjuta meile';
      if(tekst) tekst.textContent = tootab ? 'Oleme tööl · E–R 8–17' : 'Vastame E–R 8–17';
    }
    uuenda(); setInterval(uuenda, 60000);
  })();

  // Dome-kaamera: lääts jälgib kursorit, kiir ja sihik käivad kaasas (ainult arvutis)
  (function(){
    if(reduce || !window.matchMedia('(hover: hover) and (min-width: 1001px)').matches) return;
    var laats = document.getElementById('laats'), kaamera = document.querySelector('.kaamera');
    var kiir = document.getElementById('kiir'), sihik = document.getElementById('sihik');
    if(!laats || !kaamera || !kiir || !sihik) return;
    var KX = 75, KY = 44, R = 26, KW = 1000;
    var hx = null, hy = null, nahtav = false, kaib = false, nurk = 125, siht = 125;
    function naita(v){ if(nahtav === v) return; nahtav = v; sihik.style.opacity = kiir.style.opacity = v ? 1 : 0; }
    document.addEventListener('mousemove', function(e){ hx = e.clientX; hy = e.clientY; start(); });
    document.addEventListener('mouseleave', function(){ hx = null; naita(false); start(); });
    window.addEventListener('scroll', function(){ if(hx !== null) start(); }, {passive:true});
    function raam(){
      var r = kaamera.getBoundingClientRect(), k = r.width / 150;
      var naha = r.bottom > 20;
      var cx = r.left + KX * k, cy = r.top + KY * k;
      if(hx !== null && naha){
        var a = Math.atan2(hy - cy, hx - cx) * 180 / Math.PI;
        if(a < -90) a += 360;
        siht = Math.max(15, Math.min(165, a));
      } else { siht = 125; }
      nurk += (siht - nurk) * 0.08;
      var rad = nurk * Math.PI / 180, lx = KX + Math.cos(rad) * R, ly = KY + Math.sin(rad) * R;
      laats.setAttribute('transform', 'translate(' + lx + ' ' + ly + ')');
      if(hx !== null && naha){
        naita(true);
        var wx = r.left + lx * k, wy = r.top + ly * k, dx = hx - wx, dy = hy - wy;
        kiir.style.transform = 'translate(' + wx + 'px,' + (wy - 75) + 'px) rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg) scaleX(' + (Math.hypot(dx, dy) / KW) + ')';
        sihik.style.transform = 'translate(' + hx + 'px,' + hy + 'px) translate(-50%,-50%)';
      } else { naita(false); }
      if((hx !== null && naha) || Math.abs(siht - nurk) > 0.05){ requestAnimationFrame(raam); } else { kaib = false; }
    }
    function start(){ if(!kaib){ kaib = true; requestAnimationFrame(raam); } }
    start();
  })();

  // Kaamerapilt: liikumise vähendamisel ainult pilt; ekraanilt väljas paus
  (function(){
    var v = document.querySelector('.feed video');
    if(!v) return;
    if(reduce){ v.removeAttribute('autoplay'); v.pause(); return; }
    function play(){ var p = v.play(); if(p && p.catch) p.catch(function(){}); }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(e){ e[0].isIntersecting ? play() : v.pause(); }).observe(v);
    } else { play(); }
  })();

  // Mobiili kleepuv nupp: nähtav, kui avaekraani nupp on läinud ja kontakt pole veel ekraanil
  (function(){
    var bar = document.querySelector('.mbar'), heroCta = document.querySelector('.hero .cta'), kontakt = document.getElementById('kontakt');
    if(!bar || !heroCta || !kontakt) return;
    function upd(){
      var h = heroCta.getBoundingClientRect(), k = kontakt.getBoundingClientRect(), vh = window.innerHeight;
      var on = h.bottom < 0 && k.top > vh - 40;
      bar.classList.toggle('on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      var a = bar.querySelector('a'); if(a) a.tabIndex = on ? 0 : -1;
    }
    window.addEventListener('scroll', upd, {passive:true}); window.addEventListener('resize', upd); upd();
  })();
})();
