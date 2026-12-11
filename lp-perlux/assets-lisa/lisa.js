(function(){var b=document.getElementById('bar');if(!b||!('IntersectionObserver' in window))return;
var cta=document.getElementById('hero-cta'),k=document.getElementById('kontakt'),a=true,c=false;
function s(){var on=!a&&!c;b.classList.toggle('on',on);b.setAttribute('aria-hidden',on?'false':'true');
b.querySelectorAll('a').forEach(function(x){x.tabIndex=on?0:-1})}
new IntersectionObserver(function(e){a=e[0].isIntersecting||e[0].boundingClientRect.top>0;s()}).observe(cta);
new IntersectionObserver(function(e){c=e[0].isIntersecting;s()},{rootMargin:'0px 0px -10% 0px'}).observe(k);})();
