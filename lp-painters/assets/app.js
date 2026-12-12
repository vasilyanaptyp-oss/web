// Telefonis: kinnine nupp "Küsi hinnapakkumist" pärast esimest ekraani, peidus kontakti juures.
(function(){var b=document.getElementById('bar');if(!b||!('IntersectionObserver' in window))return;
var hero=document.querySelector('.hero'),k=document.getElementById('kontakt'),f=document.querySelector('.foot'),past=false,nearK=false;
function s(){b.classList.toggle('on',past&&!nearK)}
new IntersectionObserver(function(e){past=!e[0].isIntersecting;s()},{threshold:0}).observe(hero);
var vis=new Set();var o=new IntersectionObserver(function(es){es.forEach(function(x){x.isIntersecting?vis.add(x.target):vis.delete(x.target)});nearK=vis.size>0;s()},{threshold:0});
if(k)o.observe(k);if(f)o.observe(f);})();
