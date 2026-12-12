/* lightbox galeriile + telefoni helistamisriba */
(function(){
  var items=[].slice.call(document.querySelectorAll('[data-big]'));
  var lb=document.querySelector('.lb');
  if(lb&&items.length){
    var fig=lb.querySelector('figure'),cap=lb.querySelector('figcaption'),cur=0,img=null,last=null;
    function show(i){
      cur=(i+items.length)%items.length;var b=items[cur];
      if(!img){img=document.createElement('img');img.id='lb-img';fig.insertBefore(img,cap);}
      img.src=b.getAttribute('data-big');img.alt=b.getAttribute('data-alt')||'';
      img.setAttribute('data-i',String(cur));cap.textContent=b.getAttribute('data-alt')||'';
    }
    function open(i){last=document.activeElement;show(i);lb.classList.add('on');lb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';lb.querySelector('.x').focus();}
    function close(){lb.classList.remove('on');lb.setAttribute('aria-hidden','true');document.body.style.overflow='';if(last)last.focus();}
    items.forEach(function(b,i){b.addEventListener('click',function(){open(i);});});
    lb.querySelector('.x').addEventListener('click',close);
    lb.querySelector('.pv').addEventListener('click',function(){show(cur-1);});
    lb.querySelector('.nx').addEventListener('click',function(){show(cur+1);});
    lb.addEventListener('click',function(e){if(e.target===lb)close();});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('on'))return;
      if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);
    });
  }
  var bar=document.querySelector('.bar'),hero=document.querySelector('.hero'),ct=document.getElementById('kontakt');
  if(bar&&hero&&ct&&'IntersectionObserver' in window){
    var hv=true,cv=false;
    function upd(){bar.classList.toggle('on',!hv&&!cv);}
    new IntersectionObserver(function(es){hv=es[0].isIntersecting;upd();}).observe(hero);
    new IntersectionObserver(function(es){cv=es[0].isIntersecting;upd();}).observe(ct);
  }
})();
