(function(){
  // Enne / Pärast lüliti (telefonis üks raam, arvutis kaks pilti kõrvuti)
  document.querySelectorAll('.ba').forEach(function(fig){
    fig.querySelectorAll('.sw button').forEach(function(b){
      b.addEventListener('click',function(){
        fig.setAttribute('data-show',b.getAttribute('data-v'));
        fig.querySelectorAll('.sw button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      });
    });
  });
  // Katuse numbrid (Maardu): number fotol <-> selgitus
  var roof=document.querySelector('.roof');
  if(roof){
    var set=function(n){
      roof.querySelectorAll('.pin').forEach(function(p){var on=p.getAttribute('data-pin')===n;p.classList.toggle('on',on);p.setAttribute('aria-pressed',String(on));});
      roof.querySelectorAll('.legend li').forEach(function(li){li.classList.toggle('on',li.getAttribute('data-pin')===n);});
      roof.querySelectorAll('.legend button').forEach(function(b){b.setAttribute('aria-pressed',String(b.parentNode.getAttribute('data-pin')===n));});
    };
    roof.querySelectorAll('.pin').forEach(function(p){p.addEventListener('click',function(){set(p.getAttribute('data-pin'));});});
    roof.querySelectorAll('.legend button').forEach(function(b){
      var n=b.parentNode.getAttribute('data-pin');
      b.addEventListener('click',function(){set(n);});
      b.addEventListener('mouseenter',function(){set(n);});
    });
    set('1');
  }
})();
