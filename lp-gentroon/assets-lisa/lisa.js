(function(){
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var ws=document.querySelectorAll('.words li');
if(ws.length){if(rm||!('IntersectionObserver' in window)){ws.forEach(function(w){w.classList.add('on')})}else{
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -38% 0px'});
 ws.forEach(function(w){io.observe(w)})}}
var ee=document.getElementById('eesti-kaart');
if(ee){if(rm||!('IntersectionObserver' in window)){ee.classList.add('lit')}else{
 var io2=new IntersectionObserver(function(es){if(es[0].isIntersecting){ee.classList.add('lit');io2.disconnect()}},{threshold:.3});io2.observe(ee)}}
var bar=document.getElementById('mbar'),hb=document.getElementById('hero-btns'),k=document.getElementById('kontakt');
if(bar&&hb&&'IntersectionObserver' in window){var hv=true,kv=false;
 function up(){var s=!hv&&!kv;bar.classList.toggle('show',s);bar.setAttribute('aria-hidden',s?'false':'true');bar.querySelectorAll('a').forEach(function(a){a.tabIndex=s?0:-1})}
 new IntersectionObserver(function(es){hv=es[0].isIntersecting;up()}).observe(hb);
 if(k)new IntersectionObserver(function(es){kv=es[0].isIntersecting;up()}).observe(k);}
})();
