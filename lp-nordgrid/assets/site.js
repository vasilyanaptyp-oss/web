(function(){
  // copy buttons (as on nordgrid.lv: «Kopēt» -> «Kopēts!»)
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var t=b.getAttribute('data-copy'),old=b.getAttribute('data-label')||b.textContent;
      b.setAttribute('data-label',old);
      var done=function(){b.textContent=b.getAttribute('data-done')||'Kopēts!';setTimeout(function(){b.textContent=old},1800)};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,done)}else{done()}
    });
  });
  // vCard, same data as nordgrid.lv
  var v=document.querySelector('[data-vcf]');
  if(v){v.addEventListener('click',function(){
    var d='BEGIN:VCARD\nVERSION:3.0\nFN:SIA NORDGRID\nORG:SIA NORDGRID\nTEL;TYPE=WORK,VOICE:+37125140640\nEMAIL;TYPE=PREF,INTERNET:info@nordgrid.lv\nURL:https://nordgrid.lv\nADR;TYPE=WORK:;;Magoņu iela 10;Rīga;;LV-1002;Latvija\nEND:VCARD';
    var u=URL.createObjectURL(new Blob([d],{type:'text/vcard;charset=utf-8'})),a=document.createElement('a');
    a.href=u;a.download='SIA_NORDGRID.vcf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},500);
  })}
  // sticky call bar on phones: shown after the hero call button scrolls away, hidden from the big phone in contacts on
  var sb=document.querySelector('.sb'),hb=document.querySelector('.hr .bp'),big=document.querySelector('.cl-big');
  if(sb&&hb&&big){
    var tk=false,upd=function(){tk=false;var past=hb.getBoundingClientRect().bottom<0,atBig=big.getBoundingClientRect().top<innerHeight;sb.classList.toggle('on',past&&!atBig)};
    var q=function(){if(!tk){tk=true;requestAnimationFrame(upd)}};
    addEventListener('scroll',q,{passive:true});addEventListener('resize',q);upd();
  }
})();
