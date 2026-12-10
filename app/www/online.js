/* Chess Hop — online races (2–4 players): time / distance / survival, reactions, bots on request, trophies.
   Backend: Firebase Realtime Database (fb.js bundle) or, for local tests only, a WebSocket mock (?mock=ws://...).
   window.CHOnline(api) -> {active, canPlay, rng, tick, landed, fell, quit} */
(function(){
window.CHOnline=function(api){
const TX={
uz:{online:"Onlayn o'yin",title:"Onlayn",find:"O'yin topish",create:"Xona yaratish",join:"Kod bilan kirish",top:"Onlayn reyting",
 m_time:"⏱ 2 daqiqa",m_dist:"🏁 30 plitka",m_surv:"💀 Omon qol",
 d_time:"2 daqiqada eng ko'p ochko yig'gan g'olib. Yiqilsangiz 3 soniya jarima.",d_dist:"30-plitkaga birinchi yetib kelgan g'olib. Yiqilsangiz 3 soniya jarima.",d_surv:"Yiqilgan o'yinchi chiqib ketadi. Oxirgi qolgan g'olib.",
 players:"{n} o'yinchi",searching:"Raqib qidirilmoqda…",room:"Xona kodi",shareCode:"Do'stlaringizga shu kodni yuboring",start:"Boshlash",leave:"Chiqish",addBot:"+ Bot",
 noPlayers:"Hozircha o'yinchilar yo'q. Bot bilan davom ettirasizmi?",withBots:"🤖 Bot bilan o'ynash",keepWait:"Kutishda davom etish",
 enterCode:"Xona kodini kiriting",joinBtn:"Kirish",noRoom:"Bunday xona topilmadi yoki o'yin boshlangan",full:"Xona to'la",
 connecting:"Ulanmoqda…",offline:"Onlayn rejim hali ulanmagan. Keyingi yangilanishda ishlaydi.",netErr:"Internet bilan aloqa yo'q",
 go:"Boshla!",fallen:"Yiqildingiz!",out:"Siz chiqdingiz",finished:"Marraga yetdingiz!",wait:"Boshqalarni kutamiz…",
 tiles:"Plitka {n}/30",alive:"Qolganlar: {n}",results:"Natijalar",again:"Yana o'ynash",menu:"Menyu",you:"Siz",bot:"Bot",
 eloInfo:"Reyting shaxmatdagidek: kuchliroq raqibni yutsangiz ko'proq ko'tariladi, yutqazsangiz tushadi. O'rtada chiqib ketish mag'lubiyat hisoblanadi.",trophies:"Kuboklar",rankLine:"{n}-o'rin",coinsWon:"+{n} tanga",quitAgain:"Chiqish uchun yana bir marta bosing",
 topEmpty:"Hali hech kim yo'q",loading:"Yuklanmoqda…",setName:"Avval ismingizni kiriting",
 p1:"Zo'r!",p2:"Omad!",p3:"Voy-voy!",p4:"Yana o'ynaymizmi?",p5:"Rahmat!"},
ru:{online:"Онлайн игра",title:"Онлайн",find:"Найти игру",create:"Создать комнату",join:"Войти по коду",top:"Онлайн рейтинг",
 m_time:"⏱ 2 минуты",m_dist:"🏁 30 плиток",m_surv:"💀 Выживание",
 d_time:"Побеждает тот, кто наберёт больше очков за 2 минуты. Падение — штраф 3 секунды.",d_dist:"Побеждает тот, кто первым доберётся до 30-й плитки. Падение — штраф 3 секунды.",d_surv:"Упавший выбывает. Побеждает последний оставшийся.",
 players:"{n} игрока",searching:"Ищем соперников…",room:"Код комнаты",shareCode:"Отправьте этот код друзьям",start:"Начать",leave:"Выйти",addBot:"+ Бот",
 noPlayers:"Пока нет игроков. Продолжить с ботами?",withBots:"🤖 Играть с ботами",keepWait:"Подождать ещё",
 enterCode:"Введите код комнаты",joinBtn:"Войти",noRoom:"Комната не найдена или игра уже началась",full:"Комната заполнена",
 connecting:"Подключение…",offline:"Онлайн режим ещё не подключён. Заработает в следующем обновлении.",netErr:"Нет связи с интернетом",
 go:"Старт!",fallen:"Падение!",out:"Вы выбыли",finished:"Вы на финише!",wait:"Ждём остальных…",
 tiles:"Плитка {n}/30",alive:"Осталось: {n}",results:"Результаты",again:"Ещё раз",menu:"Меню",you:"Вы",bot:"Бот",
 eloInfo:"Рейтинг как в шахматах: победа над сильным соперником даёт больше, поражение отнимает. Выход посреди гонки считается поражением.",trophies:"Кубки",rankLine:"{n}-е место",coinsWon:"+{n} монет",quitAgain:"Нажмите ещё раз, чтобы выйти",
 topEmpty:"Пока никого нет",loading:"Загрузка…",setName:"Сначала введите имя",
 p1:"Класс!",p2:"Удачи!",p3:"Ой-ой!",p4:"Ещё разок?",p5:"Спасибо!"},
en:{online:"Online game",title:"Online",find:"Find a match",create:"Create a room",join:"Join with a code",top:"Online ranking",
 m_time:"⏱ 2 minutes",m_dist:"🏁 30 tiles",m_surv:"💀 Survival",
 d_time:"Most points in 2 minutes wins. A fall costs 3 seconds.",d_dist:"First to reach tile 30 wins. A fall costs 3 seconds.",d_surv:"Fall once and you're out. Last one standing wins.",
 players:"{n} players",searching:"Looking for opponents…",room:"Room code",shareCode:"Send this code to your friends",start:"Start",leave:"Leave",addBot:"+ Bot",
 noPlayers:"No players right now. Continue with bots?",withBots:"🤖 Play with bots",keepWait:"Keep waiting",
 enterCode:"Enter the room code",joinBtn:"Join",noRoom:"Room not found or the game has started",full:"The room is full",
 connecting:"Connecting…",offline:"Online mode isn't connected yet. It will work in the next update.",netErr:"No internet connection",
 go:"Go!",fallen:"You fell!",out:"You're out",finished:"You reached the finish!",wait:"Waiting for the others…",
 tiles:"Tile {n}/30",alive:"Left: {n}",results:"Results",again:"Play again",menu:"Menu",you:"You",bot:"Bot",
 eloInfo:"Chess-style rating: beat stronger players to climb faster, losing lowers it. Leaving mid-race counts as a loss.",trophies:"Trophies",rankLine:"Place {n}",coinsWon:"+{n} coins",quitAgain:"Tap again to leave",
 topEmpty:"Nobody here yet",loading:"Loading…",setName:"Enter your name first",
 p1:"Nice!",p2:"Good luck!",p3:"Oops!",p4:"Another round?",p5:"Thanks!"}};
const tt=(k,n)=>{const L=TX[api.lang()]||TX.en;const s=(L[k]??TX.en[k]??k)+'';return n==null?s:s.replace('{n}',n)};
const $=id=>document.getElementById(id);
const flag=cc=>/^[A-Z]{2}$/.test(cc||'')?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'🏳️';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MODES={time:{dur:120000},dist:{target:30,cap:240000,grace:20000},surv:{cap:240000}};
const TROPHY={2:[20,-10],3:[25,5,-10],4:[30,15,-5,-10]},COINS=[30,15,8,5];
const EMO=['😂','🔥','😮','👏','😭','😎'],PHR=['p1','p2','p3','p4','p5'];
const BOT_ASK_MS=20000,PEN_MS=3000;

/* ---------- UI ---------- */
const css=document.createElement('style');css.textContent=`
#onBtn{width:100%;max-width:360px;min-height:44px;flex:none;border:0;border-radius:18px;background:#fff;color:#141a33;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 4px 0 rgba(20,26,51,.12)}
#onBtn b{background:var(--sun);border-radius:10px;padding:1px 8px;font-size:13px}
.ontabs{display:flex;gap:6px;background:var(--soft);border-radius:14px;padding:4px;margin:10px 0 6px}
.ontabs button{flex:1;min-height:42px;border:0;border-radius:10px;background:transparent;font-weight:800;font-size:13.5px;color:var(--ink);padding:0 4px}
.ontabs button.on{background:var(--card);box-shadow:0 2px 0 rgba(20,26,51,.12);color:var(--brand)}
.onDesc{color:var(--muted);font-size:13.5px;margin:4px 0 10px;min-height:36px}
.onWho{margin:6px 0 0;font-weight:700;color:var(--muted);font-size:14px}.onWho button{border:0;background:none;color:var(--brand);font-weight:800;font-size:14px;text-decoration:underline}
.onRow{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.onRow .btn{font-size:15px;min-height:48px}
.onTro{background:var(--soft);border-radius:12px;padding:4px 10px;font-weight:800}
.onSlots{display:grid;gap:8px;margin:14px 0}
.onSlot{background:var(--soft);border-radius:14px;min-height:46px;display:flex;align-items:center;gap:10px;padding:0 12px;font-weight:700;text-align:left}
.onSlot.empty{color:var(--muted);border:2px dashed var(--line);background:transparent}
.onSlot .tr{margin-left:auto;font-size:13px;color:var(--muted)}
.onCode{font-size:44px;font-weight:900;letter-spacing:8px;color:var(--brand);margin:4px 0}
.onAsk{background:#fff6d6;border-radius:16px;padding:12px;margin:8px 0;color:#141a33}
.onAsk p{margin:0 0 10px;font-weight:700}
.onIn{width:100%;font-size:30px;font-weight:800;text-align:center;letter-spacing:6px;border:2px solid var(--line);border-radius:14px;padding:8px;margin:12px 0;background:var(--card);color:var(--ink)}
#onHud{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:6;pointer-events:none}
#onHud .pill{background:#141a33;color:#fff;border-radius:20px;padding:4px 14px;font-weight:800;font-size:17px}
#onList{position:fixed;left:12px;top:calc(max(10px,env(safe-area-inset-top)) + 92px);z-index:6;display:grid;gap:4px;pointer-events:none;max-width:52vw}
#onList div{background:rgba(255,255,255,.82);border-radius:12px;padding:3px 10px;font-weight:700;font-size:13.5px;color:#141a33;display:flex;gap:6px;align-items:center;white-space:nowrap;overflow:hidden}
#onList div.me{background:#2f5bff;color:#fff}#onList div.gone{opacity:.45;text-decoration:line-through}
#onList i{font-style:normal;margin-left:auto;padding-left:8px}
#onBig{position:fixed;left:0;right:0;top:34%;text-align:center;z-index:7;pointer-events:none;font-weight:900;font-size:64px;color:#141a33;text-shadow:0 3px 0 #fff,0 0 20px #fff}
#onBig small{display:block;font-size:22px;font-weight:800}
#onRx{position:fixed;right:14px;bottom:calc(var(--bn) + 16px);z-index:8;width:56px;height:56px;border-radius:50%;border:0;background:#fff;font-size:28px;box-shadow:0 6px 18px rgba(10,14,40,.25)}
#onPal{position:fixed;right:14px;bottom:calc(var(--bn) + 80px);z-index:8;background:var(--card);border-radius:20px;padding:10px;box-shadow:0 12px 30px rgba(10,14,40,.3);display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:230px}
#onPal button{border:0;background:var(--soft);border-radius:12px;min-height:44px;font-size:24px;color:var(--ink)}
#onPal button.ph{grid-column:span 3;font-size:15px;font-weight:800}
#onBubs{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 48px);z-index:9;display:grid;gap:6px;justify-items:center;pointer-events:none}
#onBubs div{background:#fff;color:#141a33;border-radius:16px;padding:6px 14px;font-weight:800;font-size:16px;box-shadow:0 6px 16px rgba(10,14,40,.2);animation:onb 2.6s forwards}
@keyframes onb{0%{opacity:0;transform:translateY(-8px) scale(.9)}10%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}
.onRes{display:grid;gap:8px;margin:12px 0}
.onRes div{display:flex;align-items:center;gap:10px;background:var(--soft);border-radius:14px;padding:8px 12px;font-weight:800;text-align:left}
.onRes div.me{outline:3px solid var(--brand)}.onRes .md{font-size:24px;width:30px;text-align:center}.onRes .v{margin-left:auto}.onRes .d{font-size:13px;min-width:44px;text-align:right}
.onRes .d.up{color:#1a9b55}.onRes .d.dn{color:var(--coral)}
.onTop{display:grid;gap:6px;margin:12px 0;max-height:52vh;overflow:auto;text-align:left}
.onTop div{display:flex;gap:10px;align-items:center;background:var(--soft);border-radius:12px;padding:8px 12px;font-weight:700}.onTop div.me{outline:2px solid var(--brand)}.onTop b{margin-left:auto}
.onErr{color:var(--coral);font-weight:700;margin:8px 0 0}
body.onrace #hint,body.onrace #onb{display:none}
#hero{max-height:clamp(100px,calc(100svh - 680px),300px)}
#onL,#onW,#onJ,#onTopS,#onR{z-index:20}#nickS{z-index:21}
@media(max-height:720px){#onBtn{min-height:40px;font-size:16px}#hero{max-height:clamp(80px,calc(100svh - 530px),20svh)}}`;
document.head.appendChild(css);
const X_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const wrap=document.createElement('div');wrap.innerHTML=`
<div class="screen dim" id="onL" hidden><div class="card">
 <div class="head"><h2 id="onT1"></h2><span class="onTro" id="onTro"></span><button class="x" id="onLX" aria-label="Close">${X_SVG}</button></div>
 <p class="onWho" id="onWho"></p>
 <div class="ontabs" id="onMode"><button data-m="time"></button><button data-m="dist"></button><button data-m="surv"></button></div>
 <p class="onDesc" id="onDesc"></p>
 <div class="ontabs" id="onSize"><button data-s="2"></button><button data-s="3"></button><button data-s="4"></button></div>
 <button class="btn pri" id="onFind" style="width:100%;margin-top:6px"></button>
 <div class="onRow"><button class="btn ghost" id="onCreate"></button><button class="btn ghost" id="onJoin"></button></div>
 <button class="btn ghost" id="onTopB" style="width:100%;margin-top:8px"></button>
 <p class="onDesc" id="onEloI" style="font-size:12.5px;margin:10px 0 0;min-height:0"></p><p class="onErr" id="onErr" hidden></p>
</div></div>
<div class="screen dim" id="onW" hidden><div class="card">
 <h2 id="onWT"></h2><div id="onWCode"></div><p class="onDesc" id="onWD" style="min-height:0"></p>
 <div class="onSlots" id="onSlots"></div>
 <div class="onAsk" id="onAsk" hidden><p id="onAskT"></p><div class="col"><button class="btn pri" id="onBots"></button><button class="btn ghost" id="onKeep"></button></div></div>
 <div class="col"><button class="btn pri" id="onStart" hidden></button><button class="btn ghost" id="onAddBot" hidden></button><button class="btn ghost" id="onLeave"></button></div>
</div></div>
<div class="screen dim" id="onJ" hidden><div class="card">
 <div class="head"><h2 id="onJT"></h2><button class="x" id="onJX" aria-label="Close">${X_SVG}</button></div>
 <input class="onIn" id="onCodeIn" inputmode="numeric" maxlength="5" autocomplete="off">
 <button class="btn pri" id="onJoinGo" style="width:100%"></button><p class="onErr" id="onJErr" hidden></p>
</div></div>
<div class="screen dim" id="onTopS" hidden><div class="card">
 <div class="head"><h2 id="onTopT"></h2><button class="x" id="onTopX" aria-label="Close">${X_SVG}</button></div>
 <div class="onTop" id="onTopL"></div>
</div></div>
<div class="screen dim" id="onR" hidden><div class="card">
 <h2 id="onRT"></h2><div class="onRes" id="onRL"></div><p id="onRMe" style="font-weight:800"></p>
 <div class="col"><button class="btn pri" id="onAgain"></button><button class="btn ghost" id="onMenu"></button></div>
</div></div>
<div id="onHud" hidden><span class="pill" id="onPill"></span></div><div id="onList" hidden></div><div id="onBig" hidden></div>
<button id="onRx" hidden aria-label="Reactions">😊</button><div id="onPal" hidden></div><div id="onBubs"></div>`;
document.body.appendChild(wrap);
const btn=document.createElement('button');btn.id='onBtn';$('play').insertAdjacentElement('afterend',btn);
const SCR=['onL','onW','onJ','onTopS','onR'];
const show=id=>{SCR.forEach(s=>$(s).hidden=s!==id)};
function texts(){btn.innerHTML=`🌐 <span>${esc(tt('online'))}</span> <b>2–4</b>`;$('onT1').textContent=tt('title');$('onFind').textContent=tt('find');$('onCreate').textContent=tt('create');$('onJoin').textContent=tt('join');$('onTopB').textContent='🏆 '+tt('top');$('onEloI').textContent='🏆 '+tt('eloInfo');
  $('onMode').querySelectorAll('button').forEach(b=>b.textContent=tt('m_'+b.dataset.m));$('onSize').querySelectorAll('button').forEach(b=>b.textContent=tt('players',b.dataset.s));
  $('onBots').textContent=tt('withBots');$('onKeep').textContent=tt('keepWait');$('onAskT').textContent=tt('noPlayers');$('onStart').textContent=tt('start');$('onAddBot').textContent=tt('addBot');$('onLeave').textContent=tt('leave');
  $('onJT').textContent=tt('enterCode');$('onJoinGo').textContent=tt('joinBtn');$('onTopT').textContent='🏆 '+tt('top');$('onAgain').textContent=tt('again');$('onMenu').textContent=tt('menu');
  $('onPal').innerHTML=EMO.map(e=>`<button data-e="${e}">${e}</button>`).join('')+PHR.map(p=>`<button class="ph" data-e="p:${p}">${esc(tt(p))}</button>`).join('');lobby()}

/* ---------- backend ---------- */
let DB=null,connecting=null;
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function MockDB(url){const ws=new WebSocket(url);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});let n=1;const wait={},subs={};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.sid&&subs[m.sid])subs[m.sid](m.val);else if(m.id&&wait[m.id]){wait[m.id](m);delete wait[m.id]}};
  const rq=(o)=>new Promise(ok=>{const id=n++;wait[id]=ok;ws.send(JSON.stringify(Object.assign({id},o)))});
  const uid=(await rq({op:'auth'})).val,t0=Date.now(),srv=(await rq({op:'now'})).val,off=srv-(t0+Date.now())/2;
  return{uid,get:async p=>(await rq({op:'get',path:p})).val,set:(p,v)=>rq({op:'set',path:p,val:v}),update:(p,v)=>rq({op:'update',path:p,val:v}),remove:p=>rq({op:'remove',path:p}),
    on(p,cb){const sid='s'+(n++);subs[sid]=cb;ws.send(JSON.stringify({op:'sub',sid,path:p}));return()=>{delete subs[sid];ws.send(JSON.stringify({op:'unsub',sid}))}},
    findEq:async(p,child,eq,limit)=>(await rq({op:'findEq',path:p,child,eq,limit})).val,top:async(p,child,limit)=>(await rq({op:'top',path:p,child,limit})).val,
    async tx(p,fn){for(let i=0;i<8;i++){const cur=(await rq({op:'get',path:p})).val;const nv=fn(cur==null?null:JSON.parse(JSON.stringify(cur)));if(nv===undefined)return{ok:false,val:cur};const r=await rq({op:'cas',path:p,expect:cur,val:nv});if(r.ok)return{ok:true,val:nv}}return{ok:false,val:null}},
    discRemove:p=>rq({op:'disc',path:p}),discCancel:p=>rq({op:'undisc',path:p}),now:()=>Date.now()+off}}
