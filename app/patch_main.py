import re
P='/home/claude/chesshop/www/index.html'
s=open(P).read()
def R(a,b,cnt=1):
    global s
    assert s.count(a)>=1, 'MISSING: '+a[:80]
    s=s.replace(a,b,cnt)

# ---------- CSS ----------
R("#err{position:fixed;", """.coin{display:inline-block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3b0,#f2b705 55%,#c98a00);box-shadow:inset 0 -2px 0 rgba(0,0,0,.15);vertical-align:-2px}
.hcoin{font-weight:800;font-size:17px;display:flex;gap:6px;align-items:center}
.coinbar{position:absolute;top:max(14px,env(safe-area-inset-top));right:16px;background:#fff;border-radius:20px;padding:6px 14px;font-weight:800;display:flex;gap:6px;align-items:center;box-shadow:0 3px 0 rgba(20,26,51,.12);color:#141a33}
.chip{display:flex;align-items:center;gap:10px;min-height:52px;width:min(320px,100%);border:0;border-radius:18px;background:#fff;padding:6px 14px 6px 8px;text-align:start;box-shadow:0 4px 0 rgba(20,26,51,.12);color:#141a33}
.chip i{width:40px;height:40px;border-radius:12px;flex:none;border:2px solid rgba(20,26,51,.12)}
.chip span{flex:1;display:grid;line-height:1.15}.chip small{font-size:13px;color:#5d6687;font-weight:600}.chip b{font-size:18px}
.chip svg{width:20px;height:20px;flex:none}
.tool{min-width:64px}
#deco{position:fixed;inset:0 0 var(--bn) 0;pointer-events:none}
#deco.stars{background-image:radial-gradient(1.6px 1.6px at 20px 30px,#fff,transparent),radial-gradient(1.2px 1.2px at 120px 80px,#fff,transparent),radial-gradient(1.8px 1.8px at 170px 150px,#fff,transparent),radial-gradient(1px 1px at 60px 170px,#fff,transparent),radial-gradient(1.4px 1.4px at 90px 120px,#cfe0ff,transparent);background-size:200px 200px;opacity:.9}
#deco.snow,#deco.petals,#deco.confetti{background-size:180px 180px;animation:fall 9s linear infinite}
#deco.snow{background-image:radial-gradient(3px 3px at 20px 30px,#fff,transparent),radial-gradient(2px 2px at 110px 70px,#fff,transparent),radial-gradient(4px 4px at 150px 140px,#fff,transparent),radial-gradient(2.5px 2.5px at 60px 120px,#fff,transparent)}
#deco.petals{background-image:radial-gradient(3px 5px at 20px 30px,#ff8fb1,transparent),radial-gradient(3px 5px at 120px 90px,#ffd23f,transparent),radial-gradient(4px 6px at 70px 150px,#ff6b5b,transparent)}
#deco.confetti{background-image:radial-gradient(3px 3px at 20px 30px,#2f5bff,transparent),radial-gradient(3px 3px at 120px 90px,#ff6b5b,transparent),radial-gradient(3px 3px at 70px 150px,#ffd23f,transparent),radial-gradient(3px 3px at 160px 20px,#7ee0b8,transparent)}
@keyframes fall{from{background-position:0 0}to{background-position:40px 180px}}
#deco svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:34vh}
.wgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
.wcard{border:2px solid var(--line);border-radius:18px;padding:10px;display:grid;gap:4px;text-align:start;align-content:start}
.wcard.sel{border-color:var(--brand)}
.wsw{height:54px;border-radius:12px;border:2px solid rgba(20,26,51,.1)}
.wcard b{font-size:17px;line-height:1.15}.wcard small{font-size:13px;color:var(--muted);line-height:1.3;min-height:34px}
.wcard .btn{min-height:40px;font-size:15px;border-radius:12px;padding:0 6px;width:100%}
.wcard .btn.ad{box-shadow:0 3px 0 #d1a90f}.wcard .btn.pri{box-shadow:0 3px 0 var(--brand-d)}
.tagfree{font-size:12px;font-weight:800;color:#141a33;background:var(--sun);border-radius:8px;padding:0 6px;justify-self:start}
.head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.head h2{margin:0}
.x{width:44px;height:44px;border-radius:14px;border:0;background:var(--soft);display:grid;place-items:center;flex:none}
.x svg{width:20px;height:20px}
.days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:14px 0}
.days div{background:var(--soft);border-radius:12px;padding:6px 2px;font-size:12px;font-weight:700;display:grid;gap:2px;justify-items:center}
.days div.now{background:var(--sun);color:#141a33}.days div.done{opacity:.45}
.days b{font-size:15px}
.sgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
.sgrid div{background:var(--soft);border-radius:14px;padding:10px 4px}.sgrid b{display:block;font-size:24px;line-height:1.1}.sgrid span{font-size:13px;color:var(--muted)}
.wbest{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:6px;text-align:start}
.wbest li{display:flex;align-items:center;gap:10px;font-weight:600}.wbest li i{width:22px;height:22px;border-radius:7px;flex:none}.wbest li b{margin-inline-start:auto}
.tabs{display:flex;gap:6px;background:var(--soft);border-radius:14px;padding:4px;margin:12px 0 8px}
.tabs button{flex:1;min-height:40px;border:0;border-radius:10px;background:transparent;font-weight:700;font-size:15px}
.tabs button.on{background:var(--card);box-shadow:0 2px 0 rgba(20,26,51,.1)}
.lbl{list-style:none;margin:0;padding:0;max-height:46svh;overflow:auto;text-align:start}
.lbl li{display:grid;grid-template-columns:34px 30px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 6px;border-bottom:1px solid var(--line)}
.lbl li.me{background:#fff7d1;border-radius:10px;color:#141a33}
.lbl .rk{font-weight:800;text-align:center}.lbl img{width:30px;height:20px;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.lbl .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.lbl .sc{font-weight:800;font-variant-numeric:tabular-nums}
.lbl .sub{display:block;font-size:12px;color:var(--muted);font-weight:500}
.note{font-size:14px;color:var(--muted);margin:10px 0}
.field{display:grid;gap:4px;text-align:start;margin:10px 0}.field span{font-size:14px;font-weight:700;color:var(--muted)}
.field input,.field select{min-height:48px;font:inherit;font-size:16px;border:2px solid var(--line);border-radius:14px;padding:0 12px;background:var(--card);color:var(--ink)}
.field input:focus,.field select:focus{outline:3px solid var(--brand);outline-offset:1px}
#err{position:fixed;""")
R(".tools{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px}",".tools{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;max-width:360px}")

