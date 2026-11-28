/* v2.5 profile covers and group polls. */
window.MW25=(()=>{
const uid=()=>S.u?.id;
const esc=x=>e(String(x??''));
const valid=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x||'');
const $=s=>document.querySelector(s);
function clearProfileSnapshot(user){try{for(const key of Object.keys(localStorage))if(key.startsWith('mw_profile_v6:'+user+':'))localStorage.removeItem(key);}catch{}invalidateProfileData();}
async function polls(g){
 if(!requireUser()||!valid(g))return;const user=uid();
 dialog('So‘rovnomalar','<div id="mw25Polls" class="settings-stack"><div class="mw25-skeleton"></div></div>');
 const host=$('#mw25Polls');
 const [p,v,t]=await Promise.all([DB.from('mw25_polls').select('id,question,options,creator_id,created_at').eq('group_id',g).order('created_at',{ascending:false}).limit(30),DB.from('mw25_poll_votes').select('poll_id,choice').eq('group_id',g).eq('user_id',user),DB.rpc('mw25_poll_results',{g})]);
 if(!host?.isConnected||uid()!==user)return;
 for(const result of [p,v,t])if(result.error)throw result.error;
 const mine=new Map((v.data||[]).map(x=>[x.poll_id,x.choice])),counts=new Map((t.data||[]).map(x=>[x.poll_id+':'+x.choice,Number(x.total)]));
 host.innerHTML='<button type="button" class="btn ghost" data-mw25="poll-new" data-group="'+esc(g)+'">'+ico('plus',18)+' Yangi so‘rovnoma</button>'+(p.data||[]).map(x=>'<article class="mw25-poll"><b>'+esc(x.question)+'</b>'+x.options.map((o,i)=>'<button type="button" class="btn ghost mw25-poll-row" data-mw25="vote" data-group="'+esc(g)+'" data-poll="'+esc(x.id)+'" data-choice="'+(i+1)+'" aria-pressed="'+(mine.get(x.id)===i+1)+'"><span>'+esc(o)+'</span><small>'+(counts.get(x.id+':'+(i+1))||0)+' ovoz</small></button>').join('')+(x.creator_id===user?'<button type="button" class="mw24-icon-action" data-mw25="poll-delete" data-group="'+esc(g)+'" data-poll="'+esc(x.id)+'" aria-label="So‘rovnomani o‘chirish">'+ico('trash',18)+'</button>':'')+'</article>').join('')+(!(p.data||[]).length?'<p class="muted">So‘rovnomalar yo‘q.</p>':'');
}
function pollNew(g){
 dialog('Yangi so‘rovnoma','<form class="mw25-poll-form" id="mw25PollForm" data-group="'+esc(g)+'"><input class="field" name="question" required maxlength="200" placeholder="Savol"><input class="field" name="option" required maxlength="100" placeholder="1-variant"><input class="field" name="option" required maxlength="100" placeholder="2-variant"><input class="field" name="option" maxlength="100" placeholder="3-variant (ixtiyoriy)"><input class="field" name="option" maxlength="100" placeholder="4-variant (ixtiyoriy)"><button class="btn" type="submit">Yaratish</button></form>');
}
const coverFiles=new WeakMap();
async function coverEdit(){
 if(!requireUser()||S.profileId!==uid())return;
 dialog('Profil muqovasi','<form id="mw25CoverForm" class="mw25-cover-form"><label class="mw25-cover-picker"><input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/gif" class="mw25-cover-input"><span class="mw25-cover-preview"><span class="mw25-cover-empty">'+ico('image',32)+'<strong>Rasm tanlash</strong><small>JPG, PNG, WebP · 8 MB gacha</small></span><img alt="Muqova ko‘rinishi" hidden></span><span class="mw25-cover-pick-label">'+ico('image',19)+' <span>Galereyadan tanlash</span></span></label><p class="mw25-cover-note">Muqova profilingizda ochiq ko‘rinadi.</p><p class="mw25-cover-error" role="status" hidden></p><button type="submit" class="btn mw25-cover-save" disabled>'+ico('check',19)+' Saqlash</button><button type="button" class="mw25-cover-remove" data-mw25="cover-remove">'+ico('trash',18)+' Muqovani olib tashlash</button></form>');
}
async function decodeCover(file){
 if(!file?.size||file.size>8*1024*1024)throw Error('8 MB gacha rasm tanlang.');
 if(file.type&&!['image/jpeg','image/png','image/webp','image/gif','application/octet-stream'].includes(file.type))throw Error('JPG, PNG yoki WebP rasm tanlang.');
 // Android file providers can return a File that createImageBitmap cannot decode.
 // Read the bytes first; use the native image decoder, then bitmap decoding as a fallback.
 const bytes=await file.arrayBuffer();
 const view=new Uint8Array(bytes);
 const jpeg=view[0]===255&&view[1]===216&&view[2]===255;
 const png=view[0]===137&&view[1]===80&&view[2]===78&&view[3]===71;
 const webp=view[0]===82&&view[1]===73&&view[2]===70&&view[3]===70&&view[8]===87&&view[9]===69&&view[10]===66&&view[11]===80;
 const gif=view[0]===71&&view[1]===73&&view[2]===70;
 if(!jpeg&&!png&&!webp&&!gif)throw Error('Rasm formati tanilmadi. Boshqa JPG yoki PNG rasm tanlang.');
 const source=new Blob([bytes],{type:jpeg?'image/jpeg':png?'image/png':webp?'image/webp':'image/gif'});
 const url=URL.createObjectURL(source);let image=null;
 try{
   try{image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('decode'));img.src=url;});}
   catch{if(typeof createImageBitmap==='function')try{image=await createImageBitmap(source);}catch{}}
   if(!image)throw Error('Rasmni ochib bo‘lmadi. Galereyadan boshqa nusxasini tanlang.');
   const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;if(!w||!h)throw Error('Rasm o‘lchami noto‘g‘ri.');
   const scale=Math.min(1,1200/w,800/h),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Rasmni tayyorlab bo‘lmadi.');
   ctx.fillStyle='#20384d';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88));if(!blob?.size)throw Error('Rasmni tayyorlab bo‘lmadi.');
   return blob;
 }finally{URL.revokeObjectURL(url);image?.close?.();}
}
function coverError(form,message){const el=form.querySelector('.mw25-cover-error');el.textContent=message||'';el.hidden=!message;}
document.addEventListener('change',async ev=>{
 const input=ev.target;if(!input.matches('#mw25CoverForm [name="cover"]'))return;
 const form=input.form,save=form.querySelector('[type="submit"]'),preview=form.querySelector('.mw25-cover-preview img'),empty=form.querySelector('.mw25-cover-empty'),label=form.querySelector('.mw25-cover-pick-label span');
 const old=coverFiles.get(form);if(old?.url)URL.revokeObjectURL(old.url);
 const state={};coverFiles.set(form,state);save.disabled=true;preview.hidden=true;preview.removeAttribute('src');empty.hidden=false;coverError(form,'');
 const file=input.files?.[0];if(!file){label.textContent='Galereyadan tanlash';return;}
 label.textContent='Rasm tayyorlanmoqda…';
 try{const blob=await decodeCover(file);if(!form.isConnected||coverFiles.get(form)!==state)return;state.blob=blob;state.url=URL.createObjectURL(blob);preview.src=state.url;preview.hidden=false;empty.hidden=true;label.textContent='Rasmni almashtirish';save.disabled=false;}
 catch(err){if(form.isConnected&&coverFiles.get(form)===state){label.textContent='Boshqa rasm tanlash';coverError(form,err.message||'Rasmni ochib bo‘lmadi.');}}
},true);
async function saveCover(form){
 const user=uid(),state=coverFiles.get(form),blob=state?.blob;
 if(!user||!blob)throw Error('Avval rasm tanlang.');
 const old=check(await DB.from('profiles').select('mw25_cover_path').eq('id',user).single())?.mw25_cover_path;
 if(uid()!==user||!form.isConnected)return;
 const path=user+'/cover-'+crypto.randomUUID()+'.jpg';
 check(await DB.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg',upsert:false}));
 if(uid()!==user)return;
 try{check(await DB.from('profiles').update({mw25_cover_path:path}).eq('id',user).select('id').single());}
 catch(err){if(uid()===user)await DB.storage.from('avatars').remove([path]);throw err;}
 if(old?.startsWith(user+'/cover-'))await DB.storage.from('avatars').remove([old]);
 if(state.url)URL.revokeObjectURL(state.url);
 if(uid()!==user)return;clearProfileSnapshot(user);close();await go('profile',user);toast('Muqova saqlandi');
}
const busy=new WeakSet();
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-mw25]');if(!b)return;
 ev.preventDefault();ev.stopPropagation();
 if(busy.has(b))return;busy.add(b);
 const act=b.dataset.mw25,g=b.dataset.group,id=b.dataset.poll;
 (async()=>{
 if(act==='cover')return coverEdit();
 if(act==='cover-remove'){const user=uid();if(!user||!await mwConfirm('Muqovani olib tashlaysizmi?'))return;const old=check(await DB.from('profiles').select('mw25_cover_path').eq('id',user).single())?.mw25_cover_path;check(await DB.from('profiles').update({mw25_cover_path:null}).eq('id',user));if(old?.startsWith(user+'/cover-'))await DB.storage.from('avatars').remove([old]);if(uid()===user){clearProfileSnapshot(user);close();await go('profile',user);}return;}
 if(!valid(g)||!uid())return;
 if(act==='group-link'){const gr=check(await DB.from('mw_groups').select('visibility').eq('id',g).single());if(gr.visibility!=='public')return;const url=new URL(location.pathname,location.origin);url.searchParams.set('group',g);if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(url.href);toast('Havola nusxalandi');return;}catch{}}dialog('Guruh havolasi','<input class="field" readonly value="'+esc(url.href)+'">');return;}
 if(act==='polls')return polls(g);
 if(act==='poll-new')return pollNew(g);
 if(!valid(id))return;
 if(act==='vote'){const choice=Number(b.dataset.choice);if(!Number.isInteger(choice)||choice<1||choice>6)return;check(await DB.from('mw25_poll_votes').upsert({poll_id:id,group_id:g,user_id:uid(),choice},{onConflict:'poll_id,user_id'}));await polls(g);}
 if(act==='poll-delete'&&await mwConfirm('So‘rovnoma o‘chirilsinmi?')){check(await DB.from('mw25_polls').delete().eq('id',id).eq('group_id',g));await polls(g);}
 })().catch(err=>toast(err.message||'Xatolik')).finally(()=>busy.delete(b));
},true);
document.addEventListener('submit',ev=>{
 const form=ev.target;if(!['mw25PollForm','mw25CoverForm'].includes(form.id))return;
 ev.preventDefault();ev.stopImmediatePropagation();if(busy.has(form))return;busy.add(form);const b=form.querySelector('[type="submit"]');b.disabled=true;const prior=b.innerHTML;if(form.id==='mw25CoverForm'){coverError(form,'');b.textContent='Saqlanmoqda…';}
 (async()=>{const data=new FormData(form);if(form.id==='mw25CoverForm')return saveCover(form);const g=form.dataset.group,question=String(data.get('question')||'').trim(),options=data.getAll('option').map(x=>String(x).trim()).filter(Boolean);if(!valid(g)||!uid()||!question||options.length<2||new Set(options).size!==options.length)throw Error('Savol va kamida ikkita turli variant yozing');check(await DB.from('mw25_polls').insert({group_id:g,creator_id:uid(),question,options}));await polls(g);})().catch(err=>{if(form.id==='mw25CoverForm')coverError(form,err.message||'Muqova saqlanmadi.');else toast(err.message||'Xatolik');}).finally(()=>{busy.delete(form);b.innerHTML=prior;b.disabled=form.id==='mw25CoverForm'&&!coverFiles.get(form)?.blob;});
},true);
return {polls};
})();