async function FireDB(cfg){if(!window.FBX)await loadScript('fb.js');const F=window.FBX;const app=F.initializeApp(cfg,'chesshop-online');const auth=F.getAuth(app);
  const user=await new Promise((ok,no)=>{const un=F.onAuthStateChanged(auth,u=>{if(u){un();ok(u)}});F.signInAnonymously(auth).catch(no)});
  const db=F.getDatabase(app);let off=0;F.onValue(F.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});const R=p=>F.ref(db,p);
  const list=s=>{const o=[];s.forEach(c=>{o.push({key:c.key,val:c.val()})});return o};
  return{uid:user.uid,get:async p=>(await F.get(R(p))).val(),set:(p,v)=>F.set(R(p),v),update:(p,v)=>F.update(R(p),v),remove:p=>F.remove(R(p)),
    on:(p,cb)=>F.onValue(R(p),s=>cb(s.val())),
    findEq:async(p,child,eq,limit)=>list(await F.get(F.query(R(p),F.orderByChild(child),F.equalTo(eq),F.limitToFirst(limit||5)))),
    top:async(p,child,limit)=>list(await F.get(F.query(R(p),F.orderByChild(child),F.limitToLast(limit||50)))).reverse(),
    async tx(p,fn){const r=await F.runTransaction(R(p),cur=>{if(cur===null)return null;return fn(cur)});return{ok:r.committed,val:r.snapshot.val()}},
    discRemove:p=>F.onDisconnect(R(p)).remove(),discCancel:p=>F.onDisconnect(R(p)).cancel(),now:()=>Date.now()+off}}
