(function(){
  // kõneriba telefonis: peidus esimesel ekraanil ja kontaktiploki juures
  var bar=document.querySelector('.callbar'),top=document.querySelector('[data-top]'),con=document.getElementById('kontakt');
  if(bar&&top&&con&&'IntersectionObserver' in window){
    var vt=true,vc=false,upd=function(){bar.classList.toggle('on',!vt&&!vc)};
    new IntersectionObserver(function(e){vt=e[0].isIntersecting;upd()}).observe(top);
    new IntersectionObserver(function(e){vc=e[0].isIntersecting;upd()}).observe(con);
  }
  // galerii: avaneb just see foto, mida vajutati
  var items=[].slice.call(document.querySelectorAll('[data-full]'));
  if(!items.length)return;
  var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Foto');
  lb.innerHTML='<figure><figcaption></figcaption></figure><button class="x" type="button" aria-label="Sulge">✕</button><button class="pv" type="button" aria-label="Eelmine">←</button><button class="nx" type="button" aria-label="Järgmine">→</button>';
  document.body.appendChild(lb);
  var fig=lb.querySelector('figure'),cap=lb.querySelector('figcaption'),i=0,last=null,img=null;
  function show(k){i=(k+items.length)%items.length;var b=items[i];
    if(!img){img=document.createElement('img');fig.insertBefore(img,cap)}
    img.src=b.getAttribute('data-full');img.alt=b.querySelector('img').alt;cap.textContent=b.getAttribute('data-cap')||'';}
  function open(k){last=document.activeElement;show(k);lb.classList.add('on');document.body.style.overflow='hidden';lb.querySelector('.x').focus()}
  function close(){lb.classList.remove('on');document.body.style.overflow='';if(last)last.focus()}
  items.forEach(function(b,k){b.addEventListener('click',function(){open(k)})});
  lb.querySelector('.x').onclick=close;
  lb.querySelector('.pv').onclick=function(){show(i-1)};
  lb.querySelector('.nx').onclick=function(){show(i+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1)});
})();