# ---------- HTML ----------
R('<div id="stage">','<div id="deco"></div>\n<div id="stage">')
R('<div class="hr"><div id="bestHud"></div>','<div class="hr"><div id="bestHud"></div><div class="hcoin"><i class="coin"></i><b id="coinHud">0</b></div>')
R('<div class="screen" id="menu">','<div class="screen" id="menu">\n  <div class="coinbar"><i class="coin"></i><b id="coinMenu">0</b></div>')
R('''  <button class="play" id="play">''','''  <button class="chip" id="worldBtn"><i id="worldSw"></i><span><small data-t="world"></small><b id="worldName"></b></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
  <button class="play" id="play">''')
R('''    <button class="tool" id="howBtn">''','''    <button class="tool" id="musBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg><span data-t="music"></span></button>
    <button class="tool" id="statBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V10M12 20V4M19 20v-7"/></svg><span data-t="stats"></span></button>
    <button class="tool" id="lbBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg><span data-t="lb"></span></button>
    <button class="tool" id="howBtn">''')
XSVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
R('<!-- BUY (test mode) -->','''<!-- WORLDS -->
<div class="screen dim" id="worlds" hidden><div class="card">
  <div class="head"><h2 data-t="worlds"></h2><div class="coinbar" style="position:static;box-shadow:none;background:var(--soft);color:var(--ink)"><i class="coin"></i><b id="coinW">0</b></div><button class="x" id="wClose" aria-label="Close">'''+XSVG+'''</button></div>
  <div class="wgrid" id="wgrid"></div>
  <button class="btn ad" id="allBtn" style="width:100%"></button>
</div></div>

<!-- DAILY -->
<div class="screen dim" id="daily" hidden><div class="card">
  <h2 data-t="daily"></h2><p data-t="dailyD"></p>
  <div class="days" id="days"></div>
  <div class="col"><button class="btn pri" id="dTake"></button><button class="btn ad" id="dDouble"><span data-t="double"></span></button></div>
</div></div>

<!-- STATS -->
<div class="screen dim" id="statsS" hidden><div class="card">
  <div class="head"><h2 data-t="stats"></h2><button class="x" id="stClose" aria-label="Close">'''+XSVG+'''</button></div>
  <div class="sgrid" id="sgrid"></div>
  <div class="lbl" style="max-height:none;margin:0 0 6px;font-size:14px;font-weight:700;color:var(--muted)" data-t="perWorld"></div>
  <ul class="wbest" id="wbest"></ul>
</div></div>

<!-- LEADERBOARD -->
<div class="screen dim" id="lb" hidden><div class="card">
  <div class="head"><h2 data-t="lb"></h2><button class="x" id="lbClose" aria-label="Close">'''+XSVG+'''</button></div>
  <div class="tabs" id="lbTabs"><button data-k="world" class="on" data-t="lbWorld"></button><button data-k="mine" data-t="lbMine"></button><button data-k="countries" data-t="lbCountries"></button></div>
  <ul class="lbl" id="lbList"></ul>
  <p class="note" id="lbNote"></p>
  <button class="btn ghost" id="lbEdit" style="width:100%"></button>
</div></div>

<!-- NICKNAME -->
<div class="screen dim" id="nickS" hidden><div class="card">
  <h2 data-t="nickT"></h2><p data-t="nickD"></p>
  <label class="field"><span data-t="nick"></span><input id="nickIn" maxlength="16" autocomplete="nickname"></label>
  <label class="field"><span data-t="country"></span><select id="ccIn"></select></label>
  <div class="col"><button class="btn pri" id="nickOk" data-t="save"></button><button class="btn ghost" id="nickNo" data-t="cancel"></button></div>
</div></div>

<!-- BUY (test mode) -->''')
R('<h2 data-t="buyT"></h2>\n  <p data-t="buyD"></p>','<h2 id="buyT"></h2>\n  <p id="buyD"></p>')
R('<script src="three.min.js"></script>','<script src="three.min.js"></script>\n<script src="flags.js"></script>\n<script src="worlds.js"></script>\n<script src="music.js"></script>')