async function conn(){if(DB)return DB;if(connecting)return connecting;
  connecting=(async()=>{const mock=api.testing&&new URLSearchParams(location.search).get('mock');const cfg=api.fbConfig();
    try{if(mock)DB=await MockDB(mock);else if(cfg&&cfg.databaseURL)DB=await FireDB(cfg);else{err(tt('offline'));return null}}catch(e){err(tt('netErr'));DB=null}
    connecting=null;return DB})();return connecting}
function err(m){const e=$('onErr');e.textContent=m;e.hidden=!m}

/* ---------- state ---------- */
const S={mode:api.store.get('ch_onmode','time'),size:api.store.get('ch_onsize',2)};
let tro=api.store.get('ch_elo',1000),rid=null,room=null,unsub=null,isHost=false,waitT0=0,askDismissed=0,race=null,seenRx={},lastRx=0,quitArm=0,priv=false;
const ON={active:false,seed:0};
function lobby(){$('onTro').textContent='🏆 '+tro;const n=api.nick();$('onWho').innerHTML=n?`${flag(api.cc())} ${esc(n)} · <button id="onName">✎</button>`:`<button id="onName">${esc(tt('setName'))}</button>`;
  $('onName').onclick=()=>api.askNick();
  $('onMode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m==S.mode));$('onSize').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.s==S.size));
  $('onDesc').textContent=tt('d_'+S.mode)}
$('onMode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;S.mode=b.dataset.m;api.store.set('ch_onmode',S.mode);api.sfx('click');lobby()};
$('onSize').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;S.size=+b.dataset.s;api.store.set('ch_onsize',S.size);api.sfx('click');lobby()};
btn.onclick=()=>{api.sfx('click');err('');lobby();show('onL');conn()};
$('onLX').onclick=()=>show(null);
const needName=()=>{if(api.nick())return false;api.askNick();return true};
const meEntry=()=>({nick:api.nick().slice(0,16),cc:api.cc()||'UZ',bot:false,score:0,tile:0,falls:0,alive:true,fin:0,out:0,tro,j:DB.now()});
const rkey=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

async function quick(){if(needName())return;err(tt('connecting'));const db=await conn();if(!db)return;err('');priv=false;const q=S.mode+'_'+S.size;
  try{for(let a=0;a<3;a++){const list=await db.findEq('rooms','q',q,6);let any=false;
      for(const r of list){const v=r.val;if(!v||v.state!='wait'||!v.players||db.now()-v.created>120000)continue;if(Object.keys(v.players).length>=v.size)continue;any=true;
        const res=await db.tx('rooms/'+r.key,cur=>{if(!cur||cur.state!='wait')return;const n=Object.keys(cur.players||{}).length;if(n>=cur.size)return;cur.players=cur.players||{};cur.players[db.uid]=meEntry();return cur});
        if(res.ok&&res.val&&res.val.players&&res.val.players[db.uid])return enter(r.key)}
      if(!any)break}
    const key=rkey();await db.set('rooms/'+key,{q,mode:S.mode,size:S.size,state:'wait',seed:(Math.random()*2147483647)|0,host:db.uid,created:db.now(),players:{[db.uid]:meEntry()}});enter(key)}
  catch(e){err(tt('netErr'))}}
async function createPriv(){if(needName())return;err(tt('connecting'));const db=await conn();if(!db)return;err('');priv=true;
  try{let code;for(let i=0;i<8;i++){code=String(10000+Math.floor(Math.random()*90000));const ex=await db.get('rooms/'+code);if(!ex||db.now()-(ex.created||0)>3600000)break}
    await db.set('rooms/'+code,{priv:true,mode:S.mode,size:4,state:'wait',seed:(Math.random()*2147483647)|0,host:db.uid,created:db.now(),players:{[db.uid]:meEntry()}});enter(code)}catch(e){err(tt('netErr'))}}
async function joinCode(){const code=$('onCodeIn').value.replace(/\D/g,'');const je=$('onJErr');je.hidden=true;if(code.length!=5)return;if(needName())return;const db=await conn();if(!db)return;
  const res=await db.tx('rooms/'+code,cur=>{if(!cur||cur.state!='wait')return;const n=Object.keys(cur.players||{}).length;if(n>=(cur.size||4))return;cur.players=cur.players||{};cur.players[db.uid]=meEntry();return cur});
  if(res.ok&&res.val&&res.val.players&&res.val.players[db.uid]){priv=true;enter(code)}else{je.textContent=res.val&&res.val.state=='wait'?tt('full'):tt('noRoom');je.hidden=false}}
$('onFind').onclick=quick;$('onCreate').onclick=createPriv;$('onJoin').onclick=()=>{if(needName())return;$('onCodeIn').value='';$('onJErr').hidden=true;show('onJ');$('onCodeIn').focus()};
$('onJX').onclick=()=>show('onL');$('onJoinGo').onclick=joinCode;$('onCodeIn').onkeydown=e=>{if(e.key=='Enter')joinCode()};
$('onTopB').onclick=async()=>{show('onTopS');const L=$('onTopL');L.textContent=tt('loading');const db=await conn();if(!db){show('onL');return}
  try{const rows=await db.top('trophies','t',50);L.innerHTML='';if(!rows.length)L.textContent=tt('topEmpty');
    rows.forEach((r,i)=>{const d=document.createElement('div');if(r.key==db.uid)d.className='me';d.innerHTML=`<span>${i+1}.</span><span>${flag(r.val.cc)} ${esc(r.val.nick||'?')}</span><b>🏆 ${+r.val.t||0}</b>`;L.appendChild(d)})}catch(e){L.textContent=tt('netErr')}};
$('onTopX').onclick=()=>show('onL');

function enter(key){rid=key;race=null;seenRx={};waitT0=Date.now();askDismissed=0;DB.discRemove('rooms/'+key+'/players/'+DB.uid);if(unsub)unsub();unsub=DB.on('rooms/'+key,onRoom);show('onW');rxShow(false);$('onAsk').hidden=true;renderWait()}
async function leaveRoom(){const db=DB,k=rid;if(unsub){unsub();unsub=null}rid=null;room=null;race=null;rxShow(false);if(!db||!k)return;
  try{await db.remove('rooms/'+k+'/players/'+db.uid);db.discCancel('rooms/'+k+'/players/'+db.uid);const v=await db.get('rooms/'+k);
    if(v&&(!v.players||!Object.values(v.players).some(p=>!p.bot)))await db.remove('rooms/'+k)}catch(e){}}
$('onLeave').onclick=async()=>{await leaveRoom();show('onL')};
$('onBots').onclick=()=>{if(rid)DB.update('rooms/'+rid,{botOk:true});$('onAsk').hidden=true};
$('onKeep').onclick=()=>{askDismissed=Date.now();$('onAsk').hidden=true};
$('onStart').onclick=()=>{if(isHost&&room&&room.state=='wait'&&humans(room).length+bots(room).length>=2)startCount()};
$('onAddBot').onclick=()=>{if(isHost&&room&&Object.keys(room.players||{}).length<4)addBots(1)};
const humans=v=>Object.keys(v.players||{}).filter(k=>!v.players[k].bot);
const bots=v=>Object.keys(v.players||{}).filter(k=>v.players[k].bot);
function onRoom(v){room=v;if(!rid)return;
  if(!v||!v.players||!v.players[DB.uid]){if(race&&race.ended)return;leaveRoom();ON.active=false;hudOff();api.toMenu();show('onL');err(tt('noRoom'));return}
  const hs=humans(v);if(!v.players[v.host]&&hs.length){const h=hs.sort()[0];if(h===DB.uid)DB.update('rooms/'+rid,{host:DB.uid})}
  isHost=v.host===DB.uid;rxCheck(v);
  if(v.state=='wait'){renderWait();if(isHost&&!v.priv){const n=Object.keys(v.players).length;if(n>=v.size)startCount();else if(v.botOk)addBots(v.size-n)}}
  else if((v.state=='count'||v.state=='play')&&!race)beginRace(v)}
function startCount(){if(!room||room.state!='wait')return;DB.update('rooms/'+rid,{state:'play',q:null,size:Object.keys(room.players).length,startAt:DB.now()+4000})}
const BOTN=['Lochin','Burgut','Qaldirg\'och','Bulbul','Laylak','Kaptar'];
function botElo(v){const h=humans(v).map(k=>+v.players[k].tro||1000);const a=h.length?h.reduce((x,y)=>x+y,0)/h.length:1000;return Math.round(a-40+Math.random()*80)}
async function addBots(n){const v=room;if(!v)return;const have=Object.keys(v.players).length;const upd={};let k=bots(v).length;
  for(let i=0;i<n&&have+i<4;i++){k++;upd['players/bot'+k]={nick:tt('bot')+' '+BOTN[(k-1)%BOTN.length],cc:'',bot:true,score:0,tile:0,falls:0,alive:true,fin:0,out:0,tro:botElo(v),j:DB.now(),
    sk:{ok:+(0.86+Math.random()*0.07).toFixed(3),c:+(0.25+Math.random()*0.2).toFixed(3),t:Math.round(1650+Math.random()*600)}}}
  if(!v.priv){upd.botOk=null}await DB.update('rooms/'+rid,upd)}
function renderWait(){const v=room;if(!v){$('onWT').textContent=tt('searching');return}
  const ps=Object.entries(v.players||{}).sort((a,b)=>(a[1].j||0)-(b[1].j||0));const size=v.priv?Math.max(ps.length,2):v.size;
  $('onWT').textContent=v.priv?tt('room'):tt('searching');$('onWCode').innerHTML=v.priv?`<div class="onCode">${esc(rid)}</div>`:'';
  $('onWD').textContent=(v.priv?tt('shareCode')+' · ':'')+tt('m_'+v.mode)+(v.priv?'':' · '+tt('players',v.size));
  const sl=$('onSlots');sl.innerHTML='';for(let i=0;i<Math.max(size,ps.length);i++){const d=document.createElement('div');const p=ps[i];
    if(p){d.className='onSlot';d.innerHTML=`<span>${p[1].bot?'🤖':flag(p[1].cc)}</span><span>${esc(p[1].nick)}${p[0]==DB.uid?' ('+esc(tt('you'))+')':''}</span><span class="tr">${p[1].bot?'':'🏆 '+(+p[1].tro||0)}</span>`}
    else{d.className='onSlot empty';d.textContent='…'}sl.appendChild(d)}
  $('onStart').hidden=!(v.priv&&isHost);$('onStart').disabled=ps.length<2;$('onAddBot').hidden=!(v.priv&&isHost&&ps.length<4)}

/* ---------- race ---------- */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
ON.rng=i=>mulberry((ON.seed^Math.imul(i+1,2654435761))>>>0);
function beginRace(v){const all=JSON.parse(JSON.stringify(v.players||{}));race={all,mode:v.mode,startAt:v.startAt,tile:0,falls:0,alive:true,fin:0,out:0,pen:0,frozen:false,ended:false,lastPush:0,pushed:'',bs:{},firstFin:0};
  ON.seed=v.seed|0;ON.active=true;show(null);document.body.classList.add('onrace');api.startRace();$('onHud').hidden=false;$('onList').hidden=false;rxShow(true)}
ON.canPlay=()=>!!race&&!race.frozen&&!race.ended&&!race.pen&&DB.now()>=race.startAt;
ON.landed=()=>{if(!race||race.ended)return;race.tile++;
  if(race.mode=='dist'&&race.tile>=MODES.dist.target&&!race.fin){race.fin=DB.now();race.frozen=true;api.freeze();big(tt('finished'),tt('wait'));push(true);api.sfx('unlock')}};
ON.fell=()=>{if(!race||race.ended)return;
  if(race.mode=='surv'){race.alive=false;race.out=DB.now();race.frozen=true;api.freeze();big(tt('out'),tt('wait'));push(true)}
  else{race.falls++;race.pen=DB.now()+PEN_MS;push(true)}};
ON.quit=()=>{const n=Date.now();if(n-quitArm>2200){quitArm=n;api.toast(tt('quitAgain'));return}quitArm=0;exitRace()};
async function exitRace(){if(race&&!race.done&&DB&&DB.now()>race.startAt){const ps=players().filter(p=>p.k!=DB.uid),me=Object.assign(players().find(p=>p.k==DB.uid)||{},{tro});ps.push(me);saveElo(elo(ps,ps.length-1,tro))}ON.active=false;hudOff();await leaveRoom();api.toMenu()}
function hudOff(){document.body.classList.remove('onrace');$('onHud').hidden=true;$('onList').hidden=true;$('onBig').hidden=true;$('onPal').hidden=true}
function big(a,b){const e=$('onBig');e.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:'');e.hidden=false}
function mine(){return{score:api.score(),tile:race.tile,falls:race.falls,alive:race.alive,fin:race.fin,out:race.out}}
function push(force){if(!race||!rid)return;const m=mine(),j=JSON.stringify(m),n=Date.now();if(j===race.pushed||(!force&&n-race.lastPush<400))return;race.pushed=j;race.lastPush=n;DB.update('rooms/'+rid+'/players/'+DB.uid,m).catch(()=>{})}
function players(){const ps=room&&room.players||{};const o=Object.entries(ps).map(([k,p])=>Object.assign({k},p));if(race&&ps[DB.uid])Object.assign(o.find(p=>p.k==DB.uid),mine());return o}
function rank(list,mode){const a=list.slice();
  if(mode=='time')a.sort((x,y)=>(y.score-x.score)||(x.falls-y.falls));
  else if(mode=='dist')a.sort((x,y)=>{if(x.fin&&y.fin)return x.fin-y.fin;if(x.fin||y.fin)return x.fin?-1:1;return(y.tile-x.tile)||(y.score-x.score)});
  else a.sort((x,y)=>{if(x.alive!=y.alive)return x.alive?-1:1;if(!x.alive&&x.out!=y.out)return y.out-x.out;return y.score-x.score});
  return a}
