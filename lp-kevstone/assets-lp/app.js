/* Kevstone lisalehed: pildi suurendus (ainult see). */
(function(){
  var dlg=document.getElementById('lb'); if(!dlg||!dlg.showModal) return;
  var img=dlg.querySelector('.lb__img'), cap=dlg.querySelector('.lb__cap');
  document.querySelectorAll('[data-full]').forEach(function(b){
    b.addEventListener('click',function(){
      img.src=b.getAttribute('data-full'); img.alt=b.getAttribute('data-cap')||'';
      cap.textContent=b.getAttribute('data-cap')||''; dlg.showModal();
    });
  });
  dlg.querySelector('.lb__close').addEventListener('click',function(){dlg.close();});
  dlg.addEventListener('click',function(e){ if(e.target===dlg||e.target.classList.contains('lb__wrap')) dlg.close(); });
  dlg.addEventListener('close',function(){ img.removeAttribute('src'); });
})();