# ---------- TEXTS ----------
L2='''
const L2={
uz:{world:"Olam",worlds:"Olamlar",coins:"tanga",select:"Tanlash",selected:"Tanlangan",unlockBtn:"Ochish",tryAd:"Reklama bilan sinash",trialOn:"Sinov o'yini: {n}",notEnough:"Tanga yetmaydi",free:"Vaqtincha bepul",allW:"Barcha olamlarni ochish",allWD:"Bir martalik xarid: hozirgi va kelajakdagi barcha olamlar ochiladi.",unlockedW:"Ochildi: {n}",
 w_classic:"Klassik",w_fruits:"Mevalar",w_numbers:"Raqamlar",w_countries:"Davlatlar",w_piano:"Pianino",w_uzbek:"O'zbekiston",w_space:"Kosmos",w_newyear:"Yangi yil",w_navruz:"Navro'z",w_party:"Bayram",
 d_classic:"Rangli kublar va shaxmat kataklari",d_fruits:"Tarvuz, apelsin, kivi. Qo'nganda sharbat sachraydi",d_numbers:"Sanashni o'rgan: har 10-son +10",d_countries:"Bayroqlarni o'rgan. O'z davlatingda ×2",d_piano:"Har sakrash bitta nota, birga kuy bo'ladi",d_uzbek:"Atlas, suzani, non va Registon. Non +3",d_space:"Sayyoralar va past tortishish. Oy +3",d_newyear:"Sovg'a qutilari. Katta sovg'a +2 tanga",d_navruz:"Lolalar va sumalak. Sumalak +5",d_party:"Konfetti va bayram ranglari",
 daily:"Kunlik sovg'a",dailyD:"Har kuni kiring: sovg'a kattalashib boradi",dayN:"{n}-kun",take:"Olish +{n}",double:"×2 reklama bilan",
 stats:"Statistika",sGames:"o'yinlar",sBest:"rekord",sHops:"sakrashlar",sCenters:"markazga",sStreak:"eng uzun seriya",sCoins:"yig'ilgan tanga",perWorld:"Olamlar bo'yicha rekord",
 lb:"Reyting",lbWorld:"Dunyo",lbMine:"Mamlakatim",lbCountries:"Mamlakatlar",lbEmpty:"Hali hech kim yo'q. Birinchi bo'ling!",lbOff:"Bu yerda umumiy reyting ulanmagan. Ilovada server ulangandan keyin ishlaydi.",lbLoad:"Yuklanmoqda...",lbErr:"Reytingni yuklab bo'lmadi",players:"{n} o'yinchi",yourRank:"Sizning o'rningiz: {n}",total:"jami",
 nickT:"Reytingga qo'shilish",nickD:"Reytingda shu ism va mamlakat ko'rinadi",nick:"Ismingiz",country:"Mamlakat",save:"Saqlash",editNick:"Ism va mamlakat: {n}",setNick:"Reytingga qo'shilish",
 music:"Musiqa",non:"Non",sumalak:"Sumalak",gift:"Sovg'a +2 tanga",coinGot:"+{n} tanga",
 pl_jupiter:"Yupiter",pl_mars:"Mars",pl_earth:"Yer",pl_moon:"Oy",pl_saturn:"Saturn",pl_neptune:"Neptun",pl_venus:"Venera"},
ru:{world:"Мир",worlds:"Миры",coins:"монет",select:"Выбрать",selected:"Выбран",unlockBtn:"Открыть",tryAd:"Попробовать за рекламу",trialOn:"Пробная игра: {n}",notEnough:"Не хватает монет",free:"Временно бесплатно",allW:"Открыть все миры",allWD:"Разовая покупка: откроются все миры — нынешние и будущие.",unlockedW:"Открыт: {n}",
 w_classic:"Классика",w_fruits:"Фрукты",w_numbers:"Числа",w_countries:"Страны",w_piano:"Пианино",w_uzbek:"Узбекистан",w_space:"Космос",w_newyear:"Новый год",w_navruz:"Навруз",w_party:"Праздник",
 d_classic:"Цветные блоки и шахматные клетки",d_fruits:"Арбуз, апельсин, киви. Брызги сока при прыжке",d_numbers:"Учись считать: каждое 10-е число +10",d_countries:"Флаги мира. Своя страна ×2",d_piano:"Каждый прыжок — нота мелодии",d_uzbek:"Атлас, сюзане, лепёшка и Регистан. Лепёшка +3",d_space:"Планеты и слабая гравитация. Луна +3",d_newyear:"Подарки. Большой подарок +2 монеты",d_navruz:"Тюльпаны и сумаляк. Сумаляк +5",d_party:"Конфетти и праздничные цвета",
 daily:"Ежедневный подарок",dailyD:"Заходите каждый день — подарок растёт",dayN:"День {n}",take:"Забрать +{n}",double:"×2 за рекламу",
 stats:"Статистика",sGames:"игр",sBest:"рекорд",sHops:"прыжков",sCenters:"в центр",sStreak:"лучшая серия",sCoins:"собрано монет",perWorld:"Рекорды по мирам",
 lb:"Рейтинг",lbWorld:"Мир",lbMine:"Моя страна",lbCountries:"Страны",lbEmpty:"Пока никого нет. Будьте первым!",lbOff:"Общий рейтинг здесь не подключён. В приложении он заработает после подключения сервера.",lbLoad:"Загрузка...",lbErr:"Не удалось загрузить рейтинг",players:"игроков: {n}",yourRank:"Ваше место: {n}",total:"всего",
 nickT:"Войти в рейтинг",nickD:"В рейтинге будут видны это имя и страна",nick:"Ваше имя",country:"Страна",save:"Сохранить",editNick:"Имя и страна: {n}",setNick:"Войти в рейтинг",
 music:"Музыка",non:"Лепёшка",sumalak:"Сумаляк",gift:"Подарок +2 монеты",coinGot:"+{n} монет",
 pl_jupiter:"Юпитер",pl_mars:"Марс",pl_earth:"Земля",pl_moon:"Луна",pl_saturn:"Сатурн",pl_neptune:"Нептун",pl_venus:"Венера"},
en:{world:"World",worlds:"Worlds",coins:"coins",select:"Select",selected:"Selected",unlockBtn:"Unlock",tryAd:"Try with an ad",trialOn:"Trial run: {n}",notEnough:"Not enough coins",free:"Free for now",allW:"Unlock all worlds",allWD:"One-time purchase: every world, now and in future updates.",unlockedW:"Unlocked: {n}",
 w_classic:"Classic",w_fruits:"Fruits",w_numbers:"Numbers",w_countries:"Countries",w_piano:"Piano",w_uzbek:"Uzbekistan",w_space:"Space",w_newyear:"New Year",w_navruz:"Navruz",w_party:"Party",
 d_classic:"Colourful blocks and chess tiles",d_fruits:"Watermelon, orange, kiwi. Juicy splashes",d_numbers:"Learn to count: every 10th tile +10",d_countries:"World flags. Your country ×2",d_piano:"Every hop plays a note of a tune",d_uzbek:"Ikat, suzani, bread and Registan. Bread +3",d_space:"Planets and low gravity. Moon +3",d_newyear:"Gift boxes. Big gift +2 coins",d_navruz:"Tulips and sumalak. Sumalak +5",d_party:"Confetti and party colours",
 daily:"Daily gift",dailyD:"Come back every day: the gift keeps growing",dayN:"Day {n}",take:"Claim +{n}",double:"×2 with an ad",
 stats:"Stats",sGames:"games",sBest:"best",sHops:"hops",sCenters:"centers",sStreak:"best streak",sCoins:"coins earned",perWorld:"Best score per world",
 lb:"Ranking",lbWorld:"World",lbMine:"My country",lbCountries:"Countries",lbEmpty:"No one here yet. Be the first!",lbOff:"The shared ranking is not connected here. In the app it works once a server is connected.",lbLoad:"Loading...",lbErr:"Couldn't load the ranking",players:"{n} players",yourRank:"Your rank: {n}",total:"total",
 nickT:"Join the ranking",nickD:"This name and country appear in the ranking",nick:"Your name",country:"Country",save:"Save",editNick:"Name and country: {n}",setNick:"Join the ranking",
 music:"Music",non:"Bread",sumalak:"Sumalak",gift:"Gift +2 coins",coinGot:"+{n} coins",
 pl_jupiter:"Jupiter",pl_mars:"Mars",pl_earth:"Earth",pl_moon:"Moon",pl_saturn:"Saturn",pl_neptune:"Neptune",pl_venus:"Venus"}};
for(const k in L2)Object.assign(L[k],L2[k]);
const LANGS=['uz','ru','en'];'''
R("const LANGS=['uz','ru','en'];",L2)
R("updateBest();if(window.__menuRefresh)__menuRefresh()}","updateBest();if(window.__menuRefresh)__menuRefresh();if(window.__ecoRefresh)__ecoRefresh()}")

