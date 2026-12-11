'use strict';
(()=>{
 const p=location.pathname.split('/').pop()||'index.html';
 const key='aurora.secure-demo.accounts.v2',active='aurora.secure-demo.active.v2';let signed=false;try{signed=!!JSON.parse(localStorage.getItem(key)||'{}')[localStorage.getItem(active)];}catch{}
 if(p==='account.html'&&!signed){const q=new URLSearchParams(location.search);if(location.hash)q.set('tab',location.hash.slice(1));location.replace('login.html'+(q.size?'?'+q:''));return;}
 if(['login.html','register.html'].includes(p)){document.querySelectorAll('[data-auth-switch]').forEach(a=>a.href=a.getAttribute('href')+location.search);if(signed&&!new URLSearchParams(location.search).has('save'))location.replace('account.html');}
 document.querySelectorAll('.mobile-dock a').forEach(a=>{if(a.getAttribute('href')===p||p==='performer.html'&&a.getAttribute('href')==='performers.html')a.setAttribute('aria-current','page');});
})();
