/* Minecraft World 2.4: account security, unified search, ratings and safety. */
window.MW24=(()=>{
'use strict';
const uid=()=>S.u?.id;
const esc=v=>e(String(v??''));
const q=(s,root=document)=>root.querySelector(s);
const read=r=>{if(r.error)throw r.error;return r.data;};
const fmt=t=>t?new Date(t).toLocaleString('uz-UZ'):'—';

const glyphs={'open-mod':'package','open-person':'user','open-group':'users','sessions':'device','safety':'shield','unblock':'block','signout-others':'logout'};
const menuRow=(action,label,attrs='',glyph=glyphs[action]||'arrow')=>'<button type="button" class="mw24-menu-row" data-mw24="'+action+'" '+attrs+'><span class="mw24-menu-icon">'+ico(glyph,21)+'</span><span>'+esc(label)+'</span><span class="mw24-chevron">'+ico('back',17)+'</span></button>';
const button=(action,label,attrs='')=>['unblock','signout-others'].includes(action)?'<button type="button" class="mw24-icon-action" data-mw24="'+action+'" '+attrs+' aria-label="'+esc(label)+'" title="'+esc(label)+'">'+ico(glyphs[action],21)+'</button>':menuRow(action,label,attrs);
async function privacy(){
 if(!requireUser())return;const user=uid();
 dialog('Maxfiylik va xavfsizlik','<div class="settings-stack"><div class="mw24-menu">'+menuRow('sessions','Faol qurilmalar')+menuRow('safety','Bloklanganlar va shikoyatlar')+'</div><h3>Ruxsatlar</h3><div id="mw24PrivacyPerm" class="settings-row"><p class="muted">Yuklanmoqda...</p></div></div>');
 const holder=q('#mw24PrivacyPerm');
 try{
 const data=read(await DB.from('mw_chat_settings').select('require_group_approval,discoverable,show_activity,share_typing,share_read_receipts').eq('user_id',user).maybeSingle());
 if(!holder?.isConnected||uid()!==user)return;
 holder.innerHTML='<label class="mw-setting-line"><span class="mw24-menu-icon">'+ico('users',21)+'</span><span class="mw-setting-copy"><strong>Guruhga qo‘shish ruxsati</strong><small>Yoqilsa, avval sizdan ruxsat so‘raladi.</small></span><input class="mw-setting-toggle" type="checkbox" role="switch" id="mwGroupApprovalSetting" '+(data?.require_group_approval!==false?'checked':'')+'></label>'+[['discoverable','Qidiruvda ko‘rinish',data?.discoverable!==false],['show_activity','Onlayn holatini ko‘rsatish',data?.show_activity===true],['share_typing','Yozmoqda holatini ko‘rsatish',data?.share_typing===true],['share_read_receipts','Shaxsiy chatda o‘qilganlik belgisi',data?.share_read_receipts!==false]].map(([field,label,on])=>'<label class="mw-setting-line mw25-setting"><span class="mw24-menu-icon">'+ico(field==='discoverable'?'eye':'shield',20)+'</span><span class="mw-setting-copy"><strong>'+esc(label)+'</strong><small>'+(field==='discoverable'?'Akkaunt qidiruvi':field==='share_read_receipts'?'Shaxsiy suhbatlar uchun':'Faqat o‘zaro obuna bo‘lganlar uchun')+'</small></span><input class="mw-setting-toggle" type="checkbox" role="switch" data-mw25-privacy="'+field+'" '+(on?'checked':'')+'></label>').join('');
 }catch(err){if(holder?.isConnected)holder.textContent='Ruxsatlarni yuklab bo‘lmadi.';}
}

document.addEventListener('change',async ev=>{const b=ev.target,field=b.dataset.mw25Privacy,user=uid();if(!user||!['discoverable','show_activity','share_typing','share_read_receipts'].includes(field))return;const value=b.checked;b.disabled=true;try{read(await DB.from('mw_chat_settings').upsert({user_id:user,[field]:value},{onConflict:'user_id'}));toast('Sozlama saqlandi');}catch(err){b.checked=!value;toast(err.message||'Xatolik');}finally{b.disabled=false;}});
const safeId=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v||'');
let searchSeq=0,searchTimer=0;
async function sessions(){
 if(!requireUser())return;const user=uid();
 dialog('Faol qurilmalar','<div id="mw24Sessions" class="settings-stack">Yuklanmoqda...</div>');
 const holder=q('#mw24Sessions');const rows=read(await DB.rpc('mw24_sessions'));
 if(!holder?.isConnected||uid()!==user)return;
 const name=s=>/Android/i.test(s)?'Android':/iPhone|iPad/i.test(s)?'iPhone / iPad':/Windows/i.test(s)?'Windows':/Macintosh/i.test(s)?'Mac':/Linux/i.test(s)?'Linux':'Noma’lum qurilma';
 holder.innerHTML=(rows||[]).map(r=>'<div class="settings-row"><b>'+esc(name(r.device))+(r.is_current?' · Joriy qurilma':'')+'</b><small>Kirgan: '+esc(fmt(r.created_at))+'</small><small>Seans yangilangan: '+esc(fmt(r.last_active))+'</small></div>').join('')+
 '<p class="muted mini">Boshqa seanslar yopilgach, eski kirish tokenlari muddati tugaguncha ishlashi mumkin.</p><div class="mw24-inline-action"><span>Boshqa seanslarni yopish</span>'+button('signout-others','Boshqa barcha seanslarni yopish')+'</div>';
}
async function signoutOthers(){
 if(!requireUser()||!await mwConfirm('Boshqa barcha qurilmalardagi akkaunt seanslari yopilsinmi?'))return;
 read(await DB.auth.signOut({scope:'others'}));toast('Boshqa seanslar yopildi');await sessions();
}
async function safety(){
 if(!requireUser())return;const user=uid();
 dialog('Xavfsizlik va shikoyatlar','<div id="mw24Safety" class="settings-stack">Yuklanmoqda...</div>');
 const holder=q('#mw24Safety');
 const [blocks,reports]=await Promise.all([DB.from('blocks').select('blocked_id').eq('blocker_id',user).limit(100),DB.from('reports').select('target_kind,status,created_at').eq('reporter_id',user).order('created_at',{ascending:false}).limit(30)]);
 const list=read(blocks)||[],history=read(reports)||[];
 const people=list.length?read(await DB.from('profiles').select('id,username,display_name').in('id',list.map(x=>x.blocked_id))):[];
 if(!holder?.isConnected||uid()!==user)return;
 const map=new Map(people.map(p=>[p.id,p]));
 holder.innerHTML='<h3>Bloklangan akkauntlar</h3>'+(list.map(x=>'<div class="settings-row mw24-inline-action"><b>'+esc(map.get(x.blocked_id)?.display_name||map.get(x.blocked_id)?.username||'Akkaunt')+'</b>'+button('unblock','Blokdan chiqarish','data-id="'+esc(x.blocked_id)+'"')+'</div>').join('')||'<p class="muted">Bloklangan akkaunt yo‘q.</p>')+'<h3>Shikoyatlarim</h3>'+(history.map(x=>'<div class="settings-row"><b>'+esc(x.target_kind)+' · '+(x.status==='resolved'?'Ko‘rib chiqilgan':'Tekshiruvda')+'</b><small>'+esc(fmt(x.created_at))+'</small></div>').join('')||'<p class="muted">Shikoyatlar yo‘q.</p>');
}
async function block(id){
 if(!requireUser()||!safeId(id)||id===uid())return;const user=uid();
 const exists=read(await DB.from('blocks').select('blocked_id').eq('blocker_id',user).eq('blocked_id',id).maybeSingle());
 if(exists){if(!await mwConfirm('Bu akkauntni blokdan chiqarasizmi?'))return;read(await DB.from('blocks').delete().eq('blocker_id',user).eq('blocked_id',id));toast('Blokdan chiqarildi');}
 else {if(!await mwConfirm('Bu akkauntni bloklaysizmi? U sizga shaxsiy xabar yubora olmaydi.'))return;read(await DB.from('blocks').upsert({blocker_id:user,blocked_id:id},{onConflict:'blocker_id,blocked_id',ignoreDuplicates:true}));toast('Akkaunt bloklandi');}
}
function search(){
 dialog('Umumiy qidiruv','<div class="mw24-search-shell"><label class="mw24-search-input" for="mw24Search"><span class="mw24-search-glyph"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></span><input id="mw24Search" type="search" maxlength="60" autocomplete="off" placeholder="Mod, akkaunt yoki guruh"><button type="button" data-mw24="clear-search" aria-label="Qidiruvni tozalash" hidden>'+ico('x',19)+'</button></label><div id="mw24SearchResults" aria-live="polite"><div class="mw24-search-empty">'+ico('package',30)+'<span>Modlar, akkauntlar va ommaviy guruhlarni toping.</span></div></div></div>');
 q('#mw24Search')?.focus();
}
const searchPhoto=(url,glyph,kind)=>'<span class="mw24-result-photo '+kind+'">'+(url?'<img src="'+esc(url)+'" alt="" loading="lazy" decoding="async">':ico(glyph,26))+'</span>';
const searchRow=(act,id,photo,title,sub,extra='')=>'<button type="button" class="mw24-result" data-mw24="'+act+'" data-id="'+esc(id)+'">'+photo+'<span class="mw24-result-copy"><span class="mw24-result-title">'+title+'</span><span class="mw24-result-meta">'+sub+'</span>'+extra+'</span><span class="mw24-result-arrow">'+ico('back',17)+'</span></button>';
const searchSection=(name,glyph,items,empty='Topilmadi')=>'<section class="mw24-result-section"><h3>'+ico(glyph,19)+'<span>'+name+'</span><small>'+items.length+'</small></h3><div class="mw24-result-list">'+(items.join('')||'<p class="mw24-result-empty">'+esc(empty)+'</p>')+'</div></section>';
async function searchNow(input){
 const seq=++searchSeq,holder=q('#mw24SearchResults'),user=uid();
 const raw=input.value.normalize('NFKC').trim().replace(/^@/,'').slice(0,50);
 const term=raw.replace(/[^\p{L}\p{N}_ .-]/gu,'').trim();
 if(!holder||!input.isConnected)return;
 const current=()=>seq===searchSeq&&holder.isConnected&&uid()===user;
 if(term.length<2){holder.innerHTML='<div class="mw24-search-empty">'+ico('package',30)+'<span>Kamida 2 ta belgi kiriting.</span></div>';return;}
 holder.innerHTML='<div class="mw24-search-skeleton" role="status" aria-label="Qidirilmoqda">'+Array.from({length:3},()=>'<div><i></i><span><b></b><small></small></span></div>').join('')+'</div>';
 const pattern='%'+term.replace(/_/g,'\\_')+'%';
 const [m,g,p]=await Promise.all([
 DB.rpc('mw_search_mods',{p_query:term}).limit(20),
 DB.from('mw_groups').select('id,name,username,bio,avatar_url').eq('visibility','public').or('name.ilike.'+pattern+',username.ilike.'+pattern).limit(20),
 user?DB.from('profiles').select('id,username,display_name,avatar_url,bio,verified,verified_until,banned_permanently,banned_until').or('username.ilike.'+pattern+',display_name.ilike.'+pattern).limit(30):Promise.resolve({data:[]})
 ]);
 if(!current())return;
 let profiles=p.error?[]:p.data||[];
 const mods=(m.error?[]:m.data||[]).filter(x=>x.status==='approved');
 const groups=g.error?[]:g.data||[];
 const [prefs,authors,badges]=await Promise.all([
 profiles.length?DB.from('mw_chat_settings').select('user_id,discoverable').in('user_id',profiles.map(x=>x.id)):Promise.resolve({data:[]}),
 mods.length?users(mods.map(x=>x.author_id)).catch(()=>({})):Promise.resolve({}),
 groups.length?DB.from('mw_group_badges').select('group_id,verified_until').in('group_id',groups.map(x=>x.id)):Promise.resolve({data:[]})
 ]);
 if(!current())return;
 // Fail closed on privacy setting errors; never show undiscoverable or restricted accounts.
 if(prefs.error)profiles=[];else{const hidden=new Set((prefs.data||[]).filter(x=>x.discoverable===false).map(x=>x.user_id));profiles=profiles.filter(x=>!hidden.has(x.id)&&!banned(x));}
 const verifiedGroups=new Map((badges.data||[]).map(x=>[x.group_id,x]));
 const rank=(a,b)=>{const score=x=>{const names=[x.username,x.title,x.title_uz,x.name,x.display_name].filter(Boolean).map(y=>String(y).toLowerCase()),t=term.toLowerCase();return names.includes(t)?0:names.some(y=>y.startsWith(t))?1:2;};return score(a)-score(b);};
 const desc=x=>x?'<span class="mw24-result-bio">'+esc(String(x).slice(0,100))+'</span>':'';
 const modRows=mods.sort(rank).map(x=>{const author=authors[x.author_id];return searchRow('open-mod',x.id,searchPhoto(cover(x.cover_path),'package','mod'),esc(localModTitle(x)),esc([categoryName(x.category),x.game_version].filter(Boolean).join(' · ')),author?'<span class="mw24-result-bio">@'+esc(author.username)+tick(author)+'</span>':'');});
 const personRows=profiles.sort(rank).map(x=>searchRow('open-person',x.id,searchPhoto(x.avatar_url,'user','person'),esc(x.display_name||x.username)+tick(x),'@'+esc(x.username),desc(x.bio)));
 const groupRows=groups.sort(rank).map(x=>{const badge=verifiedGroups.get(x.id);return searchRow('open-group',x.id,searchPhoto(x.avatar_url,'users','group'),esc(x.name)+(badge?tick({verified:true,verified_until:badge.verified_until}):''),'@'+esc(x.username||'')+' · Ommaviy guruh',desc(x.bio));});
 holder.innerHTML=searchSection('Modlar','package',modRows,m.error?'Yuklab bo‘lmadi':'Mod topilmadi')+searchSection('Akkauntlar','user',personRows,!user?'Akkauntlarni qidirish uchun kiring.':p.error||prefs.error?'Yuklab bo‘lmadi':'Akkaunt topilmadi')+searchSection('Ommaviy guruhlar','users',groupRows,g.error?'Yuklab bo‘lmadi':'Guruh topilmadi');
}
async function history(id){
 const box=q('#mw25History');if(!box||box.dataset.id!==id)return;
 const result=await DB.from('mw25_mod_history').select('title,game_version,recorded_at').eq('mod_id',id).order('recorded_at',{ascending:false}).limit(20);
 if(!box.isConnected)return;if(result.error){box.textContent='Tarixni yuklab bo‘lmadi.';return;}
 box.innerHTML=(result.data||[]).map(x=>'<div class="mw25-history-row"><span>'+ico('clock',17)+'</span><div><b>'+esc(x.title)+'</b><small>'+esc(x.game_version||'')+' · '+esc(fmt(x.recorded_at))+'</small></div></div>').join('')||'<p class="muted">Hali tarix yo‘q.</p>';
}
async function cacheSettings(){
 dialog('Xotira boshqaruvi','<div id="mw25Cache" class="settings-stack"><p>Yuklanmoqda...</p></div>');const box=q('#mw25Cache');
 let size=0;try{const x=await navigator.storage?.estimate?.();size=x?.usage||0;}catch{}
 if(!box?.isConnected)return;
 box.innerHTML='<div class="settings-row"><b>Saytning taxminiy xotirasi</b><strong>'+esc((size/1048576).toFixed(1))+' MB</strong></div>'+menuRow('cache-clear','Vaqtinchalik keshni tozalash','','trash')+'<small>Yuklangan media qurilmadan tozalanadi. Akkaunt, serverdagi xabarlar va qoralamalar o‘chirilmaydi.</small>';
}
async function cacheClear(){
 if(!await mwConfirm('Faqat vaqtinchalik sayt keshini tozalaysizmi?'))return;
 if('caches' in window)for(const key of await caches.keys())if(key.startsWith('mw-public-shell-'))await caches.delete(key);
 try{for(const key of Object.keys(localStorage))if(key.startsWith('mw_profile_v6:')||key.startsWith('mw_profile_cache_v5:'))localStorage.removeItem(key);}catch{}await window.MWV11?.clearLocalMedia?.();invalidateProfileData();toast('Vaqtinchalik kesh tozalandi');await cacheSettings();
}
async function ratings(id){
 if(!safeId(id))return;const holder=q('#mw24Rating');if(!holder||holder.dataset.id!==id)return;const user=uid();
 const [sum,own]=await Promise.all([DB.rpc('mw24_rating_summary',{p_mod:id}),user?DB.from('mw24_mod_ratings').select('stars').eq('mod_id',id).eq('user_id',user).maybeSingle():Promise.resolve({data:null})]);
 if(!holder.isConnected||uid()!==user)return;
 const stats=read(sum)?.[0],mine=read(own)?.stars||0;
 holder.innerHTML='<h3>Mod bahosi</h3><p class="muted">'+(stats?.total?esc(stats.average)+' / 5 · '+esc(stats.total)+' ta baho':'Hali baho berilmagan')+'</p><div class="mw24-stars" role="group" aria-label="1 dan 5 gacha baho">'+[1,2,3,4,5].map(n=>'<button type="button" data-mw24="rate" data-id="'+esc(id)+'" data-stars="'+n+'" aria-label="'+n+' yulduz" aria-pressed="'+(mine===n)+'" class="'+(n<=mine?'selected':'')+'">★</button>').join('')+'</div><small class="muted">'+(mine?'Bahoyingiz: '+mine:'Baholash uchun yulduz tanlang')+'</small>';
}
async function rate(id,n){
 if(!requireUser()||!safeId(id)||!Number.isInteger(n)||n<1||n>5)return;
 read(await DB.from('mw24_mod_ratings').upsert({mod_id:id,user_id:uid(),stars:n,updated_at:new Date().toISOString()},{onConflict:'mod_id,user_id'}));await ratings(id);toast('Baho saqlandi');
}
async function stats(){
 if(!S.me?.is_admin||S.me.username!=='admin')return;
 const holder=q('#mw24Stats');if(!holder)return;holder.textContent='Yuklanmoqda...';
 try{const x=read(await DB.rpc('mw24_stats'));if(!holder.isConnected)return;
 holder.innerHTML=[['Akkauntlar',x.users],['24 soatda faol',x.active24h],['Yuklab olishlar',x.downloads],['Tasdiqlangan modlar',x.mods],['Ochiq shikoyatlar',x.reports],['Bugungi brauzer xatolari',x.errors24h]].map(([k,v])=>'<div class="mw24-stat"><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('');}catch(err){if(holder.isConnected)holder.textContent='Statistikani yuklab bo‘lmadi.';}
}
const seen=new Map();let logged=0;
function log(kind){
 if(!uid()||logged>=5||Date.now()-(seen.get(kind)||0)<60000)return;
 seen.set(kind,Date.now());logged++;
 // Send only coarse event categories, never URLs, stack traces, user messages or tokens.
 DB.rpc('mw24_log',{p_kind:kind}).then(()=>{},()=>{});
}
window.addEventListener('error',ev=>log(ev.target===window?'script':'resource'),true);
window.addEventListener('unhandledrejection',()=>log('promise'));
document.addEventListener('input',ev=>{if(ev.target.id!=='mw24Search')return;const clear=q('[data-mw24="clear-search"]');if(clear)clear.hidden=!ev.target.value;searchSeq++;clearTimeout(searchTimer);const input=ev.target;searchTimer=setTimeout(()=>searchNow(input).catch(()=>{const h=q('#mw24SearchResults');if(h&&input.isConnected)h.textContent='Qidiruvda xatolik. Qayta urinib ko‘ring.';}),320);});
const activeActions=new WeakSet();
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-mw24]');if(!b)return;ev.preventDefault();ev.stopPropagation();const {mw24:act,id,stars}=b.dataset;
 if(b.disabled||activeActions.has(b))return;
 activeActions.add(b);
 const navigation=['privacy','sessions','safety','search','open-mod','open-person','open-group','clear-search'].includes(act);
 if(!navigation)b.disabled=true;
 const work=async()=>{
 if(act==='cache')return cacheSettings();if(act==='cache-clear')return cacheClear();if(act==='privacy')return privacy();if(act==='sessions')return sessions();if(act==='signout-others')return signoutOthers();
 if(act==='safety')return safety();if(act==='block')return block(id);
 if(act==='unblock'){await block(id);return safety();}
 if(act==='clear-search'){const input=q('#mw24Search');if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}return;}
 if(act==='search')return search();if(act==='rate')return rate(id,Number(stars));
 if(act==='open-mod'&&safeId(id))return openMod(id);
 if(act==='open-person'&&safeId(id)){close();return go('profile',id);}
 if(act==='open-group'&&safeId(id)&&requireUser()){close();await go('chat');S.mw11MobileOpen=true;return window.MWChat.openGroup(id);}
 };
 work().catch(err=>toast(err.message||'Xatolik')).finally(()=>{activeActions.delete(b);b.disabled=false;});
},true);
return {ratings,stats,search,safety,sessions,privacy,history};
})();
