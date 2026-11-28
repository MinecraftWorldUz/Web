
const DB=window.supabase.createClient(
  'https://ruovdgyfcucspffrvijh.supabase.co',
  'sb_publishable_L3WnUsSn6GBh16nqZTxisQ_eJu8uIrw'
);
const $=s=>document.querySelector(s);

// Telegram bridge is optional: the website stays fully functional in a normal browser.
// Telegram user IDs are NEVER trusted here; the Edge Function verifies initData HMAC.
function telegramApp(){
  const tg=window.Telegram?.WebApp;
  return tg?.initData?tg:null;
}
document.addEventListener('DOMContentLoaded',()=>{
  const tg=telegramApp();
  if(!tg)return;
  document.body.classList.add('telegram-mini-app');
  try{
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#302419');
    tg.setBackgroundColor('#1a180f');
  }catch(error){console.warn('Telegram Mini App theme:',error)}
});


const ICONS={
compass:"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m16 8-2 6-6 2 2-6 6-2Z\"/>",
layers:"<path d=\"m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5\"/>",
compare:"<path d=\"M8 3v18M16 3v18M3 7h5m8 10h5M3 17h5m8-10h5\"/>",
grid:"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
palette:"<path d=\"M12 3a9 9 0 1 0 0 18c1.8 0 2.4-1.4 1.6-2.6-.9-1.4.1-2.4 1.5-2.4H17a4 4 0 0 0 4-4 9 9 0 0 0-9-9Z\"/><path d=\"M7 10h.01M10 7h.01M15 7h.01M17 11h.01\" stroke-width=\"3\"/>",
chart:"<path d=\"M4 3v18h17M8 17v-5m5 5V8m5 9V5\"/>",
map:"<path d=\"m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15m6-12v15\"/>",
refresh:"<path d=\"M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5l-2 2m0 3a8 8 0 0 0 14 5l2-2\"/>",
share:"<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m9 10 6-3m-6 7 6 3\"/>",
poll:'<path d="M4 3v18h17M8 17v-5m5 5V7m5 10V4"/>',
link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
'arrow-down':'<path d="M12 4v16m-6-6 6 6 6-6"/>',
'volume-on':'<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
'volume-off':'<path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6"/>',
device:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
block:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
'admin-add':'<path d="m12 2 9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4Z"/><path d="M8 12h8m-4-4v8"/>',
'admin-remove':'<path d="m12 2 9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4Z"/><path d="M8 12h8"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
logout:'<path d="M10 17l5-5-5-5m5 5H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7"/>',
'paperclip':'<path d="m20 11.5-7.9 7.9a5 5 0 0 1-7.1-7.1l8.2-8.2a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.6 1.6 0 0 1-2.3-2.3l7.9-7.9"/>',
'image':'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 16 5-5 4 4 3-3 6 6"/>',
'back':'<path d="M15 18 9 12l6-6"/>',
'more-vertical':'<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>',
world:'<path d="m12 2 9 5-9 5-9-5 9-5Z M3 7v10l9 5 9-5V7M12 12v10"/><path d="m7 8 5 3 5-3M7 13l5 3 5-3"/>',
home:'<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.1a4 4 0 0 1 0 7.8"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
'plus-square':'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>',
chat:'<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z"/>',
bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="m12 2 2 2 3-1 2 3-1 3 3 3-3 3 1 3-2 3-3-1-2 2-2-2-3 1-2-3 1-3-3-3 3-3-1-3 2-3 3 1z"/>',
pickaxe:'<path d="M14 3c4 0 7 3 7 7l-2 2c0-4-3-7-7-7l2-2ZM13 6 4 15a2 2 0 0 0 3 3l9-9"/>',
gamepad:'<path d="M7 6h10a4 4 0 0 1 4 3l1 7a3 3 0 0 1-5 3l-4-3h-2l-4 3a3 3 0 0 1-5-3l1-7a4 4 0 0 1 4-3Z"/><path d="M8 9v6M5 12h6M16 11h.1M19 14h.1"/>',
package:'<path d="m12 2 9 5-9 5-9-5 9-5ZM3 7v10l9 5 9-5V7M12 12v10"/>',
heart:'<path d="M20.8 4.6a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9c2.9 3 5.8 5.9 8.8 8.9l8.8-8.9a5.6 5.6 0 0 0 0-7.9Z"/>',
bookmark:'<path d="M5 3h14v18l-7-5-7 5V3Z"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
flag:'<path d="M5 3v18M5 4c5-3 9 3 15 0v12c-6 3-10-3-15 0"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
shield:'<path d="m12 2 9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4ZM9 12l2 2 4-4"/>',
edit:'<path d="M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7m-3-8 4 4-9 9-5 1 1-5 9-9Z"/>',
check:'<path d="m5 12 4 4L19 6"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
save:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m5 4v7m4-7v7"/>',
badge:'<path d="m12 2 3 2 4 1v4l2 3-2 3v4l-4 1-3 2-3-2-4-1v-4l-2-3 2-3V5l4-1 3-2ZM9 12l2 2 4-4"/>',
sparkles:'<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6ZM20 18l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>',
leaf:'<path d="M21 3c-8 0-15 3-17 10a7 7 0 0 0 7 8c7-2 10-9 10-18ZM4 20c4-6 8-10 14-14"/>',
upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 17v4h16v-4"/>',
login:'<path d="m12 17 5-5-5-5M17 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>'
};
function ico(name,size=20){
  return '<svg xmlns="http://www.w3.org/2000/svg" class="svg-icon" width="'+size+'" height="'+size+
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
  (ICONS[name]||ICONS.package)+'</svg>';
}
function hydrateIcons(root=document){
 const nodes=[];
 if(root.nodeType===1&&root.matches('[data-icon]:not([data-icon-ready])'))nodes.push(root);
 if(root.querySelectorAll)nodes.push(...root.querySelectorAll('[data-icon]:not([data-icon-ready])'));
 for(const node of nodes){node.setAttribute('data-icon-ready','1');node.innerHTML=ico(node.dataset.icon,Number(node.dataset.size)||20);}
}
// Static navigation icons are hydrated once; dynamic UI uses inline SVGs.
function btnIcon(action){
 return ({settings:'settings',notifications:'bell',self:'user',auth:'login',like:'heart',saveMod:'bookmark',likedFromProfile:'heart',savedFromProfile:'bookmark',savedFromSettings:'bookmark',
 download:'download',reportMod:'flag',reportUser:'flag',reportMsg:'flag',removeMod:'trash',removeInvite:'trash',
 removeComment:'trash',editMod:'edit',editProfile:'edit',adminEditMod:'edit',adminModDetail:'eye',admin:'shield',
 adminAction:'shield',badgeRequest:'badge',startChat:'chat',chatStart:'chat',chooseChat:'plus',
 join:'users',invite:'plus',permit:'bell',follow:'plus',logout:'login'})[action]||'arrow';
}
function cleanButtonText(value){
 return String(value).replace(/^[\s\u2190-\u27BF\uFE0F\u200D\u{1F300}-\u{1FAFF}]+/gu,'').trim();
}

const S={
  u:null,me:null,page:'home',profileId:null,
  sort:'new',category:'all',query:'',tab:'accounts',
  chatId:null,lang:['uz','ru','en'].includes(localStorage.getItem('mw_lang'))?localStorage.getItem('mw_lang'):'uz',
  feed:[],cache:{},channel:null,homeView:'all',visibleMods:12,gameVersion:'all',savedIds:new Set()
};
/* Shared version & category registries for HOME, upload and play invites.
   Stable, released versions only — no snapshot/preview releases. */
const BEDROCK_VERSIONS=[
  'Bedrock 26.63','Bedrock 26.62','Bedrock 26.60',
  'Bedrock 26.52','Bedrock 26.51','Bedrock 26.50',
  'Bedrock 26.45','Bedrock 26.44','Bedrock 26.43',
  'Bedrock 26.42','Bedrock 26.41','Bedrock 26.40',
  'Bedrock 26.35','Bedrock 26.34','Bedrock 26.33',
  'Bedrock 26.32','Bedrock 26.31','Bedrock 26.30',
  'Bedrock 26.23','Bedrock 26.21','Bedrock 26.20',
  'Bedrock 26.13','Bedrock 26.12','Bedrock 26.11',
  'Bedrock 26.10','Bedrock 26.3','Bedrock 26.2',
  'Bedrock 26.1','Bedrock 26.0',
  'Bedrock 1.21.132','Bedrock 1.21.131','Bedrock 1.21.130',
  'Bedrock 1.21.120','Bedrock 1.21.111','Bedrock 1.21.100',
  'Bedrock 1.21.90','Bedrock 1.21.80','Bedrock 1.21.70',
  'Bedrock 1.21.60','Bedrock 1.21.50','Bedrock 1.21.40',
  'Bedrock 1.21.30','Bedrock 1.21.20','Bedrock 1.21.10','Bedrock 1.21.0',
  'Bedrock 1.20.80','Bedrock 1.20.70','Bedrock 1.20.60','Bedrock 1.20.50',
  'Bedrock 1.20.40','Bedrock 1.20.30','Bedrock 1.20.20','Bedrock 1.20.10','Bedrock 1.20.0',
  'Bedrock 1.19.80','Bedrock 1.19.70','Bedrock 1.19.60','Bedrock 1.19.50',
  'Bedrock 1.19.40','Bedrock 1.19.30','Bedrock 1.19.20','Bedrock 1.19.10','Bedrock 1.19.0',
  'Bedrock 1.18.30','Bedrock 1.18.12','Bedrock 1.18.10','Bedrock 1.18.0',
  'Bedrock 1.17.40','Bedrock 1.17.30','Bedrock 1.17.20','Bedrock 1.17.10','Bedrock 1.17.0',
  'Bedrock 1.16.220','Bedrock 1.16.210','Bedrock 1.16.200','Bedrock 1.16.100',
  'Bedrock 1.16.40','Bedrock 1.16.20','Bedrock 1.16.0',
  'Bedrock 1.14.60','Bedrock 1.14.30','Bedrock 1.14.20','Bedrock 1.14.0',
  'Bedrock 1.13.0','Bedrock 1.12.0','Bedrock 1.11.0','Bedrock 1.10.0'
];
const JAVA_VERSIONS=[
  'Java 26.3','Java 26.2','Java 26.1.2','Java 26.1.1','Java 26.1',
  'Java 1.21.11','Java 1.21.10','Java 1.21.9','Java 1.21.8',
  'Java 1.21.7','Java 1.21.6','Java 1.21.5','Java 1.21.4',
  'Java 1.21.3','Java 1.21.2','Java 1.21.1','Java 1.21',
  'Java 1.20.6','Java 1.20.4','Java 1.20.1',
  'Java 1.19.4','Java 1.19.2','Java 1.18.2',
  'Java 1.17.1','Java 1.16.5','Java 1.15.2','Java 1.14.4','Java 1.14'
];
// Preserve original selection values of older community mods.
const LEGACY_VERSIONS=[
  '1.21.10','1.21.4','1.21.1','1.21',
  '1.20.4','1.20.1','1.20','1.19','1.18','1.17','1.16','Other'
];
const V=[...BEDROCK_VERSIONS,...JAVA_VERSIONS,...LEGACY_VERSIONS];
const C=['addon','mod','world','map','texture','resource','behavior','shader','mobs','survival','adventure','building'];
const CATEGORY_NAMES={
  addon:['Addonlar','Аддоны','Add-ons'],
  mod:['Modlar','Моды','Mods'],
  world:['Dunyolar','Миры','Worlds'],
  map:['Xaritalar','Карты','Maps'],
  texture:['Teksturalar','Текстуры','Textures'],
  resource:['Resurs paketlari','Ресурс-паки','Resource Packs'],
  behavior:['Behavior paketlari','Пакеты поведения','Behavior Packs'],
  skin:['Skinlar','Скины','Skins'],
  shader:['Shaderlar','Шейдеры','Shaders'],
  animation:['Animatsiyalar','Анимации','Animations'],
  furniture:['Mebellar','Мебель','Furniture'],
  mobs:['Moblar','Мобы','Mobs'],
  animals:['Hayvonlar','Животные','Animals'],
  biomes:['Biomlar','Биомы','Biomes'],
  structures:['Inshootlar','Структуры','Structures'],
  survival:['Omon qolish','Выживание','Survival'],
  adventure:['Sarguzasht','Приключения','Adventure'],
  building:['Qurilish','Строительство','Building'],
  decor:['Bezaklar','Декор','Decoration'],
  redstone:['Redstone','Редстоун','Redstone'],
  technology:['Texnologiya','Технологии','Technology'],
  performance:['Tezlashtirish','Оптимизация','Performance'],
  setting:['Sozlamalar','Настройки','Settings'],
  ui:['Interfeys','Интерфейс','Interface'],
  sounds:['Ovozlar','Звуки','Sounds'],
  vehicles:['Transport','Транспорт','Vehicles'],
  tools:['Asboblar','Инструменты','Tools'],
  minigame:['Mini o‘yinlar','Мини-игры','Mini-games'],
  pvp:['PvP','PvP','PvP'],
  economy:['Iqtisodiyot','Экономика','Economy'],
  other:['Boshqa','Другое','Other']
};
function categoryName(id){
  const name=CATEGORY_NAMES[id];
  if(!name)return id||'';
  return name[({uz:0,ru:1,en:2})[S.lang]??0];
}
function categoryOptions(selected){
  return C.map(x=>'<option value="'+e(x)+'"'+
    (selected===x?' selected':'')+'>'+e(categoryName(x))+'</option>').join('');
}
function versionOptions(selected){
  const group=(items,name)=>'<optgroup label="'+e(name)+'">'+
    items.map(x=>'<option value="'+e(x)+'"'+
    (selected===x?' selected':'')+'>'+e(x)+'</option>').join('')+'</optgroup>';
  const headings=({uz:['Bedrock / Telefon','Java / Kompyuter','Eski versiyalar'],
    ru:['Bedrock / Телефон','Java / Компьютер','Старые версии'],
    en:['Bedrock / Mobile','Java / PC','Older versions']})[S.lang]||
    ['Bedrock / Telefon','Java / Kompyuter','Eski versiyalar'];
  return group(BEDROCK_VERSIONS,headings[0])+
    group(JAVA_VERSIONS,headings[1])+
    group(LEGACY_VERSIONS,headings[2]);
}
const words={
uz:{
home:'Bosh sahifa',community:'Hamjamiyat',create:'Qo‘shish',
chat:'Chat',profile:'Profil',login:'Kirish',register:'Yangi akkaunt',
logout:'Chiqish',settings:'Sozlamalar',notifications:'Bildirishnomalar',
welcome:'Kuzgi Minecraft olami',
intro:'Modlarni kashf eting, baham ko‘ring va birga o‘ynang.',
winterBackground:'Qishki fon',winterBackgroundHelp:'Butun sayt fonidagi tog‘ manzarasi va yog‘ayotgan qor.',
mods:'Modlar',search:'Mod qidirish...',all:'Barcha kategoriyalar',
new:'Yangi',popular:'Mashhur',empty:'Hozircha hech narsa yo‘q',
posts:'Postlar',followers:'Obunachilar',following:'Obunalar',
follow:'Obuna bo‘lish',unfollow:'Obunani bekor qilish',
edit:'Tahrirlash',delete:'O‘chirish',bio:'Bio',save:'Saqlash',
send:'Yuborish',cancel:'Bekor',likes:'Layklar',comments:'Izohlar',
downloads:'Yuklab olish',saved:'Saqlangan',report:'Shikoyat',
addMod:'Mod qo‘shish',name:'Mod nomi',desc:'Tavsif',
category:'Kategoriya',version:'Versiya',
image:'Rasm (2 MB gacha)',file:'Fayl (2 MB gacha)',
pending:'Tekshiruvda',approved:'Tasdiqlangan',rejected:'Rad etilgan',
play:'O‘ynash',accounts:'Akkauntlar',invite:'O‘ynashga taklif',
join:'Qo‘shilish',request:'Ko‘k belgi arizasi',
applied:'Ariza yuborilgan',admin:'Admin panel',badge:'Ko‘k belgi',
ban:'Ban',unban:'Bandan chiqarish',approve:'Tasdiqlash',
reject:'Rad etish',mark:'O‘qildi qilish',message:'Xabar yozish...',
noAuth:'Avval akkauntga kir',editProfile:'Profilni o‘zgartirish',
banned:'Foydalanuvchi',language:'Til',verified:'Tasdiqlangan',
noChats:'Obuna bo‘lganlarga xabar yozishingiz mumkin'
},
ru:{
home:'Главная',community:'Сообщество',create:'Добавить',
chat:'Чат',profile:'Профиль',login:'Войти',register:'Регистрация',
logout:'Выйти',settings:'Настройки',notifications:'Уведомления',
welcome:'Осенний мир Minecraft',
intro:'Исследуйте моды, делитесь ими и играйте вместе.',
winterBackground:'Зимний фон',winterBackgroundHelp:'Горный пейзаж и падающий снег на фоне сайта.',
mods:'Моды',search:'Поиск модов...',all:'Все категории',
new:'Новые',popular:'Популярные',empty:'Пока ничего нет',
posts:'Посты',followers:'Подписчики',following:'Подписки',
follow:'Подписаться',unfollow:'Отписаться',edit:'Изменить',
delete:'Удалить',bio:'О себе',save:'Сохранить',send:'Отправить',
cancel:'Отмена',likes:'Нравится',comments:'Комментарии',
downloads:'Скачать',saved:'Сохранено',report:'Жалоба',
addMod:'Добавить мод',name:'Название мода',desc:'Описание',
category:'Категория',version:'Версия',
image:'Изображение (до 2 МБ)',file:'Файл (до 2 МБ)',
pending:'На проверке',approved:'Одобрено',rejected:'Отклонено',
play:'Играть',accounts:'Аккаунты',invite:'Пригласить играть',
join:'Присоединиться',request:'Заявка на галочку',
applied:'Заявка отправлена',admin:'Панель администратора',
badge:'Синяя галочка',ban:'Бан',unban:'Разбан',approve:'Одобрить',
reject:'Отклонить',mark:'Отметить прочитанным',
message:'Написать сообщение...',noAuth:'Сначала войдите',
editProfile:'Редактировать профиль',banned:'Пользователь',
language:'Язык',verified:'Подтверждено',
noChats:'Вы можете писать пользователям, на которых подписаны'
},
en:{
home:'Home',community:'Community',create:'Create',
chat:'Chat',profile:'Profile',login:'Log in',register:'Sign up',
logout:'Log out',settings:'Settings',notifications:'Notifications',
welcome:'Autumn Minecraft World',
intro:'Explore mods, share creations and play together.',
winterBackground:'Winter background',winterBackgroundHelp:'Show the mountain scenery and falling snow behind the site.',
mods:'Mods',search:'Search mods...',all:'All categories',
new:'New',popular:'Popular',empty:'Nothing here yet',
posts:'Posts',followers:'Followers',following:'Following',
follow:'Follow',unfollow:'Unfollow',edit:'Edit',delete:'Delete',
bio:'Bio',save:'Save',send:'Send',cancel:'Cancel',likes:'Likes',
comments:'Comments',downloads:'Download',saved:'Saved',
report:'Report',addMod:'Upload mod',name:'Mod name',
desc:'Description',category:'Category',version:'Version',
image:'Image (max 2 MB)',file:'File (max 10 MB)',
pending:'Pending',approved:'Approved',rejected:'Rejected',
play:'Play',accounts:'Accounts',invite:'Invite to play',
join:'Join',request:'Apply for badge',applied:'Application sent',
admin:'Admin panel',badge:'Blue badge',ban:'Ban',unban:'Unban',
approve:'Approve',reject:'Reject',mark:'Mark read',
message:'Write a message...',noAuth:'Log in first',
editProfile:'Edit profile',banned:'User',language:'Language',
verified:'Verified',
noChats:'You can message people you follow'
}
};
function t(k){return words[S.lang]?.[k]||words.uz[k]||k}

const EXTRA_WORDS={
  uz:{
    'Mod tarjimalari (RU / EN)':'Mod tarjimalari (RU / EN)',
    'Asosiy nom va tavsif o‘zbekcha. Boshqa tillar uchun tarjimalarni kiriting.':'Asosiy nom va tavsif o‘zbekcha. Boshqa tillar uchun tarjimalarni kiriting.',
    'nom':'nom','tavsif':'tavsif',
    'loadingSaved':'Yuklanmoqda...','noSaved':'Saqlangan modlar yo‘q'
  },
  ru:{
    'Mod tarjimalari (RU / EN)':'Переводы мода (RU / EN)',
    'Asosiy nom va tavsif o‘zbekcha. Boshqa tillar uchun tarjimalarni kiriting.':'Основное название и описание на узбекском. Добавьте переводы для других языков.',
    'nom':'название','tavsif':'описание',
    'loadingSaved':'Загрузка...','noSaved':'Нет сохранённых модов',
    'Modlar olami':'Мир модов','Saqlangan modlar':'Сохранённые моды',
    'Saqlanganlarni ko‘rish':'Посмотреть сохранённые',
    'Yuklanmoqda...':'Загрузка...',
    'Saqlangan modlar yo‘q':'Нет сохранённых модов',
    'KASHF ETISH':'ИССЛЕДОВАТЬ',
    'Mod nomi yoki tavsifini qidiring...':'Поиск по названию или описанию мода...',
    'Barcha kategoriyalar':'Все категории',
    'Barcha versiyalar':'Все версии',
    'O‘yin dunyongni':'Расширь свой',
    'kengaytir.':'игровой мир.',
    'Eng qiziqarli Minecraft modlarini kashf et, saqla va do‘stlaring bilan bo‘lish.':'Находите моды Minecraft, сохраняйте и делитесь с друзьями.',
    'Yangi':'Новые','Mashhur':'Популярные',
    'Mod qo‘shish':'Добавить мод','Qidirish':'Поиск',
    'Yana modlar':'Ещё моды',
    'Modlar tekshiruvi':'Модерация модов',
    'Tasdiqlash uchun modni oching':'Откройте мод для проверки',
    'Ko‘k belgi so‘rovlari':'Заявки на галочку',
    'Shikoyatlar':'Жалобы',
    'Barcha modlar':'Все моды','Foydalanuvchilar':'Пользователи',
    'Tahrirlash':'Изменить','Ko‘rish':'Просмотр',
    'Saqlash':'Сохранить','Yozish':'Написать',
    'Qo‘shilish':'Присоединиться','Chiqish':'Выйти',
    'Qatnashchilar':'Участники','Tasdiqlash':'Одобрить',
    'Rad etish':'Отклонить',
    'Sozlamalar':'Настройки',
    'Profilni tahrirlash':'Редактировать профиль',
    'Bildirishnomalar':'Уведомления',
    'Yoqilgan':'Включены','O‘chirilgan':'Выключены',
    'Yoqish':'Включить','O‘chirish':'Выключить',
    'Ko‘k belgi so‘rovi':'Заявка на подтверждение',
    'Ilova sifatida':'Как приложение',
    'O‘rnatish':'Установить','Chiqish':'Выйти',
    'Admin boshqaruvi':'Управление админа',
    'Admin panelini ochish':'Открыть админ-панель',
    'Hozircha hech narsa yo‘q':'Пока ничего нет',
    'Saqlanganlarni ko‘rish':'Просмотр сохранённых',
    'Akkauntdan chiqmoqchimisiz?':'Выйти из аккаунта?',
    'Izohlar yuklanmoqda...':'Загрузка комментариев...',
    'Fayllarni faqat ishonchli manbadan yuklab oling.':'Скачивайте файлы только из надёжных источников.',
    'Hozircha saqlangan mod yo‘q':'Пока нет сохранённых модов',
    'Mod tekshiruvda. Tasdiqlangach like, saqlash va yuklab olish mumkin.':'Мод на проверке. После одобрения станут доступны лайки, сохранение и скачивание.',
    'Mod tarjimalari (RU / EN)':'Переводы мода (RU / EN)',
    'Asosiy nom va tavsif o‘zbekcha. Boshqa tillar uchun tarjimalarni kiriting.':'Основное название и описание на узбекском. Добавьте переводы.',
    'Ko‘rinadigan ism':'Отображаемое имя','Profil rasmi (2 MB)':'Аватар (2 МБ)',
    'Birinchi xabarni yuboring.':'Отправьте первое сообщение.',
    'Umumiy chat':'Общий чат',
    'Minecraft World jamoasi':'Сообщество Minecraft World',
    'Shaxsiy suhbat':'Личный чат',
    'Yangi chat':'Новый чат',
    'Xabarlar':'Сообщения',
    'Xabar yozing...':'Напишите сообщение...',
    'Hamma uchun xabar...':'Сообщение для всех...',
    'Mute':'Без звука','Qayta qo‘shilish':'Вступить снова'
  },
  en:{
    'Mod tarjimalari (RU / EN)':'Mod translations (RU / EN)',
    'Asosiy nom va tavsif o‘zbekcha. Boshqa tillar uchun tarjimalarni kiriting.':'The primary title and description are in Uzbek. Add translations for other languages.',
    'nom':'title','tavsif':'description',
    'loadingSaved':'Loading...','noSaved':'No saved mods',
    'Modlar olami':'Explore mods',
    'Saqlangan modlar':'Saved mods','Saqlanganlarni ko‘rish':'View saved mods',
    'Yuklanmoqda...':'Loading...','Saqlangan modlar yo‘q':'No saved mods',
    'KASHF ETISH':'EXPLORE',
    'Mod nomi yoki tavsifini qidiring...':'Search by mod title or description...',
    'Barcha kategoriyalar':'All categories','Barcha versiyalar':'All versions',
    'O‘yin dunyongni':'Expand your','kengaytir.':'game world.',
    'Eng qiziqarli Minecraft modlarini kashf et, saqla va do‘stlaring bilan bo‘lish.':'Discover Minecraft mods, save them, and share with friends.',
    'Yangi':'New','Mashhur':'Popular','Mod qo‘shish':'Add a mod',
    'Qidirish':'Search','Yana modlar':'More mods',
    'Modlar tekshiruvi':'Mod review',
    'Tasdiqlash uchun modni oching':'Open a mod to review it',
    'Ko‘k belgi so‘rovlari':'Verification requests',
    'Shikoyatlar':'Reports','Barcha modlar':'All mods','Foydalanuvchilar':'Users',
    'Tahrirlash':'Edit','Ko‘rish':'View',
    'Saqlash':'Save','Yozish':'Message',
    'Qo‘shilish':'Join','Chiqish':'Leave',
    'Qatnashchilar':'Participants','Tasdiqlash':'Approve','Rad etish':'Reject',
    'Sozlamalar':'Settings','Profilni tahrirlash':'Edit profile',
    'Bildirishnomalar':'Notifications',
    'Yoqilgan':'Enabled','O‘chirilgan':'Disabled',
    'Yoqish':'Turn on','O‘chirish':'Turn off',
    'Ko‘k belgi so‘rovi':'Verification request',
    'Ilova sifatida':'Install as app','O‘rnatish':'Install',
    'Admin boshqaruvi':'Admin controls','Admin panelini ochish':'Open admin panel',
    'Hozircha hech narsa yo‘q':'Nothing here yet',
    'Akkauntdan chiqmoqchimisiz?':'Log out of this account?',
    'Izohlar yuklanmoqda...':'Loading comments...',
    'Fayllarni faqat ishonchli manbadan yuklab oling.':'Only download files from trustworthy sources.',
    'Hozircha saqlangan mod yo‘q':'No saved mods yet',
    'Mod tekshiruvda. Tasdiqlangach like, saqlash va yuklab olish mumkin.':'Mod under review. Likes, saving, and downloading will be enabled after approval.',
    'Ko‘rinadigan ism':'Display name','Profil rasmi (2 MB)':'Profile image (2 MB)',
    'Birinchi xabarni yuboring.':'Send your first message.',
    'Umumiy chat':'Global chat','Minecraft World jamoasi':'Minecraft World community',
    'Shaxsiy suhbat':'Private conversation','Yangi chat':'New chat',
    'Xabarlar':'Messages','Xabar yozing...':'Write a message...',
    'Hamma uchun xabar...':'Message everyone...',
    'Mute':'Mute','Qayta qo‘shilish':'Rejoin'
  }
};

