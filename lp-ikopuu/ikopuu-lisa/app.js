/* Ikopuu lisalehed: kalkulaator (ikopuu.ee hinnakiri), enne/pärast liugur, mobiili kõneriba */
(function(){
  var d=document;
  /* kalkulaator: maht = pindala x kihi paksus, summa = maht x hind (hinnad sisaldavad käibemaksu) */
  var P={sein:{tselluvill:90},pooning:{tselluvill:45,kivivill:40},kaldlagi:{tselluvill:70,kivivill:63}};
  [].slice.call(d.querySelectorAll('form.calc')).forEach(function(f){
    var koht=f.elements.koht,ala=f.elements.ala,paks=f.elements.paksus,sum=f.querySelector('.sum'),vol=f.querySelector('.vol');
    var villad=[].slice.call(f.querySelectorAll('input[name=vill]'));
    function num(x){return Number(String(x).replace(',','.'))||0;}
    function upd(){
      var p=P[koht.value]||P.sein;
      villad.forEach(function(r){r.disabled=!(r.value in p);});
      var v=villad.filter(function(r){return r.checked&&!r.disabled;})[0];
      if(!v){v=villad.filter(function(r){return !r.disabled;})[0];v.checked=true;}
      var m3=Math.max(0,num(ala.value))*Math.max(0,num(paks.value))/100;
      var s=m3*p[v.value];
      sum.textContent=Math.round(s).toLocaleString('et-EE')+' €';
      vol.textContent=m3.toLocaleString('et-EE',{maximumFractionDigits:1})+' m³ × '+p[v.value]+' €/m³ ('+v.value+')';
    }
    f.addEventListener('input',upd);f.addEventListener('change',upd);
    f.addEventListener('submit',function(e){e.preventDefault();upd();});
    upd();
  });
  /* enne/pärast: lohista, puuduta või nooleklahvid */
  [].slice.call(d.querySelectorAll('.ba')).forEach(function(ba){
    var h=ba.querySelector('.ba-handle'),drag=false,pos=50;
    function set(p){pos=Math.max(0,Math.min(100,p));ba.style.setProperty('--pos',pos+'%');h.setAttribute('aria-valuenow',Math.round(pos));h.setAttribute('aria-valuetext','Enne '+Math.round(pos)+' %');}
    function at(e){var r=ba.getBoundingClientRect();set((e.clientX-r.left)/r.width*100);}
    ba.addEventListener('pointerdown',function(e){drag=true;try{ba.setPointerCapture(e.pointerId);}catch(_){}at(e);});
    ba.addEventListener('pointermove',function(e){if(drag)at(e);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ba.addEventListener(t,function(){drag=false;});});
    h.addEventListener('keydown',function(e){
      var k=e.key,s=e.shiftKey?20:5;
      if(k==='ArrowLeft'||k==='ArrowDown'){set(pos-s);e.preventDefault();}
      else if(k==='ArrowRight'||k==='ArrowUp'){set(pos+s);e.preventDefault();}
      else if(k==='Home'){set(0);e.preventDefault();}
      else if(k==='End'){set(100);e.preventDefault();}
    });
    set(50);
  });
  /* mobiili kõneriba: nähtav pärast esimest ekraani, peidus kontaktide juures */
  var bar=d.querySelector('.callbar'),first=d.querySelector('.hero,.intro'),cont=d.getElementById('kontakt');
  if(bar&&first&&cont&&'IntersectionObserver' in window){
    var past=false,atC=false;
    function upd(){bar.classList.toggle('on',past&&!atC);}
    new IntersectionObserver(function(e){past=!e[0].isIntersecting;upd();},{rootMargin:'-120px 0px 0px 0px'}).observe(first);
    new IntersectionObserver(function(e){atC=e[0].isIntersecting;upd();}).observe(cont);
  }
})();