# ---------- SHOP: second product ----------
R("const PRODUCT_ID='remove_ads';","const PRODUCT_ID='remove_ads',PRODUCT_ALL='all_worlds';")
R("s.register([{id:PRODUCT_ID,type:ProductType.NON_CONSUMABLE,platform:Platform.GOOGLE_PLAY},{id:PRODUCT_ID,type:ProductType.NON_CONSUMABLE,platform:Platform.APPLE_APPSTORE}]);",
  "s.register([PRODUCT_ID,PRODUCT_ALL].flatMap(id=>[{id,type:ProductType.NON_CONSUMABLE,platform:Platform.GOOGLE_PLAY},{id,type:ProductType.NON_CONSUMABLE,platform:Platform.APPLE_APPSTORE}]));")
R("s.when().approved(tr=>tr.verify()).verified(r=>r.finish()).finished(()=>grantNoAds()).productUpdated(p=>{if(p.id==PRODUCT_ID&&p.pricing)$('price').textContent=p.pricing.price;if(s.owned(PRODUCT_ID))grantNoAds()});",
  "const chk=()=>{if(s.owned(PRODUCT_ID))grantNoAds();if(s.owned(PRODUCT_ALL))window.__grantAll&&__grantAll()};s.when().approved(tr=>tr.verify()).verified(r=>r.finish()).finished(chk).productUpdated(p=>{if(p.pricing)Shop.prices[p.id]=p.pricing.price;chk()});")
