/* Minecraft World — authenticated chat groups integration.
   This file is loaded only by production index.html and uses its existing DB, S, $, e, avatar, label, dialog, go helpers. */
window.MWChat=(()=>{
 const C={groups:[],last:{},preview:{},members:[],selected:[],selectedNames:new Map(),group:null,badges:new Set(),activeId:null,queryTimer:null,userId:null,channel:null,personQuery:'',memberQuery:'',personOffset:0,memberOffset:0};
 const escape=e,icon=ico;
 async function load(){
  if(!S.u||S.page!=='chat')return;
  const uid=S.u.id;
  if(C.userId!==uid){
   if(C.channel)DB.removeChannel(C.channel);
   C.userId=uid;C.groups=[];C.last={};C.preview={};C.badges=new Set();
   C.channel=DB.channel('mw-groups-'+uid)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'mw_group_messages'},payload=>{
     if(S.u?.id!==uid)return;
     const g=payload.new.group_id;
     if(!C.groups.some(x=>x.id===g)&&S.chatId!=='g:'+g)return;
     C.last[g]=new Date(payload.new.created_at).getTime();
     C.preview[g]=String(payload.new.body||'').slice(0,65);
     renderGroups();
     if(S.page==='chat'&&S.chatId==='g:'+g&&payload.new.sender_id!==uid){
       const m=payload.new;users([m.sender_id]).then(people=>{
         if(S.u?.id!==uid||S.page!=='chat'||S.chatId!=='g:'+g||!$('#conversation #mwGroupMessage'))return;
         window.MWV11?.appendDated?.(m,groupBubble(m,people[m.sender_id],[m]));
         window.MWV11?.afterRender?.([m],'group');window.MWV11?.markRead?.('g:'+g).catch(console.warn);
       }).catch(console.warn);
     }
    })
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'mw_group_members',filter:`user_id=eq.${uid}`},()=>{
      if(S.u?.id!==uid)return;
      load().catch(console.warn);
    })
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'mw_group_members',filter:`user_id=eq.${uid}`},()=>{
      if(S.u?.id!==uid)return;
      load().catch(console.warn);
    })
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'mw_group_join_requests'},payload=>{
      if(S.u?.id!==uid||!C.groups.some(g=>g.id===payload.new.group_id&&g.owner_id===uid))return;
      if(S.page==='chat')toast('Guruhga qo‘shilish so‘rovi keldi');
      load().catch(console.warn);
    }).subscribe();
  }
  const member=check(await DB.from('mw_group_members').select('group_id').eq('user_id',uid));
  const ids=member.map(m=>m.group_id);
  const [groups,recent,badgeRows]=await Promise.all([
   ids.length?DB.from('mw_groups').select('*').in('id',ids):Promise.resolve({data:[],error:null}),
   ids.length?DB.rpc('mw21_group_inbox'):Promise.resolve({data:[],error:null}),
   ids.length?DB.from('mw_group_badges').select('group_id,verified_until').in('group_id',ids):Promise.resolve({data:[],error:null})
  ]);
  check(groups);check(recent);
  if(S.u?.id!==uid||S.page!=='chat')return;
  C.groups=groups.data;
  if(!badgeRows.error)C.badges=new Set((badgeRows.data||[]).filter(row=>!row.verified_until||new Date(row.verified_until)>new Date()).map(row=>row.group_id));
  C.last={};C.preview={};
  for(const m of recent.data)if(!C.last[m.group_id]){C.last[m.group_id]=new Date(m.created_at).getTime();C.preview[m.group_id]=String(m.body||'').slice(0,65)}
  renderGroups();
 }
 function renderGroups(){
  const rows=$('#chatRows');
  if(!rows||S.page!=='chat')return;
  rows.querySelectorAll('.mw-group-item').forEach(node=>node.remove());
  if(C.userId!==S.u?.id)return;
  for(const g of C.groups){
   const html='<button type="button" class="chat-peer mw-group-item '+(S.chatId==='g:'+g.id?'active':'')+'" data-mw="open" data-id="'+escape(g.id)+'">'+
    '<span class="account-avatar">'+(g.avatar_url?'<img class="av" src="'+escape(g.avatar_url)+'" alt="">':icon('users',25))+'</span>'+
    '<span class="peer-text"><b>'+escape(g.name)+tick({verified:C.badges.has(g.id)})+'</b><small>'+escape(C.preview[g.id]||('@'+(g.username||'maxfiy')))+'</small></span></button>';
   rows.insertAdjacentHTML('beforeend',html);
  }
  // Keep world, direct and group threads together; newest activity first.
  const entries=[...rows.querySelectorAll('.chat-peer')];
  entries.sort((a,b)=>{
   const date=x=>x.classList.contains('mw-group-item')?(C.last[x.dataset.id]||0):
    x.dataset.id==='world'?S.mwWorldTime||0:S.mwDirectTimes?.[x.dataset.id]||0;
   return date(b)-date(a);
  });
  const previous=[...rows.querySelectorAll('.chat-peer')];
  if(entries.some((node,i)=>node!==previous[i]))entries.forEach(node=>rows.append(node));
  window.MWV11?.decorateInbox?.();
 }
 const memberPreview=p=>{
 const status=C.memberLocked?.get(p.id);
 return '<label class="mw-member-option mw-group-pick-person'+(status?' mw-member-locked':'')+'">'+avatar(p)+'<span class="mw-group-pick-copy"><b>'+escape(p.display_name||p.username)+tick(p)+'</b><small>@'+escape(p.username)+(status?' · '+status:'')+'</small></span>'+
 '<input type="checkbox" class="mw-check-member" value="'+escape(p.id)+'" '+(status?'checked disabled':C.selected.includes(p.id)?'checked':'')+'></label>';
 };
 function newChat(){
  if(!S.u)return;
  dialog(S.lang==='ru'?'Новое сообщение':S.lang==='en'?'New message':'Yangi xabar','<button class="btn" data-mw="new-group">'+icon('users',19)+' '+(S.lang==='ru'?'Создать группу':S.lang==='en'?'Create group':'Guruh yaratish')+'</button>'+
   '<div class="formgroup"><input class="field" id="mwPersonSearch" placeholder="'+(S.lang==='ru'?'Поиск всех публичных пользователей':S.lang==='en'?'Search public accounts':'Barcha ommaviy akkauntlarni qidirish')+'"></div>'+
   '<div id="mwPersonResults" class="mw-member-list"></div>'+
   '<h3 class="mw-public-groups-title">Ommaviy guruhlar</h3>'+
   '<div id="mwPublicGroups" class="mw-member-list"></div>');
  searchPeople('');
 }

 async function searchPeople(q,forGroup=false,append=false){
  if(!S.u)return;
  const term=String(q||'').trim().replace(/^@/,'').replace(/[%*,()]/g,'').slice(0,30);
  const target=$(forGroup?'#mwMemberResults':'#mwPersonResults');
  if(!target)return;
  const key=forGroup?'member':'person';
  if(!append){
    C[key+'Query']=term;
    C[key+'Offset']=0;
  }
  const offset=C[key+'Offset']||0;
  const uid=S.u.id;
  let contacts=null;
  if(!forGroup&&!term){const f=check(await DB.from('follows').select('follower_id,following_id').or('follower_id.eq.'+uid+',following_id.eq.'+uid));contacts=[...new Set(f.map(x=>x.follower_id===uid?x.following_id:x.follower_id))];if(!contacts.length){target.innerHTML='<p class="muted">Obunalar yo‘q. Username orqali qidiring.</p>';await searchPublicGroups(term);return;}}
  if(forGroup){
   const gid=C.group?.id;
   const [fr,mr,ir]=await Promise.all([DB.from('follows').select('follower_id').eq('following_id',uid),gid?DB.from('mw_group_members').select('user_id').eq('group_id',gid):Promise.resolve({data:[]}),gid?DB.from('mw_group_invitations').select('recipient_id').eq('group_id',gid).eq('status','pending'):Promise.resolve({data:[]})]);
   if(!target.isConnected||C[key+'Query']!==term)return;
   const f=check(fr);C.memberLocked=new Map(check(ir).map(x=>[x.recipient_id,'So‘rov yuborilgan']));for(const m of check(mr))C.memberLocked.set(m.user_id,'Qo‘shilgan');
   C.selected=C.selected.filter(id=>!C.memberLocked.has(id));
   const followerIds=f.map(x=>x.follower_id);
   C.memberFollowers=new Set(followerIds);
   const verified=!!S.me?.verified&&(!S.me.verified_until||new Date(S.me.verified_until)>new Date());
   {contacts=followerIds;if(!contacts.length){target.innerHTML='<p class="muted">Obunachilar yo‘q'+(verified?' · Taklif uchun username qidiring':'')+'</p>';return;}}
  }
  let req=DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until')
     .neq('id',S.u.id).order('username',{ascending:true}).range(offset,offset+49);
  if(contacts)req=req.in('id',contacts);
  if(term)req=req.or('username.ilike.%'+term+'%,display_name.ilike.%'+term+'%');
  const all=check(await req);
  if(C[key+'Query']!==term||!target.isConnected)return;
  const settings=all.length?check(await DB.from('mw_chat_settings')
    .select('user_id,discoverable').in('user_id',all.map(p=>p.id))):[];
  const hidden=new Set(settings.filter(p=>p.discoverable===false).map(p=>p.user_id));
  const visible=all.filter(p=>!hidden.has(p.id)||(S.chatPeers||[]).includes(p.id));
  if(forGroup)C.members=append?[...C.members,...visible]:visible;
  const cards=forGroup?visible.map(memberPreview).join(''):
    visible.map(p=>'<button class="mw-member-option" data-act="chatStart" data-id="'+escape(p.id)+'">'+
    avatar(p)+'<span><b>'+escape(p.display_name||p.username)+tick(p)+'</b><small>@'+escape(p.username)+'</small></span></button>').join('');
  if(!append)target.innerHTML=cards;
  else{target.querySelector('.mw-people-more')?.remove();target.insertAdjacentHTML('beforeend',cards)}
  C[key+'Offset']=offset+all.length;
  if(all.length===50)target.insertAdjacentHTML('beforeend',
   '<button type="button" class="btn ghost mw-people-more" data-mw="more-people" data-kind="'+
      (forGroup?'members':'people')+'">Yana akkauntlarni ko‘rish</button>');
  if(!target.children.length)target.innerHTML='<p class="muted">Akkaunt topilmadi.</p>';
  if(!forGroup&&!append)await searchPublicGroups(term);
 }


 async function searchPublicGroups(q){
  const target=$('#mwPublicGroups');if(!target||!S.u)return;
  const term=String(q||'').trim().replace(/^@/,'').replace(/[%*,()]/g,'').slice(0,30);
  let req=DB.from('mw_groups').select('id,name,username,bio,avatar_url')
    .eq('visibility','public').order('created_at',{ascending:false}).limit(30);
  if(term)req=req.or('username.ilike.%'+term+'%,name.ilike.%'+term+'%');
  const groups=check(await req);
  if(!target.isConnected||String($('#mwPersonSearch')?.value||'').trim().replace(/^@/,'')!==term)return;
  target.innerHTML=groups.map(g=>'<button type="button" class="mw-member-option mw-public-group-item" data-mw="discover-group" data-id="'+escape(g.id)+'">'+
    avatar({avatar_url:g.avatar_url,username:g.name})+
    '<span><b>'+escape(g.name)+'</b><small>@'+escape(g.username||'')+
    (g.bio?' · '+escape(g.bio.slice(0,55)):'')+'</small></span></button>').join('')||
   '<p class="muted">Ommaviy guruh topilmadi.</p>';
 }
 async function discoverGroup(id){
  if(!S.u)return;
  close();S.mw11MobileOpen=true;await openGroup(id);
 }
 async function joinPublicGroup(id){
  if(!S.u)return;
  const pending=check(await DB.from('mw_group_invitations').select('id').eq('group_id',id).eq('recipient_id',S.u.id).eq('status','pending').maybeSingle());
  if(pending)check(await DB.from('mw_group_invitations').update({status:'accepted'}).eq('id',pending.id).eq('recipient_id',S.u.id));
  else check(await DB.from('mw_group_members').insert({group_id:id,user_id:S.u.id}));
  notificationCount().catch(console.warn);
  await openGroup(id);await load();
 }
 async function requestJoin(id){
  if(!S.u)return;
  const old=check(await DB.from('mw_group_join_requests').select('id,status')
    .eq('group_id',id).eq('requester_id',S.u.id).maybeSingle());
  if(old?.status==='pending'){toast('So‘rovingiz hali ko‘rib chiqilmoqda');return}
  if(old)check(await DB.from('mw_group_join_requests').delete().eq('id',old.id).eq('requester_id',S.u.id));
  check(await DB.from('mw_group_join_requests').insert({group_id:id,requester_id:S.u.id}));
  toast('Guruh egasiga qo‘shilish so‘rovi yuborildi');
  await discoverGroup(id);
 }

 function editGroup(g=null){
  if(g&&g.owner_id!==S.u?.id)throw Error('Faqat guruh egasi tahrirlay oladi');
  C.group=g;C.selected=[];C.selectedNames=new Map();C.memberLocked=new Map();
  dialog(g?'Guruhni tahrirlash':'Guruh yaratish','<form id="mwGroupForm" data-id="'+escape(g?.id||'')+'">'+
   '<div class="mw-group-top"><div class="mw-avatar-edit-stack"><label class="mw-avatar-button"><span id="mwGroupAvatarPreview" class="mw-group-avatar-preview">'+(g?.avatar_url?'<img src="'+escape(g.avatar_url)+'" alt="">':icon('users',38))+
   '</span><span class="mw-group-avatar-plus">＋</span><input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label><button type="button" id="mwRemoveGroupAvatar" class="mw-avatar-remove" '+(g?.avatar_url?'':'hidden')+'>'+icon('trash',16)+' Rasmni o‘chirish</button></div>'+
   '<div class="formgroup"><label>Guruh nomi</label><input class="field" name="name" value="'+escape(g?.name||'')+'" maxlength="48" required></div></div>'+
   '<div class="formgroup"><label>Bio</label><textarea class="field" name="bio" maxlength="280">'+escape(g?.bio||'')+'</textarea></div>'+
   '<div class="formgroup"><label>Guruh turi</label><label class="mw-switch-row"><input type="radio" name="visibility" value="public" '+(g?.visibility==='private'?'':'checked')+'> Ommaviy</label>'+
   '<label class="mw-switch-row"><input type="radio" name="visibility" value="private" '+(g?.visibility==='private'?'checked':'')+'> Maxfiy</label></div>'+
   '<div id="mwUsernameWrap" class="formgroup"><label>Guruh username</label><input class="field" id="mwGroupUsername" name="username" maxlength="25" value="'+escape(g?.username||'')+'" placeholder="minecraft_team"><small id="mwUsernameState"></small></div>'+
   '<div class="formgroup"><label>Guruhga odam qo‘shish</label><input class="field" id="mwMemberSearch" placeholder="Ism yoki @username">'+
   '<div id="mwMemberResults" class="mw-member-list"></div><small id="mwSelectedCount"></small></div>'+
   '<button class="mw-group-save" type="submit">'+icon('check',19)+' '+escape(ux('Saqlash'))+'</button>'+
   (g&&g.owner_id===S.u?.id?'<div class="mw-group-delete-zone"><button type="button" class="mw-group-delete" data-mw="delete-group" data-id="'+escape(g.id)+'">'+icon('trash',18)+' Guruhni o‘chirish</button></div>':'')+
   '</form>');
  const form=$('#mwGroupForm'),file=form.querySelector('[name="avatar"]'),remove=$('#mwRemoveGroupAvatar'),preview=$('#mwGroupAvatarPreview');
  remove.addEventListener('click',()=>{
    if(g&&g.owner_id!==S.u?.id)return;
    form.dataset.removeAvatar='1';file.value='';preview.innerHTML=icon('users',38);remove.hidden=true;
  });
  file.addEventListener('change',()=>{if(file.files?.length){form.dataset.removeAvatar='0';remove.hidden=false;}});
  visibility();
  searchPeople('',true);
  if(g?.visibility!=='private')usernameStatus().catch(console.warn);
 }
 function visibility(){const w=$('#mwUsernameWrap');if(w){w.hidden=$('#mwGroupForm [name=visibility]:checked')?.value==='private';const input=$('#mwGroupUsername');if(input)input.disabled=w.hidden;}}

 async function usernameStatus(){
  const input=$('#mwGroupUsername'),output=$('#mwUsernameState');
  if(!input||!output||input.closest('[hidden]'))return;
  const value=input.value.trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z0-9_]{5,25}$/.test(value)){
    output.textContent='5–25 belgi: a-z, 0-9 yoki _';output.className='bad';return;
  }
  output.textContent='Tekshirilmoqda…';output.className='';
  const {data,error}=await DB.rpc('mw_username_available',{candidate:value,kind:'group',editing_group:C.group?.id||null});
  if(!output.isConnected||input.value.trim().replace(/^@/,'').toLowerCase()!==value)return;
  if(error){console.warn('Username check:',error);output.textContent='Tekshirib bo‘lmadi';output.className='bad';return}
  output.textContent=data?'Username bo‘sh':'Username band';
  output.className=data?'ok':'bad';
 }

 async function saveGroup(form){
  const d=new FormData(form),name=String(d.get('name')||'').trim(),vis=String(d.get('visibility')||'public');
  let username=vis==='public'?String(d.get('username')||'').trim().replace(/^@/,'').toLowerCase():null;
  if(!name)throw Error('Guruh nomini yozing');
  if(username&&!/^[a-z0-9_]{5,25}$/.test(username))throw Error('Username noto‘g‘ri');
  if(vis==='public'&&!username)throw Error('Username kerak');
  if(vis==='public'){
   const r=await DB.rpc('mw_username_available',{candidate:username,kind:'group',editing_group:C.group?.id||null});
   check(r);
   if(!r.data)throw Error('Username band');
  }
  if(C.group&&C.group.owner_id!==S.u?.id)throw Error('Faqat guruh egasi tahrirlay oladi');
  let avatar_url=form.dataset.removeAvatar==='1'?null:(C.group?.avatar_url||null);
  const file=d.get('avatar');
  if(file?.size){
   const path=await upload('avatars',file,2097152,['image/jpeg','image/png','image/webp']);
   avatar_url=DB.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  }
  const values={name,username,visibility:vis,bio:String(d.get('bio')||'').trim(),avatar_url};
  let group;
  if(C.group)group=check(await DB.from('mw_groups').update(values).eq('id',C.group.id).eq('owner_id',S.u.id).select('*').single());
  else group=check(await DB.from('mw_groups').insert({...values,owner_id:S.u.id}).select('*').single());
  let failed=0,requested=[],joinedNow=[];
  if(C.selected.length){
   const joined=check(await DB.from('mw_group_members').select('user_id').eq('group_id',group.id));
   const hasJoined=new Set(joined.map(m=>m.user_id));
   for(const recipient_id of C.selected){
    if(hasJoined.has(recipient_id))continue;
    try{
     const existing=check(await DB.from('mw_group_invitations').select('id,status')
       .eq('group_id',group.id).eq('recipient_id',recipient_id).maybeSingle());
     if(existing?.status==='pending'){const setting=check(await DB.from('mw_chat_settings').select('require_group_approval').eq('user_id',recipient_id).maybeSingle());if(setting?.require_group_approval!==false){requested.push(C.selectedNames.get(recipient_id)||recipient_id.slice(0,7));continue;}}
     if(existing)check(await DB.from('mw_group_invitations').delete().eq('id',existing.id));
     const invitation=check(await DB.from('mw_group_invitations')
       .insert({group_id:group.id,sender_id:S.u.id,recipient_id})
       .select('status').single());
     const nick=C.selectedNames.get(recipient_id)||recipient_id.slice(0,7);
     if(invitation.status==='pending')requested.push(nick);
     else joinedNow.push(nick);
    }catch(err){console.warn('Guruh taklifi:',err);failed++}
   }
  }
  close();
  S.chatId='g:'+group.id;
  S.mw11MobileOpen=true;
  await load();
  await openGroup(group.id);
  if(requested.length)toast('@'+requested.slice(0,3).join(', @')+' — ruxsat so‘rovi yuborildi');
  else if(joinedNow.length)toast(joinedNow.length+' a’zo guruhga qo‘shildi');
  if(failed)toast(failed+' ta taklif yuborilmadi');
 }
 const groupBubble=(m,p,rows)=>m.is_join_event?'<div class="mw-join-event"><button type="button" data-act="user" data-id="'+escape(m.sender_id)+'">'+escape(p?.display_name||p?.username||'Ishtirokchi')+'</button> guruhga qo‘shildi</div>':'<div class="mw11-group-message">'+
   (m.sender_id!==S.u.id?'<span class="mw11-group-sender">'+escape(p?.display_name||p?.username||'Ishtirokchi')+'</span>':'')+
   (window.MWV11?.bubble?.(m,'group',rows)||'<div class="bubble">'+escape(m.body)+'</div>')+'</div>';
 async function openGroup(id){
  if(!S.u||S.page!=='chat')return;
  const uid=S.u.id, seq=(C.openSeq||0)+1;C.openSeq=seq;
  S.chatId='g:'+id;
  const same=C.activeId===id&&$('#conversation #msgs')&&($('#conversation #mwGroupMessage')?.dataset.id===id);
  const areaNow=$('#conversation');
  if(!same&&areaNow){
    const known=C.userId===uid?C.groups.find(g=>g.id===id):null;
    areaNow.innerHTML='<header class="chat-toolbar"><span class="mw11-group-header-avatar">'+(known?.avatar_url?'<img class="av" src="'+escape(known.avatar_url)+'" alt="">':icon('users',28))+'</span><button class="linkbtn mw11-head-name" data-mw="group-info" data-id="'+escape(id)+'"><strong>'+escape(known?.name||ux('Guruh'))+'</strong></button></header><div class="messages" id="msgs" data-mw-theme="standard"><p class="muted">'+escape(ux('Xabarlar yuklanmoqda...'))+'</p></div>';
    if(S.mw11MobileOpen)window.MWV11?.openMobileThread?.();
  }
  const messagesPromise=DB.from('mw_group_messages').select('id,sender_id,body,created_at,reply_to,edited_at,attachment_path,attachment_name,attachment_type,album_id,is_join_event').eq('group_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(65).then(r=>r);
  const [gr,mr]=await Promise.all([DB.from('mw_groups').select('*').eq('id',id).single(),DB.from('mw_group_members').select('user_id').eq('group_id',id).eq('user_id',uid).maybeSingle()]);
  const g=check(gr),member=check(mr);
  if(S.u?.id!==uid||S.page!=='chat'||S.chatId!=='g:'+id||C.openSeq!==seq)return;
  let review=false;
  if(!member&&S.me?.is_admin===true&&S.me.username==='admin'){
   const request=check(await DB.from('mw_group_badge_requests').select('id').eq('group_id',id).eq('status','pending').maybeSingle());
   review=!!request;
  }
  const invitation=!member?check(await DB.from('mw_group_invitations').select('id').eq('group_id',id).eq('recipient_id',S.u.id).eq('status','pending').maybeSingle()):null;
  if(!member&&!review&&g.visibility!=='public'&&!invitation)throw Error('Bu guruhga a’zo emassiz');
  const preview=!member&&!review;
  if(S.u?.id!==uid||S.page!=='chat'||S.chatId!=='g:'+id||C.openSeq!==seq)return;
  S.chatId='g:'+id;C.activeId=id;
  const area=$('#conversation');if(!area)return;
  if(!same||!member)area.innerHTML='<header class="chat-toolbar">'+
     '<span class="mw11-group-header-avatar">'+(g.avatar_url?'<img class="av" src="'+escape(g.avatar_url)+'" alt="">':icon('users',28))+'</span>'+
     '<button class="linkbtn mw11-head-name" data-mw="group-info" data-id="'+escape(id)+'"><strong>'+escape(g.name)+tick({verified:C.badges.has(id)})+'</strong><small>'+(g.visibility==='public'?'@'+escape(g.username||''):'Maxfiy guruh')+'</small></button>'+
     '<button type="button" class="mw11-chat-options-btn" data-v11="options" data-thread="g:'+escape(id)+'" aria-label="Guruh sozlamalari">'+icon('more-vertical',22)+'</button></header>'+
   '<div class="messages" id="msgs"></div>'+(preview?'<div class="mw-join-footer"><button type="button" class="btn" data-mw="join-public" data-id="'+escape(id)+'">Qo‘shilish</button></div>':'<form class="chat-compose" id="mwGroupMessage" data-id="'+escape(id)+'">'+
   '<input class="field" name="body" maxlength="2000" placeholder="Xabar yozing..."><button class="btn" type="submit">'+icon('send',20)+'</button></form>');
  if(!same)window.MWV11?.applyTheme?.('g:'+id).catch(console.warn);
  if(S.mw11MobileOpen)window.MWV11?.openMobileThread?.();
  renderGroups();
  if(preview&&g.visibility!=='public'){$('#msgs').innerHTML='<p class="muted mw-preview-note">Maxfiy guruh · Xabarlarni ko‘rish uchun taklifni qabul qiling.</p>';return;}
  const cacheKey=uid+'|g:'+id,prior=member?recentThreads.get(cacheKey):null;
  if(!same&&prior?.rows?.length){const cached=prior.rows,people=cachedPeople(cached.map(m=>m.sender_id));$('#msgs').innerHTML=window.MWV11?.dated?.(cached,m=>groupBubble(m,people[m.sender_id],cached))||cached.map(m=>groupBubble(m,people[m.sender_id],cached)).join('');$('#msgs').scrollTop=$('#msgs').scrollHeight;window.MWV11?.afterRender?.(cached,'group');}
  const rows=check(await messagesPromise);
  const people=cachedPeople(rows.map(m=>m.sender_id));
  const missing=[...new Set(rows.map(m=>m.sender_id))].filter(id=>!people[id]);
  if(S.u?.id!==uid||S.page!=='chat'||S.chatId!=='g:'+id||C.openSeq!==seq||!$('#msgs'))return;
  const ordered=rows.slice().reverse();
  if(member){recentThreads.set(cacheKey,{rows:ordered,at:Date.now()});while(recentThreads.size>16)recentThreads.delete(recentThreads.keys().next().value);}
  const identical=!!prior?.rows?.length&&prior.rows.length===ordered.length&&ordered.every((m,i)=>['id','body','edited_at','reply_to','attachment_path','attachment_name','attachment_type','album_id'].every(k=>m[k]===prior.rows[i][k]));
  if(!identical||!$('#msgs').children.length){
  $('#msgs').innerHTML=(window.MWV11?.dated?.(ordered,m=>groupBubble(m,people[m.sender_id],ordered))||
   ordered.map(m=>groupBubble(m,people[m.sender_id],ordered)).join(''))||'<p class="muted">Birinchi xabarni yuboring</p>';
  $('#msgs').scrollTop=$('#msgs').scrollHeight;
  window.MWV11?.afterRender?.(ordered,'group');
  }
  if(missing.length)users(missing).then(mp=>{if(S.u?.id!==uid||S.chatId!=='g:'+id||C.openSeq!==seq)return;for(const m of ordered){const node=document.querySelector('#msgs [data-v11-msg="'+m.id+'"]')?.closest('.mw11-group-message')?.querySelector('.mw11-group-sender');if(node&&mp[m.sender_id])node.textContent=mp[m.sender_id].display_name||mp[m.sender_id].username;}}).catch(console.warn);
  window.MWV11?.addThreadSearch?.();
  if(member)window.MWV11?.markRead?.('g:'+id).catch(console.warn);
 }
 async function info(id){
  const uid=S.u?.id;if(!uid)return;
  const cached=C.userId===uid?C.groups.find(g=>g.id===id):null;
  dialog('Guruh ma’lumotlari','<div id="mwGroupInfoLoading">'+(cached?'<div class="mw-group-top">'+(cached.avatar_url?'<img class="av large" src="'+escape(cached.avatar_url)+'" alt="">':icon('users',40))+'<div><h3>'+escape(cached.name)+'</h3><p>'+escape(cached.bio||'')+'</p></div></div>':'')+'<p class="muted" role="status">A’zolar va ma’lumotlar yuklanmoqda...</p></div>');
  const holder=$('#mwGroupInfoLoading');
  const alive=()=>holder?.isConnected&&S.u?.id===uid;
  try{
  const [gr,mr,br]=await Promise.all([
    DB.from('mw_groups').select('*').eq('id',id).single(),
    DB.from('mw_group_members').select('user_id').eq('group_id',id),
    DB.from('mw_group_badges').select('group_id,verified_until').eq('group_id',id).maybeSingle()
  ]);
  if(!alive())return;
  const group=check(gr),members=check(mr),badge=check(br);
  const own=group.owner_id===uid;
  const membership=members.some(m=>m.user_id===uid);
  const rolesResult=membership||own?await DB.from('mw24_group_admins').select('user_id').eq('group_id',id):{data:[]};
  if(!alive())return;
  const roles=new Set((rolesResult.data||[]).map(x=>x.user_id));
  const moderator=own||roles.has(uid);
  const certified=!!badge&&(!badge.verified_until||new Date(badge.verified_until)>new Date());
  const memberIds=members.map(x=>x.user_id);
  const [ar,pr,memberMap]=await Promise.all([
    own&&group.visibility==='public'&&!certified?DB.from('mw_group_badge_requests').select('id,status').eq('group_id',id).eq('status','pending').maybeSingle():Promise.resolve({data:null,error:null}),
    own?DB.from('mw_group_join_requests').select('id,requester_id').eq('group_id',id).eq('status','pending'):Promise.resolve({data:[],error:null}),
    users(memberIds)
  ]);
  if(!alive())return;
  const application=check(ar),pending=check(pr);
  const map={...memberMap,...cachedPeople(pending.map(x=>x.requester_id))};
  const missing=pending.map(x=>x.requester_id).filter(x=>!map[x]);
  const presenceResult={data:[]};
  const times=new Map((presenceResult.data||[]).map(x=>[x.user_id,x.last_seen_at]));
  const presenceText=id=>{
    const date=times.get(id);if(!date)return '';
    const d=new Date(date),delta=Date.now()-d.getTime();
    if(!Number.isFinite(delta)||delta<0)return '';
    return delta<120000?'Onlayn':'Oxirgi onlayn '+d.toLocaleString('uz-UZ',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  };
  const membersHtml=members.map(m=>`<div class="mw-member-option mw11-member-manage">
      <button type="button" class="mw11-member-person" data-act="user" data-id="${escape(m.user_id)}">
        ${avatar(map[m.user_id])}
        <span><b>${label(map[m.user_id])}</b><small class="muted">${escape(presenceText(m.user_id))}</small></span>
      </button>
      ${m.user_id===group.owner_id?'<span class="mw-info-role">Egasi</span>':roles.has(m.user_id)?'<span class="mw-info-role">Admin</span>':''}
      ${own&&m.user_id!==group.owner_id?`<button type="button" class="mw24-icon-action mw24-role-btn" data-mw="role-toggle" data-id="${escape(id)}" data-user="${escape(m.user_id)}" aria-label="${roles.has(m.user_id)?'Admin huquqini olish':'Admin tayinlash'}" title="${roles.has(m.user_id)?'Admin huquqini olish':'Admin tayinlash'}">${ico(roles.has(m.user_id)?'admin-remove':'admin-add',20)}</button>`:''}
      ${moderator&&m.user_id!==uid&&m.user_id!==group.owner_id&&(own||!roles.has(m.user_id))?`<button type="button" class="mw11-kick" data-mw="kick" data-id="${escape(id)}"
        data-user="${escape(m.user_id)}" aria-label="A’zoni guruhdan chiqarish" title="Guruhdan chiqarish">${icon('x',18)}</button>`:''}
    </div>`).join('');
  const actionTile=(glyph,title,attrs,danger=false)=>'<button type="button" class="mw-info-action'+(danger?' mw-info-danger':'')+'" '+attrs+' aria-label="'+escape(title)+'">'+icon(glyph,24)+'<span>'+escape(title)+'</span></button>';
  holder.innerHTML=`
    <div class="mw-info-hero">
      <div class="mw-info-avatar">${group.avatar_url?'<img src="'+escape(group.avatar_url)+'" alt="">':icon('users',40)}</div>
      <div class="mw-info-copy"><h3>${escape(group.name)} ${tick({verified:certified})}</h3><p>${group.visibility==='public'?'@'+escape(group.username||''):'Maxfiy guruh'}</p><span class="mw-info-count">${icon('users',16)} ${members.length} a’zo</span>${group.bio?'<p>'+escape(group.bio)+'</p>':''}</div>
    </div>
    <div class="mw-info-actions">
      ${actionTile('chat','Chat','data-act="close"')}
      ${group.visibility==='public'?actionTile('link','Havola','data-mw25="group-link" data-group="'+escape(id)+'"'):''}
      ${membership?actionTile('poll','So‘rovnoma','data-mw25="polls" data-group="'+escape(id)+'"'):''}
      ${own?actionTile('image','Fon','data-v11="theme-open" data-thread="g:'+escape(id)+'"'):''}
      ${own?actionTile('users','A’zo','data-mw="edit-group" data-member-focus="1" data-id="'+escape(id)+'"'):''}
      ${own?actionTile('edit','Tahrir','data-mw="edit-group" data-id="'+escape(id)+'"'):''}
      ${!own&&membership?actionTile('logout','Chiqish','data-mw="leave-group" data-id="'+escape(id)+'"',true):''}
    </div>
    <h3 class="mw-info-members-title">A’zolar <span>${members.length}</span></h3>
    <div class="mw-member-list mw-info-members">${membersHtml}</div>
    ${own&&pending.length?'<h3>Qo‘shilish so‘rovlari ('+pending.length+')</h3>'+
      '<div class="mw-member-list">'+pending.map(req=>'<div class="mw-invite-card">'+
      '<div class="mw-invite-person">'+avatar(map[req.requester_id])+
      '<strong>'+escape(map[req.requester_id]?.display_name||map[req.requester_id]?.username||'Foydalanuvchi')+'</strong></div>'+
      '<div class="buttons"><button class="btn" data-mw="review-join" data-id="'+escape(req.id)+'" data-status="accepted">Qabul qilish</button>'+
      '<button class="btn ghost" data-mw="review-join" data-id="'+escape(req.id)+'" data-status="declined">Rad etish</button></div></div>').join('')+'</div>':''}
    ${own&&group.visibility==='public'&&certified?'<div class="settings-row"><b>Ko‘k belgi tasdiqlangan</b><small class="muted">'+(badge.verified_until?'Amal qilish muddati: '+escape(new Date(badge.verified_until).toLocaleDateString('uz-UZ')):'Muddatsiz')+'</small></div>':''}
    ${own&&group.visibility==='public'&&!certified?'<div class="buttons">'+(application?'<span class="status">Ko‘k belgi arizasi tekshiruvda</span>':'<button class="btn ghost" data-mw="group-badge-apply" data-id="'+escape(id)+'">Guruh uchun ko‘k belgi arizasi</button>')+'</div>':''}
    `;
  const presenceTask=Promise.resolve({data:[]});
  Promise.resolve(presenceTask).then(result=>{if(!alive()||result.error)return;for(const row of result.data||[])times.set(row.user_id,row.last_seen_at);for(const node of holder.querySelectorAll(".mw11-member-person")){const small=node.querySelector("small");if(small)small.textContent=presenceText(node.dataset.id);}}).catch(console.warn);
  if(missing.length)users(missing).then(people=>{if(!alive())return;for(const node of holder.querySelectorAll("[data-mw=review-join]")){const req=pending.find(x=>x.id===node.dataset.id);const name=node.closest(".mw-invite-card")?.querySelector("strong");if(name&&req&&people[req.requester_id])name.textContent=people[req.requester_id].display_name||people[req.requester_id].username;}}).catch(console.warn);
  }catch(err){if(alive())holder.textContent=err.message||"Ma’lumotlarni yuklab bo‘lmadi";}
 }


 async function invitations(){
  const uid=S.u.id;
  const [invites,owned]=await Promise.all([
    DB.from('mw_group_invitations').select('id,group_id,sender_id')
       .eq('recipient_id',uid).eq('status','pending'),
    DB.from('mw_groups').select('id,name').eq('owner_id',uid)
  ]);
  check(invites);check(owned);
  const ids=owned.data.map(g=>g.id);
  const requests=ids.length?check(await DB.from('mw_group_join_requests')
     .select('id,group_id,requester_id').in('group_id',ids).eq('status','pending')):[];
  const groupsToLookup=[...new Set(invites.data.map(i=>i.group_id))];
  const invitedGroups=groupsToLookup.length?check(await DB.from('mw_groups')
    .select('id,name').in('id',groupsToLookup)):[];
  const names=new Map([...owned.data,...invitedGroups].map(g=>[g.id,g.name]));
  const people=await users([...invites.data.map(i=>i.sender_id),...requests.map(r=>r.requester_id)]);
  dialog('Taklif va so‘rovlar',
    invites.data.map(i=>'<div class="mw-invite-card"><strong>'+escape(names.get(i.group_id)||'Guruh')+'</strong>'+
      '<p>'+escape(people[i.sender_id]?.display_name||people[i.sender_id]?.username||'Foydalanuvchi')+' sizni taklif qildi</p>'+
      '<div class="buttons"><button class="btn" data-mw="answer" data-id="'+escape(i.id)+'" data-status="accepted">Qabul qilish</button>'+
      '<button class="btn ghost" data-mw="answer" data-id="'+escape(i.id)+'" data-status="declined">Rad etish</button></div></div>').join('')+
    requests.map(r=>'<div class="mw-invite-card"><strong>'+escape(names.get(r.group_id)||'Guruh')+'</strong>'+
      '<p>'+escape(people[r.requester_id]?.display_name||people[r.requester_id]?.username||'Foydalanuvchi')+' guruhga qo‘shilmoqchi</p>'+
      '<div class="buttons"><button class="btn" data-mw="review-join" data-id="'+escape(r.id)+'" data-status="accepted">Qabul qilish</button>'+
      '<button class="btn ghost" data-mw="review-join" data-id="'+escape(r.id)+'" data-status="declined">Rad etish</button></div></div>').join('')+
    (!invites.data.length&&!requests.length?'<p class="muted">Hozircha taklif yoki so‘rov yo‘q.</p>':''));
 }

 async function worldInfo(){
  const pref=await worldPref();
  dialog('Umumiy chat','<h3>Umumiy chat</h3><p><strong>@umumiychat</strong></p>'+
   '<p>Minecraft World jamoasining umumiy suhbati. Bu suhbatga barcha yangi va eski akkauntlar avtomatik qo‘shiladi.</p>'+
   '<div class="mw11-info-actions"><button class="btn ghost" data-v11="theme-open" data-thread="world">Chat fonini tanlash</button><button class="btn ghost" data-mw="world-mute">'+(pref.muted?'Ovozni yoqish':'Ovozsiz qilish')+'</button>'+
   '<button class="btn danger" data-mw="world-leave">'+(pref.joined?'Guruhdan chiqish':'Qayta qo‘shilish')+'</button></div>');
 }
 async function action(button){
  const command=button.dataset.mw,id=button.dataset.id;
  if(command==='new-chat')newChat();
  else if(command==='new-group')editGroup();
  else if(command==='more-people')await searchPeople(button.dataset.kind==='members'?C.memberQuery:C.personQuery,button.dataset.kind==='members',true);
  else if(command==='discover-group'){
   if(S.page!=='chat'){close();S.chatId='g:'+id;S.mw11MobileOpen=true;await go('chat');}
   await discoverGroup(id);
  }
  else if(command==='join-public'){button.disabled=true;try{await joinPublicGroup(id)}finally{button.disabled=false;}}
  else if(command==='request-join')await requestJoin(id);
  else if(command==='review-join'){
   const row=check(await DB.from('mw_group_join_requests').update({status:button.dataset.status,decided_at:new Date().toISOString()})
     .eq('id',id).eq('status','pending').select('group_id').single());
   toast(button.dataset.status==='accepted'?'A’zo guruhga qo‘shildi':'So‘rov rad etildi');
   await info(row.group_id);
  }
  else if(command==='open'){S.mw11MobileOpen=true;await openGroup(id);}
  else if(command==='group-info')await info(id);
  else if(command==='edit-group'){
   const g=check(await DB.from('mw_groups').select('*').eq('id',id).single());
   if(g.owner_id!==S.u.id)throw Error('Faqat guruh egasi tahrirlay oladi');
   editGroup(g);
   if(button.dataset.memberFocus==='1')requestAnimationFrame(()=>$('#mwMemberSearch')?.focus());
  }
  else if(command==='role-toggle'){
   const user=button.dataset.user,me=S.u?.id;
   const g=check(await DB.from('mw_groups').select('owner_id').eq('id',id).single());
   if(g.owner_id!==me||user===me)throw Error('Faqat guruh egasi admin tayinlaydi');
   const role=check(await DB.from('mw24_group_admins').select('user_id').eq('group_id',id).eq('user_id',user).maybeSingle());
   if(!await mwConfirm(role?'Admin huquqini olib tashlaysizmi?':'Bu a’zoga boshqaruv huquqini berasizmi?'))return;
   if(role)check(await DB.from('mw24_group_admins').delete().eq('group_id',id).eq('user_id',user));
   else check(await DB.from('mw24_group_admins').insert({group_id:id,user_id:user}));
   toast('Admin huquqi yangilandi');await info(id);
  }
  else if(command==='kick'){
   const targetId=button.dataset.user;
   const g=check(await DB.from('mw_groups').select('owner_id').eq('id',id).single());
   const roles=check(await DB.from('mw24_group_admins').select('user_id').eq('group_id',id));
   const admins=new Set(roles.map(x=>x.user_id));
   if(targetId===g.owner_id||targetId===S.u.id||(g.owner_id!==S.u.id&&(!admins.has(S.u.id)||admins.has(targetId))))throw Error('A’zoni chiqarishga ruxsat yo‘q');
   if(!await mwConfirm('Bu a’zoni guruhdan chiqarasizmi?'))return;
   const removed=check(await DB.from('mw_group_members').delete().eq('group_id',id)
     .eq('user_id',targetId).select('user_id'));
   if(!removed.length)throw Error('A’zoni chiqarib bo‘lmadi');
   toast('A’zo guruhdan chiqarildi');
   await info(id);
  }
  else if(command==='invites')await invitations();
  else if(command==='answer'){
   check(await DB.from('mw_group_invitations').update({status:button.dataset.status}).eq('id',id).eq('recipient_id',S.u.id));
   await notificationCount();await notifications();
  }
  else if(command==='group-badge-apply'){
   const g=check(await DB.from('mw_groups').select('owner_id,name,visibility').eq('id',id).single());
   if(g.owner_id!==S.u.id||g.visibility!=='public')throw Error('Faqat ommaviy guruh egasi ariza bera oladi');
   dialog('Guruh uchun ko‘k belgi','<form id="mwGroupBadgeForm" data-id="'+escape(id)+'">'+
    '<p>'+escape(g.name)+' uchun tasdiqlash so‘rovi</p>'+
    '<label>Guruh nima sababdan tasdiqlanishi kerak?</label>'+
    '<textarea class="field" name="reason" minlength="10" maxlength="800" required></textarea>'+
    '<button type="submit" class="btn">Ariza yuborish</button></form>');
  }
  else if(command==='world-info')await worldInfo();
  else if(command==='world-mute'){
   const pref=await worldPref();
   await worldUpdate({muted:!pref.muted});
   await worldInfo();
  }
  else if(command==='world-leave'){
   const pref=await worldPref();
   if(pref.joined){if(!await mwConfirm('Umumiy chatdan chiqmoqchimisiz?'))return;
    if(!await mwConfirm('Tasdiqlang: umumiy chatdan chiqasiz.'))return;}
   await worldUpdate({joined:!pref.joined});close();await go('chat');
  }
  else if(command==='leave-group'){
   if(!await mwConfirm('Guruhdan chiqmoqchimisiz?'))return;
   if(!await mwConfirm('Tasdiqlang: guruhdan chiqasiz.'))return;
   check(await DB.from('mw_group_members').delete().eq('group_id',id).eq('user_id',S.u.id));
   close();S.chatId='world';await go('chat');
  }
  else if(command==='delete-group'){
   if(!await mwConfirm('Guruhni barcha xabarlari bilan o‘chirasizmi?'))return;
   check(await DB.from('mw_groups').delete().eq('id',id).eq('owner_id',S.u.id));
   close();S.chatId='world';await go('chat');
  }
  else if(command==='edit-message'){
   const prev=check(await DB.from('mw_group_messages').select('body').eq('id',id).single());
   const body=await mwPrompt('Xabarni tahrirlash',prev.body);
   if(body===null)return;if(!body.trim())throw Error('Bo‘sh xabar');
   check(await DB.from('mw_group_messages').update({body:body.trim(),edited_at:new Date().toISOString()}).eq('id',id).eq('sender_id',S.u.id));
   await openGroup(C.activeId);
  }
  else if(command==='delete-message'){
   if(!await mwConfirm('Xabarni o‘chirasizmi?'))return;
   check(await DB.from('mw_group_messages').delete().eq('id',id).eq('sender_id',S.u.id));
   await openGroup(C.activeId);
  }
 }

 async function loadProfileSettings(){
  if(!S.u)return;
  const row=check(await DB.from('mw_chat_settings').select('discoverable,require_group_approval').eq('user_id',S.u.id).maybeSingle());
  if($('#mwPublicProfile'))$('#mwPublicProfile').checked=row?.discoverable!==false;
  if($('#mwInviteApproval'))$('#mwInviteApproval').checked=row?.require_group_approval!==false;
  const visibility=$('#mwVisibilityStatus');
  if(visibility)visibility.textContent=row?.discoverable===false?'Maxfiy':'Ommaviy';
 }
 async function saveProfileSettings(){
  if(!S.u)return;
  const pub=$('#mwPublicProfile'),approval=$('#mwInviteApproval');
  if(!pub||!approval)return;
  check(await DB.from('mw_chat_settings').upsert({
   user_id:S.u.id,discoverable:pub.checked,require_group_approval:approval.checked
  }));
 }

 async function checkAccountUsername(input){
  if(!S.u||!input)return;
  const value=input.value.trim().replace(/^@/,'').toLowerCase();
  const status=$('#mwAccountNameCheck');if(!status)return;
  if(!/^[a-z0-9_]{3,20}$/.test(value)){
    status.textContent='3–20 belgi: a-z, 0-9 yoki _';status.className='mw-username-hint bad';return;
  }
  status.textContent='Tekshirilmoqda…';status.className='mw-username-hint';
  const {data,error}=await DB.rpc('mw_username_available',{candidate:value,kind:'profile'});
  if(!status.isConnected||input.value.trim().replace(/^@/,'').toLowerCase()!==value)return;
  if(error){console.warn(error);status.textContent='Tekshirib bo‘lmadi';status.className='mw-username-hint bad';return;}
  status.textContent=data?'Username bo‘sh':'Username band';
  status.className='mw-username-hint '+(data?'ok':'bad');
 }

 // Capture handles group actions before legacy catch-all click handler; no other features change.
 window.addEventListener('click',ev=>{
  let button=ev.target.closest('[data-mw]');
  if(!button)return;
  if(window.MWV11?.consumeLongPress?.()){ev.preventDefault();ev.stopImmediatePropagation();return;}
  ev.preventDefault();ev.stopImmediatePropagation();
  action(button).catch(err=>{console.error(err);toast(err.code==='23505'?'Username band':err.message)});
 },true);
 window.addEventListener('click',ev=>{
  const old=ev.target.closest('[data-act="chooseChat"]');
  if(!old)return;
  ev.preventDefault();ev.stopImmediatePropagation();newChat();
 },true);
 window.addEventListener('input',ev=>{
  const id=ev.target.id;
  if(id==='mwMemberSearch'||id==='mwPersonSearch'){
   clearTimeout(C.queryTimer);
   C.queryTimer=setTimeout(()=>searchPeople(ev.target.value,id==='mwMemberSearch').catch(err=>toast(err.message)),190);
  }
  if(id==='mwGroupUsername'){clearTimeout(C.nickTimer);C.nickTimer=setTimeout(()=>usernameStatus().catch(console.warn),200)}
  if(ev.target.closest('#editProfileForm')&&ev.target.name==='username'){clearTimeout(C.profileTimer);C.profileTimer=setTimeout(()=>checkAccountUsername(ev.target).catch(console.warn),230)}
 });
 window.addEventListener('change',ev=>{
  if(ev.target.matches('.mw-check-member')){
   const id=ev.target.value;
   if(ev.target.checked){
     const p=C.members.find(x=>x.id===id);
     if(p)C.selectedNames.set(id,p.username);
   }else C.selectedNames.delete(id);
   C.selected=ev.target.checked?[...new Set([...C.selected,id])]:C.selected.filter(x=>x!==id);
   if($('#mwSelectedCount'))$('#mwSelectedCount').textContent=C.selected.length+' kishi tanlandi';
  }
  if(ev.target.closest('#mwGroupForm')&&ev.target.name==='visibility'){
    visibility();if(ev.target.value==='public')usernameStatus().catch(console.warn);
  }
  if(ev.target.id==='mwPublicProfile'){
    const label=$('#mwVisibilityStatus');
    if(label)label.textContent=ev.target.checked?'Ommaviy':'Maxfiy';
  }
  if(ev.target.closest('.mw-avatar-button')&&ev.target.files?.[0]){
   const input=ev.target,file=input.files[0],form=input.closest('form'),preview=form?.querySelector('#mwGroupAvatarPreview');
   const reader=new FileReader();reader.onload=()=>{
    if(!preview?.isConnected||input.files?.[0]!==file||form.dataset.removeAvatar==='1')return;
    const img=document.createElement('img');img.src=reader.result;img.alt='';preview.replaceChildren(img);
   };reader.readAsDataURL(file);
  }
 });
 window.addEventListener('submit',async ev=>{
  const f=ev.target;if(!['mwGroupForm','mwGroupMessage','mwGroupBadgeForm'].includes(f.id))return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const btn=f.querySelector('[type="submit"]');if(btn)btn.disabled=true;
  try{
   if(f.id==='mwGroupForm')await saveGroup(f);
   else if(f.id==='mwGroupBadgeForm'){
    const group_id=f.dataset.id,reason=String(new FormData(f).get('reason')||'').trim();
    check(await DB.from('mw_group_badge_requests').insert({group_id,requester_id:S.u.id,reason}));
    toast('Ko‘k belgi arizasi yuborildi');await info(group_id);
   }else{
    const text=String(new FormData(f).get('body')||'').trim();
    const files=window.MWV11?.selectedAttachments?.(f)||[];
    if(!text&&!files.length)return;
    const peer=f.dataset.id,reply=window.MWV11?.replyId?.('group','g:'+peer)||null;
    await window.MWV11.sendQueued('group',peer,text,files,reply);
    window.mwMaybeExpireImages?.().catch(console.warn);
   }
  }catch(err){console.error(err);toast(err.code==='23505'?'Username band':err.message)}
  finally{if(btn)btn.disabled=false}
 },true);
 return {noteSent:(id,m)=>{if(C.userId!==S.u?.id)return;C.last[id]=new Date(m.created_at).getTime();C.preview[id]='Siz: '+String(m.body||'').slice(0,65);if(S.page==='chat')renderGroups();},historyBubble:groupBubble,load,renderGroups,openGroup,worldInfo,loadProfileSettings,saveProfileSettings,groups:()=>C.groups,activity:id=>C.last[id]||0};
})();
