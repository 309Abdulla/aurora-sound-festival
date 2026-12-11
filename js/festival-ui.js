'use strict';
(()=>{
 const $=id=>document.getElementById(id), root=document.documentElement;
 const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>', moon='<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>';
 const button=document.createElement('button');button.className='theme-toggle';button.type='button';document.querySelector('.nav-utilities')?.prepend(button);
 function theme(value){root.dataset.theme=value==='light'?'light':'dark';try{localStorage.setItem('aurora.theme',root.dataset.theme)}catch{};const light=root.dataset.theme==='light';button.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${light?moon:sun}</svg>`;button.title=button.getAttribute('aria-label')||'';button.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');button.title=button.getAttribute('aria-label');if($('themePref'))$('themePref').value=root.dataset.theme;}
 button.onclick=()=>theme(root.dataset.theme==='light'?'dark':'light');theme(root.dataset.theme);$('themePref')?.addEventListener('change',e=>theme(e.target.value));
 function tab(){if(!$('memberPanel'))return;const h=location.hash.slice(1);const active=['settings','notifications','security'].includes(h)?h:'profile';const panels={profile:$('profileForm'),settings:$('settingsForm'),notifications:$('notifications'),security:$('security')};for(const [k,p] of Object.entries(panels))p.hidden=k!==active;document.querySelectorAll('[data-member-tab]').forEach(a=>{if(a.dataset.memberTab===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
 if($('memberPanel')){window.addEventListener('hashchange',tab);window.addEventListener('aurora:account-changed',tab);tab();}
})();
