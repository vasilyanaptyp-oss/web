(function(){
  var bar=document.getElementById('sticky');
  var hero=document.getElementById('hero-cta');
  var contact=document.getElementById('kontakti');
  if(!bar||!hero||!contact||!('IntersectionObserver' in window))return;
  var heroVis=true,contactVis=false;
  function upd(){bar.classList.toggle('on',!heroVis&&!contactVis);}
  new IntersectionObserver(function(e){heroVis=e[e.length-1].isIntersecting;upd();}).observe(hero);
  new IntersectionObserver(function(e){contactVis=e[e.length-1].isIntersecting;upd();}).observe(contact);
})();
