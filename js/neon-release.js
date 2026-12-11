/* Aurora media engine: local montage first, verified stock source addresses as online preview fallback. */
'use strict';
(()=>{
 const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)'), page=location.pathname.split('/').pop()||'index.html';
 const players=[], cfg=window.AURORA_MEDIA||{}; let owner=null, modal=false, imported=new Map(), trailer=null;
 const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
 const connection=navigator.connection;
 const bundledMedia=new Set(["media/PUT-VIDEOS-HERE.txt", "media/aurora-booking-motion.mp4", "media/club-soundtrack.mp3"]);
 const availableMedia=url=>!url.startsWith('media/')||bundledMedia.has(url);

 const isPreview=url=>/^https:\/\//.test(url)||/media\/[^/]+-new\.mp4$/.test(url);

 function quality(){return connection?.saveData||/^(slow-2g|2g|3g)$/.test(connection?.effectiveType||'')||innerWidth<=700?'720':innerWidth*devicePixelRatio>=1900?'4k':'1080'}
 const pref=()=>{try{return !reduced.matches&&JSON.parse(storage.get('aurora.secure-demo.accounts.v2')||'{}')[storage.get('aurora.secure-demo.active.v2')]?.preferences?.autoplay!==false}catch{return !reduced.matches}};
 const picker=document.createElement('input');picker.type='file';picker.accept='video/mp4,video/webm';picker.hidden=true;document.body.append(picker);
 const db=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('aurora-night24-local-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 async function saved(kind,file){const d=await db();try{return await new Promise((res,rej)=>{const t=d.transaction('files',file?'readwrite':'readonly'),o=t.objectStore('files'),r=file?o.put(file,'topic:'+kind):o.get('topic:'+kind);let value;r.onsuccess=()=>value=r.result;t.oncomplete=()=>res(value);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}finally{d.close()}}
 let pickKind='hero';
 function useFile(kind,file){const old=imported.get(kind);imported.set(kind,URL.createObjectURL(file));players.filter(p=>p.kind===kind).forEach(p=>p.reload());if(old)URL.revokeObjectURL(old)}
 picker.onchange=()=>{const file=picker.files?.[0];if(file){useFile(pickKind,file);saved(pickKind,file).catch(()=>{})}picker.value=''};

 function mount(v,kind,status,play,sound,background=true){
  const strict4k=true;const is4k=(a)=>a.videoWidth>=3840&&a.videoHeight>=2160;const clipKeys=(cfg.topics?.[kind]||[]).filter(k=>!strict4k||parseInt(cfg.clips?.[k]?.listedQuality||'0',10)>=3840);const onlineSources=clipKeys.map(k=>cfg.clips?.[k]?.url).filter(Boolean);
  const parent=v.parentElement; parent.dataset.mediaTopic=kind; if(background)parent.dataset.mediaState='loading'; let active=v, spare=null, ready=false, loading=false, failed=false, requested=false, soundOn=false, wanted=false, switching=false, token=0, current='', candidates=[],timer=0,visible=false,manual=false,gesture=false;
  v.removeAttribute('poster');v.removeAttribute('autoplay');v.muted=true;v.playsInline=true;v.preload='auto';v.loop=false;
  if(background){const fallback=document.createElement('div');fallback.className='aurora-topic-fallback';fallback.setAttribute('aria-hidden','true');parent.prepend(fallback);const note=document.createElement('span');note.className='aurora-preview-note';note.textContent='Still preview · video unavailable';parent.append(note);spare=document.createElement('video');spare.className=v.className+' aurora-spare';spare.playsInline=true;spare.muted=true;spare.preload='none';spare.setAttribute('aria-hidden','true');parent.insertBefore(spare,v.nextSibling);v.classList.add('aurora-front');}
  const layers=[v,spare].filter(Boolean);const music=new Audio('media/club-soundtrack.mp3');music.loop=true;music.preload='auto';music.volume=.65;music.dataset.auroraSoundtrack=kind;music.hidden=true;parent.append(music);let audioPending=false,audioFailed=false;const audioStatus=background?document.createElement('span'):$('trailerAudioStatus');if(background){audioStatus.className='aurora-audio-status';audioStatus.hidden=true;audioStatus.setAttribute('role','status');(sound?.parentElement||parent).append(audioStatus);}let nextSource='', previewIndex=0, previewStart=0;const unusable=new Set();let spareTimer=0, cuts=0;
  function audioMessage(text){if(audioStatus){audioStatus.hidden=!text;audioStatus.textContent=text;}}
  function updateMusic(){
   // One independent local soundtrack for every source, including silent stock or imported MP4s.
   // Start in the click gesture, not after the asynchronous 4K load.
   const shouldPlay=soundOn&&requested&&!document.hidden&&(!ready||!active.paused||switching);
   if(!shouldPlay){if(!music.paused)music.pause();if(!soundOn||!requested)audioMessage('');return;}
   if(audioFailed)return;
   if(music.paused&&!audioPending){audioPending=true;music.play().then(()=>{audioPending=false;if(!soundOn||!requested||document.hidden)music.pause();sync();}).catch(()=>{audioPending=false;audioFailed=true;if(soundOn&&requested)audioMessage('Sound could not start. Tap Sound on again.');sync();});}
   if(!music.paused)audioMessage(!ready&&!background?'Soundtrack playing · trailer video unavailable.':'');
  }
  if(status){status.classList.add('club-media-status');status.setAttribute('role','status')}
  if(sound){sound.classList.add('aurora-sound');sound.innerHTML='<span class="aurora-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="sound-text">Sound off</span>';}
  function sync(){updateMusic();if(play){const running=requested&&!failed&&(!ready||!active.paused);play.textContent=running?'Ⅱ':'▶';play.setAttribute('aria-label',running?'Pause playback':failed?'Retry video':'Play playback');play.title=failed?'Retry video':'';}if(sound){sound.setAttribute('aria-pressed',String(soundOn));sound.setAttribute('aria-label',soundOn?'Turn sound off':'Turn sound on');sound.classList.toggle('is-audible',soundOn&&!music.paused);sound.querySelector('.sound-text').textContent=soundOn&&!audioFailed?'Sound on':'Sound off';sound.setAttribute('aria-pressed',String(soundOn&&!audioFailed));}}
  function message(text,actions=false){
   if(!status)return;
   if(background){status.hidden=true;status.replaceChildren();return;}
   status.hidden=!text;status.replaceChildren();if(text)status.append(document.createTextNode(text));
   if(actions){const retry=document.createElement('button');retry.type='button';retry.className='button button-outline';retry.textContent='Retry video';retry.onclick=()=>{manual=false;requested=true;p.reload()};status.append(' ',retry);}
  }
  function list(){const paths=[];if(imported.has(kind))paths.push(imported.get(kind));paths.push(`media/night24-${kind}.mp4`);if(kind==='hero'||kind==='trailer')paths.push('media/night24-montage.mp4');for(const k of clipKeys)if(cfg.clips?.[k])paths.push('media/'+cfg.clips[k].file);if(cfg.localAnimation?.[kind])paths.push(cfg.localAnimation[kind]);paths.push(...onlineSources);return [...new Set(paths)].filter(availableMedia)}
  function label(){if(background){parent.dataset.mediaState='playing';parent.dataset.mediaFormat=current===cfg.localAnimation?.[kind]?'animation':'video';message('');}else message('');}
  function mute(){soundOn=false;for(const a of layers)a.muted=true;music.pause();sync()}
  function enable(){if(owner&&owner!==p)owner.mute();owner=p;soundOn=true;audioFailed=false;for(const a of layers)a.muted=true;storage.set('aurora.media.sound','on');sync()}
  function cancelSwap(){token++;switching=false;if(spare){spare.pause();spare.muted=true;spare.classList.remove('aurora-front','has-frame');active.classList.add('aurora-front');}}
  function pause(){requested=false;cancelSwap();active.pause();if(spare)spare.pause();sync()}
  function start(){requested=true;if(failed||!ready&&!loading){candidates=list();failed=false;next()}else if(ready){active.play().catch(()=>message('Press Play to start video.',true));}sync()}
  function next(){clearTimeout(timer);loading=true;ready=false;const url=candidates.shift();if(!url){loading=false;failed=true;layers.forEach(a=>{a.pause();a.classList.remove('has-frame')});if(background){parent.dataset.mediaState='unavailable';message('');}else message('Trailer video unavailable. The soundtrack can still play.',true);sync();return;}if(background&&parent.dataset.mediaState!=='playing')parent.dataset.mediaState='loading';current=url;active.src=url;active.load();message('Loading festival video…');timer=setTimeout(()=>{if(loading)next()},isPreview(url)&&url.startsWith('https:')?22000:3000)}
  function reset(){pause();if(active.readyState>=1)active.currentTime=0;mute();music.currentTime=0;}
  function reload(){const resume=requested;pause();clearTimeout(timer);loading=false;ready=false;failed=false;for(const a of layers){a.classList.remove('has-frame');a.removeAttribute('src');a.load()}active=v;spare=background?parent.querySelector('.aurora-spare'):null;layers.forEach(a=>a.classList.remove('aurora-front'));active.classList.add('aurora-front');if(resume)start();else message('Ready to load video.')}
  function prepare(){if(!spare||!current||switching)return;const pool=isPreview(current)?(current.startsWith('https:')?onlineSources:clipKeys.map(k=>'media/'+cfg.clips[k].file)).filter(x=>availableMedia(x)&&!unusable.has(x)):[];const target=pool.length>1?pool[(Math.max(0,pool.indexOf(current))+1)%pool.length]:current;if(spare.getAttribute('src')===target){nextSource=target;return;}nextSource=target;spare.src=target;spare.preload='auto';spare.load();clearTimeout(spareTimer);spareTimer=setTimeout(()=>{if(spare&&spare.readyState<2&&nextSource===target&&target!==current){unusable.add(target);prepare()}},12000)}
  async function swap(){if(!requested||switching||!spare||spare.readyState<2||(strict4k&&!is4k(spare)))return;switching=true;const id=++token,old=active,nextVideo=spare;try{nextVideo.currentTime=isPreview(nextSource||current)?Math.min((++cuts*1.13)%7,Math.max(0,nextVideo.duration-1.5)):0;nextVideo.muted=true;await nextVideo.play();if(id!==token||!requested){nextVideo.pause();return}nextVideo.classList.add('has-frame','aurora-front');old.classList.remove('aurora-front');old.muted=true;nextVideo.muted=true;setTimeout(()=>{if(id!==token)return;old.pause();old.classList.remove('has-frame');old.currentTime=0;active=nextVideo;spare=old;current=nextVideo.getAttribute('src')||current;nextSource='';previewIndex=0;previewStart=active.currentTime;switching=false;label();sync();prepare()},220)}catch{switching=false}}
  function event(a){a.addEventListener('loadeddata',()=>{if(a===spare){clearTimeout(spareTimer);if(strict4k&&!is4k(a)&&nextSource!==current){unusable.add(nextSource);prepare()}return;}if(a!==active||!loading)return;if(strict4k&&(!is4k(a)||(!isPreview(current)&&a.duration<19.9))){next();return;}clearTimeout(timer);loading=false;ready=true;failed=false;a.classList.add('has-frame','aurora-front');a.muted=true;label();if(requested){a.play().catch(()=>message('Press Play to start video.',true));if(gesture&&soundOn&&!audioFailed)updateMusic()}if(background&&a.duration>1)prepare();sync()});a.addEventListener('error',()=>{if(a===active&&loading)next();else if(a===active&&ready){cancelSwap();ready=false;next()}else if(a===spare&&isPreview(current)&&nextSource!==current){unusable.add(nextSource);prepare()}});a.addEventListener('timeupdate',()=>{if(a!==active||!background||!requested)return;if(a.duration-a.currentTime<1.2)prepare();if(a.duration-a.currentTime<.40||(isPreview(current)&&nextSource!==current&&a.currentTime-previewStart>=1.5))swap()});a.addEventListener('ended',()=>{if(a!==active||switching)return;if(background&&requested){a.currentTime=0;a.play().catch(()=>{});prepare()}else{requested=false;sync()}});for(const name of ['play','pause','playing'])a.addEventListener(name,sync);}
  event(v);if(spare)event(spare);
  const p={kind,start,pause,reset,reload,mute,get visible(){return visible},set visible(x){visible=x},get manual(){return manual},set manual(x){manual=x},open(){gesture=true;music.currentTime=0;start();enable()},get requested(){return requested}};
  if(play)play.onclick=()=>{if(requested&&!failed&&(!ready||!active.paused)){manual=true;pause()}else{manual=false;gesture=true;start();if(storage.get('aurora.media.sound')==='on')enable()}};
  if(sound)sound.onclick=()=>{gesture=true;if(soundOn&&!audioFailed){mute();storage.set('aurora.media.sound','off')}else{if(!requested)start();enable()}};
  for(const a of layers)a.addEventListener('volumechange',()=>{if(!a.muted)a.muted=true;});
  music.addEventListener('playing',sync);music.addEventListener('pause',sync);
  music.addEventListener('error',()=>{audioFailed=true;if(soundOn&&requested)audioMessage('Soundtrack unavailable. Check the local MP3 and retry.');sync()});
  if(!background){
   const transport=$('trailerTransport'),seek=$('trailerSeek'),time=$('trailerTime'),full=$('trailerFull');
   if(transport&&seek&&time){v.controls=false;transport.hidden=false;const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
    const position=()=>{const available=ready&&Number.isFinite(v.duration)&&v.duration>0;seek.disabled=!available;if(full)full.disabled=!available;if(available){seek.max=v.duration;seek.value=v.currentTime;time.textContent=stamp(v.currentTime)+' / '+stamp(v.duration)}else{time.textContent='Video loading / unavailable';}};
    for(const name of ['loadeddata','timeupdate','emptied','error'])v.addEventListener(name,position);seek.addEventListener('input',()=>{if(!seek.disabled){v.currentTime=Number(seek.value);if(Number.isFinite(music.duration)&&music.duration>0)music.currentTime=v.currentTime%music.duration;}});if(full)full.onclick=()=>{if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();};position();
   }
  }
  sync();players.push(p);return p;
 }
 const observer=new IntersectionObserver(es=>es.forEach(e=>{const p=e.target._auroraMedia;if(!p)return;p.visible=e.isIntersecting;if(p.visible&&pref()&&!p.manual&&!modal&&!document.hidden)p.start();else if(!p.visible)p.pause()}),{threshold:.12});
 function attach(el,p){el._auroraMedia=p;observer.observe(el)}
 const kind=el=>{const id=new URLSearchParams(location.search).get('id');if(page==='performer.html'){const artist=window.AURORA_DATA?.performers?.find(a=>a.id===id);return artist?.genre==='Electronic'?'artist-electronic':'artist-live'}if(page==='stage.html')return id===window.AURORA_DATA?.venues?.[1]?.id?'stage-dome':'stage-main';return {'programme.html':'programme','performers.html':'lineup','stages.html':'stages','experience.html':'experience','tickets.html':'tickets','booking.html':'tickets','info.html':'info','account.html':'account','wallet.html':'wallet','my-schedule.html':'schedule','search-results.html':'search','login.html':'auth','register.html':'auth'}[page]||'hero'};
 document.querySelectorAll('[data-party-banner]').forEach(el=>{const v=document.createElement('video');v.className='party-video';v.setAttribute('aria-hidden','true');el.prepend(v);const controls=document.createElement('div');controls.className='party-controls';const b=document.createElement('button'),s=document.createElement('button');b.type=s.type='button';controls.append(b,s);el.append(controls);const status=document.createElement('span');status.hidden=true;el.append(status);attach(el,mount(v,kind(el),status,b,s))});
 const h=$('heroVideo'),t=$('trailerVideo'),d=$('trailerDialog');if(h&&t&&d){const hero=mount(h,'hero',$('sceneLabel'),$('heroToggle'),$('heroSound'));trailer=mount(t,'trailer',$('trailerStatus'),$('trailerToggle'),$('trailerSound'),false);attach(h.parentElement,hero);if($('sceneDots'))$('sceneDots').hidden=true;$('watchTrailer').onclick=()=>{modal=true;players.filter(p=>p!==trailer).forEach(p=>{p.pause();p.mute()});d.showModal();trailer.open()};$('closeTrailer').onclick=()=>d.close();d.addEventListener('close',()=>{modal=false;trailer.reset();resume()});d.addEventListener('click',e=>{if(e.target===d)d.close()})}
 function resume(){if(pref()&&!modal&&!document.hidden)players.filter(p=>p!==trailer&&p.visible&&!p.manual).forEach(p=>p.start())}
 addEventListener('online',()=>players.filter(p=>p!==trailer&&p.visible&&!p.manual).forEach(p=>p.reload()));
 addEventListener('aurora:video-preference',()=>{if(!pref())players.filter(p=>p!==trailer).forEach(p=>p.pause());else resume()});document.addEventListener('visibilitychange',()=>{if(document.hidden)players.forEach(p=>p.pause());else if(modal)trailer?.start();else resume()});
 reduced.addEventListener('change',()=>{if(reduced.matches)players.filter(p=>p!==trailer).forEach(p=>p.pause());else resume()});
 for(const k of new Set(players.map(p=>p.kind)))saved(k).then(file=>{if(file&&!imported.has(k))useFile(k,file)}).catch(()=>{});
})();
