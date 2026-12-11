/* Ehitusplekksepp lisalehed: teenuste foto, kõneriba, fotogalerii */
(function(){
  var d=document;
  /* teenused: vajutus või hiir vahetab foto (laial ekraanil) */
  var items=[].slice.call(d.querySelectorAll('.svc li'));
  function pick(li){items.forEach(function(x){var on=x===li;x.classList.toggle('on',on);var b=x.querySelector('.svc-b');if(b)b.setAttribute('aria-pressed',on?'true':'false');});}
  items.forEach(function(li){
    var b=li.querySelector('.svc-b');
    if(b){b.addEventListener('click',function(){pick(li);});b.addEventListener('focus',function(){pick(li);});}
    li.addEventListener('mouseenter',function(){if(window.matchMedia('(min-width:1000px)').matches)pick(li);});
  });
  /* mobiili kõneriba: nähtav pärast esimest ekraani, peidus kontaktide juures */
  var bar=d.querySelector('.callbar'),first=d.querySelector('.hero,.intro2'),cont=d.getElementById('kontakt');
  if(bar&&first&&cont&&'IntersectionObserver' in window){
    var past=false,atC=false;
    function upd(){bar.classList.toggle('on',past&&!atC);}
    new IntersectionObserver(function(e){past=!e[0].isIntersecting;upd();},{rootMargin:'-120px 0px 0px 0px'}).observe(first);
    new IntersectionObserver(function(e){atC=e[0].isIntersecting;upd();}).observe(cont);
  }
  /* galerii: avab just vajutatud foto */
  var links=[].slice.call(d.querySelectorAll('a[data-lb]')),dlg=d.getElementById('lb');
  if(!links.length||!dlg||typeof dlg.showModal!=='function')return;
  var im=null,cap=d.getElementById('lb-c'),cur=0;
  function show(i){
    cur=(i+links.length)%links.length;var a=links[cur],t=a.querySelector('img');
    if(!im){im=d.createElement('img');im.id='lb-img';dlg.querySelector('.lb-in').insertBefore(im,cap);}
    im.src=a.getAttribute('href');im.alt=t?t.alt:'';
    cap.textContent=(t?t.alt+' · ':'')+(cur+1)+'/'+links.length;
  }
  links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();show(i);dlg.showModal();});});
  dlg.querySelector('.x').addEventListener('click',function(){dlg.close();});
  dlg.querySelector('.pv').addEventListener('click',function(){show(cur-1);});
  dlg.querySelector('.nx').addEventListener('click',function(){show(cur+1);});
  dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.classList.contains('lb-in'))dlg.close();});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);});
  dlg.addEventListener('close',function(){if(links[cur])links[cur].focus();});
})();
