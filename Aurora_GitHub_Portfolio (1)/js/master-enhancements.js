/* Enhancements are progressive and do not intercept existing page navigation. */
'use strict';
(()=>{
 const credits=window.AURORA_PHOTO_CREDITS||{}, refs=window.AURORA_ARTIST_REFERENCES||{};
 const scan=()=>{
  document.querySelectorAll('main h1,#featuredTitle,#homeProgrammeTitle,#stagePreview,#introTitle,#teamTitle,.experience-heading h2,.section-header h2,.hero-script,.hero-subtitle').forEach(el=>el.classList.add('master-gradient'));
  document.querySelectorAll('img[data-artist-id]').forEach(img=>{const id=img.dataset.artistId;if(credits[id]&&img.getAttribute('src')!==credits[id].file){img.src=credits[id].file;img.alt=refs[id]?.name||'Artist portrait';}});
  document.querySelectorAll('.timetable-set').forEach(card=>{const match=card.querySelector('.set-time')?.textContent.match(/(\d\d):(\d\d)\D+(\d\d):(\d\d)/);if(match&&(+match[3]*60+ +match[4])-(+match[1]*60+ +match[2])<40)card.classList.add('short-set');});
 };
 document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&/images\/artists\//.test(e.target.getAttribute('src')||'')&&!e.target.src.endsWith('unavailable.svg')){e.target.src='images/artists/unavailable.svg';e.target.alt='Artist photograph unavailable';}},true);
 scan();let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;scan()})}}).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
 const id=new URLSearchParams(location.search).get('id');const bio=document.getElementById('artistBio');if(bio&&refs[id]){const p=document.createElement('p');p.className='photo-credit';const a=document.createElement('a');a.href=refs[id].url;a.textContent='Artist reference / biography';a.target='_blank';a.rel='noopener';p.append(a);if(credits[id]){const c=credits[id];p.append(document.createTextNode(' · Photograph: '+c.author+' · '));const l=document.createElement('a');l.href=c.source;l.textContent=c.license+' / source';l.target='_blank';l.rel='noopener';p.append(l);}else p.append(document.createTextNode(' · Licensed photograph not installed.'));bio.after(p);}
})();
