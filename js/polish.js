'use strict';
(()=>{const $=id=>document.getElementById(id);const button=$('passTrigger'),panel=$('festivalPassDetails');if(button){const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false');};button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));};document.addEventListener('click',e=>{if(!e.target.closest('.compact-pass'))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();button.focus();}});}
 // The premium motion layer owns the sticky navigation and scroll state.
 // Show actual source dimensions only after loading.
 document.querySelectorAll('video').forEach(v=>{v.addEventListener('loadedmetadata',()=>{v.title=`Video source: ${v.videoWidth} × ${v.videoHeight}`;});});
})();
