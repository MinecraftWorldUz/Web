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
async function coverEdit(){
 if(!requireUser()||S.profileId!==uid())return;
 dialog('Profil muqovasi','<form id="mw25CoverForm" class="mw25-poll-form"><p class="muted">Muqova profilingizda ochiq ko‘rinadi.</p><input type="file" class="field" name="cover" accept="image/jpeg,image/png,image/webp" required><button type="submit" class="btn">Saqlash</button><button type="button" class="btn ghost" data-mw25="cover-remove">'+ico('trash',18)+' Muqovani olib tashlash</button></form>');
}
async function saveCover(file){
 const user=uid();if(!user||!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('JPG, PNG yoki WebP, 8 MB gacha tanlang');
 const bmp=await createImageBitmap(file);let blob;
 try{const scale=Math.min(1,1200/bmp.width,600/bmp.height),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',.8));}finally{bmp.close();}
 if(!blob||uid()!==user)throw Error('Rasmni tayyorlab bo‘lmadi');
 const path=user+'/cover-'+crypto.randomUUID()+'.webp';check(await DB.storage.from('avatars').upload(path,blob,{contentType:'image/webp'}));
 if(uid()!==user)return;
 const old=check(await DB.from('profiles').select('mw25_cover_path').eq('id',user).single())?.mw25_cover_path;
 check(await DB.from('profiles').update({mw25_cover_path:path}).eq('id',user));
 if(old?.startsWith(user+'/cover-'))await DB.storage.from('avatars').remove([old]);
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
 ev.preventDefault();ev.stopImmediatePropagation();if(busy.has(form))return;busy.add(form);const b=form.querySelector('[type="submit"]');b.disabled=true;
 (async()=>{const data=new FormData(form);if(form.id==='mw25CoverForm')return saveCover(data.get('cover'));const g=form.dataset.group,question=String(data.get('question')||'').trim(),options=data.getAll('option').map(x=>String(x).trim()).filter(Boolean);if(!valid(g)||!uid()||!question||options.length<2||new Set(options).size!==options.length)throw Error('Savol va kamida ikkita turli variant yozing');check(await DB.from('mw25_polls').insert({group_id:g,creator_id:uid(),question,options}));await polls(g);})().catch(err=>toast(err.message||'Xatolik')).finally(()=>{busy.delete(form);b.disabled=false;});
},true);
return {polls};
})();