R("const Shop={ready:false,","const Shop={ready:false,prices:{remove_ads:'$2.99',all_worlds:'$1.99'},")
R("async buy(){const C=window.CdvPurchase;if(this.ready){try{const o=C.store.get(PRODUCT_ID).getOffer();await o.order()}catch(e){}return}grantNoAds()},",
  "async buy(pid=PRODUCT_ID){const C=window.CdvPurchase;if(this.ready){try{const o=C.store.get(pid).getOffer();await o.order()}catch(e){}return}pid==PRODUCT_ALL?(window.__grantAll&&__grantAll()):grantNoAds()},")
R("toast(C.store.owned(PRODUCT_ID)?t('restored'):t('noRestore'))","const a=C.store.owned(PRODUCT_ID),b=C.store.owned(PRODUCT_ALL);if(a)grantNoAds();if(b&&window.__grantAll)__grantAll();toast(a||b?t('restored'):t('noRestore'))")

# ---------- BLOCKS via worlds ----------
start=s.index("/* blocks */");end=s.index("/* fx */")
s=s[:start]+'''/* blocks (look and bonuses come from worlds.js) */
const ringGeo=new T.RingGeometry(.7,1,48);
let myCC=store.get('ch_cc',null);
if(!myCC){const reg=(navigator.languages||[navigator.language||'']).map(x=>(x.split('-')[1]||'').toUpperCase()).find(c=>CH_FLAGS.list.includes(c));myCC=reg||(lang=='ru'?'RU':'UZ')}
const WD=CHWorlds(T,BH,()=>myCC);
let worldSel=store.get('ch_world','classic'),owned=store.get('ch_owned',['classic','holiday']),trialRun=null,trialPending=null,tileNo=0,pianoIdx=0;
if(!owned.includes('classic'))owned.push('classic');if(!owned.includes('holiday'))owned.push('holiday');
if(!owned.includes(worldSel))worldSel='classic';
const activeWorld=()=>WD.get(trialRun||worldSel);
const coinGeo=new T.CylinderGeometry(10,10,3,28),coinMat=new T.MeshStandardMaterial({color:0xf2b705,metalness:.55,roughness:.3,emissive:0x3a2600});
function makeMesh(b){const m=WD.mesh(activeWorld(),b);m.castShadow=true;m.receiveShadow=true;
  if(b.type!='chess'){const r=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));r.rotation.x=-Math.PI/2;r.position.y=BH/2+.4;r.scale.setScalar(b.s*.25);m.add(r)}
  return m}
let blocks=[],cur=0,score=0,combo=0,phase='menu',chargeStart=0,charge=0,jump=null,stats={j:0,c:0,m:0},bestAtStart=0,revived=false,games=store.get('ch_games',0),sinceAd=0,lastInter=0;
function newBlock(prev){const lvl=Math.min(1,score/120),size=rnd(40,64)*(1-lvl*0.4);
  const dir=Math.random()<.5?'x':'z',d=Math.max(prev.s+size+30,rnd(120,250)*(1+lvl*.15));
  const b={x:prev.x+(dir=='x'?d:0),z:prev.z-(dir=='z'?d:0),s:size,sq:1,dir,born:performance.now(),hit:0};
  WD.decorate(activeWorld(),b,++tileNo,score);
  b.mesh=makeMesh(b);b.mesh.position.set(b.x,BH/2,b.z);scene.add(b.mesh);
  if(Math.random()<.28){b.coin=new T.Mesh(coinGeo,coinMat);b.coin.rotation.x=Math.PI/2;b.coin.castShadow=true;scene.add(b.coin)}
  return b}
function dropBlock(b){scene.remove(b.mesh);b.mesh.geometry.dispose();if(b.coin)scene.remove(b.coin)}

'''+s[end:]

