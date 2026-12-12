(function(){
 var d=document,fx=[].slice.call(d.querySelectorAll('.fx'));
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:0.06});
  fx.forEach(function(el){io.observe(el)});
 }else{fx.forEach(function(el){el.classList.add('in')})}
 var p=d.querySelector('.pill'),h=d.querySelector('.hero'),c=d.getElementById('kontakt');
 if(!p||!h||!c)return;
 var t=0;
 function u(){t=0;var vh=window.innerHeight;p.classList.toggle('on',h.getBoundingClientRect().bottom<0&&c.getBoundingClientRect().top>vh*0.85)}
 window.addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(u)},{passive:true});
 window.addEventListener('resize',u);u();
})();