function botsTick(now){if(!isHost||!race||now<race.startAt||!room)return;const upd={};
  for(const k of bots(room)){const b=room.players[k];if(!b.alive||b.fin)continue;const s=race.bs[k]||(race.bs[k]={next:race.startAt+700+Math.random()*900,combo:0,pen:0,score:b.score||0,tile:b.tile||0,falls:b.falls||0});
    if(s.pen>now||now<s.next)continue;const sk=b.sk||{ok:.9,c:.3,t:1900};s.next=now+sk.t*(0.8+Math.random()*0.4);
    const pf=race.mode=='surv'?0.05+s.tile*0.004:1-sk.ok;
    if(Math.random()<pf){s.combo=0;if(race.mode=='surv'){upd['players/'+k+'/alive']=false;upd['players/'+k+'/out']=now}else{s.falls++;s.pen=now+PEN_MS+1000;upd['players/'+k+'/falls']=s.falls}continue}
    if(Math.random()<sk.c){s.combo++;s.score+=2*s.combo}else{s.combo=0;s.score+=1}s.tile++;
    upd['players/'+k+'/score']=s.score;upd['players/'+k+'/tile']=s.tile;if(race.mode=='dist'&&s.tile>=MODES.dist.target)upd['players/'+k+'/fin']=now}
  if(Object.keys(upd).length)DB.update('rooms/'+rid,upd).catch(()=>{})}
