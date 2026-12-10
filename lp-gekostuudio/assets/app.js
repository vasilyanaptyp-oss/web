(function(){var bar=document.getElementById('bar');if(!bar||!('IntersectionObserver' in window))return;
var cta=document.querySelector('.hero .cta'),ct=document.getElementById('kontakt'),a=true,b=false;
function upd(){var s=!a&&!b;bar.classList.toggle('show',s);bar.setAttribute('aria-hidden',s?'false':'true');
bar.querySelectorAll('a').forEach(function(x){x.tabIndex=s?0:-1});}
new IntersectionObserver(function(es){es.forEach(function(en){if(en.target===cta)a=en.isIntersecting||en.boundingClientRect.top>0;else b=en.isIntersecting;});upd();}).observe(cta);
new IntersectionObserver(function(es){es.forEach(function(en){b=en.isIntersecting||en.boundingClientRect.top<0;});upd();}).observe(ct);})();
