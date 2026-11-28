/* Minecraft World Studio Plus: actual editable blueprints, not fake feature counts. */
window.MWBlueprints=(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),safe=x=>e(String(x??'')),user=()=>S.u?.id||'guest';
const shapes=[
 ['cottage','Kichik uy','Yotoq, o‘choq va kirish yo‘lagi'],
 ['garden','Bog‘','Yo‘laklar, daraxtlar va gullar'],
 ['farm','Ferma','Ekin qatorlari va suv ariqlari'],
 ['library','Kutubxona','Kitob javonlari va o‘qish zali'],
 ['tower','Minora','Aylanma devor va markaziy zina'],
 ['courtyard','Hovli','To‘rt tomondan o‘ralgan ochiq hovli'],
 ['bridge','Ko‘prik','Suv ustidagi yo‘l va tayanchlar'],
 ['village','Qishloq','To‘rtta uy va markaziy maydon'],
 ['maze','Labirint','Geometrik yo‘llar va burilishlar'],
 ['greenhouse','Issiqxona','Oynali devorlar va ekin maydonlari'],
 ['station','Bekat','Yo‘llar va kutish platformasi'],
 ['island','Orol','Suvli chegara, yashil maydon va kichik uy']
];
const themes=[
 ['forest','O‘rmon',['Maysa','#659052','Eman','#ae8652','Tosh','#7d8586','Suv','#427dae','Barg','#3e704b','Chiroq','#f8c66e','Oyna','#a2d2d8']],
 ['snow','Qorli',['Qor','#dce7ef','Qarag‘ay','#775b46','Andezit','#9199a3','Muz','#729cbd','Qorli barg','#759a8e','Chiroq','#ffd68a','Oyna','#c6e4ee']],
 ['desert','Cho‘l',['Qum','#e3cd96','Akatsiya','#ae6943','Qumtosh','#c3a777','Suv','#59a4bc','Kaktus','#4a815a','Chiroq','#ffd08a','Oyna','#add9e3']],
 ['cherry','Sakura',['Maysa','#8eab70','Sakura taxtasi','#e1a3ae','Kvars','#ded2d5','Suv','#6099bf','Pushti barg','#c774a2','Chiroq','#ffe9a1','Oyna','#dce3ed']],
 ['ocean','Okean',['Prizmarin','#77aaa4','Qora eman','#8a694f','Prizmarin g‘isht','#467d79','Suv','#2e659d','Dengiz o‘ti','#4e976f','Dengiz fonari','#b9f0df','Oyna','#9bdfec']],
 ['nether','Nether',['Netherrack','#8b434d','Crimson taxtasi','#a75679','Qora tosh','#55515d','Lava','#ec8248','Crimson barg','#bc5a5a','Shroomlight','#f6b76d','Qizil oyna','#d89b9b']],
 ['end','End',['Endstone','#d0c697','Purpur','#9973a9','End g‘ishti','#bcb285','Bo‘shliq','#33304c','Chorus','#8568ac','End rod','#e5ecff','Oyna','#c6b6dd']],
 ['modern','Zamonaviy',['Silliq beton','#adb7c1','Oq beton','#e1e9ec','Kulrang beton','#65717e','Suv','#579aba','Maysa','#64986d','Chiroq','#f5e6ba','Oyna','#a5d0de']],
 ['jungle','Jungli',['Maysa','#548c4c','Jungli taxtasi','#aa7552','Moxli tosh','#7d8b64','Suv','#408ab1','Jungli bargi','#39783b','Chiroq','#f4c473','Oyna','#a9d2ca']],
 ['copper','Mis',['Maysa','#7d9876','Mis blok','#c77b55','Tuf','#77857b','Suv','#4d8fad','Oksidlangan mis','#519f90','Chiroq','#ffd08a','Oyna','#bedee0']]
];
const sizes=Array.from({length:10},(_,i)=>9+2*i);
const total=shapes.length*themes.length*sizes.length;
const palette=t=>[['Bo‘sh','#101b29'],...Array.from({length:7},(_,i)=>[themes[t][2][i*2],themes[t][2][i*2+1]])];
function generate(type,size){
 const a=Array(size*size).fill(0),c=(size-1)/2;
 const put=(x,y,v)=>{if(x>=0&&y>=0&&x<size&&y<size)a[y*size+x]=v};
 const rect=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)put(i,j,v)};
 const border=(x,y,w,h,v)=>{for(let i=x;i<x+w;i++){put(i,y,v);put(i,y+h-1,v)}for(let j=y;j<y+h;j++){put(x,j,v);put(x+w-1,j,v)}};
 const home=(x,y,w,h)=>{rect(x,y,w,h,2);border(x,y,w,h,3);put(x+Math.floor(w/2),y+h-1,2);if(w>4){put(x+1,y,7);put(x+w-2,y,7)}if(h>4)put(x+1,y+1,6)};
 rect(0,0,size,size,1);
 switch(type){
 case 0: home(1,1,size-2,size-3);rect(c,size-2,1,2,2);rect(3,3,2,2,6);break;
 case 1:rect(c,0,1,size,2);rect(0,c,size,1,2);for(let y=1;y<size-1;y+=3)for(let x=1;x<size-1;x+=3)if(x!==c&&y!==c)put(x,y,5);put(c,c,6);break;
 case 2:for(let x=1;x<size-1;x++)rect(x,1,1,size-2,x%3===0?4:5);rect(0,c,size,1,2);border(0,0,size,size,3);put(c,size-1,2);break;
 case 3:home(1,1,size-2,size-2);for(let y=3;y<size-3;y+=2){rect(2,y,c-2,1,5);rect(c+2,y,c-2,1,5)}rect(c,2,1,size-3,2);put(c,2,6);break;
 case 4:for(let y=0;y<size;y++)for(let x=0;x<size;x++){let d=Math.hypot(x-c,y-c);if(d<c-.4)put(x,y,d>c-1.5?3:2)}for(let i=1;i<=c;i++)put(c+i-1,c,6);put(c,size-2,2);break;
 case 5:border(1,1,size-2,size-2,3);border(2,2,size-4,size-4,2);rect(c-1,c-1,3,3,4);put(c,size-2,2);for(const x of [2,size-3])for(const y of [2,size-3])put(x,y,6);break;
 case 6:rect(0,2,size,size-4,4);rect(c-1,0,3,size,2);for(let y=2;y<size-2;y++){put(c-1,y,3);put(c+1,y,3);if(y%4===0){put(c-2,y,6);put(c+2,y,6)}}break;
 case 7:{const w=Math.max(3,c-1);for(const x of [1,size-w-1])for(const y of [1,size-w-1])home(x,y,w,w);rect(c,0,1,size,2);rect(0,c,size,1,2);put(c,c,6);break;}
 case 8:border(0,0,size,size,3);for(let y=2;y<size-2;y+=2){rect(1,y,size-2,1,3);put(y%4===0?1:size-2,y,2)}put(1,0,2);put(size-2,size-1,2);break;
 case 9:rect(1,1,size-2,size-2,2);border(1,1,size-2,size-2,7);for(let y=3;y<size-2;y+=3){rect(2,y,c-1,1,5);rect(c+1,y,c-1,1,5);rect(2,y+1,size-4,1,4)}rect(c,2,1,size-3,2);put(c,size-2,2);break;
 case 10:for(let y=0;y<size;y++){put(1,y,3);put(3,y,3);if(y%2===0)rect(1,y,3,1,2)}rect(4,1,size-5,size-2,2);for(let y=2;y<size-2;y+=3)put(size-2,y,6);border(4,1,size-5,size-2,3);put(4,c,2);break;
 case 11:rect(0,0,size,size,4);for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++)if(Math.hypot(x-c,y-c)<c-.3)put(x,y,1);home(c-2,c-2,5,5);put(c-3,c,5);put(c+3,c,5);break;
 }
 return a;
}
function encode(t,h,n){return t*100+h*10+n;}
function decode(id){if(!Number.isInteger(id)||id<0||id>=total)return null;const type=Math.floor(id/100),theme=Math.floor(id/10)%10,size=sizes[id%10];return {id,type,theme,size,title:shapes[type][1]+' · '+themes[theme][1],cells:generate(type,size)};}
function get(name,fallback=[]){try{return JSON.parse(localStorage.getItem('mw3plus:'+user()+':'+name))??fallback;}catch{return fallback;}}
function set(name,v){try{localStorage.setItem('mw3plus:'+user()+':'+name,JSON.stringify(v));return true;}catch{toast('Qurilma xotirasi to‘ldi.');return false;}}
const favorites=()=>{const v=get('favorites');return Array.isArray(v)?v.filter(id=>decode(id)).slice(0,total):[]};
function stored(){const v=get('plans');return Array.isArray(v)?v.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string'&&Number.isInteger(p.theme)&&themes[p.theme]&&sizes.includes(p.size)&&Array.isArray(p.cells)&&p.cells.length===p.size*p.size&&p.cells.every(n=>Number.isInteger(n)&&n>=0&&n<=7)).slice(0,30):[];}
const btn=(a,n,g,attrs='')=>'<button type="button" class="mw3-action" data-bp="'+a+'" '+attrs+'>'+ico(g,18)+'<span>'+safe(n)+'</span></button>';
const empty=n=>'<p class="mw3-note">'+safe(n)+'</p>';
let view={type:'all',theme:'all',size:'all',q:'',page:0,fav:false},draft=null;
function option(items,value){return items.map(([id,n])=>'<option value="'+safe(id)+'" '+(String(value)===String(id)?'selected':'')+'>'+safe(n)+'</option>').join('');}
function catalog(fav=false){view={type:'all',theme:'all',size:'all',q:'',page:0,fav};dialog(fav?'Sevimli chizmalar':'Qurilish kutubxonasi','<div class="mw3-studio-hero"><span class="mw3-kicker">STUDIO PLUS · '+total+' CHIZMA</span><h2>Olamga shakl ber.</h2><p>12 qurilish turi · 10 material uslubi · 10 o‘lcham. Har birini tahrirlash va saqlash mumkin.</p></div><div class="mw3-inline">'+btn('catalog','Barcha chizmalar','layers')+btn('favorites','Sevimlilar','heart')+btn('saved','Loyihalarim','folder')+'</div><div class="mw-bp-filters"><input id="mwBpQuery" class="field" placeholder="Qurilish nomi..." aria-label="Chizma qidirish"><select class="field" id="mwBpType" aria-label="Qurilish turi">'+option([['all','Barcha turlar'],...shapes.map((s,i)=>[i,s[1]])],view.type)+'</select><select class="field" id="mwBpTheme" aria-label="Material uslubi">'+option([['all','Barcha uslublar'],...themes.map((t,i)=>[i,t[1]])],view.theme)+'</select><select class="field" id="mwBpSize" aria-label="Chizma o‘lchami">'+option([['all','Barcha o‘lchamlar'],...sizes.map(n=>[n,n+' × '+n])],view.size)+'</select></div><p id="mwBpCount" class="mw3-note"></p><div id="mwBpResults" class="mw-bp-catalog"></div><div id="mwBpPager" class="mw3-inline"></div>');renderCatalog();}
function preview(p){const pal=palette(p.theme),parts=[];for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const n=p.cells[y*p.size+x];if(n)parts.push('<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+pal[n][1]+'"/>');}return '<svg class="mw-bp-preview" viewBox="0 0 '+p.size+' '+p.size+'" shape-rendering="crispEdges" aria-hidden="true"><rect width="'+p.size+'" height="'+p.size+'" fill="'+pal[0][1]+'"/>'+parts.join('')+'</svg>';}
function renderCatalog(){const host=$('#mwBpResults');if(!host)return;const fav=new Set(favorites()),q=view.q.toLowerCase(),ids=[];for(let i=0;i<total;i++){const t=Math.floor(i/100),h=Math.floor(i/10)%10,n=sizes[i%10];if(view.fav&&!fav.has(i)||view.type!=='all'&&Number(view.type)!==t||view.theme!=='all'&&Number(view.theme)!==h||view.size!=='all'&&Number(view.size)!==n||q&&!((shapes[t][1]+' '+themes[h][1]).toLowerCase().includes(q)))continue;ids.push(i);}
 const pageSize=12,pages=Math.max(1,Math.ceil(ids.length/pageSize));view.page=Math.min(Math.max(view.page,0),pages-1);$('#mwBpCount').textContent=ids.length+' ta chizma · '+(view.page+1)+' / '+pages+' sahifa';
 host.innerHTML=ids.slice(view.page*pageSize,(view.page+1)*pageSize).map(id=>{const p=decode(id);return '<article class="mw-bp-card"><button class="mw-bp-open" type="button" data-bp="open" data-id="'+id+'">'+preview(p)+'<strong>'+safe(p.title)+'</strong><small>'+p.size+' × '+p.size+'</small></button><button type="button" class="mw-bp-fav" data-bp="favorite" data-id="'+id+'" aria-label="Sevimlilarga qo‘shish yoki olib tashlash" aria-pressed="'+fav.has(id)+'">'+ico('heart',19)+'</button></article>';}).join('')||empty('Mos chizma topilmadi.');
 $('#mwBpPager').innerHTML=(view.page>0?btn('prev','Oldingi','back'):'')+(view.page+1<pages?btn('next','Keyingi','arrow'):'');
}
function open(p,local=false){draft={owner:user(),id:local?p.id:null,title:p.title,theme:p.theme,size:p.size,cells:[...p.cells],brush:2,undo:[],redo:[]};editor();}
function active(){return draft&&draft.owner===user();}
function editor(){if(!active())return;const p=draft,pal=palette(p.theme);dialog('Qurilish muharriri','<div id="mwBpEditor" class="mw3-stack"><input class="field" id="mwBpTitle" maxlength="80" aria-label="Loyiha nomi" value="'+safe(p.title)+'"><div class="mw3-inline">'+btn('catalog','Kutubxona','layers')+btn('saved','Loyihalar','folder')+'</div><div class="mw-bp-palette">'+pal.map(([n,c],i)=>'<button type="button" data-bp="brush" data-value="'+i+'" aria-pressed="'+(p.brush===i)+'" title="'+safe(n)+'" aria-label="'+safe(n)+'" style="--bp-color:'+c+'"><i></i><small>'+safe(n)+'</small></button>').join('')+'</div><div id="mwBpGrid" class="mw-bp-grid" style="--bp-size:'+p.size+'">'+p.cells.map((v,i)=>'<button type="button" data-bp="cell" data-value="'+i+'" style="--bp-color:'+pal[v][1]+'" aria-label="'+(Math.floor(i/p.size)+1)+'-qator '+(i%p.size+1)+'-ustun '+safe(pal[v][0])+'"></button>').join('')+'</div><p class="mw3-note">Katakni bosib materialni o‘zgartiring. Bu Minecraft dunyosi fayli emas, tepadan ko‘rinadigan qurilish chizmasi.</p><div class="mw3-inline">'+btn('undo','Orqaga','back')+btn('redo','Oldinga','arrow')+btn('rotate','Burish','refresh')+btn('mirror','Akslantirish','compare')+btn('clear','Tozalash','trash')+'</div><div id="mwBpMaterials" class="mw3-materials"></div><div class="mw3-inline">'+btn('save','Saqlash','check')+btn('png','PNG','download')+btn('csv','Materiallar CSV','download')+'</div></div>');materials();}
function materials(){if(!active())return;const p=draft,counts=Array(8).fill(0);p.cells.forEach(n=>counts[n]++);const node=$('#mwBpMaterials');if(node)node.innerHTML='<strong>Chizmadagi materiallar (bir qatlam)</strong>'+palette(p.theme).slice(1).map(([n,c],i)=>counts[i+1]?'<span><i style="background:'+c+'"></i>'+safe(n)+' · '+counts[i+1]+'</span>':'').join('');return counts;}
function repaint(){if(!active())return;const pal=palette(draft.theme);$('#mwBpGrid')?.querySelectorAll('button').forEach((b,i)=>{b.style.setProperty('--bp-color',pal[draft.cells[i]][1]);b.setAttribute('aria-label',(Math.floor(i/draft.size)+1)+'-qator '+(i%draft.size+1)+'-ustun '+pal[draft.cells[i]][0]);});materials();}
function modify(next){if(!active())return;draft.undo.push([...draft.cells]);if(draft.undo.length>40)draft.undo.shift();draft.redo=[];draft.cells=next;repaint();}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function exportPNG(){if(!active())return;const p=draft,cv=document.createElement('canvas'),step=32;cv.width=cv.height=p.size*step;const x=cv.getContext('2d'),pal=palette(p.theme);p.cells.forEach((v,i)=>{x.fillStyle=pal[v][1];x.fillRect(i%p.size*step,Math.floor(i/p.size)*step,step,step);x.strokeStyle='#0002';x.strokeRect(i%p.size*step,Math.floor(i/p.size)*step,step,step);});cv.toBlob(b=>{if(b)download(b,'minecraft-blueprint.png');},'image/png');}
function save(){if(!active())return;const list=stored();if(!draft.id&&list.length>=30){toast('30 loyiha limiti.');return;}const id=draft.id||crypto.randomUUID(),p={id,title:($('#mwBpTitle')?.value||'Yangi loyiha').trim().slice(0,80)||'Yangi loyiha',theme:draft.theme,size:draft.size,cells:[...draft.cells],at:Date.now()};if(set('plans',[p,...list.filter(x=>x.id!==id)])){draft.id=id;draft.title=p.title;toast('Loyiha saqlandi');}}
function saved(){const list=stored();dialog('Saqlangan chizmalar','<div class="mw3-inline">'+btn('catalog','Kutubxona','layers')+'</div><div class="mw-bp-catalog">'+list.map(p=>'<article class="mw-bp-card"><button type="button" class="mw-bp-open" data-bp="saved-open" data-id="'+safe(p.id)+'">'+preview(p)+'<strong>'+safe(p.title)+'</strong><small>'+p.size+' × '+p.size+'</small></button><button type="button" class="mw-bp-fav" data-bp="saved-delete" data-id="'+safe(p.id)+'" aria-label="O‘chirish">'+ico('trash',18)+'</button></article>').join('')+'</div>'+(!list.length?empty('Hali chizma saqlanmagan.'):''));}
function tools(){dialog('Minecraft hisob-kitoblari','<div class="mw3-studio-hero"><span class="mw3-kicker">UTILITY LAB</span><h2>Qurilishni rejalashtir.</h2><p>Bloklar, o‘yin koordinatalari va materiallar ro‘yxati.</p></div><div class="mw3-stack"><div class="mw3-play-card"><h3>Bloklar hisoblagichi</h3><label>Uzunlik <input id="mwBpLen" class="field" type="number" min="1" max="1000" value="10"></label><label>Kenglik <input id="mwBpWidth" class="field" type="number" min="1" max="1000" value="10"></label><label>Balandlik <input id="mwBpHeight" class="field" type="number" min="1" max="1000" value="1"></label><label>Shakl <select id="mwBpMode" class="field"><option value="solid">To‘liq</option><option value="hollow">Faqat tashqi qobiq</option><option value="walls">Faqat devorlar</option></select></label><div id="mwBpBlockResult" class="mw-bp-answer"></div></div><div class="mw3-play-card"><h3>Stack hisoblagichi</h3><label>Buyumlar soni <input id="mwBpItems" class="field" type="number" min="0" max="100000000" value="128"></label><label>Stack hajmi <select id="mwBpStack" class="field"><option>64</option><option>16</option><option>1</option></select></label><div id="mwBpStackResult" class="mw-bp-answer"></div></div><div class="mw3-play-card"><h3>Nether koordinatalari</h3><label>X <input id="mwBpX" class="field" type="number" value="800"></label><label>Z <input id="mwBpZ" class="field" type="number" value="400"></label><label>Yo‘nalish <select id="mwBpDirection" class="field"><option value="nether">Overworld → Nether</option><option value="overworld">Nether → Overworld</option></select></label><div id="mwBpCoords" class="mw-bp-answer"></div><small>Taxminiy X/Z; balandlik va xavfsiz portal joyi alohida tekshiriladi.</small></div></div>');calculate();}
function calculate(){if(!$('#mwBpBlockResult'))return;const n=id=>Number($('#'+id).value),clamp=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,Math.floor(v))):a;const l=clamp(n('mwBpLen'),1,1000),w=clamp(n('mwBpWidth'),1,1000),h=clamp(n('mwBpHeight'),1,1000),mode=$('#mwBpMode').value;let count=l*w*h;if(mode==='hollow')count-=Math.max(0,l-2)*Math.max(0,w-2)*Math.max(0,h-2);if(mode==='walls')count-=Math.max(0,l-2)*Math.max(0,w-2)*h;$('#mwBpBlockResult').textContent=count.toLocaleString()+' blok · '+Math.floor(count/64)+' stack + '+count%64;const items=clamp(n('mwBpItems'),0,100000000),stack=Number($('#mwBpStack').value)||64;$('#mwBpStackResult').textContent=Math.floor(items/stack)+' stack + '+items%stack+' buyum';const factor=$('#mwBpDirection').value==='nether'?1/8:8;$('#mwBpCoords').textContent='X: '+Math.floor(n('mwBpX')*factor)+' · Z: '+Math.floor(n('mwBpZ')*factor);}
function links(){return '<section class="mw-bp-launch"><div><span class="mw3-kicker">STUDIO PLUS</span><strong>1 200 ta qurilish chizmasi</strong><small>Tanlang, tahrirlang va o‘z loyihangizga aylantiring.</small></div><div class="mw3-inline">'+btn('catalog','Kutubxona','layers')+btn('tools','Hisoblagichlar','chart')+'</div></section>';}
document.addEventListener('input',ev=>{if(ev.target.id==='mwBpQuery'){view.q=ev.target.value.trim();view.page=0;renderCatalog();}if(ev.target.id?.startsWith('mwBp'))calculate();},true);
document.addEventListener('change',ev=>{const k={mwBpType:'type',mwBpTheme:'theme',mwBpSize:'size'}[ev.target.id];if(k){view[k]=ev.target.value;view.page=0;renderCatalog();}if(ev.target.id?.startsWith('mwBp'))calculate();},true);
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-bp]');if(!b)return;ev.preventDefault();ev.stopPropagation();const a=b.dataset.bp,id=b.dataset.id,n=Number(b.dataset.value);
 (async()=>{switch(a){
 case 'catalog':return catalog();case 'favorites':return catalog(true);case 'saved':return saved();case 'tools':return tools();
 case 'next':view.page++;return renderCatalog();case 'prev':view.page--;return renderCatalog();
 case 'open':{const p=decode(Number(id));if(p)open(p);return;}
 case 'favorite':{const v=Number(id);if(!decode(v))return;const f=favorites();if(set('favorites',f.includes(v)?f.filter(x=>x!==v):[...f,v]))renderCatalog();return;}
 case 'saved-open':{const p=stored().find(x=>x.id===id);if(p)open(p,true);return;}
 case 'saved-delete':if(await mwConfirm('Loyiha o‘chirilsinmi?')){set('plans',stored().filter(x=>x.id!==id));saved();}return;
 }
 if(!active())return;
 switch(a){
 case 'brush':if(Number.isInteger(n)&&n>=0&&n<=7){draft.brush=n;$('#mwBpEditor')?.querySelectorAll('[data-bp="brush"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}return;
 case 'cell':if(Number.isInteger(n)&&n>=0&&n<draft.cells.length&&draft.cells[n]!==draft.brush){const next=[...draft.cells];next[n]=draft.brush;modify(next);}return;
 case 'rotate':{const p=draft,s=p.size,next=Array(s*s);for(let y=0;y<s;y++)for(let x=0;x<s;x++)next[x*s+s-1-y]=p.cells[y*s+x];modify(next);return;}
 case 'mirror':{const p=draft,s=p.size;modify(p.cells.map((_,i)=>p.cells[Math.floor(i/s)*s+s-1-i%s]));return;}
 case 'undo':if(draft.undo.length){draft.redo.push([...draft.cells]);draft.cells=draft.undo.pop();repaint();}return;
 case 'redo':if(draft.redo.length){draft.undo.push([...draft.cells]);draft.cells=draft.redo.pop();repaint();}return;
 case 'clear':if(await mwConfirm('Chizma tozalansinmi?')&&active())modify(Array(draft.size*draft.size).fill(0));return;
 case 'save':return save();case 'png':return exportPNG();
 case 'csv':{const c=materials(),p=palette(draft.theme);download(new Blob(['Material,Soni\n'+p.slice(1).map(([name],i)=>name+','+c[i+1]).join('\n')],{type:'text/csv;charset=utf-8'}),'minecraft-materials.csv');return;}
 }
 })().catch(err=>toast(err.message||'Xatolik'));
},true);
return {links,total,decode,generate,shapes,themes,sizes};
})();