function endCheck(now){if(race.ended)return;const ps=players();let end=false;
  if(race.mode=='time')end=now>=race.startAt+MODES.time.dur;
  else if(race.mode=='dist'){const fins=ps.filter(p=>p.fin).map(p=>p.fin);const first=fins.length?Math.min(...fins):0;
    end=now>=race.startAt+MODES.dist.cap||ps.filter(p=>!p.bot).every(p=>p.fin)||(first&&now>=first+MODES.dist.grace)}
  else end=now>=race.startAt+MODES.surv.cap||(ps.length>1&&ps.filter(p=>p.alive).length<=1)||ps.filter(p=>!p.bot).every(p=>!p.alive);
  if(now>race.startAt+1000&&ps.length<=1)end=true;
  if(end){race.ended=true;race.frozen=true;api.freeze();push(true);big(tt('results'),'');setTimeout(results,1600)}}
/* chess-style (Elo) rating: every pair of players is a mini game; beating a stronger player gives more points. Bots count half. */
function elo(ps,i,meR){const me=ps[i],r=meR!=null?meR:(+me.tro||1000);let sum=0;
  ps.forEach((o,j)=>{if(j==i)return;const ro=+o.tro||1000,E=1/(1+Math.pow(10,(ro-r)/400)),S=i<j?1:0;sum+=(o.bot?0.5:1)*(S-E)});
  return Math.round(32*sum/Math.max(1,ps.length-1))}