const MORE_UI_TRANSLATIONS={
 ru:{
  'Modlar':'Моды','Tekshiruvda':'На проверке','Tasdiqlangan':'Подтверждено',
  'Rad etilgan':'Отклонено','Tavsif':'Описание','Qo‘shish':'Добавить',
  'Yuklab olish':'Скачать','Izohlar':'Комментарии','Layklar':'Лайки',
  'Yuborish':'Отправить','Xabar yozish...':'Напишите сообщение...',
  'Bosh sahifa':'Главная','Hamjamiyat':'Сообщество',
  'Mod topilmadi':'Мод не найден','Boshqa so‘z yoki kategoriya bilan qidiring.':'Попробуйте другой запрос или категорию.',
  'Saqlangan modlar yo‘q':'Нет сохранённых модов','Modlar yuklanmoqda...':'Загрузка модов...',
  'Mod tekshiruvda':'Мод на проверке','Yana modlar':'Больше модов',
  'Akkauntlar':'Аккаунты','Akkauntlarni almashtirish':'Переключить аккаунт',
  'Hozirgi akkaunt':'Текущий аккаунт','Bosib almashtiring':'Нажмите для переключения',
  'Akkaunt qo‘shish':'Добавить аккаунт',
  'O‘ynashga taklif':'Пригласить поиграть',
  'Taklif egasi':'Автор приглашения','Qatnashchi':'Участник',
  'Ro‘yxatga qaytish':'К списку',
  'Mod tekshirilmoqda':'Проверка мода',
  'Qayta sinash':'Повторить',
  'O‘zgarishlarni saqlash':'Сохранить изменения',
  'O‘ynash':'Играть','O‘chirish':'Удалить',
  'Ko‘rishlar':'Просмотры',
  'Profilim':'Мой профиль','Fayl':'Файл',
  'Birinchi xabarni yuboring.':'Отправьте первое сообщение.',
  'Suhbatni tanlang':'Выберите беседу',
  'Suhbat yuklanmoqda...':'Загрузка беседы...',
  'Umumiy chat yuklanmoqda...':'Загрузка общего чата...',
  'Hozircha xabar yo‘q.':'Пока нет сообщений.',
  'Profilni o‘zgartirish':'Редактировать профиль',
  'Bio yozilmagan':'О себе не заполнено',
  'Mod rasmini tanlash':'Выбрать изображение мода',
  'Mod faylini tanlash':'Выбрать файл мода',
  'Avatar rasmini tanlash':'Выбрать аватар',
  'Izoh yozish mod tasdiqlangach ochiladi.':'Комментарии откроются после одобрения мода.',
  'Fayllarni faqat ishonchli manbadan yuklab oling.':'Скачивайте файлы только из надёжных источников.',
  'Boshqa so‘z yoki kategoriya bilan qidiring.':'Попробуйте другой запрос или категорию.',
  'Hozircha saqlangan mod yo‘q':'Пока нет сохранённых модов'
 },
 en:{
  'Modlar':'Mods','Tekshiruvda':'Under review','Tasdiqlangan':'Verified',
  'Rad etilgan':'Rejected','Tavsif':'Description','Qo‘shish':'Add',
  'Yuklab olish':'Download','Izohlar':'Comments','Layklar':'Likes',
  'Yuborish':'Send','Xabar yozish...':'Write a message...',
  'Bosh sahifa':'Home','Hamjamiyat':'Community',
  'Mod topilmadi':'Mod not found','Boshqa so‘z yoki kategoriya bilan qidiring.':'Try a different search or category.',
  'Modlar yuklanmoqda...':'Loading mods...',
  'Mod tekshiruvda':'Mod under review','Yana modlar':'More mods',
  'Akkauntlar':'Accounts','Akkauntlarni almashtirish':'Switch accounts',
  'Hozirgi akkaunt':'Current account','Bosib almashtiring':'Tap to switch',
  'Akkaunt qo‘shish':'Add account',
  'O‘ynashga taklif':'Invite to play',
  'Taklif egasi':'Invite creator','Qatnashchi':'Participant',
  'Ro‘yxatga qaytish':'Back to list',
  'Mod tekshirilmoqda':'Reviewing mod',
  'Qayta sinash':'Retry',
  'O‘zgarishlarni saqlash':'Save changes',
  'O‘ynash':'Play','O‘chirish':'Delete',
  'Ko‘rishlar':'Views',
  'Profilim':'My profile','Fayl':'File',
  'Suhbatni tanlang':'Select a conversation',
  'Suhbat yuklanmoqda...':'Loading conversation...',
  'Umumiy chat yuklanmoqda...':'Loading global chat...',
  'Hozircha xabar yo‘q.':'No messages yet.',
  'Profilni o‘zgartirish':'Edit profile',
  'Bio yozilmagan':'No bio',
  'Mod rasmini tanlash':'Choose mod image',
  'Mod faylini tanlash':'Choose mod file',
  'Avatar rasmini tanlash':'Choose avatar',
  'Izoh yozish mod tasdiqlangach ochiladi.':'Comments open after mod approval.'
 }
};
const AUTUMN_UI_TEXT={
  ru:{
    'Kategoriyalar':'Категории','Barchasini ko‘rish':'Показать все',
    'Kamroq ko‘rsatish':'Свернуть','Barchasi':'Все',
    'Modlarni ko‘rish':'Смотреть моды',
    'Hamjamiyatga qo‘shilish':'В сообщество',
    'Eng yaxshi':'Лучшие',
    'Modlar':'Моды',
  },
  en:{
    'Kategoriyalar':'Categories','Barchasini ko‘rish':'See all',
    'Kamroq ko‘rsatish':'Show fewer','Barchasi':'All',
    'Modlarni ko‘rish':'Explore mods',
    'Hamjamiyatga qo‘shilish':'Join community',
    'Eng yaxshi':'Best',
    'Modlar':'Mods',
  }
};
const MW_UI_FULL={"ru":{"Guruhga qo‘shish ruxsati":"Разрешение на добавление в группы","Yoqilsa, guruhga qo‘shishdan oldin sizga so‘rov yuboriladi.":"Если включено, перед добавлением в группу вам отправят запрос.","Chat xabarlari, layklar, izohlar, obunachilar va arizalar haqida telefoningizda xabar oling.":"Получайте уведомления о сообщениях, лайках, комментариях, подписчиках и заявках на телефоне.","Ko‘rinish":"Внешний вид","Akkaunt":"Аккаунт","Bildirishnomalar va ilova":"Уведомления и приложение","Ariza tekshiruvda":"Заявка на рассмотрении","Tasdiqlangan":"Подтверждено","Muddatsiz":"Бессрочно","Amal qilish muddati:":"Срок действия:","Akkaunt ma’lumotlari":"Информация об аккаунте","Akkaunt ochilgan sana":"Дата создания аккаунта","Akkaunt ID":"ID аккаунта","Hozircha modlar yo‘q":"Пока нет модов","Obunani olish":"Отписаться","Obunani qaytarish":"Подписаться в ответ","Shikoyat qilish":"Пожаловаться","Rasmni o‘chirish":"Удалить фото","Ism":"Имя","Ismingiz":"Ваше имя","Bio":"О себе","Username":"Имя пользователя","Username bo‘sh":"Имя пользователя свободно","Username band":"Имя пользователя занято","Username noto‘g‘ri":"Некорректное имя пользователя","Yana":"Ещё","Kamroq":"Свернуть","Yopish":"Закрыть","Tanlash":"Выбрать","Tasdiqlash":"Подтвердить","Ma’lumot kiriting":"Введите данные","Ma’lumot yo‘q":"Нет данных","Chat sozlamalari":"Настройки чата","Chat foni":"Фон чата","Chat fonini tanlash":"Выбрать фон чата","Minecraft chat fonlari":"Фоны чата Minecraft","Standart ko‘k":"Стандартный синий","Standart ko‘k fon, 10 ta Minecraft manzarasi va 5 ta maxsus animatsiyali fon.":"Стандартный синий фон, 10 пейзажей Minecraft и 5 специальных анимированных фонов.","Maxsus fonlarda kamera effekti va ixtiyoriy fon ovozi mavjud.":"Специальные фоны включают движение камеры и дополнительный звук.","Oddiy":"Обычный","Premium":"Премиум","Tayga":"Тайга","Qoyalar":"Скалы","Jungli":"Джунгли","O‘rmon":"Лес","Oltin vodiy":"Золотая долина","Tog‘ ko‘li":"Горное озеро","Qorli tog‘":"Снежная гора","Qorli tog‘lar":"Снежные горы","Yomg‘irli o‘rmon":"Дождливый лес","Nether uchqunlari":"Искры Незера","End olami":"Мир Края","Sirli jungli":"Таинственные джунгли","Fon ovozi":"Звук фона","Fon ovozini yoqish yoki o‘chirish":"Включить или выключить звук фона","Ovoz qo‘llab-quvvatlanmaydi":"Звук не поддерживается","Chat foni o‘zgartirildi":"Фон чата изменён","Chat fonini faqat guruh egasi o‘zgartirishi mumkin":"Только владелец группы может изменить фон","Bu chat fonini o‘zgartirishga ruxsat yo‘q":"Нет разрешения на изменение фона","Bu fon faqat ko‘k belgili chatlar uchun":"Этот фон доступен только подтверждённым чатам","Guruh yaratish":"Создать группу","Guruhni tahrirlash":"Редактировать группу","Guruh ma’lumotlari":"Информация о группе","Guruh nomi":"Название группы","Guruh turi":"Тип группы","Guruh username":"Имя пользователя группы","Guruhga odam qo‘shish":"Добавить участников","Ommaviy":"Публичная","Maxfiy":"Частная","Maxfiy guruh":"Частная группа","Ommaviy guruhlar":"Публичные группы","Ommaviy guruh topilmadi.":"Публичная группа не найдена.","A’zo":"Участник","A’zolar":"Участники","Egasi":"Владелец","Fon":"Фон","Tahrir":"Изменить","Guruhni o‘chirish":"Удалить группу","Qo‘shilgan":"Добавлен","So‘rov yuborilgan":"Запрос отправлен","Onlayn":"В сети","Oxirgi marta:":"Был(а):","A’zolar va ma’lumotlar yuklanmoqda...":"Загрузка участников и информации...","Ma’lumotlarni yuklab bo‘lmadi":"Не удалось загрузить информацию","Guruhga qo‘shilish so‘rovi keldi":"Получен запрос на вступление в группу","Guruh egasiga qo‘shilish so‘rovi yuborildi":"Запрос отправлен владельцу группы","So‘rovingiz hali ko‘rib chiqilmoqda":"Ваш запрос ещё рассматривается","Faqat guruh egasi tahrirlay oladi":"Только владелец может редактировать группу","Ism yoki @username":"Имя или @username","Guruh nomini yozing":"Введите название группы","Username kerak":"Укажите имя пользователя","Tekshirib bo‘lmadi":"Не удалось проверить","Bu guruhga a’zo emassiz":"Вы не участник этой группы","Xabar yozing...":"Напишите сообщение...","A’zoni guruhdan chiqarish":"Удалить участника из группы","Taklif va so‘rovlar":"Приглашения и запросы","A’zo guruhga qo‘shildi":"Участник вступил в группу","So‘rov rad etildi":"Запрос отклонён","Faqat guruh egasi a’zoni chiqaradi":"Только владелец может удалить участника","Bu a’zoni guruhdan chiqarasizmi?":"Удалить этого участника из группы?","A’zoni chiqarib bo‘lmadi":"Не удалось удалить участника","A’zo guruhdan chiqarildi":"Участник удалён из группы","Faqat ommaviy guruh egasi ariza bera oladi":"Только владелец публичной группы может подать заявку","Guruh uchun ko‘k belgi":"Галочка для группы","Guruhni barcha xabarlari bilan o‘chirasizmi?":"Удалить группу со всеми сообщениями?","Bo‘sh xabar":"Пустое сообщение","Xabarni o‘chirasizmi?":"Удалить сообщение?","Ko‘k belgi arizasi yuborildi":"Заявка на подтверждение отправлена","Obunalar yo‘q. Username orqali qidiring.":"Нет подписок. Ищите по имени пользователя.","Obunachilar yo‘q":"Нет подписчиков","Yana akkauntlarni ko‘rish":"Показать ещё аккаунты","Akkaunt topilmadi.":"Аккаунт не найден.","guruhga qo‘shildi":"вступил(а) в группу","Birinchi xabarni yuboring":"Отправьте первое сообщение","Maxfiy guruh · Xabarlarni ko‘rish uchun taklifni qabul qiling.":"Частная группа · Примите приглашение, чтобы читать сообщения.","Qabul qilish":"Принять","Ko‘k belgi tasdiqlangan":"Группа подтверждена","Ko‘k belgi arizasi tekshiruvda":"Заявка на подтверждение рассматривается","Guruh uchun ko‘k belgi arizasi":"Заявка на подтверждение группы","sizni taklif qildi":"пригласил(а) вас","guruhga qo‘shilmoqchi":"хочет вступить в группу","Hozircha taklif yoki so‘rov yo‘q.":"Пока нет приглашений или запросов.","Guruh nima sababdan tasdiqlanishi kerak?":"Почему группу следует подтвердить?","Ariza yuborish":"Отправить заявку","Guruhdan chiqish":"Покинуть группу","Xabar topilmadi.":"Сообщение не найдено.","Qidirilmoqda...":"Поиск...","Yuborilmoqda":"Отправляется","Yuborilmadi":"Не отправлено","O‘qildi":"Прочитано","Kamida bir ishtirokchi o‘qidi":"Прочитал хотя бы один участник","Fayl":"Файл","Rasm":"Изображение","Fayl:":"Файл:","Fayl biriktirish":"Прикрепить файл","Rasm, video yoki fayl yuborish":"Отправить фото, видео или файл","Rasm 500 KB dan katta. Sifatini biroz pasaytirib 500 KB gacha kichraytirishga rozimisiz?":"Изображение больше 500 КБ. Сжать его до 500 КБ с небольшим снижением качества?","Rasm yuborish bekor qilindi":"Отправка изображения отменена","Bu rasmni 500 KB gacha kichraytirib bo‘lmadi. Boshqa rasm tanlang.":"Не удалось сжать изображение до 500 КБ. Выберите другое.","Bu fayl turi qo‘llab-quvvatlanmaydi":"Этот тип файла не поддерживается","Rasm 500 KB dan oshmasin":"Изображение не должно превышать 500 КБ","Fayl 10 MB dan oshmasin":"Файл не должен превышать 10 МБ","Bo‘sh faylni yuborib bo‘lmaydi":"Нельзя отправить пустой файл","Bir vaqtda ko‘pi bilan 5 ta rasm tanlang":"Выберите не более 5 изображений за раз","Ko‘pi bilan 5 ta rasm tanlang":"Выберите не более 5 изображений","Faylni ochib bo‘lmadi":"Не удалось открыть файл","Bir nechta faylda faqat rasm bo‘lishi mumkin":"При выборе нескольких файлов допустимы только изображения","Xabar amallari":"Действия с сообщением","Xabar 1–2000 belgi bo‘lishi kerak":"Сообщение должно содержать 1–2000 символов","Bu xabarni o‘chirishga ruxsat yo‘q":"Нет разрешения на удаление сообщения","Xabar topilmadi":"Сообщение не найдено","Bu xabar avval saqlangan":"Сообщение уже сохранено","Xabar saqlandi":"Сообщение сохранено","Boshqa akkaunt topilmadi":"Другой аккаунт не найден","Mod mavjud emas":"Мод недоступен","Yig‘ish":"Свернуть","Chatni ochish · Sozlamalar uchun bosib turing":"Открыть чат · Удерживайте для настроек","Profil rasmini moslash":"Настроить фото профиля","Rasmni suring yoki ikki barmoq bilan kattalashtiring. Doira ichida qanday ko‘rinsa, profilda ham shunday bo‘ladi.":"Перемещайте или увеличивайте фото двумя пальцами. В профиле оно будет выглядеть как внутри круга.","Tayyor":"Готово","Parol":"Пароль","Parolni takrorlang":"Повторите пароль","O‘zingiz haqingizda...":"О себе...","Akkauntlarni almashtirish":"Переключение аккаунтов","Hali saqlangan akkaunt yo‘q":"Нет сохранённых аккаунтов","Akkauntlar shu brauzer oynasi ochiq turganda saqlanadi. Oyna yopilganda boshqa akkauntlarga qayta kirish kerak.":"При первом входе нужен пароль. При переключении пароль не потребуется. Не сохраняйте аккаунты на общих компьютерах.","Mod nomi va tavsifi qaysi tilda?":"На каком языке название и описание мода?","Kamida bitta tilni to‘ldiring. Boshqa tillar ixtiyoriy.":"Заполните хотя бы один язык. Остальные необязательны.","Yuborishga tayyorlanmoqda...":"Подготовка к отправке...","Iltimos, sahifani yopmang.":"Пожалуйста, не закрывайте страницу.","Rasmni siqishga ruxsat berasizmi?":"Разрешить сжатие изображения?","Siqish va tanlash":"Сжать и выбрать","Hali qoralama yo‘q.":"Пока нет черновиков.","Mod yuklanmoqda...":"Загрузка мода...","Qayta urinish":"Повторить","Izohlarni yuklab bo‘lmadi.":"Не удалось загрузить комментарии.","Rejim":"Режим","Xabarlar yuklanmoqda...":"Загрузка сообщений...","U sizga obuna bo‘lmaguncha boshqa xabar yubora olmaysiz.":"Вы не сможете отправить ещё сообщение, пока пользователь не подпишется на вас.","Faqat bitta xabar yuborishingiz mumkin.":"Вы можете отправить только одно сообщение.","Username orqali odam qidirish":"Поиск людей по имени пользователя","Kimga yozmoqchisiz?":"Кому хотите написать?","Kamida 2 ta harf yozing.":"Введите минимум 2 буквы.","Foydalanuvchi topilmadi.":"Пользователь не найден.","Telefon bildirishnomalari":"Уведомления на телефоне","Yangi xabar va obunachilar haqida telefoningizda bildirishnoma olasizmi?":"Получать уведомления о новых сообщениях и подписчиках на телефоне?","Ruxsat berish":"Разрешить","Hozircha yo‘q":"Не сейчас","Sabab":"Причина","Ariza sababi":"Причина заявки","Amal qilish muddati (kun)":"Срок действия (дни)","Bo‘sh qoldirilsa, muddatsiz beriladi.":"Оставьте пустым для бессрочного действия.","Ushbu akkauntdan chiqmoqchimisiz?":"Выйти из этого аккаунта?","Bugun":"Сегодня","Kecha":"Вчера"},"en":{"Guruhga qo‘shish ruxsati":"Group invitation approval","Yoqilsa, guruhga qo‘shishdan oldin sizga so‘rov yuboriladi.":"When enabled, you receive a request before being added to a group.","Chat xabarlari, layklar, izohlar, obunachilar va arizalar haqida telefoningizda xabar oling.":"Receive phone notifications for messages, likes, comments, followers and requests.","Ko‘rinish":"Appearance","Akkaunt":"Account","Bildirishnomalar va ilova":"Notifications and app","Ariza tekshiruvda":"Application under review","Tasdiqlangan":"Verified","Muddatsiz":"No expiration","Amal qilish muddati:":"Valid until:","Akkaunt ma’lumotlari":"Account information","Akkaunt ochilgan sana":"Account creation date","Akkaunt ID":"Account ID","Hozircha modlar yo‘q":"No mods yet","Obunani olish":"Unfollow","Obunani qaytarish":"Follow back","Shikoyat qilish":"Report","Rasmni o‘chirish":"Remove photo","Ism":"Name","Ismingiz":"Your name","Bio":"Bio","Username":"Username","Username bo‘sh":"Username available","Username band":"Username taken","Username noto‘g‘ri":"Invalid username","Yana":"More","Kamroq":"Less","Yopish":"Close","Tanlash":"Select","Tasdiqlash":"Confirm","Ma’lumot kiriting":"Enter information","Ma’lumot yo‘q":"No information","Chat sozlamalari":"Chat settings","Chat foni":"Chat background","Chat fonini tanlash":"Choose chat background","Minecraft chat fonlari":"Minecraft chat backgrounds","Standart ko‘k":"Standard blue","Standart ko‘k fon, 10 ta Minecraft manzarasi va 5 ta maxsus animatsiyali fon.":"Standard blue, 10 Minecraft landscapes and 5 special animated backgrounds.","Maxsus fonlarda kamera effekti va ixtiyoriy fon ovozi mavjud.":"Special backgrounds feature camera motion and optional ambient sound.","Oddiy":"Standard","Premium":"Premium","Tayga":"Taiga","Qoyalar":"Cliffs","Jungli":"Jungle","O‘rmon":"Forest","Oltin vodiy":"Golden valley","Tog‘ ko‘li":"Mountain lake","Qorli tog‘":"Snowy mountain","Qorli tog‘lar":"Snowy mountains","Yomg‘irli o‘rmon":"Rainy forest","Nether uchqunlari":"Nether embers","End olami":"The End","Sirli jungli":"Mystic jungle","Fon ovozi":"Ambient sound","Fon ovozini yoqish yoki o‘chirish":"Toggle ambient sound","Ovoz qo‘llab-quvvatlanmaydi":"Audio not supported","Chat foni o‘zgartirildi":"Chat background changed","Chat fonini faqat guruh egasi o‘zgartirishi mumkin":"Only the group owner can change the background","Bu chat fonini o‘zgartirishga ruxsat yo‘q":"You cannot change this chat background","Bu fon faqat ko‘k belgili chatlar uchun":"This background is for verified chats only","Guruh yaratish":"Create group","Guruhni tahrirlash":"Edit group","Guruh ma’lumotlari":"Group information","Guruh nomi":"Group name","Guruh turi":"Group type","Guruh username":"Group username","Guruhga odam qo‘shish":"Add members","Ommaviy":"Public","Maxfiy":"Private","Maxfiy guruh":"Private group","Ommaviy guruhlar":"Public groups","Ommaviy guruh topilmadi.":"No public group found.","A’zo":"Member","A’zolar":"Members","Egasi":"Owner","Fon":"Background","Tahrir":"Edit","Guruhni o‘chirish":"Delete group","Qo‘shilgan":"Joined","So‘rov yuborilgan":"Request sent","Onlayn":"Online","Oxirgi marta:":"Last seen:","A’zolar va ma’lumotlar yuklanmoqda...":"Loading members and information...","Ma’lumotlarni yuklab bo‘lmadi":"Unable to load information","Guruhga qo‘shilish so‘rovi keldi":"Group join request received","Guruh egasiga qo‘shilish so‘rovi yuborildi":"Join request sent to the group owner","So‘rovingiz hali ko‘rib chiqilmoqda":"Your request is still pending","Faqat guruh egasi tahrirlay oladi":"Only the owner can edit the group","Ism yoki @username":"Name or @username","Guruh nomini yozing":"Enter a group name","Username kerak":"Username required","Tekshirib bo‘lmadi":"Unable to verify","Bu guruhga a’zo emassiz":"You are not a member of this group","Xabar yozing...":"Write a message...","A’zoni guruhdan chiqarish":"Remove member from group","Taklif va so‘rovlar":"Invitations and requests","A’zo guruhga qo‘shildi":"Member joined the group","So‘rov rad etildi":"Request declined","Faqat guruh egasi a’zoni chiqaradi":"Only the owner can remove members","Bu a’zoni guruhdan chiqarasizmi?":"Remove this member from the group?","A’zoni chiqarib bo‘lmadi":"Unable to remove member","A’zo guruhdan chiqarildi":"Member removed from group","Faqat ommaviy guruh egasi ariza bera oladi":"Only a public group owner can apply","Guruh uchun ko‘k belgi":"Group verification","Guruhni barcha xabarlari bilan o‘chirasizmi?":"Delete the group and all its messages?","Bo‘sh xabar":"Empty message","Xabarni o‘chirasizmi?":"Delete message?","Ko‘k belgi arizasi yuborildi":"Verification application sent","Obunalar yo‘q. Username orqali qidiring.":"No follows. Search by username.","Obunachilar yo‘q":"No followers","Yana akkauntlarni ko‘rish":"Show more accounts","Akkaunt topilmadi.":"Account not found.","guruhga qo‘shildi":"joined the group","Birinchi xabarni yuboring":"Send the first message","Maxfiy guruh · Xabarlarni ko‘rish uchun taklifni qabul qiling.":"Private group · Accept the invitation to read messages.","Qabul qilish":"Accept","Ko‘k belgi tasdiqlangan":"Group verified","Ko‘k belgi arizasi tekshiruvda":"Verification application under review","Guruh uchun ko‘k belgi arizasi":"Group verification application","sizni taklif qildi":"invited you","guruhga qo‘shilmoqchi":"wants to join the group","Hozircha taklif yoki so‘rov yo‘q.":"No invitations or requests yet.","Guruh nima sababdan tasdiqlanishi kerak?":"Why should the group be verified?","Ariza yuborish":"Submit application","Guruhdan chiqish":"Leave group","Xabar topilmadi.":"Message not found.","Qidirilmoqda...":"Searching...","Yuborilmoqda":"Sending","Yuborilmadi":"Not sent","O‘qildi":"Read","Kamida bir ishtirokchi o‘qidi":"Read by at least one participant","Fayl":"File","Rasm":"Image","Fayl:":"File:","Fayl biriktirish":"Attach file","Rasm, video yoki fayl yuborish":"Send image, video or file","Rasm 500 KB dan katta. Sifatini biroz pasaytirib 500 KB gacha kichraytirishga rozimisiz?":"The image exceeds 500 KB. Compress it to 500 KB with a slight quality reduction?","Rasm yuborish bekor qilindi":"Image sending cancelled","Bu rasmni 500 KB gacha kichraytirib bo‘lmadi. Boshqa rasm tanlang.":"Could not compress this image to 500 KB. Choose another image.","Bu fayl turi qo‘llab-quvvatlanmaydi":"Unsupported file type","Rasm 500 KB dan oshmasin":"Image must not exceed 500 KB","Fayl 10 MB dan oshmasin":"File must not exceed 10 MB","Bo‘sh faylni yuborib bo‘lmaydi":"Cannot send an empty file","Bir vaqtda ko‘pi bilan 5 ta rasm tanlang":"Select up to 5 images at once","Ko‘pi bilan 5 ta rasm tanlang":"Select up to 5 images","Faylni ochib bo‘lmadi":"Unable to open file","Bir nechta faylda faqat rasm bo‘lishi mumkin":"Only images can be selected together","Xabar amallari":"Message actions","Xabar 1–2000 belgi bo‘lishi kerak":"Message must contain 1–2000 characters","Bu xabarni o‘chirishga ruxsat yo‘q":"You cannot delete this message","Xabar topilmadi":"Message not found","Bu xabar avval saqlangan":"Message already saved","Xabar saqlandi":"Message saved","Boshqa akkaunt topilmadi":"No other account found","Mod mavjud emas":"Mod unavailable","Yig‘ish":"Collapse","Chatni ochish · Sozlamalar uchun bosib turing":"Open chat · Hold for settings","Profil rasmini moslash":"Adjust profile picture","Rasmni suring yoki ikki barmoq bilan kattalashtiring. Doira ichida qanday ko‘rinsa, profilda ham shunday bo‘ladi.":"Drag or pinch to zoom. Your profile picture will appear as shown inside the circle.","Tayyor":"Done","Parol":"Password","Parolni takrorlang":"Repeat password","O‘zingiz haqingizda...":"About yourself...","Akkauntlarni almashtirish":"Switch accounts","Hali saqlangan akkaunt yo‘q":"No saved accounts yet","Akkauntlar shu brauzer oynasi ochiq turganda saqlanadi. Oyna yopilganda boshqa akkauntlarga qayta kirish kerak.":"A password is required on first sign-in. Switching accounts does not require a password. Do not save accounts on shared computers.","Mod nomi va tavsifi qaysi tilda?":"Which language is the mod title and description in?","Kamida bitta tilni to‘ldiring. Boshqa tillar ixtiyoriy.":"Complete at least one language. Other languages are optional.","Yuborishga tayyorlanmoqda...":"Preparing to upload...","Iltimos, sahifani yopmang.":"Please do not close this page.","Rasmni siqishga ruxsat berasizmi?":"Allow image compression?","Siqish va tanlash":"Compress and select","Hali qoralama yo‘q.":"No drafts yet.","Mod yuklanmoqda...":"Uploading mod...","Qayta urinish":"Retry","Izohlarni yuklab bo‘lmadi.":"Unable to load comments.","Rejim":"Mode","Xabarlar yuklanmoqda...":"Loading messages...","U sizga obuna bo‘lmaguncha boshqa xabar yubora olmaysiz.":"You cannot send another message until this user follows you.","Faqat bitta xabar yuborishingiz mumkin.":"You can send only one message.","Username orqali odam qidirish":"Find people by username","Kimga yozmoqchisiz?":"Who would you like to message?","Kamida 2 ta harf yozing.":"Enter at least 2 letters.","Foydalanuvchi topilmadi.":"User not found.","Telefon bildirishnomalari":"Phone notifications","Yangi xabar va obunachilar haqida telefoningizda bildirishnoma olasizmi?":"Receive phone notifications for new messages and followers?","Ruxsat berish":"Allow","Hozircha yo‘q":"Not now","Sabab":"Reason","Ariza sababi":"Application reason","Amal qilish muddati (kun)":"Validity period (days)","Bo‘sh qoldirilsa, muddatsiz beriladi.":"Leave blank for no expiration.","Ushbu akkauntdan chiqmoqchimisiz?":"Sign out of this account?","Bugun":"Today","Kecha":"Yesterday"}};
const mwNormalizeUi=s=>String(s).replace(/[ʻʼ’‘`]/g,"‘").replace(/…/g,"...").replace(/\s+/g," ").trim();
const mwUiMap={};
for(const lang of ['ru','en']){
 const merged={...AUTUMN_UI_TEXT[lang],...MORE_UI_TRANSLATIONS[lang],...EXTRA_WORDS[lang],...MW_UI_FULL[lang]};
 for(const [key,value] of Object.entries(words.uz||{}))if(words[lang]?.[key])merged[value]=words[lang][key];
 mwUiMap[lang]=new Map(Object.entries(merged).map(([k,v])=>[mwNormalizeUi(k),v]));
}
for(const [uz,ru,en] of [
 ['Akkauntlar shu brauzer oynasi ochiq turganda saqlanadi. Oyna yopilganda boshqa akkauntlarga qayta kirish kerak.','Аккаунты сохраняются в текущей вкладке. После закрытия вкладки потребуется войти повторно.','Accounts are saved in this browser tab. After closing it, sign in again.'],
 ['Eski xabarlarni yuklash','Загрузить старые сообщения','Load older messages'],
 ['Qayta yuborish','Отправить повторно','Retry sending'],
 ['Internet aloqasi yo‘q','Нет подключения к интернету','No internet connection'],
 ['Internet qayta ulandi','Подключение восстановлено','Connection restored']
]){mwUiMap.ru.set(mwNormalizeUi(uz),ru);mwUiMap.en.set(mwNormalizeUi(uz),en);}
for(const [uz,ru,en] of [["Profil","Профиль","Profile"],["Suhbat","Чат","Conversation"],["Guruh","Группа","Group"],["Ishtirokchi","Участник","Member"],["Yuklanmoqda...","Загрузка...","Loading..."],["Yana natijalar","Ещё результаты","More results"],["Xabar atrofidagi suhbat","Контекст сообщения","Message context"],["Xabar yuborishga ruxsat yo‘q","Нет разрешения на отправку сообщения","You cannot send messages"],["Akkaunt o‘zgardi","Аккаунт изменился","Account changed"],["Akkauntga kiring","Войдите в аккаунт","Sign in"],["Suhbat topilmadi","Чат не найден","Chat not found"],["Guruh sozlamalari","Настройки группы","Group settings"],["Fayl tanlanmagan","Файл не выбран","No file selected"],["Fayl hajmi katta","Файл слишком большой","File too large"],["Rasm turi noto‘g‘ri","Недопустимый формат изображения","Invalid image format"],["Yuborish","Отправить","Send"],["Chiqish","Выйти","Exit"],["Bekor qilish","Отмена","Cancel"],["Xatolik","Ошибка","Error"],["Akkauntdan chiqish","Выход из аккаунта","Sign out"],["Bu akkaunt saqlanmagan","Аккаунт не сохранён","This account is not saved"],["Sizga guruh taklifi keldi","Вас пригласили в группу","You received a group invitation"],["Bir martalik so‘rovda faqat bitta xabar yuborish mumkin","В запросе можно отправить только одно сообщение","Only one message can be sent in a request"],["Qabul qiluvchi sizga obuna bo‘lmaguncha boshqa xabar yubora olmaysiz","Нельзя отправить ещё сообщение, пока получатель не подпишется на вас","You cannot send another message until the recipient follows you"],["Xabar ishtirokchilarini o‘zgartirib bo‘lmaydi","Нельзя изменить участников сообщения","Message participants cannot be changed"],["Taklif yuborishga ruxsat yo‘q","Нет разрешения на отправку приглашения","You cannot send this invitation"],["Faqat obunachilaringizni qo‘sha olasiz","Можно добавлять только подписчиков","You can only add your followers"],["GIF 500 KB dan katta. Kichraytirishda animatsiya saqlanmaydi. Davom etishga rozimisiz?","GIF больше 500 КБ. При сжатии анимация не сохранится. Продолжить?","The GIF exceeds 500 KB. Compression will remove its animation. Continue?"],["Bir nechta fayl yuborishda faqat rasm tanlang","При отправке нескольких файлов выбирайте только изображения","Select only images when sending multiple files"],["Sana","Дата","Date"],["Yuborildi","Отправлено","Sent"],["Yuborilmagan fayllar limiti to‘ldi","Слишком много неотправленных файлов","Too many unsent files"],["Qayta yuklash","Перезагрузить","Reload"],["Yuborilmagan xabarni olib tashlash","Убрать неотправленное сообщение","Discard unsent message"]]){mwUiMap.ru.set(mwNormalizeUi(uz),ru);mwUiMap.en.set(mwNormalizeUi(uz),en);}
function ux(text){
 if(S.lang==='uz'||typeof text!=='string')return text;
 const normalized=mwNormalizeUi(text),map=mwUiMap[S.lang];if(!map)return text;
 if(map.has(normalized))return map.get(normalized);
 const patterns=S.lang==='ru'?[
 [/^(\d+) a‘zo$/,'Участников: $1'],[/^(\d+) a‘zo guruhga qo‘shildi$/,'В группу вступило: $1'],[/^(\d+) ta taklif yuborilmadi$/,'Не отправлено приглашений: $1'],[/^Qo‘shilish so‘rovlari \((\d+)\)$/,'Запросы на вступление ($1)'],[/^Amal qilish muddati: (.+)$/,'Срок действия: $1'],[/^Oxirgi marta: (.+)$/,'Был(а): $1']
 ]:[
 [/^(\d+) a‘zo$/,'Members: $1'],[/^(\d+) a‘zo guruhga qo‘shildi$/,'Members joined: $1'],[/^(\d+) ta taklif yuborilmadi$/,'Invitations not sent: $1'],[/^Qo‘shilish so‘rovlari \((\d+)\)$/,'Join requests ($1)'],[/^Amal qilish muddati: (.+)$/,'Valid until: $1'],[/^Oxirgi marta: (.+)$/,'Last seen: $1']
 ];
 for(const [re,replacement] of patterns)if(re.test(normalized))return normalized.replace(re,replacement);
 const end=normalized.match(/[.!?]+$/)?.[0];if(end&&map.has(normalized.slice(0,-end.length)))return map.get(normalized.slice(0,-end.length)).replace(/[.!?]+$/,'')+end;
 return text;
}
const mwUserText='.bubble-body,.mod-description,.profile-bio,.linkbtn[data-act="user"],.saved-modal-row,.mod-content,.mod-title,.mw-profile-real-name,.mw-profile-handle,.mw-info-copy h3,.mw-info-copy p,.mw-group-pick-copy b,.mw11-group-sender,.peer-text b,.peer-text small,.mw-thread-result span,.mw-profile-info-person strong,.mw-profile-info-person small';
const uiObserver=new MutationObserver(records=>{
 if(S.lang==='uz')return;
 for(const record of records){
 if(record.type==='characterData')translateTextNode(record.target);
 else for(const node of record.addedNodes){if(node.nodeType===1)translateUi(node);else if(node.nodeType===3)translateTextNode(node);}
 }
});
function translateTextNode(n){
 const parent=n.parentElement;if(!parent||parent.closest(mwUserText+',script,style,textarea,[contenteditable]'))return;
 const v=n.nodeValue,trim=v.trim(),translated=ux(trim);if(trim&&trim!==translated)n.nodeValue=v.replace(trim,translated);
}
function translateUi(root){
 if(S.lang==='uz'||!root)return;
 if(root.nodeType===3){translateTextNode(root);return;}
 if(root.nodeType!==1&&root.nodeType!==9)return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walk.nextNode())translateTextNode(node);
 const attrs=['placeholder','title','aria-label','alt'];
 const update=el=>{for(const attr of attrs)if(el.hasAttribute(attr)){const value=el.getAttribute(attr),translated=ux(value);if(value!==translated)el.setAttribute(attr,translated);}};
 if(root.nodeType===1)update(root);for(const el of root.querySelectorAll?.('[placeholder],[title],[aria-label],[alt]')||[])update(el);
}

function e(v){
  return String(v??'').replace(/[&<>"']/g,x=>({
    '&':'&amp;','<':'&lt;','>':'&gt;',
    '"':'&quot;',"'":'&#39;'
  }[x]));
}
function count(x){return (x||0).toLocaleString()}
function when(x){
  return new Date(x).toLocaleString(
    S.lang==='uz'?'uz-UZ':S.lang==='ru'?'ru-RU':'en-US'
  )
}
function banned(p){
  return !!(p&&(p.banned_permanently||
    p.banned_until&&new Date(p.banned_until)>new Date()))
}
function nick(p){return banned(p)?t('banned'):p?.username||'...'}
function tick(p){
  return p?.verified&&(!p.verified_until||
    new Date(p.verified_until)>new Date())
    ?'<span class="tick" title="Tasdiqlangan akkaunt" aria-label="Tasdiqlangan akkaunt">'+
      '<svg class="verified-mark" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">'+
      '<circle cx="10" cy="10" r="9" fill="#2699ee"/>'+
      '<path d="m5.4 10 3.1 3.2 6.2-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
      '</svg></span>':''
}
function label(p){return e(p?.display_name||nick(p))+tick(p)}
function avatar(p,large=false){
  return `<span class="av ${large?'large':''}">${
    p?.avatar_url&&!banned(p)
      ?`<img src="${e(p.avatar_url)}" alt="">`
      :e(nick(p)[0]?.toUpperCase()||'?')
  }</span>`
}
function officialModUrl(path,kind){
  const prefix='2ea37f4b-aa38-4328-a07f-ea1b31879996/';
  if(typeof path!=='string'||!path.startsWith(prefix))return null;
  const rel=path.slice(prefix.length);
  const legacy=kind==='cover'?'site-mods/mw-explorer-recipes-cover.svg':'site-mods/mw-explorer-recipes.mcaddon';
  const batch=kind==='cover'
    ?/^(?:site-mods\/mixed-v1\/[a-z0-9-]+\.svg|site-mods\/covers-v2\/[a-z0-9-]+\.webp)$/
    :/^site-mods\/mixed-v1\/[a-z0-9-]+\.(?:mcpack|mcaddon|zip)$/;
  if(rel!==legacy&&!batch.test(rel))return null;
  return new URL('./'+rel,window.location.href).href;
}
function cover(path){
  const original=officialModUrl(path,'cover');
  return original||(path?DB.storage.from('covers').getPublicUrl(path).data.publicUrl:'');
}
function btn(a,text,id='',extra=''){
  return `<button class="btn small ${extra}" data-act="${a}"
  data-id="${e(id)}">${ico(btnIcon(a),17)}<span>${cleanButtonText(text)}</span></button>`
}
function blank(){return `<div class="empty">${ico('package',34)}<span>${t('empty')}</span></div>`}
function toast(s){
  $('#toast').textContent=ux(String(s));
  $('#toast').style.display='block';
  clearTimeout(window._tt);
  window._tt=setTimeout(()=>$('#toast').style.display='none',4200)
}
function check(r){if(r.error)throw r.error;return r.data}
function requireUser(){
  if(!S.u){authBox();return false}
  if(banned(S.me)){toast('Akkaunt cheklangan');return false}
  return true
}
function dialog(title,html){
  mwRememberDialog(title);
  mwExitAt=0;
  $('#overlay').innerHTML=`<div class="dialog">
    <div class="dialoghead">
      <div class="mw-dialog-title"><strong>${e(title)}</strong><button type="button" class="mw-dialog-title-more" aria-expanded="false" hidden>Yana</button></div>
      <button class="iconbtn" data-act="close" aria-label="Yopish">${ico('x',20)}</button>
    </div>
    <div class="dialogbody">${html}</div>
  </div>`;
  $('#overlay').classList.add('open');
  mwSyncRoute();
  translateUi($('#overlay'));
  requestAnimationFrame(()=>{mountMarquees();mwMeasureDialogTitle();});
}
function mwRefreshModFields(){
 document.querySelectorAll('#modForm textarea[name^="title_"],#modForm textarea[name^="description_"]').forEach(el=>{
  const max=Number(el.maxLength),counter=el.parentElement.querySelector('[data-count-for="'+el.id+'"]');
  if(counter){const label=el.value.length+' / '+max;if(counter.textContent!==label)counter.textContent=label;counter.classList.toggle('over',el.value.length>max);}
  el.setCustomValidity(el.value.length>max?'Belgilar soni '+max+' dan oshmasligi kerak':'');
  if(el.classList.contains('mw-auto-title')&&el.getClientRects().length){el.style.height='auto';el.style.height=(el.scrollHeight+el.offsetHeight-el.clientHeight)+'px';}
 });
 const box=$('#overlay .mw-mod-desc-box');
 if(box&&!box.classList.contains('expanded')){const p=box.querySelector('p');box.querySelector('button').hidden=p.scrollHeight<=p.clientHeight+1;}
}
document.addEventListener('input',ev=>{if(ev.target.matches('#modForm textarea'))mwRefreshModFields()});
window.addEventListener('resize',mwRefreshModFields);
let mwModFieldsFrame=0;
new MutationObserver(()=>{if(mwModFieldsFrame)return;mwModFieldsFrame=requestAnimationFrame(()=>{mwModFieldsFrame=0;mwRefreshModFields();});}).observe($('#overlay'),{childList:true,subtree:true});
window.addEventListener('click',ev=>{
 const b=ev.target.closest('.mw-desc-more');if(!b)return;
 const expanded=b.parentElement.classList.toggle('expanded');b.textContent=expanded?'Kamroq':'Yana';b.setAttribute('aria-expanded',String(expanded));
});
function mwMeasureDialogTitle(){
 const box=$('#overlay .mw-dialog-title');if(!box)return;
 const title=box.querySelector('strong'),more=box.querySelector('button');
 if(!title||!more||box.classList.contains('expanded'))return;
 more.hidden=title.scrollHeight<=title.clientHeight+1;
}
window.addEventListener('resize',mwMeasureDialogTitle);
window.addEventListener('click',event=>{
 const more=event.target.closest('.mw-dialog-title-more');if(!more)return;
 const box=more.closest('.mw-dialog-title');const expanded=box.classList.toggle('expanded');
 more.textContent=expanded?'Kamroq':'Yana';more.setAttribute('aria-expanded',String(expanded));
 if(!expanded)mwMeasureDialogTitle();
});
function close(){
  mwDialogStack.length=0;mwDialogTitle='';
  modalGeneration++;
  activeModId=null;
  $('#overlay').classList.remove('open');
  $('#overlay').innerHTML='';
  mwSyncRoute();
}
function filePicker(name,accept,required=false){
  const picture=name==='image',attachment=name==='file';
  const text=picture?'Mod uchun muqova rasmini tanlash':attachment?'Mod faylini tanlash':'Avatar rasmini tanlash';
  const detail=picture?'JPEG, PNG, WebP yoki GIF · 2 MB dan katta bo‘lsa siqiladi':attachment?'MCWORLD, MCADDON, MCPACK, ZIP, JAR · 2 MB gacha':'Rasm tanlash';
  return `<label class="mw-upload-tile file-picker" for="pick-${name}">
    <span class="mw-upload-icon">${ico(attachment?'package':picture?'image':'user',25)}</span>
    <span class="mw-upload-details">
      <strong id="pick-label-${name}">${text}</strong>
      <small>${detail}</small>
    </span>
    <span class="mw-upload-choose">Tanlash</span>
    <input id="pick-${name}" type="file" name="${name}"
      accept="${attachment?'*/*':e(accept)}" ${required?'required':''} aria-label="${text}">
    <img class="mw-upload-preview" alt="Tanlangan rasm" hidden>
  </label>`
}
function formField(title,name,type='text',val='',req=true){
  return `<div class="formgroup">
    <label>${e(title)}</label>
    <input class="field" name="${name}" type="${type}"
      value="${e(val)}" ${req?'required':''}>
  </div>`
}
function optionList(arr,sel){
  return arr.map(x=>`<option value="${e(x)}"
    ${sel===x?'selected':''}>${e(x==='other'?'Other':x)}</option>`
  ).join('')
}
function mwMarquee(value){
 return '<span class="mw-marquee"><span class="mw-marquee-track">'+e(value)+'</span></span>';
}
function modAuthorLink(p){
 return '<button class="linkbtn mw-marquee-user" data-act="user" data-id="'+e(p?.id)+'" title="'+e(p?.display_name||nick(p))+'">'+mwMarquee(p?.display_name||nick(p))+tick(p)+'</button>';
}
const mwMarqueeObserver=new ResizeObserver(entries=>{
 for(const entry of entries){
  const el=entry.target,track=el.firstElementChild;if(!track)continue;
  const distance=Math.ceil(Math.max(track.scrollWidth,track.getBoundingClientRect().width)-el.clientWidth);
  el.classList.toggle('mw-overflowing',distance>2);
  el.style.setProperty('--mw-distance',Math.max(0,distance)+'px');
  el.style.setProperty('--mw-duration',Math.max(7,distance/15+4)+'s');
 }
});
function mountMarquees(root=document){
 const selector='.mw-marquee:not([data-mw-marquee])';
 [...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])].forEach(el=>{
  el.dataset.mwMarquee='1';mwMarqueeObserver.observe(el);
 });
}
const mwMarqueeMutations=new MutationObserver(records=>{
 for(const record of records)for(const node of record.removedNodes){
  if(node.nodeType!==1)continue;
  if(node.matches('.mw-marquee')&&!node.isConnected)mwMarqueeObserver.unobserve(node);
  node.querySelectorAll('.mw-marquee').forEach(el=>{if(!el.isConnected)mwMarqueeObserver.unobserve(el)});
 }
 for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)mountMarquees(node);
});
mwMarqueeMutations.observe(document.body,{childList:true,subtree:true});
function miniUser(p){
  return `<button class="linkbtn" data-act="user"
    data-id="${e(p?.id)}">${e(p?.display_name||nick(p))}${tick(p)}</button>`
}
function localModTitle(m){
  return m['title_'+S.lang]||m.title||'';
}
function localModDesc(m){
  const description=m['description_'+S.lang]||m.description||'';
  // Older uploads stored escaped line breaks as literal backslash-n.
  return String(description).replace(/\\r\\n|\\n|\\r/g,'\n');
}
function card(m,p,own=false,priority=false){
  cacheMod(m);
  return `<article class="card clickable-mod" data-act="mod" data-id="${e(m.id)}">
    <div class="art" data-act="mod" data-id="${m.id}">
      ${cover(m.cover_path)?`<img loading="${priority?'eager':'lazy'}" fetchpriority="${priority?'high':'auto'}" crossorigin="anonymous" decoding="async"
        src="${e(cover(m.cover_path))}" alt="">`:ico('package',58)}
      <span class="chip">${e(categoryName(m.category))}</span>
      ${m.status==='approved'?`<button class="quick-save ${S.savedIds?.has(m.id)?'saved':''}"
        data-act="quickSave" data-id="${e(m.id)}" title="Saqlash"
        aria-label="Modni saqlash" aria-pressed="${Boolean(S.savedIds?.has(m.id))}">${ico('bookmark',21)}</button>`:''}
    </div>
    <div class="cardbody">
      <h3><button class="linkbtn" data-act="mod"
        data-id="${m.id}">${e(localModTitle(m))}</button></h3>
      
      <div class="card-metrics">
        <span>${ico('heart',14)}<span data-like-count="${e(m.id)}">${count(m.likes_count)}</span></span>
        <span>${ico('eye',14)}<span data-view-count="${e(m.id)}">${count(m.views_count)}</span></span>
        <span>${ico('download',14)}<span>${count(m.downloads_count)}</span></span>
      </div>
      <small class="card-game-version">${e(m.game_version)}</small>
      <div class="divider"></div>
      <div class="row mw-card-author">${avatar(p)}${modAuthorLink(p)}</div>
      ${own?`<div class="buttons mw-mod-owner-actions">
        <span class="status">${t(m.status)}</span>
        ${btn('editMod',t('edit'),m.id,'ghost')}
      </div>`:''}
    </div>
  </article>`
}
let navigationSeq=0;
const fastScreens=new Map();
const SCREEN_TTL=25000;
let mwInitialNavigation=true;
function screenKey(page,id){
  return [page,id||'',S.u?.id||'public',S.lang,page==='community'?S.tab:''].join('|');
}
function saveScreen(page,id){
  if(S.page!==page||(page==='profile'&&S.profileId!==id))return;
  const snapshot={html:$('#app').innerHTML,at:Date.now()};
  fastScreens.set(screenKey(page,id),snapshot);
  // Cache only profile views, not chats or private messages.
  if(page==='profile'&&S.u?.id){
    try{localStorage.setItem('mw_profile_v6:'+S.u.id+':'+id+':'+S.lang,JSON.stringify(snapshot))}catch(error){}
  }
  if(fastScreens.size>12)fastScreens.delete(fastScreens.keys().next().value);
}
function clearScreenCache(){
  fastScreens.clear();
}
function fastLoadingShell(page,id){
  if(page==='profile'){
    const known=(S.u?.id===id?S.me:null)||knownProfiles.get(id)?.p;
    $('#app').innerHTML=`<section class="banner fast-profile">
      <div class="row">${avatar(known,true)}
        <div><h2>${e(known?.display_name||known?.username||'Profil')}</h2>
        <p class="muted">${e(known?.bio||'')}</p></div>
      </div>
      <div class="fast-skeleton-line"></div>
      <div class="fast-skeleton-line half"></div>
    </section><div class="grid" id="profilePreview"></div>`;
  }else if(page==='community'){
    communityShell();
  }else{
    $('#app').innerHTML='<div class="empty">'+ico('package',25)+'</div>';
  }
}
async function go(page='home',id=null){
  const target=page==='profile'?(id||S.u?.id||null):id;
  if(!mwInitialNavigation&&!mwBackRestoring&&(S.page!==page||S.profileId!==target)){
    mwPageStack.push({page:S.page,id:S.profileId,chatId:S.chatId});if(mwPageStack.length>40)mwPageStack.shift();
  }
  mwExitAt=0;
  const nav=++navigationSeq;
  S.page=page;
  S.profileId=target;
  mwSyncRoute();
  // Keep navigation history in this session only.
  if(page==='chat')window.scrollTo(0,0);
  if(page!=='chat')window.MWV11?.resetMobileThread?.();
  document.querySelectorAll('[data-go]').forEach(x=>
    x.classList.toggle('on',x.dataset.go===page));
  const useCache=page==='profile';
  const key=screenKey(page,target);
  let cached=useCache?fastScreens.get(key):null;
  if(!cached&&page==='profile'&&S.u?.id){
    try{
      const saved=JSON.parse(localStorage.getItem('mw_profile_v6:'+S.u.id+':'+target+':'+S.lang)||'null');
      if(saved?.html&&Date.now()-saved.at<24*60*60*1000)cached=saved;
    }catch(error){}
  }
  if(page==='profile'&&cached&&!cached.html.includes('mw3-profile-tools'))cached=null;
  // Render fresh cached profiles once. Older snapshots should not flash before a network redraw.
  const freshProfileCache=page==='profile'&&cached&&Date.now()-cached.at<SCREEN_TTL;
  if(cached&&(page!=='profile'||freshProfileCache)){
    $('#app').innerHTML=cached.html;
    translateUi($('#app'));
    if(freshProfileCache||(fastScreens.get(key)===cached&&Date.now()-cached.at<SCREEN_TTL))return;
  }else if(page==='home'){
    // homeShell() paints immediately without waiting for Supabase.
  }else if(page==='create'){
    create();return;
  }else if(page==='chat'){
    // chats() paints the inbox immediately, then loads messages.
  }else{
    fastLoadingShell(page,target);
  }
  try{
    if(page==='home')await home();
    else if(page==='profile')await profile(target,nav);
    else if(page==='community')await community();
    else if(page==='chat'){await Promise.all([chats(),window.MWChat?.load?.(),window.MWV11?.loadPrefs?.()]);}
    else if(page==='create')create();
    else await home();
  }catch(err){
    console.error(err);
    if(nav!==navigationSeq||S.page!==page)return;
    if(!cached)$('#app').innerHTML=`<div class="empty mw22-load-error" role="alert"><p>${e(ux(err.message||'Xatolik'))}</p><button class="btn" type="button" data-mw22-reload>${e(ux('Qayta yuklash'))}</button></div>`;
    toast(err.message);
  }
}
const FEED_CACHE_KEY='mw_public_feed_v6';
let mwSearchRows=null,mwSearchKey='',mwSearchSeq=0,mwSearchLoading=false;
const FEED_TTL=5*60*1000;
let searchTimer=null, homeRequest=0;
let feedLoadedAt=0,feedLoadedOrder='',feedLoaded=false;
const knownProfiles=new Map();
function setCachedProfiles(rows){
  const now=Date.now();
  for(const p of rows||[])if(p?.id){
    const previous=knownProfiles.get(p.id)?.p||{};
    const merged={...previous,...p};
    knownProfiles.set(p.id,{p:merged,at:Object.hasOwn(p,'display_name')?now:0});
    if(S.cache)S.cache[p.id]=merged;
  }
}
async function users(ids,fresh=false){
  const distinct=[...new Set(ids.filter(Boolean))];
  const now=Date.now(), result={},missing=[];
  for(const id of distinct){
    const c=knownProfiles.get(id);
    if(!fresh&&c&&Object.hasOwn(c.p,'display_name')&&now-c.at<30000)result[id]=c.p;
    else missing.push(id);
  }
  if(missing.length){
    const r=await DB.from('profiles')
      .select('id,username,display_name,avatar_url,verified,verified_until,banned_permanently,banned_until,public_id')
      .in('id',missing.slice(0,200));
    check(r);
    setCachedProfiles(r.data);
    for(const p of r.data)result[p.id]=p;
  }
  return result;
}
function readFeedCache(){
  try{
    const cached=JSON.parse(localStorage.getItem(FEED_CACHE_KEY)||'null');
    if(cached&&Array.isArray(cached.items)&&
      Date.now()-cached.at<(navigator.onLine?FEED_TTL:7*24*60*60*1000))
      return cached;
  }catch{}
  return null;
}
function saveFeedCache(){
  try{
    localStorage.setItem(FEED_CACHE_KEY,JSON.stringify({
      at:Date.now(),items:S.feed.slice(0,60),
      profiles:Object.values(S.cache).filter(Boolean).slice(0,100)
    }));
  }catch{}
}
function homeShell(){
  const saved=S.homeView==='saved';
  $('#app').innerHTML=`
    ${window.MW3?.hero()||''}
    ${window.MW3?.shortcuts()||''}
    <section class="explore" id="exploreMods">
      ${window.MW3?.homeTools()||''}
      <div class="autumn-filter-shell">
        <div class="filters">
          <label class="search-wrap">${ico('package',19)}
            <input class="field" id="search" autocomplete="off"
              placeholder="${ux('Mod nomi yoki tavsifini qidiring...')}" value="${e(S.query)}">
          </label>
          <button type="button" class="field" id="category" data-mod-picker="homeCategory" aria-haspopup="dialog">
            <span class="mw-mod-choice-text">${S.category==='all'?ux('Barcha kategoriyalar'):e(categoryName(S.category))}</span>
            <span aria-hidden="true">▾</span>
          </button>
          <button type="button" class="field" id="gameVersion" data-mod-picker="homeVersion" aria-haspopup="dialog">
            <span class="mw-mod-choice-text">${S.gameVersion==='all'?ux('Barcha versiyalar'):e(S.gameVersion)}</span>
            <span aria-hidden="true">▾</span>
          </button>
        </div>
        <span id="resultsCount" class="results-label">${ux('Yuklanmoqda...')}</span>
      </div>
      <div class="autumn-heading autumn-mod-heading">
        <h2>${ico('package',25)} ${saved?ux('Saqlangan modlar'):ux('Modlar')}</h2>
        <div class="tabs sort-tabs">
          <button data-act="sort" data-sort="new" class="${S.sort==='new'?'on':''}">${ico('clock',17)} ${ux('Yangi')}</button>
          <button data-act="sort" data-sort="popular" class="${S.sort==='popular'?'on':''}">${ico('eye',17)} ${ux('Mashhur')}</button>
          <button data-act="sort" data-sort="best" class="${S.sort==='best'?'on':''}">${ico('heart',17)} ${ux('Eng yaxshi')}</button>
        </div>
      </div>
      <div id="modGrid" class="grid autumn-mod-list">
        ${Array.from({length:3},()=>'<div class="skeleton-card"><div class="skeleton-art"></div><div class="skeleton-lines"></div></div>').join('')}
      </div>
      <div id="moreModsWrap" class="load-more" hidden></div>
    </section>`;
  $('#category').value=S.category;
  $('#gameVersion').value=S.gameVersion||'all';
}
async function loadSavedIds(){
  if(!S.u){S.savedIds=new Set();return}
  const owner=S.u.id;
  const result=await DB.from('mod_saves').select('mod_id').eq('user_id',owner).limit(500);
  if(result.error)throw result.error;
  if(S.u?.id===owner)S.savedIds=new Set((result.data||[]).map(x=>x.mod_id));
}
async function home(){
  const request=++homeRequest;
  homeShell();
  if(S.query.trim())mwRefreshSearch();
  // Switching tabs should not trigger a full network refresh every time.
  const hasMemory=feedLoaded&&feedLoadedOrder===S.sort;
  let cached=null;
  if(hasMemory){
    filterMods();
    if(Date.now()-feedLoadedAt<30000)return;
  }else{
    cached=readFeedCache();
    if(cached){
      S.feed=cached.items;
      S.hasMore=S.feed.length>=60;
      S.feedOffset=S.feed.length;
      setCachedProfiles(cached.profiles);
      for(const p of cached.profiles)if(knownProfiles.has(p.id))knownProfiles.get(p.id).at=0;
      S.cache=Object.fromEntries(cached.profiles.map(p=>[p.id,p]));
      filterMods();
    }
  }
  const query=DB.from('mods')
    .select('id,shares_count,author_id,title,description,category,game_version,cover_path,file_path,status,likes_count,downloads_count,saves_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
    .eq('status','approved')
    .order(S.sort==='popular'?'views_count':S.sort==='best'?'likes_count':'created_at',{ascending:false}).limit(60);
  const savedPromise=S.homeView==='saved'?loadSavedIds():Promise.resolve();
  const [res,savedResult]=await Promise.allSettled([query,savedPromise]);
  if(S.page!=='home'||request!==homeRequest)return;
  if(res.status==='rejected'||res.value.error){
    if(!cached&&!hasMemory)throw (res.status==='rejected'?res.reason:res.value.error);
    toast('Ulanish sust. Oldingi modlar ko‘rsatildi.');
    return;
  }
  if(savedResult.status==='rejected')toast('Saqlangan modlarni olishda xato');
  S.feed=res.value.data||[];
  S.hasMore=S.feed.length===60;
  S.feedOffset=S.feed.length;
  feedLoaded=true;
  feedLoadedAt=Date.now();
  feedLoadedOrder=S.sort;
  if(S.homeView==='saved')await loadExtraSavedMods();
  filterMods();
  saveFeedCache();
  try{
    S.cache=await users(S.feed.map(m=>m.author_id),true);
    if(S.page==='home'&&request===homeRequest)filterMods();
    saveFeedCache();
  }catch(err){console.warn('Author profiles:',err)}
}

async function loadExtraSavedMods(){
  if(!S.u||!S.savedIds?.size)return;
  const existing=new Set(S.feed.map(m=>m.id));
  const missing=[...S.savedIds].filter(id=>!existing.has(id)).slice(0,80);
  if(!missing.length)return;
  const r=await DB.from('mods')
    .select('id,shares_count,author_id,title,description,category,game_version,cover_path,status,likes_count,downloads_count,saves_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
    .in('id',missing).eq('status','approved').limit(80);
  check(r);
  S.feed.push(...r.data);
  const profiles=await users(r.data.map(m=>m.author_id));
  Object.assign(S.cache,profiles);
}
async function fetchMoreFeed(){
  if(S.loadingMore||!S.hasMore)return;
  S.loadingMore=true;
  const request=homeRequest;
  const from=S.feedOffset||0;
  try{
    const r=await DB.from('mods')
      .select('id,shares_count,author_id,title,description,category,game_version,cover_path,status,likes_count,downloads_count,saves_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
      .eq('status','approved')
      .order(S.sort==='popular'?'views_count':S.sort==='best'?'likes_count':'created_at',{ascending:false})
      .range(from,from+59);
    check(r);
    if(S.page!=='home'||request!==homeRequest)return;
    const existing=new Set(S.feed.map(m=>m.id));
    S.feed.push(...r.data.filter(m=>!existing.has(m.id)));
    S.feedOffset=from+r.data.length;
    S.hasMore=r.data.length===60;
    S.visibleMods+=12;
    filterMods();
    const mp=await users(r.data.map(m=>m.author_id));
    Object.assign(S.cache,mp);
    if(S.page==='home'&&request===homeRequest)filterMods();
    saveFeedCache();
  }finally{S.loadingMore=false}
}
function mwSearchMatch(m,q){
 const hay=[m.title,m.title_uz,m.title_ru,m.title_en,m.description,m.description_uz,m.description_ru,m.description_en,m.game_version,m.category,categoryName(m.category)].filter(Boolean).join(' ').toLocaleLowerCase();
 return q.split(/\s+/).filter(Boolean).every(term=>/^\d+(\.\d+)+$/.test(term)?new RegExp('(^|[^0-9])'+term.replace(/\./g,'[.]')+'([^0-9]|$)').test(hay):hay.includes(term));
}
function mwFilteredRows(){
 const q=S.query.toLocaleLowerCase().trim();
 const rows=q&&mwSearchKey===q&&mwSearchRows!==null?mwSearchRows:S.feed;
 return rows.filter(m=>(S.category==='all'||m.category===S.category)&&(!S.gameVersion||S.gameVersion==='all'||m.game_version===S.gameVersion)&&(S.homeView!=='saved'||S.savedIds?.has(m.id))&&(!q||mwSearchMatch(m,q)));
}
async function mwRefreshSearch(){
 const q=S.query.toLocaleLowerCase().trim(),seq=++mwSearchSeq;
 mwSearchRows=null;mwSearchKey=q;mwSearchLoading=!!q;
 if(!q){filterMods();return;}
 if(S.page==='home'&&$('#resultsCount'))$('#resultsCount').textContent='Qidirilmoqda...';
 try{
  const result=await DB.rpc('mw_search_mods',{p_query:q}).order('created_at',{ascending:false}).limit(1000);
  check(result);if(seq!==mwSearchSeq||S.page!=='home'||S.query.toLocaleLowerCase().trim()!==q)return;
  mwSearchRows=result.data||[];
  mwSearchRows.forEach(cacheMod);
  const people=await users(mwSearchRows.map(m=>m.author_id)).catch(()=>({}));
  if(seq!==mwSearchSeq)return;
  Object.assign(S.cache,people);
 }catch(err){if(seq===mwSearchSeq)toast('Qidiruvni yangilab bo‘lmadi');}
 finally{if(seq===mwSearchSeq){mwSearchLoading=false;if(S.page==='home')filterMods();}}
}
function filterMods(){
  if(!$('#modGrid'))return;
  const q=S.query.toLocaleLowerCase().trim();
  const view=S.homeView||'all';
  if(q&&mwSearchLoading){window.MW3?.homeFeed([]);$('#resultsCount').textContent='Qidirilmoqda...';$('#modGrid').innerHTML='';$('#moreModsWrap').hidden=true;return;}
  let result=mwFilteredRows();
  if(S.sort==='best')result.sort((a,b)=>(b.likes_count||0)-(a.likes_count||0));
  else if(S.sort==='popular')result.sort((a,b)=>(b.views_count||0)-(a.views_count||0));
  else result.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  window.MW3?.homeFeed(result);
  const shown=result.slice(0,S.visibleMods||12);
  $('#resultsCount').textContent=result.length+' ta mod topildi';
  $('#modGrid').innerHTML=shown.length?
    shown.map((m,index)=>card(m,S.cache[m.author_id],false,index<4)).join(''):
    `<div class="empty wide-empty">${ico(view==='saved'?'bookmark':'package',32)}
    <b>${view==='saved'?'Hozircha saqlangan mod yo‘q':'Hech narsa topilmadi'}</b>
    <span>${view==='saved'?'Mod sahifasida Saqlash tugmasini bosing.':'Boshqa so‘z yoki kategoriya bilan qidiring.'}</span></div>`;
  const more=$('#moreModsWrap');
  const canFetchMore=!q&&S.homeView!=='saved'&&S.hasMore;
  more.hidden=result.length<=shown.length&&!canFetchMore;
  const label=result.length>shown.length?
    'Yana modlar ('+(result.length-shown.length)+')':
    'Keyingi modlarni yuklash';
  more.innerHTML=more.hidden?'':`<button class="btn ghost" data-act="moreMods">
    ${ico('plus',18)} ${label}</button>`;
}
const profileDataCache=new Map();
function invalidateProfileData(){
  profileDataCache.clear();
  clearScreenCache();
}
function getProfileData(id){
  const key=(S.u?.id||'guest')+'|'+id;
  const recent=profileDataCache.get(key);
  if(recent&&Date.now()-recent.at<45000)return recent.promise;
  const promise=Promise.all([
    DB.from('profiles').select('*').eq('id',id).single(),
    DB.from('mods').select('id,shares_count,author_id,title,description,category,game_version,cover_path,status,likes_count,downloads_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
      .eq('author_id',id).order('created_at',{ascending:false}).limit(36),
    DB.from('mods').select('id',{count:'exact',head:true})
      .eq('author_id',id).eq('status','approved'),
    DB.from('follows').select('follower_id',{count:'exact',head:true})
      .eq('following_id',id),
    DB.from('follows').select('following_id',{count:'exact',head:true})
      .eq('follower_id',id),
    S.u?DB.from('follows').select('follower_id')
      .eq('follower_id',S.u.id).eq('following_id',id)
      .maybeSingle():Promise.resolve({data:null})
  ]);
  profileDataCache.set(key,{at:Date.now(),promise});
  promise.catch(()=>{
    if(profileDataCache.get(key)?.promise===promise)profileDataCache.delete(key);
  });
  return promise;
}
let prefetchedFor=null;
async function prefetchCommunity(){
  const uid=S.u?.id;
  if(!uid)return;
  if(S.communityData?.uid===uid&&
    Date.now()-S.communityData.at<COMMUNITY_TTL)return;
  const [posts,joins]=await Promise.all([
    DB.from('play_posts')
      .select('id,author_id,title,details,game_version,play_mode,play_at,joins_count')
      .order('play_at',{ascending:true}).limit(40),
    DB.from('play_joins').select('play_id').eq('user_id',uid)
  ]);
  check(posts);check(joins);
  if(S.u?.id!==uid)return;
  const rows=posts.data||[];
  const ids=rows.map(x=>x.author_id);
  const people=await users(ids);
  if(S.u?.id!==uid)return;
  S.communityData={uid,at:Date.now(),posts:rows,
    joined:new Set((joins.data||[]).map(x=>x.play_id)),people};
}
function scheduleFastPrefetch(){
  const uid=S.u?.id;
  if(!uid||prefetchedFor===uid||navigator.connection?.saveData)return;
  prefetchedFor=uid;
  const task=()=>{
    if(S.u?.id!==uid)return;
    if(document.hidden||S.u?.id!==uid)return;
    getProfileData(uid).catch(console.warn);
    mwMaybeExpireImages().catch(console.warn);
    // Community now lists accounts only.
  };
  if('requestIdleCallback' in window)
    requestIdleCallback(task,{timeout:3500});
  else setTimeout(task,1400);
}
async function profile(id,nav=navigationSeq){
  if(!id){
    $('#app').innerHTML=blank()+'<div class="buttons">'+btn('auth',t('login'))+'</div>';
    return;
  }
  const mine=S.u?.id===id;
  const [person,mods,modCount,fc,gc,f]=await getProfileData(id);
  if(nav!==navigationSeq||S.page!=='profile'||S.profileId!==id)return;
  const p=check(person);check(mods);check(f);setCachedProfiles([p]);
  $('#app').innerHTML=`
    <section class="banner mw-instagram-profile">
      <div class="mw25-cover">${p.mw25_cover_path&&!banned(p)?'<img src="'+e(DB.storage.from('avatars').getPublicUrl(p.mw25_cover_path).data.publicUrl)+'" alt="">':''}${mine?'<button type="button" class="mw25-cover-edit" data-mw25="cover" aria-label="Profil muqovasini o‘zgartirish">'+ico('image',20)+'</button>':''}</div>
      <div class="mw-profile-heading">
        <strong class="mw-profile-handle">@${e(p.username)}${tick(p)}</strong>
        ${p.is_admin?'<span class="status">ADMIN</span>':''}
        <button type="button" class="mw-profile-more" data-act="profileInfo" data-id="${e(id)}" aria-label="Akkaunt ma’lumotlari">${ico('more-vertical',23)}</button>
      </div>
      <div class="mw-profile-summary">
        <div class="mw-profile-avatar">${avatar(p,true)}</div>
        <div class="mw-profile-stats">
          <button class="mw-stat" data-act="profileMods"><b>${count(modCount.count)}</b><span>${t('mods')}</span></button>
          <button class="mw-stat" data-act="followers" data-id="${e(id)}"><b>${count(fc.count)}</b><span>${t('followers')}</span></button>
          <button class="mw-stat" data-act="following" data-id="${e(id)}"><b>${count(gc.count)}</b><span>${t('following')}</span></button>
        </div>
      </div>
      <div class="mw-profile-details">
        <strong class="mw-profile-real-name">${e(p.display_name||p.username)}</strong>
        ${banned(p)?'<p class="wrap">Akkaunt cheklangan</p>':p.bio?'<div class="mw-profile-bio-box"><p class="wrap profile-bio">'+e(p.bio)+'</p><button type="button" class="mw-profile-bio-more" aria-expanded="false" hidden>Yana</button></div>':''}
      </div>
      ${window.MW3?.profileTools(id,mine)||''}
      <div class="mw-profile-actions ${mine?'mw-own-profile-actions':''}">
        ${mine?
          btn('editProfile',t('editProfile'))+btn('likedFromProfile',S.lang==='ru'?'Понравившиеся':S.lang==='en'?'My likes':'Likelarim','','ghost')+btn('savedFromProfile',S.lang==='ru'?'Сохранённые':S.lang==='en'?'Saved':'Saqlanganlar','','ghost'):
          profileFollowActions(id,!!f.data)}
      </div>
    </section>
    <div class="bar mw-profile-mods-heading" id="profileMods">
      <h2>${t('mods')}</h2>
    </div>
    <div class="grid mw-profile-mods">
      ${mods.data.length?mods.data.map(m=>card(m,p,mine)).join(''):'<div class="mw-profile-empty">'+ico('package',32)+'<strong>Hozircha modlar yo‘q</strong></div>'}
    </div>`;
  saveScreen('profile',id);
}
function mwMeasureProfileBio(){
  const box=document.querySelector('.mw-profile-bio-box');
  if(!box)return;
  const p=box.querySelector('.profile-bio'),button=box.querySelector('.mw-profile-bio-more');
  if(!p||!button||box.classList.contains('expanded'))return;
  button.hidden=p.scrollHeight>p.clientHeight+1?false:true;
}
let mwBioFrame=0;
function mwScheduleProfileBio(){cancelAnimationFrame(mwBioFrame);mwBioFrame=requestAnimationFrame(mwMeasureProfileBio);}
new MutationObserver(mwScheduleProfileBio).observe(document.getElementById('app'),{childList:true,subtree:true});
window.addEventListener('resize',mwScheduleProfileBio);
document.fonts?.ready.then(mwScheduleProfileBio);
window.addEventListener('click',ev=>{
  const b=ev.target.closest('.mw-profile-bio-more');if(!b)return;
  const box=b.closest('.mw-profile-bio-box'),expanded=box.classList.toggle('expanded');
  b.setAttribute('aria-expanded',String(expanded));
  b.innerHTML=expanded?'Kamroq <span aria-hidden="true">⌃</span>':'Yana <span aria-hidden="true">⌄</span>';
  if(!expanded)mwScheduleProfileBio();
});
async function followList(type,id){
  let key=type==='followers'?'following_id':'follower_id';
  let other=type==='followers'?'follower_id':'following_id';
  let r=await DB.from('follows').select(other).eq(key,id).limit(300);
  check(r);
  let mp=await users(r.data.map(x=>x[other]));
  dialog(t(type),r.data.length?
    r.data.map(x=>`<div class="item row">
      ${avatar(mp[x[other]])}${miniUser(mp[x[other]])}
    </div>`).join(''):blank())
}
function profileFollowActions(id,following){
  const label=following?(S.lang==='uz'?'Obunani olish':t('unfollow')):t('follow');
  return '<button type="button" class="mw-profile-follow'+(following?' is-following':'')+'" data-act="follow" data-id="'+e(id)+'" aria-pressed="'+following+'">'+ico(following?'check':'plus',19)+'<span>'+e(label)+'</span></button>'+
    (following?'<button type="button" class="mw-profile-chat" data-act="startChat" data-id="'+e(id)+'">'+ico('chat',19)+'<span>'+e(t('chat'))+'</span></button>':'');
}
async function profileInfo(id){
  const p=knownProfiles.get(id)?.p;
  const show=person=>{
    const date=person.created_at?new Date(person.created_at):null;
    const joined=date&&Number.isFinite(date.getTime())?date.toLocaleDateString(S.lang==='ru'?'ru-RU':S.lang==='en'?'en-US':'uz-UZ',{day:'numeric',month:'long',year:'numeric'}):'Ma’lumot yo‘q';
    dialog('Akkaunt ma’lumotlari','<div class="mw-profile-info"><div class="mw-profile-info-person">'+avatar(person,true)+'<div><strong>@'+e(person.username)+tick(person)+'</strong><small>'+e(person.display_name||'')+'</small></div></div><div class="mw-profile-info-row">'+ico('clock',21)+'<div><small>Akkaunt ochilgan sana</small><b>'+e(joined)+'</b></div></div><div class="mw-profile-info-row">'+ico('user',21)+'<div><small>Akkaunt ID</small><b>#'+e(person.public_id??'—')+'</b></div></div>'+(S.u?.id!==id?'<button type="button" class="mw-profile-report" data-act="reportUser" data-id="'+e(id)+'">'+ico('flag',20)+' Shikoyat qilish</button><button type="button" class="mw24-icon-action" data-mw24="block" data-id="'+e(id)+'" aria-label="Bloklash yoki blokdan chiqarish" title="Bloklash yoki blokdan chiqarish">'+ico('block',21)+'</button>':'')+'</div>');
  };
  if(p&&p.created_at&&p.public_id!=null){show(p);return;}
  const person=check(await DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until,banned_permanently,banned_until,created_at,public_id').eq('id',id).single());
  if(S.page==='profile'&&S.profileId===id)show(person);
}
const mwProfileFollowBusy=new Set();
async function toggleFollow(id,button){
  if(!requireUser()||id===S.u.id)return;
  const uid=S.u.id,key=uid+'|'+id;
  if(mwProfileFollowBusy.has(key))return;
  mwProfileFollowBusy.add(key);
  if(button)button.disabled=true;
  try{
    const desired=button?.hasAttribute('aria-pressed')?button.getAttribute('aria-pressed')!=='true':!check(await DB.from('follows').select('follower_id').eq('follower_id',uid).eq('following_id',id).maybeSingle());
    if(desired){
      const result=await DB.from('follows').upsert({follower_id:uid,following_id:id},{onConflict:'follower_id,following_id',ignoreDuplicates:true});
      check(result);
    }else check(await DB.from('follows').delete().eq('follower_id',uid).eq('following_id',id));
    if(S.u?.id!==uid)return;
    if(S.accountFollowing){if(desired)S.accountFollowing.add(id);else S.accountFollowing.delete(id);}
    invalidateProfileData();
    try{localStorage.removeItem('mw_profile_v6:'+uid+':'+id+':'+S.lang)}catch{}
    if(S.page==='profile'&&S.profileId===id){
      const actions=document.querySelector('.mw-profile-actions:not(.mw-own-profile-actions)');
      if(actions)actions.innerHTML=profileFollowActions(id,desired);
      await profile(id,navigationSeq);
    }
  }finally{mwProfileFollowBusy.delete(key);if(button?.isConnected)button.disabled=false;}
}

const ACCOUNT_STORE_KEY='mw_saved_accounts_v3';
const MW_TAB_ACCOUNT_KEY='mw_saved_accounts_v2';
const MW_OLD_ACCOUNT_KEY='mw_saved_accounts_v1';
const ACCOUNT_MAX=5;
// Keep sessions on this browser only. Never store passwords or sync tokens to another device.
let mwAccountStore=null;
function mwAccountStorage(){
  if(mwAccountStore)return mwAccountStore;
  // Probe storage, because private/in-app browsers can expose an unusable localStorage.
  for(const name of ['localStorage','sessionStorage']){
    try{const store=window[name],key='mw-account-storage-probe';store.setItem(key,'1');if(store.getItem(key)!=='1')continue;store.removeItem(key);mwAccountStore=store;return store;}catch{}
  }
  throw Error('Brauzer akkauntlarni saqlashga ruxsat bermayapti.');
}
function mwCleanAccounts(items){
  if(!Array.isArray(items))return [];
  const seen=new Set();
  return items.filter(a=>{
    if(!a||typeof a.id!=='string'||!/^[0-9a-f-]{36}$/i.test(a.id)||typeof a.username!=='string'||typeof a.access_token!=='string'||!a.access_token||typeof a.refresh_token!=='string'||!a.refresh_token||seen.has(a.id))return false;
    seen.add(a.id);return true;
  }).slice(0,ACCOUNT_MAX).map(a=>({id:a.id,username:a.username,access_token:a.access_token,refresh_token:a.refresh_token}));
}
function mwReadAccountList(store,key){
  try{const raw=store.getItem(key);return raw===null?null:mwCleanAccounts(JSON.parse(raw));}catch{return null;}
}
function mwMigrateAccounts(){
  const store=mwAccountStorage();
  if(mwReadAccountList(store,ACCOUNT_STORE_KEY)!==null)return;
  let tab=[],legacy=[],temporary=[];
  try{tab=mwReadAccountList(window.sessionStorage,MW_TAB_ACCOUNT_KEY)||[];temporary=mwReadAccountList(window.sessionStorage,ACCOUNT_STORE_KEY)||[];}catch{}
  try{legacy=mwReadAccountList(window.localStorage,MW_OLD_ACCOUNT_KEY)||[];}catch{}
  const entries=mwCleanAccounts([...tab,...temporary,...legacy]);
  const raw=JSON.stringify(entries);store.setItem(ACCOUNT_STORE_KEY,raw);
  if(store.getItem(ACCOUNT_STORE_KEY)!==raw)throw Error('Akkauntlar xotiraga yozilmadi');
  // Retire old copies only after a verified write to permanent storage.
  if(store===window.localStorage){try{window.sessionStorage.removeItem(MW_TAB_ACCOUNT_KEY);window.sessionStorage.removeItem(ACCOUNT_STORE_KEY);window.localStorage.removeItem(MW_OLD_ACCOUNT_KEY);}catch{}}
}
function savedAccounts(){
  try{mwMigrateAccounts();return mwReadAccountList(mwAccountStorage(),ACCOUNT_STORE_KEY)||[];}catch(error){console.warn('Account storage unavailable:',error);return [];}
}
function writeAccounts(items){
  try{
    const store=mwAccountStorage(),serialized=JSON.stringify(mwCleanAccounts(items));
    store.setItem(ACCOUNT_STORE_KEY,serialized);
    if(store.getItem(ACCOUNT_STORE_KEY)!==serialized)throw Error('Storage did not persist account list');
    return true;
  }catch(error){console.warn('Saved accounts storage failed:',error);throw Error('Brauzer akkauntlarni saqlamadi. Brauzer xotirasi yoki maxfiy rejimni tekshiring.');}
}
function mwAccountsPersistent(){try{return mwAccountStorage()===window.localStorage;}catch{return false;}}
function rememberAccount(session,username=''){
  const user=session?.user;
  if(!user?.id||!session?.access_token||!session?.refresh_token)return false;
  const entries=savedAccounts();
  const index=entries.findIndex(a=>a.id===user.id);
  if(index<0&&entries.length>=ACCOUNT_MAX)return false;
  const known=index>=0?entries[index]:null;
  const name=username||(S.me?.id===user.id?S.me.username:'')||
    known?.username||user.user_metadata?.username||'user';
  const item={id:user.id,username:String(name).toLowerCase(),
    access_token:session.access_token,refresh_token:session.refresh_token};
  if(index>=0)entries[index]=item;else entries.push(item);
  return writeAccounts(entries);
}
function forgetAccount(id){
  writeAccounts(savedAccounts().filter(a=>a.id!==id));window.MWV11?.clearLocalMedia?.(id).catch(console.warn);
}
async function accountMenu(){
  const items=savedAccounts(),active=S.u?.id;
  const currentSaved=active&&items.some(a=>a.id===active);
  if(active&&!currentSaved&&S.me){
    items.push({id:active,username:S.me.username||'user',
      access_token:'',refresh_token:'',notSaved:true});
  }
  const people=await users(items.map(a=>a.id)).catch(()=>({}));
  if(items.length){const fresh=await DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until,banned_permanently,banned_until').in('id',items.map(a=>a.id));if(!fresh.error){setCachedProfiles(fresh.data);for(const p of fresh.data)people[p.id]=p;}}
  if(active!==S.u?.id)return;
  const rows=items.map(a=>{
    const person=people[a.id]||{username:a.username};
    const name=e(person.username||a.username);
    const row='<button class="account-switch" type="button" data-act="accountSwitch" data-id="'+e(a.id)+'">'+
      '<span class="account-avatar">'+avatar(person)+'</span>'+
      '<span class="account-label"><b class="mw-account-name"><span>@'+name+'</span>'+tick(person)+'</b><small>'+
      (a.notSaved?'Saqlanmagan — qayta kirish kerak':
        a.id===active?'Hozirgi akkaunt':'Bosib almashtiring')+
      '</small></span>'+(a.id===active?ico('check',20):ico('arrow',18))+'</button>';
    const remove=a.id===active?'':'<button type="button" class="mw24-icon-action" data-act="accountForget" data-id="'+e(a.id)+'" aria-label="Qurilmadan olib tashlash" title="Qurilmadan olib tashlash">'+ico('x',18)+'</button>';
    return '<div class="account-entry '+(a.id===active?'active':'')+'">'+row+remove+'</div>';
  }).join('');
  const add=items.length<ACCOUNT_MAX?
    '<button class="btn" data-act="accountAdd">'+ico('plus',20)+' Akkaunt qo‘shish</button>':
    '<p class="account-full">'+ico('shield',19)+
    ' 5 ta akkaunt limiti tugadi. Yangi qo‘shish uchun bir akkauntga o‘tib, sozlamalardan chiqing.</p>';
  dialog('Akkauntlar',
    '<div class="account-menu-head"><span>'+ico('users',23)+
    '<strong>Akkauntlarni almashtirish</strong></span><span class="account-limit">'+
    items.length+' / '+ACCOUNT_MAX+'</span></div>'+
    '<div class="account-list">'+
    (rows||'<div class="empty">'+ico('user',28)+' Hali saqlangan akkaunt yo‘q</div>')+
    '</div><div class="account-footer">'+add+'</div>'+
    '<p class="account-note">'+(mwAccountsPersistent()?'Akkauntlar shu brauzerda saqlanadi. Umumiy qurilmada akkauntdan chiqing yoki uni ro‘yxatdan olib tashlang.':'Brauzer doimiy xotiraga yozishga ruxsat bermadi. Hozir akkauntlar faqat ushbu oyna davomida saqlanadi.')+'</p>'
  );
}
async function switchAccount(id){
  if(id===S.u?.id){close();return}
  const target=savedAccounts().find(a=>a.id===id);
  if(!target)throw Error('Bu akkaunt saqlanmagan');
  const {data:prior}=await DB.auth.getSession();
  if(prior?.session)rememberAccount(prior.session);
  let data=null,error=null;
  try{
    const result=await DB.auth.setSession({
      access_token:target.access_token,refresh_token:target.refresh_token
    });
    data=result.data;error=result.error;
  }catch(err){error=err}
  if(error||!data?.session||data.user?.id!==id){
    // Keep the username in the account menu; don't silently erase the
    // saved account because of an expired/rotated refresh token.
    if(prior?.session){
      const restored=await DB.auth.setSession({
        access_token:prior.session.access_token,
        refresh_token:prior.session.refresh_token
      });
      if(restored.error)console.warn('Previous session restore:',restored.error);
    }
    toast('@'+target.username+' uchun parol bilan qayta kiring.');
    authBox(false,true,target.username);
    return;
  }
  rememberAccount({...data.session,user:data.user||data.session.user},target.username);
  close();
  await refreshUser();
  await go('home');
  scheduleFastPrefetch();
  toast('@'+target.username+' akkauntiga o‘tildi');
}
function authBox(register=false,adding=false,prefill=''){
  dialog(register?t('register'):t('login'),`
    <form id="authForm" data-register="${register}" data-adding="${adding}">
      <div class="formgroup">
        <label>Username</label>
        <input class="field" name="username"
          minlength="3" maxlength="20"
          pattern="[A-Za-z0-9_]{3,20}" autocomplete="username"
          autocapitalize="off" spellcheck="false"
          value="${e(prefill)}" required>
      </div>
      <div class="formgroup">
        <label>Parol</label>
        <input class="field" type="password" name="password"
          minlength="${register?8:1}" maxlength="72"
          autocomplete="${register?'new-password':'current-password'}" required>
      </div>
      ${register?`<div class="formgroup">
        <label>Parolni takrorlang</label>
        <input class="field" type="password" name="password2"
          minlength="8" maxlength="72"
          autocomplete="new-password" required>
      </div>`:''}
      <button class="btn" type="submit">${t(register?'register':'login')}</button>
    </form>
    <div class="divider"></div>
    <button class="btn ghost" type="button" data-act="authSwitch"
      data-register="${!register}" data-adding="${adding}">${t(register?'login':'register')}</button>
  `);
}

async function submitAuth(f){
  const form=new FormData(f);
  const username=String(form.get('username')||'').trim().toLowerCase();
  const password=String(form.get('password')||'');
  const register=f.dataset.register==='true';
  const adding=f.dataset.adding==='true';
  if(adding&&savedAccounts().length>=ACCOUNT_MAX &&
      !savedAccounts().some(a=>a.username===username))
    throw Error('5 ta akkaunt limiti tugadi');
  if(!/^[a-z0-9_]{3,20}$/.test(username))
    throw Error('Username 3–20 ta: a–z, 0–9 yoki _');
  if(!password || new TextEncoder().encode(password).length>72)
    throw Error('Parol bo‘sh bo‘lmasin, 72 baytdan oshmasin');
  if(register){
    if([...password].length<8)
      throw Error('Parol kamida 8 belgidan iborat bo‘lsin');
    if(password!==form.get('password2'))
      throw Error('Parollar bir xil emas');
  }
  let response;
  try{
    response=await fetch(
      'https://ruovdgyfcucspffrvijh.supabase.co/functions/v1/username-auth',
      {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        credentials:'omit',
        cache:'no-store',
        body:JSON.stringify({
          action:register?'signup':'login',username,password
        })
      }
    );
  }catch{
    throw Error('Login serveri hali ishga tushmagan yoki ulanmagan');
  }
  const result=await response.json().catch(()=>({}));
  if(!response.ok)
    throw Error(result.error||'Login serveri javob bermadi');
  if(!result.access_token||!result.refresh_token)
    throw Error('Server sessiya qaytarmadi');
  const {data:previous}=await DB.auth.getSession();
  if(previous?.session)rememberAccount(previous.session);
  const {data:authResult,error}=await DB.auth.setSession({
    access_token:result.access_token,
    refresh_token:result.refresh_token
  });
  if(error)throw error;
  try{
    const session=authResult?.session&&{
      ...authResult.session,
      user:authResult.user||authResult.session.user
    };
    if(!rememberAccount(session,username))
      throw Error('5 ta akkaunt limiti tugadi yoki sessiya mavjud emas.');
    if(!savedAccounts().some(a=>a.id===session.user.id&&a.username===username))
      throw Error('Yangi akkaunt saqlanmadi. Qayta urinib ko‘ring.');
  }catch(err){
    // Don't leave the browser switched to a new account that wasn't saved.
    if(previous?.session){
      const restore=await DB.auth.setSession({
        access_token:previous.session.access_token,
        refresh_token:previous.session.refresh_token
      });
      if(restore.error)console.warn('Session rollback:',restore.error);
    }
    throw err;
  }
  await refreshUser();
  toast('@'+username+' akkaunti saqlandi!');
  if(adding){
    accountMenu(); // Show saved accounts immediately, not only the home page.
  }else{
    close();
    await go('home');
  }
  scheduleFastPrefetch();
}

async function refreshUser(){
  const previousId=S.u?.id;
  let s=await DB.auth.getUser();
  S.u=s.data?.user||null;
  if(previousId!==S.u?.id){
    invalidateProfileData();
    prefetchedFor=null;
    S.communityData=null;S.accountsAt=0;
    S.chatId=null;S.chatUnread=new Set();S.chatPeers=[];recentThreads.clear();
    S.chatUsers={};S.worldUnread=0;S.worldPref=null;window.MWV11?.resetAccountCache?.();
    S.savedIds=new Set();
  }
  S.me=S.u?
    check(await DB.from('profiles').select('*')
      .eq('id',S.u.id).maybeSingle()):null;
  if(S.me)setCachedProfiles([S.me]);
  if(S.u){
    const {data:current}=await DB.auth.getSession();
    if(current?.session?.user?.id===S.u.id){
      try{rememberAccount(current.session,S.me?.username)}
      catch(error){console.warn('Account persistence:',error)}
    }
    loadSavedIds().then(()=>{
      if(S.page==='home')filterMods();
    }).catch(console.warn);
  }else{
    S.savedIds=new Set();
  }
  // The account icon is rendered in initial HTML and stays unchanged during auth refresh.
  if(S.listenUserId!==S.u?.id){
    S.listenUserId=S.u?.id||null;
    listen();
  }
  syncPushDevice().catch(console.warn);
  notificationCount().catch(console.warn);
  if(S.u){
    S.worldUnread=0;updateChatBadge();
  }else{
    S.chatUnread=new Set();S.worldUnread=0;S.worldPref=null;
    updateChatBadge();
  }
}
async function upload(bucket,file,max,types=null){
  if(!file||!file.size)throw Error('Fayl tanlanmagan');
  if(file.size>max)throw Error('Fayl hajmi katta');
  if(types&&!types.includes(file.type))
    throw Error('Rasm turi noto‘g‘ri');
  let ext=file.name.split('.').pop().toLowerCase();
  if(bucket!=='mod-files'){
    ext={
      'image/png':'png','image/jpeg':'jpg',
      'image/webp':'webp','image/gif':'gif'
    }[file.type]
  }
  if(bucket==='mod-files'&&
    !['zip','jar','mcpack','mcaddon','mcworld','rar','7z']
      .includes(ext))
    throw Error('Noto‘g‘ri mod fayl turi');
  let path=`${S.u.id}/${crypto.randomUUID()}.${ext}`;
  check(await DB.storage.from(bucket).upload(path,file,{
    contentType:file.type||'application/octet-stream',
    upsert:false
  }));
  return path
}

function showAvatarCrop(file,input){
  if(!file||!file.type.startsWith('image/')){toast('Rasm faylini tanlang');input.value='';return}
  const oldFile=avatarCroppedFile;
  const url=URL.createObjectURL(file);
  const img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(url);input.value='';toast('Rasmni ochib bo‘lmadi')};
  img.onload=()=>{
    URL.revokeObjectURL(url);
    const overlay=document.createElement('div');
    overlay.className='mw-avatar-crop-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Profil rasmini moslash');
    overlay.innerHTML='<div class="mw-avatar-crop-panel"><h3>Profil rasmini moslash</h3>'+
      '<p>Rasmni suring yoki ikki barmoq bilan kattalashtiring. Doira ichida qanday ko‘rinsa, profilda ham shunday bo‘ladi.</p>'+
      '<div class="mw-avatar-crop-circle"><canvas width="320" height="320" aria-label="Dumaloq avatar oldindan ko‘rinishi"></canvas></div>'+
      '<div class="mw-avatar-crop-zoom"><span>−</span><input type="range" min="1" max="4" step=".01" value="1.15" aria-label="Rasmni kattalashtirish"><span>+</span></div>'+
      '<div class="mw-avatar-crop-actions"><button type="button" class="btn ghost" data-avatar-cancel>Bekor qilish</button>'+
      '<button type="button" class="btn" data-avatar-done>Tayyor</button></div></div>';
    document.body.appendChild(overlay);
    const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d');
    const slider=overlay.querySelector('input[type="range"]');
    const area=overlay.querySelector('.mw-avatar-crop-circle');
    const pointers=new Map();
    const base=Math.max(320/img.naturalWidth,320/img.naturalHeight);
    let zoom=1.15,dx=0,dy=0,pinch=null,closed=false;
    function constrain(){
      const w=img.naturalWidth*base*zoom,h=img.naturalHeight*base*zoom;
      dx=Math.max(-(w-320)/2,Math.min((w-320)/2,dx));
      dy=Math.max(-(h-320)/2,Math.min((h-320)/2,dy))
    }
    function draw(target=ctx,size=320){
      const ratio=size/320;
      target.clearRect(0,0,size,size);
      target.drawImage(img,(160+dx-img.naturalWidth*base*zoom/2)*ratio,
        (160+dy-img.naturalHeight*base*zoom/2)*ratio,
        img.naturalWidth*base*zoom*ratio,img.naturalHeight*base*zoom*ratio)
    }
    function setZoom(z){
      zoom=Math.max(1,Math.min(4,z));slider.value=String(zoom);constrain();draw()
    }
    function restorePrevious(){
      if(oldFile){const dt=new DataTransfer();dt.items.add(oldFile);input.files=dt.files}
      else input.value=''
    }
    function cancel(){if(closed)return;closed=true;restorePrevious();overlay.remove()}
    slider.addEventListener('input',()=>setZoom(Number(slider.value)));
    area.addEventListener('pointerdown',event=>{
      event.preventDefault();area.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(pointers.size===2){
        const pts=[...pointers.values()];
        pinch={distance:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom}
      }
    });
    area.addEventListener('pointermove',event=>{
      if(!pointers.has(event.pointerId))return;
      event.preventDefault();
      const last=pointers.get(event.pointerId);
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(pointers.size===2){
        const pts=[...pointers.values()];
        const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
        if(pinch&&pinch.distance>0)setZoom(pinch.zoom*d/pinch.distance)
      }else{
        const scale=320/area.getBoundingClientRect().width;
        dx+=(event.clientX-last.x)*scale;
        dy+=(event.clientY-last.y)*scale;
        constrain();draw()
      }
    });
    const stop=event=>{
      pointers.delete(event.pointerId);
      if(pointers.size<2)pinch=null
    };
    area.addEventListener('pointerup',stop);
    area.addEventListener('pointercancel',stop);
    overlay.querySelector('[data-avatar-cancel]').addEventListener('click',cancel);
    overlay.addEventListener('click',event=>{if(event.target===overlay)cancel()});
    overlay.querySelector('[data-avatar-done]').addEventListener('click',()=>{
      if(closed)return;
      const output=document.createElement('canvas');
      output.width=512;output.height=512;
      draw(output.getContext('2d'),512);
      output.toBlob(blob=>{
        if(!blob){toast('Rasmni saqlab bo‘lmadi');return}
        if(blob.size>2097152){toast('Rasm 2 MB dan katta');return}
        const cropped=new File([blob],'avatar.jpg',{type:'image/jpeg'});
        const dt=new DataTransfer();dt.items.add(cropped);input.files=dt.files;
        avatarCroppedFile=cropped;
        const preview=document.getElementById('avatarPreview');
        if(preview){
          const previewUrl=URL.createObjectURL(cropped);
          const previous=preview.querySelector('img');
          preview.innerHTML='';
          const thumb=document.createElement('img');
          thumb.alt='Profil rasmi';thumb.className='avatar-thumb';
          thumb.src=previewUrl;
          thumb.onload=()=>URL.revokeObjectURL(previewUrl);
          preview.appendChild(thumb)
        }
        closed=true;overlay.remove()
      },'image/jpeg',.88)
    });
    constrain();draw()
  };
  img.src=url
}

let avatarCroppedFile=null;
function editProfile(){
  avatarCroppedFile=null;
  if(!requireUser())return;
  dialog(t('editProfile'),`
    <form id="editProfileForm" class="mw-profile-edit-form">
      <div class="mw-edit-top">
        <div class="mw-avatar-edit-stack"><label class="mw-avatar-edit" title="Avatarni almashtirish">
          <span id="avatarPreview">${avatar(S.me,true)}</span>
          <span class="mw-photo-plus">${ico('plus',16)}</span>
          <input id="pick-avatar" type="file" name="avatar"
            accept="image/jpeg,image/png,image/webp,image/gif"
            aria-label="Avatarni almashtirish">
        </label><button type="button" class="mw-avatar-remove" id="mwRemoveAvatar" ${S.me.avatar_url?'':'hidden'}>${ico('trash',16)} Rasmni o‘chirish</button></div>
        <div class="mw-edit-name">
          <label for="mwDisplayName">Ism</label>
          <input class="field" id="mwDisplayName" name="display_name" maxlength="60"
            placeholder="Ismingiz" value="${e(S.me.display_name||'')}">
          <label for="mwEditBio">Bio</label>
          <textarea class="field" id="mwEditBio" name="bio" rows="3"
            maxlength="350" placeholder="O‘zingiz haqingizda...">${e(S.me.bio||'')}</textarea>
        </div>
      </div>
      <div class="formgroup">
        <label for="mwEditUsername">Username</label>
        <div class="mw-edit-username">
          <input class="field" id="mwEditUsername" name="username" required
            maxlength="20" spellcheck="false" autocapitalize="off"
            value="${e(S.me.username)}">
        </div>
        <small class="mw-username-hint" id="mwAccountNameCheck"></small>
      </div>
      <button class="btn mw-edit-save" type="submit">${t('save')}</button>
    </form>`);
  const form=$('#editProfileForm'),pick=$('#pick-avatar'),remove=$('#mwRemoveAvatar');
  remove.addEventListener('click',()=>{
    form.dataset.removeAvatar='1';avatarCroppedFile=null;pick.value='';
    $('#avatarPreview').innerHTML=avatar({...S.me,avatar_url:null},true);
    remove.hidden=true;
  });
  pick.addEventListener('change',()=>{if(pick.files?.length){form.dataset.removeAvatar='0';remove.hidden=false;}});

  $('#mwEditUsername')?.dispatchEvent(new Event('input',{bubbles:true}));
}
async function saveProfile(f){
  let x=new FormData(f);
  let username=String(x.get('username')).trim().toLowerCase();
  const display_name=String(x.get('display_name')||'').trim().slice(0,60)||null;
  let bio=String(x.get('bio')).trim();
  if(!/^[a-z0-9_]{3,20}$/.test(username))
    throw Error('Username noto‘g‘ri');
  if(S.me.is_admin&&username!=='admin')
    throw Error('Admin username o‘zgarmaydi');
  const usernameCheck=await DB.rpc('mw_username_available',{candidate:username,kind:'profile'});
  check(usernameCheck);
  if(!usernameCheck.data)throw Error('Username band');
  let avatar_url=f.dataset.removeAvatar==='1'?null:S.me.avatar_url;
  let fi=x.get('avatar');
  if(fi?.size){
    let path=await upload('avatars',fi,2097152,
      ['image/jpeg','image/png','image/webp','image/gif']);
    avatar_url=DB.storage.from('avatars')
      .getPublicUrl(path).data.publicUrl
  }
  let r=await DB.from('profiles')
    .update({username,display_name,bio,avatar_url}).eq('id',S.u.id);
  if(r.error?.code==='23505')throw Error('Bu username band');
  check(r);
  knownProfiles.delete(S.u.id);if(S.cache)delete S.cache[S.u.id];
  feedLoadedAt=0;feedLoaded=false;
  try{for(const key of ['mw_public_feed_v4','mw_public_feed_v5',FEED_CACHE_KEY])localStorage.removeItem(key);}catch{}
  invalidateProfileData();
  await refreshUser();
  close();
  await go('profile',S.u.id)
}

function modLanguageBlock(m){
  const anyTranslations=Boolean(m?.title_uz||m?.title_ru||m?.title_en);
  const active={
    uz:!m||Boolean(m?.title_uz)||!anyTranslations,
    ru:Boolean(m?.title_ru),
    en:Boolean(m?.title_en)
  };
  const fields=[
    ['uz','UZB','O‘zbekcha','Mod nomi','Tavsif'],
    ['ru','RUS','Русский','Название мода','Описание'],
    ['en','ENG','English','Mod title','Description']
  ];
  const buttons=fields.map(([lang,short])=>
    '<button type="button" data-mod-lang="'+lang+'" aria-pressed="'+(active[lang]?'true':'false')+
    '" class="mw-mod-lang-pill '+(active[lang]?'on':'')+'">'+short+'</button>').join('');
  const sections=fields.map(([lang,short,title,n,d])=>{
    const oldTitle=m?.['title_'+lang]||(lang==='uz'&&!anyTranslations?m?.title:'')||'';
    const oldDesc=m?.['description_'+lang]||(lang==='uz'&&!anyTranslations?m?.description:'')||'';
    return '<section class="mw-mod-language-card" data-mod-lang-section="'+lang+'"'+(active[lang]?'':' hidden')+'>'+
      '<div class="mw-mod-language-header"><strong>'+title+'</strong><span>'+short+'</span></div>'+
      '<label for="mw-mod-title-'+lang+'">'+n+'</label>'+
      '<textarea id="mw-mod-title-'+lang+'" class="field mw-auto-title" name="title_'+lang+'" maxlength="80" rows="1"'+
      (active[lang]?' required':' disabled')+' placeholder="'+e(n)+'">'+e(oldTitle)+'</textarea><small class="mw-char-count" data-count-for="mw-mod-title-'+lang+'"></small>'+
      '<label for="mw-mod-desc-'+lang+'">'+d+'</label>'+
      '<textarea id="mw-mod-desc-'+lang+'" class="field" name="description_'+lang+'" maxlength="380"'+
      (active[lang]?' required':' disabled')+' rows="5" placeholder="'+e(d)+'">'+e(oldDesc)+'</textarea><small class="mw-char-count" data-count-for="mw-mod-desc-'+lang+'"></small></section>';
  }).join('');
  return '<div class="mw-mod-language-picker">'+
    '<div class="mw-mod-language-title">Mod nomi va tavsifi qaysi tilda?</div>'+
    '<div class="mw-mod-language-buttons" role="group" aria-label="Mod uchun tillarni tanlash">'+buttons+'</div>'+
    '<p class="muted mw-mod-language-hint">Kamida bitta tilni to‘ldiring. Boshqa tillar ixtiyoriy.</p></div>'+
    '<div class="mw-mod-language-sections">'+sections+'</div>';
}
function modCustomSelect(kind,value){
  const category=kind==='category';
  const selected=category?categoryName(value):value;
  const caption=category?t('category'):t('version');
  return '<div class="formgroup mw-mod-choice-field"><label>'+caption+'</label>'+
    '<input type="hidden" name="'+kind.replace('version','version')+'" value="'+e(value)+'">'+
    '<button type="button" class="mw-mod-choice-button" data-mod-picker="'+kind+'" aria-haspopup="dialog">'+
    '<span class="mw-mod-choice-text">'+e(selected)+'</span>'+'<span class="mw-mod-choice-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></button></div>';
}
function modFields(m,adminEdit=false){
  return `<form id="modForm" class="mw-new-mod-form" data-id="${m?.id||''}" data-admin="${adminEdit}">
    ${adminEdit?`<div class="buttons">${btn('mod','← Modga qaytish',m.id,'ghost')}</div>`:''}
    ${modLanguageBlock(m)}
    <div class="two mw-mod-choice-row">
      ${modCustomSelect('category',m?.category||'addon')}
      ${modCustomSelect('version',m?.game_version||'Bedrock 26.63')}
    </div>
    <div class="formgroup">
      <label>${t('image')}</label>
      ${m?.cover_path?`<img class="admin-preview-image" src="${e(cover(m.cover_path))}" alt="Mod rasmi">
        <p class="admin-current-file muted">Hozirgi rasm: ${e(m.cover_path.split('/').pop())}</p>`:''}
      ${filePicker('image','image/jpeg,image/png,image/webp,image/gif',!m)}
    </div>
    <div class="formgroup">
      <label>${t('file')}</label>
      ${m?.file_path?`<p class="admin-current-file muted">Hozirgi fayl: ${e(m.file_path.split('/').pop())}</p>`:''}
      ${filePicker('file','.zip,.jar,.mcpack,.mcaddon,.mcworld,.rar,.7z',!m)}
    </div>
    <div class="note">
      ${adminEdit?
        'O‘zgartirishlar darhol saqlanadi va mod e’lon qilinadi.':
        (S.me?.is_admin===true&&S.me.username==='admin'?'Mod darhol e’lon qilinadi.':'Mod admin tasdig‘idan keyin ko‘rinadi. Tahrirlangan mod qayta tekshiriladi.')}
    </div>
    <button class="btn mw-mod-submit" type="submit">${adminEdit?'O‘zgarishlarni saqlash':t('send')}</button>
    <div class="mw-mod-upload-progress" hidden role="status" aria-live="polite">
      <div class="mw-upload-progress-top"><span data-upload-stage>Yuborishga tayyorlanmoqda...</span><strong data-upload-percent>0%</strong></div>
      <progress max="100" value="0"></progress>
      <p data-upload-hint>Iltimos, sahifani yopmang.</p>
    </div>
    ${m?.id&&!adminEdit?`<div class="mw-mod-delete-area"><button class="btn danger mw-mod-delete" type="button" data-act="removeMod" data-id="${e(m.id)}">${ico('trash',19)}<span>${t('delete')}</span></button></div>`:''}
  </form>`
}

/* Custom mod-upload language chips and Minecraft World category/version picker. */
function mwCloseModPicker(){
  document.getElementById('mwModPicker')?.remove();
}
function mwOpenModPicker(kind){
  const form=document.getElementById('modForm');
  const category=kind==='category'||kind==='homeCategory';
  const home=kind==='homeVersion'||kind==='homeCategory';
  if(!home&&(!form||!['category','version'].includes(kind)))return;
  mwCloseModPicker();
  const input=home?$(category?'#category':'#gameVersion'):form.querySelector('[name="'+kind+'"]');
  if(!input)return;
  const selected=input.value;
  const options=category?C.map(x=>({value:x,label:categoryName(x)})):
    BEDROCK_VERSIONS.map(x=>({value:x,label:x}));
  if(home)options.unshift({value:'all',label:ux(category?'Barcha kategoriyalar':'Barcha versiyalar')});
  if(!home&&selected&&!options.some(x=>x.value===selected))
    options.unshift({value:selected,label:kind==='category'?categoryName(selected):selected});
  const title=category?t('category'):t('version');
  const modal=document.createElement('div');
  modal.id='mwModPicker';
  modal.className='mw-mod-picker-overlay';
  modal.innerHTML='<div class="mw-mod-picker-dialog" role="dialog" aria-modal="true" aria-label="'+e(title)+'">'+
    '<div class="mw-mod-picker-header"><strong>'+e(title)+'</strong>'+
    '<button type="button" class="mw-mod-picker-x" data-mod-close aria-label="Yopish">'+ico('x',20)+'</button></div>'+
    '<div class="mw-mod-picker-options" role="listbox">'+
    options.map(x=>'<button type="button" class="mw-mod-picker-option'+
       (x.value===selected?' selected':'')+'" data-mod-value="'+e(x.value)+
       '" role="option" aria-selected="'+(x.value===selected)+'">'+
       '<span>'+e(x.label)+'</span><span class="mw-mod-picker-check">'+
       (x.value===selected?'✓':'')+'</span></button>').join('')+'</div>'+
    '</div>';
  modal.dataset.kind=kind;
  document.body.appendChild(modal);
  (modal.querySelector('.selected')||modal.querySelector('.mw-mod-picker-option'))?.focus();
}
document.addEventListener('click',event=>{
  const langButton=event.target.closest('[data-mod-lang]');
  if(langButton){
    const form=langButton.closest('#modForm');if(!form)return;
    const lang=langButton.dataset.modLang;
    const selected=langButton.getAttribute('aria-pressed')==='true';
    const count=form.querySelectorAll('[data-mod-lang][aria-pressed="true"]').length;
    if(selected&&count<=1){toast('Kamida bitta til tanlanishi kerak');return}
    langButton.setAttribute('aria-pressed',String(!selected));
    langButton.classList.toggle('on',!selected);
    const area=form.querySelector('[data-mod-lang-section="'+lang+'"]');
    if(area){
      area.hidden=selected;
      for(const input of area.querySelectorAll('input,textarea')){
        input.disabled=selected;input.required=!selected;
      }
      if(!selected){mwRefreshModFields();area.querySelector('textarea')?.focus();}
    }
    return;
  }
  const picker=event.target.closest('[data-mod-picker]');
  if(picker){mwOpenModPicker(picker.dataset.modPicker);return}
  const modal=document.getElementById('mwModPicker');
  if(!modal)return;
  if(event.target===modal||event.target.closest('[data-mod-close]')){
    mwCloseModPicker();return;
  }
  const option=event.target.closest('[data-mod-value]');
  if(option){
    const kind=modal.dataset.kind,form=document.getElementById('modForm');
    const value=option.dataset.modValue;
    if(kind==='homeVersion'||kind==='homeCategory'){
      const trigger=$(kind==='homeCategory'?'#category':'#gameVersion');
      mwCloseModPicker();
      if(trigger){
        trigger.value=value;
        trigger.querySelector('.mw-mod-choice-text').textContent=option.querySelector('span').textContent;
        trigger.dispatchEvent(new Event('change',{bubbles:true}));
        trigger.focus();
      }
      return;
    }
    const input=form?.querySelector('[name="'+kind+'"]');
    const button=form?.querySelector('[data-mod-picker="'+kind+'"]');
    if(input&&button){
      input.value=value;
      input.dispatchEvent(new Event('change',{bubbles:true}));
      const label=kind==='category'?categoryName(value):value;
      const text=button.querySelector('.mw-mod-choice-text');
      if(text)text.textContent=label;
      button.focus();
    }
    mwCloseModPicker();
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&document.getElementById('mwModPicker')){
    event.preventDefault();event.stopPropagation();mwCloseModPicker();
  }
});
const MOD_UPLOAD_LIMIT=2097152;
const acceptedCovers=new WeakMap();

function setModCover(input,file){
  const transfer=new DataTransfer();
  if(file)transfer.items.add(file);
  input.files=transfer.files;
}

async function compressModCover(file){
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d');
    if(!context)throw Error('Rasmni siqib bo‘lmadi.');
    const largest=Math.max(image.naturalWidth,image.naturalHeight);
    let edge=Math.min(2560,largest);
    for(let attempt=0;attempt<8;attempt++){
      const scale=edge/largest;
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      context.drawImage(image,0,0,canvas.width,canvas.height);
      for(const quality of [.9,.76,.62]){
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
        if(blob?.size&&blob.size<=MOD_UPLOAD_LIMIT){
          const ext=blob.type==='image/webp'?'webp':'png';
          return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.'+ext,{type:blob.type});
        }
      }
      edge=Math.max(1,Math.round(edge*.72));
    }
    throw Error('Rasmni 2 MB gacha siqib bo‘lmadi. Boshqa rasm tanlang.');
  }finally{URL.revokeObjectURL(url)}
}

function requestCoverCompression(input,file){
  const popup=document.createElement('dialog');
  popup.className='cover-consent';
  popup.setAttribute('aria-labelledby','cover-consent-title');
  popup.innerHTML=`
    <h2 id="cover-consent-title">Rasmni siqishga ruxsat berasizmi?</h2>
    <p>${e(file.name)} · ${(file.size/1048576).toFixed(1)} MB</p>
    <p>Rasmni 2 MB gacha kichraytiramiz. Sifati biroz pasayishi mumkin.
      ${['image/gif','image/webp','image/png'].includes(file.type)?'Animatsiyali rasm bitta kadrga aylanadi.':''}</p>
    <p role="status" hidden></p>
    <div class="buttons">
      <button type="button" class="btn ghost" data-cancel autofocus>Bekor qilish</button>
      <button type="button" class="btn" data-compress>Siqish va tanlash</button>
    </div>`;
  const status=popup.querySelector('[role="status"]');
  const confirmButton=popup.querySelector('[data-compress]');
  popup.querySelector('[data-cancel]').onclick=()=>popup.close();
  popup.addEventListener('keydown',event=>{
    if(event.key==='Escape')event.stopPropagation();
  });
  popup.addEventListener('close',()=>popup.remove(),{once:true});
  confirmButton.onclick=async()=>{
    confirmButton.disabled=true;
    status.hidden=false;
    status.textContent='Rasm siqilmoqda…';
    try{
      const compressed=await compressModCover(file);
      if(!popup.open)return;
      if(input.isConnected){
        setModCover(input,compressed);
        input.dispatchEvent(new Event('change',{bubbles:true}));
      }
      popup.close();
    }catch(error){
      if(!popup.open)return;
      status.textContent='Rasmni siqib bo‘lmadi. Boshqa rasm tanlang.';
      confirmButton.disabled=false;
    }
  };
  document.body.append(popup);
  popup.showModal();
}

document.addEventListener('change',event=>{
  const input=event.target;
  if(!input.matches('#modForm input[type="file"]'))return;
  const file=input.files?.[0];
  if(input.name==='image'){
    if(file?.size>MOD_UPLOAD_LIMIT){
      setModCover(input,acceptedCovers.get(input));
      event.stopImmediatePropagation();
      if(['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){
        requestCoverCompression(input,file);
      }else toast('JPEG, PNG, WebP yoki GIF rasm tanlang.');
    }else if(file)acceptedCovers.set(input,file);
    else acceptedCovers.delete(input);
  }else if(file?.size>MOD_UPLOAD_LIMIT){
    input.value='';
    toast(file.name+': 2 MB dan katta fayl. Kichikroq fayl tanlang.');
    event.stopImmediatePropagation();
  }
},true);

/* Unfinished mod drafts stay in browser IndexedDB until the owner deletes them. */
const MW_DRAFT_DB='mw-mod-drafts-v1';
let mwDraftOpen=null, mwDraftTimer=null, mwDraftRestoring=false;
function mwDraftDatabase(){
  if(!('indexedDB' in window))return Promise.reject(Error('Brauzer fayllarni saqlashni qo‘llamaydi'));
  if(!mwDraftOpen)mwDraftOpen=new Promise((resolve,reject)=>{
    const request=indexedDB.open(MW_DRAFT_DB,1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains('drafts'))db.createObjectStore('drafts',{keyPath:'key'});
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error)
  }).catch(error=>{mwDraftOpen=null;throw error});
  return mwDraftOpen
}
async function mwDraftTx(mode,operation){
  const db=await mwDraftDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('drafts',mode),store=tx.objectStore('drafts');
    const request=operation(store);
    let value;
    request.onsuccess=()=>{value=request.result};
    tx.oncomplete=()=>resolve(value);
    tx.onerror=()=>reject(tx.error||Error('Qoralama saqlanmadi'));
    tx.onabort=()=>reject(tx.error||Error('Qoralama saqlanmadi'))
  })
}
function mwDraftKey(id){return S.u?.id+':'+id}
async function mwDraftRead(id){return mwDraftTx('readonly',store=>store.get(mwDraftKey(id)))}
async function mwDraftList(){
  const rows=await mwDraftTx('readonly',store=>store.getAll());
  return rows.filter(row=>row.owner===S.u?.id).sort((a,b)=>b.updated-a.updated)
}
async function mwDraftDelete(id){return mwDraftTx('readwrite',store=>store.delete(mwDraftKey(id)))}
function mwDraftActive(form){return form&&form.id==='modForm'&&form.dataset.admin!=='true'&&!form.dataset.id&&form.dataset.draftId}
async function mwDraftSave(form){
  if(!mwDraftActive(form)||mwDraftRestoring||!S.u)return;
  const previous=await mwDraftRead(form.dataset.draftId);
  const fields={},langs={};
  for(const [name,value] of new FormData(form).entries()){
    if(name==='image'||name==='file')continue;
    fields[name]=String(value)
  }
  for(const lang of ['uz','ru','en'])
    langs[lang]=form.querySelector('[data-mod-lang="'+lang+'"]')?.getAttribute('aria-pressed')==='true';
  const image=form.querySelector('[name="image"]')?.files?.[0];
  const file=form.querySelector('[name="file"]')?.files?.[0];
  const row={
    key:mwDraftKey(form.dataset.draftId),owner:S.u.id,id:form.dataset.draftId,
    updated:Date.now(),fields,langs,
    image:image||previous?.image||null,
    file:file||previous?.file||null,
    cover_path:form.dataset.coverPath??previous?.cover_path??'',
    file_path:form.dataset.filePath??previous?.file_path??'',
    state:form.dataset.draftState||'draft'
  };
  await mwDraftTx('readwrite',store=>store.put(row));
  return row
}
function mwDraftSchedule(form){
  if(!mwDraftActive(form)||mwDraftRestoring)return;
  clearTimeout(mwDraftTimer);
  mwDraftTimer=setTimeout(()=>{
    mwDraftSave(form).catch(error=>toast('Qoralama saqlanmadi: '+error.message))
  },350)
}
function mwDraftFilePreview(input,file){
  if(!input||!file)return;
  const label=document.getElementById('pick-label-'+input.name);
  if(label)label.textContent=file.name;
  const tile=input.closest('.mw-upload-tile');
  const small=tile?.querySelector('.mw-upload-details small');
  if(small)small.textContent='Saqlangan · '+Math.max(1,Math.ceil(file.size/1024))+' KB';
  const img=tile?.querySelector('.mw-upload-preview');
  if(img&&file.type.startsWith('image/')){
    const url=URL.createObjectURL(file);
    img.onload=()=>URL.revokeObjectURL(url);
    img.src=url;img.hidden=false
  }
}
async function mwDraftRestore(form,id){
  const row=await mwDraftRead(id);
  if(!row||!form.isConnected||row.owner!==S.u?.id)return;
  mwDraftRestoring=true;
  try{
    form.dataset.coverPath=row.cover_path||'';
    form.dataset.filePath=row.file_path||'';
    form.dataset.draftState='draft';
    for(const lang of ['uz','ru','en']){
      const chosen=Boolean(row.langs?.[lang]);
      const button=form.querySelector('[data-mod-lang="'+lang+'"]');
      const section=form.querySelector('[data-mod-lang-section="'+lang+'"]');
      if(button){button.setAttribute('aria-pressed',String(chosen));button.classList.toggle('on',chosen)}
      if(section){
        section.hidden=!chosen;
        section.querySelectorAll('input,textarea').forEach(field=>{
          field.disabled=!chosen;field.required=chosen
        })
      }
    }
    for(const [name,value] of Object.entries(row.fields||{})){
      const target=form.elements.namedItem(name);
      if(target&&'value' in target)target.value=value
    }
    for(const kind of ['category','version']){
      const input=form.querySelector('[name="'+kind+'"]');
      const label=input?.closest('.mw-mod-choice-field')?.querySelector('.mw-mod-choice-text');
      if(label)label.textContent=kind==='category'?categoryName(input.value):input.value
    }
    for(const kind of ['image','file']){
      const input=form.querySelector('[name="'+kind+'"]');
      if(input&&row[kind]){
        const transfer=new DataTransfer();
        transfer.items.add(row[kind]);input.files=transfer.files;
        if(kind==='image')acceptedCovers.set(input,row[kind]);
        mwDraftFilePreview(input,row[kind])
      }
    }
    if(row.cover_path||row.file_path){
      modUploadProgress(form,0,'Saqlangan qoralama','Avval yuborilgan fayllar qayta yuborilmaydi. Davom ettirishni bosing.');
    }
  }finally{mwDraftRestoring=false}
}
async function mwDraftRenderList(){
  if(!S.u)return;
  const target=document.getElementById('mwSavedModDrafts');
  if(!target)return;
  try{
    const drafts=await mwDraftList();
    if(!target.isConnected)return;
    target.innerHTML='<div class="mw-draft-heading"><strong>Saqlangan modlar ('+drafts.length+')</strong>'+
      '<button type="button" class="btn small ghost" data-new-draft>+ Yangi mod</button></div>'+
      (drafts.length?drafts.map(d=>{
        const name=d.fields?.title_uz||d.fields?.title_en||d.fields?.title_ru||'Nomsiz mod';
        return '<div class="mw-draft-row"><button type="button" class="linkbtn" data-open-draft="'+e(d.id)+'">'+
          e(name)+' <small>· '+(d.state==='uploading'?'Yuklash tugallanmagan':'Saqlangan')+'</small></button>'+
          '<button type="button" class="btn small danger" data-delete-draft="'+e(d.id)+'">O‘chirish</button></div>'
      }).join(''):'<p class="muted mini">Hali qoralama yo‘q.</p>')
  }catch(error){
    target.textContent='Qoralamalarni ochib bo‘lmadi: '+error.message
  }
}
async function mwDraftOpenForm(id){
  const form=document.getElementById('modForm');
  if(!form||!S.u)return;
  if(mwDraftActive(form)){
    clearTimeout(mwDraftTimer);
    await mwDraftSave(form);
  }
  const holder=document.getElementById('mwModDraftForm');
  if(!holder)return;
  holder.innerHTML=modFields();
  const next=holder.querySelector('#modForm');
  next.dataset.draftId=id;
  await mwDraftRestore(next,id);
}
function mwDraftStart(){
  const form=document.getElementById('modForm');
  if(!form||!S.u||form.dataset.draftId)return;
  mwDraftList().then(async drafts=>{
    if(!form.isConnected||form.dataset.draftId)return;
    const id=drafts[0]?.id||crypto.randomUUID();
    form.dataset.draftId=id;
    if(drafts.length)await mwDraftRestore(form,id);
  }).catch(error=>toast('Qoralamalar uchun xotira ochilmadi: '+error.message))
}
document.addEventListener('input',event=>{
  const form=event.target.closest?.('#modForm');
  if(form)mwDraftSchedule(form)
});
document.addEventListener('change',event=>{
  const form=event.target.closest?.('#modForm');
  if(!form)return;
  if(event.target.matches('input[type="file"]')){
    if(event.target.name==='image')form.dataset.coverPath='';
    if(event.target.name==='file'&&mwDraftActive(form))form.dataset.filePath='';
  }
  mwDraftSchedule(form)
});
document.addEventListener('click',async event=>{
  const open=event.target.closest?.('[data-open-draft]');
  const remove=event.target.closest?.('[data-delete-draft]');
  const fresh=event.target.closest?.('[data-new-draft]');
  if(open){
    await mwDraftOpenForm(open.dataset.openDraft);
    mwDraftRenderList()
  }else if(remove){
    if(!await mwConfirm('Bu saqlangan mod qoralamasini o‘chirasizmi?'))return;
    await mwDraftDelete(remove.dataset.deleteDraft);
    const form=document.getElementById('modForm');
    if(form?.dataset.draftId===remove.dataset.deleteDraft){
      form.dataset.draftId='';
      await mwDraftOpenForm(crypto.randomUUID())
    }
    mwDraftRenderList()
  }else if(fresh){
    await mwDraftOpenForm(crypto.randomUUID());
    mwDraftRenderList()
  }
});
window.addEventListener('pagehide',()=>{
  clearTimeout(mwDraftTimer);
  const form=document.getElementById('modForm');
  if(mwDraftActive(form))mwDraftSave(form).catch(console.warn)
});

function create(){
  if(!requireUser()){
    $('#app').innerHTML=blank();
    return
  }
  $('#app').innerHTML=`
    <div class="banner">
      <h2>${ico('upload',26)} ${t('addMod')}</h2>
      <div id="mwModDraftForm">${modFields()}</div>
    </div>`;
  mwDraftStart()
}

function modUploadProgress(form,percent,stage,hint){
  const box=form.querySelector('.mw-mod-upload-progress');
  if(!box)return;
  box.hidden=false;
  const value=Math.min(100,Math.max(0,Math.floor(percent)));
  box.querySelector('progress').value=value;
  box.querySelector('[data-upload-percent]').textContent=value+'%';
  box.querySelector('[data-upload-stage]').textContent=stage;
  box.querySelector('[data-upload-hint]').textContent=hint||'Iltimos, sahifani yopmang.';
  const submit=form.querySelector('.mw-mod-submit');
  if(submit&&submit.disabled)submit.textContent=stage+' '+value+'%';
}
function modUploadReset(form){
  const box=form.querySelector('.mw-mod-upload-progress');
  if(box)box.hidden=true;
  const button=form.querySelector('.mw-mod-submit');
  if(button)button.textContent=form.dataset.admin==='true'?'O‘zgarishlarni saqlash':'Yuborish';
}
// XHR provides actual transfer byte progress; the final 5% is reserved for database confirmation.
async function modUploadWithProgress(bucket,file,onProgress){
  if(!file?.size)throw Error('Fayl tanlanmagan');
  if(file.size>2097152)throw Error('Fayl 2 MB dan katta');
  const ext=bucket==='covers'?
    ({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[file.type]):
    file.name.split('.').pop().toLowerCase();
  if(bucket==='covers'&&!ext)throw Error('Rasm turi noto‘g‘ri');
  if(bucket==='mod-files'&&!['zip','jar','mcpack','mcaddon','mcworld','rar','7z'].includes(ext))
    throw Error('Noto‘g‘ri mod fayl turi');
  const sessionResult=await DB.auth.getSession();
  if(sessionResult.error)throw sessionResult.error;
  const token=sessionResult.data?.session?.access_token;
  if(!token)throw Error('Sessiya tugagan. Qayta kiring.');
  const path=S.u.id+'/'+crypto.randomUUID()+'.'+ext;
  const endpoint='https://ruovdgyfcucspffrvijh.supabase.co/storage/v1/object/'+
    encodeURIComponent(bucket)+'/'+path.split('/').map(encodeURIComponent).join('/');
  return await new Promise((resolve,reject)=>{
    const request=new XMLHttpRequest();
    request.open('POST',endpoint,true);
    request.timeout=60000;
    request.setRequestHeader('Authorization','Bearer '+token);
    request.setRequestHeader('apikey','sb_publishable_L3WnUsSn6GBh16nqZTxisQ_eJu8uIrw');
    request.setRequestHeader('Content-Type',file.type||'application/octet-stream');
    request.setRequestHeader('x-upsert','false');
    request.upload.onprogress=event=>{
      if(event.lengthComputable)onProgress(Math.min(file.size,event.loaded),file.size)
    };
    request.onerror=()=>reject(Error('Internet aloqasi uzildi. Qayta tekshiring.'));
    request.ontimeout=()=>reject(Error('Server 60 soniya ichida javob bermadi. Internetni tekshiring.'));
    request.onload=()=>{
      if(request.status>=200&&request.status<300){onProgress(file.size,file.size);resolve(path);return}
      let message='';
      try{
        const body=JSON.parse(request.responseText||'{}');
        message=body.message||body.error||body.msg||''
      }catch(error){}
      reject(new Error(message || ('Fayl serverga yuklanmadi (HTTP ' + request.status + ').')))
    };
    request.send(file)
  })
}
async function modDbWithTimeout(promise){
  let timeoutId;
  try{
    return await Promise.race([promise,new Promise((_,reject)=>{
      timeoutId=setTimeout(()=>reject(Error('Server javobi kechikdi. Qayta yuborishdan oldin profilingizda mod bor-yo‘qligini tekshiring.')),35000)
    })])
  }finally{clearTimeout(timeoutId)}
}

async function saveMod(f){
  if(mwDraftActive(f)){
    clearTimeout(mwDraftTimer);
    f.dataset.draftState='uploading';
    await mwDraftSave(f);
  }
  modUploadProgress(f,0,'Yuborilmoqda...','Ma’lumotlar tekshirilmoqda.');
  if(!requireUser())return;
  const adminEdit=f.dataset.admin==='true';
  const adminDirect=S.me?.is_admin===true&&S.me.username==='admin';
  if(adminEdit && (!S.me?.is_admin||S.me.username!=='admin'))
    throw Error('Faqat admin tahrirlay oladi');
  let x=new FormData(f),id=f.dataset.id,m=null;
  if(id){
    let query=DB.from('mods').select('*').eq('id',id);
    if(!adminEdit)query=query.eq('author_id',S.u.id);
    m=check(await query.single());

  }
  let image=x.get('image'),file=x.get('file');
  const maxModBytes=2097152;
  if(image?.size>maxModBytes||file?.size>maxModBytes)
    throw Error('Rasm va mod fayli 2 MB dan oshmasligi kerak');
  const titles={},descs={};
  for(const lang of ['uz','ru','en']){
    const section=f.querySelector('[data-mod-lang-section="'+lang+'"]');
    if(!section||section.hidden)continue;
    const rawTitle=String(x.get('title_'+lang)||''),rawDesc=String(x.get('description_'+lang)||'');
    if(rawTitle.length>80||rawDesc.length>380)throw Error(lang.toUpperCase()+': nom 80, tavsif 380 belgidan oshmasligi kerak (bo‘sh joylar ham hisoblanadi)');
    titles[lang]=rawTitle.trim();
    descs[lang]=String(x.get('description_'+lang)||'').trim();
    if(titles[lang].length<3||descs[lang].length<10)
      throw Error(lang.toUpperCase()+': mod nomi yoki tavsifi juda qisqa');
  }
  const primary=['uz','ru','en'].find(lang=>titles[lang]);
  if(!primary)throw Error('Kamida bitta tilni tanlang va to‘ldiring');
  let cover_path=f.dataset.coverPath||(!image?.size?m?.cover_path:'')||'',file_path=f.dataset.filePath||(!file?.size?m?.file_path:'')||'';
  const bytesTotal=(image?.size||0)+(file?.size||0);
  let bytesDone=0;
  const showTransfer=(loaded,total,label)=>{
    const percent=bytesTotal?95*(bytesDone+loaded)/bytesTotal:95;
    modUploadProgress(f,Math.min(95,percent),label,'Yuborilmoqda... Iltimos, kuting.');
  };
  if(image?.size&&!cover_path){
    modUploadProgress(f,0,'Rasm yuklanmoqda...','Yuborilmoqda... Iltimos, kuting.');
    cover_path=await modUploadWithProgress('covers',image,(loaded,total)=>showTransfer(loaded,total,'Rasm yuklanmoqda...'));
    f.dataset.coverPath=cover_path;
    bytesDone+=image.size;
    if(mwDraftActive(f))await mwDraftSave(f);
  }else if(image?.size){bytesDone+=image.size}
  if(file?.size&&!file_path){
    modUploadProgress(f,bytesTotal?95*bytesDone/bytesTotal:0,'Fayl yuklanmoqda...','Yuborilmoqda... Iltimos, kuting.');
    file_path=await modUploadWithProgress('mod-files',file,(loaded,total)=>showTransfer(loaded,total,'Fayl yuklanmoqda...'));
    f.dataset.filePath=file_path;
    bytesDone+=file.size;
    if(mwDraftActive(f))await mwDraftSave(f);
  }else if(file?.size){bytesDone+=file.size}
  if(!cover_path||!file_path)throw Error('Rasm va fayl kerak');
  modUploadProgress(f,99,adminDirect?'Saqlanmoqda...':'Adminga yuborilmoqda...','Fayllar yuklandi. Server javobi kutilmoqda.');
  let data={
    title:titles[primary],description:descs[primary],
    title_uz:titles.uz||null,description_uz:descs.uz||null,
    title_ru:titles.ru||null,description_ru:descs.ru||null,
    title_en:titles.en||null,description_en:descs.en||null,
    category:x.get('category'),game_version:x.get('version'),
    cover_path,file_path
  };
  if(m){
    if(adminDirect)data.status='approved';
    let query=DB.from('mods').update(data).eq('id',id);
    if(!adminEdit)query=query.eq('author_id',S.u.id);
    const updated=check(await modDbWithTimeout(query.select('id')));
    if(!updated?.length)throw Error('Mod yangilanmadi. Sahifani qayta oching');
  }else{
    // A previous request may have succeeded just before a reload or timeout.
    // Do not create the same mod twice when the owner resumes this saved draft.
    const previous=check(await modDbWithTimeout(DB.from('mods')
      .select('id').eq('author_id',S.u.id).eq('file_path',file_path).limit(1)));
    if(!previous?.length){
      check(await modDbWithTimeout(DB.from('mods').insert({...data,author_id:S.u.id,status:adminDirect?'approved':'pending'})));
    }
  }
  modUploadProgress(f,100,adminDirect?'Saqlandi!':'Adminga yuborildi!','Yuklash yakunlandi.');
  if(mwDraftActive(f)){
    clearTimeout(mwDraftTimer);
    await mwDraftDelete(f.dataset.draftId);
  }
  toast(adminDirect?'Mod saqlandi va e’lon qilindi!':'Mod adminga tekshirish uchun yuborildi!');
  close();
  invalidateProfileData();feedLoadedAt=0;feedLoaded=false;
  mwSearchSeq++;mwSearchRows=null;mwSearchKey='';mwSearchLoading=false;
  try{localStorage.removeItem(FEED_CACHE_KEY);localStorage.removeItem('mw_public_feed_v4');}catch{}
  if(id){modCache.delete(id);S.feed=S.feed.filter(row=>row.id!==id);}
  if(id&&adminDirect){const fresh=check(await DB.from('mods').select('*').eq('id',id).single());cacheMod(fresh);S.feed.unshift(fresh);}
  if(S.page==='home'){if(S.query.trim())await mwRefreshSearch();else await home();}
  if(adminEdit){await openMod(id);}
  else await go('profile',S.u.id)
}
async function editMod(id){
  if(!requireUser())return;
  let m=check(await DB.from('mods').select('*')
    .eq('id',id).eq('author_id',S.u.id).single());
  dialog(t('edit'),modFields(m))
}
// Site-owned dialogs, separate from the current page or profile editor.
let mwQuestionQueue=Promise.resolve();
// Replace native select popups while preserving form values and change handlers.
function mwMountSiteSelects(root=document){
  const selector='select:not([multiple]):not([size])';
  for(const select of [...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])]){
    if(select.dataset.mwCustom==='1')continue;
    select.dataset.mwCustom='1';
    const button=document.createElement('button');button.type='button';button.className='mw-site-select';button.setAttribute('aria-haspopup','dialog');
    const sync=()=>{button.innerHTML='<span>'+e(select.selectedOptions[0]?.textContent||'Tanlash')+'</span>'+ico('back',18);button.disabled=select.disabled;};
    sync();select.hidden=true;select.setAttribute('tabindex','-1');select.after(button);
    select.addEventListener('change',sync);
    button.addEventListener('click',()=>{
      const modal=document.createElement('dialog');modal.className='mw-question mw-site-select-dialog';modal.setAttribute('aria-label',select.id==='language'?t('language'):'Tanlash');
      const title=select.id==='language'?t('language'):select.closest('.formgroup')?.querySelector('label')?.textContent||'Tanlash';
      modal.innerHTML='<div class="mw-question-form"><header><strong>'+e(title)+'</strong><button type="button" class="mw-question-close" aria-label="Yopish">'+ico('x',20)+'</button></header><div class="mw-site-select-list">'+Array.from(select.options).map((o,i)=>'<button type="button" data-option-index="'+i+'" class="mw-site-select-option'+(o.selected?' selected':'')+'" '+(o.disabled?'disabled':'')+'><span>'+e(o.textContent)+'</span>'+(o.selected?ico('check',20):'')+'</button>').join('')+'</div></div>';
      const closePicker=()=>{if(modal.open)modal.close();modal.remove();if(button.isConnected)button.focus({preventScroll:true});};
      modal.addEventListener('cancel',ev=>{ev.preventDefault();closePicker();});
      modal.addEventListener('close',()=>modal.remove());
      modal.addEventListener('keydown',ev=>{if(ev.key==='Escape')ev.stopPropagation();});
      modal.addEventListener('click',ev=>{
        const option=ev.target.closest('[data-option-index]');
        if(option){const index=Number(option.dataset.optionIndex);if(select.options[index]?.disabled)return;const changed=select.selectedIndex!==index;select.selectedIndex=index;sync();closePicker();if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));}
        else if(ev.target===modal||ev.target.closest('.mw-question-close'))closePicker();
      });
      document.body.append(modal);modal.showModal();modal.querySelector('.selected')?.focus();
    });
  }
}
new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)mwMountSiteSelects(node);}).observe(document.body,{childList:true,subtree:true});
mwMountSiteSelects();
function mwQuestion(message,options={}){
  const run=()=>new Promise(resolve=>{
    const prior=document.activeElement;
    const modal=document.createElement('dialog');
    modal.className='mw-question';
    modal.setAttribute('aria-labelledby','mwQuestionTitle');
    modal.setAttribute('aria-describedby','mwQuestionText');
    const inputMode=options.input===true;
    const title=options.title||(inputMode?'Ma’lumot kiriting':'Tasdiqlash');
    modal.innerHTML='<form class="mw-question-form"><header><span class="mw-question-icon">'+ico(options.danger?'trash':'info',22)+'</span><strong id="mwQuestionTitle">'+e(title)+'</strong><button type="button" class="mw-question-close" aria-label="Yopish">'+ico('x',20)+'</button></header><p id="mwQuestionText">'+e(String(message))+'</p>'+(inputMode?'<textarea class="field mw-question-input" rows="3" aria-label="'+e(title)+'"></textarea>':'')+'<footer><button type="button" class="mw-question-cancel">'+e(t('cancel'))+'</button><button type="submit" class="mw-question-ok'+(options.danger?' is-danger':'')+'">'+e(options.ok||'Tasdiqlash')+'</button></footer></form>';
    const input=modal.querySelector('textarea');if(input)input.value=String(options.initial??'');
    let settled=false;
    const finish=value=>{if(settled)return;settled=true;modal.close();modal.remove();if(prior?.isConnected)prior.focus({preventScroll:true});resolve(value)};
    const cancel=()=>finish(inputMode?null:false);
    modal.addEventListener('cancel',ev=>{ev.preventDefault();cancel()});
    modal.addEventListener('close',cancel);
    modal.addEventListener('click',ev=>{if(ev.target===modal||ev.target.closest('.mw-question-close,.mw-question-cancel'))cancel()});
    modal.addEventListener('submit',ev=>{ev.preventDefault();ev.stopImmediatePropagation();finish(inputMode?input.value:true)});
    modal.addEventListener('keydown',ev=>{if(ev.key==='Escape')ev.stopPropagation()});
    document.body.appendChild(modal);modal.showModal();(input||modal.querySelector('.mw-question-cancel')).focus({preventScroll:true});
  });
  const result=mwQuestionQueue.then(run,run);mwQuestionQueue=result.catch(()=>{});return result;
}
function mwConfirm(message,options={}){return mwQuestion(message,{danger:/o‘chir|o'chir|chiqar/i.test(message),...options})}
function mwPrompt(message,initial=''){return mwQuestion(message,{input:true,initial,ok:'Saqlash'})}
function confirmModDeletion(id,name){
  return mwConfirm('«'+name+'» modini butunlay o‘chirishni tasdiqlaysizmi? Bu amalni ortga qaytarib bo‘lmaydi.',{title:'Modni o‘chirish',danger:true,ok:'O‘chirish'});
}
const modDeletePending=new Set();
async function removeMod(id){
  if(!requireUser()||modDeletePending.has(id))return;
  const uid=S.u.id;
  modDeletePending.add(id);
  try{
    const m=check(await DB.from('mods').select('id,title').eq('id',id).eq('author_id',uid).single());
    if(S.u?.id!==uid)return;
    if(!await confirmModDeletion(id,m.title||'Mod')||S.u?.id!==uid)return;
    const deleted=check(await DB.from('mods').delete().eq('id',id).eq('author_id',uid).select('id'));
    if(!deleted?.length)throw Error('Mod o‘chirilmadi');
    modCache.delete(id);
    invalidateProfileData();feedLoadedAt=0;feedLoaded=false;
    S.feed=S.feed.filter(m=>m.id!==id);
    try{localStorage.removeItem('mw_profile_cache_v5:'+uid+':'+uid+':'+S.lang)}catch{}
    close();
    toast('Mod o‘chirildi');
    await go('profile',uid);
  }finally{modDeletePending.delete(id)}
}

const modCache=new Map();
const modOpenPending=new Map();
let activeModId=null,modalGeneration=0;
function getCachedMod(id){
  const item=modCache.get(id)||S.feed?.find(m=>m.id===id);
  return item||null;
}
function cacheMod(m){
  if(m?.id){modCache.set(m.id,m);while(modCache.size>180)modCache.delete(modCache.keys().next().value);}
  return m;
}
function modSkeleton(id){
  dialog('Mod ochilmoqda',`<div class="mod-loading">
    <div class="skeleton-art"></div>
    <p>Mod yuklanmoqda...</p>
  </div>`);
  activeModId=id;
}
async function getMod(id){
  const cached=getCachedMod(id);
  // Refresh current metadata from the database rather than trusting an old title.
  if(modOpenPending.has(id))return modOpenPending.get(id);
  const load=(async()=>{
    const result=await DB.from('mods')
      .select('id,shares_count,author_id,title,description,category,game_version,cover_path,status,likes_count,downloads_count,saves_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
      .eq('id',id).single();
    return cacheMod(check(result));
  })().finally(()=>modOpenPending.delete(id));
  modOpenPending.set(id,load);
  return load;
}
let shareModData=null;
async function modShare(id){
 const m=await getMod(id);shareModData=m;
 dialog('Ulashish',`<div class="mw-share-id"><b title="${e(localModTitle(m))}">${mwMarquee(localModTitle(m))}</b></div><input id="shareSearch" class="field" placeholder="Chatlarni qidiring..."><div id="sharePeers" class="mw-share-grid"><p class="muted">Yuklanmoqda...</p></div><div class="mw-share-compose" hidden><textarea id="shareNote" class="field" rows="2" maxlength="1000" placeholder="Xabar yozing..."></textarea><button class="btn mw-share-send" data-act="shareSend" disabled>Yuborish</button></div><div class="mw-share-tools"><button data-act="shareSave" data-id="${e(id)}" class="${S.savedIds?.has(id)?'selected':''}"><span>${ico('bookmark',23)}</span>Saqlash</button><button data-act="reportMod" data-id="${e(id)}"><span>${ico('flag',23)}</span>Shikoyat</button></div>`);
 const uid=S.u?.id,box=$('#sharePeers');if(!uid){box.innerHTML=btn('auth',t('login'));return}
 const r=await DB.from('messages').select('sender_id,recipient_id').or('sender_id.eq.'+uid+',recipient_id.eq.'+uid).order('created_at',{ascending:false}).limit(150);check(r);
 const ids=[...new Set(r.data.map(x=>x.sender_id===uid?x.recipient_id:x.sender_id))].filter(x=>x!==uid);
 const people=await users(ids);if(!box.isConnected||S.u?.id!==uid)return;
 box.innerHTML=ids.map(pid=>{const p=people[pid];return p?`<button class="mw-share-peer" data-act="sharePeer" data-id="${e(pid)}" aria-pressed="false" data-search="${e((p.display_name||'')+' '+p.username)}"><span class="mw-share-avatar">${avatar(p,true)}<span class="mw-share-check">${ico("check",15)}</span></span><b class="mw-share-name"><span>${e(p.display_name||p.username)}</span>${tick(p)}</b></button>`:''}).join('')||blank();
 $('#shareSearch').addEventListener('input',ev=>{const q=ev.target.value.toLowerCase();box.querySelectorAll('[data-search]').forEach(el=>el.hidden=!el.dataset.search.toLowerCase().includes(q))});
}
async function sendSharedMod(button){
 if(!requireUser()||button.disabled||!shareModData)return;
 const ids=[...document.querySelectorAll('#sharePeers .selected')].map(x=>x.dataset.id);
 if(!ids.length){toast('Chatni tanlang');return}
 const m=shareModData;button.disabled=true;
 try{const total=check(await DB.rpc('mw_share_mod',{p_mod:m.id,p_recipients:ids,p_note:$('#shareNote')?.value.trim()||''}));m.shares_count=total;cacheMod(m);toast('Yuborildi');await openMod(m.id)}finally{button.disabled=false}
}
function renderModAuthor(p){
 const box=$('#modAuthor');if(!box||!p)return;
 box.innerHTML=avatar(p)+modAuthorLink(p)+(S.u?.id===p.id?'':`<button class="mw-follow-back mw-mod-follow" data-act="socialFollow" data-id="${e(p.id)}" aria-pressed="false">Obuna bo‘lish</button>`);
 requestAnimationFrame(()=>mountMarquees());
 const uid=S.u?.id;if(!uid||uid===p.id)return;
 const b=box.querySelector('.mw-mod-follow');b.disabled=true;
 DB.from('follows').select('following_id').eq('follower_id',uid).eq('following_id',p.id).maybeSingle().then(r=>{
 if(!b.isConnected||S.u?.id!==uid)return;if(!r.error){b.classList.toggle('following',!!r.data);b.setAttribute('aria-pressed',String(!!r.data));b.textContent=r.data?'Obunani olish':'Obuna bo‘lish'}b.disabled=false;
 }).catch(()=>{b.disabled=false});
}
function renderMod(m){
  const isApproved=m.status==='approved';
  const telegram=Boolean(telegramApp());
  const downloadLabel=telegram?'Telegramga yuborish':'Yuklab olish';
  dialog(localModTitle(m),`
    <section class="mod-detail" data-mod-id="${e(m.id)}">
      <div class="mod-hero-art">
        <div class="mod-image-wrap">
        ${cover(m.cover_path)?`<img loading="eager" decoding="async" src="${e(cover(m.cover_path))}" alt="">`:ico('package',66)}
        </div>
      </div>
      <div class="mod-headline mw-mod-meta-only">
        <span class="status">${e(m.game_version)} · ${e(categoryName(m.category))}</span>
        <span class="mod-view-stat">${ico('eye',17)} <span data-mod-view-count>${count(m.views_count)}</span></span>
      </div>
      <div class="mw-mod-desc-box"><p class="wrap mod-description mw-clamped-desc">${e(localModDesc(m))}</p><button type="button" class="mw-desc-more" aria-expanded="false" hidden>Yana</button></div>
      <div class="mod-author-row">
        <div id="modAuthor" class="mod-author"></div>
        ${isApproved?`<div class="mod-secondary-actions">
        <button type="button" class="mod-icon-action mod-like" data-act="like" data-id="${e(m.id)}"
          data-mod-toggle="like" aria-label="Yoqtirish" aria-pressed="false">
          ${ico('heart',24)}<span data-like-count="${e(m.id)}">${count(m.likes_count)}</span>
        </button>
          <button type="button" class="mod-icon-action" data-act="modShare" data-id="${e(m.id)}" aria-label="Ulashish" title="Ulashish"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/></svg><span class="mw-share-count">${count(m.shares_count)}</span></button>
        </div>`:''}
      </div>
      ${isApproved?`
        <div class="mod-download-panel">
          <button type="button" class="btn mod-download" data-act="download" data-id="${e(m.id)}">
            ${ico(telegram?'send':'download',21)} <span>${downloadLabel} · ${count(m.downloads_count)}</span>
          </button>
          <div class="mod-download-progress" hidden>
            <progress max="100" value="0" aria-label="Yuklash jarayoni"></progress>
            <p role="status"></p>
          </div>
        </div>
        ${window.MW3?.modTools(m.id)||''}
        <details class="mw25-history"><summary>${ico("clock",18)} Yangilanishlar tarixi</summary><div id="mw25History" data-id="${e(m.id)}">Yuklanmoqda...</div></details><div id="mw24Rating" data-id="${e(m.id)}"><p class="muted">Baholar yuklanmoqda...</p></div>
        <div class="mod-comments-head">
          <h3>${ico('chat',20)} ${t('comments')} (${count(m.comments_count)})</h3>
        </div>
        <div id="commentList" data-mod="${e(m.id)}" class="mod-comment-list">
          <p class="muted">Izohlar yuklanmoqda...</p></div>
        ${S.u?`<form id="commentForm" data-id="${e(m.id)}" class="row">
          <input class="field" style="flex:1" name="body" maxlength="1000"
            placeholder="${t('message')}" required>
          <button class="btn">${t('send')}</button>
        </form>`:btn('auth',t('login'))}
      `:'<div class="note mod-review-message">Mod tekshiruvda. Tasdiqlangach yuklab olish mumkin.</div>'}
      ${S.me?.is_admin===true&&S.me.username==='admin'?`<div class="buttons">${btn('adminEditMod','Tahrirlash',m.id,'ghost')}</div>`:''}
      <p class="mini muted">Fayllarni faqat ishonchli manbadan yuklab oling.</p>
    </section>`);
  activeModId=m.id;
  const known=knownProfiles.get(m.author_id)?.p||S.cache?.[m.author_id];
  if(known){
    const author=$('#modAuthor');
    if(author)renderModAuthor(known);
  }
}
async function updateModToggleStates(id){
  if(activeModId!==id||!S.u)return;
  const [likes,saves]=await Promise.all([
    DB.from('mod_likes').select('mod_id').eq('mod_id',id)
      .eq('user_id',S.u.id).maybeSingle(),
    DB.from('mod_saves').select('mod_id').eq('mod_id',id)
      .eq('user_id',S.u.id).maybeSingle()
  ]);
  if(activeModId!==id||!$('#overlay .mod-detail'))return;
  if(!likes.error){
    const button=$('#overlay [data-mod-toggle="like"]');
    if(button)button.setAttribute('aria-pressed',String(!!likes.data));
  }
  if(!saves.error){
    const button=$('#overlay [data-mod-toggle="save"]');
    if(button)button.setAttribute('aria-pressed',String(!!saves.data));
  }
}
async function registerModView(id){
  if(!S.u)return;
  const storageKey='mw_view_'+S.u.id+'_'+id;
  try{if(sessionStorage.getItem(storageKey))return}catch{}
  const r=await DB.rpc('register_mod_view',{p_mod:id});
  if(r.error){console.warn('Mod views:',r.error);return}
  try{sessionStorage.setItem(storageKey,'1')}catch{}
  const m=getCachedMod(id);
  if(m)m.views_count=r.data;
  document.querySelectorAll('[data-view-count]').forEach(node=>{
    if(node.dataset.viewCount===id)node.textContent=count(r.data);
  });
  if(activeModId===id){
    const el=$('[data-mod-view-count]');if(el)el.textContent=count(r.data);
  }
}
async function openMod(id){
  const cached=getCachedMod(id);
  const generation=++modalGeneration;
  if(cached?.title&&cached?.description)renderMod(cached);
  else modSkeleton(id);
  let m;
  try{
    m=await getMod(id);
  }catch(err){
    if(generation===modalGeneration && activeModId===id)
      dialog('Modni ochib bo‘lmadi',`<p>${e(err.message)}</p>
        <button class="btn" data-act="mod" data-id="${e(id)}">Qayta urinish</button>`);
    return;
  }
  if(generation!==modalGeneration||activeModId!==id||!$('#overlay').classList.contains('open'))return;
  if(!cached||!cached.description||['title','title_uz','title_ru','title_en','description','description_uz','description_ru','description_en','game_version','category','cover_path','status'].some(k=>cached[k]!==m[k]))renderMod(m);
  const author=$('#modAuthor');
  if(author){
    users([m.author_id],true).then(mp=>{
      if(activeModId===id&&$('#modAuthor')){
        const p=mp[m.author_id];
        if(p)renderModAuthor(p);
      }
    }).catch(console.warn);
  }
  if(m.status==='approved'){
    window.MWCommunity3?.record(m.id);
    window.MW3?.related(m).catch(console.warn);
    window.MW24?.history(id).catch(console.warn);
    window.MW24?.ratings(id).catch(()=>{const h=$('#mw24Rating');if(h?.dataset.id===id)h.textContent='Baholarni yuklab bo‘lmadi.';});
    registerModView(id).catch(console.warn);
    updateModToggleStates(id).catch(console.warn);
    comments(id).catch(err=>{
      const box=$('#commentList');
      if(activeModId===id&&box?.dataset.mod===id)
        box.innerHTML='<p class="muted">Izohlarni yuklab bo‘lmadi.</p>';
      console.warn(err);
    });
  }
}
const commentBusy=new Set();
async function comments(id){
  const box=$('#commentList');
  if(!box||box.dataset.mod!==id)return;
  const result=await DB.from('comments').select('id,author_id,body,created_at')
    .eq('mod_id',id).order('created_at',{ascending:false}).limit(35);
  check(result);
  if(activeModId!==id||!$('#commentList')||$('#commentList').dataset.mod!==id)return;
  const rows=result.data.slice().reverse();
  let names={},likes=[];
  const [namesData,likesData]=await Promise.all([
    rows.length?users(rows.map(c=>c.author_id)):Promise.resolve({}),
    rows.length?DB.from('comment_likes').select('comment_id,user_id')
      .in('comment_id',rows.map(c=>c.id)).limit(2000):Promise.resolve({data:[]})
  ]);
  names=namesData;
  if(!likesData.error)likes=likesData.data||[];
  if(activeModId!==id||!$('#commentList')||$('#commentList').dataset.mod!==id)return;
  const counts={};const own=new Set();
  for(const l of likes){
    counts[l.comment_id]=(counts[l.comment_id]||0)+1;
    if(l.user_id===S.u?.id)own.add(l.comment_id);
  }
  $('#commentList').innerHTML=rows.length?rows.map(c=>
    `<article class="item comment-card" data-comment-id="${e(c.id)}">
      <div class="row">${avatar(names[c.author_id])}
        ${miniUser(names[c.author_id])}
        <small class="muted">${when(c.created_at)}</small>
      </div>
      <p class="wrap">${e(c.body)}</p>
      <div class="comment-actions">
        <button class="comment-like ${own.has(c.id)?'liked':''}"
          data-act="commentLike" data-id="${e(c.id)}"
          aria-pressed="${own.has(c.id)}" ${S.u?'':'disabled'}>
          ${ico('heart',17)}
          <span>${count(counts[c.id]||0)}</span>
        </button>
        ${S.u?.id===c.author_id||S.me?.is_admin?
          btn('removeComment','O‘chirish',c.id,'danger'):''}
      </div>
    </article>`).join(''):blank();
  if(socialCommentTarget){const target=[...document.querySelectorAll('[data-comment-id]')].find(x=>x.dataset.commentId===socialCommentTarget);if(target){target.scrollIntoView({block:'center'});target.classList.add('mw-comment-highlight')}socialCommentTarget=null}
}
async function toggleCommentLike(id){
  if(!requireUser()||commentBusy.has(id))return;
  const button=document.querySelector('.comment-like[data-id="'+id+'"]');
  if(!button)return;
  commentBusy.add(id);button.disabled=true;
  const was=button.getAttribute('aria-pressed')==='true';
  const label=button.querySelector('span');
  const oldCount=Number(label?.textContent||0);
  button.setAttribute('aria-pressed',String(!was));
  button.classList.toggle('liked',!was);
  if(label)label.textContent=String(Math.max(0,oldCount+(was?-1:1)));
  try{
    const query=was?DB.from('comment_likes').delete()
      .eq('comment_id',id).eq('user_id',S.u.id):
      DB.from('comment_likes').insert({comment_id:id,user_id:S.u.id});
    check(await query);
  }catch(err){
    button.setAttribute('aria-pressed',String(was));
    button.classList.toggle('liked',was);
    if(label)label.textContent=String(oldCount);
    throw err;
  }finally{
    commentBusy.delete(id);if(button.isConnected)button.disabled=false;
  }
}
const modToggleLocks=new Set();
async function toggleTable(table,id,detail=true){
  if(!requireUser())return;
  const key=table+':'+id;
  if(modToggleLocks.has(key))return;
  modToggleLocks.add(key);
  const type=table==='mod_likes'?'like':'save';
  const btnEl=detail?document.querySelector('#overlay [data-mod-toggle="'+type+'"]'):null;
  const former=btnEl?.getAttribute('aria-pressed')==='true';
  if(btnEl){
    btnEl.disabled=true;
    btnEl.setAttribute('aria-pressed',String(!former));
  }
  try{
    const r=await DB.from(table).select('mod_id')
      .eq('mod_id',id).eq('user_id',S.u.id).maybeSingle();
    check(r);
    const current=!!r.data;
    check(current?
      await DB.from(table).delete().eq('mod_id',id).eq('user_id',S.u.id):
      await DB.from(table).insert({mod_id:id,user_id:S.u.id})
    );
    const m=getCachedMod(id);
    if(m){
      const field=type==='like'?'likes_count':'saves_count';
      m[field]=Math.max(0,(m[field]||0)+(current?-1:1));
      if(type==='like'){
        document.querySelectorAll('[data-like-count]').forEach(node=>{
          if(node.dataset.likeCount===String(id))node.textContent=count(m[field]);
        });
        clearScreenCache();
      }
    }
    if(table==='mod_saves'){
      if(current)S.savedIds?.delete(id);else S.savedIds?.add(id);
      // Do not rerender the grid while the modal is open.
      document.querySelectorAll('.quick-save[data-id="'+CSS.escape(id)+'"]').forEach(quick=>{
        quick.classList.toggle('saved',!current);
        quick.setAttribute('aria-pressed',String(!current));
      });
      clearScreenCache();
    }
    if(btnEl?.isConnected)btnEl.setAttribute('aria-pressed',String(!current));
    if(!detail)toast(current?'Saqlanganlardan olib tashlandi':'Mod saqlandi');
  }catch(err){
    if(btnEl?.isConnected)btnEl.setAttribute('aria-pressed',String(former));
    throw err;
  }finally{
    if(btnEl?.isConnected)btnEl.disabled=false;
    modToggleLocks.delete(key);
  }
}
const downloadingMods=new Set();
async function sendModToTelegram(id,tg){
  const res=await fetch('https://ruovdgyfcucspffrvijh.supabase.co/functions/v1/telegram-mod',{
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'apikey':'sb_publishable_L3WnUsSn6GBh16nqZTxisQ_eJu8uIrw'
    },
    body:JSON.stringify({initData:tg.initData,modId:id}),
    signal:AbortSignal.timeout(65000),
  });
  const result=await res.json().catch(()=>({ok:false,error:'Server javobini o‘qib bo‘lmadi.'}));
  if(!res.ok||!result.ok)throw Error(result.error||'Telegramga yuborishda xato');
}
function fetchModFile(url,onProgress){
  return new Promise((resolve,reject)=>{
    const request=new XMLHttpRequest();
    request.open('GET',url,true);
    request.responseType='blob';
    request.timeout=65000;
    request.onprogress=event=>{
      if(event.lengthComputable&&event.total)onProgress(Math.min(99,Math.floor(event.loaded/event.total*100)));
    };
    request.onload=()=>{
      if(request.status>=200&&request.status<300&&request.response?.size)resolve(request.response);
      else reject(Error('Faylni yuklab bo‘lmadi.'));
    };
    request.onerror=()=>reject(Error('Internet aloqasini tekshirib qayta urining.'));
    request.ontimeout=()=>reject(Error('Yuklash vaqti tugadi. Qayta urining.'));
    request.send();
  });
}
async function download(id){
  if(downloadingMods.has(id))return;
  downloadingMods.add(id);
  const button=$('#overlay .mod-download');
  const panel=button?.closest('.mod-download-panel');
  const progress=panel?.querySelector('progress');
  const status=panel?.querySelector('[role="status"]');
  const tg=telegramApp();
  function update(percent,message){
    if(progress)progress.value=percent;
    if(status){
      const text=percent+'% · '+message;
      if(status.textContent!==text)status.textContent=text;
    }
  }
  if(button)button.disabled=true;
  if(panel)panel.querySelector('.mod-download-progress').hidden=false;
  if(progress)progress.hidden=false;
  let percent=0;
  update(0,'Tayyorlanmoqda…');
  try{
    if(tg){
      percent=25;
      update(percent,'Botdan yuborish tasdig‘i kutilmoqda…');
      await sendModToTelegram(id,tg);
      update(100,'Telegramdagi shaxsiy bot chatiga yuborildi.');
    }else{
      const mod=check(await DB.from('mods').select('status,file_path').eq('id',id).single());
      if(mod.status!=='approved')throw Error('Mod hali tekshiruvda.');
      const path=check(await DB.rpc('register_download',{p_mod:id}));
      const publicFile=officialModUrl(path,'download');
      const signed=publicFile?null:check(await DB.storage.from('mod-files').createSignedUrl(path,90));
      const url=publicFile||signed?.signedUrl;
      if(!url)throw Error('Yuklab olish manzili topilmadi.');
      const file=await fetchModFile(url,value=>{
        percent=value;
        update(value,'Yuklab olinmoqda…');
      });
      const href=URL.createObjectURL(file);
      const link=document.createElement('a');
      link.href=href;
      link.download=path.split('/').pop();
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(href),30000);
      update(100,'Fayl tayyor.');
    }
    const cached=getCachedMod(id);
    if(cached){
      cached.downloads_count=(cached.downloads_count||0)+1;
      const label=button?.querySelector('span');
      if(label)label.textContent=(tg?'Telegramga yuborish':'Yuklab olish')+' · '+count(cached.downloads_count);
    }
  }catch(error){
    if(progress)progress.hidden=true;
    const message=tg&&error.name==='TimeoutError'?
      'Telegram javobi kechikdi. Bot chatini tekshiring.':(error.message||'Yuklashda xato.');
    if(status?.isConnected)status.textContent=message;
    else toast(message);
  }finally{
    downloadingMods.delete(id);
    if(button?.isConnected)button.disabled=false;
  }
}
let communityReq=0;
const COMMUNITY_TTL=60000;
function communityShell(){
  $('#app').innerHTML=`
    ${window.MW3?.communityHeader()||''}
    <input class="field" id="accountSearch" style="margin-top:16px" placeholder="Username qidirish...">
    <div id="accountRows" class="list" style="margin-top:15px">
      <div class="fast-skeleton-line"></div>
    </div>`;
}
function cachedPeople(ids){
  const map={};
  for(const id of ids){
    const c=knownProfiles.get(id);
    if(c?.p)map[id]=c.p;
  }
  return map;
}
function renderCommunityPlays(posts,joined,mp){
  const view=$('#communityResults');
  if(!view)return;
  view.innerHTML=posts.length?posts.map(x=>`
    <div class="item">
      <h3>${e(x.title)}</h3>
      <div class="muted">
        ${ico('gamepad',16)} ${e(x.play_mode)} · ${e(x.game_version)}
        · ${ico('clock',16)} ${when(x.play_at)}
        · ${ico('users',16)} ${count(x.joins_count)}
      </div>
      <p class="wrap">${e(x.details)}</p>
      <div class="row">
        ${avatar(mp[x.author_id])}
        ${miniUser(mp[x.author_id])}
      </div>
      <div class="buttons play-buttons">
        ${S.u?.id===x.author_id?
          btn('removeInvite',t('delete'),x.id,'danger'):
          btn('startChat','Yozish',x.author_id,'ghost')+
          (joined.has(x.id)?btn('leavePlay','Chiqish',x.id,'ghost'):
          btn('join','Qo‘shilish',x.id))}
        ${btn('playMembers','Qatnashchilar · '+count(x.joins_count),x.id,'ghost')}
      </div>
    </div>`).join(''):blank();
}
async function community(){
  const request=++communityReq;
  S.tab='accounts';
  const uid=S.u?.id||null;
  const stillHere=()=>S.page==='community'&&communityReq===request&&(S.u?.id||null)===uid;
  communityShell();
  let profiles=S.accounts;
  if(!profiles||!S.accountsAt||Date.now()-S.accountsAt>=COMMUNITY_TTL){
    const r=await DB.from('profiles')
      .select('id,username,avatar_url,public_id,verified,verified_until,display_name,bio,banned_permanently,banned_until')
      .order('public_id',{ascending:false}).limit(80);
    check(r);
    if(!stillHere())return;
    profiles=S.accounts=r.data||[];
    S.accountsAt=Date.now();
    setCachedProfiles(profiles);
  }
  const ids=profiles.filter(p=>p.id!==uid).map(p=>p.id);
  const follows=uid&&ids.length?check(await DB.from('follows').select('following_id').eq('follower_id',uid).in('following_id',ids)):[];
  if(!stillHere())return;
  S.accountFollowing=new Set((follows||[]).map(x=>x.following_id));
  filterAccounts();
}
function filterAccounts(){
  const box=$('#accountRows');if(!box)return;
  const q=($('#accountSearch')?.value||'').trim().toLowerCase();
  const rows=(S.accounts||[]).filter(p=>(p.username||'').toLowerCase().includes(q)||(p.display_name||'').toLowerCase().includes(q));
  box.innerHTML=rows.length?rows.map(p=>{
    const following=!!S.accountFollowing?.has(p.id);
    return `<div class="item row mw-community-account">
      <button type="button" class="mw-community-person" data-act="user" data-id="${e(p.id)}">${avatar(p)}<span class="mw-community-copy"><strong>${e(p.display_name||p.username)}${tick(p)}</strong><small class="muted">ID #${e(p.public_id)}</small></span></button>
      ${S.u?.id===p.id?'':`<button class="mw-follow-back mw-mod-follow ${following?'following':''}" data-act="socialFollow" data-id="${e(p.id)}" aria-pressed="${following}">${following?'Obunani olish':'Obuna bo‘lish'}</button>`}
    </div>`;
  }).join(''):blank();
}
async function playMembers(id){
  if(!requireUser())return;
  const [post,joins]=await Promise.all([
    DB.from('play_posts').select('author_id,title').eq('id',id).single(),
    DB.from('play_joins').select('user_id,created_at').eq('play_id',id)
      .order('created_at',{ascending:true}).limit(80)
  ]);
  check(post);check(joins);
  const ids=[post.data.author_id,...joins.data.map(x=>x.user_id)];
  const profiles=await users(ids);
  dialog('Qatnashchilar · '+post.data.title,
    ids.map((uid,i)=>`<div class="item row">
       ${avatar(profiles[uid])}
       <span style="flex:1">${miniUser(profiles[uid])}
         <small class="muted">${i===0?'Taklif egasi':'Qatnashchi'}</small></span>
       ${uid!==S.u.id?btn('chatStart','Yozish',uid,'ghost'):''}
     </div>`).join('')||blank());
}
function inviteBox(){
  if(!requireUser())return;
  dialog(t('invite'),`
  <form id="inviteForm">
    ${formField('O‘yin nomi','title')}
    <div class="two">
      <div class="formgroup">
        <label>${t('version')}</label>
        <select class="field" name="version">
          ${versionOptions('Bedrock 26.63')}
        </select>
      </div>
      <div class="formgroup">
        <label>Rejim</label>
        <select class="field" name="mode">
          ${optionList(['survival','creative','pvp','other'])}
        </select>
      </div>
    </div>
    ${formField('Qachon o‘ynaysiz?','date','datetime-local')}
    <div class="formgroup">
      <label>${t('desc')}</label>
      <textarea class="field" name="details"
        maxlength="1000"></textarea>
    </div>
    <button class="btn">${t('send')}</button>
  </form>`)
}
const chatSeenKey=id=>'mw_chat_seen_'+(S.u?.id||'guest')+'_'+id;
function chatSeen(id){
  try{return localStorage.getItem(chatSeenKey(id))||'1970-01-01T00:00:00Z'}catch{return '1970-01-01T00:00:00Z'}
}
function markChatSeen(id){
  try{localStorage.setItem(chatSeenKey(id),new Date().toISOString())}catch{}
  S.chatUnread?.delete(id);
  updateChatBadge();
}
function updateChatBadge(){
  const count=(S.chatUnread?.size||0)+
    (S.worldPref?.joined!==false&&!S.worldPref?.muted?(S.worldUnread||0):0);
  const tab=document.querySelector('.bottom [data-go="chat"]');
  if(!tab)return;
  let dot=tab.querySelector('.chat-unread-tab');
  if(!dot){
    dot=document.createElement('span');
    dot.className='chat-unread-tab';
    tab.appendChild(dot);
  }
  dot.hidden=!count;
}
let pendingWorldPref=null;
async function worldPref(){
  if(S.worldPref)return S.worldPref;
  const uid=S.u?.id;
  if(!uid)return {joined:false,muted:true,last_seen_at:new Date().toISOString()};
  if(pendingWorldPref?.id===uid)return pendingWorldPref.promise;
  const request=(async()=>{
    const {data,error}=await DB.from('world_chat_settings')
      .select('joined,muted,last_seen_at').eq('user_id',uid).maybeSingle();
    if(error)throw error;
    const pref=data||{joined:true,muted:false,
      last_seen_at:S.me?.created_at||new Date().toISOString()};
    if(S.u?.id===uid)S.worldPref=pref;
    return pref;
  })().finally(()=>{if(pendingWorldPref?.id===uid)pendingWorldPref=null});
  pendingWorldPref={id:uid,promise:request};
  return request;
}
async function worldUpdate(data){
  if(!requireUser())return;
  const current=S.worldPref||await worldPref();
  const item={user_id:S.u.id,joined:current.joined,muted:current.muted,
    last_seen_at:current.last_seen_at,...data};
  const {error}=await DB.from('world_chat_settings').upsert(item);
  if(error)throw error;
  S.worldPref={joined:item.joined,muted:item.muted,last_seen_at:item.last_seen_at};
}
function chatPeer(id,p,active=false,unread=0){
  const isWorld=id==='world';
  return `<button type="button" class="chat-peer ${active?'active':''}"
    data-act="${isWorld?'worldOpen':'chatSelect'}" data-id="${e(id)}">
      <span class="account-avatar">${isWorld?'<span class="mw11-thread-avatar">'+ico('globe',24)+'</span>':avatar(p)}</span>
      <span class="peer-text"><b>${isWorld?'Umumiy chat':p?(e(p.display_name||p.username)+tick(p)):'Chat'}</b>
        <small>${isWorld?(S.mwWorldPreview||'Minecraft World jamoasi'):(S.mwLastMessage?.[id]||('@'+(p?.username||'foydalanuvchi')))}</small></span>
      ${unread?`<span class="chat-unread">${Math.min(99,unread)}</span>`:''}
    </button>`;
}
function chatRows(){
  const rows=$('#chatRows');
  if(!rows)return;
  const scroll=rows.scrollTop;
  rows.innerHTML=(S.chatPeers||[]).map(id=>
      chatPeer(id,S.chatUsers?.[id],S.chatId===id,S.chatUnread?.has(id)?1:0)
    ).join('');
  window.MWChat?.renderGroups?.();
  rows.scrollTop=scroll;
}
const MW_WORLD_GROUP='fe38ce90-8101-4e64-b59e-bae539076ef3';
let chatListRequest=0, chatThreadRequest=0;
const recentThreads=new Map();
function chatWindowShell(id){
  const isWorld=id==='world';
  const p=!isWorld?(S.chatUsers?.[id]||knownProfiles.get(id)?.p):null;
  return `<header class="chat-toolbar">
    ${isWorld?'<span class="mw11-chat-avatar">'+ico('globe',25)+'</span>':'<span class="mw11-chat-avatar">'+avatar(p)+'</span>'}
    ${isWorld?'<button class="linkbtn mw11-head-name" data-mw="world-info" style="flex:1;text-align:left"><strong>Umumiy chat</strong><small>@umumiychat</small></button>':
      `<button class="linkbtn mw11-head-name" data-act="user" data-id="${e(id)}">
        <strong>${p?e(p.display_name||p.username):'Suhbat'}</strong><small>${p?'@'+e(p.username):'Yuklanmoqda...'}</small>
      </button>`}
    <button type="button" class="mw11-chat-options-btn" ${isWorld?'data-mw="world-info"':`data-v11="options" data-thread="u:${e(id)}"`} aria-label="Chat sozlamalari" title="Chat sozlamalari">
      ${ico('more-vertical',22)}
    </button>
  </header>
  <div class="messages" id="msgs">
    <div class="mw22-chat-loading" role="status" aria-label="Xabarlar yuklanmoqda..."><i></i><i></i><i></i><i></i></div>
  </div>
  <form id="${isWorld?'worldMsgForm':'msgForm'}" ${isWorld?'':`data-id="${e(id)}"`}
    class="chat-compose">
    <input class="field" name="body" maxlength="2000" autocomplete="off"
      placeholder="${isWorld?'Hamma uchun xabar...':'Xabar yozing...'}">
    <button class="btn" type="submit" aria-label="Yuborish">${ico('send',20)}</button>
  </form>`;
}
async function chats(){
  if(!requireUser()){$('#app').innerHTML=blank();return}
  const request=++chatListRequest;
  const owner=S.u.id;
  S.chatUnread=S.chatUnread||new Set();
  if(!S.chatId||S.chatId==='world')S.chatId='g:'+MW_WORLD_GROUP;
  // Paint the inbox and active thread without waiting for the database.
  $('#app').innerHTML=`
    <div class="bar chat-title">
      <h2>${ico('chat',24)} ${S.lang==='ru'?'Чаты':S.lang==='en'?'Chats':'Chatlar'}</h2>
      <button class="btn small mw11-top-new" data-act="chooseChat">${ico('plus',20)} ${S.lang==='ru'?'Новое сообщение':S.lang==='en'?'New message':'Yangi xabar'}</button>
    </div>
    <section class="chatlayout">
      <aside class="chatlist" id="chatRows"></aside>
      <div class="chat-window" id="conversation"></div>
    </section>
    <button type="button" class="mw11-new-chat-fab" id="mw11ChatFab" data-act="chooseChat" aria-label="${S.lang==='ru'?'Новое сообщение':S.lang==='en'?'New message':'Yangi xabar'}" title="Yangi xabar">${ico('plus',32)}</button>`;
  chatRows();
  updateChatBadge();
  window.MWV11?.prepareChatScreen?.();
  const selected=S.chatId;
  const thread=(!S.mw11MobileOpen&&matchMedia('(max-width:760px)').matches)?Promise.resolve():selected==='world'?worldConversation():selected.startsWith('g:')?window.MWChat?.openGroup?.(selected.slice(2)):conversation(selected);
  await Promise.all([thread,mw22RefreshInbox(request,owner)]);
}
async function mw22RefreshInbox(request=++chatListRequest,owner=S.u?.id){
  if(!owner||S.page!=='chat')return;
  const list=$('#chatRows'),scroll=list?.scrollTop||0;
  const messages={data:[]};
  for(let offset=0;;offset+=200){
    const page=check(await DB.rpc('mw21_inbox',{p_limit:200,p_offset:offset}));
    if(S.u?.id!==owner||request!==chatListRequest||S.page!=='chat')return;
    messages.data.push(...page);if(page.length<200)break;
  }
  if(S.page!=='chat'||S.u?.id!==owner||request!==chatListRequest)return;
  S.mwDirectTimes={};S.mwLastMessage={};for(const m of messages.data){const id=m.sender_id===owner?m.recipient_id:m.sender_id;if(id&&!S.mwDirectTimes[id])S.mwDirectTimes[id]=new Date(m.created_at).getTime();if(id&&!S.mwLastMessage[id])S.mwLastMessage[id]=(m.sender_id===owner?'Siz: ':'')+String(m.body||'').slice(0,65)}
  const peers=[...new Set(messages.data.map(m=>m.sender_id===owner?m.recipient_id:m.sender_id))]
    .filter(id=>id&&id!==owner);
  if(S.chatId&&S.chatId!=='world'&&!S.chatId.startsWith('g:')&&!peers.includes(S.chatId))peers.unshift(S.chatId);
  S.chatPeers=peers;
  S.chatUnread=new Set();
  for(const m of messages.data){
    if(m.recipient_id===owner&&S.chatId!==m.sender_id&&
      new Date(m.created_at)>new Date(chatSeen(m.sender_id)))S.chatUnread.add(m.sender_id);
  }
  chatRows();if(list?.isConnected)list.scrollTop=scroll;
  updateChatBadge();
  users(peers).then(mp=>{
    if(S.page!=='chat'||request!==chatListRequest)return;
    S.chatUsers={...(S.chatUsers||{}),...mp};
    chatRows();if(list?.isConnected)list.scrollTop=scroll;
  }).catch(console.warn);
}
function chatTime(date){
  const d=new Date(date);
  return Number.isNaN(d.getTime())?'':d.toLocaleTimeString(S.lang==='ru'?'ru-RU':S.lang==='en'?'en-GB':'uz-UZ',{hour:'2-digit',minute:'2-digit'});
}
function chatBubble(body,mine,whenText,extra=''){
  return `<div class="bubble ${mine?'mine':''}">
    <div class="bubble-body">${e(body)}</div>
    <small>${whenText} ${extra}</small>
  </div>`;
}
async function mwRefreshDmComposer(id){
  const uid=S.u?.id;if(!uid)return;
  const [f,history]=await Promise.all([
    DB.from('follows').select('follower_id').eq('follower_id',id).eq('following_id',uid).maybeSingle(),
    DB.from('mw_dm_contact_history').select('sender_id').eq('sender_id',uid).eq('recipient_id',id).maybeSingle()
  ]);
  if(f.error||history.error||S.u?.id!==uid||S.page!=='chat'||S.chatId!==id)return;
  const form=$('#msgForm');if(!form||form.dataset.id!==id)return;
  $('#mwDmLimit')?.remove();
  form.dataset.limited=String(!f.data);
  const blocked=!f.data&&!!history.data;
  for(const input of form.querySelectorAll('input,button'))input.disabled=blocked;
  if(!f.data)form.insertAdjacentHTML('beforebegin','<div class="mw-dm-limit" id="mwDmLimit">'+(blocked?'U sizga obuna bo‘lmaguncha boshqa xabar yubora olmaysiz.':'Faqat bitta xabar yuborishingiz mumkin.')+'</div>');
}
async function conversation(id){
  if(!S.u||id==='world')return;
  S.chatId=id;
  const seq=++chatThreadRequest;
  const area=$('#conversation');
  if(!area)return;
  chatRows();
  area.innerHTML=chatWindowShell(id);
  window.MWV11?.applyTheme?.('u:'+id).catch(console.warn);
  if(S.mw11MobileOpen)window.MWV11?.openMobileThread?.();
  const key=S.u.id+'|'+id;
  const recent=recentThreads.get(key);
  if(recent?.rows?.length){
    const msgs=$('#msgs');
    if(msgs){
      msgs.innerHTML=(window.MWV11?.dated?.(recent.rows,m=>window.MWV11?.bubble?.(m,'dm',recent.rows)||
        chatBubble(m.body,m.sender_id===S.u.id,chatTime(m.created_at)))||
        recent.rows.map(m=>chatBubble(m.body,m.sender_id===S.u.id,chatTime(m.created_at))).join(''));
      window.MWV11?.afterRender?.(recent.rows,'dm');
      msgs.scrollTop=msgs.scrollHeight;
    }
  }
  const uid=S.u.id;
  mwRefreshDmComposer(id).catch(console.warn);
  const [pResult,msgResult]=await Promise.all([
    users([id]),
    DB.from('messages').select('id,sender_id,recipient_id,body,created_at,edited_at,reply_to,attachment_path,attachment_name,attachment_type,album_id')
      .or(`and(sender_id.eq.${uid},recipient_id.eq.${id}),and(sender_id.eq.${id},recipient_id.eq.${uid})`)
      .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(55)
  ]);
  check(msgResult);
  if(S.page!=='chat'||S.chatId!==id||seq!==chatThreadRequest||!$('#conversation'))return;
  const p=pResult[id]||S.chatUsers?.[id];
  const title=$('#conversation .chat-toolbar .linkbtn');
  if(title)title.innerHTML='<strong>'+e(p?.display_name||p?.username||'Suhbat')+tick(p)+'</strong>'+
    '<small>@'+e(p?.username||'...')+'</small>';
  const rows=msgResult.data.slice().reverse();
  const sameRows=!!recent?.rows?.length&&recent.rows.length===rows.length&&rows.every((m,i)=>{const prev=recent.rows[i];return m.id===prev.id&&m.body===prev.body&&m.edited_at===prev.edited_at&&m.reply_to===prev.reply_to&&m.attachment_path===prev.attachment_path&&m.attachment_name===prev.attachment_name&&m.attachment_type===prev.attachment_type&&m.album_id===prev.album_id;});
  recentThreads.set(key,{rows,at:Date.now()});
  while(recentThreads.size>16)recentThreads.delete(recentThreads.keys().next().value);
  const msgs=$('#msgs');
  if(msgs&&!sameRows){
    msgs.innerHTML=(window.MWV11?.dated?.(rows,m=>window.MWV11?.bubble?.(m,'dm',rows)||
      chatBubble(m.body,m.sender_id===uid,chatTime(m.created_at)))||
      rows.map(m=>chatBubble(m.body,m.sender_id===uid,chatTime(m.created_at))).join(''))||'<p class="muted">Birinchi xabarni yuboring.</p>';
    window.MWV11?.afterRender?.(rows,'dm');
    window.MWV11?.addThreadSearch?.();
    msgs.scrollTop=msgs.scrollHeight;
  }
  window.MWV11?.addThreadSearch?.();
  markChatSeen(id);
  chatRows();
  mwFriendPresence(id,id).catch(console.warn);
  window.MWV11?.markRead?.('u:'+id).catch(console.warn);
}
async function worldConversation(){
  if(!requireUser())return;
  S.chatId='world';
  const seq=++chatThreadRequest;
  const area=$('#conversation');
  if(!area)return;
  chatRows();
  const prefPromise=worldPref();
  area.innerHTML=chatWindowShell('world');
  window.MWV11?.applyTheme?.('world').catch(console.warn);
  if(S.mw11MobileOpen)window.MWV11?.openMobileThread?.();
  const uid=S.u.id;
  const pref=S.worldPref;
  const recent=recentThreads.get(uid+'|world');
  if(pref?.joined!==false&&recent?.rows?.length){
    const names=cachedPeople(recent.rows.map(m=>m.author_id));
    const msgs=$('#msgs');
    if(msgs){
      msgs.innerHTML=renderWorldMessages(recent.rows,names);
      msgs.scrollTop=msgs.scrollHeight;
      window.MWV11?.afterRender?.(recent.rows,'world');
    }
  }
  // Start both requests simultaneously instead of waiting for room settings first.
  const [prefResult,rowsResult]=await Promise.all([
    prefPromise,
    DB.from('world_chat_messages').select('id,author_id,body,created_at,edited_at,reply_to,attachment_path,attachment_name,attachment_type,album_id')
      .order('created_at',{ascending:false}).limit(55)
  ]);
  if(S.page!=='chat'||S.chatId!=='world'||seq!==chatThreadRequest||!$('#conversation'))return;
  if(!prefResult.joined){
    area.innerHTML=`<div class="chat-toolbar">${ico('globe',24)} <b>Umumiy chat</b></div>
      <div class="empty"><p>Siz umumiy chatdan chiqqansiz.</p>
        ${btn('worldJoin','Qayta qo‘shilish')}</div>`;
    return;
  }
  check(rowsResult);
  const rows=rowsResult.data.slice().reverse();
  recentThreads.set(uid+'|world',{rows,at:Date.now()});
  const controls=$('#conversation .chat-toolbar [data-act="worldMute"]');
  if(controls)controls.innerHTML=ico('bell',19)+' '+(prefResult.muted?'Yoqish':'Mute');
  const names=cachedPeople(rows.map(m=>m.author_id));
  const msgs=$('#msgs');
  if(msgs){
    msgs.innerHTML=renderWorldMessages(rows,names);
    msgs.scrollTop=msgs.scrollHeight;
    window.MWV11?.afterRender?.(rows,'world');
    window.MWV11?.addThreadSearch?.();
  }
  S.worldUnread=0;
  window.MWV11?.markRead?.('world').catch(console.warn);
  worldUpdate({last_seen_at:new Date().toISOString()}).catch(console.warn);
  chatRows();updateChatBadge();
  // Names can be requested afterwards, without blocking the messages.
  if(rows.length){
    users(rows.map(m=>m.author_id)).then(mp=>{
      if(S.page!=='chat'||S.chatId!=='world'||seq!==chatThreadRequest||!$('#msgs'))return;
      const existingScroll=$('#msgs').scrollTop;
      $('#msgs').innerHTML=renderWorldMessages(rows,mp);
      $('#msgs').scrollTop=existingScroll;
      window.MWV11?.afterRender?.(rows,'world');
    }).catch(console.warn);
  }
}
function renderWorldMessages(rows,names){
  const render=m=>`<div class="world-message">
    <button class="linkbtn" data-act="user" data-id="${e(m.author_id)}">
      ${avatar(names[m.author_id])} ${label(names[m.author_id])}
    </button>
    ${window.MWV11?.bubble?.(m,'world',rows)||chatBubble(m.body,m.author_id===S.u?.id,chatTime(m.created_at))}
  </div>`;
  return (window.MWV11?.dated?.(rows,render)||rows.map(render).join(''))||'<p class="muted">Hozircha xabar yo‘q.</p>';
}
function chooseChat(){
  if(!requireUser())return;
  dialog('Yangi chat',`
    <div class="formgroup">
      <label>Username orqali odam qidirish</label>
      <input class="field" id="newChatSearch" autocomplete="off"
        placeholder="Username yozing..." autofocus>
    </div>
    <div id="chatSearchResults"><p class="muted">Kimga yozmoqchisiz?</p></div>
  `);
  $('#newChatSearch')?.focus();
}
let chatSearchTimer=null;
async function findChatUsers(term){
  const el=$('#chatSearchResults');
  if(!el)return;
  if(!term||term.trim().length<2){
    el.innerHTML='<p class="muted">Kamida 2 ta harf yozing.</p>';
    return;
  }
  const safe=term.trim().replace(/[^a-z0-9_]/gi,'').slice(0,20);
  if(!safe)return;
  const r=await DB.from('profiles').select('id,username,display_name,avatar_url,verified,verified_until')
    .ilike('username','%'+safe+'%').limit(20);
  check(r);
  if(!$('#chatSearchResults')||$('#newChatSearch')?.value!==term)return;
  $('#chatSearchResults').innerHTML=r.data.filter(p=>p.id!==S.u.id).map(p=>
    `<button class="chat-peer" data-act="chatStart" data-id="${e(p.id)}">
      ${avatar(p)} <span class="peer-text">@${e(p.username)}${tick(p)}</span> ${ico('chat',18)}</button>`
  ).join('')||'<p class="muted">Foydalanuvchi topilmadi.</p>';
}
async function pendingOwnerJoinCount(uid){
  const groups=check(await DB.from('mw_groups').select('id').eq('owner_id',uid));
  if(!groups.length)return 0;
  const result=await DB.from('mw_group_join_requests').select('id',{count:'exact',head:true})
    .in('group_id',groups.map(g=>g.id)).eq('status','pending');
  if(result.error)throw result.error;
  return result.count||0;
}
const REQUEST_KINDS=['review','badge','mod','group_badge'];
const SOCIAL_KINDS=['follow','like','comment'];
async function notificationCount(){
  const uid=S.u?.id;
  if(!uid){$('#alertCount').hidden=true;$('#socialCount').hidden=true;return}
  const counts=await Promise.all([... [REQUEST_KINDS,SOCIAL_KINDS].map(k=>DB.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',uid).in('kind',k).eq('is_read',false)),DB.from('mw_group_invitations').select('id',{count:'exact',head:true}).eq('recipient_id',uid).eq('status','pending')]);
  if(S.u?.id!==uid)return;
  ['alertCount','socialCount'].forEach((id,i)=>{const n=(counts[i].count||0)+(i===0?(counts[2].count||0):0);$('#'+id).hidden=!n;$('#'+id).textContent=n>99?'99+':String(n)});
}
async function onIncomingDirect(msg){
  if(!S.u||msg.sender_id===S.u.id)return;
  const sender=msg.sender_id;
  S.mwLastMessage=S.mwLastMessage||{};
  S.mwLastMessage[sender]=String(msg.body||'').slice(0,65);
  S.mwDirectTimes=S.mwDirectTimes||{};
  S.mwDirectTimes[sender]=new Date(msg.created_at).getTime()||Date.now();
  if(S.page==='chat')chatRows();
  if(S.page==='chat'&&!S.chatPeers?.includes(sender)){
    S.chatPeers=[sender,...(S.chatPeers||[])];
    users([sender]).then(mp=>{
      S.chatUsers={...(S.chatUsers||{}),...mp};
      chatRows();
    }).catch(console.warn);
  }
  if(S.page==='chat'&&S.chatId===sender&&$('#msgs')){
    const newBubble=window.MWV11?.bubble?.(msg,'dm',[msg])||chatBubble(msg.body,false,chatTime(msg.created_at));
    if(window.MWV11?.appendDated)window.MWV11.appendDated(msg,newBubble);
    else $('#msgs').insertAdjacentHTML('beforeend',newBubble);
    window.MWV11?.afterRender?.([msg],'dm');
    markChatSeen(sender);
  }else{
    S.chatUnread=S.chatUnread||new Set();
    S.chatUnread.add(sender);
    updateChatBadge();
  }
  // Personal-message notifications come from the notifications trigger;
  // avoid displaying the same browser notification twice.
}
async function onIncomingWorld(msg){
  if(!S.u||msg.author_id===S.u.id)return;
  if(S.worldPref?.joined===false)return;
  S.mwWorldPreview=String(msg.body||'').slice(0,65);
  S.mwWorldTime=new Date(msg.created_at).getTime()||Date.now();
  if(S.page==='chat')chatRows();
  if(S.page==='chat'&&S.chatId==='world'&&$('#msgs')){
    const mp=await users([msg.author_id]);
    if(S.chatId!=='world'||!$('#msgs'))return;
    const p=mp[msg.author_id];
    const newWorldMessage=`<div class="world-message">
      <button class="linkbtn" data-act="user" data-id="${e(msg.author_id)}">
      ${avatar(p)} ${label(p)}</button>
      ${window.MWV11?.bubble?.(msg,'world',[msg])||
       chatBubble(msg.body,false,chatTime(msg.created_at))}
    </div>`;
    if(window.MWV11?.appendDated)window.MWV11.appendDated(msg,newWorldMessage);
    else $('#msgs').insertAdjacentHTML('beforeend',newWorldMessage);
    const container=$('#msgs');container.scrollTop=container.scrollHeight;
    window.MWV11?.afterRender?.([msg],'world');
    S.worldUnread=0;
    worldUpdate({last_seen_at:new Date().toISOString()}).catch(console.warn);
  }else if(!S.worldPref?.muted){
    S.worldUnread=Math.min(99,(S.worldUnread||0)+1);
    updateChatBadge();
  }
  // Phone notifications are delivered by the server push pipeline.

}
function listen(){
  if(S.channel){DB.removeChannel(S.channel);S.channel=null}
  if(!S.u)return;
  S.channel=DB.channel('world-'+S.u.id)
    .on('postgres_changes',{event:'INSERT',schema:'public',
      table:'notifications',filter:`user_id=eq.${S.u.id}`},p=>{
      if(!REQUEST_KINDS.includes(p.new.kind)&&!SOCIAL_KINDS.includes(p.new.kind))return;
      notificationCount().catch(console.warn);
      if(REQUEST_KINDS.includes(p.new.kind)&&notificationEnabled()&&document.visibilityState==='visible'){
        showActivityToast(p.new).catch(console.warn);
      }
    })
    .on('postgres_changes',{event:'INSERT',schema:'public',
      table:'mw_group_invitations',filter:`recipient_id=eq.${S.u.id}`},p=>{
      notificationCount().catch(console.warn);
      if(p.new?.status==='pending'&&notificationEnabled())toast('Sizga guruh taklifi keldi');
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',
      table:'mw_group_invitations',filter:`recipient_id=eq.${S.u.id}`},()=>{
      notificationCount().catch(console.warn);
    })
    .on('postgres_changes',{event:'INSERT',schema:'public',
      table:'mw_group_join_requests'},p=>{
      notificationCount().catch(console.warn);
      if(p.new?.requester_id!==S.u?.id&&notificationEnabled())toast('Guruhga qo‘shilish so‘rovi keldi');
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',
      table:'mw_group_join_requests'},()=>notificationCount().catch(console.warn))
    .on('postgres_changes',{event:'INSERT',schema:'public',
      table:'messages',filter:`recipient_id=eq.${S.u.id}`},
      p=>{onIncomingDirect(p.new).catch(console.warn)})
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'messages'},p=>window.MWV11?.onRemoteDelete?.('dm',p.old?.id))
    .on('postgres_changes',{event:'DELETE',schema:'public',table:'mw_group_messages'},p=>window.MWV11?.onRemoteDelete?.('group',p.old?.id))
    .on('postgres_changes',{event:'INSERT',schema:'public',
      table:'world_chat_messages'},
      p=>{onIncomingWorld(p.new).catch(console.warn)})
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},p=>{if(S.page==='chat'&&(p.new?.sender_id===S.u?.id||p.new?.recipient_id===S.u?.id))mw22ScheduleSync();})
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'mw_group_messages'},p=>{if(S.page==='chat'&&S.chatId==='g:'+p.new?.group_id)mw22ScheduleSync();})
    .subscribe(status=>{if(status==='SUBSCRIBED')mw22ScheduleSync();});
}
function activityCard(n,people,groups={}){
 const group=groups[n.target_id];
 const actor=people[n.actor_id],adminUser=S.me?.is_admin&&S.me.username==='admin';
 const action=n.kind==='review'&&adminUser?(n.target_id?'adminModDetail':'admin'):n.kind==='badge'&&adminUser&&n.actor_id?'adminBadges':n.kind==='mod'&&n.target_id?'mod':'';
 const badge=n.kind==='badge';
 if(n.kind==='group_badge')return `<article class="activity-card mw-request-card ${n.is_read?'':'unread'}" data-notice-id="${e(n.id)}" ${adminUser&&n.actor_id?'data-act="groupBadgePreview" data-id="'+e(n.target_id)+'" role="button"':''} tabindex="0">${group?avatar({avatar_url:group.avatar_url,username:group.name}):'<span class="activity-icon">'+ico('users',23)+'</span>'}<div><strong>${e(n.title)}</strong><b class="mw-notice-person">${e(group?.name||n.body.split(' · ')[0])}</b>${group?.username?'<small>@'+e(group.username)+'</small>':''}<p>${e(n.actor_id?'Yangi chat arizasi':n.body)}</p><small>${when(n.created_at)}</small></div></article>`;
 return `<article class="activity-card mw-request-card ${n.is_read?'':'unread'}" data-notice-id="${e(n.id)}" ${action?'data-act="'+action+'" data-id="'+e(n.target_id||'')+'" role="button"':''} tabindex="0">
 ${badge&&actor?avatar(actor):'<span class="activity-icon">'+(badge?'<svg width="23" height="23" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#2699ee"/><path d="m5.4 10 3.1 3.2 6.2-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':ico('package',20))+'</span>'}
 <div><strong>${e(n.title)}</strong>${badge&&actor?'<b class="mw-notice-person">'+e('@'+actor.username)+tick(actor)+'</b>':''}<p>${e(n.body||'')}</p><small>${when(n.created_at)}</small></div></article>`;
}
const noticeReadPending=new Set();
async function readActivity(card){
  const id=card?.dataset.noticeId,uid=S.u?.id;
  if(!id||!uid||!card.classList.contains('unread')||noticeReadPending.has(id))return;
  noticeReadPending.add(id);
  try{
    check(await DB.from('notifications').update({is_read:true}).eq('id',id).eq('user_id',uid));
    if(S.u?.id===uid){
      document.querySelectorAll('[data-notice-id]').forEach(el=>{if(el.dataset.noticeId===id)el.classList.remove('unread')});
      await notificationCount();
    }
  }finally{noticeReadPending.delete(id)}
}
window.addEventListener('click',event=>{
  const card=event.target.closest?.('[data-notice-id]');
  if(card)readActivity(card).catch(err=>{console.warn(err);toast(err.message)});
},true);
window.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){
    const card=event.target.closest?.('[data-notice-id]');
    if(card&&event.target===card){event.preventDefault();card.click()}
  }
});
async function noticeGroups(rows){const ids=[...new Set(rows.filter(n=>n.kind==='group_badge'&&n.target_id).map(n=>n.target_id))];if(!ids.length)return {};const r=await DB.from('mw_groups').select('id,name,username,avatar_url').in('id',ids);return Object.fromEntries((r.data||[]).map(g=>[g.id,g]));}
async function showActivityToast(n){
  const uid=S.u?.id;
  const people=n.actor_id?await users([n.actor_id]).catch(()=>({})):{};
  if(uid!==S.u?.id)return;
  toast(n.title);
  const box=$('#toast');
  box.innerHTML=activityCard(n,people,await noticeGroups([n]));
}
async function notifications(){
  if(!requireUser())return;
  const uid=S.u.id;
  const r=await DB.from('notifications').select('*').eq('user_id',uid).in('kind',REQUEST_KINDS).order('created_at',{ascending:false}).limit(50);
  check(r);if(S.u?.id!==uid)return;
  const people=await users(r.data.map(n=>n.actor_id)).catch(()=>({}));if(S.u?.id!==uid)return;
  const groups=await noticeGroups(r.data);if(S.u?.id!==uid)return;
  const invites=check(await DB.from('mw_group_invitations').select('id,group_id').eq('recipient_id',uid).eq('status','pending'));
  const invited=invites.length?check(await DB.from('mw_groups').select('id,name,username,avatar_url,visibility').in('id',invites.map(i=>i.group_id))):[];
  if(S.u?.id!==uid)return;
  const cards=invites.map(i=>{const g=invited.find(x=>x.id===i.group_id);if(!g)return '';return `<article class="mw-invite-notice"><button class="mw-invite-open" data-mw="discover-group" data-id="${e(g.id)}">${avatar({avatar_url:g.avatar_url,username:g.name})}<span><strong>${e(g.name)}</strong>${g.visibility==='public'?'<small>@'+e(g.username)+'</small>':''}</span></button><div class="buttons"><button class="btn mw-invite-yes" data-mw="answer" data-id="${e(i.id)}" data-status="accepted">Ruxsat</button><button class="btn mw-invite-no" data-mw="answer" data-id="${e(i.id)}" data-status="declined">Rad etish</button></div></article>`;}).join('');
  dialog(t('notifications'),`<div class="mw-notice-toolbar">${btn('markRead',t('mark'))}</div><div class="activity-list">${cards+(r.data.map(n=>activityCard(n,people,groups)).join(''))||blank()}</div>`);
}
async function socialActivity(){
  if(!requireUser())return;
  const uid=S.u.id;
  const r=await DB.from('notifications').select('*').eq('user_id',uid).in('kind',SOCIAL_KINDS).order('created_at',{ascending:false}).limit(60);
  check(r);
  const ids=[...new Set(r.data.map(n=>n.actor_id).filter(Boolean))];
  const [people,follows]=await Promise.all([users(ids),ids.length?DB.from('follows').select('following_id').eq('follower_id',uid).in('following_id',ids):Promise.resolve({data:[]})]);
  check(follows);if(S.u?.id!==uid)return;
  const own=new Set(follows.data.map(x=>x.following_id));
  dialog('Faollik',`<div class="activity-list">${r.data.map(n=>{
    const p=people[n.actor_id],follow=n.kind==='follow';
    if(!p)return '';
    const action=follow?'user':n.kind==='comment'?'socialComment':'mod';
    const target=follow?p.id:n.target_id;
    const detail=follow?'Sizga obuna bo‘ldi':n.kind==='like'?'Modingizga layk bosdi':'Modingizga izoh yozdi';
    return `<article class="activity-card mw-social-card ${n.is_read?'':'unread'}" data-notice-id="${e(n.id)}">
      <button class="mw-social-avatar" data-act="user" data-id="${e(p.id)}">${avatar(p)}</button>
      <div class="mw-social-copy"><button class="linkbtn" data-act="user" data-id="${e(p.id)}"><strong>${e(p.display_name||p.username)}${tick(p)}</strong></button>
      <button class="mw-social-detail" data-act="${action}" data-id="${e(target||p.id)}">${e(detail)}${n.body&&!follow?'<small>'+e(n.body)+'</small>':''}</button><small>${when(n.created_at)}</small></div>
      ${follow?'<button class="mw-follow-back '+(own.has(p.id)?'following':'')+'" data-act="socialFollow" data-id="'+e(p.id)+'" aria-pressed="'+own.has(p.id)+'">'+(own.has(p.id)?'Obunani olish':'Obunani qaytarish')+'</button>':''}</article>`;
  }).join('')||blank()}</div>`);
}
async function socialFollow(id,button){
  if(!requireUser()||button.disabled)return;
  const uid=S.u.id;button.disabled=true;
  try{
    const r=await DB.from('follows').select('following_id').eq('follower_id',uid).eq('following_id',id).maybeSingle();check(r);
    check(r.data?await DB.from('follows').delete().eq('follower_id',uid).eq('following_id',id):await DB.from('follows').insert({follower_id:uid,following_id:id}));
    invalidateProfileData();
    if(S.accountFollowing){if(r.data)S.accountFollowing.delete(id);else S.accountFollowing.add(id);}
    document.querySelectorAll('[data-act="socialFollow"]').forEach(b=>{if(b.dataset.id===id){b.classList.toggle('following',!r.data);b.setAttribute('aria-pressed',String(!r.data));b.textContent=r.data?(b.classList.contains('mw-mod-follow')?'Obuna bo‘lish':'Obunani qaytarish'):'Obunani olish'}});
  }finally{button.disabled=false}
}
let socialCommentTarget=null;
async function socialComment(id){
  const r=await DB.from('comments').select('mod_id').eq('id',id).maybeSingle();check(r);
  if(!r.data){toast('Izoh o‘chirilgan');return}
  socialCommentTarget=id;await openMod(r.data.mod_id);
}
function notificationEnabled(){
  return localStorage.getItem('mw_notifs_ui')!=='off';
}
const pushPublicKey='BJqPU4nlhyEUPhnK2C0NqBOonmyXVs-xZnMdmpKR3yzTySJruuxu16aqOsiLzB0N68MUo9AGvLCGlVgy1EI_Glk';
function pushSupported(){
  return 'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window;
}
async function syncPushDevice(){
  if(!pushSupported()||!('caches' in window))return;
  const uid=S.u?.id;
  const cache=await caches.open('mw-device-notification-settings');
  const record=new URL('push-device',new URL('./',location.href)).href;
  if(!uid||!notificationEnabled()||Notification.permission!=='granted'){
    await cache.delete(record);
    return;
  }
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Bildirishnoma xizmati hali tayyor emas')),7000))]);
  let sub=await reg.pushManager.getSubscription();
  if(!sub){
    const bytes=Uint8Array.from(atob(pushPublicKey.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0));
    sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
  }
  if(S.u?.id!==uid||!notificationEnabled())return;
  const keys=sub.toJSON().keys;
  check(await DB.from('mw_push_devices').upsert({user_id:uid,endpoint:sub.endpoint,p256dh:keys.p256dh,auth:keys.auth}));
  if(S.u?.id===uid&&notificationEnabled())await cache.put(record,new Response(uid));
}
// Ask only for storage persistence, never blanket access to personal files.
function mw21NetworkStatus(){
 let banner=document.getElementById('mw21Offline');
 if(!banner){banner=document.createElement('div');banner.id='mw21Offline';banner.className='mw21-offline';banner.setAttribute('role','status');document.body.append(banner);}
 banner.textContent=ux('Internet aloqasi yo‘q');banner.hidden=navigator.onLine;
}
window.addEventListener('offline',mw21NetworkStatus);
let mw22SyncTimer=0,mw22SyncRunning=false,mw22LastSync=0;
function mw22ScheduleSync(){
  clearTimeout(mw22SyncTimer);
  mw22SyncTimer=setTimeout(async()=>{
    if(mw22SyncRunning||!navigator.onLine||document.hidden||!S.u||S.page!=='chat'||Date.now()-mw22LastSync<3000)return;
    mw22SyncRunning=true;mw22LastSync=Date.now();
    const uid=S.u.id;
    try{await Promise.allSettled([mw22RefreshInbox(),window.MWChat?.load?.(),window.MWV11?.loadPrefs?.(),window.MWV11?.syncVisible?.()]);if(S.u?.id===uid)notificationCount().catch(console.warn);}
    finally{mw22SyncRunning=false;}
  },500);
}
window.addEventListener('online',()=>{mw21NetworkStatus();mw22ScheduleSync();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mw22ScheduleSync();});
mw21NetworkStatus();
function mwStorageText(key){
 const labels={uz:{title:'Saytni tezroq ochish',body:'Sayt keshi va shu qurilmadagi akkaunt seanslarini brauzer xotirasida uzoqroq saqlashga ruxsat berasizmi? Ruxsat bermasangiz ham sayt ishlaydi.',yes:'Ruxsat berish',no:'Hozircha yo‘q',ok:'Brauzer xotirasi ruxsati berildi',fallback:'Oddiy kesh ishlashda davom etadi'},ru:{title:'Ускорить загрузку сайта',body:'Разрешить дольше хранить файлы сайта в памяти браузера?',yes:'Разрешить',no:'Не сейчас',ok:'Постоянное хранение разрешено',fallback:'Обычный кэш продолжит работать'},en:{title:'Load the site faster',body:'Allow site files to stay in browser storage longer?',yes:'Allow',no:'Not now',ok:'Persistent storage enabled',fallback:'Normal caching remains enabled'}};
 return labels[S.lang]?.[key]||labels.uz[key];
}
let mwStorageChecking=false,mwStorageShown=false;
async function mwOfferStorage(){
 if(mwStorageChecking||mwStorageShown||!navigator.storage?.persist||!navigator.storage?.persisted)return false;
 mwStorageChecking=true;
 const show=async()=>{
   if(mwStorageShown||await navigator.storage.persisted())return false;
   if(document.getElementById('mw-storage-offer'))return true;
   document.getElementById('push-offer')?.remove();
   const offer=document.createElement('aside');offer.id='mw-storage-offer';offer.className='mw-storage-offer';
   offer.setAttribute('role','region');offer.setAttribute('aria-label',mwStorageText('title'));
   offer.innerHTML='<strong>'+e(mwStorageText('title'))+'</strong><p>'+e(mwStorageText('body'))+'</p><div class="buttons"><button type="button" class="btn small" data-storage-allow>'+e(mwStorageText('yes'))+'</button><button type="button" class="btn small ghost" data-storage-later>'+e(mwStorageText('no'))+'</button></div>';
   offer.addEventListener('click',async ev=>{
     const button=ev.target.closest('[data-storage-allow],[data-storage-later]');if(!button||button.disabled)return;
     offer.querySelectorAll('button').forEach(b=>b.disabled=true);
     if(button.hasAttribute('data-storage-allow')){
       try{toast(mwStorageText(await navigator.storage.persist()?'ok':'fallback'));}catch{toast(mwStorageText('fallback'));}
     }
     offer.remove();offerPush();
   });
   document.body.append(offer);
   mwStorageShown=true;
   // If declined, offer again on the next page load, not repeatedly in the same page.
   return true;
 };
 try{return navigator.locks?.request?await navigator.locks.request('mw-storage-offer-v2',show):await show();}
 catch(err){console.warn('Persistent storage:',err);return false;}
 finally{mwStorageChecking=false;}
}
function offerPush(){
  if(document.getElementById('mw-storage-offer'))return;
  if(!pushSupported()||Notification.permission!=='default'||!notificationEnabled()||localStorage.getItem('mw-push-asked-v1'))return;
  if(document.getElementById('push-offer'))return;
  const offer=document.createElement('aside');
  offer.id='push-offer';
  offer.innerHTML='<strong>Telefon bildirishnomalari</strong><p>Yangi xabar va obunachilar haqida telefoningizda bildirishnoma olasizmi?</p><div class="buttons">'+btn('pushAllow','Ruxsat berish')+btn('pushLater','Hozircha yo‘q','','ghost')+'</div>';
  document.body.appendChild(offer);
}
async function enablePhonePush(){
  if(!pushSupported()){toast('Bu brauzer telefon bildirishnomalarini qo‘llamaydi.');return}
  const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  if(permission!=='granted'){toast('Bildirishnomalarni brauzerning sayt sozlamalaridan yoqishingiz mumkin.');return}
  localStorage.setItem('mw_notifs_ui','on');
  await syncPushDevice();
  toast(S.u?'Telefon bildirishnomalari yoqildi.':'Ruxsat berildi. Akkauntga kirganda bildirishnomalar ulanadi.');
}
let mwNotificationBusy=false;
function mwUpdateNotificationControls(busy=false){
 const on=notificationEnabled()&&pushSupported()&&Notification.permission==='granted';
 document.querySelectorAll('[data-act="notificationToggle"]').forEach(b=>{
  b.disabled=busy;if(b.classList.contains('mw-setting-toggle')){b.setAttribute('aria-checked',String(on));}else{b.textContent=ux(on?'O‘chirish':'Yoqish');}b.setAttribute('aria-busy',String(busy));
  const row=b.closest('.settings-row');const state=row?.querySelector('[data-mw-notification-state]');if(state)state.textContent=ux(on?'Yoqilgan':'O‘chirilgan');
 });
}
async function toggleNotifications(){
 if(mwNotificationBusy)return;
 if(!pushSupported()){toast('Bu brauzer telefon bildirishnomalarini qo‘llamaydi.');return;}
 mwNotificationBusy=true;
 const wasOn=notificationEnabled()&&Notification.permission==='granted';
 try{
  if(wasOn){
   localStorage.setItem('mw_notifs_ui','off');mwUpdateNotificationControls(true);
   await syncPushDevice();
   toast('Bildirishnomalar o‘chirildi');
   const reg=await navigator.serviceWorker.getRegistration();
   const sub=await reg?.pushManager.getSubscription();
   if(sub&&S.u)DB.from('mw_push_devices').delete().eq('user_id',S.u.id).eq('endpoint',sub.endpoint).then(r=>{if(r.error)console.warn(r.error)});
   // Keep the browser subscription for quick re-enabling; the local
   // service worker blocks delivery while this device is disabled.
  }else{
   const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
   if(permission!=='granted'){toast('Brauzer sozlamalaridan bildirishnomalarga ruxsat bering');return;}
   localStorage.setItem('mw_notifs_ui','on');mwUpdateNotificationControls(true);
   await syncPushDevice();toast(S.u?'Bildirishnomalar yoqildi':'Ruxsat berildi. Akkauntga kiring.');
  }
 }catch(err){
  console.warn(err);
  if(!wasOn)localStorage.setItem('mw_notifs_ui','off');
  toast('Bildirishnoma ulanishida xato. Qayta urinib ko‘ring.');
 }finally{mwNotificationBusy=false;mwUpdateNotificationControls();}
}
async function savedModal(liked=false){
  if(!requireUser())return;
  const uid=S.u.id;
  const heading=liked?(S.lang==='ru'?'Понравившиеся моды':S.lang==='en'?'Liked mods':'Likelarim'):t('saved');
  dialog(heading,`<div id="savedModalList" class="saved-modal-list">
    <p class="muted">${ux('Yuklanmoqda...')}</p>
  </div>`);
  const holder=$('#savedModalList');
  try{
    let ids;
    if(liked){
      const result=await DB.from('mod_likes').select('mod_id').eq('user_id',uid).limit(500);
      check(result);
      ids=[...new Set((result.data||[]).map(row=>row.mod_id))];
    }else{
      await loadSavedIds();
      ids=[...S.savedIds];
    }
    if(!holder.isConnected||S.u?.id!==uid)return;
    if(!ids.length){
      holder.innerHTML=`<div class="empty">${ico(liked?'heart':'bookmark',30)}
        <p>${liked?(S.lang==='ru'?'Нет понравившихся модов':S.lang==='en'?'No liked mods yet':'Hozircha like bosilgan modlar yo‘q'):ux('Saqlangan modlar yo‘q')}</p></div>`;
      return;
    }
    const result=await DB.from('mods')
      .select('id,shares_count,author_id,title,description,category,game_version,cover_path,status,likes_count,downloads_count,saves_count,comments_count,views_count,title_uz,title_ru,title_en,description_uz,description_ru,description_en,created_at')
      .in('id',ids.slice(0,90)).eq('status','approved').limit(90);
    check(result);
    if(!holder.isConnected)return;
    result.data.forEach(cacheMod);
    holder.innerHTML=result.data.map(m=>`<button class="saved-modal-row" data-act="mod"
      data-id="${e(m.id)}">
      ${m.cover_path?`<img src="${e(cover(m.cover_path))}" loading="lazy" alt="">`:ico('package',26)}
      <span>${e(localModTitle(m))}<small>${e(m.game_version)} · ${e(m.category)}</small></span>
      ${ico('arrow',18)}
    </button>`).join('')||blank();
  }catch(err){
    if(holder.isConnected)holder.textContent=err.message;
  }
}
function winterSetting(){
  return `<div class="settings-row winter-setting"><label class="mw-setting-line">
    <span class="mw-setting-copy"><strong>${t('winterBackground')}</strong><small>${t('winterBackgroundHelp')}</small></span>
    <input class="mw-setting-toggle" type="checkbox" role="switch" id="winterBackground" ${document.documentElement.dataset.winterBackground==='off'?'':'checked'}>
  </label></div>`;
}
function notificationSetting(on){
  return `<div class="settings-row"><div class="mw-setting-line">
    <span class="mw-setting-copy"><strong>${ico('bell',19)} ${t('notifications')}</strong><small>Chat xabarlari, layklar, izohlar, obunachilar va arizalar haqida telefoningizda xabar oling.</small></span>
    <button type="button" class="mw-setting-toggle" role="switch" aria-label="${t('notifications')}" aria-checked="${on}" data-act="notificationToggle"></button>
  </div></div>`;
}
async function settings(){
  if(!S.u){
    dialog(t('settings'),`<div class="settings-stack"><button class="mw24-menu-row" data-act="accounts">${ico('users',22)}<span>Akkauntlar</span><span>${ico('arrow',18)}</span></button>${window.MW3?.settingsTools()||''}${winterSetting()}${notificationSetting(notificationEnabled()&&pushSupported()&&Notification.permission==='granted')}</div>`);
    return;
  }
  if(!requireUser())return;
  const uid=S.u.id;
  dialog(t('settings'),'<div id="mw-settings-loading" class="muted" role="status">'+e(ux('Yuklanmoqda...'))+'</div>');
  const settingsLoading=$('#mw-settings-loading');
  const [fresh,badge]=await Promise.all([DB.from('profiles').select('verified,verified_until').eq('id',uid).maybeSingle(),DB.from('verification_requests').select('id').eq('user_id',uid).eq('status','pending').maybeSingle()]);
  check(fresh);check(badge);if(S.u?.id!==uid)return;if(fresh.data&&S.me)Object.assign(S.me,fresh.data);
  const on=notificationEnabled()&&pushSupported()&&Notification.permission==='granted';
  if(S.u?.id!==uid||!settingsLoading?.isConnected)return;
  dialog(t('settings'),`
    <div class="settings-stack">
      <button class="mw-settings-account" data-act="accounts">${avatar(S.me)}<span><strong>@${e(S.me?.username||"Profil")}${tick(S.me)}</strong></span><span>${ico("arrow",18)}</span></button>
      <h3>Ko‘rinish</h3>
      ${window.MW3?.settingsTools()||''}
      ${winterSetting()}
      <h3>Akkaunt</h3>
      <div class="mw24-menu"><button class="mw24-menu-row" type="button" data-mw24="privacy"><span class="mw24-menu-icon">${ico('shield',22)}</span><span>Maxfiylik va xavfsizlik</span><span class="mw24-chevron">${ico('back',17)}</span></button></div>
      <div class="settings-row">
        <b>${ico('globe',19)} ${t('language')}</b>
        <select class="field" id="language">
          <option value="uz" ${S.lang==='uz'?'selected':''}>O‘zbekcha</option>
          <option value="ru" ${S.lang==='ru'?'selected':''}>Русский</option>
          <option value="en" ${S.lang==='en'?'selected':''}>English</option>
        </select>
      </div>
      <h3>Bildirishnomalar va ilova</h3>
      <div class="mw24-menu"><button class="mw24-menu-row" data-mw24="cache">${ico("folder",21)}<span>Xotira boshqaruvi</span><span class="mw24-chevron">${ico("back",17)}</span></button></div>
      ${notificationSetting(on)}
      <div class="settings-row">
        <b>${ico('badge',18)} ${t('request')}</b>
        ${S.me?.verified&&(!S.me.verified_until||new Date(S.me.verified_until)>new Date())?'<span class="status">Tasdiqlangan</span><small class="muted">'+(S.me.verified_until?'Amal qilish muddati: '+e(new Date(S.me.verified_until).toLocaleDateString('uz-UZ')):'Muddatsiz')+'</small>':
          badge.data?'<span class="status">Ariza tekshiruvda</span>':btn('badgeRequest','Ko‘k belgi so‘rovi','','ghost')}
      </div>
      <div class="settings-row">
        <b>${ico('download',18)} Ilova sifatida</b>
        ${btn('installApp','O‘rnatish','','ghost')}
      </div>

      ${S.me?.is_admin&&S.me.username==='admin'?
        `<div class="settings-row settings-admin">
           <b>${ico('shield',21)} Admin boshqaruvi</b>
           ${btn('admin','Admin panelini ochish')}
         </div>`:''}
      <button class="mw-logout" data-act="logout">Chiqish</button>
    </div>`);
}
document.addEventListener('change',async event=>{
 const input=event.target;if(input.id!=='mwGroupApprovalSetting'||!S.u)return;
 const uid=S.u.id,value=input.checked;input.disabled=true;
 try{check(await DB.from('mw_chat_settings').upsert({user_id:uid,require_group_approval:value}));toast('Sozlama saqlandi');}catch(err){input.checked=!value;toast(err.message)}finally{input.disabled=false;}
});
async function badgeRequest(){
  if(!requireUser())return;const uid=S.u.id;const pending=await DB.from('verification_requests').select('id').eq('user_id',uid).eq('status','pending').maybeSingle();check(pending);if(S.u?.id!==uid)return;if(pending.data){toast('Arizangiz tekshiruvda');await settings();return}
  dialog(t('request'),`
    <form id="badgeForm">
      <div class="formgroup">
        <label>
          Nima sababdan ko‘k belgi olishingiz kerak?
        </label>
        <textarea class="field" name="reason"
          minlength="10" maxlength="800" required></textarea>
      </div>
      <button class="btn">${t('send')}</button>
    </form>`)
}
function report(kind,id){
  if(!requireUser())return;
  dialog(t('report'),`
    <form id="reportForm" data-kind="${kind}" data-id="${id}">
      <div class="formgroup">
        <label>Sabab</label>
        <textarea class="field" name="reason"
          minlength="5" maxlength="500" required></textarea>
      </div>
      <button class="btn danger">${t('send')}</button>
    </form>`)
}
async function admin(){
  if(!S.me?.is_admin||S.me.username!=='admin')throw Error('Faqat @admin');
  dialog(t('admin'),`
    <div class="admin-dashboard">
      <div class="admin-dashboard-title">${ico('shield',24)}
        <div><h3>Modlar tekshiruvi</h3><p class="muted mini">Tasdiqlash uchun modni oching</p></div>
      </div>
      <div id="mw24Stats" aria-live="polite"></div>
      <div id="adminPending">
        <p class="muted">Tekshiruvdagi modlar yuklanmoqda...</p>
      </div>
      <details class="admin-section" data-admin-section="badges">
        <summary>${ico('badge',20)} Ko‘k belgi so‘rovlari ${ico('arrow',17)}</summary>
        <div class="admin-lazy">Ochilganda yuklanadi.</div>
      </details>
      <details class="admin-section" data-admin-section="groupbadges">
        <summary>${ico('badge',20)} Guruh va chat ko‘k belgi arizalari ${ico('arrow',17)}</summary>
        <div class="admin-lazy">Ochilganda yuklanadi.</div>
      </details>
      <details class="admin-section" data-admin-section="reports">
        <summary>${ico('flag',20)} Shikoyatlar ${ico('arrow',17)}</summary>
        <div class="admin-lazy">Ochilganda yuklanadi.</div>
      </details>
      <details class="admin-section" data-admin-section="all">
        <summary>${ico('folder',20)} Barcha modlar ${ico('arrow',17)}</summary>
        <div class="admin-lazy">Ochilganda yuklanadi.</div>
      </details>
      <details class="admin-section" data-admin-section="people">
        <summary>${ico('users',20)} Foydalanuvchilar ${ico('arrow',17)}</summary>
        <div class="admin-lazy">Ochilganda yuklanadi.</div>
      </details>
    </div>`);
  window.MW24?.stats();
  const panel=$('#adminPending');
  document.querySelectorAll('[data-admin-section]').forEach(section=>{
    section.addEventListener('toggle',()=>{
      if(section.open&&!section.dataset.loaded){
        section.dataset.loaded='1';
        loadAdminSection(section.dataset.adminSection,section).catch(err=>{
          if(section.isConnected){
            section.dataset.loaded='';
            section.querySelector('.admin-lazy').textContent=err.message;
          }
        });
      }
    });
  });
  const res=await DB.from('mods')
    .select('id,shares_count,author_id,title,description,category,game_version,cover_path,file_path,status,created_at')
    .eq('status','pending').order('created_at',{ascending:true}).limit(60);
  check(res);
  if(!panel.isConnected)return;
  res.data.forEach(cacheMod);
  panel.innerHTML=res.data.length?res.data.map(m=>
    `<button class="admin-mod-row" data-act="adminModDetail" data-id="${e(m.id)}">
      <span class="mod-name">${ico('package',18)} ${e(m.title)}</span>
      <span class="mod-open">${ico('arrow',16)}</span>
    </button>`).join(''):'<p class="muted">Hozir tekshiruvdagi mod yo‘q.</p>';
}
async function loadAdminSection(section,target){
  const holder=target.querySelector('.admin-lazy');
  if(!holder)return;
  holder.textContent='Yuklanmoqda...';
  let html='';
  if(section==='badges'){
    const r=await DB.from('verification_requests')
      .select('id,user_id,reason,status').eq('status','pending').limit(35);
    check(r);
    const people=await users(r.data.map(v=>v.user_id));
    html=r.data.map(v=>`<div class="item">
      <div class="row">${avatar(people[v.user_id])}<button class="linkbtn" data-act="user" data-id="${e(v.user_id)}">@${e(people[v.user_id]?.username||"")}${tick(people[v.user_id])}</button></div>
      <p class="wrap">${e(v.reason)}</p>
      <div class="buttons">${adminBtn('approve_verification',t('approve'),v.id)}
       ${adminBtn('reject_verification',t('reject'),v.id,'danger')}</div>
    </div>`).join('')||blank();
  }else if(section==='groupbadges'){
    const r=await DB.from('mw_group_badge_requests').select('id,group_id,requester_id,reason')
      .eq('status','pending').order('created_at',{ascending:true}).limit(60);
    check(r);
    const owners=await users(r.data.map(req=>req.requester_id));
    const groups=r.data.length?check(await DB.from('mw_groups').select('id,name,username')
      .in('id',r.data.map(req=>req.group_id))):[];
    const gm=new Map(groups.map(g=>[g.id,g]));
    html=r.data.map(req=>`<div class="item">
      <strong>${e(gm.get(req.group_id)?.name||'Guruh')}</strong>
      <small class="muted">@${e(gm.get(req.group_id)?.username||'maxfiy')} · Egasi: @${e(owners[req.requester_id]?.username||'...')}</small>
      <p class="wrap">${e(req.reason)}</p>
      <div class="buttons">${btn('groupBadgePreview','Chatni tekshirish',req.group_id,'ghost')}${adminBtn('approve_group_badge','Tasdiqlash',req.id)}
      ${adminBtn('reject_group_badge','Rad etish',req.id,'danger')}</div></div>`).join('')||blank();
  }else if(section==='reports'){
    const r=await DB.from('reports')
      .select('id,target_kind,target_id,reason,status').eq('status','pending').limit(40);
    check(r);
    html=r.data.map(x=>`<div class="item">
      <b>${e(x.target_kind)}</b><p>${e(x.reason)}</p>
      <div class="buttons">${adminBtn('resolve_report','Yopish',x.id)}
        ${x.target_kind==='mod'?adminBtn('delete_mod',t('delete'),x.target_id,'danger'):''}
        ${x.target_kind==='profile'?adminBtn('ban',t('ban'),x.target_id,'danger'):''}
      </div></div>`).join('')||blank();
  }else if(section==='all'){
    const r=await DB.from('mods').select('id,title,status,created_at')
      .order('created_at',{ascending:false}).limit(50);
    check(r);
    html=r.data.map(m=>`<div class="item admin-simple-mod">
      <b>${e(m.title)}</b><span class="status">${e(m.status)}</span>
      <div class="buttons">${btn('mod','Ko‘rish',m.id,'ghost')}
        ${adminBtn('delete_mod',t('delete'),m.id,'danger')}</div>
    </div>`).join('')||blank();
  }else if(section==='people'){
    const r=await DB.from('profiles')
      .select('id,public_id,username,avatar_url,is_admin,verified,banned_permanently,banned_until')
      .order('public_id',{ascending:false}).limit(80);
    check(r);
    setCachedProfiles(r.data);
    html=r.data.map(p=>`<div class="item row">
      <span class="status">#${p.public_id}</span>
      ${miniUser(p)}
      ${p.is_admin?'ADMIN':adminBtn(banned(p)?'unban':'ban',
        banned(p)?t('unban'):t('ban'),p.id,banned(p)?'ghost':'danger')}
      ${p.verified?adminBtn('remove_verification','Belgini olib tashlash',p.id,'ghost'):''}
    </div>`).join('')||blank();
  }
  if(holder.isConnected)holder.innerHTML=html;
}
async function adminModDetail(id,preview=true){
  if(!S.me?.is_admin||S.me.username!=='admin')
    throw Error('Faqat @admin');
  const generation=++modalGeneration;
  let m=getCachedMod(id);
  if(!m?.description||!m?.file_path){
    dialog('Mod tekshirilmoqda',`<div class="mod-loading">
      <div class="skeleton-art"></div><p>Mod ma’lumotlari ochilmoqda...</p>
      </div>`);
    try{
      const result=await DB.from('mods').select('id,shares_count,author_id,title,description,category,game_version,cover_path,file_path,status,created_at')
        .eq('id',id).single();
      m=cacheMod(check(result));
    }catch(err){
      if(generation===modalGeneration)
        dialog('Ko‘rib bo‘lmadi',`<p>${e(err.message)}</p>
          ${btn('adminModDetail','Qayta sinash',id,'ghost')}`);
      return;
    }
    if(generation!==modalGeneration||!$('#overlay').classList.contains('open'))return;
  }
  const actions=`<div class="admin-review-actions">
    ${btn('adminEditMod','Tahrirlash',id,'ghost')}
    ${m.status==='pending'?adminBtn('approve_mod','Tasdiqlash',id):''}
    ${m.status==='pending'?adminBtn('reject_mod','Rad etish',id,'danger'):''}
    ${btn('admin','Ro‘yxatga qaytish', '', 'ghost')}
  </div>`;
  dialog(m.title,`
    <section class="admin-mod-preview">
      ${m.cover_path?`<img class="admin-preview-image" loading="eager"
        decoding="async" src="${e(cover(m.cover_path))}" alt="Mod rasmi">`:''}
      <span class="status">${e(m.status)}</span>
      <p><b>Muallif:</b> <span id="adminPreviewAuthor">Yuklanmoqda...</span></p>
      <p><b>Versiya:</b> ${e(m.game_version)} · <b>Tur:</b> ${e(m.category)}</p>
      <p class="wrap">${e(m.description)}</p>
      <p class="admin-current-file"><b>Fayl:</b> ${e(m.file_path?.split('/').pop()||'—')}</p>
      ${actions}
    </section>`);
  const p=knownProfiles.get(m.author_id)?.p||S.cache?.[m.author_id];
  const label=$('#adminPreviewAuthor');
  if(p&&label)label.innerHTML='@'+e(p.username)+tick(p);
  else if(label){
    users([m.author_id]).then(mp=>{
      const slot=$('#adminPreviewAuthor');
      if(slot&&generation===modalGeneration)slot.innerHTML=
        mp[m.author_id]?'@'+e(mp[m.author_id].username)+tick(mp[m.author_id]):'—';
    }).catch(()=>{const slot=$('#adminPreviewAuthor');if(slot)slot.textContent='—'});
  }
}
async function adminEditMod(id){
  if(!S.me?.is_admin||S.me.username!=='admin')
    throw Error('Faqat @admin');
  const m=check(await DB.from('mods').select('*').eq('id',id).single());
  dialog(m.title,modFields(m,true));
}
function adminBtn(action,text,id,extra=''){
  return `<button class="btn small ${extra}"
    data-act="adminAction" data-cmd="${action}"
    data-id="${id}">${ico(action.startsWith('approve')?'check':action.startsWith('reject')?'x':action==='delete_mod'?'trash':'shield',17)}<span>${cleanButtonText(text)}</span></button>`
}
async function groupBadgePreview(id){
 if(!S.me?.is_admin||S.me.username!=='admin')return;
 const [gr,req]=await Promise.all([DB.from('mw_groups').select('*').eq('id',id).single(),DB.from('mw_group_badge_requests').select('id,reason').eq('group_id',id).eq('status','pending').maybeSingle()]);
 const g=check(gr),request=check(req);
 if(!request){toast('Ariza tekshiruvda emas');await admin();return}
 const people=await users([g.owner_id],true);
 dialog('Chat arizasini tekshirish',`<button type="button" class="mw-review-group-link" data-act="groupBadgeOpenChat" data-id="${e(id)}">${avatar({avatar_url:g.avatar_url,username:g.name},true)}<span><strong>${e(g.name)}</strong><small>@${e(g.username||'maxfiy')}</small></span>${ico('arrow',20)}</button><h3>Egasi</h3><div class="row">${avatar(people[g.owner_id])}${miniUser(people[g.owner_id])}</div><h3>Ariza sababi</h3><p class="wrap">${e(request.reason)}</p><div class="buttons">${adminBtn('approve_group_badge','Tasdiqlash',request.id)}${adminBtn('reject_group_badge','Rad etish',request.id,'danger')}</div>`);
}
async function groupBadgeOpenChat(id){
 if(!S.me?.is_admin||S.me.username!=='admin')return;
 const pending=check(await DB.from('mw_group_badge_requests').select('id').eq('group_id',id).eq('status','pending').maybeSingle());
 if(!pending){toast('Ariza tekshiruvda emas');return;}
 close();S.chatId='g:'+id;S.mw11MobileOpen=true;await go('chat');await window.MWChat?.openGroup?.(id);
}
const mwBadgeActionsInFlight=new Set();
async function freshAdminBadges(){mwDialogStack.length=0;mwBackRestoring=true;try{await admin();const section=document.querySelector('[data-admin-section="badges"]');if(section)section.open=true;}finally{mwBackRestoring=false;mwSyncRoute();}}
async function adminAction(cmd,id,chosenDays=undefined){
  if(!S.me?.is_admin||S.me.username!=='admin')return;
  if(cmd==='approve_group_badge'||cmd==='reject_group_badge'){
    if(cmd==='approve_group_badge'&&chosenDays===undefined){
      dialog('Chat uchun ko‘k belgi muddati',`<div class="mw-badge-duration"><label for="mwBadgeDays">Amal qilish muddati (kun)</label><input class="field" type="number" id="mwBadgeDays" min="1" max="3650" placeholder="Masalan, 30"><p class="muted">Bo‘sh qoldirilsa, muddatsiz beriladi.</p><div class="buttons">${btn('admin','Bekor qilish','','ghost')}${btn('groupBadgeApproveConfirm','Tasdiqlash',id)}</div></div>`);return;
    }
    check(await DB.rpc('mw_review_group_badge',{p_id:id,p_approve:cmd==='approve_group_badge',p_days:chosenDays??null}));
    toast(cmd==='approve_group_badge'?'Guruh tasdiqlandi':'Ariza rad etildi');await admin();return;
  }
  let days=null,note=null;
  if(cmd==='approve_verification'||cmd==='reject_verification'){
    if(mwBadgeActionsInFlight.has(id))return;
    const current=check(await DB.from('verification_requests').select('id,status').eq('id',id).maybeSingle());
    if(!current||current.status!=='pending'){toast(current?.status==='approved'?'Bu ariza avval tasdiqlangan':current?.status==='rejected'?'Bu ariza avval rad etilgan':'Ariza topilmadi');await freshAdminBadges();return;}
  }
  if(cmd==='approve_verification'&&chosenDays===undefined){
    dialog('Ko‘k belgi muddati',`<div class="mw-badge-duration"><label for="mwBadgeDays">Amal qilish muddati (kun)</label><input class="field" type="number" id="mwBadgeDays" min="1" max="3650" placeholder="Masalan, 30"><p class="muted">Bo‘sh qoldirilsa, muddatsiz beriladi.</p><div class="buttons">${btn('adminBadges','Bekor qilish','','ghost')}${btn('badgeApproveConfirm','Tasdiqlash',id)}</div></div>`);return;
  }
  if(cmd==='approve_verification')days=chosenDays;
  if(cmd==='ban'){
    let raw=await mwPrompt(
      'Necha kun? Bo‘sh qoldirsang muddatsiz bo‘ladi:',''
    );
    if(raw===null)return;
    if(raw.trim()){
      days=Number(raw);
      if(!Number.isInteger(days)||days<1||days>3650)
        throw Error('1–3650 kun kiriting')
    }
  }
  if(cmd==='reject_mod'){
    note=await mwPrompt('Rad etish sababi:','');
    if(note===null)return
  }
  if(['delete_mod','ban'].includes(cmd)&&
    !await mwConfirm('Tasdiqlaysizmi?'))return;
  if(cmd==='approve_verification'||cmd==='reject_verification'){
    if(mwBadgeActionsInFlight.has(id))return;
    mwBadgeActionsInFlight.add(id);
    const controls=[...document.querySelectorAll('#overlay [data-act="badgeApproveConfirm"],#overlay [data-act="adminAction"]')];controls.forEach(b=>b.disabled=true);
    try{
      const result=await DB.rpc('admin_action',{p_action:cmd,p_id:id,p_days:days,p_note:note});
      if(result.error?.message?.includes('Request not found')){toast('Ariza avval ko‘rib chiqilgan');await freshAdminBadges();return;}
      check(result);toast(cmd==='approve_verification'?'Ko‘k belgi tasdiqlandi':'Ariza rad etildi');await freshAdminBadges();return;
    }finally{mwBadgeActionsInFlight.delete(id);controls.forEach(b=>b.disabled=false);}
  }
  check(await DB.rpc('admin_action',{
    p_action:cmd,p_id:id,p_days:days,p_note:note
  }));
  toast('Bajarildi');
  await admin()
}

// BARCHA TUGMALAR
window.addEventListener('click',async event=>{
  let a=event.target.closest('[data-go],[data-act]');
  if(!a)return;
  try{
    if(a.dataset.go){
      close();
      if(a.dataset.go==='home')S.homeView='all';
      if(a.dataset.go==='chat'){S.mw11MobileOpen=false;window.MWV11?.resetMobileThread?.();}
      await go(a.dataset.go);
      return
    }
    let act=a.dataset.act,id=a.dataset.id;
    if(act==='close'){await mwRequestDialogBack();}
    else if(act==='self')
      S.u?await go('profile',S.u.id):authBox();
    else if(act==='auth')authBox();
    else if(act==='authSwitch')
      authBox(a.dataset.register==='true',a.dataset.adding==='true');
    else if(act==='accounts')accountMenu();
    else if(act==='accountAdd'){
      if(savedAccounts().length>=ACCOUNT_MAX)
        throw Error('5 ta akkaunt limiti tugadi');
      authBox(false,true);
    }
    else if(act==='accountSwitch')await switchAccount(id);
    else if(act==='accountForget'){
      if(id===S.u?.id)return;
      if(!await mwConfirm('Bu akkaunt faqat shu qurilmaning ro‘yxatidan olib tashlansinmi?'))return;
      forgetAccount(id);await accountMenu();
    }

    else if(act==='accountProfile'){
      close();
      if(S.u)await go('profile',S.u.id);
      else authBox();
    }
    else if(act==='user'){
      close();
      await go('profile',id)
    }
    else if(act==='mod')await openMod(id);
    else if(act==='modShare')await modShare(id);
    else if(act==='sharePeer'){a.classList.toggle('selected');a.setAttribute('aria-pressed',String(a.classList.contains('selected')));const n=document.querySelectorAll('#sharePeers .selected').length;const b=$('.mw-share-send');$('.mw-share-compose').hidden=!n;b.disabled=!n;b.textContent=n?'Yuborish ('+n+')':'Yuborish'}
    else if(act==='shareSend')await sendSharedMod(a);
    else if(act==='shareSave'){await toggleTable('mod_saves',id);a.classList.toggle('selected',S.savedIds?.has(id))}
    else if(act==='pushAllow'||act==='pushLater'){
      localStorage.setItem('mw-push-asked-v1','1');
      document.getElementById('push-offer')?.remove();
      if(act==='pushAllow')await enablePhonePush();
      mwOfferStorage().catch(console.warn);
    }
    else if(act==='settings')await settings();
    else if(act==='notificationToggle')await toggleNotifications();
    else if(act==='savedFromProfile'||act==='savedFromSettings')await savedModal();
    else if(act==='likedFromProfile')await savedModal(true);
    else if(act==='notifications')await notifications();
    else if(act==='socialActivity')await socialActivity();
    else if(act==='socialFollow')await socialFollow(id,a);
    else if(act==='socialComment')await socialComment(id);
    else if(act==='sort'){
      S.sort=a.dataset.sort;
      S.visibleMods=12;
      await home();
    }
    else if(act==='homeView'){
      if(a.dataset.view==='saved'&&!S.u){authBox();return}
      S.homeView=a.dataset.view;
      S.visibleMods=12;
      document.querySelectorAll('[data-view]').forEach(x=>
        x.classList.toggle('on',x.dataset.view===S.homeView));
      if(S.homeView==='saved'){
        await loadSavedIds();
        await loadExtraSavedMods();
      }
      filterMods();
    }
    else if(act==='moreMods'){
      const total=mwFilteredRows().length;
      if(!S.query.trim()&&S.visibleMods>=total&&S.hasMore)await fetchMoreFeed();
      else{S.visibleMods+=12;filterMods()}
    }
    else if(act==='follow')await toggleFollow(id,a);
    else if(act==='profileInfo')await profileInfo(id);
    else if(act==='profileMods')
      $('#profileMods')?.scrollIntoView({behavior:'smooth',block:'start'});
    else if(act==='followers'||act==='following')
      await followList(act,id);
    else if(act==='editProfile')editProfile();
    else if(act==='editMod')await editMod(id);
    else if(act==='adminModDetail')
      await adminModDetail(id,true);
    else if(act==='adminEditMod')await adminEditMod(id);
    else if(act==='removeMod')await removeMod(id);
    else if(act==='like')await toggleTable('mod_likes',id);
    else if(act==='commentLike')await toggleCommentLike(id);
    else if(act==='saveMod')await toggleTable('mod_saves',id);
    else if(act==='quickSave')await toggleTable('mod_saves',id,false);
    else if(act==='download')await download(id);
    else if(act==='reportMod')report('mod',id);
    else if(act==='reportUser')report('profile',id);
    else if(act==='reportMsg')report('message',id);
    else if(act==='removeComment'){
      if(await mwConfirm('Izoh o‘chirilsinmi?')){
        check(await DB.from('comments').delete().eq('id',id));
        await comments($('#commentList').dataset.mod)
      }
    }
    else if(act==='tab'){
      S.tab=a.dataset.tab;
      await community();
    }
    else if(act==='invite')inviteBox();
    else if(act==='join'){
      if(!requireUser())return;
      check(await DB.from('play_joins').insert({
        play_id:id,user_id:S.u.id
      }));
      toast('Taklifga qo‘shildingiz. Qatnashchilarga xabar yuborildi.');
      S.communityData=null;clearScreenCache();
      await community();
    }
    else if(act==='leavePlay'){
      if(!requireUser())return;
      check(await DB.from('play_joins').delete()
        .eq('play_id',id).eq('user_id',S.u.id));
      S.communityData=null;clearScreenCache();
      await community();
    }
    else if(act==='playMembers')await playMembers(id);
    else if(act==='removeInvite'){
      if(await mwConfirm('Taklif o‘chirilsinmi?')){
        check(await DB.from('play_posts').delete().eq('id',id));
        await community()
      }
    }
    else if(act==='chooseChat')chooseChat();
    else if(act==='worldOpen'){S.mw11MobileOpen=true;await window.MWChat?.openGroup?.(MW_WORLD_GROUP);}
    else if(act==='worldJoin'){
      await worldUpdate({joined:true});
      await worldConversation();
    }
    else if(act==='worldLeave'){
      if(!await mwConfirm('Umumiy chatdan chiqmoqchimisiz?'))return;
      if(!await mwConfirm('Tasdiqlang: umumiy chat ro‘yxatdan chiqadi, keyin qayta qo‘shilishingiz mumkin.'))return;
      await worldUpdate({joined:false});
      await worldConversation();
    }
    else if(act==='worldMute'){
      await worldUpdate({muted:!S.worldPref.muted});
      await worldConversation();
    }
    else if(act==='chatStart'){
      close();
      S.chatId=id;
      S.mw11MobileOpen=true;
      await go('chat')
    }
    else if(act==='chatSelect'){S.mw11MobileOpen=true;await conversation(id);}
    else if(act==='startChat'){
      if(!requireUser())return;
      S.chatId=id;
      S.mw11MobileOpen=true;
      await go('chat')
    }
    else if(act==='badgeRequest')await badgeRequest();
    else if(act==='permit'){
      if(!('Notification'in window))
        throw Error('Brauzeringiz qo‘llamaydi');
      toast(await Notification.requestPermission())
    }
    else if(act==='markRead'){
      check(await DB.from('notifications')
        .update({is_read:true}).eq('user_id',S.u.id).in('kind',REQUEST_KINDS));
      await notificationCount();
      await notifications()
    }
    else if(act==='installApp')await installApp();
    else if(act==='admin')await admin();
    else if(act==='adminBadges'){
      await admin();
      const section=document.querySelector('[data-admin-section="badges"]');
      if(section){section.open=true;section.scrollIntoView({block:'nearest',behavior:'smooth'});}
    }
    else if(act==='adminAction')
      await adminAction(a.dataset.cmd,id);
    else if(act==='groupBadgePreview')await groupBadgePreview(id);
    else if(act==='groupBadgeOpenChat')await groupBadgeOpenChat(id);
    else if(act==='groupBadgeSend'){const body=$('#mwAdminChatText').value.trim();if(body){check(await DB.from('mw_group_messages').insert({group_id:id,sender_id:S.u.id,body}));await groupBadgePreview(id)}}
    else if(act==='groupBadgeApproveConfirm'){const raw=$('#mwBadgeDays').value.trim(),days=raw?Number(raw):null;if(days!==null&&(!Number.isInteger(days)||days<1||days>3650))throw Error('1–3650 kun kiriting');await adminAction('approve_group_badge',id,days);}
    else if(act==='badgeApproveConfirm'){const raw=$('#mwBadgeDays').value.trim(),days=raw?Number(raw):null;if(days!==null&&(!Number.isInteger(days)||days<1||days>3650))throw Error('1–3650 kun kiriting');await adminAction('approve_verification',id,days);}
    else if(act==='logout'){
      dialog('Akkauntdan chiqish',`<p>Ushbu akkauntdan chiqmoqchimisiz?</p><div class="buttons">${btn('settings','Bekor qilish','','ghost')}${btn('logoutConfirm','Chiqish','','danger')}</div>`);
    }
    else if(act==='logoutConfirm'){
      const leaving=S.u?.id;
      check(await DB.auth.signOut({scope:'local'}));
      if(leaving)forgetAccount(leaving);
      close();
      await refreshUser();
      await go('home')
    }
  }catch(err){
    console.error(err);
    toast(err.message)
  }
});

// QIDIRUV VA TIL
window.addEventListener('input',ev=>{
  if(ev.target.id==='search'){
    S.query=ev.target.value;
    S.visibleMods=12;
    clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{
      if(S.page==='home')mwRefreshSearch()
    },180);
  }else if(ev.target.id==='accountSearch'){
    filterAccounts()
  }else if(ev.target.id==='newChatSearch'){
    const value=ev.target.value;
    clearTimeout(chatSearchTimer);
    chatSearchTimer=setTimeout(()=>findChatUsers(value).catch(err=>{
      const row=$('#chatSearchResults');
      if(row)row.textContent=err.message;
    }),180);
  }
});
window.addEventListener('change',async ev=>{
  if(ev.target.id==='winterBackground'){
    const enabled=ev.target.checked;
    if(enabled)delete document.documentElement.dataset.winterBackground;
    else document.documentElement.dataset.winterBackground='off';
    try{localStorage.setItem('mw:winter-background',enabled?'on':'off')}catch{}
    return;
  }
  if(ev.target.matches('.file-picker input[type="file"], .mw-avatar-edit input[type="file"]')){
    const x=ev.target;
    const label=document.getElementById('pick-label-'+x.name);
    if(label&&x.files?.[0]){
      label.textContent=x.files[0].name;
      const tile=x.closest('.mw-upload-tile');
      const small=tile?.querySelector('.mw-upload-details small');
      if(small)small.textContent='Tanlandi · '+Math.max(1,Math.ceil(x.files[0].size/1024))+' KB';
      const preview=tile?.querySelector('.mw-upload-preview');
      if(preview&&x.files[0].type.startsWith('image/')){
        const reader=new FileReader();
        reader.onload=()=>{if(tile?.isConnected){preview.src=String(reader.result);preview.hidden=false}};
        reader.readAsDataURL(x.files[0]);
      }
    }
    if(x.name==='avatar'&&x.files?.[0])showAvatarCrop(x.files[0],x);
  }
  if(ev.target.id==='category'){
    S.category=ev.target.value;
    S.visibleMods=12;
    filterMods()
  }else if(ev.target.id==='gameVersion'){
    S.gameVersion=ev.target.value;
    S.visibleMods=12;
    filterMods()
  }else if(ev.target.id==='language'){
    S.lang=ev.target.value;
    localStorage.setItem('mw_lang',S.lang);
    invalidateProfileData();
    close();
    document.documentElement.lang=S.lang;
    document.querySelectorAll('[data-tr]').forEach(
      x=>x.textContent=t(x.dataset.tr)
    );
    location.reload();
  }
});

// FORMALAR
window.addEventListener('submit',async ev=>{
  let f=ev.target;
  if(![
    'authForm','editProfileForm','modForm','inviteForm',
    'msgForm','worldMsgForm','badgeForm','reportForm','commentForm'
  ].includes(f.id))return;
  ev.preventDefault();
  let button=f.querySelector('button[type="submit"],button.btn');
  if(button)button.disabled=true;
  try{
    if(f.id==='authForm')await submitAuth(f);
    else if(f.id==='editProfileForm')await saveProfile(f);
    else if(f.id==='modForm'){
      if(button)button.textContent='Yuborilmoqda... 0%';
      await saveMod(f);
    }
    else if(f.id==='inviteForm'){
      if(!requireUser())return;
      let x=new FormData(f);
      let date=new Date(x.get('date'));
      if(!(date>new Date()))
        throw Error('Kelajakdagi vaqtni tanlang');
      check(await DB.from('play_posts').insert({
        author_id:S.u.id,
        title:x.get('title'),
        game_version:x.get('version'),
        play_mode:x.get('mode'),
        details:x.get('details'),
        play_at:date.toISOString()
      }));
      close();
      S.communityData=null;clearScreenCache();
      await go('community');await window.MW3?.play();
    }
    else if(f.id==='msgForm'){
      if(!requireUser())return;
      const text=String(new FormData(f).get('body')||'').trim();
      const files=window.MWV11?.selectedAttachments?.(f)||[];
      if(!text&&!files.length)return;
      const mediaList=files.length?files:[null];
      if(f.dataset.limited==='true'&&mediaList.length>1){toast('Bir martalik so‘rovda faqat bitta xabar yuborish mumkin');return;}
      const peer=f.dataset.id,reply=window.MWV11?.replyId?.('dm','u:'+peer)||null;
      await window.MWV11.sendQueued('dm',peer,text,files,reply);
      mwMaybeExpireImages().catch(console.warn);
    }
    else if(f.id==='worldMsgForm'){
      if(!requireUser()||S.worldPref?.joined===false)return;
      const text=String(new FormData(f).get('body')||'').trim();
      const files=window.MWV11?.selectedAttachments?.(f)||[];
      if(!text&&!files.length)return;
      await window.MWV11.sendQueued('world','world',text,files,window.MWV11.replyId('world','world'));
    }
    else if(f.id==='badgeForm'){
      if(!requireUser())return;
      const result=await DB.from('verification_requests').insert({
        user_id:S.u.id,
        reason:new FormData(f).get('reason')
      });
      if(result.error?.code==='23505'){toast('Arizangiz allaqachon tekshiruvda');await settings();}
      else{check(result);toast('Ariza yuborildi');await settings();}
    }
    else if(f.id==='reportForm'){
      if(!requireUser())return;
      check(await DB.from('reports').insert({
        reporter_id:S.u.id,
        target_kind:f.dataset.kind,
        target_id:f.dataset.id,
        reason:new FormData(f).get('reason')
      }));
      close();
      toast('Yuborildi')
    }
    else if(f.id==='commentForm'){
      if(!requireUser())return;
      check(await DB.from('comments').insert({
        mod_id:f.dataset.id,
        author_id:S.u.id,
        body:new FormData(f).get('body')
      }));
      f.reset();
      await comments(f.dataset.id)
    }
  }catch(err){
    console.error(err);
    if(f.id==='modForm'){
      modUploadProgress(f,
        Number(f.querySelector('.mw-mod-upload-progress progress')?.value||0),
        'Yuborishda xatolik',err.message||'Internet yoki serverda muammo.');
    }
    toast(err.code==='23505'?(f.id==='authForm'?'Bu username band':'Bu ma’lumot avval saqlangan'):err.message)
  }finally{
    if(f.id==='modForm'&&f.isConnected){
      f.dataset.draftState='draft';
      if(mwDraftActive(f))mwDraftSave(f).catch(console.warn);
      const progress=f.querySelector('.mw-mod-upload-progress');
      if(button)button.textContent=progress?.querySelector('[data-upload-stage]')?.textContent==='Yuborishda xatolik'?
        'Qayta yuborish':(f.dataset.admin==='true'?'O‘zgarishlarni saqlash':'Yuborish');
    }
    if(button)button.disabled=false
  }
});

$('#overlay').addEventListener('click',ev=>{
  if(ev.target.id==='overlay')mwRequestDialogBack().catch(console.warn)
});
window.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&$('#overlay').classList.contains('open')){ev.preventDefault();mwRequestDialogBack().catch(console.warn)}
});

document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('mw-page-hidden',document.hidden));
function createSnow(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const flakes=window.matchMedia('(max-width:560px)').matches?9:20;
  const fragment=document.createDocumentFragment();
  for(let i=0;i<flakes;i++){
    const flake=document.createElement('span');
    flake.className='winter-flake';
    flake.style.left=((i*41+12)%100)+'%';
    flake.style.setProperty('--size',(2+i%4)+'px');
    flake.style.setProperty('--opacity',String(.3+i%5*.12));
    flake.style.setProperty('--duration',(8+i%8*1.7)+'s');
    flake.style.setProperty('--delay',(-i*1.31)+'s');
    flake.style.setProperty('--drift',(i%2===0?28:-45)+'px');
    fragment.appendChild(flake);
  }
  $('#winterSnow').replaceChildren(fragment);
}

// PWA - only public website shell is cached by the service worker.
let pendingInstall=null;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  pendingInstall=event;
});
async function installApp(){
  if(!pendingInstall){
    toast('Brauzer menyusidan "Ilovani o‘rnatish" yoki "Bosh ekranga qo‘shish" ni tanlang.');
    return;
  }
  await pendingInstall.prompt();
  await pendingInstall.userChoice;
  pendingInstall=null;
}
if('serviceWorker'in navigator){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js?v=3003').catch(console.warn);
  });
}

// Cleanup runs on Supabase after fresh chat activity. Browser never deletes storage objects.
let mwLastCleanup=0;
async function mwMaybeExpireImages(){
  if(!S.u||Date.now()-mwLastCleanup<300000)return;
  mwLastCleanup=Date.now();
  const {error}=await DB.functions.invoke('mw-expire-chat-images',{method:'POST',body:{}});
  if(error)console.warn('Expired chat images:',error.message);
}
// Presence: only mutually following accounts can read each other's last seen time (RLS).
async function mwPingPresence(){
  if(!S.u||document.visibilityState!=='visible')return;
  const {error}=await DB.from('mw_presence').upsert({user_id:S.u.id,last_seen_at:new Date().toISOString()});
  if(error)console.warn('Presence:',error.message);
}
async function mwFriendPresence(peer,thread){
  if(!S.u||!peer||peer===S.u.id)return;
  const {data,error}=await DB.from('mw_presence').select('last_seen_at').eq('user_id',peer).maybeSingle();
  if(error){console.warn('Presence fetch:',error.message);return}
  const title=document.querySelector('#conversation .mw11-head-name');
  if(!title||S.chatId!==thread)return;
  const small=title.querySelector('small');
  if(!small||!data?.last_seen_at)return;
  const at=new Date(data.last_seen_at),minutes=Math.floor((Date.now()-at.getTime())/60000);
  if(minutes<0||!Number.isFinite(minutes))return;
  const formatted=at.toLocaleString(S.lang==='ru'?'ru-RU':S.lang==='en'?'en-GB':'uz-UZ',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  small.textContent=minutes<2?'Onlayn':'Oxirgi marta: '+formatted;
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')mwPingPresence().catch(console.warn)});
setInterval(()=>{if(document.hidden)return;mwPingPresence().catch(console.warn);if(S.page==='chat'&&S.chatId&&S.chatId!=='world'&&!S.chatId.startsWith('g:'))mwFriendPresence(S.chatId,S.chatId).catch(console.warn)},60000);


const mwPageStack=[],mwDialogStack=[];
let mwDialogTitle='',mwBackRestoring=false,mwExitAt=0,mwBackBusy=false,mwGuardReady=false;
function mwRememberDialog(title){
 const overlay=$('#overlay');
 if(!mwBackRestoring&&overlay?.classList.contains('open')&&mwDialogTitle!==title){
  const body=overlay.querySelector('.dialogbody');
  if(body){
   // Store live nodes, not HTML, preserving form values and existing listeners.
   const nodes=[...body.childNodes];
   mwDialogStack.push({title:mwDialogTitle,nodes,scroll:body.scrollTop,mod:activeModId});
   if(mwDialogStack.length>12)mwDialogStack.shift();
  }
 }
 mwDialogTitle=title;
}
async function mwBackDialog(){
 const prev=mwDialogStack.pop();
 if(!prev){close();return}
 mwBackRestoring=true;
 try{
  modalGeneration++;activeModId=prev.mod;
  dialog(prev.title,'');
  const body=$('#overlay .dialogbody');body.replaceChildren(...prev.nodes);body.scrollTop=prev.scroll;
  mountMarquees();
 }finally{mwBackRestoring=false}
}
let mwRouteSession=Date.now().toString(36),mwHistoryReady=false,mwLastRoute='',mwLastDepth=0;
let mwHomeExitAt=0,mwHomeGuardArmed=false;
function mwRouteKey(){
 const open=$('#overlay')?.classList.contains('open');
 return [S.page,S.profileId||'',S.page==='chat'&&S.mw11MobileOpen?S.chatId||'thread':'',open?mwDialogTitle:'',open?mwDialogStack.length:0].join('|');
}
function mwRouteDepth(){
 return (S.page==='home'?0:Math.max(1,mwPageStack.length))+($('#overlay').classList.contains('open')?1+mwDialogStack.length:0)+(S.page==='chat'&&S.mw11MobileOpen?1:0);
}
// Keep the current page in this tab across browser refreshes.
const MW_RESUME_KEY='mw_tab_resume_v1';
function mwSaveResume(){
 if(mwInitialNavigation)return;
 try{
  sessionStorage.setItem(MW_RESUME_KEY,JSON.stringify({
   uid:S.u?.id||null,page:S.page,profileId:S.profileId||null,
   chatId:S.page==='chat'?S.chatId:null,mobileOpen:!!S.mw11MobileOpen,
   mod:$('#overlay')?.classList.contains('open')?activeModId:null,
   y:Math.max(0,window.scrollY||0)
  }));
 }catch(err){}
}
function mwReadResume(){
 try{return JSON.parse(sessionStorage.getItem(MW_RESUME_KEY)||'null')}catch{return null}
}
window.addEventListener('pagehide',mwSaveResume);
document.addEventListener('visibilitychange',()=>{if(document.hidden)mwSaveResume()});
let mwResumeScrollTimer;
window.addEventListener('scroll',()=>{clearTimeout(mwResumeScrollTimer);mwResumeScrollTimer=setTimeout(mwSaveResume,150)},{passive:true});
function mwSyncRoute(){
 if(!mwHistoryReady||mwBackRestoring||mwBackBusy)return;
 const key=mwRouteKey(),depth=mwRouteDepth();
 if(key===mwLastRoute)return;
 mwSaveResume();
 const previousDepth=mwLastDepth;
 mwLastRoute=key;mwLastDepth=depth;mwHomeExitAt=0;
 try{
  const index=history.state?.mwRouteSession===mwRouteSession?Number(history.state.index)||0:0;
  if(depth>previousDepth){
   history.pushState({mwRouteSession,index:index+1,depth,key},'');
  }else{
   history.replaceState({mwRouteSession,index,depth,key},'');
  }
 }catch(err){console.warn(err)}
}
async function mwRequestDialogBack(){
 if(mwBackBusy||!$('#overlay').classList.contains('open'))return;
 // Use the same existing browser entry for X and Android Back.
 if(mwHistoryReady&&history.state?.mwRouteSession===mwRouteSession&&history.state.index>0){
  history.back();return;
 }
 await mwBackDialog();mwSyncRoute();
}
function mwInstallBackGuard(){
 if(mwGuardReady)return;mwGuardReady=true;
 mwHistoryReady=true;mwLastRoute=mwRouteKey();mwLastDepth=mwRouteDepth();
 history.replaceState({mwRouteSession,index:0,depth:mwLastDepth,key:mwLastRoute},'');
 // A single extra root entry, created during a genuine user gesture.
 const armHome=ev=>{if(!ev.isTrusted||mwHomeGuardArmed||mwRouteDepth()!==0||mwBackBusy)return;mwHomeGuardArmed=true;history.pushState({mwRouteSession,index:1,depth:0,key:mwRouteKey(),homeGuard:true},'');};
 window.addEventListener('click',armHome,true);
 window.addEventListener('keydown',armHome,true);
 new MutationObserver(()=>mwSyncRoute()).observe($('#app'),{attributes:true,attributeFilter:['class'],childList:true});
 window.addEventListener('popstate',async event=>{
  if(mwBackBusy)return;
  if(mwRouteDepth()===0){
   if(event.state?.mwRouteSession!==mwRouteSession)return;
   if(mwHomeExitAt&&Date.now()-mwHomeExitAt<2000){mwHomeExitAt=0;mwHomeGuardArmed=false;history.go(-(Number(event.state.index||0)+1));return;}
   mwHomeExitAt=Date.now();toast('Chiqish uchun yana bir marta orqaga bosing');
   history.pushState({mwRouteSession,index:Number(event.state.index||0)+1,depth:0,key:mwRouteKey(),homeGuard:true},'');
   return;
  }
  mwHomeExitAt=0;mwBackBusy=true;mwBackRestoring=true;
  try{
   if($('#overlay').classList.contains('open'))await mwBackDialog();
   else if(S.page==='chat'&&S.mw11MobileOpen){window.MWV11?.backMobileThread?.();}
   else{
    const prev=mwPageStack.pop();
    if(prev){S.chatId=prev.chatId;await go(prev.page,prev.id);}
    else await go('home');
   }
  }catch(err){console.warn(err)}
  finally{
   mwBackRestoring=false;mwBackBusy=false;
   mwLastRoute=mwRouteKey();mwLastDepth=mwRouteDepth();mwSaveResume();
   // Never push or recreate a history entry after Back. Chromium can
   // otherwise mark the whole document skippable on the next Back gesture.
  }
 });
}


/* Select exactly one actionable element per pointer gesture. */
(()=>{
 let pressed=null,parent=null;
 function clearPress(){
  pressed?.classList.remove('mw-tap-down');parent?.classList.remove('mw-child-press');pressed=null;parent=null;
 }
 document.addEventListener('pointerdown',ev=>{
  clearPress();if(ev.button!==0||!ev.isPrimary)return;
  const el=ev.target.closest?.('button,a[href],[role="button"],[data-act],[data-go],[data-mw],[data-v11]');
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
  const card=el.closest('.clickable-mod');
  // Cover and title are entrances to the same mod; other controls are independent.
  pressed=card&&el.dataset.act==='mod'?card:el;
  if(card&&pressed!==card){parent=card;parent.classList.add('mw-child-press')}
  pressed.classList.add('mw-press-target','mw-tap-down');
 },true);
 for(const name of ['pointerup','pointercancel','lostpointercapture','dragstart'])document.addEventListener(name,clearPress,true);
 window.addEventListener('blur',clearPress);
 document.addEventListener('scroll',clearPress,true);
})();

// SAYTNI ISHGA TUSHIRISH
(async()=>{
  hydrateIcons();
  createSnow();
  document.documentElement.lang=S.lang;
  document.querySelectorAll('[data-tr]').forEach(
    x=>x.textContent=t(x.dataset.tr)
  );
  uiObserver.observe($('#app'),{childList:true,subtree:true,characterData:true});
  uiObserver.observe($('#overlay'),{childList:true,subtree:true,characterData:true});
  mwInstallBackGuard();
  const resume=mwReadResume();
  await refreshUser().catch(console.warn);
  const params=new URLSearchParams(location.search);
  const validId=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id);
  const same=resume&&resume.uid===(S.u?.id||null)&&!params.has('mod')&&!params.has('notice');
  let page=same&&['home','community','profile','chat','create'].includes(resume.page)?resume.page:'home';
  if(!S.u&&['chat','create'].includes(page))page='home';
  if(page==='chat'){
   const thread=resume.chatId;
   if(validId(thread)||typeof thread==='string'&&thread.startsWith('g:')&&validId(thread.slice(2)))S.chatId=thread;
   S.mw11MobileOpen=!!(S.chatId&&resume.mobileOpen);
  }
  await go(page,page==='profile'&&validId(resume?.profileId)?resume.profileId:null);
  if(same&&validId(resume.mod))await openMod(resume.mod).catch(console.warn);
  if(same&&Number.isFinite(resume.y)&&page!=='chat')requestAnimationFrame(()=>window.scrollTo(0,resume.y));
  mwInitialNavigation=false;
  mwSaveResume();
  mwOfferStorage().then(shown=>{if(!shown)offerPush();}).catch(console.warn);
  mwPageStack.length=0;
  mwPingPresence().catch(console.warn);
  scheduleFastPrefetch();
  const profileLink=new URLSearchParams(location.search).get('profile');
  if(profileLink&&/^[0-9a-f-]{36}$/i.test(profileLink))await go('profile',profileLink);
  const deepId=new URLSearchParams(location.search).get('mod');
  if(deepId&&/^[0-9a-f-]{36}$/i.test(deepId)){
    openMod(deepId).catch(err=>console.warn('Mod havolasi:',err));
  }
  const groupLink=new URLSearchParams(location.search).get('group');
  if(groupLink&&/^[0-9a-f-]{36}$/i.test(groupLink)){
    if(!S.u)authBox();
    else {const gr=await DB.from('mw_groups').select('id,visibility').eq('id',groupLink).maybeSingle();if(gr.data?.visibility==='public'){S.chatId='g:'+groupLink;S.mw11MobileOpen=true;await go('chat');await window.MWChat?.openGroup(groupLink);}}
  }
  const noticeLink=new URLSearchParams(location.search);
  if(S.u&&noticeLink.get('recipient')===S.u.id){
    const kind=noticeLink.get('notice'),actor=noticeLink.get('actor');
    if(kind==='review'&&S.me?.is_admin)await admin();
    if(kind==='follow'&&actor)await go('profile',actor);
    if(['like','comment'].includes(kind))await socialActivity();
    if(['badge','group_badge','mod'].includes(kind))await notifications();
    if(kind==='message'&&actor){S.chatId=actor;S.mw11MobileOpen=true;await go('chat')}
    if(kind==='world_message'){S.chatId='g:'+MW_WORLD_GROUP;S.mw11MobileOpen=true;await go('chat')}
    if(kind==='group_message'&&noticeLink.get('target')){S.chatId='g:'+noticeLink.get('target');S.mw11MobileOpen=true;await go('chat')}
    if(['like','comment','follow'].includes(kind))await socialActivity();
    if(['badge','group_badge','mod'].includes(kind))await notifications();
  }
  // Supabase may emit SIGNED_IN again when the browser tab regains focus.
  // Update account data without forcing the user back to the home screen.
  DB.auth.onAuthStateChange((event,session)=>{
    if((event==='TOKEN_REFRESHED'||event==='SIGNED_IN')&&session){
      try{rememberAccount(session)}catch(error){console.warn('Account autosave:',error)}
    }
    if(event==='SIGNED_IN' && session?.user?.id!==S.u?.id){
      setTimeout(()=>refreshUser().catch(console.error),0);
    }else if(event==='SIGNED_OUT' && S.u){
      setTimeout(async()=>{
        try{
          await refreshUser();
          if(S.page!=='home')await go('home');
        }catch(err){console.error(err)}
      },0);
    }
  })
})().catch(err=>{
  $('#app').innerHTML='<div class="empty">'+e(err.message)+'</div>';
  console.error(err)
});

window.addEventListener('click',ev=>{if(ev.target.closest('[data-mw22-reload]'))go(S.page,S.profileId).catch(console.warn);});
