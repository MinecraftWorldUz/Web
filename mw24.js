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
 const data=read(await DB.from('mw_chat_settings').select('require_group_approval').eq('user_id',user).maybeSingle());
 if(!holder?.isConnected||uid()!==user)return;
 holder.innerHTML='<label class="mw-setting-line"><span class="mw24-menu-icon">'+ico('users',21)+'</span><span class="mw-setting-copy"><strong>Guruhga qo‘shish ruxsati</strong><small>Yoqilsa, avval sizdan ruxsat so‘raladi.</small></span><input class="mw-setting-toggle" type="checkbox" role="switch" id="mwGroupApprovalSetting" '+(data?.require_group_approval!==false?'checked':'')+'></label>';
 }catch(err){if(holder?.isConnected)holder.textContent='Ruxsatlarni yuklab bo‘lmadi.';}
}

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
 dialog('Umumiy qidiruv','<input id="mw24Search" type="search" class="field" maxlength="60" placeholder="Mod, ism, @username yoki guruh"><div id="mw24SearchResults" class="settings-stack"><p class="muted">Kamida 2 ta belgi kiriting.</p></div>');q('#mw24Search')?.focus();
}
async function searchNow(input){
 const seq=++searchSeq,holder=q('#mw24SearchResults'),user=uid();
 const raw=input.value.normalize('NFKC').trim().replace(/^@/,'').slice(0,50);
 const term=raw.replace(/[^\p{L}\p{N}_ .-]/gu,'').trim(); 
 if(!holder)return;if(term.length<2){holder.textContent='Kamida 2 ta belgi kiriting.';return;}
 holder.textContent='Qidirilmoqda...';
 const pattern='%'+term.replace(/_/g,'\\_')+'%';
 const [m,g,p]=await Promise.all([
 DB.rpc('mw_search_mods',{p_query:term}).limit(20),
 DB.from('mw_groups').select('id,name,username').eq('visibility','public').or('name.ilike.'+pattern+',username.ilike.'+pattern).limit(20),
 user?DB.from('profiles').select('id,username,display_name').or('username.ilike.'+pattern+',display_name.ilike.'+pattern).limit(30):Promise.resolve({data:[]})
 ]);
 let profiles=read(p)||[];
 if(profiles.length){const prefs=read(await DB.from('mw_chat_settings').select('user_id,discoverable').in('user_id',profiles.map(x=>x.id)));const hidden=new Set((prefs||[]).filter(x=>x.discoverable===false).map(x=>x.user_id));profiles=profiles.filter(x=>!hidden.has(x.id));}
 if(seq!==searchSeq||!holder.isConnected||uid()!==user)return;
 const mods=(read(m)||[]).filter(x=>x.status==='approved');
 const groups=read(g)||[];
 const rank=(a,b)=>{const score=x=>String(x.username||x.title||x.name||'').toLowerCase()===term.toLowerCase()?0:1;return score(a)-score(b);};
 const rows=(title,list,act,label)=>'<h3>'+title+'</h3>'+(list.sort(rank).map(x=>button(act,label(x),'data-id="'+esc(x.id)+'"')).join('')||'<p class="muted">Topilmadi</p>');
 holder.innerHTML=rows('Modlar',mods,'open-mod',x=>x.title_uz||x.title)+rows('Akkauntlar',profiles,'open-person',x=>(x.display_name||x.username)+' · @'+x.username)+(!user?'<p class="muted">Akkauntlarni qidirish uchun kiring.</p>':'')+rows('Ommaviy guruhlar',groups,'open-group',x=>x.name+' · @'+(x.username||''));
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
document.addEventListener('input',ev=>{if(ev.target.id!=='mw24Search')return;searchSeq++;clearTimeout(searchTimer);const input=ev.target;searchTimer=setTimeout(()=>searchNow(input).catch(()=>{const h=q('#mw24SearchResults');if(h&&input.isConnected)h.textContent='Qidiruvda xatolik. Qayta urinib ko‘ring.';}),320);});
const activeActions=new WeakSet();
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-mw24]');if(!b)return;ev.preventDefault();ev.stopPropagation();const {mw24:act,id,stars}=b.dataset;
 if(b.disabled||activeActions.has(b))return;
 activeActions.add(b);
 const navigation=['privacy','sessions','safety','search','open-mod','open-person','open-group'].includes(act);
 if(!navigation)b.disabled=true;
 const work=async()=>{
 if(act==='privacy')return privacy();if(act==='sessions')return sessions();if(act==='signout-others')return signoutOthers();
 if(act==='safety')return safety();if(act==='block')return block(id);
 if(act==='unblock'){await block(id);return safety();}
 if(act==='search')return search();if(act==='rate')return rate(id,Number(stars));
 if(act==='open-mod'&&safeId(id))return openMod(id);
 if(act==='open-person'&&safeId(id)){close();return go('profile',id);}
 if(act==='open-group'&&safeId(id)&&requireUser()){close();await go('chat');S.mw11MobileOpen=true;return window.MWChat.openGroup(id);}
 };
 work().catch(err=>toast(err.message||'Xatolik')).finally(()=>{activeActions.delete(b);b.disabled=false;});
},true);
return {ratings,stats,search,safety,sessions,privacy};
})();