function saveElo(d){tro=Math.max(100,tro+d);api.store.set('ch_elo',tro);api.flush();if(DB)DB.set('trophies/'+DB.uid,{nick:api.nick().slice(0,16),cc:api.cc()||'UZ',t:tro}).catch(()=>{})}
function results(){if(!race)return;race.done=true;const ps=rank(players(),race.mode);
  Object.entries(race.all||{}).forEach(([k,p])=>{if(!ps.some(x=>x.k==k))ps.push(Object.assign({},p,{k,left:true,alive:false}))});
  const myI=ps.findIndex(p=>p.k==DB.uid),D=ps.map((p,i)=>p.bot?0:elo(ps,i,p.k==DB.uid?tro:null)),d=D[myI]||0,coins=COINS[myI]||0,old=tro;saveElo(d);if(coins)api.addCoins(coins);if(coins)api.addCoins(coins);api.flush();
  const md=['🥇','🥈','🥉','4'];const val=p=>p.left?'🚪':race.mode=='dist'?(p.fin?'🏁':tt('tiles',p.tile)):race.mode=='surv'?(p.alive?'❤️ ':'')+p.score:p.score;
  const L=$('onRL');L.innerHTML='';ps.forEach((p,i)=>{const dd=D[i]||0;const row=document.createElement('div');if(p.k==DB.uid)row.className='me';
    row.innerHTML=`<span class="md">${md[i]}</span><span>${p.bot?'🤖':flag(p.cc)} ${esc(p.nick)}</span><span class="v">${esc(val(p))}</span><span class="d ${dd>0?'up':dd<0?'dn':''}">${p.bot?'':(dd>0?'+':'')+dd+' 🏆'}</span>`;L.appendChild(row)});
  $('onRT').textContent=tt('results');$('onRMe').textContent=tt('rankLine',myI+1)+' · 🏆 '+old+' → '+tro+(coins?' · '+tt('coinsWon',coins):'');
  $('onBig').hidden=true;$('onHud').hidden=true;$('onList').hidden=true;show('onR');api.sfx(myI==0?'unlock':'click')}
