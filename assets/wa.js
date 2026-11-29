/* v5.7: close the WhatsApp number picker on outside tap, Escape, or after a number is chosen */
(function(){
  function picks(){ return document.querySelectorAll('details.wa-pick[open]'); }
  function closeAll(except){ var p=picks(); for(var i=0;i<p.length;i++){ if(p[i]!==except) p[i].removeAttribute('open'); } }
  function fit(d){
    var m=d.querySelector('.wa-menu'); if(!m) return;
    m.style.transform='';
    var r=m.getBoundingClientRect(), vw=document.documentElement.clientWidth, pad=8, dx=0;
    if(r.left<pad) dx=pad-r.left; else if(r.right>vw-pad) dx=(vw-pad)-r.right;
    if(dx) m.style.transform='translateX('+Math.round(dx)+'px)';
  }
  document.addEventListener('toggle', function(e){ var d=e.target; if(d && d.classList && d.classList.contains('wa-pick') && d.open) fit(d); }, true);
  window.addEventListener('resize', function(){ var p=picks(); for(var i=0;i<p.length;i++) fit(p[i]); });
  document.addEventListener('click', function(e){
    var t=e.target, d=t && t.closest ? t.closest('details.wa-pick') : null;
    closeAll(d);
    if(d && t.closest('.wa-menu a')) setTimeout(function(){ d.removeAttribute('open'); }, 50);
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape' || e.key==='Esc'){ var p=picks(); if(p.length){ closeAll(null); var s=p[0].querySelector('summary'); if(s) s.focus(); } }
  });
})();
