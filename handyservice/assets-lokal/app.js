(function(){
  var bar=document.querySelector('.callbar');
  var targets=[document.getElementById('hero-cta'),document.getElementById('kontakt')].filter(Boolean);
  if(!bar||!targets.length||!('IntersectionObserver' in window))return;
  document.body.classList.add('has-bar');
  var seen=new Map();
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){seen.set(en.target,en.isIntersecting);});
    var anyVisible=false;seen.forEach(function(v){if(v)anyVisible=true;});
    bar.classList.toggle('show',!anyVisible);
    bar.setAttribute('aria-hidden',anyVisible?'true':'false');
    bar.querySelectorAll('a').forEach(function(a){a.tabIndex=anyVisible?-1:0;});
  });
  targets.forEach(function(t){io.observe(t);});
})();
