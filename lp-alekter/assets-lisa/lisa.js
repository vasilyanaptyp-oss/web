(function(){var bar=document.querySelector('.mbar'),cta=document.getElementById('hero-cta'),k=document.getElementById('kontakt');
if(!bar||!cta||!('IntersectionObserver' in window))return;var a=true,b=false;
function u(){var on=!a&&!b;bar.classList.toggle('on',on);bar.setAttribute('aria-hidden',on?'false':'true');
bar.querySelectorAll('a').forEach(function(x){x.tabIndex=on?0:-1;});}
new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===cta)a=e.isIntersecting;else b=e.isIntersecting;});u();}).observe(cta);
if(k)new IntersectionObserver(function(es){es.forEach(function(e){b=e.isIntersecting;});u();}).observe(k);})();
