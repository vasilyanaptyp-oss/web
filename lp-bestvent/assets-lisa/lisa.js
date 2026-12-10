/* Mobiili kleepuv riba: nähtav, kui heroe nupud ja hinnapäringu plokk pole ekraanil. */
(function(){
  var bar=document.querySelector('.bar'),cta=document.querySelector('.hero .cta'),q=document.getElementById('kontakt');
  if(!bar||!cta||!('IntersectionObserver' in window))return;
  var s={cta:true,q:false};
  function upd(){bar.classList.toggle('on',!s.cta&&!s.q)}
  new IntersectionObserver(function(e){s.cta=e[0].isIntersecting;upd()}).observe(cta);
  if(q)new IntersectionObserver(function(e){s.q=e[0].isIntersecting;upd()}).observe(q);
})();