# dust colour
R("function spawnDot(o){const m=new T.Mesh(dotGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true}));","function spawnDot(o){const m=new T.Mesh(dotGeo,new T.MeshBasicMaterial({color:o.color||0xffffff,transparent:true}));")
R("function dust(x,z,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rnd(1,2.6);spawnDot({x,y:BH+2,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(.5,2)})}}",
  "function dust(x,z,n,color){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rnd(1,2.6);spawnDot({x,y:BH+2,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(.5,2),color})}}")

# reset uses world
R("const first={x:0,z:0,s:60,type:'chess',sq:1,dir:'x',born:0,hit:0};first.mesh=makeMesh(first);",
  "tileNo=0;pianoIdx=0;const first={x:0,z:0,s:60,sq:1,dir:'x',born:0,hit:0};if(activeWorld().id=='classic')first.type='chess';else WD.decorate(activeWorld(),first,0,0);first.mesh=makeMesh(first);")

# gravity
R("jump={x0:pl.x,z0:pl.z,x1:pl.x+dx*dist,z1:pl.z+dz*dist,t0:performance.now(),dur:420+tm*90,sq0:blocks[cur].sq};",
  "const gv=activeWorld().grav||1;jump={x0:pl.x,z0:pl.z,x1:pl.x+dx*dist,z1:pl.z+dz*dist,t0:performance.now(),dur:(420+tm*90)*gv,arc:gv>1?1.45:1,sq0:blocks[cur].sq};")
