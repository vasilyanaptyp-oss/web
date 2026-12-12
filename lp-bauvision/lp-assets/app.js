/* Bauvision lisalehed: mobiili kõneriba (nähtav pärast esimest ekraani, peidus kontaktide juures) */
(function(){
  var d=document,bar=d.querySelector('.callbar'),first=d.querySelector('.hero .cta'),cont=d.getElementById('kontakt');
  if(!bar||!first||!cont||!('IntersectionObserver' in window))return;
  var past=false,atC=false;
  function upd(){var on=past&&!atC;bar.classList.toggle('on',on);bar.setAttribute('aria-hidden',on?'false':'true');var a=bar.querySelector('a');if(a)a.tabIndex=on?0:-1;}
  new IntersectionObserver(function(e){past=!e[0].isIntersecting&&e[0].boundingClientRect.top<0;upd();}).observe(first);
  new IntersectionObserver(function(e){atC=e[0].isIntersecting;upd();}).observe(cont);
})();
