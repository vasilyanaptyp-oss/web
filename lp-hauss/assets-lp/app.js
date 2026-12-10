(function(){
  // Pildivaade: avab just selle pildi, millele vajutati.
  var lb=document.querySelector('.lb');
  if(!lb||!lb.showModal)return;
  var im=lb.querySelector('img'),cap=lb.querySelector('p');
  document.querySelectorAll('.zoom').forEach(function(b){
    b.addEventListener('click',function(){
      im.src=b.getAttribute('data-full');
      im.alt=b.querySelector('img').alt;
      cap.textContent=b.getAttribute('data-cap')||'';
      lb.showModal();
    });
  });
  lb.querySelector('.lb__x').addEventListener('click',function(){lb.close();});
  lb.addEventListener('click',function(e){if(e.target===lb)lb.close();});
  lb.addEventListener('close',function(){im.removeAttribute('src');});
})();
