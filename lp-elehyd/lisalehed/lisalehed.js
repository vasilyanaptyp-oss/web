/* mobile call bar: visible only when the hero buttons and the contact block are off screen */
(function(){var b=document.querySelector('.callbar');if(!b||!('IntersectionObserver' in window))return;
var seen=new Set(),t=document.querySelectorAll('[data-watch]');
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});
var on=seen.size===0&&window.scrollY>200;b.classList.toggle('on',on);b.setAttribute('aria-hidden',on?'false':'true')});
t.forEach(function(x){io.observe(x)});
window.addEventListener('scroll',function(){var on=seen.size===0&&window.scrollY>200;if(on!==b.classList.contains('on')){b.classList.toggle('on',on);b.setAttribute('aria-hidden',on?'false':'true')}},{passive:true});})();
