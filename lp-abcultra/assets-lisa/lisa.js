(function(){var b=document.getElementById('bar');if(!b||!('IntersectionObserver'in window))return;
var h=document.getElementById('hero-cta'),k=document.getElementById('kontakt'),hv=true,kv=false;
function u(){var on=!hv&&!kv;b.classList.toggle('on',on);b.setAttribute('aria-hidden',on?'false':'true');
b.querySelectorAll('a').forEach(function(a){a.tabIndex=on?0:-1});}
new IntersectionObserver(function(e){hv=e[0].isIntersecting;u()}).observe(h);
new IntersectionObserver(function(e){kv=e[0].isIntersecting;u()}).observe(k);})();
