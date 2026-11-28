/* MW 2.3: optional local video backgrounds; existing landscape stays as fallback. */
(()=>{
'use strict';
const themes=new Set(['autumn','embers','snow','portal','fireflies']);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let sources={}, current=null, queued=false;
const style=document.createElement('style');
style.textContent='#msgs.mw-video-active{isolation:isolate}#msgs>.mw-video-layer{position:sticky;top:0;height:0;width:100%;z-index:-1;pointer-events:none;overflow:visible}#msgs>.mw-video-layer video{position:absolute;inset:0;width:100%;height:var(--mw-video-height);object-fit:cover;opacity:0}#msgs.mw-video-active>.mw-video-layer video{opacity:1}#msgs.mw-video-active>.mw-theme-particles{display:none!important}';
document.head.append(style);
function clear(){
 if(!current)return;
 const {holder,layer,video,resize}=current;current=null;
 resize?.disconnect();video.pause();video.removeAttribute('src');video.load();layer.remove();holder.classList.remove('mw-video-active');
}
function allowed(){return !reduced.matches&&!navigator.connection?.saveData;}
function refresh(){
 queued=false;
 const holder=document.querySelector('#conversation #msgs[data-mw-theme]'),theme=holder?.dataset.mwTheme;
 const source=themes.has(theme)&&sources[theme];
 if(!holder||!source||!allowed()){clear();return;}
 if(current?.holder===holder&&current.theme===theme&&current.layer.isConnected){
  if(document.hidden)current.video.pause();else current.video.play().catch(()=>{});
  return;
 }
 clear();
 if(document.hidden)return;
 const layer=document.createElement('div'),video=document.createElement('video');
 layer.className='mw-video-layer';layer.setAttribute('aria-hidden','true');
 video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='metadata';
 layer.append(video);holder.prepend(layer);
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>layer.style.setProperty('--mw-video-height',holder.clientHeight+'px')):null;
 layer.style.setProperty('--mw-video-height',holder.clientHeight+'px');resize?.observe(holder);
 current={holder,theme,layer,video,resize};
 video.addEventListener('playing',()=>{if(current?.video===video)holder.classList.add('mw-video-active');});
 video.addEventListener('error',()=>{if(current?.video===video){delete sources[theme];clear();}});
 video.src=source;video.play().catch(()=>{});
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-mw-theme']});
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener?.('change',schedule);navigator.connection?.addEventListener?.('change',schedule);
fetch('./assets/chat-videos.json?v=23',{cache:'force-cache'}).then(r=>r.ok?r.json():{}).then(data=>{
 for(const theme of themes){const path=data[theme];if(typeof path==='string'&&/^assets\/chat-videos\/[a-z0-9_-]+\.(mp4|webm)$/.test(path))sources[theme]=new URL(path,document.baseURI).href;}
 schedule();
}).catch(()=>{});
})();
