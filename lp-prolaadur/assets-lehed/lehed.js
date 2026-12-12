/* PROLAADUR lisalehed: päis muutub kerimisel tumedaks; talvelehel langeb lumi nagu avalehel. */
(function(){
  var hd=document.getElementById("hd");
  function onScroll(){hd.classList.toggle("solid",window.scrollY>60)}
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  var c=document.getElementById("snow");
  if(!c||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  var x=c.getContext("2d"),w,h,f=[];
  function size(){w=c.width=c.offsetWidth;h=c.height=c.offsetHeight;f=[];
    for(var i=0,n=Math.round(w/9);i<n;i++)f.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.6+.6,v:Math.random()*.9+.4,d:Math.random()*6})}
  size();addEventListener("resize",size);
  function t(){x.clearRect(0,0,w,h);x.fillStyle="rgba(255,255,255,.85)";
    for(var i=0;i<f.length;i++){var s=f[i];s.y+=s.v;s.d+=.012;s.x+=Math.sin(s.d)*.5;if(s.y>h){s.y=-5;s.x=Math.random()*w}
      x.beginPath();x.arc(s.x,s.y,s.r,0,6.283);x.fill()}
    requestAnimationFrame(t)}
  t();
})();
