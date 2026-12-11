/* Online Commons photo resolution. Local reviewed images always win. No AI portrait fallback. */
'use strict';
(()=>{
 const refs=window.AURORA_ARTIST_REFERENCES||{},local=window.AURORA_PHOTO_CREDITS||{},verified=window.AURORA_VERIFIED_ONLINE_PHOTOS||{}, requests=new Map(),used=new Map(), observed=new WeakSet();
 const queue=[];let running=0;
 const schedule=fn=>new Promise((resolve,reject)=>{queue.push({fn,resolve,reject});drain()});
 function drain(){while(running<3&&queue.length){const task=queue.shift();running++;Promise.resolve().then(task.fn).then(task.resolve,task.reject).finally(()=>{running--;drain()});}}
 const clean=s=>new DOMParser().parseFromString(s||'','text/html').body.textContent.trim();
 async function api(host,params){const u=new URL('https://'+host+'/w/api.php');u.search=new URLSearchParams({format:'json',formatversion:'2',origin:'*',...params});const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{signal:c.signal,credentials:'omit'});if(!r.ok)throw Error('Photo source unavailable');return await r.json()}finally{clearTimeout(t)}}
 async function lookup(id){const ref=refs[id];if(!ref)return null;if(local[id])return local[id];if(verified[id])return verified[id];
  let name=ref.commonsFile;
  if(!name){const page=(await api('en.wikipedia.org',{action:'query',titles:ref.wikipedia,redirects:'1',prop:'pageimages|pageprops',piprop:'name',pilicense:'free'})).query?.pages?.[0];
  if(!page?.pageimage||page.missing||Object.hasOwn(page.pageprops||{},'disambiguation'))return null;name=page.pageimage;}
  const file=(await api('commons.wikimedia.org',{action:'query',titles:'File:'+name,prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiurlwidth:'640'})).query?.pages?.[0];
  const info=file?.imageinfo?.[0];if(!info||!/^image\/(jpeg|png|webp)$/.test(info.mime)||Math.min(info.width,info.height)<200)return null;
  const m=info.extmetadata||{},get=k=>clean(m[k]?.value),license=get('LicenseShortName'),author=get('Artist'),licenseUrl=get('LicenseUrl'),url=info.thumburl||info.url;
  if(!/^(CC BY(?:-SA)? [1-4]\.\d|CC0|Public domain)$/i.test(license)||!author||!url||!info.descriptionurl||(!licenseUrl&&!/^public domain$/i.test(license)))return null;
  if(!['upload.wikimedia.org','thumb.wikimedia.org'].includes(new URL(url).hostname)||new URL(info.descriptionurl).hostname!=='commons.wikimedia.org')return null;
  if(used.has(info.url)&&used.get(info.url)!==id)return null;used.set(info.url,id);
  return {file:url,source:info.descriptionurl,author,license,licenseUrl};
 }
 function photo(id){if(!requests.has(id))requests.set(id,schedule(()=>lookup(id)).catch(()=>{requests.delete(id);return null}));return requests.get(id)}
 function credit(img,c){img.title=`Photo: ${c.author} · ${c.license} · ${c.source} · Display crop`;
  const container=img.closest('.artist-card,.discovery-card,.performer-related-card,.timetable-set,.schedule-art,.artist-cover');
  if(container&&container!==img){const existing=container.querySelector('.remote-credit');if(!existing){const small=document.createElement('small');small.className='remote-credit';small.textContent=`Photo: ${c.author} · ${c.license}`;small.title=`${c.source} · ${c.licenseUrl||''} · Display crop`;container.append(small)}}
  const id=new URLSearchParams(location.search).get('id');if(id===img.dataset.artistId&&document.getElementById('artistBio')){const p=document.querySelector('.photo-credit');if(p&&!p.dataset.loaded){p.dataset.loaded='true';p.replaceChildren(document.createTextNode('Photo: '+c.author+' · '));for(const [label,url] of [[c.license,c.licenseUrl],[ 'Source',c.source]]){if(!url)continue;const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener';p.append(a,document.createTextNode(' · '))}p.append(document.createTextNode('Display crop. Illustrative lineup.'));}}
 }
 async function load(img){const id=img.dataset.artistId,c=await photo(id);if(!img.isConnected||!c||img.dataset.artistId!==id)return;img.addEventListener('error',()=>{if(c.original&&c.original!==c.file){img.addEventListener('error',()=>{img.src='images/artists/unavailable.svg';img.alt=refs[id]?.name+' — photograph unavailable'},{once:true});img.src=c.original;}else{img.src='images/artists/unavailable.svg';img.alt=refs[id]?.name+' — photograph unavailable'}},{once:true});img.addEventListener('load',()=>{if([c.file,c.original].includes(img.getAttribute('src')))credit(img,c)},{once:true});img.src=c.file;img.alt=refs[id]?.name+' — source-linked photograph';}
 const io='IntersectionObserver'in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);load(e.target)}},{rootMargin:'300px'}):null;
 function scan(){document.querySelectorAll('img[data-artist-id]').forEach(img=>{if(observed.has(img))return;observed.add(img);if(io)io.observe(img);else load(img)})}
 scan();new MutationObserver(scan).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
})();