R("pl.y=BH+Math.sin(k*Math.PI)*(70+Math.hypot(jump.x1-jump.x0,jump.z1-jump.z0)*.25);","pl.y=BH+Math.sin(k*Math.PI)*(70+Math.hypot(jump.x1-jump.x0,jump.z1-jump.z0)*.25)*jump.arc;")

# landing bonuses
R("""    if(nb.type=='chess'){pts+=5;label=t('chess');setTimeout(()=>tone(990,.2,'sine',.1),120)}
    score+=pts;""","""    const wl=WD.land(activeWorld(),nb,bull,t,lang);if(wl.mult)pts*=wl.mult;pts+=wl.pts;label=wl.label;if(wl.pts||wl.mult)setTimeout(()=>tone(990,.2,'sine',.1),120);
    if(wl.note&&!muted)music.pianoNote(pianoIdx++);
    let gotC=wl.coins;if(nb.coin&&!nb.coin.got){nb.coin.got=performance.now();gotC+=1}
    if(gotC){addCoins(gotC);label=(label?label+' · ':'')+t('coinGot',gotC);setTimeout(()=>tone(1320,.12,'sine',.08),60)}
    score+=pts;""")
R("popText(nb,'+'+pts,label||(bull&&combo>1?t('center',combo):''),bull);dust(x,z,bull?14:8);","popText(nb,'+'+pts,label||(bull&&combo>1?t('center',combo):''),bull);dust(x,z,bull?14:8,wl.color);")

