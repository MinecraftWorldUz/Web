/* Minecraft World v1.1 — authenticated messenger UI extensions.
   Message permissions are enforced by Supabase RLS, not by this script. */
window.MWV11=(()=>{
  const V={rows:new Map(),prefs:new Map(),reply:null,filter:'all',search:'',activeMessage:null,loadedFor:null,longPressTimer:null,longPressTriggered:false,mediaCache:new Map(),mediaUser:null,readTimes:new Map()};
  const esc=e;
  const messages={
    uz:{all:'Barchasi',unread:'O‘qilmagan',archive:'Arxiv',requests:'So‘rovlar',search:'Chat yoki @username qidirish',reply:'Javob berish',edit:'Tahrirlash',remove:'O‘chirish',copy:'Nusxalash',forward:'Uzatish',reaction:'Reaksiya',save:'Saqlash',pinned:'Mahkamlangan',pin:'Mahkamlash',unpin:'Mahkamlashni olib tashlash',mute:'Ovozsiz',unmute:'Ovozni yoqish',arch:'Arxivlash',unarch:'Arxivdan chiqarish',deleteAsk:'Xabarni o‘chirasizmi?',confirm:'Saqlash',replying:'Javob',searchMsg:'Xabar ichidan qidirish',empty:'Hozircha hech narsa topilmadi',newMsg:'Yangi xabar',noReply:'Xabar',self:'Siz'},
    ru:{all:'Все',unread:'Непрочитанные',archive:'Архив',requests:'Запросы',search:'Поиск чатов или @username',reply:'Ответить',edit:'Изменить',remove:'Удалить',copy:'Копировать',forward:'Переслать',reaction:'Реакция',save:'Сохранить',pinned:'Закреплено',pin:'Закрепить',unpin:'Открепить',mute:'Без звука',unmute:'Включить звук',arch:'В архив',unarch:'Из архива',deleteAsk:'Удалить сообщение?',confirm:'Сохранить',replying:'Ответ',searchMsg:'Поиск в сообщениях',empty:'Ничего не найдено',newMsg:'Новое сообщение',noReply:'Сообщение',self:'Вы'},
    en:{all:'All',unread:'Unread',archive:'Archive',requests:'Requests',search:'Search chats or @username',reply:'Reply',edit:'Edit',remove:'Delete',copy:'Copy',forward:'Forward',reaction:'React',save:'Save',pinned:'Pinned',pin:'Pin',unpin:'Unpin',mute:'Mute',unmute:'Unmute',arch:'Archive',unarch:'Unarchive',deleteAsk:'Delete this message?',confirm:'Save',replying:'Reply',searchMsg:'Find messages',empty:'Nothing found',newMsg:'New message',noReply:'Message',self:'You'}
  };
  const T=k=>(messages[S.lang]||messages.uz)[k]||messages.uz[k]||k;
  const scopeKey=scope=>scope==='world'?'world':scope==='group'?S.chatId:'u:'+S.chatId;
  const rxKey=(scope,id)=>scope+':'+id;
  const authUser=()=>S.u?.id;
  const author=(m,scope)=>scope==='world'?m.author_id:m.sender_id;
  const isMine=(m,scope)=>!!authUser()&&author(m,scope)===authUser();
  function sharedBody(body){
    const match=String(body).match(/^Minecraft World · ([^\n]+?) · \[mod:([0-9a-f-]{36})\](?:\n([\s\S]*))?$/i);
    const legacy=!match&&String(body).match(/^Minecraft World · (.+) · Mod ID #(\d+)$/);
    if(!match&&!legacy)return esc(body).replace(/(^|[\s(])(@[a-zA-Z0-9_]{2,32})(?=$|[^a-zA-Z0-9_])/g,(_,before,name)=>before+'<span class="mw25-mention">'+name+'</span>');
    const key=match?match[2]:'legacy:'+legacy[2],name=match?match[1]:legacy[1];
    return '<div class="mw-chat-mod-slot" data-shared-mod="'+esc(key)+'"><button class="mw-chat-mod-card" disabled><span class="mw-chat-mod-copy"><strong>'+esc(name)+'</strong><span class="muted">Yuklanmoqda...</span></span></button></div>'+(match?.[3]?'<div class="mw-chat-share-note">'+esc(match[3])+'</div>':'');
  }
  async function hydrateSharedMods(){
    const slots=[...document.querySelectorAll('#msgs [data-shared-mod]:not([data-loaded])')];
    for(const slot of slots)slot.dataset.loaded='1';
    const keys=[...new Set(slots.map(s=>s.dataset.sharedMod))];
    if(!keys.length)return;
    const mods=new Map(),ids=keys.filter(k=>!k.startsWith('legacy:')),legacy=keys.filter(k=>k.startsWith('legacy:')).map(k=>Number(k.slice(7))).filter(Number.isFinite);
    const query=()=>DB.from('mods').select('id,public_id,title,description,cover_path,title_uz,title_ru,title_en,description_uz,description_ru,description_en').eq('status','approved');
    const results=await Promise.all([ids.length?query().in('id',ids):Promise.resolve({data:[]}),legacy.length?query().in('public_id',legacy):Promise.resolve({data:[]})]);
    if(results.some(r=>r.error)){for(const slot of slots)delete slot.dataset.loaded;return;}
    for(const result of results)for(const m of result.data||[]){mods.set(m.id,m);mods.set('legacy:'+m.public_id,m);}
    for(const slot of slots){
      if(!slot.isConnected)continue;
      const m=mods.get(slot.dataset.sharedMod);
      if(!m){slot.innerHTML='<span class="muted">Mod mavjud emas</span>';continue}
      const desc=localModDesc(m),short=desc.length>150?desc.slice(0,150)+'…':desc,img=cover(m.cover_path);
      slot.innerHTML='<button class="mw-chat-mod-card" data-act="mod" data-id="'+esc(m.id)+'">'+(img?'<img src="'+esc(img)+'" loading="lazy" alt="">':'')+'<span class="mw-chat-mod-copy"><strong>'+esc(localModTitle(m))+'</strong><span class="mw-chat-mod-desc">'+esc(short)+'</span></span></button>'+(desc.length>150?'<button class="mw-chat-mod-more" type="button" aria-expanded="false">Yana</button>':'');
      const more=slot.querySelector('.mw-chat-mod-more');
      if(more)more.addEventListener('click',ev=>{ev.stopPropagation();const expanded=more.getAttribute('aria-expanded')==='true';more.setAttribute('aria-expanded',String(!expanded));slot.querySelector('.mw-chat-mod-desc').textContent=expanded?short:desc;more.textContent=expanded?'Yana':'Yig‘ish'});
    }
  }
  function bubble(m,scope,rows=[]){
    const mine=isMine(m,scope),id=m.id;
    if(!id)return chatBubble(m.body,mine,chatTime(m.created_at));
    V.rows.set(rxKey(scope,id),m);
    const photo=m.attachment_type==='image'&&!!m.attachment_path;
    const attachmentOnly=!!m.attachment_path&&((photo&&m.body==='Rasm')||m.body==='Ovozli xabar'||m.body==='Fayl: '+m.attachment_name);const caption=attachmentOnly?'':(m.body||'');
    const reply=rows.find(row=>row.id===m.reply_to);
    const quote=m.reply_to?'<div class="mw11-quote">'+esc((reply?.body||T('noReply')).slice(0,130))+'</div>':'';
    return '<div class="bubble '+(mine?'mine':'')+' mw11-bubble'+(photo?' mw24-photo-bubble'+(!caption&&!m.reply_to?' mw24-photo-only':''):'')+'" tabindex="0" role="button" aria-label="Xabar amallari" data-v11-msg="'+esc(id)+'" data-v11-scope="'+scope+'"'+(photo&&m.album_id?' data-mw25-album="'+esc(m.album_id)+'" data-mw25-sender="'+esc(author(m,scope))+'"':'')+'>'+
      quote+(photo||!caption?'':'<div class="bubble-body">'+sharedBody(caption)+'</div>')+
      (m.attachment_path?mediaMarkup(m):'')+(photo&&caption?'<div class="bubble-body">'+sharedBody(caption)+'</div>':'')+
      '<div class="mw11-footer"><small>'+esc(chatTime(m.created_at))+(m.edited_at?' · ✎':'')+(mine?'<span class="mw11-delivery" data-created="'+esc(m.created_at)+'">'+(scope==='dm'&&V.readTimes.get(S.chatId)>=new Date(m.created_at).getTime()?' ✓✓':' ✓')+'</span>':'')+'</small></div>'+
      '<div class="mw11-reaction-list" data-v11-reactions="'+esc(id)+'"></div></div>';
  }

  // Chronological day labels, preserving the actual message dates.
  function chatDateKey(input){
    const d=new Date(input);
    return Number.isNaN(d.getTime())?'':d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function dateLabel(input){
    const d=new Date(input);if(Number.isNaN(d.getTime()))return '';
    if(chatDateKey(input)===chatDateKey(new Date()))return S.lang==='ru'?'Сегодня':S.lang==='en'?'Today':'Bugun';
    const current=new Date();
    if(S.lang==='uz'){
      const months=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
      return d.getDate()+' '+months[d.getMonth()]+(d.getFullYear()!==current.getFullYear()?' '+d.getFullYear():'');
    }
    const locale=S.lang==='ru'?'ru-RU':'en-US';
    return d.toLocaleDateString(locale,{day:'numeric',month:'long',year:d.getFullYear()!==current.getFullYear()?'numeric':undefined});
  }
  function dateMarker(input){
    const label=dateLabel(input);
    return label?'<div class="mw11-date-separator" aria-label="Sana">'+esc(label)+'</div>':'';
  }
  function dated(rows,render){
    if(!Array.isArray(rows)||!rows.length)return '';
    let prev='';
    return rows.filter(m=>!forgotten.has(forgetKey(m.group_id||S.chatId?.startsWith('g:')?'group':S.chatId==='world'?'world':'dm',m.id))).map((m,i)=>{
      const key=chatDateKey(m.created_at);
      const divider=key&&key!==prev?dateMarker(m.created_at):'';
      prev=key;
      return divider+render(m,i);
    }).join('');
  }
  const pendingSends=new Map();
  function pendingThread(){return authUser()+'|'+S.chatId}
  function drawPending(item){
    const h=document.getElementById('msgs');if(!h||item.thread!==pendingThread()||S.page!=='chat'||h.querySelector('[data-pending-id="'+item.id+'"]'))return;
    const node=document.createElement('div');node.className='bubble mine mw11-bubble';node.dataset.pendingId=item.id;if(item.payload?.album){node.dataset.mw25Album=item.payload.album;node.dataset.mw25Sender=authUser();}
    const photo=item.payload?.file?.type.startsWith('image/');
    if(photo){
      node.classList.add('mw24-photo-bubble','mw24-photo-pending');
      if(item.body==='Rasm')node.classList.add('mw24-photo-only');
      item.preview ||= URL.createObjectURL(item.payload.file);
      node.innerHTML='<div class="mw11-attachment"><img class="mw24-pending-image" src="'+esc(item.preview)+'" alt=""><button type="button" class="mw24-upload-control" data-v11="cancel-photo" data-id="'+esc(item.id)+'" aria-label="Yuborishni bekor qilish">'+ico('x',23)+'</button></div>'+(item.body==='Rasm'?'':'<div class="bubble-body">'+esc(item.body)+'</div>')+'<div class="mw11-footer"><small>'+esc(chatTime(item.created_at))+' <span class="mw-pending-clock" title="Yuborilmoqda"></span></small></div>';
    }else node.innerHTML='<div class="bubble-body">'+esc(item.body)+'</div><div class="mw11-footer"><small>'+esc(chatTime(item.created_at))+' <span class="mw-pending-clock" title="Yuborilmoqda" aria-label="Yuborilmoqda"></span></small></div>';
    h.querySelectorAll(':scope > p.muted,:scope > .mw22-chat-loading').forEach(p=>p.remove());h.append(node);mw25Albums();
    if(item.failed)paintPendingFailure(node,item);
    else h.scrollTop=h.scrollHeight;
  }
  function paintPendingFailure(node,item){
    node.classList.add('mw24-photo-failed');node.querySelector('.mw24-upload-control')?.remove();
    const mark=node.querySelector('.mw-pending-clock');if(mark){mark.className='';mark.textContent=' !';mark.title=L('Yuborilmadi','Не отправлено','Not sent');}
    if(item?.payload&&!node.querySelector('.mw21-retry')){
      const btn=document.createElement('button');btn.type='button';btn.className='mw21-retry';btn.dataset.v11='retry-pending';btn.dataset.id=item.id;btn.textContent=L('Qayta yuborish','Отправить повторно','Retry sending');node.append(btn);
      const discard=document.createElement('button');discard.type='button';discard.className='mw21-retry mw22-discard';discard.dataset.v11='discard-pending';discard.dataset.id=item.id;discard.textContent=L('Olib tashlash','Убрать','Discard');node.append(discard);
    }
  }
  function beginPending(body,payload=null){
    const item={id:crypto.randomUUID(),thread:pendingThread(),body,created_at:new Date().toISOString(),payload,failed:false};
    pendingSends.set(item.id,item);while(pendingSends.size>50)pendingSends.delete(pendingSends.keys().next().value);drawPending(item);return item.id;
  }
  function restorePending(){for(const item of pendingSends.values())drawPending(item)}
  function finishPending(id,failed=false){
    const item=pendingSends.get(id),node=document.querySelector('#msgs [data-pending-id="'+id+'"]');
    if(failed){if(item){item.failed=true;if(!item.payload)pendingSends.delete(id);}if(node)paintPendingFailure(node,item);}
    else{if(item?.preview)URL.revokeObjectURL(item.preview);pendingSends.delete(id);node?.remove();}
  }
  async function submitPending(item){
    const uid=authUser(),p=item.payload;
    if(!uid||!p||item.thread.split('|')[0]!==uid)throw Error('Akkaunt o‘zgardi');
    if(!navigator.onLine){item.offline=true;throw Error(L('Internet aloqasi yo‘q','Нет подключения к интернету','No internet connection'));}
    const scope=p.scope,table=scope==='dm'?'messages':scope==='group'?'mw_group_messages':'world_chat_messages',authorKey=scope==='world'?'author_id':'sender_id';
    const active=()=>authUser()===uid&&pendingSends.get(item.id)===item;
    if(item.attempted){
      const known=check(await DB.from(table).select('*').eq('id',item.id).eq(authorKey,uid).maybeSingle());
      if(!active())throw Error('Akkaunt o‘zgardi');
      if(known)return known;
    }
    item.attempted=true;
    if(!active())return null;
    if(p.file&&!p.media)p.media=await uploadAttachment(null,scope,p.peer,p.file,uid);
    if(item.cancelled){if(p.media?.attachment_path){await DB.storage.from('mw-chat').remove([p.media.attachment_path]);await mediaRemove(uid,p.media.attachment_path);}return null;}
    if(!active())throw Error('Akkaunt o‘zgardi');
    const data={id:item.id,body:item.body,[authorKey]:uid,reply_to:p.reply||null,...(p.album?{album_id:p.album}:{}),...(p.media||{})};
    if(scope==='dm')data.recipient_id=p.peer;
    if(scope==='group')data.group_id=p.peer;
    item.committing=true;
    document.querySelector('#msgs [data-pending-id="'+item.id+'"] .mw24-upload-control')?.setAttribute('disabled','');
    let result=await DB.from(table).insert(data).select('*').single();
    if(result.error?.code==='23505')result=await DB.from(table).select('*').eq('id',item.id).eq(authorKey,uid).single();
    return check(result);
  }
  function displaySent(item,sent){
    const scope=item.payload.scope,uid=item.thread.split('|')[0],peer=item.payload.peer;
    finishPending(item.id);
    if(authUser()!==uid)return;
    if(S.page==='chat'&&item.thread===pendingThread()){
      const html=scope==='group'?window.MWChat?.historyBubble?.(sent,S.me,[sent])||bubble(sent,scope,[sent]):bubble(sent,scope,[sent]);
      appendDated(sent,html);afterRender([sent],scope);
    }
    recentThreads.delete(item.thread);
    if(scope==='dm'){
      S.mwDirectTimes={...S.mwDirectTimes,[peer]:new Date(sent.created_at).getTime()};
      S.mwLastMessage={...S.mwLastMessage,[peer]:T('self')+': '+sent.body.slice(0,65)};
      if(!S.chatPeers?.includes(peer))S.chatPeers=[peer,...(S.chatPeers||[])];
      if(S.page==='chat'){chatRows();if(S.chatId===peer)mwRefreshDmComposer(peer).catch(console.warn);}
    }else if(scope==='group')window.MWChat?.noteSent?.(peer,sent);
    else if(scope==='world'){S.mwWorldTime=Date.now();S.mwWorldPreview='Siz: '+sent.body.slice(0,65);if(S.page==='chat')chatRows();worldUpdate({last_seen_at:new Date().toISOString()}).catch(console.warn);mwMaybeExpireImages().catch(console.warn);}
  }
  async function sendQueued(scope,peer,text,files,reply){
    const uid=authUser(),thread=pendingThread();
    if(!uid||!((scope==='dm'&&S.chatId===peer)||(scope==='group'&&S.chatId==='g:'+peer)||(scope==='world'&&S.chatId==='world')))return false;
    const list=files.length?files:[null];
    const pendingBytes=[...pendingSends.values()].reduce((n,x)=>n+(x.payload?.file?.size||0),0);
    if(pendingSends.size+list.length>50||pendingBytes+files.reduce((n,f)=>n+f.size,0)>50*1024*1024)throw Error(L('Yuborilmagan fayllar limiti to‘ldi','Слишком много неотправленных файлов','Too many unsent files'));
    const album=files.length>1&&files.every(f=>f.type.startsWith('image/'))?crypto.randomUUID():null;
    const items=list.map((file,i)=>{
      const body=(i===0&&text)||(file?.type.startsWith('image/')?'Rasm':'Fayl: '+(file?.name||'Fayl'));
      const id=beginPending(body,{scope,peer,reply:i===0?reply:null,file,media:null,album});
      return pendingSends.get(id);
    });
    // Clear the composer once the queue owns the original files; keep failed items for explicit retry.
    const form=document.querySelector(scope==='dm'?'#msgForm':scope==='world'?'#worldMsgForm':'#mwGroupMessage');
    if(form&&(scope==='world'||form.dataset.id===peer)&&pendingThread()===thread){form.reset();clearAttachment(form);clearReply();document.getElementById('mw25MentionChoices')?.remove();}
    for(const item of items){
      if(authUser()!==uid)break;if(item.cancelled)continue;
      try{item.retrying=true;const sent=await submitPending(item);if(item.cancelled)continue;if(!sent)throw Error('Yuborilmadi');displaySent(item,sent);}
      catch(err){if(authUser()===uid&&!item.cancelled){finishPending(item.id,true);toast(ux(err.message||'Yuborilmadi'));}}
      finally{item.retrying=false;item.committing=false;}
    }
    return true;
  }
  async function retryPending(id,button){
    const item=pendingSends.get(id);
    if(!item?.payload||item.thread!==pendingThread()||!authUser()||item.retrying)return;
    item.retrying=true;button.disabled=true;
    try{const sent=await submitPending(item);if(!sent)throw Error('Yuborilmadi');displaySent(item,sent);}
    catch(err){toast(ux(err.message||'Yuborilmadi'));}
    finally{item.retrying=false;item.committing=false;button.disabled=false;}
  }
  function appendDated(m,html){
    const holder=document.getElementById('msgs');
    if(!holder)return;
    if(m.id&&(forgotten.has(forgetKey(S.chatId?.startsWith('g:')?'group':S.chatId==='world'?'world':'dm',m.id))||holder.querySelector('[data-v11-msg="'+m.id+'"]')))return;
    const nearBottom=holder.scrollHeight-holder.scrollTop-holder.clientHeight<120;
    holder.querySelectorAll(':scope > p.muted,:scope > .mw22-chat-loading').forEach(p=>p.remove());
    const key=chatDateKey(m.created_at);
    const prev=holder.dataset.mw11LastDay||'';
    holder.insertAdjacentHTML('beforeend',(key&&key!==prev?dateMarker(m.created_at):'')+html);
    if(key)holder.dataset.mw11LastDay=key;
    if(nearBottom||isMine(m,S.chatId?.startsWith('g:')?'group':S.chatId==='world'?'world':'dm'))holder.scrollTop=holder.scrollHeight;
  }
  function syncLastDate(rows){
    const holder=document.getElementById('msgs');
    if(holder&&rows?.length)holder.dataset.mw11LastDay=chatDateKey(rows[rows.length-1].created_at);
  }

  async function refreshDmReceipts(){
    const peer=S.chatId;
    if(!peer||peer==='world'||peer.startsWith('g:')||!authUser())return;
    const {data,error}=await DB.from('mw_dm_reads').select('last_read_at')
      .eq('reader_id',peer).eq('other_user_id',authUser()).maybeSingle();
    if(error){console.warn('Read receipt:',error.message);return}
    if(S.chatId!==peer)return;
    const readAt=data?new Date(data.last_read_at).getTime():0;
    V.readTimes.set(peer,readAt);
    document.querySelectorAll('#msgs .bubble.mine .mw11-delivery').forEach(mark=>{
      const sent=new Date(mark.dataset.created).getTime();
      mark.textContent=readAt>=sent?' ✓✓':' ✓';
      mark.title=readAt>=sent?'O‘qildi':'Yuborildi';
    });
  }
  async function refreshRoomReceipts(scope,rows){
    if(!authUser()||!['world','group'].includes(scope))return;
    const mine=(rows||[]).filter(m=>isMine(m,scope)&&m.id);
    if(!mine.length)return;
    const thread=S.chatId;
    const {data,error}=await DB.rpc('mw_room_read_receipts',{p_scope:scope,p_ids:mine.map(m=>m.id)});
    if(error){console.warn('Room receipt:',error.message);return}
    if(S.chatId!==thread)return;
    const seen=new Set((data||[]).filter(x=>x.is_read).map(x=>x.message_id));
    for(const m of mine){
      const marker=document.querySelector('#msgs .mw11-bubble[data-v11-msg="'+m.id+'"] .mw11-delivery');
      if(marker){
        marker.textContent=seen.has(m.id)?' ✓✓':' ✓';
        marker.title=seen.has(m.id)?'Kamida bir ishtirokchi o‘qidi':'Yuborildi';
      }
    }
  }
  const historyStates=new WeakMap();
  function historySetup(rows,scope){
    const holder=document.getElementById('msgs');if(!holder||!rows?.length)return;
    const uid=authUser(),thread=S.chatId;let state=historyStates.get(holder);
    if(state&&state.thread===thread&&state.uid===uid&&holder.querySelector('.mw21-history-more'))return;
    if(state&&state.thread===thread&&state.uid===uid&&state.done&&rows.length<40)return;
    const sorted=rows.slice().sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
    state={uid,thread,scope,first:sorted[0],busy:false,done:rows.length<(scope==='group'?65:55)};
    historyStates.set(holder,state);
    if(state.done)return;
    const more=document.createElement('button');more.className='mw21-history-more';more.type='button';more.textContent=L('Eski xabarlarni yuklash','Загрузить старые сообщения','Load older messages');
    holder.prepend(more);
    const load=async()=>{
      if(state.busy||state.done||!more.isConnected||!holder.isConnected||S.chatId!==thread||authUser()!==uid)return;
      state.busy=true;more.disabled=true;
      try{
        const table=scope==='dm'?'messages':scope==='group'?'mw_group_messages':'world_chat_messages';
        let q=DB.from(table).select('*');
        if(scope==='dm')q=q.or('and(sender_id.eq.'+uid+',recipient_id.eq.'+thread+'),and(sender_id.eq.'+thread+',recipient_id.eq.'+uid+')');
        if(scope==='group')q=q.eq('group_id',thread.slice(2));
        const first=state.first;
        q=q.or('created_at.lt.'+first.created_at+',and(created_at.eq.'+first.created_at+',id.lt.'+first.id+')');
        const page=check(await q.order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40));
        if(!more.isConnected||!holder.isConnected||S.chatId!==thread||authUser()!==uid)return;
        if(page.length)state.first=page[page.length-1];
        const older=page.slice().reverse().filter(m=>!holder.querySelector('[data-v11-msg="'+m.id+'"],[data-mw-history-id="'+m.id+'"]'));
        const people=scope==='group'?await users(older.map(m=>m.sender_id)):scope==='world'?await users(older.map(m=>m.author_id)):{};
        if(!holder.isConnected||S.chatId!==thread||authUser()!==uid)return;
        const before=holder.scrollHeight,scroll=holder.scrollTop;
        const html=dated(older,m=>scope==='group'?window.MWChat?.historyBubble?.(m,people[m.sender_id],older)||bubble(m,scope,older):scope==='world'?'<div class="world-message" data-mw-history-id="'+esc(m.id)+'"><b>'+esc(people[m.author_id]?.display_name||people[m.author_id]?.username||'')+'</b>'+bubble(m,scope,older)+'</div>':bubble(m,scope,older));
        more.insertAdjacentHTML('afterend',html);state.done=page.length<40;if(state.done)more.remove();
        holder.scrollTop=scroll+holder.scrollHeight-before;
        if(older.length)afterRender(older,scope,true);
      }catch(err){toast(err.message||L('Yuklab bo‘lmadi','Ошибка загрузки','Unable to load'));}
      finally{state.busy=false;more.disabled=false;}
    };
    more.addEventListener('click',load);
    holder.addEventListener('scroll',()=>{if(holder.scrollTop<45&&!state.done)load();},{passive:true});
  }

  // v2.5: personal message pins and conversation media, subject to existing message RLS.
  function mw25PinKey(){return 'mw25_pin:'+authUser()+':'+S.chatId;}
  function mw25PinBar(){
    const h=document.querySelector('#conversation .chat-toolbar');if(!h||!authUser())return;
    let id;try{id=localStorage.getItem(mw25PinKey())}catch{}
    const old=document.querySelector('#mw25PinBar');
    if(!id){old?.remove();return}
    if(old?.dataset.id===id&&old.dataset.thread===S.chatId)return;
    old?.remove();
    const b=document.createElement('div');b.id='mw25PinBar';b.dataset.id=id;b.dataset.thread=S.chatId;
    b.innerHTML='<button type="button" data-v11="mw25-pin-jump" data-id="'+esc(id)+'">'+ico('bookmark',18)+'<span>Mahkamlangan xabar</span></button><button type="button" data-v11="mw25-unpin" aria-label="Mahkamlashni olib tashlash">'+ico('x',18)+'</button>';
    h.insertAdjacentElement('afterend',b);
  }
  function mw25Bottom(){
    const h=document.querySelector('#msgs');if(!h||h.dataset.mw25Bottom)return;h.dataset.mw25Bottom='1';
    document.querySelector('#mw25Bottom')?.remove();
    const b=document.createElement('button');b.id='mw25Bottom';b.type='button';b.hidden=true;b.setAttribute('aria-label','Yangi xabarlarga o‘tish');b.innerHTML=ico('arrow-down',22);
    h.insertAdjacentElement('afterend',b);
    const update=()=>{b.hidden=h.scrollHeight-h.scrollTop-h.clientHeight<160;};
    h.addEventListener('scroll',update,{passive:true});b.addEventListener('click',()=>h.scrollTo({top:h.scrollHeight,behavior:'smooth'}));update();
  }
  async function mw25Media(thread){
    const uid=authUser(),current=S.chatId;
    if(!uid||!current)return;
    const scope=current==='world'?'world':current.startsWith('g:')?'group':'dm';
    if(thread!==current&&thread!=='u:'+current)return;
    dialog('Chat mediasi','<div id="mw25Media" class="mw25-media"><p class="muted">Yuklanmoqda...</p></div>');
    const host=document.getElementById('mw25Media');
    const rows=check(await scopedMessages(scope,current,uid,'id,attachment_path,attachment_name,attachment_type,created_at').not('attachment_path','is',null).order('created_at',{ascending:false}).limit(60));
    if(!host?.isConnected||uid!==authUser()||current!==S.chatId)return;
    host.innerHTML=['image','video','file'].map(type=>'<section><h3>'+({image:'Rasmlar',video:'Videolar',file:'Fayllar va ovozlar'}[type])+'</h3><div class="mw25-media-grid">'+rows.filter(m=>m.attachment_type===type).map(m=>'<button type="button" data-v11="mw25-media-open" data-path="'+esc(m.attachment_path)+'" data-kind="'+type+'" aria-label="'+esc(m.attachment_name||'Media')+'">'+ico(type==='image'?'image':type==='video'?'image':'folder',24)+'<small>'+esc(m.attachment_name||'Media')+'</small></button>').join('')+'</div></section>').join('');
    for(const b of host.querySelectorAll('[data-kind="image"]')){
      const blob=await mediaRead(uid,b.dataset.path);
      if(blob&&host.isConnected&&b.isConnected&&uid===authUser()&&current===S.chatId){const img=document.createElement('img');img.alt='';const url=URL.createObjectURL(blob);mediaUrls.set(b,url);img.src=url;b.replaceChildren(img);}
    }
  }
  async function mw25OpenMedia(a){
    const uid=authUser(),thread=S.chatId;if(!uid||a.disabled)return;a.disabled=true;
    try{const blob=await mediaDownload(uid,a.dataset.path);if(uid!==authUser()||thread!==S.chatId||!a.isConnected)return;const url=URL.createObjectURL(blob);if(a.dataset.kind==='image'){const img=new Image();img.src=url;openImage(img,()=>URL.revokeObjectURL(url));}else{const link=document.createElement('a');link.href=url;link.download=a.getAttribute('aria-label')||'Media';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}}finally{a.disabled=false;}
  }
  window.addEventListener('online',async()=>{
    for(const item of pendingSends.values()){
      if(!item.payload||!item.failed||item.retrying||item.cancelled||!item.offline||item.thread.split('|')[0]!==authUser())continue;
      item.retrying=true;
      try{const sent=await submitPending(item);if(sent)displaySent(item,sent);}
      catch(err){item.offline=!navigator.onLine;finishPending(item.id,true);}
      finally{item.retrying=false;item.committing=false;}
    }
  });

  function mw25Albums(){
    const h=document.getElementById('msgs');if(!h)return;
    for(const album of [...h.querySelectorAll(':scope > .mw25-album')])album.replaceWith(...album.childNodes);
    let run=[],key='';
    function flush(){
      if(run.length>1){const grid=document.createElement('div');grid.className='mw25-album'+(run[0].querySelector('.mine')||run[0].classList.contains('mine')?' mine':'');run[0].before(grid);for(const n of run)grid.append(n);}
      run=[];key='';
    }
    for(const node of [...h.children]){
      const b=node.matches('[data-mw25-album]')?node:node.querySelector('[data-mw25-album]');
      const next=b?b.dataset.mw25Album+'|'+b.dataset.mw25Sender:'';
      if(!next){flush();continue;}
      if(key!==next){flush();key=next;}run.push(node);
    }
    flush();
  }
  function afterRender(rows,scope,older=false){
    restorePending();
    mw25Bottom();mw25PinBar();mw25Albums();
    if(!rows?.length)return;
    if(!older){syncLastDate(rows);historySetup(rows,scope);}
    hydrateSharedMods().catch(console.warn);
    const holder=document.getElementById('msgs');if(holder&&!holder.dataset.mwTheme)applyTheme(scope==='world'?'world':scope==='group'?S.chatId:'u:'+S.chatId).catch(console.warn);
    for(const m of rows)if(m.id)V.rows.set(rxKey(scope,m.id),m);
    while(V.rows.size>500)V.rows.delete(V.rows.keys().next().value);
    loadMedia(rows).catch(err=>console.warn('Chat media:',err));
    if(scope==='dm')refreshDmReceipts().catch(console.warn);
    if(scope==='world'||scope==='group')refreshRoomReceipts(scope,rows).catch(console.warn);
    const ids=rows.map(m=>m.id).filter(Boolean);
    if(!ids.length)return;
    DB.from('mw_message_reactions').select('message_id,user_id,emoji').eq('scope',scope).in('message_id',ids).then(({data,error})=>{
      if(error){console.warn('Reactions:',error.message);return}
      const map=new Map();
      for(const row of data||[]){
        const k=row.message_id+':'+row.emoji;
        const v=map.get(k)||{emoji:row.emoji,id:row.message_id,count:0,mine:false};
        v.count++;if(row.user_id===authUser())v.mine=true;map.set(k,v);
      }
      for(const id of ids){
        const container=document.querySelector('.mw11-bubble[data-v11-msg="'+id+'"] [data-v11-reactions="'+id+'"]');
        if(!container)continue;
        const chips=[...map.values()].filter(x=>x.id===id);
        container.innerHTML=chips.map(c=>'<button type="button" class="mw11-react-chip '+(c.mine?'mine':'')+'" data-v11="react" data-scope="'+scope+'" data-id="'+esc(id)+'" data-emoji="'+esc(c.emoji)+'">'+esc(c.emoji)+' '+c.count+'</button>').join('');
      }
    }).catch(console.warn);
  }

  const mimeTypes={
    'audio/webm':['webm','file'],'audio/ogg':['ogg','file'],'audio/mp4':['m4a','file'],
    'image/jpeg':['jpg','image'],'image/png':['png','image'],
    'image/webp':['webp','image'],'image/gif':['gif','image'],
    'video/mp4':['mp4','video'],'video/webm':['webm','video'],
    'application/pdf':['pdf','file'],'text/plain':['txt','file'],
    'application/zip':['zip','file'],'application/x-zip-compressed':['zip','file']
  };
  async function compressChatImage(file){
    if(file.size<=512000)return file;
    if(!await mwConfirm(file.type==='image/gif'?'GIF 500 KB dan katta. Kichraytirishda animatsiya saqlanmaydi. Davom etishga rozimisiz?':'Rasm 500 KB dan katta. Sifatini biroz pasaytirib 500 KB gacha kichraytirishga rozimisiz?'))throw Error('Rasm yuborish bekor qilindi');
    const bmp=await createImageBitmap(file);
    try{
      let scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
      for(let step=0;step<12;step++){
        const canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(bmp.width*scale));
        canvas.height=Math.max(1,Math.round(bmp.height*scale));
        const context=canvas.getContext('2d');
        context.drawImage(bmp,0,0,canvas.width,canvas.height);
        const quality=Math.max(.35,.86-step*.045);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
        if(blob&&blob.size<=512000){
          return new File([blob],file.name.replace(/\\.[^.]+$/,'')+'.webp',{type:'image/webp'});
        }
        scale*=.82;
      }
      throw Error('Bu rasmni 500 KB gacha kichraytirib bo‘lmadi. Boshqa rasm tanlang.');
    }finally{bmp.close?.()}
  }
  async function uploadAttachment(form,scope,threadId,selectedFile,expectedUid=authUser()){
    let file=selectedFile||form?.querySelector('input[name="attachment"]')?.files?.[0];
    if(!file)return {};
    const type=mimeTypes[file.type];
    if(!type)throw Error('Bu fayl turi qo‘llab-quvvatlanmaydi');
    if(type[1]==='image'){

      file=await compressChatImage(file);
      if(file.size>512000)throw Error('Rasm 500 KB dan oshmasin');
    }else if(file.size>10485760)throw Error('Fayl 10 MB dan oshmasin');
    if(!file.size)throw Error('Bo‘sh faylni yuborib bo‘lmaydi');
    const uid=authUser(),id=String(threadId||'');
    if(!uid||uid!==expectedUid)throw Error('Akkaunt o‘zgardi');
    const isUUID=/^[0-9a-f-]{36}$/i.test(id);
    if((scope==='dm'||scope==='group')&&!isUUID)throw Error('Suhbat topilmadi');
    const folder=scope==='dm'?'dm/'+uid+'/'+id:
      scope==='group'?'group/'+id+'/'+uid:'world/'+uid;
    const ext=file.type==='image/webp'?'webp':type[0];
    const path=folder+'/'+crypto.randomUUID()+'.'+ext;
    const result=await DB.storage.from('mw-chat').upload(path,file,{contentType:file.type,upsert:false});
    if(result.error)throw result.error;
    await mediaPut(uid,path,file);
    return {attachment_path:path,attachment_name:file.name.slice(0,140)||'Rasm',attachment_type:type[1]};
  }
  function selectedAttachments(form){
    const files=[...(form?.querySelector('input[name="attachment"]')?.files||[])];
    if(files.length>5)throw Error('Bir vaqtda ko‘pi bilan 5 ta rasm tanlang');
    if(files.length>1&&files.some(f=>!f.type.startsWith('image/')))throw Error('Bir nechta fayl yuborishda faqat rasm tanlang');
    return files;
  }
  // Private account-scoped media cache; only explicit downloads access the network.
  const mediaPrefix='mw-private-chat-media-v1-',mediaJobs=new Map(),mediaUrls=new Map(),mediaMemory=new Map(),mediaEpoch=new Map();
  const mediaKey=(uid,path)=>new URL('./__mw_local_media__/'+encodeURIComponent(uid)+'/'+encodeURIComponent(path),location.href).href;
  const memKey=(uid,path)=>uid+'|'+path;
  const mediaKind=m=>m.attachment_type==='image'?'image':m.attachment_type==='video'?'video':/^Ovozli xabar(?:\.webm|\.ogg|\.m4a)?$/i.test(m.attachment_name||'')?'audio':'file';
  function memPut(key,blob){mediaMemory.delete(key);mediaMemory.set(key,blob);let n=[...mediaMemory.values()].reduce((s,b)=>s+b.size,0);while(n>32*1024*1024||mediaMemory.size>40){const k=mediaMemory.keys().next().value;n-=mediaMemory.get(k).size;mediaMemory.delete(k);}}
  async function mediaRead(uid,path){const k=memKey(uid,path);if(mediaMemory.has(k))return mediaMemory.get(k);try{const c=await caches.open(mediaPrefix+uid),r=await c.match(mediaKey(uid,path));if(!r)return null;const b=await r.blob();if(uid===authUser())memPut(k,b);return b;}catch{return null;}}
  async function mediaPut(uid,path,blob,epoch=mediaEpoch.get(uid)||0){
    if(!blob?.size||uid!==authUser()||(mediaEpoch.get(uid)||0)!==epoch)return;
    memPut(memKey(uid,path),blob);
    try{const c=await caches.open(mediaPrefix+uid),key=mediaKey(uid,path);if(uid!==authUser()||(mediaEpoch.get(uid)||0)!==epoch)return;
      await c.put(key,new Response(blob,{headers:{'Content-Type':blob.type||'application/octet-stream','X-MW-Size':String(blob.size),'X-MW-Saved':String(Date.now())}}));
      if((mediaEpoch.get(uid)||0)!==epoch){await c.delete(key);return;}
      const keys=await c.keys();if(keys.length>6){const a=await Promise.all(keys.map(async req=>{const r=await c.match(req);return {req,n:Number(r?.headers.get('X-MW-Size'))||0,t:Number(r?.headers.get('X-MW-Saved'))||0};}));a.sort((x,y)=>x.t-y.t);let n=a.reduce((s,x)=>s+x.n,0);while(n>80*1024*1024||a.length>100){const x=a.shift();n-=x.n;await c.delete(x.req);}}
    }catch(err){console.warn('Local media cache:',err.message);}
  }
  async function mediaRemove(uid,path){if(!uid||!path)return;mediaMemory.delete(memKey(uid,path));try{const c=await caches.open(mediaPrefix+uid);await c.delete(mediaKey(uid,path));}catch{}}
  function mediaRelease(node){const u=mediaUrls.get(node);if(u){URL.revokeObjectURL(u);mediaUrls.delete(node);}}
  function mediaCleanup(all=false){for(const n of mediaUrls.keys())if(all||!n.isConnected)mediaRelease(n);if(all)mediaMemory.clear();}
  async function clearLocalMedia(uid=authUser()){
    if(!uid)return;mediaEpoch.set(uid,(mediaEpoch.get(uid)||0)+1);
    for(const key of mediaMemory.keys())if(key.startsWith(uid+'|'))mediaMemory.delete(key);
    if(uid===authUser())for(const n of [...mediaUrls.keys()]){mediaRelease(n);const b=n.closest('[data-v11-msg]'),m=b&&V.rows.get(rxKey(b.dataset.v11Scope,b.dataset.v11Msg));if(n.isConnected&&m&&n.dataset.mw11Media){n.innerHTML=mediaPlaceholder(m);n.dataset.mwMediaState='idle';}}
    try{await caches.delete(mediaPrefix+uid);}catch{}
  }
  setInterval(()=>mediaCleanup(),15000);
  function mediaPlaceholder(m,loading=false){
    const kind=mediaKind(m),label=kind==='image'?'Rasm':kind==='video'?'Video':kind==='audio'?'Ovozli xabar':esc(m.attachment_name||'Fayl');
    return '<button type="button" class="mw26-media-download" data-v11="media-download" '+(loading?'disabled aria-busy="true" ':'')+'aria-label="'+(loading?'Yuklanmoqda':'Yuklash')+'"><span class="mw26-download-circle">'+(loading?'<i class="mw26-download-spinner"></i>':ico('download',25))+'</span><span class="mw26-media-label">'+(loading?'Yuklanmoqda...':label)+'</span></button>';
  }
  function mediaMarkup(m){return '<div class="mw11-attachment mw26-media-frame mw26-media-'+mediaKind(m)+'" data-mw11-media="'+esc(m.attachment_path)+'" data-mw-media-state="idle">'+mediaPlaceholder(m)+'</div>';}
  function mediaRender(target,m,blob,uid){
    if(!target?.isConnected||uid!==authUser()||target.dataset.mw11Media!==m.attachment_path)return;
    const kind=mediaKind(m);mediaRelease(target);const url=URL.createObjectURL(blob);mediaUrls.set(target,url);const name=esc(m.attachment_name||'Fayl'),href=esc(url);
    if(kind==='image')target.innerHTML='<img class="mw11-image-message" src="'+href+'" alt="'+name+'" decoding="async">';
    else if(kind==='video')target.innerHTML='<video class="mw11-video-message" src="'+href+'" controls playsinline preload="metadata" aria-label="'+name+'"></video>';
    else if(kind==='audio')target.innerHTML='<audio class="mw25-voice" controls preload="metadata" src="'+href+'" aria-label="Ovozli xabar"></audio>';
    else target.innerHTML='<a class="mw11-file-message mw26-file-ready" href="'+href+'" download="'+name+'"><span>'+ico('file',22)+'</span><strong>'+name+'</strong><span>'+ico('download',20)+'</span></a>';
    target.dataset.mwMediaState='ready';
    const playable=target.querySelector('img,video,audio');if(playable)playable.addEventListener('error',()=>{if(!target.isConnected||uid!==authUser()||mediaUrls.get(target)!==url)return;mediaRelease(target);target.dataset.mwMediaState='idle';target.innerHTML=mediaPlaceholder(m);mediaRemove(uid,m.attachment_path);},{once:true});
  }
  async function mediaDownload(uid,path){
    const key=memKey(uid,path),epoch=mediaEpoch.get(uid)||0;const old=await mediaRead(uid,path);
    if(uid!==authUser()||(mediaEpoch.get(uid)||0)!==epoch)throw Error('Akkaunt o‘zgardi');if(old)return old;
    if(mediaJobs.has(key))return mediaJobs.get(key);
    const job=(async()=>{const r=await DB.storage.from('mw-chat').download(path);if(r.error)throw r.error;if(uid!==authUser()||(mediaEpoch.get(uid)||0)!==epoch)throw Error('Akkaunt o‘zgardi');const b=r.data;if(!b?.size||b.size>10485760)throw Error('Faylni yuklab bo‘lmadi');await mediaPut(uid,path,b,epoch);if(uid!==authUser()||(mediaEpoch.get(uid)||0)!==epoch)throw Error('Akkaunt o‘zgardi');return b;})();
    mediaJobs.set(key,job);try{return await job;}finally{if(mediaJobs.get(key)===job)mediaJobs.delete(key);}
  }
  async function mediaClick(button){
    const target=button.closest('.mw26-media-frame'),bubble=target?.closest('[data-v11-msg]'),uid=authUser(),thread=S.chatId;
    if(!target||!bubble||!uid||target.dataset.mwMediaState==='loading')return;
    const m=V.rows.get(rxKey(bubble.dataset.v11Scope,bubble.dataset.v11Msg));if(!m||m.attachment_path!==target.dataset.mw11Media)return;
    target.dataset.mwMediaState='loading';target.innerHTML=mediaPlaceholder(m,true);
    try{const blob=await mediaDownload(uid,m.attachment_path);if(uid!==authUser()||thread!==S.chatId)return;const live=document.querySelector('#msgs [data-v11-msg="'+m.id+'"] .mw26-media-frame');if(live)mediaRender(live,m,blob,uid);}
    catch(err){if(uid===authUser()&&thread===S.chatId){const live=document.querySelector('#msgs [data-v11-msg="'+m.id+'"] .mw26-media-frame');if(live&&live.dataset.mw11Media===m.attachment_path){live.dataset.mwMediaState='idle';live.innerHTML=mediaPlaceholder(m);}toast('Yuklanmadi. Qayta urinib ko‘ring.');}}
  }
  async function loadMedia(rows){
    const uid=authUser();if(!uid||!rows?.length)return;
    await Promise.all(rows.filter(m=>m.attachment_path&&m.id).map(async m=>{const target=document.querySelector('#msgs [data-v11-msg="'+m.id+'"] .mw26-media-frame');if(!target||target.dataset.mw11Media!==m.attachment_path||target.dataset.mwMediaState!=='idle')return;const blob=await mediaRead(uid,m.attachment_path);if(blob&&target.dataset.mwMediaState==='idle')mediaRender(target,m,blob,uid);}));
    mediaCleanup();
  }
  const previewUrls=new WeakMap();
  function clearPreviewUrls(form){
    for(const url of previewUrls.get(form)||[])URL.revokeObjectURL(url);
    previewUrls.delete(form);
  }
  function clearAttachment(form){
    const file=form?.querySelector('input[name="attachment"]');
    if(file)file.value='';
    attachmentSummary(form);
  }
  function attachmentSummary(form){
    const el=form?.querySelector('input[name="attachment"]');
    const box=form?.querySelector('.mw11-attachment-preview');
    if(!box)return;
    clearPreviewUrls(form);
    const files=[...(el?.files||[])];
    if(!files.length){box.hidden=true;box.innerHTML='';return}
    if(files.length>5){toast('Ko‘pi bilan 5 ta rasm tanlang');el.value='';box.hidden=true;box.innerHTML='';return}
    if(files.length>1&&files.some(f=>!f.type.startsWith('image/'))){toast('Bir nechta faylda faqat rasm bo‘lishi mumkin');el.value='';box.hidden=true;box.innerHTML='';return}
    const urls=[];
    box.hidden=false;
    box.innerHTML='<div class="mw11-previews">'+files.map(file=>{
      if(file.type.startsWith('image/')){
        const url=URL.createObjectURL(file);urls.push(url);
        return '<div class="mw11-preview-item"><img src="'+esc(url)+'" alt="Tanlangan rasm"><small>'+Math.ceil(file.size/1024)+' KB'+(file.size>512000?' · kichraytiriladi':'')+'</small></div>';
      }
      return '<div class="mw11-preview-item"><span>Fayl: '+esc(file.name.slice(0,55))+'</span></div>';
    }).join('')+'</div><button type="button" data-v11="clear-media" aria-label="Fayllarni olib tashlash">'+ico('x',18)+'</button>';
    previewUrls.set(form,urls);
  }

  function replyId(scope,thread){
    return V.reply?.scope===scope&&V.reply.thread===thread?V.reply.id:null;
  }
  function clearReply(){
    V.reply=null;
    const node=document.getElementById('mw11ReplyBar');
    if(node)node.remove();
  }
  function replyTo(m,scope){
    V.reply={scope,id:m.id,body:m.body||'',thread:scopeKey(scope)};
    close();
    const form=document.querySelector('#conversation .chat-compose');
    if(!form)return;
    document.getElementById('mw11ReplyBar')?.remove();
    form.insertAdjacentHTML('afterbegin','<div class="mw11-reply-bar" id="mw11ReplyBar">'+
      '<span><strong>'+T('replying')+'</strong><small>'+esc(V.reply.body.slice(0,150))+'</small></span>'+
      '<button type="button" data-v11="clear-reply" aria-label="Bekor qilish">×</button></div>');
    form.querySelector('input[name="body"]')?.focus();
  }
  async function loadPrefs(){
    if(!authUser())return;
    const uid=authUser();
    if(V.loadedFor&&V.loadedFor!==uid){V.rows.clear();V.reply=null;V.prefs.clear();V.filter='all';V.search='';}
    const r=await DB.from('mw_chat_preferences').select('thread_key,muted,muted_until,pinned,archived,last_read_at').eq('user_id',uid);
    if(r.error){console.warn(r.error);return}
    if(uid!==authUser())return;
    V.prefs=new Map((r.data||[]).map(x=>[x.thread_key,x]));
    V.loadedFor=uid;
    decorateInbox();
  }
  function getPref(thread){return V.prefs.get(thread)||{thread_key:thread,pinned:false,muted:false,archived:false,last_read_at:null}}
  function isMuted(thread){const p=getPref(thread);return !!p.muted||Date.parse(p.muted_until)>Date.now()}
  async function changePref(thread,field){
    if(!authUser())return;
    const pref=getPref(thread),next={...pref,[field]:field==='muted'?!isMuted(thread):!pref[field]};if(field==='muted')next.muted_until=null;
    const save={user_id:authUser(),thread_key:thread,muted:!!next.muted,muted_until:next.muted_until||null,pinned:!!next.pinned,archived:!!next.archived,
      last_read_at:next.last_read_at||null,updated_at:new Date().toISOString()};
    const r=await DB.from('mw_chat_preferences').upsert(save,{onConflict:'user_id,thread_key'});
    if(r.error)throw r.error;
    V.prefs.set(thread,next);close();chatRows();decorateInbox();
  }
  async function markRead(thread){
    if(!authUser())return;
    const pref=getPref(thread),value={user_id:authUser(),thread_key:thread,last_read_at:new Date().toISOString(),updated_at:new Date().toISOString()};
    V.prefs.set(thread,{...pref,...value});
    const r=await DB.from('mw_chat_preferences').upsert(value,{onConflict:'user_id,thread_key'});
    if(r.error)console.warn('Mark read:',r.error.message);
    if(thread.startsWith('u:')){
      const uid=authUser(),privacy=await DB.from('mw_chat_settings').select('share_read_receipts').eq('user_id',uid).maybeSingle();
      if(privacy.error||privacy.data?.share_read_receipts===false||authUser()!==uid)return;
      const other_user_id=thread.slice(2);
      DB.from('mw_dm_reads').upsert({reader_id:authUser(),other_user_id,last_read_at:new Date().toISOString()},
        {onConflict:'reader_id,other_user_id'}).then(({error})=>{if(error)console.warn('DM read:',error.message)});
    }
    decorateInbox();
  }
  async function refreshRequestPeers(force=false){
    const uid=authUser();if(!uid)return;
    if(V.requestUid!==uid){V.requestUid=uid;V.requestPeers=new Set();V.requestAt=0;}
    if(!force&&Date.now()-(V.requestAt||0)<15000)return;
    V.requestAt=Date.now();
    const [incoming,following]=await Promise.all([
      DB.from('mw_dm_contact_history').select('sender_id').eq('recipient_id',uid),
      DB.from('follows').select('following_id').eq('follower_id',uid)
    ]);
    if(incoming.error||following.error||authUser()!==uid)return;
    const own=new Set((following.data||[]).map(x=>x.following_id));
    const next=new Set((incoming.data||[]).map(x=>x.sender_id).filter(id=>!own.has(id)));
    const changed=next.size!==V.requestPeers.size||[...next].some(id=>!V.requestPeers.has(id));
    V.requestPeers=next;
    if(changed&&S.page==='chat')decorateInbox();
  }
  async function searchAllPeople(){
    const q=V.search.trim().replace(/^@/,'').replace(/[%*,()]/g,'').slice(0,30);
    const uid=authUser();if(!q||!uid)return;
    const req=(V.peopleSeq||0)+1;V.peopleSeq=req;
    const p=check(await DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until').neq('id',uid).or('username.ilike.%'+q+'%,display_name.ilike.%'+q+'%').limit(50));
    const settings=p.length?check(await DB.from('mw_chat_settings').select('user_id,discoverable').in('user_id',p.map(x=>x.id))):[];
    if(req!==V.peopleSeq||S.page!=='chat'||authUser()!==uid||V.search.trim().replace(/^@/,'').replace(/[%*,()]/g,'').slice(0,30)!==q)return;
    const rows=document.getElementById('chatRows');if(!rows)return;
    const hidden=new Set(settings.filter(x=>x.discoverable===false).map(x=>x.user_id));
    const visible=p.filter(x=>!hidden.has(x.id)&&!(S.chatPeers||[]).includes(x.id));
    document.getElementById('mw11GlobalResults')?.remove();
    rows.insertAdjacentHTML('beforeend','<div id="mw11GlobalResults"><h3 class="mw-public-groups-title">Akkauntlar</h3>'+ (visible.map(x=>'<button type="button" class="mw-member-option mw-global-person" data-act="chatStart" data-id="'+esc(x.id)+'">'+avatar(x)+'<span><b>'+esc(x.display_name||x.username)+tick(x)+'</b><small>@'+esc(x.username)+'</small></span></button>').join('')||'<p class="muted">Boshqa akkaunt topilmadi</p>')+'</div>');
  }
  function decorateInbox(){
    const rows=document.getElementById('chatRows');
    if(!rows||S.page!=='chat')return;
    const title=document.querySelector('.chat-title');
    document.getElementById('mw11SavedOpen')?.remove();
    if(title&&!document.getElementById('mw11InboxControls')){
      title.insertAdjacentHTML('afterend','<div class="mw11-inbox-controls" id="mw11InboxControls">'+
        '<input type="search" id="mw11InboxSearch" class="field" placeholder="'+T('search')+'" value="'+esc(V.search)+'">'+
        '<div class="mw11-tabs">'+['all','unread','archive','requests'].map(k=>'<button type="button" data-v11="filter" data-filter="'+k+'" class="'+(V.filter===k?'active':'')+'">'+T(k)+'</button>').join('')+'</div></div>');
    }
    const list=[...rows.querySelectorAll('.chat-peer')];
    refreshRequestPeers().catch(console.warn);
    const activity=p=>{
      const id=p.dataset.id||'';
      const key=p.classList.contains('mw-group-item')?'g:'+id:id==='world'?'world':'u:'+id;
      if(key==='world')return S.mwWorldTime||0;
      if(key.startsWith('g:'))return window.MWChat?.activity?.(id)||0;
      return S.mwDirectTimes?.[id]||0;
    };
    const keyOf=p=>{
      const id=p.dataset.id;
      return p.classList.contains('mw-group-item')?'g:'+id:id==='world'?'world':'u:'+id;
    };
    const previous=list.slice();
    list.sort((a,b)=>Number(getPref(keyOf(b)).pinned)-Number(getPref(keyOf(a)).pinned)||activity(b)-activity(a));
    const reorder=list.some((node,i)=>node!==previous[i]);
    for(const p of list){
      const thread=keyOf(p),pref=getPref(thread);
      const label=(p.textContent||'').toLowerCase();
      const unread=!!p.querySelector('.chat-unread')||
        (thread.startsWith('g:')&&activity(p)>new Date(pref.last_read_at||'1970-01-01').getTime());
      const isRequest=thread.startsWith('u:')&&V.requestPeers?.has(p.dataset.id);
      p.hidden=(V.filter==='requests'?!isRequest:!!isRequest||((V.filter==='archive')!==!!pref.archived))||
        (V.filter==='unread'&&!unread)||(V.search&&!label.includes(V.search.toLowerCase()));
      const old=p.querySelector('.mw11-chat-options');if(old)old.remove();
      p.dataset.mw11Thread=thread;
      p.title='Chatni ochish · Sozlamalar uchun bosib turing';
      let flag=p.querySelector('.mw11-chat-flag');
      const flagKey=String(!!pref.pinned)+String(!!pref.muted);
      if(p.dataset.flagKey!==flagKey){flag?.remove();if(pref.pinned||pref.muted)p.insertAdjacentHTML('beforeend','<span class="mw11-chat-flag">'+(pref.pinned?ico('bookmark',15):'')+(pref.muted?ico('bell',15):'')+'</span>');p.dataset.flagKey=flagKey;}
      if(reorder)rows.append(p);
    }
    let empty=document.getElementById('mw11NoResults');
    if(!empty){rows.insertAdjacentHTML('beforeend','<p class="muted mw11-no-results" id="mw11NoResults">'+T('empty')+'</p>');empty=document.getElementById('mw11NoResults')}
    if(empty)empty.hidden=list.some(p=>!p.hidden)||!!V.search.trim();
    clearTimeout(V.peopleTimer);
    if(V.search.trim())V.peopleTimer=setTimeout(()=>searchAllPeople().catch(console.warn),250);
    else{V.peopleSeq=(V.peopleSeq||0)+1;document.getElementById('mw11GlobalResults')?.remove();}
  }
  async function fetchMessage(scope,id){
    const existing=V.rows.get(rxKey(scope,id));if(existing)return existing;
    const table=scope==='group'?'mw_group_messages':scope==='world'?'world_chat_messages':'messages';
    const res=await DB.from(table).select('*').eq('id',id).maybeSingle();
    if(res.error)throw res.error;
    if(res.data)V.rows.set(rxKey(scope,id),res.data);
    return res.data;
  }
  const L=(uz,ru,en)=>S.lang==='ru'?ru:S.lang==='en'?en:uz;
  async function menu(scope,id){
    const thread=S.chatId,m=await fetchMessage(scope,id);if(!m||S.chatId!==thread)return;
    V.activeMessage={scope,id};
    const own=isMine(m,scope);
    let moderator=false;
    if(scope==='group'&&thread?.startsWith('g:')&&!m.is_join_event){const gid=thread.slice(2),g=window.MWChat?.groups?.().find(x=>x.id===gid);moderator=g?.owner_id===authUser();if(!moderator){const r=await DB.from('mw24_group_admins').select('user_id').eq('group_id',gid).eq('user_id',authUser()).maybeSingle();moderator=!!r.data;}if(S.chatId!==thread)return;}
    const emoji=['👍','❤️','😂','🔥','👏','😮','🎉','😢'];
    const attrs=' data-id="'+esc(id)+'" data-scope="'+scope+'"';
    const action=(name,glyph,label,danger=false)=>'<button type="button" class="'+(danger?'danger-text':'')+'" data-v11="'+name+'"'+attrs+'>'+ico(glyph,18)+'<span>'+esc(label)+'</span></button>';
    dialog(L('Xabar amallari','Действия с сообщением','Message actions'),'<div class="mw11-compact-menu"><div class="mw11-emoji-row">'+emoji.map(em=>'<button type="button" data-v11="react"'+attrs+' data-emoji="'+em+'">'+em+'</button>').join('')+'</div><div class="mw11-actions">'+
      action('reply','chat',T('reply'))+action('mw25-pin','bookmark','Mahkamlash')+action('copy','copy',T('copy'))+(own?action('edit','edit',T('edit')):'')+(!own?action('report-user','flag','Shikoyat',true):'')+(moderator&&!own?action('moderate-delete','trash','Hamma uchun o‘chirish',true):'')+action('delete','trash',T('remove'),true)+'</div></div>');
  }
  function editForm(scope,id,m){
    dialog(T('edit'),'<form id="mw11EditMessage" data-scope="'+scope+'" data-id="'+esc(id)+'">'+
      '<textarea class="field" name="body" maxlength="2000" required rows="4">'+esc(m.body||'')+'</textarea>'+
      '<button class="btn" type="submit">'+T('confirm')+'</button></form>');
  }
  async function saveEdit(form){
    const scope=form.dataset.scope,id=form.dataset.id,body=String(new FormData(form).get('body')||'').trim();
    if(!body||body.length>2000)throw Error('Xabar 1–2000 belgi bo‘lishi kerak');
    const table=scope==='group'?'mw_group_messages':scope==='world'?'world_chat_messages':'messages';
    const col=scope==='world'?'author_id':'sender_id';
    const r=await DB.from(table).update({body,edited_at:new Date().toISOString()}).eq('id',id).eq(col,authUser()).select('id');
    if(r.error)throw r.error;
    if(!r.data?.length)throw Error('Xabarni faqat muallif tahrirlay oladi');
    V.rows.delete(rxKey(scope,id));
    close();await refreshThread();
  }
  const forgotten=new Set();
  function forgetKey(scope,id){return authUser()+'|'+scope+'|'+id;}
  function forgetMessage(scope,id){
    const old=V.rows.get(rxKey(scope,id));if(old?.attachment_path)mediaRemove(authUser(),old.attachment_path);
    forgotten.add(forgetKey(scope,id));while(forgotten.size>2000)forgotten.delete(forgotten.values().next().value);V.rows.delete(rxKey(scope,id));
    for(const [key,entry] of recentThreads)if(key.startsWith(authUser()+'|'))entry.rows=entry.rows.filter(m=>m.id!==id);
    const node=document.querySelector('#msgs [data-v11-msg="'+id+'"]');
    if(node)(node.closest('.mw11-group-message')||node).remove();
  }
  let remoteDeleteTimer=0;
  function onRemoteDelete(scope,id){
    if(!id||!authUser())return;
    const known=V.rows.has(rxKey(scope,id))||[...recentThreads.entries()].some(([key,value])=>key.startsWith(authUser()+'|')&&value.rows.some(m=>m.id===id))||!!document.querySelector('#msgs [data-v11-msg="'+id+'"]');
    if(!known)return;
    const open=!!document.querySelector('#msgs [data-v11-msg="'+id+'"]');
    forgetMessage(scope,id);
    clearTimeout(remoteDeleteTimer);
    const uid=authUser(),thread=S.chatId;
    remoteDeleteTimer=setTimeout(()=>{if(uid!==authUser()||S.page!=='chat'||S.chatId!==thread)return;if(S.mw11MobileOpen||!matchMedia('(max-width:760px)').matches){if(open)refreshThread().catch(console.warn);}else chats().catch(console.warn);},300);
  }
  function deleteChoice(title,description,allowBoth,bothLabel,execute){
    dialog(title,'<form id="mw11DeleteChoice" class="mw11-delete-choice"><p>'+esc(description)+'</p>'+
      (allowBoth?'<label><input type="checkbox" name="both"><span>'+esc(bothLabel)+'</span></label>':'')+
      '<div class="mw11-delete-buttons"><button type="button" data-v11="cancel-delete">'+esc(L('Bekor qilish','Отмена','Cancel'))+'</button><button type="submit" class="danger-text">'+esc(T('remove'))+'</button></div></form>');
    const form=document.getElementById('mw11DeleteChoice');
    form.addEventListener('submit',async ev=>{ev.preventDefault();ev.stopPropagation();const submit=form.querySelector('[type="submit"]');if(submit.disabled)return;submit.disabled=true;try{await execute(!!form.elements.both?.checked);}catch(err){toast(err.message||'Xatolik');}finally{submit.disabled=false;}});
  }
  async function deleteMessage(scope,id){
    const original=await fetchMessage(scope,id),uid=authUser(),thread=S.chatId;
    if(!original||!uid)return;
    const own=isMine(original,scope),peer=scope==='dm'?(own?original.recipient_id:original.sender_id):null;
    deleteChoice(T('remove'),L('Xabarni o‘chirasizmi?','Удалить сообщение?','Delete this message?'),scope==='dm'||own,scope==='dm'?L('U uchun ham o‘chirish','Удалить и у собеседника','Delete for the other person too'):L('Hamma uchun o‘chirish','Удалить у всех','Delete for everyone'),async both=>{
      if(authUser()!==uid)throw Error('Akkaunt o‘zgardi');
      if(both&&scope==='dm')check(await DB.rpc('mw_delete_direct_for_both',{p_peer:peer,p_message:id}));
      else if(both&&own){
        const table=scope==='group'?'mw_group_messages':'world_chat_messages';
        const col=scope==='group'?'sender_id':'author_id';
        const deleted=check(await DB.from(table).delete().eq('id',id).eq(col,uid).select('id'));
        if(!deleted.length)throw Error(L('O‘chirishga ruxsat yo‘q','Нет разрешения','Permission denied'));
      }else check(await DB.from('mw_hidden_messages').insert({user_id:uid,scope,message_id:id}));
      if(both&&own&&original.attachment_path){
        const removed=await DB.storage.from('mw-chat').remove([original.attachment_path]);if(removed.error)console.warn('Media cleanup:',removed.error);
        V.mediaCache.delete(original.attachment_path);
      }
      forgetMessage(scope,id);close();
      if(S.page==='chat'&&S.chatId===thread)await refreshThread();
    });
  }
  function deleteThread(thread){
    const uid=authUser(),peer=thread.slice(2);
    if(!uid||!thread.startsWith('u:'))return;
    deleteChoice(L('Chatni o‘chirish','Удалить чат','Delete chat'),L('Suhbatdagi xabarlar o‘chiriladi.','Сообщения в чате будут удалены.','Messages in this chat will be removed.'),true,L('U uchun ham o‘chirish','Удалить и у собеседника','Delete for the other person too'),async both=>{
      if(authUser()!==uid)throw Error('Akkaunt o‘zgardi');
      if(both)check(await DB.rpc('mw_delete_direct_for_both',{p_peer:peer}));
      else check(await DB.from('mw_cleared_chats').upsert({user_id:uid,peer_id:peer,cleared_at:new Date().toISOString()},{onConflict:'user_id,peer_id'}));
      recentThreads.delete(uid+'|'+peer);V.rows.clear();
      S.chatPeers=(S.chatPeers||[]).filter(x=>x!==peer);S.chatUnread?.delete(peer);
      if(S.mwDirectTimes)delete S.mwDirectTimes[peer];if(S.mwLastMessage)delete S.mwLastMessage[peer];
      close();if(S.chatId===peer){S.chatId=null;backMobileThread();}await chats();
    });
  }
  async function react(scope,id,emoji){
    const base=DB.from('mw_message_reactions');
    const prev=await base.select('emoji').eq('scope',scope).eq('message_id',id).eq('user_id',authUser()).maybeSingle();
    if(prev.error)throw prev.error;
    let res;
    if(prev.data?.emoji===emoji){
      res=await DB.from('mw_message_reactions').delete().eq('scope',scope).eq('message_id',id).eq('user_id',authUser());
    }else if(prev.data){
      res=await DB.from('mw_message_reactions').update({emoji}).eq('scope',scope).eq('message_id',id).eq('user_id',authUser());
    }else{
      res=await DB.from('mw_message_reactions').insert({scope,message_id:id,user_id:authUser(),emoji});
    }
    if(res.error)throw res.error;
    close();const row=V.rows.get(rxKey(scope,id));if(row)afterRender([row],scope);
  }

  async function saveMessage(scope,id){
    const m=await fetchMessage(scope,id);
    if(!m)throw Error('Xabar topilmadi');
    const r=await DB.from('mw_saved_messages').insert({user_id:authUser(),scope,message_id:id,body_snapshot:m.body||''});
    if(r.error&&r.error.code!=='23505')throw r.error;
    close();toast(r.error?.code==='23505'?'Bu xabar avval saqlangan':'Xabar saqlandi');
  }
  async function savedMessages(){
    if(!authUser())return;
    const r=await DB.from('mw_saved_messages').select('id,scope,message_id,body_snapshot,created_at').eq('user_id',authUser()).order('created_at',{ascending:false}).limit(100);
    if(r.error)throw r.error;
    dialog(T('save'),'<div class="mw11-saved-list">'+(r.data||[]).map(row=>
      '<div class="mw11-saved-item"><span><small>'+esc(row.scope==='dm'?'Shaxsiy':row.scope==='group'?'Guruh':'Umumiy')+' · '+esc(new Date(row.created_at).toLocaleDateString())+'</small>'+
      '<strong>'+esc(row.body_snapshot||'')+'</strong></span>'+
      '<button data-v11="saved-delete" data-id="'+esc(row.id)+'" title="'+T('remove')+'">'+ico('x',17)+'</button></div>').join('')+
      (r.data?.length?'':'<p class="muted">'+T('empty')+'</p>')+'</div>');
  }
  async function deleteSaved(id){
    const res=await DB.from('mw_saved_messages').delete().eq('user_id',authUser()).eq('id',id);
    if(res.error)throw res.error;
    await savedMessages();
  }

  async function refreshThread(){
    if(S.page!=='chat')return;
    if(S.chatId?.startsWith('g:'))await window.MWChat?.openGroup?.(S.chatId.slice(2));
    else if(S.chatId==='world')await worldConversation();
    else if(S.chatId)await conversation(S.chatId);
  }
  async function forwardMenu(scope,id){
    const m=await fetchMessage(scope,id);if(!m)return;
    V.activeMessage={scope,id};
    const directs=(S.chatPeers||[]).filter(x=>x!==authUser());
    const groups=window.MWChat?.groups?.()||[];
    dialog(T('forward'),'<div class="mw11-actions">'+

      directs.map(x=>'<button data-v11="forward-send" data-dest="u:'+esc(x)+'">'+ico('user',17)+' '+esc(S.chatUsers?.[x]?.display_name||S.chatUsers?.[x]?.username||x.slice(0,8))+'</button>').join('')+
      groups.map(x=>'<button data-v11="forward-send" data-dest="g:'+esc(x.id)+'">'+ico('users',17)+' '+esc(x.name)+'</button>').join('')+'</div>');
  }
  async function forwardTo(dest){
    const ref=V.activeMessage,m=ref?await fetchMessage(ref.scope,ref.id):null;
    if(!m||!m.body)throw Error('Xabar topilmadi');
    const body='↪ '+m.body.slice(0,1998);
    let r;
    if(dest==='world')r=await DB.from('mw_group_messages').insert({group_id:MW_WORLD_GROUP,sender_id:authUser(),body});
    else if(dest.startsWith('g:'))r=await DB.from('mw_group_messages').insert({group_id:dest.slice(2),sender_id:authUser(),body});
    else r=await DB.from('messages').insert({sender_id:authUser(),recipient_id:dest.slice(2),body});
    if(r.error)throw r.error;
    close();
    S.chatId=dest.startsWith('u:')?dest.slice(2):dest;
    await go('chat');
  }
  const themes=[
    ['standard','','Standart ko‘k'],
    ['forest','','Tayga'],['stone','','Qoyalar'],['grass','','Jungli'],['oak','','O‘rmon'],
    ['sunset','','Oltin vodiy'],['night','','Deep Dark'],['desert','','End'],
    ['nether','','Nether'],['ocean','','Tog‘ ko‘li'],['sky','','Qorli tog‘'],
    ['autumn','','Yomg‘irli o‘rmon'],['embers','','Nether uchqunlari'],['snow','','Qorli tog‘lar'],
    ['portal','','End olami'],['fireflies','','Sirli jungli']
  ];
  const premiumThemes=new Set(themes.slice(11).map(x=>x[0]));
  const themeStorage=thread=>'mw_theme_'+(authUser()||'guest')+'_'+thread;
  async function themeAccess(thread){
    if(thread==='world')return {edit:!!(S.me?.is_admin&&S.me?.username==='admin'),premium:false};
    if(thread.startsWith('g:')){
      const id=thread.slice(2);
      const [g,mark]=await Promise.all([
        DB.from('mw_groups').select('owner_id').eq('id',id).maybeSingle(),
        DB.from('mw_group_badges').select('group_id,verified_until').eq('group_id',id).maybeSingle()
      ]);
      if(g.error)throw g.error;if(mark.error)throw mark.error;
      return {edit:g.data?.owner_id===authUser(),premium:!!mark.data&&(!mark.data.verified_until||new Date(mark.data.verified_until)>new Date())};
    }
    const valid=!!S.me?.verified&&(!S.me?.verified_until||new Date(S.me.verified_until)>new Date());
    return {edit:true,premium:valid};
  }
  let ambient=null;
  function paintAmbient(button,on){
    if(!button)return;
    button.setAttribute('aria-pressed',String(on));button.classList.toggle('is-selected',on);
    button.innerHTML=ico(on?'volume-on':'volume-off',24)+'<span>Fon ovozi</span><small>'+(on?'Yoqilgan':'O‘chirilgan')+'</small>';
  }
  function stopAmbient(){
    if(ambient){const old=ambient;ambient=null;try{old.source.stop();}catch{}old.ctx.close().catch(()=>{});}
    document.querySelectorAll('[data-v11="ambient-toggle"]').forEach(b=>paintAmbient(b,false));
  }
  function toggleAmbient(button,id){
    if(ambient){stopAmbient();return;}
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){toast('Ovoz qo‘llab-quvvatlanmaydi');return;}
    const ctx=new Audio(),buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=buffer.getChannelData(0);
    let previous=0;for(let i=0;i<samples.length;i++){const noise=Math.random()*2-1;previous=.96*previous+.04*noise;samples[i]=id==='autumn'?noise*.17+previous*.6:previous;}
    const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=id==='autumn'?3200:id==='embers'?240:850;
    const gain=ctx.createGain();gain.gain.value=.17;
    source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();
    ambient={ctx,source,thread:S.chatId};paintAmbient(button,true);ctx.resume().catch(()=>stopAmbient());
  }
  function ambientControl(){document.querySelector('#conversation .mw-ambient-toggle')?.remove();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAmbient();});
  setInterval(()=>{if(ambient&&(S.page!=='chat'||S.chatId!==ambient.thread||!S.mw11MobileOpen&&innerWidth<=760))stopAmbient();},500);
  const themeCache=new Map();
  async function applyTheme(thread){
    const target=document.querySelector('#conversation #msgs');
    if(!target||!thread)return;
    const cacheKey=authUser()+'|'+thread;
    const cached=themeCache.get(cacheKey);if(cached)target.dataset.mwTheme=cached;
    let id='standard';
    if(thread==='world'){
      const r=await DB.from('mw_world_theme').select('theme_id').eq('singleton',true).maybeSingle();
      if(!r.error)id=r.data?.theme_id||id;
    }else if(thread.startsWith('g:')){
      const r=await DB.from('mw_group_themes').select('theme_id').eq('group_id',thread.slice(2)).maybeSingle();
      if(!r.error)id=r.data?.theme_id||id;
    }else{
      try{id=localStorage.getItem(themeStorage(thread))||id}catch{}
    }
    if(S.chatId!==thread&&!(S.chatId===thread.slice(2)))return;
    if(premiumThemes.has(id)){
      const access=await themeAccess(thread);
      if(!access.premium)id='standard';
    }
    if(S.chatId!==thread&&!(S.chatId===thread.slice(2)))return;
    const holder=document.querySelector('#conversation #msgs');
    if(!holder||!themes.some(t=>t[0]===id))return;
    if(holder.dataset.mwTheme===id&&holder.dataset.mwThemeReady==='1')return;
    stopAmbient();themeCache.set(cacheKey,id);holder.dataset.mwTheme=id;holder.dataset.mwThemeReady='1';ambientControl(id);
    holder.querySelector('.mw-theme-particles')?.remove();
    const symbols={autumn:'',embers:'',snow:'',portal:'',fireflies:''};
    if(Object.hasOwn(symbols,id)&&!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const particles=document.createElement('div');
      particles.className='mw-theme-particles';
      particles.setAttribute('aria-hidden','true');
      for(let i=0,n=(innerWidth<=760||navigator.hardwareConcurrency<=4)?3:6;i<n;i++){
        const particle=document.createElement('span');
        particle.className='mw-theme-particle';
        particle.textContent=symbols[id];
        particle.style.left=((i*19+7)%94)+'%';particle.style.setProperty('--particle-drift',((i%5)-2)*28+'px');
        particle.style.animationDelay=(-i*1.8)+'s';
        particle.style.animationDuration=(12+i%4*3)+'s';
        particles.append(particle);
      }
      holder.prepend(particles);
    }
  }
  async function themePicker(thread){
    const access=await themeAccess(thread);
    if(!access.edit){toast('Chat fonini faqat guruh egasi o‘zgartirishi mumkin');return;}
    const current=document.querySelector('#conversation #msgs')?.dataset.mwTheme||'standard';
    dialog('Minecraft chat fonlari','<p class="muted">Standart ko‘k fon, 10 ta Minecraft manzarasi va 5 ta maxsus animatsiyali fon.</p>'+
      '<div class="mw-theme-grid">'+themes.map(([id,emoji,label])=>
        '<button type="button" data-v11="theme-select" data-thread="'+esc(thread)+'" data-theme="'+id+'" '+
        ((!access.edit||(premiumThemes.has(id)&&!access.premium))?'disabled ':'')+
        'class="mw-theme-choice '+(id===current?'chosen':'')+'">'+
        '<span class="mw-theme-swatch" data-theme="'+id+'">'+'</span>'+
        '<strong>'+esc(label)+'</strong><small>'+(premiumThemes.has(id)?'Premium':'Oddiy')+'</small></button>').join('')+'</div>'+
      '<p class="muted mw-theme-credit">Maxsus fonlarda yengil zarracha animatsiyasi va ixtiyoriy fon ovozi mavjud.</p>');
  }
  async function selectTheme(thread,id){
    if(!themes.some(t=>t[0]===id))throw Error('Fon topilmadi');
    const access=await themeAccess(thread);
    if(!access.edit)throw Error('Bu chat fonini o‘zgartirishga ruxsat yo‘q');
    if(premiumThemes.has(id)&&!access.premium)throw Error('Bu fon faqat ko‘k belgili chatlar uchun');
    if(thread==='world'){
      check(await DB.from('mw_world_theme').upsert({singleton:true,theme_id:id,updated_at:new Date().toISOString()},{onConflict:'singleton'}));
    }else if(thread.startsWith('g:')){
      check(await DB.from('mw_group_themes').upsert({group_id:thread.slice(2),theme_id:id,updated_at:new Date().toISOString()},{onConflict:'group_id'}));
    }else localStorage.setItem(themeStorage(thread),id);
    close();await applyTheme(thread);toast('Chat foni o‘zgartirildi');
  }

  function chatOptions(thread,inside=false){
    const pref=getPref(thread),group=thread.startsWith('g:'),g=group?window.MWChat?.groups?.().find(x=>x.id===thread.slice(2)):null;
    const tile=(glyph,label,attrs,active=false,danger=false)=>'<button type="button" class="mw-chat-menu-tile'+(active?' is-selected':'')+(danger?' danger-text':'')+'" '+attrs+'>'+ico(glyph,24)+'<span>'+esc(label)+'</span></button>';
    const attrs='data-v11="pref" data-thread="'+esc(thread)+'" data-field="';
    const remove=group?(g?.owner_id===authUser()?tile('trash',L('Guruhni o‘chirish','Удалить группу','Delete group'),'data-mw="delete-group" data-id="'+esc(g.id)+'"',false,true):tile('logout',L('Guruhdan chiqish','Покинуть группу','Leave group'),'data-mw="leave-group" data-id="'+esc(thread.slice(2))+'"',false,true)):tile('trash',L('Chatni o‘chirish','Удалить чат','Delete chat'),'data-v11="delete-thread" data-thread="'+esc(thread)+'"',false,true);
    dialog(L('Chat sozlamalari','Настройки чата','Chat settings'),'<div class="mw-chat-menu-grid">'+
      tile('bookmark',T(pref.pinned?'unpin':'pin'),attrs+'pinned"',pref.pinned)+
      tile('bell',T(isMuted(thread)?'unmute':'mute'),attrs+'muted"',isMuted(thread))+
      tile('clock','Vaqtinchalik ovozsiz','data-v11="mw25-mute" data-thread="'+esc(thread)+'"')+
      tile('folder',T(pref.archived?'unarch':'arch'),attrs+'archived"',pref.archived)+
      (inside?tile('image','Chat mediasi','data-v11="mw25-media" data-thread="'+esc(thread)+'"'):'')+
      (inside&&group?tile('poll','So‘rovnomalar','data-mw25="polls" data-group="'+esc(thread.slice(2))+'"'):'')+
      (inside?'<div id="mwThemeOption" hidden></div>':remove)+(inside&&premiumThemes.has(document.querySelector('#msgs')?.dataset.mwTheme)?'<button type="button" class="mw-chat-menu-tile" data-v11="ambient-toggle" data-thread="'+esc(thread)+'"></button>':'')+'</div>');
    paintAmbient(document.querySelector('[data-v11="ambient-toggle"]'),!!ambient&&ambient.thread===S.chatId);
    const option=document.getElementById('mwThemeOption');
    if(option)themeAccess(thread).then(access=>{if(option.isConnected&&access.edit)option.outerHTML=tile('image',L('Chat foni','Фон чата','Chat background'),'data-v11="theme-open" data-thread="'+esc(thread)+'"');}).catch(console.warn);
  }
  function openImage(img,release=null){
    const modal=document.createElement('dialog');modal.className='mw11-image-viewer';modal.innerHTML='<button type="button" aria-label="'+esc(L('Yopish','Закрыть','Close'))+'">'+ico('x',24)+'</button><img alt="">';
    modal.querySelector('img').src=img.currentSrc||img.src;
    const end=()=>{modal.close();modal.remove();if(release)release();};
    modal.addEventListener('click',ev=>{if(ev.target===modal||ev.target.closest('button'))end();});
    modal.addEventListener('cancel',ev=>{ev.preventDefault();end();});
    document.body.append(modal);modal.showModal();
  }
  function messageAt(ev){
    const direct=ev.target.closest('.mw11-bubble[data-v11-msg]');if(direct)return direct;
    if(!ev.target.closest('#msgs')||ev.target.closest('button,a,input,video,.mw-join-event,.mw11-date'))return null;
    const holder=document.getElementById('msgs');
    for(const node of holder.querySelectorAll('.mw11-bubble[data-v11-msg]')){const rect=node.getBoundingClientRect();if(ev.clientY>=rect.top&&ev.clientY<=rect.bottom)return node;}
    return null;
  }
  function handle(e){
    if(V.longPressTriggered){V.longPressTriggered=false;e.preventDefault();e.stopImmediatePropagation();return}
    if(Date.now()<(V.swipeUntil||0)&&e.target.closest('#msgs')){e.preventDefault();e.stopImmediatePropagation();return;}
    const image=e.target.closest('#msgs .mw11-image-message');if(image){e.preventDefault();e.stopImmediatePropagation();openImage(image);return;}
    if(e.target.closest('#msgs a[href],#msgs video,#msgs audio'))return;
    if(e.target.closest('.mw-chat-mod-card,.mw-chat-mod-more'))return;
    const a=e.target.closest('[data-v11]');
    if(!a){
      const bubble=messageAt(e);
      if(bubble&&!e.target.closest('.mw11-react-chip')){
        e.preventDefault();e.stopImmediatePropagation();
        menu(bubble.dataset.v11Scope,bubble.dataset.v11Msg).catch(err=>toast(err.message));
      }
      return;
    }
    e.preventDefault();e.stopImmediatePropagation();
    const act=a.dataset.v11,scope=a.dataset.scope,id=a.dataset.id;
    const run=async()=>{
      if(act==='media-download')return mediaClick(a);
      if(act==='clear-media'){
        const form=document.querySelector('#conversation .chat-compose');
        clearAttachment(form);return;
      }
      if(act==='emoji-open'){
        const picker=document.getElementById('mw11EmojiPanel');
        if(picker)picker.hidden=!picker.hidden;
        return;
      }
      if(act==='emoji-insert'){
        const text=document.querySelector('#conversation .chat-compose input[name="body"]');
        if(text){
          const em=a.dataset.emoji||'';
          const pos=text.selectionStart??text.value.length;
          text.value=text.value.slice(0,pos)+em+text.value.slice(pos);
          text.focus();text.setSelectionRange(pos+em.length,pos+em.length);
        }
        const picker=document.getElementById('mw11EmojiPanel');if(picker)picker.hidden=true;
        return;
      }
      if(act==='back-thread')return backMobileThread();
      if(act==='search-toggle'){
        const header=document.querySelector('#conversation .chat-toolbar');
        if(!header)return;
        const old=document.getElementById('mw11ChatSearch');
        if(old){clearTimeout(V.threadSearchTimer);old.closest('.mw11-thread-search')?.remove();return}
        header.insertAdjacentHTML('afterend','<div class="mw11-thread-search"><input id="mw11ChatSearch" class="field" placeholder="'+T('searchMsg')+'"><div id="mw11ThreadResults" hidden></div></div>');
        document.getElementById('mw11ChatSearch')?.focus();
        return;
      }
      if(act==='saved-open')return savedMessages();
      if(act==='saved-delete')return deleteSaved(id);
      if(act==='menu')return menu(scope,id);
      if(act==='options')return chatOptions(a.dataset.thread,!!a.closest('#conversation'));
      if(act==='cancel-delete'){close();return;}
      if(act==='retry-pending')return retryPending(id,a);
      if(act==='cancel-photo'){const item=pendingSends.get(id);if(item&&item.thread===pendingThread()&&!item.committing){item.cancelled=true;finishPending(id);}return;}
      if(act==='discard-pending'){const item=pendingSends.get(id);if(item&&item.thread===pendingThread()&&!item.retrying)finishPending(id);return;}
      if(act==='delete-thread')return deleteThread(a.dataset.thread);
      if(act==='ambient-toggle'){const current=S.chatId,thread=a.dataset.thread,id=document.querySelector('#msgs')?.dataset.mwTheme;if((thread===current||thread==='u:'+current)&&premiumThemes.has(id))toggleAmbient(a,id);return;}
      if(act==='mw25-mute'){const thread=a.dataset.thread;dialog('Ovozsiz rejim','<div class="mw24-menu">'+[1,8,24].map(n=>'<button class="mw24-menu-row" data-v11="mw25-mute-save" data-thread="'+esc(thread)+'" data-hours="'+n+'">'+ico('clock',21)+'<span>'+n+' soat</span></button>').join('')+'</div>');return;}
      if(act==='mw25-mute-save'){const thread=a.dataset.thread,hours=Number(a.dataset.hours),uid=authUser();if(!uid||![1,8,24].includes(hours))return;const until=new Date(Date.now()+hours*3600000).toISOString();check(await DB.from('mw_chat_preferences').upsert({user_id:uid,thread_key:thread,muted:false,muted_until:until},{onConflict:'user_id,thread_key'}));if(uid===authUser()){V.prefs.set(thread,{...getPref(thread),muted:false,muted_until:until});close();chatRows();decorateInbox();toast('Ovozsiz rejim yoqildi');}return;}
      if(act==='mw25-mention-pick'){const input=document.querySelector('#conversation .chat-compose [name="body"]'),name=a.dataset.name;if(input&&/^[a-zA-Z0-9_]{2,32}$/.test(name||'')){const pos=input.selectionStart??input.value.length,match=mw25MentionToken(input);if(match){const at=pos-match[1].length-1;input.value=input.value.slice(0,at)+'@'+name+' '+input.value.slice(pos);input.focus();input.setSelectionRange(at+name.length+2,at+name.length+2);}}document.getElementById('mw25MentionChoices')?.remove();return;}
      if(act==='mw25-record')return mw25Record(a);
      if(act==='mw25-media')return mw25Media(a.dataset.thread);
      if(act==='mw25-media-open')return mw25OpenMedia(a);
      if(act==='mw25-pin'){localStorage.setItem(mw25PinKey(),id);close();mw25PinBar();return;}
      if(act==='mw25-unpin'){localStorage.removeItem(mw25PinKey());mw25PinBar();return;}
      if(act==='mw25-pin-jump'){const n=document.querySelector('#msgs [data-v11-msg="'+id+'"]');if(n){n.scrollIntoView({block:'center'});n.classList.add('mw-search-hit');setTimeout(()=>n.classList.remove('mw-search-hit'),1400);}else toast('Xabar eski tarixda yoki o‘chirilgan');return;}
      if(act==='theme-open')return themePicker(a.dataset.thread);
      if(act==='theme-select')return selectTheme(a.dataset.thread,a.dataset.theme);
      if(act==='filter'){V.filter=a.dataset.filter;document.querySelectorAll('.mw11-tabs button').forEach(x=>x.classList.toggle('active',x.dataset.filter===V.filter));return decorateInbox()}
      if(act==='clear-reply'){clearReply();return}
      if(act==='pref')return changePref(a.dataset.thread,a.dataset.field);
      if(act==='react')return react(scope,id,a.dataset.emoji);
      const m=scope&&id?await fetchMessage(scope,id):null;
      if(act==='reply'&&m)return replyTo(m,scope);
      if(act==='edit'&&m&&isMine(m,scope))return editForm(scope,id,m);
      if(act==='report-user'&&m){const sender=scope==='world'?m.author_id:m.sender_id;if(sender&&sender!==authUser())return report('user',sender);return;}
      if(act==='moderate-delete'&&m&&scope==='group'&&S.chatId?.startsWith('g:')){if(!await mwConfirm('Xabarni guruhdan hamma uchun o‘chirasizmi?'))return;const thread=S.chatId;const deleted=check(await DB.from('mw_group_messages').delete().eq('id',id).eq('group_id',thread.slice(2)).select('id'));if(!deleted.length)throw Error('Ruxsat yo‘q');forgetMessage(scope,id);close();if(S.chatId===thread)await refreshThread();return;}
      if(act==='delete'&&m)return deleteMessage(scope,id);
      if(act==='copy'&&m){await navigator.clipboard.writeText(m.body||'');close();toast(T('copy'));return}
      if(act==='forward')return forwardMenu(scope,id);
      if(act==='save'&&m)return saveMessage(scope,id);
      if(act==='forward-send')return forwardTo(a.dataset.dest);
    };
    run().catch(err=>{console.error('MWV11:',err);toast(err.message||'Xatolik')});
  }
  // Telegram-like press-and-hold: per-chat settings without intrusive dots.
  let pressX=0,pressY=0,swipe=null;
  window.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'||ev.target.closest('a,button,video,input'))return;const b=messageAt(ev);if(b)swipe={node:b,x:ev.clientX,y:ev.clientY,pointer:ev.pointerId};},true);
  window.addEventListener('pointermove',ev=>{if(!swipe||ev.pointerId!==swipe.pointer)return;const dx=ev.clientX-swipe.x,dy=ev.clientY-swipe.y;if(Math.abs(dy)>20&&Math.abs(dy)>Math.abs(dx)){swipe.node.style.transform='';swipe=null;return;}if(dx<0&&Math.abs(dx)>Math.abs(dy)*1.5)swipe.node.style.transform='translateX('+Math.max(-64,dx)+'px)';},true);
  window.addEventListener('pointerup',ev=>{if(!swipe||ev.pointerId!==swipe.pointer)return;const a=swipe;swipe=null;a.node.style.transform='';if(ev.clientX-a.x< -45&&Math.abs(ev.clientY-a.y)<35){V.swipeUntil=Date.now()+450;fetchMessage(a.node.dataset.v11Scope,a.node.dataset.v11Msg).then(m=>{if(m&&a.node.isConnected)replyTo(m,a.node.dataset.v11Scope);}).catch(err=>toast(err.message));}},true);
  window.addEventListener('pointercancel',()=>{if(swipe)swipe.node.style.transform='';swipe=null;},true);
  window.addEventListener('pointerdown',ev=>{
    const node=ev.target.closest('#chatRows .chat-peer[data-mw11-thread]');
    if(!node||ev.pointerType==='mouse')return;
    pressX=ev.clientX;pressY=ev.clientY;
    clearTimeout(V.longPressTimer);
    V.longPressTimer=setTimeout(()=>{
      V.longPressTriggered=true;
      chatOptions(node.dataset.mw11Thread);
    },540);
  },true);
  window.addEventListener('pointermove',ev=>{
    if(Math.abs(ev.clientX-pressX)>12||Math.abs(ev.clientY-pressY)>12)clearTimeout(V.longPressTimer);
  },true);
  for(const name of ['pointerup','pointercancel','scroll'])
    window.addEventListener(name,()=>clearTimeout(V.longPressTimer),true);
  window.addEventListener('contextmenu',ev=>{
    if(ev.target.closest('a,video'))return;
    const bubble=messageAt(ev);
    const chat=ev.target.closest('#chatRows .chat-peer[data-mw11-thread]');
    if(!bubble&&!chat)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    if(bubble)menu(bubble.dataset.v11Scope,bubble.dataset.v11Msg).catch(err=>toast(err.message));
    else chatOptions(chat.dataset.mw11Thread);
  },true);
  window.addEventListener('click',handle,true);
  window.addEventListener('keydown',event=>{
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-v11="options"],.mw11-bubble[data-v11-msg]'))handle(event);
  },true);
  window.addEventListener('input',event=>{
    if(event.target.id==='mw11InboxSearch'){V.search=event.target.value;decorateInbox()}
    if(event.target.id==='mw11ChatSearch'){
      clearTimeout(V.threadSearchTimer);
      const input=event.target;V.threadSearchTimer=setTimeout(()=>searchThread(input).catch(err=>{const box=document.getElementById('mw11ThreadResults');if(input.isConnected&&box){box.hidden=false;box.textContent=err.message||'Qidiruvda xato';}}),250);
    }
  },true);

  window.addEventListener('change',ev=>{
    if(!ev.target.matches('#conversation .mw11-attachment-input'))return;
    attachmentSummary(ev.target.closest('form'));
  },true);

  window.addEventListener('submit',event=>{
    const form=event.target;if(form.id!=='mw11EditMessage')return;
    event.preventDefault();event.stopImmediatePropagation();
    const btn=form.querySelector('[type="submit"]');if(btn)btn.disabled=true;
    saveEdit(form).catch(err=>{console.error(err);toast(err.message)}).finally(()=>{if(btn)btn.disabled=false});
  },true);
  function scopedMessages(scope,thread,uid,columns='*'){
    let q=DB.from(scope==='world'?'world_chat_messages':scope==='group'?'mw_group_messages':'messages').select(columns);
    if(scope==='group')q=q.eq('group_id',thread.slice(2));
    if(scope==='dm')q=q.or('and(sender_id.eq.'+uid+',recipient_id.eq.'+thread+'),and(sender_id.eq.'+thread+',recipient_id.eq.'+uid+')');
    return q;
  }
  async function searchContext(scope,thread,uid,m){
    if(S.chatId!==thread||authUser()!==uid)return;
    const node=document.querySelector('#msgs [data-v11-msg="'+m.id+'"]');
    if(node){node.scrollIntoView({block:'center'});node.classList.add('mw-search-hit');setTimeout(()=>node.classList.remove('mw-search-hit'),1600);return;}
    const title=L('Xabar atrofidagi suhbat','Контекст сообщения','Message context');
    dialog(title,'<p id="mw22SearchContext" class="muted">'+esc(L('Yuklanmoqda...','Загрузка...','Loading...'))+'</p>');
    const target=document.getElementById('mw22SearchContext');
    try{
      const q=()=>scopedMessages(scope,thread,uid,'id,body,created_at,'+(scope==='world'?'author_id':'sender_id'));
      const [older,found,newer]=await Promise.all([
        q().or('created_at.lt.'+m.created_at+',and(created_at.eq.'+m.created_at+',id.lt.'+m.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(8),
        q().eq('id',m.id).maybeSingle(),
        q().or('created_at.gt.'+m.created_at+',and(created_at.eq.'+m.created_at+',id.gt.'+m.id+')').order('created_at',{ascending:true}).order('id',{ascending:true}).limit(8)
      ]);
      if(!target?.isConnected||authUser()!==uid||S.chatId!==thread)return;
      if(!check(found)){target.textContent=L('Xabar topilmadi.','Сообщение не найдено.','Message not found.');return;}
      const rows=[...check(older).reverse(),found.data,...check(newer)];
      const people=await users(rows.map(x=>x.sender_id||x.author_id));
      if(!target.isConnected||authUser()!==uid||S.chatId!==thread)return;
      const el=document.createElement('div');el.className='mw22-search-context';
      el.innerHTML=rows.map(x=>{const p=people[x.sender_id||x.author_id];return '<article class="'+(x.id===m.id?'selected':'')+'"><small>'+esc(p?.display_name||p?.username||L('Ishtirokchi','Участник','Member'))+' · '+esc(new Date(x.created_at).toLocaleString(S.lang==='ru'?'ru-RU':S.lang==='en'?'en-US':'uz-UZ'))+'</small><div class="bubble-body">'+esc(x.body||'')+'</div></article>';}).join('');
      target.replaceWith(el);el.querySelector('.selected')?.scrollIntoView({block:'center'});
    }catch(err){if(target?.isConnected)target.textContent=ux(err.message||'Xatolik');}
  }
  async function searchThread(input){
    const thread=S.chatId,uid=authUser(),value=input.value.trim(),box=document.getElementById('mw11ThreadResults');
    if(!box||!uid||!thread)return;
    if(!value){box.hidden=true;box.replaceChildren();return;}
    box.hidden=false;box.textContent=L('Qidirilmoqda...','Поиск...','Searching...');
    const scope=thread==='world'?'world':thread.startsWith('g:')?'group':'dm';
    const literal=value.slice(0,200).replace(/[\\%_]/g,c=>'\\'+c);
    let cursor=null,busy=false,finished=false;
    const alive=()=>input.isConnected&&box.isConnected&&input.value.trim()===value&&S.chatId===thread&&authUser()===uid;
    const page=async()=>{
      if(busy||finished||!alive())return;busy=true;
      const old=box.querySelector('.mw22-search-more');if(old)old.disabled=true;
      try{
        let query=scopedMessages(scope,thread,uid,'id,body,created_at').ilike('body','%'+literal+'%');
        if(cursor)query=query.or('created_at.lt.'+cursor.created_at+',and(created_at.eq.'+cursor.created_at+',id.lt.'+cursor.id+')');
        const rows=check(await query.order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40));
        if(!alive())return;
        if(!cursor)box.replaceChildren();old?.remove();
        for(const m of rows){
          const button=document.createElement('button');button.type='button';button.className='mw-thread-result';button.innerHTML='<small>'+esc(new Date(m.created_at).toLocaleString(S.lang==='ru'?'ru-RU':S.lang==='en'?'en-US':'uz-UZ'))+'</small><span>'+esc(m.body||'')+'</span>';button.addEventListener('click',()=>searchContext(scope,thread,uid,m));box.append(button);
        }
        if(rows.length)cursor=rows[rows.length-1];
        finished=rows.length<40;
        if(!cursor)box.textContent=L('Xabar topilmadi.','Сообщение не найдено.','Message not found.');
        if(!finished){const more=document.createElement('button');more.type='button';more.className='mw22-search-more';more.textContent=L('Yana natijalar','Ещё результаты','More results');more.addEventListener('click',page);box.append(more);}
      }catch(err){if(alive()){if(old)old.disabled=false;else box.textContent=ux(err.message||'Xatolik');}}
      finally{busy=false;}
    };
    await page();
  }
  async function syncVisible(){
    const uid=authUser(),thread=S.chatId,holder=document.querySelector('#msgs');
    if(!uid||!thread||!holder||S.page!=='chat'||(!S.mw11MobileOpen&&innerWidth<=760))return;
    const scope=thread==='world'?'world':thread.startsWith('g:')?'group':'dm';
    const active=()=>authUser()===uid&&S.chatId===thread&&S.page==='chat'&&holder.isConnected;
    const nodes=[...holder.querySelectorAll('[data-v11-msg]')],ids=nodes.map(n=>n.dataset.v11Msg).filter(Boolean);
    const q=()=>scopedMessages(scope,thread,uid);
    const requests=[q().order('created_at',{ascending:false}).order('id',{ascending:false}).limit(scope==='group'?65:55)];
    for(let i=0;i<ids.length;i+=80)requests.push(q().in('id',ids.slice(i,i+80)));
    const results=await Promise.all(requests);if(!active())return;
    const latest=check(results[0]).reverse(),existing=new Map(results.slice(1).flatMap(x=>check(x)).map(m=>[m.id,m]));
    const people=scope==='group'?await users([...latest,...existing.values()].map(m=>m.sender_id)):{};
    if(!active())return;
    const nearBottom=holder.scrollHeight-holder.scrollTop-holder.clientHeight<120;
    for(const node of nodes){
      const id=node.dataset.v11Msg,m=existing.get(id);
      if(!m){(node.closest('.mw11-group-message')||node).remove();V.rows.delete(rxKey(scope,id));continue;}
      const old=V.rows.get(rxKey(scope,id));
      if(!old||['body','edited_at','reply_to','attachment_path','attachment_name','attachment_type','album_id'].some(k=>old[k]!==m[k])){
        const html=scope==='group'?window.MWChat?.historyBubble?.(m,people[m.sender_id],[m])||bubble(m,scope,[m]):bubble(m,scope,[m]);
        const el=node.closest('.mw11-group-message')||node;el.insertAdjacentHTML('afterend',html);el.remove();
      }
    }
    for(const m of latest)if(!holder.querySelector('[data-v11-msg="'+m.id+'"],[data-mw-history-id="'+m.id+'"]')){
      const html=scope==='group'?window.MWChat?.historyBubble?.(m,people[m.sender_id],latest)||bubble(m,scope,latest):bubble(m,scope,latest);
      // Previously loaded older messages remain in place; only insert newer items.
      const last=holder.querySelectorAll('[data-v11-msg]');const lastNode=last[last.length-1];const lastRow=lastNode&&V.rows.get(rxKey(scope,lastNode.dataset.v11Msg));
      if(!lastRow||new Date(m.created_at)>=new Date(lastRow.created_at))appendDated(m,html);
    }
    if(nearBottom)holder.scrollTop=holder.scrollHeight;
    holder.querySelector('.mw22-chat-loading')?.remove();
    afterRender([...new Map([...existing.values(),...latest].map(m=>[m.id,m])).values()],scope,true);
    if(scope==='dm')mwRefreshDmComposer(thread).catch(console.warn);
  }
  let mw25Recorder=null;
  async function mw25Record(button){
    if(mw25Recorder){if(mw25Recorder.rec.state==='recording')mw25Recorder.rec.stop();return;}
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Bu brauzer ovoz yozishni qo‘llamaydi');
    const thread=S.chatId,uid=authUser(),form=button.closest('form');
    if(!uid||!thread||!form)return;
    button.disabled=true;
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}
    finally{button.disabled=false;}
    if(uid!==authUser()||thread!==S.chatId||!button.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
    const types=['audio/webm','audio/mp4','audio/ogg'];
    const type=types.find(t=>MediaRecorder.isTypeSupported(t));
    if(!type){stream.getTracks().forEach(t=>t.stop());throw Error('Ovoz formati qo‘llanmaydi');}
    let rec;try{rec=new MediaRecorder(stream,{mimeType:type});}catch(e){stream.getTracks().forEach(t=>t.stop());throw e;}
    const chunks=[],started=Date.now();
    const state={rec,stream,uid,thread,cancelled:false};mw25Recorder=state;
    const clean=()=>{clearTimeout(state.timer);stream.getTracks().forEach(t=>t.stop());if(mw25Recorder===state)mw25Recorder=null;button.classList.remove('recording');button.innerHTML=ico('mic',22);button.setAttribute('aria-label','Ovoz yozish');};
    rec.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data);};
    rec.onerror=()=>{state.cancelled=true;clean();toast('Ovoz yozilmadi');};
    rec.onstop=async()=>{clean();if(state.cancelled||uid!==authUser()||thread!==S.chatId||!form.isConnected||Date.now()-started<500)return;
      const blob=new Blob(chunks,{type});if(!blob.size||blob.size>10485760){toast('Ovoz hajmi 10 MB dan oshmasin');return;}
      const ext=type==='audio/mp4'?'m4a':type==='audio/ogg'?'ogg':'webm';
      const file=new File([blob],'Ovozli xabar.'+ext,{type});
      if(!await mwConfirm('Ovozli xabar yuborilsinmi?'))return;
      if(uid!==authUser()||thread!==S.chatId)return;
      const scope=thread==='world'?'world':thread.startsWith('g:')?'group':'dm',peer=scope==='group'?thread.slice(2):thread;
      try{await sendQueued(scope,peer,'Ovozli xabar',[file],replyId(scope,thread));}catch(e){toast(e.message);}
    };
    try{rec.start();}catch(err){clean();throw err;}button.classList.add('recording');button.innerHTML=ico('stop',22);button.setAttribute('aria-label','Ovoz yozishni tugatish');
    state.timer=setTimeout(()=>{if(rec.state==='recording')rec.stop();},60000);
  }
  function mw25CancelRecording(){const state=mw25Recorder;if(state){state.cancelled=true;if(state.rec.state==='recording')state.rec.stop();state.stream.getTracks().forEach(t=>t.stop());}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)mw25CancelRecording();});

  let mw25ActivityPrefs=null,mw25ActivityUser=null,mw25ActivityAt=0,mw25TypingAt=0,mw25HeartbeatAt=0;
  async function mw25Activity(typing=false){
    const uid=authUser(),peer=S.chatId;
    if(!uid||document.hidden||!navigator.onLine)return;
    if(mw25ActivityUser!==uid||Date.now()-mw25ActivityAt>30000){
      const result=await DB.from('mw_chat_settings').select('show_activity,share_typing').eq('user_id',uid).maybeSingle();
      if(uid!==authUser()||result.error)return;
      if(mw25ActivityUser!==uid)mw25HeartbeatAt=0;mw25ActivityUser=uid;mw25ActivityAt=Date.now();mw25ActivityPrefs=result.data||{};
    }
    const dm=S.page==='chat'&&/^[0-9a-f-]{36}$/i.test(peer||'')&&(innerWidth>760||S.mw11MobileOpen);
    const pref=mw25ActivityPrefs||{};
    if(typing){if(!dm||!pref.share_typing)return;
      await DB.from('mw25_activity').upsert({user_id:uid,typing_peer:peer,typing_until:new Date(Date.now()+7000).toISOString()});
    }else{
      if(pref.show_activity&&Date.now()-mw25HeartbeatAt>40000){mw25HeartbeatAt=Date.now();await DB.from('mw25_activity').upsert({user_id:uid});}
      if(!dm)return;
      const head=document.querySelector('#conversation .mw11-head-name');if(!head)return;
      const result=await DB.rpc('mw25_activity_read',{p:peer});
      if(uid!==authUser()||peer!==S.chatId||!head.isConnected||result.error)return;
      let status=head.querySelector('.mw25-activity');if(!status){status=document.createElement('small');status.className='mw25-activity';head.append(status);}
      const v=result.data||{};
      status.textContent=v.typing?'Yozmoqda...':v.online?'Onlayn':v.last_seen?'Oxirgi faollik: '+new Date(v.last_seen).toLocaleString('uz-UZ',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
      status.hidden=!status.textContent;
    }
  }
  document.addEventListener('input',ev=>{if(ev.target.matches('#conversation .chat-compose [name="body"]')&&ev.target.value.trim()&&Date.now()-mw25TypingAt>3500){mw25TypingAt=Date.now();mw25Activity(true).catch(()=>{});}});
  setInterval(()=>{if(mw25Recorder&&(mw25Recorder.uid!==authUser()||mw25Recorder.thread!==S.chatId||S.page!=='chat'))mw25CancelRecording();mw25Activity().catch(()=>{});},7000);
  let mw25MentionSeq=0,mw25MentionTimer=null;
  function mw25MentionToken(input){return input.value.slice(0,input.selectionStart??input.value.length).match(/(?:^|\s)@([a-zA-Z0-9_]{0,32})$/);}
  async function mw25MentionChoices(input){
    const seq=++mw25MentionSeq,uid=authUser(),thread=S.chatId,match=mw25MentionToken(input);
    document.getElementById('mw25MentionChoices')?.remove();
    if(!uid||!thread?.startsWith('g:')||!match)return;
    const form=input.closest('form');if(!form)return;
    const membership=await DB.from('mw_group_members').select('user_id').eq('group_id',thread.slice(2)).limit(150);
    if(membership.error||!membership.data?.some(x=>x.user_id===uid)||seq!==mw25MentionSeq||!input.isConnected)return;
    const ids=membership.data.map(x=>x.user_id).filter(id=>id!==uid);if(!ids.length)return;
    const result=await DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until,banned_permanently,banned_until').in('id',ids).ilike('username',match[1].replace(/_/g,'\\_')+'%').limit(6);
    if(seq!==mw25MentionSeq||uid!==authUser()||thread!==S.chatId||!input.isConnected||result.error)return;
    const current=mw25MentionToken(input);if(!current||current[1]!==match[1])return;
    const rows=(result.data||[]).filter(p=>!banned(p));if(!rows.length)return;
    const box=document.createElement('div');box.id='mw25MentionChoices';box.className='mw25-mention-choices';
    box.innerHTML=rows.map(p=>'<button type="button" data-v11="mw25-mention-pick" data-name="'+esc(p.username)+'">'+avatar(p)+'<span><b>'+esc(p.display_name||p.username)+'</b><small>@'+esc(p.username)+'</small></span></button>').join('');
    form.insertAdjacentElement('beforebegin',box);
  }
  document.addEventListener('input',ev=>{if(!ev.target.matches('#conversation .chat-compose [name="body"]'))return;const input=ev.target;++mw25MentionSeq;clearTimeout(mw25MentionTimer);document.getElementById('mw25MentionChoices')?.remove();if(S.chatId?.startsWith('g:')&&mw25MentionToken(input))mw25MentionTimer=setTimeout(()=>mw25MentionChoices(input).catch(()=>{}),250);});
  function addThreadSearch(){
    const bar=document.querySelector('#conversation .chat-toolbar');
    if(bar&&!document.getElementById('mw11SearchToggle')){
      bar.insertAdjacentHTML('beforeend','<button type="button" id="mw11SearchToggle" data-v11="search-toggle" aria-label="'+T('searchMsg')+'">'+'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></button>');
    }
    const form=document.querySelector('#conversation .chat-compose');
    if(form&&!form.querySelector('.mw11-attachment-input')){
      form.insertAdjacentHTML('afterbegin',
        '<label class="mw11-attach-label" title="Rasm, video yoki fayl yuborish" aria-label="Fayl biriktirish">'+
          ico('paperclip',22)+'<input type="file" class="mw11-attachment-input" name="attachment"'+
          ' multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf,text/plain,application/zip,application/x-zip-compressed">'+
        '</label><div class="mw11-attachment-preview" hidden></div>');
    }
    if(form&&!form.querySelector('[data-v11="mw25-record"]'))form.insertAdjacentHTML('afterbegin','<button type="button" class="mw25-mic" data-v11="mw25-record" aria-label="Ovoz yozish">'+ico('mic',22)+'</button>');
    if(form&&!form.querySelector('[data-v11="emoji-open"]')){
      form.insertAdjacentHTML('afterbegin','<button type="button" class="mw11-emoji-trigger" data-v11="emoji-open" aria-label="Emoji">☺</button>');
      form.insertAdjacentHTML('beforebegin','<div class="mw11-emoji-panel" id="mw11EmojiPanel" hidden>'+
       ['😀','😁','😂','🥰','😍','😎','🤔','😭','😮','👍','❤️','🔥','🎉','👏','🙏','💚','👋','✨','💯','🙌'].map(em=>
        '<button type="button" data-v11="emoji-insert" data-emoji="'+em+'">'+em+'</button>').join('')+'</div>');
    }
  }

  // Mobile split-view navigation follows the original V1.1 test design.
  function resetMobileThread(){
    mw25CancelRecording();document.getElementById('mw25MentionChoices')?.remove();
    S.mw11MobileOpen=false;
    document.body.classList.remove('mw11-thread-mode');
    const app=document.querySelector('#app');
    app?.classList.remove('mw11-mobile-thread-open');
    app?.classList.toggle('mw11-chat-page',S.page==='chat');
    if(S.page==='chat')window.scrollTo(0,0);
  }
  function prepareChatScreen(){
    document.querySelector('#app')?.classList.add('mw11-chat-page');
    const mobile=window.matchMedia('(max-width:760px)').matches;
    if(!mobile){document.body.classList.remove('mw11-thread-mode');return}
    document.body.classList.toggle('mw11-thread-mode',!!S.mw11MobileOpen);
    document.querySelector('#app')?.classList.toggle('mw11-mobile-thread-open',!!S.mw11MobileOpen);
    if(!S.mw11MobileOpen){
      const container=document.querySelector('#app');
      if(container)container.scrollIntoView({block:'start'});
    }
  }
  function openMobileThread(){
    S.mw11MobileOpen=true;
    if(!window.matchMedia('(max-width:760px)').matches)return;
    document.querySelector('#app')?.classList.add('mw11-chat-page','mw11-mobile-thread-open');
    document.body.classList.add('mw11-thread-mode');
    const toolbar=document.querySelector('#conversation .chat-toolbar');
    if(toolbar&&!toolbar.querySelector('[data-v11="back-thread"]')){
      toolbar.insertAdjacentHTML('afterbegin','<button type="button" class="mw11-back-thread" data-v11="back-thread" aria-label="Orqaga">'+
        ico('back',24)+'</button>');
    }
    document.querySelector('#conversation .messages')?.scrollTo?.({top:100000,behavior:'instant'});
  }
  function backMobileThread(){
    mw25CancelRecording();document.getElementById('mw25MentionChoices')?.remove();
    S.mw11MobileOpen=false;
    document.body.classList.remove('mw11-thread-mode');
    document.querySelector('#app')?.classList.remove('mw11-mobile-thread-open');
    clearReply();
    if(S.page==='chat')window.scrollTo(0,0);
  }
  function resetAccountCache(){mediaCleanup(true);mw25CancelRecording();V.rows.clear();V.prefs.clear();V.mediaCache.clear();V.readTimes.clear();V.reply=null;V.activeMessage=null;V.loadedFor=null;V.filter='all';V.search='';for(const item of pendingSends.values())if(item.preview)URL.revokeObjectURL(item.preview);pendingSends.clear();forgotten.clear();themeCache.clear();stopAmbient();}
  function consumeLongPress(){
    if(!V.longPressTriggered)return false;
    V.longPressTriggered=false;
    return true;
  }

  // Refresh visible check marks while someone keeps a conversation open.
  setInterval(()=>{
    if(!authUser()||document.hidden||S.page!=='chat'||(!S.mw11MobileOpen&&innerWidth<=760)||!document.getElementById('msgs'))return;
    const scope=S.chatId==='world'?'world':S.chatId?.startsWith('g:')?'group':'dm';
    const visible=new Set(Array.from(document.querySelectorAll('#msgs [data-v11-msg]'),n=>n.dataset.v11Msg));
    const rows=[...V.rows.values()].filter(m=>m.id&&visible.has(m.id));
    if(!rows.length)return;
    if(scope==='dm')refreshDmReceipts().catch(console.warn);
    else refreshRoomReceipts(scope,rows).catch(console.warn);
  },10000);

  return {clearLocalMedia,syncVisible,sendQueued,resetAccountCache,forgetMessage,onRemoteDelete,beginPending,finishPending,restorePending,refreshRequestPeers,bubble,afterRender,replyId,clearReply,loadPrefs,markRead,isMuted,decorateInbox,addThreadSearch,resetMobileThread,prepareChatScreen,openMobileThread,backMobileThread,consumeLongPress,dated,appendDated,syncLastDate,uploadAttachment,selectedAttachments,loadMedia,clearAttachment,refreshDmReceipts,refreshRoomReceipts,themePicker,applyTheme};
})();
