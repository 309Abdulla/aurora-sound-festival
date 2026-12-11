/* One shared header and progressive, accessible motion. */
'use strict';
(()=>{
 const root=document.documentElement,header=document.querySelector('.site-header');if(!header)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');root.classList.add('premium-ready');
 const progress=document.createElement('div');progress.id='aurora-scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 const nav=document.getElementById('siteNav'),toggle=document.getElementById('navToggle');
 const links=[...nav.querySelectorAll('a[href^="#"]')].map(a=>({a,target:document.getElementById(a.getAttribute('href').slice(1))})).filter(x=>x.target);
 const closeMenu=()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Open navigation');};
 matchMedia('(min-width:1281px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
 const scheduleLink=document.createElement('a');scheduleLink.href='my-schedule.html';scheduleLink.textContent='My Schedule';scheduleLink.className='motion-mobile-only';nav.append(scheduleLink);scheduleLink.addEventListener('click',closeMenu);
 let queued=false,h=header.getBoundingClientRect().height||78,locked=null,lockUntil=0;
 function update(){queued=false;const y=scrollY;header.classList.toggle('scrolled',y>20);const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);progress.style.transform=`scaleX(${max?Math.max(0,Math.min(1,y/max)):0})`;
 if(links.length){let active=links[0];if(locked&&performance.now()<lockUntil){active=locked;if(Math.abs(locked.target.getBoundingClientRect().top-h-18)<25)locked=null;}else{locked=null;const ordered=[...links].sort((a,b)=>a.target.getBoundingClientRect().top-b.target.getBoundingClientRect().top);for(const x of ordered)if(x.target.getBoundingClientRect().top<=h+Math.min(150,innerHeight*.22))active=x;if(y<20)active=links[0];}for(const x of links){if(x===active)x.a.setAttribute('aria-current','location');else x.a.removeAttribute('aria-current');}}
 }
 function scheduleUpdate(){if(!queued){queued=true;requestAnimationFrame(update)}}
 function measure(){const next=Math.ceil(header.getBoundingClientRect().height);if(next>0)h=next;root.style.setProperty('--motion-header',h+'px');root.style.setProperty('--nav-height',h+'px');scheduleUpdate()}
 addEventListener('scroll',scheduleUpdate,{passive:true});addEventListener('resize',measure,{passive:true});if('ResizeObserver'in window){new ResizeObserver(measure).observe(header);new ResizeObserver(scheduleUpdate).observe(document.body)}measure();update();
 function selectAnchor(){const match=links.find(x=>'#'+x.target.id===location.hash);if(match){locked=match;lockUntil=performance.now()+1100;}scheduleUpdate()}
 for(const x of links)x.a.addEventListener('click',()=>{locked=x;lockUntil=performance.now()+1100;closeMenu();scheduleUpdate()});
 addEventListener('hashchange',selectAnchor);selectAnchor();
 for(const ev of ['wheel','touchstart','keydown'])addEventListener(ev,e=>{if(ev!=='keydown'||['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))locked=null;},{passive:true});
 if(location.hash){let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(target&&!target.closest('[hidden]'))requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'}));}
 // No pre-hidden content: a one-shot entrance is attached only when entering view.
 if(!('IntersectionObserver'in window))return;
 const cardSelector='.artist-card,.discovery-card,.performer-related-card,.experience-card,.stage-preview,.stage-preview-card,.team-card,.quick-links>a,.booking-choice';
 const sectionSelector='main h1,main h2,main h3,main .eyebrow,main .intro-copy>p,main .intro-visual,main .stage-detail-hero img,main .artist-cover img,main .offer-strip,main .upcoming-panel,main .countdown-band,main .fact-strip,footer .footer-main,footer .footer-credit';
 const selector=cardSelector+','+sectionSelector,seen=new WeakSet();let observer;
 function scan(scope){if(reduced.matches)return;const els=scope.matches?.(selector)?[scope,...scope.querySelectorAll(selector)]:[...scope.querySelectorAll(selector)];for(const el of els){if(seen.has(el)||el.closest('.cinema-hero,dialog')||(!el.matches(cardSelector)&&el.closest(cardSelector)))continue;seen.add(el);observer.observe(el)}}
 observer=new IntersectionObserver(entries=>{let batch=0;for(const e of entries){if(!e.isIntersecting)continue;const el=e.target;observer.unobserve(el);if(reduced.matches||el.matches(':focus-within'))continue;const card=el.matches(cardSelector);if(card){el.classList.add('motion-card');el.style.setProperty('--motion-delay',Math.min(batch++*55,220)+'ms')}else if(el.matches('img,.intro-visual'))el.classList.add('motion-image');el.classList.add('motion-revealed');const clear=ev=>{if(ev.target===el){el.classList.remove('motion-revealed','motion-card','motion-image');el.style.removeProperty('--motion-delay');el.removeEventListener('animationend',clear)}};el.addEventListener('animationend',clear)}},{threshold:.09,rootMargin:'0px 0px -12px 0px'});
 scan(document.body);const changes=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&!n.closest('.studio-support,.studio-pop,.site-header'))scan(n)});const main=document.querySelector('main');if(main)changes.observe(main,{childList:true,subtree:true});
 reduced.addEventListener('change',()=>{if(!reduced.matches)scan(document.body);else document.querySelectorAll('.motion-revealed').forEach(el=>el.classList.remove('motion-revealed','motion-card','motion-image'))});
})();