# game over: stats, per-world best, ranking
R("$('cont').hidden=revived||score==0;$('end').hidden=false;$('again').focus()}",
  "$('cont').hidden=revived||score==0;$('end').hidden=false;$('again').focus();recordRun()}")

# sky per world
R("function sky(){const tt=(score%150)/50,","function sky(){const w=activeWorld();if(w.id!=lastWorldDeco){lastWorldDeco=w.id;setDeco(w)}\n  if(!w.cycle){const key='w'+w.id;if(key==lastSky)return;lastSky=key;document.body.style.background=`linear-gradient(${w.sky[0]},${w.sky[1]})`;hemi.intensity=w.night?.6:.8;sun.intensity=w.night?.55:.72;const n=!!w.night;if(n!=night){night=n;$('hud').classList.toggle('night',n);$('hint').style.color=n?'#fff':'#141a33'}return}\n  const tt=(score%150)/50,")
R("let lastSky='',night=false;","let lastSky='',night=false,lastWorldDeco='';")

# coins animation in loop
R("  const nb=blocks[cur+1];if(nb&&phase!='fall'","""  for(const bl of blocks){const c=bl.coin;if(!c)continue;const top=bl.mesh.position.y+BH*bl.mesh.scale.y/2;
    if(c.got){const k=(now-c.got)/450;c.position.set(bl.x,top+30+k*60,bl.z);c.scale.setScalar(Math.max(.01,1-k));c.rotation.z+=.3;if(k>=1){scene.remove(c);bl.coin=null}}
    else{c.position.set(bl.x,top+30+Math.sin(now/300+bl.x)*4,bl.z);c.rotation.z=now/400}}
  const nb=blocks[cur+1];if(nb&&phase!='fall'""")

# flow
R("const anyOpen=()=>['menu','end','how','buy','ad'].some(id=>!$(id).hidden);","const anyOpen=()=>['menu','end','how','buy','ad','worlds','daily','statsS','lb','nickS'].some(id=>!$(id).hidden);")
R("function start(){games++;sinceAd++;store.set('ch_games',games);","function start(){trialRun=trialPending;trialPending=null;if(trialRun)toast(t('trialOn',t(wName(trialRun))));games++;sinceAd++;store.set('ch_games',games);playMusic();")
R("function toMenu(){cancelCharge();$('end').hidden=true;$('menu').hidden=false;phase='menu';menuRefresh()}",
  "function toMenu(){cancelCharge();$('end').hidden=true;$('menu').hidden=false;phase='menu';trialRun=null;lastSky='';ecoRefresh();menuRefresh();playMusic()}")
R("$('noAdsBtn').onclick=()=>{if(noAds){toast(t('noAdsDone'));return}$('buy').hidden=false};",
  "$('noAdsBtn').onclick=()=>{if(noAds){toast(t('noAdsDone'));return}openBuy(PRODUCT_ID)};")
R("$('buyOk').onclick=()=>Shop.buy();","$('buyOk').onclick=()=>Shop.buy(buyPid);")
R("$('howOk').onclick=()=>{$('how').hidden=true;store.set('ch_howSeen',true)};","$('howOk').onclick=()=>{$('how').hidden=true;store.set('ch_howSeen',true);checkDaily()};")
R("if(!store.get('ch_howSeen',false))$('how').hidden=false;","if(!store.get('ch_howSeen',false))$('how').hidden=false;else checkDaily();\nLB.init();")
R("document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCharge()});",
  "document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCharge();try{ac&&ac.suspend()}catch(e){}}else{try{ac&&ac.resume()}catch(e){}}});")

# ---------- ECONOMY / UI MODULE ----------
ECO=open('/home/claude/chesshop/eco.js').read()
R("/* input & flow */",ECO+"\n/* input & flow */")
open(P,'w').write(s)
print('patched',len(s))
