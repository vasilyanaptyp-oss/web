(function(){
  // lightbox: opens exactly the pressed photo; arrows go through the photos of this page
  var lb=document.querySelector('.lb'); if(!lb) return;
  var ph=[].slice.call(document.querySelectorAll('.ph')), fig=lb.querySelector('figure'), cap=lb.querySelector('figcaption'), img=document.createElement('img'), cur=0, last=null;
  img.decoding='async';
  function show(i){cur=(i+ph.length)%ph.length; var b=ph[cur]; if(!img.parentNode) fig.insertBefore(img,cap); img.src=b.getAttribute('data-full'); img.alt=b.querySelector('img').alt; cap.textContent=b.getAttribute('data-cap');}
  ph.forEach(function(b,i){b.addEventListener('click',function(){last=b; show(i); if(lb.showModal) lb.showModal(); else lb.setAttribute('open','');});});
  function close(){ if(lb.close) lb.close(); else lb.removeAttribute('open'); }
  lb.addEventListener('close',function(){ if(last) last.focus(); });
  lb.querySelector('.lb-x').addEventListener('click',close);
  lb.querySelector('.lb-p').addEventListener('click',function(){show(cur-1);});
  lb.querySelector('.lb-n').addEventListener('click',function(){show(cur+1);});
  lb.addEventListener('click',function(e){ if(e.target===lb) close(); });
  document.addEventListener('keydown',function(e){ if(!lb.open) return; if(e.key==='ArrowLeft') show(cur-1); if(e.key==='ArrowRight') show(cur+1); });
  // sticky call bar on phones: after the hero, hidden at the contacts block
  var st=document.querySelector('.sticky'), hero=document.querySelector('.hero'), kon=document.getElementById('kontakti');
  if(st&&hero&&kon&&'IntersectionObserver' in window){
    var hv=true, kv=false; function upd(){ st.classList.toggle('on', !hv && !kv); }
    new IntersectionObserver(function(es){ hv=es[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function(es){ kv=es[0].isIntersecting; upd(); }).observe(kon);
  }
})();
