(function(){var b=document.getElementById('bar'),h=document.querySelector('.hero .cta'),c=document.getElementById('kontakti');
if(!b||!h||!c||!('IntersectionObserver' in window))return;var hv=true,cv=false;
function u(){b.classList.toggle('on',!hv&&!cv)}
new IntersectionObserver(function(e){hv=e[0].isIntersecting;u()}).observe(h);
new IntersectionObserver(function(e){cv=e[0].isIntersecting;u()}).observe(c);})();