$('onAgain').onclick=async()=>{const wasPriv=priv;ON.active=false;hudOff();await leaveRoom();if(api.inter)await api.inter();api.toMenu();show('onL');if(!wasPriv)quick()};
$('onMenu').onclick=async()=>{ON.active=false;hudOff();await leaveRoom();if(api.inter)await api.inter();show(null);api.toMenu()};
function hud(now){const ps=players();const sorted=rank(ps,race.mode);
  let pill='';if(now<race.startAt)pill='';else if(race.mode=='time'){const l=Math.max(0,race.startAt+MODES.time.dur-now)/1000;pill='⏱ '+Math.floor(l/60)+':'+String(Math.floor(l%60)).padStart(2,'0')}
  else if(race.mode=='dist')pill='🏁 '+tt('tiles',Math.min(race.tile,30));else pill='💀 '+tt('alive',ps.filter(p=>p.alive).length);
  $('onPill').textContent=pill;$('onPill').hidden=!pill;
  const L=$('onList');const html=sorted.map((p,i)=>{const v=race.mode=='dist'?(p.fin?'🏁':p.tile):p.score;const cls=(p.k==DB.uid?'me':'')+(race.mode=='surv'&&!p.alive?' gone':'');
    return`<div class="${cls}"><span>${i+1}.</span><span>${p.bot?'🤖':flag(p.cc)} ${esc(p.nick)}</span><i>${v}</i></div>`}).join('');if(L.innerHTML!==html)L.innerHTML=html}
