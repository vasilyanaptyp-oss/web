(function(){
  'use strict';
  // menu (phone)
  var bur=document.querySelector('.burger'), menu=document.getElementById('menu');
  if(bur&&menu){
    bur.addEventListener('click',function(){
      var o=bur.getAttribute('aria-expanded')==='true';
      bur.setAttribute('aria-expanded',o?'false':'true');
      menu.classList.toggle('open',!o);
    });
    menu.addEventListener('click',function(e){
      if(e.target.closest('a')){bur.setAttribute('aria-expanded','false');menu.classList.remove('open');}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&menu.classList.contains('open')){bur.setAttribute('aria-expanded','false');menu.classList.remove('open');bur.focus();}
    });
  }

  // lightbox
  var data=document.getElementById('galleries'), G={};
  try{G=data?JSON.parse(data.textContent):{};}catch(e){G={};}
  var lb=document.querySelector('.lb');
  if(lb){
    var fig=lb.querySelector('figure'), img=document.createElement('img'), cap=lb.querySelector('.lb-t'), cnt=lb.querySelector('.lb-n');
    img.decoding='async';
    var cur=null, i=0, last=null;
    var show=function(){
      var g=G[cur]; if(!g) return;
      var it=g.items[i];
      if(!img.parentNode)fig.insertBefore(img,fig.firstChild); img.src=it.src; img.alt=it.alt; img.setAttribute('data-key',cur+':'+i);
      cap.textContent=g.title; cnt.textContent=(i+1)+' / '+g.items.length;
      var multi=g.items.length>1;
      lb.querySelector('.pv').hidden=!multi; lb.querySelector('.nx').hidden=!multi;
    };
    var open=function(k,start){cur=k;i=start||0;last=document.activeElement;show();lb.classList.add('on');document.body.style.overflow='hidden';lb.querySelector('.x').focus();};
    var close=function(){lb.classList.remove('on');document.body.style.overflow='';img.removeAttribute('src');img.remove();if(last)last.focus();};
    var step=function(d){var n=G[cur].items.length;i=(i+d+n)%n;show();};
    document.querySelectorAll('[data-gallery]').forEach(function(b){
      b.addEventListener('click',function(){open(b.getAttribute('data-gallery'),+(b.getAttribute('data-start')||0));});
    });
    lb.querySelector('.x').addEventListener('click',close);
    lb.querySelector('.pv').addEventListener('click',function(){step(-1);});
    lb.querySelector('.nx').addEventListener('click',function(){step(1);});
    lb.addEventListener('click',function(e){if(e.target===lb)close();});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('on'))return;
      if(e.key==='Escape')close();
      else if(e.key==='ArrowRight')step(1);
      else if(e.key==='ArrowLeft')step(-1);
    });
    var x0=null;
    lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
    lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)step(dx<0?1:-1);x0=null;});
  }

  // sticky call bar on phones: visible when neither hero buttons nor contact block are on screen
  var bar=document.querySelector('.bar'), heroActs=document.querySelector('.hero .acts'), contact=document.getElementById('kontakt');
  if(bar&&heroActs&&contact&&'IntersectionObserver' in window){
    var vis={h:true,c:false};
    var upd=function(){bar.classList.toggle('on',!vis.h&&!vis.c);};
    new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===heroActs)vis.h=e.isIntersecting;else vis.c=e.isIntersecting;});upd();}).observe(heroActs);
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){vis.c=e.isIntersecting;});upd();});
    io2.observe(contact);
  }
})();