ON.tick=function(){if(!rid&&!race)return;const now=DB?DB.now():Date.now();
  if(!race){if(room&&room.state=='wait'){if(room.priv){$('onAsk').hidden=true;return}const n=Object.keys(room.players||{}).length;const w=Date.now()-Math.max(waitT0,askDismissed);$('onAsk').hidden=!(n<room.size&&w>BOT_ASK_MS&&!room.botOk)}return}
  if(race.ended)return;
  if(now<race.startAt){const s=Math.ceil((race.startAt-now)/1000);big(String(s),tt('m_'+race.mode))}
  else if(!race.frozen&&!race.pen&&!race.go){race.go=true;big(tt('go'));api.sfx('unlock');setTimeout(()=>{if(race&&!race.frozen&&!race.pen)$('onBig').hidden=true},700)}
  if(race.pen){if(now>=race.pen){race.pen=0;$('onBig').hidden=true;api.respawn()}else big(tt('fallen'),String(Math.ceil((race.pen-now)/1000)))}
  push(false);botsTick(now);hud(now);endCheck(now)};

/* ---------- reactions ---------- */
function rxShow(on){$('onRx').hidden=!on;if(!on)$('onPal').hidden=true}
$('onRx').onclick=()=>{$('onPal').hidden=!$('onPal').hidden};
$('onPal').onclick=e=>{const b=e.target.closest('[data-e]');if(!b||!rid)return;const n=Date.now();if(n-lastRx<1200)return;lastRx=n;$('onPal').hidden=true;
  DB.set('rooms/'+rid+'/rx/'+DB.uid,{e:b.dataset.e,t:DB.now()}).catch(()=>{})};
function rxCheck(v){const rx=v.rx||{};for(const [u,r] of Object.entries(rx)){if(!r||!r.t)continue;if(seenRx[u]==null){seenRx[u]=r.t;if(DB.now()-r.t>3000)continue}else if(r.t<=seenRx[u])continue;seenRx[u]=r.t;
    const p=v.players&&v.players[u];const who=u==DB.uid?tt('you'):p?p.nick:'?';const txt=String(r.e).startsWith('p:')?tt(String(r.e).slice(2)):String(r.e).slice(0,8);
    const d=document.createElement('div');d.textContent=(p&&!p.bot?flag(p.cc)+' ':'')+who+': '+txt;$('onBubs').appendChild(d);setTimeout(()=>d.remove(),2700);api.sfx('click')}}
ON.refresh=lobby;api.onLang(texts);texts();
return ON};
})();
