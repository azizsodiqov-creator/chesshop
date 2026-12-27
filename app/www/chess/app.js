/* ChessHop: Play & Learn — main app. GPL-3.0-or-later. */
const TESTING=true;
if(TESTING){const sh=m=>{let e=document.getElementById('errbar');if(!e){e=document.createElement('div');e.id='errbar';e.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99;background:#c0262d;color:#fff;font:12px monospace;padding:6px 8px;max-height:30vh;overflow:auto;white-space:pre-wrap';e.onclick=()=>e.remove();(document.body||document.documentElement).appendChild(e)}e.textContent+=m+'\n'};
 window.addEventListener('error',e=>sh('ERR '+(e.message||e.type)+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));window.addEventListener('unhandledrejection',e=>sh('PROMISE '+((e.reason&&e.reason.message)||e.reason)))}
(function(){
'use strict';
const $=id=>document.getElementById(id);
const {Chess,Chessground}=window.CHL;
const Engine=window.CHEngine;
const eng=new Engine();
const VERSION='1.6.2';

/* ---------- storage ---------- */
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- i18n ---------- */
const I=window.CX_I18N;const LANGS=Object.keys(I.names);
let lang=store.get('ch_lang',null);
if(!LANGS.includes(lang)){const n=(navigator.language||'en').slice(0,2).toLowerCase();lang=LANGS.includes(n)?n:'en'}
function t(k,...a){let s=(I[lang]&&I[lang][k])||I.en[k]||k;a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s}
function applyLang(){window.__live&&window.__live.ui();document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));refreshHome()}

/* ---------- misc ui ---------- */
function toast(m,ms=1800){const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,ms)}
const IMG=(n,c)=>'<img class="im'+(c?' '+c:'')+'" src="img/'+n+'.webp" alt="" draggable="false">';
function info(icon,title,text,btns){const ic=icon||'';if(ic[0]=='@')$('iIcon').innerHTML=IMG(ic.slice(1));else $('iIcon').textContent=ic;$('iTitle').textContent=title||'';$('iText').textContent=text||'';const b=$('iBtns');b.innerHTML='';info.cancel=((btns||[]).find(x=>x.esc)||{}).f||null;
  (btns||[{l:t('ok'),pri:1}]).forEach(x=>{const e=document.createElement('button');e.className='btn'+(x.pri?' pri':'');e.textContent=x.l;e.onclick=()=>{$('mInfo').hidden=true;info.cancel=null;x.f&&x.f()};b.appendChild(e)});$('mInfo').hidden=false}
const flagEmoji=cc=>cc&&cc.length==2?String.fromCodePoint(...[...cc.toUpperCase()].map(c=>0x1F1A5+c.charCodeAt(0))):'🏳️';

/* ---------- sound (short synthesized clicks) ---------- */
let AC=null;let snd=store.get('cx_snd',true);
function tone(f,d,type='sine',v=.18,when=0){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+d+.02)}catch(e){}}
const BUF={};let vib=store.get('cx_vib',true);
const SND_FILES=['move','capture','check','castle','promote','mate','win','lose','draw','start','wrong','correct','solved','achieve','tick'];
function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}return AC}
function loadSfx(){const c=ac();if(!c)return;SND_FILES.forEach(n=>fetch('sfx/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then(x=>BUF[n]=x).catch(()=>{}))}
let sfxLoaded=false;document.addEventListener('pointerdown',()=>{ac();if(!sfxLoaded){sfxLoaded=true;loadSfx()}},{passive:true});
function play(n,fb,v=1){if(!snd)return;const c=ac();const b=BUF[n];if(!c||!b){fb&&fb();return}try{const s=c.createBufferSource(),g=c.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(c.destination);s.start()}catch(e){}}
function buzz(p){if(vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
const T={move:()=>{tone(320,.07,'triangle',.22);tone(180,.06,'sine',.12,.01)},capture:()=>{tone(260,.06,'square',.12);tone(140,.1,'triangle',.2,.04)},check:()=>{tone(660,.09,'triangle',.18);tone(880,.12,'sine',.12,.06)},
  ok:()=>{tone(660,.1,'sine',.15);tone(990,.16,'sine',.15,.09)},bad:()=>{tone(220,.18,'sawtooth',.1)},end:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.25,'sine',.13,i*.11))},
  sad:()=>{[523,440,349].forEach((f,i)=>tone(f,.3,'sine',.12,i*.16))},tick:()=>tone(1200,.03,'square',.06)};
const SFX={move:()=>play('move',T.move),capture:()=>{play('capture',T.capture);buzz(15)},check:()=>{play('check',T.check);buzz(45)},castle:()=>play('castle',T.move),promote:()=>play('promote',T.ok),
  mate:()=>{play('mate',T.check);buzz([90,60,90,60,260])},win:()=>play('win',T.end),lose:()=>play('lose',T.sad),draw:()=>play('draw',T.ok),start:()=>play('start'),
  wrong:()=>{play('wrong',T.bad);buzz(70)},bad:()=>SFX.wrong(),correct:()=>play('correct',T.ok),ok:()=>play('solved',T.ok),achieve:()=>{play('achieve',T.end);buzz([30,40,30])},tick:()=>play('tick',T.tick,.7),end:()=>play('win',T.end)};
function moveSound(m){if(!m)return;const f=m.flags||'';if(m.san&&m.san.includes('#'))SFX.mate();else if(m.san&&m.san.includes('+'))SFX.check();else if(f.includes('p'))SFX.promote();else if(f.includes('k')||f.includes('q'))SFX.castle();else if(m.captured)SFX.capture();else SFX.move()}

/* ---------- ads (AdMob on Android; nothing on web) ---------- */
const AD_IDS={android:{banner:'ca-app-pub-1433212675409820/5687804199',inter:'ca-app-pub-1433212675409820/5280610082',reward:'ca-app-pub-1433212675409820/9342823227'},
 test:{banner:'ca-app-pub-3940256099942544/6300978111',inter:'ca-app-pub-3940256099942544/1033173712',reward:'ca-app-pub-3940256099942544/5224354917'}};
const Cap=window.Capacitor,isNative=!!(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform());
const AdMob=isNative&&Cap.Plugins?Cap.Plugins.AdMob:null;
const noAds=store.get('ch_noads',false);
const Ads={ok:false,pre:{},lastInter:0,
 async init(){if(!AdMob)return;try{await AdMob.initialize({initializeForTesting:TESTING});
   try{const ci=await AdMob.requestConsentInfo();if(ci&&ci.isConsentFormAvailable&&ci.status=='REQUIRED')await AdMob.showConsentForm()}catch(e){}
   try{AdMob.addListener('bannerAdSizeChanged',z=>{const h=z&&z.height;if(h>=0&&h<=120)document.body.style.setProperty('--adh',h+'px')})}catch(e){}
   this.ok=true;this.load('reward');if(!noAds)this.load('inter')}catch(e){}},
 id(k){return AD_IDS[TESTING?'test':'android'][k]},
 load(k){if(!AdMob||!this.ok)return Promise.resolve(false);if(this.pre[k])return this.pre[k];
   const p=k=='reward'?AdMob.prepareRewardVideoAd({adId:this.id('reward'),isTesting:TESTING}):AdMob.prepareInterstitial({adId:this.id('inter'),isTesting:TESTING});
   return this.pre[k]=Promise.resolve(p).then(()=>true,()=>{this.pre[k]=null;setTimeout(()=>this.load(k),30000);return false})},
 async show(k){if(!this.ok&&this._ip)await this._ip;for(let i=0;i<2;i++){if(!await this.load(k))break;this.pre[k]=null;
   try{const r=k=='reward'?await AdMob.showRewardVideoAd():await AdMob.showInterstitial();setTimeout(()=>this.load(k),500);return k=='reward'?!!r:true}catch(e){}}setTimeout(()=>this.load(k),500);return false},
 async inter(){if(!AdMob||noAds)return;if(Date.now()-this.lastInter<90000)return;this.lastInter=Date.now();await this.show('inter')},
 async reward(){if(!AdMob)return true;return this.show('reward')},
 bannerOn:false,
 async mrec(on){if(!AdMob||noAds||!this.ok)return;try{await AdMob.removeBanner()}catch(e){}
   try{if(on)await AdMob.showBanner({adId:this.id('banner'),adSize:'MEDIUM_RECTANGLE',position:'CENTER',margin:0,isTesting:TESTING});
     else if(this.bannerOn)await AdMob.showBanner({adId:this.id('banner'),adSize:'ADAPTIVE_BANNER',position:'BOTTOM_CENTER',margin:0,isTesting:TESTING})}catch(e){}},
 async banner(on){on=on&&!noAds&&!!AdMob;if(on===this.bannerOn)return;this.bannerOn=on;document.body.classList.toggle('has-banner',on);
   if(this._ip)await this._ip;if(!this.ok||this.bannerOn!==on){if(!this.ok){document.body.classList.remove('has-banner');this.bannerOn=false}return}
   try{on?await AdMob.showBanner({adId:this.id('banner'),adSize:'ADAPTIVE_BANNER',position:'BOTTOM_CENTER',margin:0,isTesting:TESTING}):await AdMob.removeBanner()}catch(e){}setTimeout(resizeBoards,60)}};
Ads._ip=Ads.init();

/* ---------- board helpers ---------- */
const THEMES={blue:['#dfe6fb','#7f97d9'],green:['#eeeed2','#769656'],brown:['#f0d9b5','#b58863'],gray:['#e2e4e8','#8a909c'],wood:['#e8c896','#8a5a32','wood'],marble:['#ece9e4','#6f7784','marble']};
const TEXC={};function texBoard(k,cb){if(TEXC[k])return cb(TEXC[k]);const L=new Image(),D=new Image();let n=0;const go=()=>{if(++n<2)return;const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const im=(r+f)%2?D:L;const sx=((f*157+r*89)%3)*192,sy=((r*113+f*61)%3)*192;x.drawImage(im,sx,sy,128,128,f*128,r*128,128,128)}
  TEXC[k]=c.toDataURL('image/jpeg',.86);cb(TEXC[k])};L.onload=D.onload=go;L.onerror=D.onerror=()=>{};L.src='img/tex_'+k+'_l.webp';D.src='img/tex_'+k+'_d.webp'}
let pieceSet=store.get('cx_pieces','classic');
function applyPieces(){let st=$('cxPieces');if(!st){st=document.createElement('style');st.id='cxPieces';document.head.appendChild(st)}if(pieceSet!='3d'){st.textContent='';return}
  const N={king:'K',queen:'Q',rook:'R',bishop:'B',knight:'N',pawn:'P'};let css='.cg-wrap piece{background-size:contain!important;background-position:center 70%!important;background-repeat:no-repeat!important}';
  for(const c of ['white','black'])for(const r in N)css+='.cg-wrap piece.'+r+'.'+c+'{background-image:url(img/p_'+c[0]+N[r]+'.webp)!important}';st.textContent=css}
let boardTheme=store.get('cx_board','wood');
function applyBoardTheme(){const [l,d,tx]=THEMES[boardTheme]||THEMES.blue;let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="'+l+'"/>';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)%2)s+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+d+'"/>';s+='</svg>';
  let st=$('cxTheme');if(!st){st=document.createElement('style');st.id='cxTheme';document.head.appendChild(st)}
  const crd='.cg-wrap coords coord{color:'+d+'}.cg-wrap coords coord:nth-child(2n){color:'+l+'}';
  if(tx){texBoard(tx,u=>{if((THEMES[boardTheme]||[])[2]==tx)st.textContent='cg-board{background-image:url('+u+');background-size:100% 100%}'+crd});return}
  st.textContent='cg-board{background-image:url("data:image/svg+xml;utf8,'+encodeURIComponent(s)+'")}.cg-wrap coords coord{color:'+d+'}.cg-wrap coords coord:nth-child(2n){color:'+l+'}'}
function dests(ch){const m=new Map();for(const mv of ch.moves({verbose:true})){if(!m.has(mv.from))m.set(mv.from,[]);m.get(mv.from).push(mv.to)}return m}
const turnColor=ch=>ch.turn()=='w'?'white':'black';
function resizeBoards(){window.dispatchEvent(new Event('resize'));document.body.dispatchEvent(new Event('chessground.resize'))}
function uciMove(ch,uci){try{return ch.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'})}catch(e){return null}}
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
function material(ch){const c={w:{p:0,n:0,b:0,r:0,q:0},b:{p:0,n:0,b:0,r:0,q:0}};let s={w:0,b:0};
  for(const row of ch.board())for(const p of row)if(p&&p.type!='k'){c[p.color][p.type]++;s[p.color]+=VAL[p.type]}
  const start={p:8,n:2,b:2,r:2,q:1},G={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛'};
  const capBy=col=>{const o=col=='w'?'b':'w';let r='';for(const k of ['q','r','b','n','p']){const n=Math.max(0,start[k]-c[o][k]);r+=G[k].repeat(n)}return r};
  return{w:capBy('w'),b:capBy('b'),diff:s.w-s.b}}

/* ---------- router ---------- */
const SCREENS=['home','bots','game','puz','rev','ach','online','og','learn','les','adv','gym','prog','ph'];
let cur='home';
function show(name){SCREENS.forEach(s=>$('s-'+s).hidden=s!=name);cur=name;Ads.banner(name=='home'||name=='bots');if(name=='home')refreshHome();if(name=='learn')Learn.list();if(name=='adv')Adv.render();if(name=='prog')Prog.render();if(name=='ph')Hub.render();if(name=='gym'){Gym.ui();Gym.scan()}else Gym.stop();
  if(name!='puz')Rush.pause();setTimeout(resizeBoards,30)}
function go(name){if(name==cur)return;history.pushState({s:name},'','#'+name);show(name)}
addEventListener('popstate',e=>{const s=(e.state&&e.state.s)||'home';if(cur=='game'&&s!='game')Game.leave();if(cur=='og'&&s!='og')Online.leave();if(cur=='online'&&s!='online'&&s!='og')Online.cancel();if(cur=='rev'&&s!='rev')Rev.leave();show(s)});
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>history.length>1?history.back():show('home'));

/* ---------- profile ---------- */
let nick=store.get('ch_nick','')||'';let myAvId=store.get('cx_av','')||'';
const AVS='fox cat dog panda lion owl penguin bear bunny eagle elephant cheetah raccoon turtle dragon wizard ninja pirate astro alien'.split(' ');
const myAvHtml=()=>myAvId&&AVS.includes(myAvId)?IMG('av_'+myAvId):flagEmoji(myCC);let myCC=store.get('ch_cc','')||'';
if(!myCC){const r=(navigator.language||'').split('-')[1];myCC=r&&r.length==2?r.toUpperCase():'UZ'}
const CCS='AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
function ccName(c){try{return new Intl.DisplayNames([lang],{type:'region'}).of(c)}catch(e){return c}}
function openProfile(){$('pfNick').value=nick;const sel=$('pfCC');sel.innerHTML='';CCS.map(c=>[c,ccName(c)]).sort((a,b)=>a[1].localeCompare(b[1])).forEach(([c,n])=>{const o=document.createElement('option');o.value=c;o.textContent=flagEmoji(c)+' '+n;sel.appendChild(o)});sel.value=CCS.includes(myCC)?myCC:'UZ';
  const seg=(id,items,val,fn)=>{const e=$(id);e.innerHTML='';items.forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.className=v==val?'sel':'';b.onclick=()=>{[...e.children].forEach(x=>x.className='');b.className='sel';fn(v)};e.appendChild(b)})};
  let nl=lang,nb=boardTheme,ns=snd;
  seg('pfLang',LANGS.map(l=>[l,I.names[l]]),lang,v=>nl=v);
  seg('pfBoard',Object.keys(THEMES).map(k=>[k,t('th_'+k)]),boardTheme,v=>{nb=v;boardTheme=v;applyBoardTheme()});
  seg('pfSound',[[true,t('on')],[false,t('off')]],snd,v=>ns=v);let nv=vib;seg('pfVib',[[true,t('on')],[false,t('off')]],vib,v=>{nv=v;if(v&&navigator.vibrate)navigator.vibrate(40)});
  let nco=coachOn;seg('pfCoach',[[true,t('on')],[false,t('off')]],coachOn,v=>nco=v);let nrm=Remind.on();$('pfRemF').hidden=!Remind.ok();seg('pfRem',[[true,t('on')],[false,t('off')]],nrm,v=>nrm=v);
  let np=pieceSet,na=myAvId;seg('pfPieces',[['classic',t('ps_classic')],['3d',t('ps_3d')]],pieceSet,v=>{np=v;pieceSet=v;applyPieces()});
  const G=$('pfAv');G.innerHTML='';['',...AVS].forEach(a=>{const b=document.createElement('button');b.className=a==na?'sel':'';b.innerHTML=a?IMG('av_'+a):'<span>'+flagEmoji(sel.value)+'</span>';b.title=a||t('flagAv');
   b.onclick=()=>{[...G.children].forEach(x=>x.className='');b.className='sel';na=a};G.appendChild(b)});
  sel.onchange=()=>{G.firstChild.innerHTML='<span>'+flagEmoji(sel.value)+'</span>'};
  $('pfSave').onclick=()=>{nick=$('pfNick').value.trim().slice(0,16);myCC=sel.value;store.set('ch_nick',nick);store.set('ch_cc',myCC);
    lang=nl;store.set('ch_lang',lang);boardTheme=nb;store.set('cx_board',nb);snd=ns;store.set('cx_snd',ns);vib=nv;store.set('cx_vib',nv);pieceSet=np;store.set('cx_pieces',np);applyPieces();myAvId=na;store.set('cx_av',na);applyBoardTheme();coachOn=nco;store.set('cx_coach',nco);if(nrm!=Remind.on())Remind.set(nrm);applyLang();$('mProfile').hidden=true};
  $('mProfile').hidden=false}
$('mProfile').onclick=e=>{if(e.target.id=='mProfile'){boardTheme=store.get('cx_board','wood');applyBoardTheme();pieceSet=store.get('cx_pieces','classic');applyPieces();$('mProfile').hidden=true}};
$('meBtn').onclick=openProfile;

/* ---------- stats ---------- */
const S=Object.assign({pr:1200,pn:0,rush:0,wins:0,games:0,beaten:[]},store.get('cx_stats',{}));
const saveS=()=>store.set('cx_stats',S);

/* ---------- bots ---------- */
const BOTS=[
 {id:'pip',elo:250,av:'🐣',bg:'#ffe07a'},{id:'lina',elo:500,av:'🌸',bg:'#ffc2d6'},{id:'omar',elo:800,av:'☕',bg:'#d9b38c'},
 {id:'mei',elo:1100,av:'🎋',bg:'#a8e6a1'},{id:'diego',elo:1400,av:'⚽',bg:'#9fd3ff'},{id:'anya',elo:1700,av:'❄️',bg:'#c9e4ff'},
 {id:'kofi',elo:2000,av:'🥁',bg:'#ffb37a'},{id:'rustam',elo:2300,av:'🏹',bg:'#b9a6ff'},{id:'elena',elo:2600,av:'👑',bg:'#ffd23f',gm:1},{id:'titan',elo:3200,av:'🤖',bg:'#8be9fd',gm:1}];
const botName=b=>t('bn_'+b.id);
let selBot=store.get('cx_bot','mei'),selColor='r';
const TCS=[['none',0,0],['bullet',60,0],['blitz',180,2],['blitz',300,0],['rapid',600,0],['classic',1200,0]];
let selTC=store.get('cx_tc',0);if(!TCS[selTC])selTC=0;
const tcLabel=i=>{const [k,b,inc]=TCS[i];return k=='none'?t('tcNone'):t('tc_'+k)+' '+(b/60)+(inc?'+'+inc:' '+t('minS'))};
function renderTC(){const e=$('tcSel');e.innerHTML='';TCS.forEach((x,i)=>{const b=document.createElement('button');b.textContent=tcLabel(i);b.className=i==selTC?'sel':'';b.onclick=()=>{selTC=i;store.set('cx_tc',i);renderTC()};e.appendChild(b)})}
const fmtClk=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);if(ms<10000)return (ms/1000).toFixed(1);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function renderBots(){renderTC();coachUi();const L=$('botList');L.innerHTML='';BOTS.forEach(b=>{const e=document.createElement('button');e.className='bot'+(b.id==selBot?' sel':'');
  e.innerHTML='<span class="av" style="background:'+b.bg+'">'+IMG('bot_'+b.id)+'</span><b></b><span class="elo">'+b.elo+'</span><small></small>';
  e.querySelector('b').textContent=botName(b)+(S.beaten.includes(b.id)?' ✓':'')+(b.gm&&AdMob?' 📺':'');e.querySelector('small').textContent=t('bd_'+b.id);
  e.onclick=()=>{selBot=b.id;store.set('cx_bot',b.id);renderBots()};L.appendChild(e)});
  $('startBot').textContent=t('playVs',botName(BOTS.find(b=>b.id==selBot)))}
document.querySelectorAll('#colorSel button').forEach(b=>b.onclick=()=>{selColor=b.dataset.c;document.querySelectorAll('#colorSel button').forEach(x=>x.classList.toggle('sel',x==b))});
$('startBot').onclick=async()=>{const b=BOTS.find(x=>x.id==selBot);if(b.gm&&AdMob){const ok=await new Promise(r=>info('📺',t('gmTitle'),t('gmText',botName(b)),[{l:t('cancel'),esc:1,f:()=>r(false)},{l:t('watch'),pri:1,f:()=>r(true)}]));if(!ok)return;if(!await Ads.reward()){toast(t('adFail'));return}}
  const col=selColor=='r'?(Math.random()<.5?'w':'b'):selColor;Game.start(b,col,{tc:TCS[selTC][1]?{b:TCS[selTC][1]*1000,i:TCS[selTC][2]*1000}:null});go('game')};

/* bot move choice: strong bots use Stockfish's own strength limit, weak bots pick among top lines with noise */
async function botMove(fen,elo){
  const ch=new Chess(fen);const legal=ch.moves({verbose:true});if(!legal.length)return null;
  if(elo>=1320){const r=await eng.analyse(fen,{elo,movetime:elo>=2500?900:500});return r.best}
  const depth=elo<400?1:elo<700?3:elo<1000?5:7;
  const r=await eng.analyse(fen,{depth,multipv:6});
  const pRand=elo<400?.38:elo<700?.2:elo<1000?.1:.05;
  if(Math.random()<pRand||!r.lines.length){const m=legal[Math.floor(Math.random()*legal.length)];return m.from+m.to+(m.promotion||'')}
  const T=elo<400?300:elo<700?170:elo<1000?100:60;const vs=r.lines.map(Engine.val);const top=Math.max(...vs);
  const w=vs.map(v=>Math.exp((v-top)/T));let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<=0)return r.lines[i].move}
  return r.best}

/* promotion picker */
const isPromo=(ch,from,to)=>{const p=ch.get(from);return !!(p&&p.type=='p'&&(to[1]=='8'||to[1]=='1'))};
function askPromo(col){return new Promise(res=>{const c=col=='w'||col=='white'?'white':'black';const M=$('mPromo'),L=$('ppList');L.innerHTML='';
  const done=v=>{M.hidden=true;M.onclick=null;askPromo.cancel=null;res(v)};askPromo.cancel=()=>done(null);
  [['q','queen'],['r','rook'],['b','bishop'],['n','knight']].forEach(([k,r])=>{const b=document.createElement('button');b.innerHTML='<piece class="'+r+' '+c+'"></piece>';b.onclick=e=>{e.stopPropagation();done(k)};L.appendChild(b)});
  M.onclick=e=>{if(e.target==M)done(null)};M.hidden=false})}

/* engine failed or hung: still play a sensible legal move (mate > capture > check > any) */
function fallbackMove(fen){const ch=new Chess(fen);const L=ch.moves({verbose:true});if(!L.length)return null;const sc=m=>(m.san.includes('#')?1e4:0)+(m.captured?VAL[m.captured]*10-VAL[m.piece]:0)+(m.san.includes('+')?2:0)+Math.random();L.sort((a,b)=>sc(b)-sc(a));const m=L[0];return m.from+m.to+(m.promotion||'')}

/* ---------- game vs bot ---------- */
const LOCAL={id:'local',elo:0,bg:'#2a3658'};
let coachOn=store.get('cx_coach',true);
const Game={ch:null,cg:null,bot:null,color:'w',over:false,busy:false,hints:0,said:0,gid:0,
 start(bot,color,o){o=o||{};this.local=!!o.local;this.adv=o.adv||null;this.fen0=o.fen||null;const tc=this.local?null:o.tc||null;this.tc=tc;this.clk=tc?(o.clk?{...o.clk}:{w:tc.b,b:tc.b}):null;this.ts=Date.now();
  this.bot=this.local?LOCAL:bot;this.color=this.local?'w':color;this.ch=new Chess(this.fen0||undefined);if(o.pgn)try{this.ch.loadPgn(o.pgn)}catch(e){}
  this.over=false;this.busy=false;this.hints=0;this.pre=null;this.gid++;this.coachN=0;eng.newGame();if(!o.pgn)setTimeout(()=>SFX.start(),200);$('oppThink').hidden=true;
  if(!this.cg)this.cg=Chessground($('gBoard'),{animation:{duration:220},highlight:{lastMove:true,check:true},movable:{free:false,showDests:true},premovable:{enabled:false},drawable:{enabled:false}});
  const o2=this.local?turnColor(this.ch):this.color=='w'?'white':'black';
  this.cg.set({orientation:o2,fen:this.ch.fen(),turnColor:turnColor(this.ch),lastMove:undefined,check:this.ch.inCheck()?turnColor(this.ch):false,movable:{events:{after:(a,b)=>this.user(a,b)}}});
  this.bars();this.sync();this.cg.setAutoShapes([]);this.say(this.local?'':t(o.pgn?'sayBack':this.fen0?'advPracSay':'sayHi'));this.refresh();this.save();$('oppClk').hidden=$('myClk').hidden=!this.tc;this.runClock();
  if(!this.local&&this.ch.turn()!=this.color)this.botTurn();else this.coachPre()},
 me(){return this.local?(this.cg.state.orientation=='white'?'w':'b'):this.color},
 bars(){if(this.local){const me=this.me(),op=me=='w'?'b':'w';$('gTitle').textContent=t('pp');
   $('myAv').innerHTML=IMG('p_'+me+'K');$('myAv').style.background='';$('myName').textContent=t(me=='w'?'white':'black');$('oppAv').innerHTML=IMG('p_'+op+'K');$('oppAv').style.background='var(--card2)';$('oppName').textContent=t(op=='w'?'white':'black');return}
  const bot=this.bot;$('gTitle').textContent=this.fen0&&this.adv?t('st_'+this.adv):t('vsBot',botName(bot));$('oppAv').innerHTML=IMG('bot_'+bot.id);$('oppAv').style.background=bot.bg;$('oppName').textContent=botName(bot)+(this.fen0?'':' ('+bot.elo+')');
  $('myAv').innerHTML=myAvHtml();$('myAv').style.background='';$('myName').textContent=nick||t('you')},
 say(s){$('gSay').textContent=s?'“'+s+'”':''},
 save(){if(this.over){store.set('cx_cur',null);return}store.set('cx_cur',{bot:this.bot.id,local:this.local?1:0,adv:this.adv,fen:this.fen0,color:this.color,pgn:this.ch.pgn(),tc:this.tc,clk:this.tc?{w:this.left('w'),b:this.left('b')}:null})},
 running(){return this.tc&&!this.over&&!this.paused&&this.ch.history().length>0},
 left(c){return this.clk[c]-(this.running()&&this.ch.turn()==c?Date.now()-this.ts:0)},
 press(c){if(!this.tc)return;if(this.ch.history().length>1){this.clk[c]-=Date.now()-this.ts;this.clk[c]+=this.tc.i}this.ts=Date.now();this.drawClock()},
 runClock(){clearInterval(this.civ);if(!this.tc)return;this.drawClock();this.civ=setInterval(()=>{if(cur!='game'||this.over){if(this.over)clearInterval(this.civ);return}this.drawClock();
   const c=this.ch.turn();if(this.running()&&this.left(c)<=0){this.clk[c]=0;this.end(false,c)}},200)},
 drawClock(){if(!this.tc)return;const me=this.color,op=me=='w'?'b':'w',tn=this.ch.turn();
   for(const [id,c] of [['myClk',me],['oppClk',op]]){const e=$(id);const v=this.left(c);e.textContent=fmtClk(v);e.classList.toggle('on',tn==c&&!this.over);e.classList.toggle('low',v<20000)}},
 pause(on){if(!this.tc||this.over)return;if(on&&!this.paused){if(this.running())this.clk[this.ch.turn()]-=Date.now()-this.ts;this.paused=true}else if(!on&&this.paused){this.paused=false;this.ts=Date.now()}},
 sync(last){const tc=turnColor(this.ch);const my=!this.over&&!this.busy&&(this.local||this.ch.turn()==this.color);
  this.cg.set({fen:this.ch.fen(),turnColor:tc,lastMove:last,check:this.ch.inCheck()?tc:false,movable:{color:my?tc:undefined,dests:my?dests(this.ch):new Map()}})},
 user(from,to){if(this.over||this.busy)return;if(isPromo(this.ch,from,to)){askPromo(this.ch.turn()).then(pr=>{if(!pr||this.over||this.busy){this.sync();return}this.doUser(from,to,pr)});return}this.doUser(from,to)},
 async doUser(from,to,promo){const f0=this.ch.fen();
  let m;try{m=this.ch.move({from,to,promotion:promo})}catch(e){this.sync();return}this.press(m.color);moveSound(m);this.cg.setAutoShapes([]);this.sync([from,to]);this.refresh();this.save();
  if(this.local){if(!this.end()){const gid=this.gid;setTimeout(()=>{if(gid!=this.gid||this.over||!store.get('cx_ppflip',true))return;this.cg.set({orientation:turnColor(this.ch)});this.bars();this.refresh()},450)}return}
  if(m.san.includes('#')||m.captured=='q')this.say(t('sayOuch'));
  if(this.end())return;
  if(this.coachable()&&this.pre&&this.pre.fen==f0){const gid=this.gid;this.busy=true;this.sync([from,to]);$('oppThink').hidden=false;let w=null;try{w=await this.coachCheck(f0,m)}catch(e){}
   if(gid!=this.gid||this.over)return;$('oppThink').hidden=true;this.busy=false;
   if(w){this.coachN++;S.coach=(S.coach||0)+1;saveS();setTimeout(()=>SFX.wrong&&SFX.wrong(),50);
    info('@m_teach',t('coachT'),w+'\n\n'+t('coachQ'),[{l:t('coachGo'),esc:1,f:()=>{if(gid==this.gid&&!this.over&&this.ch.turn()!=this.color)this.botTurn()}},{l:t('coachBack'),pri:1,f:()=>this.takeBack(gid)}]);return}}
  this.botTurn()},
 coachable(){return coachOn&&!this.local&&!this.tc&&!this.over&&!this.fen0},
 coachPre(){this.pre=null;if(!this.coachable()||this.ch.turn()!=this.color)return;const fen=this.ch.fen();this.pre={fen,p:Rev.evalFen(fen,11,1).catch(()=>null)}},
 async coachCheck(f0,m){const pre=await this.pre.p;if(!pre||pre.v==null||!pre.best)return null;const u=m.from+m.to+(m.promotion||'');if(pre.best==u)return null;
  const f1=this.ch.fen();const post=await Rev.evalFen(f1,10,1);if(post.v==null)return null;const col=this.color,s=col=='w'?1:-1;const a=winOf(pre.v,s),b=winOf(post.v,s);
  if(a-b<18||a<12)return null;
  if(post.v*s<=-9000)return t('x_mateAllowed',mateN(post.v));
  const r=post.best&&uciMove(new Chess(f1),post.best);const drop=matBal(f0,col)-matBal(followPv(f1,post.pv,4),col);
  if(r&&r.captured&&drop>=2){const x=t('x_hangs',t('pc_'+r.captured),r.to,r.san);return x.startsWith(r.to)?x:x.replace(/^./,c=>c.toLocaleUpperCase(lang))}
  if(pre.v*s>=9000)return t('coachMate');
  const bm=uciMove(new Chess(f0),pre.best);const gain=matBal(followPv(f0,pre.pv,3),col)-matBal(f0,col);if(bm&&bm.captured&&gain>=2)return t('coachMissCap');
  return t('x_bad')},
 takeBack(gid){if(gid!=this.gid||this.over||this.busy)return;if(this.ch.turn()==this.color)return;this.ch.undo();this.cg.setAutoShapes([]);this.sync();this.refresh();this.save();this.say(t('coachTry'))},
 async botTurn(){if(this.over)return;this.busy=true;this.sync();$('oppThink').hidden=false;const t0=Date.now();const fen=this.ch.fen();const gid=this.gid;
  let uci=null;try{uci=await Promise.race([botMove(fen,this.bot.elo),new Promise(r=>setTimeout(()=>r(null),20000))])}catch(e){console.warn('bot',e&&e.message)}
  if(!uci&&this.ch.fen()==fen)uci=fallbackMove(fen);
  const wait=Math.max(0,(this.bot.elo<1000?700:450)-(Date.now()-t0));await new Promise(r=>setTimeout(r,wait));
  if(gid!=this.gid)return;$('oppThink').hidden=true;this.busy=false;if(this.over||this.ch.fen()!=fen){this.sync();return}
  const m=uci&&uciMove(this.ch,uci);if(!m){this.sync();return}this.press(m.color);moveSound(m);this.sync([m.from,m.to]);this.refresh();this.save();
  if(m.san.includes('+')&&Math.random()<.4)this.say(t('sayCheck'));if(!this.end())this.coachPre()},
 refresh(){const mt=material(this.ch);const me=this.me(),op=me=='w'?'b':'w';const d=me=='w'?mt.diff:-mt.diff;
  $('myMat').textContent=mt[me]+(d>0?' +'+d:'');$('oppMat').textContent=mt[op]+(d<0?' +'+(-d):'');
  const h=this.ch.history();const M=$('gMoves');M.innerHTML='';for(let i=0;i<h.length;i+=2){const e=document.createElement('span');e.className='mv'+(i>=h.length-2?' cur':'');e.innerHTML='<span class="n">'+(i/2+1)+'.</span>';e.append(h[i]+(h[i+1]?' '+h[i+1]:''));M.appendChild(e)}M.scrollLeft=1e5;
  const free=Math.max(0,3-this.hints);$('gHintL').textContent=this.local||free>0?(this.local?t('hint'):t('hintN',free)):t('hint')+(AdMob?' 📺':'');$('gUndo').disabled=h.length<(this.local?1:2)||this.over||!!this.tc;$('gResign').disabled=this.over},
 end(resigned,flag){const ch=this.ch;let res=null;
  const onlyK=c=>ch.board().every(r=>r.every(p=>!p||p.color!=c||p.type=='k'));
  const mc=this.local?(resigned?ch.turn():'w'):this.color;
  if(resigned)res='loss';else if(flag)res=onlyK(flag=='w'?'b':'w')?'draw':flag==mc?'loss':'win';else if(ch.isCheckmate())res=ch.turn()==mc?'loss':'win';else if(ch.isDraw()||ch.isStalemate()||ch.isThreefoldRepetition()||ch.isInsufficientMaterial())res='draw';
  if(!res)return false;this.over=true;this.busy=false;$('oppThink').hidden=true;clearInterval(this.civ);this.drawClock&&this.drawClock();this.sync();this.refresh();store.set('cx_cur',null);
  const why=resigned?t('byResign'):flag?t('byTime'):ch.isCheckmate()?t('byMate'):ch.isStalemate()?t('byStalemate'):ch.isThreefoldRepetition()?t('byRepetition'):ch.isInsufficientMaterial()?t('byMaterial'):t('by50');
  const v=ch.history({verbose:true});endMode='bot';
  if(this.local){const wc=res=='draw'?null:(res=='win')==(mc=='w')?'w':'b';lastGame={v,c:'w',title:t('pp')};Hist.add({k:'local',r:wc?(wc=='w'?'w':'l'):'d',c:'w',v});setTimeout(()=>SFX[res=='draw'?'draw':'win'](),450);
   setTimeout(()=>{$('eSuper').hidden=true;$('eReview').hidden=v.length<2;$('eRematch').disabled=false;$('eRematch').classList.add('pri');$('eRematch').textContent=t('again');$('eNew').textContent=t('home');
    $('eIcon').innerHTML=IMG(wc?'p_'+wc+'K':'m_draw','stk');$('eTitle').textContent=wc?t(wc=='w'?'ppWhite':'ppBlack'):t('draw');$('eSub').textContent=resigned?t('ppResign',t(mc=='w'?'white':'black')):why;$('mEnd').hidden=false},700);return true}
  S.games++;
  if(res=='win'){S.wins++;if(!this.fen0&&!S.beaten.includes(this.bot.id))S.beaten.push(this.bot.id);S.ws=(S.ws||0)+1;S.wsMax=Math.max(S.wsMax||0,S.ws);if(Math.ceil(ch.history().length/2)<=25)S.fast=1}else S.ws=0;if(res=='draw')S.draws=(S.draws||0)+1;saveS();
  let advMsg='';const s=this.adv&&ADV.find(x=>x.id==this.adv);
  if(s&&res=='win'){if(s.prac){const n=Math.ceil(v.filter(x=>x.color==this.color).length);const st=n<=s.st[0]?3:n<=s.st[1]?2:1;Adv.done(s,st,true);advMsg=t('advPracWin',n,'★'.repeat(st)+'☆'.repeat(3-st))}else{Adv.done(s,3,true);advMsg=t(s.ch==2?'advBossWin2':'advBossWin')}}
  else if(s&&s.prac)advMsg=t('advPracFail');
  if(!this.fen0){Gym.push(v,this.color);Hist.add({k:'bot',b:this.bot.id,r:res=='win'?'w':res=='loss'?'l':'d',c:this.color,v})}
  Tasks.bump('game1');if(res=='win')Tasks.bump('win1');setTimeout(()=>(SFX[res=='loss'?'lose':res]||SFX.end)(),450);
  this.say(t(res=='win'?'sayLose':res=='loss'?'sayWin':'sayDraw'));
  lastGame={v,c:this.color,title:t('vsBot',botName(this.bot))};
  setTimeout(()=>{$('eSuper').hidden=$('eReview').hidden=!!this.fen0;$('eRematch').disabled=false;$('eRematch').classList.toggle('pri',!!(s&&s.prac&&res!='win'));$('eRematch').textContent=t(this.fen0?'again':'rematch');$('eNew').textContent=t(this.adv?'advMap':'newBot');
   $('eIcon').innerHTML=IMG(res=='win'?'lose_'+this.bot.id:res=='loss'?'win_'+this.bot.id:'m_draw','stk');Ach.check();$('eTitle').textContent=t(res=='win'?'youWon':res=='loss'?'youLost':'draw');$('eSub').textContent=why+(advMsg?'\n'+advMsg:'');$('mEnd').hidden=false},700);
  if(S.games%2==0)setTimeout(()=>Ads.inter(),600);return true},
 rematch(){if(this.local){this.start(null,'w',{local:1});return}if(this.fen0){this.start(this.bot,this.color,{adv:this.adv,fen:this.fen0});return}this.start(this.bot,this.color=='w'?'b':'w',{tc:this.tc,adv:this.adv})},
 leave(){this.busy=false;$('oppThink').hidden=true;this.gid++;this.pause(true);this.save();this.pause(false);clearInterval(this.civ)},
 async hint(){if(this.over||this.busy||!this.local&&this.ch.turn()!=this.color)return;if(!this.local&&this.hints>=3&&AdMob){if(!await Ads.reward()){toast(t('adFail'));return}}
  this.hints++;this.refresh();$('gHint').disabled=true;const fen=this.ch.fen();let r={};try{r=await eng.analyse(fen,{depth:14})}catch(e){r={best:fallbackMove(fen)}}$('gHint').disabled=false;if(this.over||this.ch.fen()!=fen)return;
  if(r.best)this.cg.setAutoShapes([{orig:r.best.slice(0,2),dest:r.best.slice(2,4),brush:'green'}])},
 undo(){if(this.busy||this.over||this.tc)return;const h=this.ch.history();if(h.length<(this.local?1:2))return;this.ch.undo();if(!this.local&&this.ch.turn()!=this.color)this.ch.undo();
  if(this.local&&store.get('cx_ppflip',true)){this.cg.set({orientation:turnColor(this.ch)});this.bars()}this.cg.setAutoShapes([]);this.sync();this.refresh();this.save();this.coachPre()},
 resign(){if(this.over)return;info('🏳️',t('resignQ'),'',[{l:t('cancel')},{l:t('resign'),pri:1,f:()=>this.end(true)}])}};
$('gHint').onclick=()=>Game.hint();$('gUndo').onclick=()=>Game.undo();$('gResign').onclick=()=>Game.resign();
$('gFlip').onclick=()=>Game.cg&&Game.cg.toggleOrientation();
$('eReview').onclick=()=>{$('mEnd').hidden=true;Rev.review(lastGame.v,lastGame.c,lastGame.title);go('rev')};
$('eRematch').onclick=()=>{$('mEnd').hidden=true;if(endMode=='online'){$('mEnd').hidden=false;Online.rematch();return}Game.rematch()};
$('eNew').onclick=()=>{$('mEnd').hidden=true;if(endMode=='online'){const fr=Online.g&&Online.g.fr;Online.leave();history.back();if(!fr)setTimeout(()=>Online.seek(),300);return}history.back()};

/* ---------- puzzles ---------- */
let PZ=null,PZload=null;
function loadPuzzles(){if(PZ)return Promise.resolve(PZ);if(PZload)return PZload;
  PZload=fetch('chess/puzzles.json').then(r=>r.json()).then(d=>{PZ={themes:d.themes,list:d.p.map(s=>{const a=s.split('|');return{id:a[0],fen:a[1],moves:a[2].split(' '),rating:+a[3],th:a[4]?a[4].split('.').map(i=>d.themes[+i]):[]}})};return PZ});return PZload}
let seen=new Set(store.get('cx_seen',[]));
/* rating packs: chess/pz/{4..29}.txt = puzzles rated b*100..b*100+99, sorted by rating, loaded on demand (6 kept in memory) */
const Packs={ix:null,L:new Map(),pr:{},
 index(){return this.ip||(this.ip=fetch('chess/pz/index.json').then(r=>r.json()).then(d=>this.ix=d).catch(()=>{this.ip=null;return null}))},
 b(r){return Math.max(4,Math.min(29,Math.floor(r/100)))},
 async load(b){if(b<4||b>29)return;if(this.L.has(b)){const v=this.L.get(b);this.L.delete(b);this.L.set(b,v);return}if(this.pr[b])return this.pr[b];
  return this.pr[b]=(async()=>{try{const d=await this.index();if(!d)return;const x=await(await fetch('chess/pz/'+b+'.txt')).text();
   this.L.set(b,x.split('\n').filter(Boolean).map(s=>{const a=s.split('|');return{id:a[0],fen:a[1]+' 0 1',moves:a[2].split(' '),rating:+a[3],th:a[4]?a[4].split('.').map(i=>d.themes[+i]):[]}}));
   while(this.L.size>6)this.L.delete(this.L.keys().next().value)}catch(e){}finally{delete this.pr[b]}})()},
 near(r){const b=this.b(r);return Promise.all([this.load(b),this.load(Math.max(4,this.b(r-60))),this.load(this.b(r+60))])}};
function pickFrom(r,w,f){const c=[];for(const L of [PZ.list,...Packs.L.values()]){let lo=0,hi=L.length;while(lo<hi){const m=(lo+hi)>>1;L[m].rating<r-w?lo=m+1:hi=m}
  for(let i=lo;i<L.length&&L[i].rating<=r+w;i++)if(f(L[i]))c.push(L[i])}return c.length?c[Math.floor(Math.random()*c.length)]:null}
function pickPuzzle(r,exclude){for(let w=60;w<4000;w*=2){const p=pickFrom(r,w,p=>!seen.has(p.id)&&p!==exclude);if(p)return p}
  return pickFrom(r,4000,p=>p!==exclude)}
async function pickTheme(r,th,exclude){const b=Packs.b(r);await loadPuzzles();const f=p=>p!==exclude&&p.th.includes(th);
  for(let d=0;d<26;d++){await Promise.all([Packs.load(b-d),Packs.load(b+d)]);const p=pickFrom(r,60+d*100,p=>f(p)&&!seen.has(p.id));if(p)return p}
  await Packs.near(r);return pickFrom(r,4000,f)}
function markSeen(id){seen.add(id);const a=[...seen];if(a.length>15000)seen=new Set(a.slice(-13000));store.set('cx_seen',[...seen])}
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function dailyPuzzle(){const k=dayKey();let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;const pool=PZ.list.filter(p=>p.rating>=1300&&p.rating<=2000);return pool[h%pool.length]}
const TH_SHOW=['mateIn1','mateIn2','mateIn3','fork','pin','skewer','sacrifice','discoveredAttack','deflection','attraction','hangingPiece','backRankMate','promotion','zugzwang','trappedPiece','intermezzo','quietMove','defensiveMove','clearance','mateIn4','smotheredMate','doubleCheck','kingsideAttack','queensideAttack','exposedKing','advancedPawn','pawnEndgame','rookEndgame','bishopEndgame','knightEndgame','queenEndgame','xRayAttack','interference','attackingF2F7','endgame','opening'];
const PDIFF=[-300,0,300,600];let pdiff=store.get('cx_pdiff',1);const pTarget=()=>Math.max(400,Math.min(3000,S.pr+(PDIFF[pdiff]||0)));

const TM_IMG={fork:'fork',pin:'pin',skewer:'skewer',sacrifice:'sacrifice',discoveredAttack:'discovered',mateIn1:'mate',mateIn2:'mate',mateIn3:'mate',backRankMate:'mate',promotion:'promotion',defensiveMove:'defense',endgame:'endgame',opening:'opening'};
const Puz={cg:null,p:null,ch:null,step:0,mode:'rated',failed:false,done:false,hinted:false,
 init(){if(!this.cg)this.cg=Chessground($('pBoard'),{animation:{duration:250},highlight:{lastMove:true,check:true},movable:{free:false,showDests:true},premovable:{enabled:false},drawable:{enabled:false}})},
 async open(mode,first,theme){const tk=this.tk=(this.tk||0)+1;this.theme=theme||null;if(mode!='rush'){Rush.on=false;Rush.pause()}this.mode=mode;$('pTitle').textContent=t(mode=='daily'?'daily':mode=='rush'?'rush':mode=='gym'?'gym':mode=='adv'?'adv':mode=='theme'?'tm_'+theme:'puzzles');$('rushBar').hidden=mode!='rush';$('pRateBox').hidden=mode!='rated';
  $('pActs').hidden=false;this.fb('info',t('loading'));go('puz');this.init();if(mode!='rush')this.idle();await loadPuzzles();
  if(mode=='rated')await Packs.near(pTarget());if(mode=='rush')await Packs.near(600);if(mode=='theme')first=await pickTheme(pTarget(),theme,null);
  if(tk!=this.tk||cur!='puz')return;if(mode=='rush')Rush.start();else this.load(first||(mode=='daily'?dailyPuzzle():pickPuzzle(pTarget())))},
 idle(){this.p=null;this.done=true;this.cg.set({movable:{color:undefined,dests:new Map()}});$('pNext').hidden=true;$('pSol').disabled=$('pHint').disabled=true;$('pTurn').textContent='';$('pThemes').textContent=''},
 fb(c,txt){const e=$('pFb');e.className='fb '+c;e.textContent=txt},
 load(p){this.p=p;this.ch=new Chess(p.fen);this.step=0;this.failed=false;this.done=false;this.hinted=false;this.checking=0;if(this.mode=='adv')Adv.title();
  const me=this.ch.turn()=='w'?'black':'white';this.myc=me[0];
  this.cg.set({orientation:me,fen:p.fen,turnColor:turnColor(this.ch),lastMove:undefined,check:false,movable:{color:undefined,dests:new Map()}});this.cg.setAutoShapes([]);
  $('pTurnDot').style.background=me=='white'?'#fff':'#111';$('pTurn').textContent=t(me=='white'?'findWhite':'findBlack');$('pRate').textContent=S.pr;$('pThemes').textContent='';
  $('pNext').hidden=this.mode=='rush'||this.mode=='adv';$('pSol').disabled=false;$('pHint').disabled=false;this.fb('info',this.mode=='gym'?t('gymFind',p.gym.pl):t('yourTurn'));
  setTimeout(()=>{if(this.p!==p)return;this.opp()},650)},
 opp(){const m=uciMove(this.ch,this.p.moves[this.step]);this.step++;moveSound(m);this.sync([m.from,m.to])},
 sync(last){const c=turnColor(this.ch);const my=!this.done&&this.ch.turn()==this.myc;this.cg.set({fen:this.ch.fen(),turnColor:c,lastMove:last,check:this.ch.inCheck()?c:false,movable:{color:my?c:undefined,dests:my?dests(this.ch):new Map(),events:{after:(a,b)=>this.user(a,b)}}})},
 user(from,to){if(this.done||this.checking)return;const exp=this.p.moves[this.step];const pc=this.ch.get(from);let promo;if(pc&&pc.type=='p'&&(to[1]=='8'||to[1]=='1'))promo=exp&&exp.slice(0,4)==from+to&&exp[4]?exp[4]:'q';
  const test=new Chess(this.ch.fen());let m;try{m=test.move({from,to,promotion:promo})}catch(e){this.sync();return}
  const ok=(from+to+(promo||''))==exp||test.isCheckmate();
  this.cg.setAutoShapes([]);
  if(!ok&&this.mode=='gym'&&this.step==this.p.moves.length-1){this.checking=1;this.cg.set({movable:{color:undefined,dests:new Map()}});this.fb('info',t('checking'));const p=this.p;
   Gym.alt(test.fen(),p,this.myc,from+to+(promo||'')).then(good=>{if(this.p!==p||this.done)return;this.checking=0;
    if(good){p.alt=1;const mm=this.ch.move({from,to,promotion:promo});moveSound(mm);this.step++;this.sync([from,to]);this.win()}else{SFX.bad();this.fail();this.sync()}});return}
  if(!ok){SFX.bad();this.fail();setTimeout(()=>this.sync(),350);return}
  this.ch.move({from,to,promotion:promo});moveSound(m);this.step++;this.sync([from,to]);
  if(this.step>=this.p.moves.length||this.ch.isCheckmate()){this.win();return}
  this.fb('ok',t('goodKeep'));setTimeout(()=>{if(!this.done)this.opp()},420)},
 fail(){if(this.mode=='rush'){Rush.miss();return}
  if(!this.failed){this.failed=true;if(this.mode=='rated'&&!this.hinted)this.rate(0)}this.fb('bad',t('wrong'))},
 win(){this.done=true;this.sync();SFX.ok();if(this.mode!='gym')markSeen(this.p.id);S.ps=(S.ps||0)+1;saveS();setTimeout(()=>Ach.check(),900);Tasks.bump('puz3');if(this.mode=='daily')Tasks.bump('daily');
  if(this.mode=='rush'){Rush.hit();return}
  const clean=!this.failed&&!this.hinted;
  if(this.mode=='gym'){Gym.solved(this.p,clean,true);this.fb('ok',clean?t(this.p.alt?'gymAlt':'gymOk'):t('gymStay'));this.showThemes();return}
  if(this.mode=='adv'){this.fb('ok',t(this.failed?'solvedRetry':'solved'));this.showThemes();Adv.solved(clean);return}
  if(this.mode=='theme'&&clean){const q=store.get('cx_thp',{});q[this.theme]=(q[this.theme]||0)+1;store.set('cx_thp',q)}
  let d=0;if(this.mode=='rated'&&!this.failed)d=this.hinted?0:this.rate(1);
  this.fb('ok',this.failed?t('solvedRetry'):t('solved')+(d?' '+(d>0?'+':'')+d:''));this.showThemes();
  if(this.mode=='daily'){const D=store.get('cx_daily',{});if(D.last!=dayKey()){const y=dayKey(new Date(Date.now()-864e5));D.streak=D.last==y?(D.streak||0)+1:1;D.last=dayKey();store.set('cx_daily',D);S.dmax=Math.max(S.dmax||0,D.streak);saveS()}}},
 rate(score){const K=S.pn<30?40:20;const E=1/(1+Math.pow(10,(this.p.rating-S.pr)/400));const d=Math.round(K*(score-E));S.pr=Math.max(100,S.pr+d);S.pn++;saveS();prhPush();$('pRate').textContent=S.pr;markSeen(this.p.id);return d},
 showThemes(){const E=$('pThemes');E.innerHTML='';if(this.mode=='gym'){const s=document.createElement('span');s.className='tmid';s.textContent=Gym.info(this.p);E.appendChild(s);return}this.p.th.filter(x=>TH_SHOW.includes(x)).forEach(x=>{const s=document.createElement('span');s.className='tmc';s.innerHTML=TM_IMG[x]?IMG('tm_'+TM_IMG[x]):'';s.append(t('tm_'+x));E.appendChild(s)});
  const r=document.createElement('span');r.className='tmid';r.textContent='#'+this.p.id+' · '+this.p.rating;E.appendChild(r)},
 hint(){if(this.done)return;const exp=this.p.moves[this.step];if(!exp)return;this.hinted=true;this.cg.setAutoShapes([{orig:exp.slice(0,2),brush:'green'}])},
 async solution(){if(this.done)return;if(!this.failed&&this.mode=='rated'){this.failed=true;this.rate(0)}this.done=true;this.sync();$('pSol').disabled=true;
  while(this.step<this.p.moves.length){await new Promise(r=>setTimeout(r,600));const m=uciMove(this.ch,this.p.moves[this.step]);if(!m)break;this.step++;moveSound(m);this.sync([m.from,m.to])}
  this.fb('info',t('solShown'));this.showThemes();if(this.mode=='gym')Gym.solved(this.p,false);else markSeen(this.p.id);if(this.mode=='adv')Adv.solved(false)},
 next(){if(this.mode=='gym'){Gym.next();return}if(this.mode=='adv'){Adv.next();return}
  if(this.mode=='theme'){const tk=this.tk,th=this.theme;this.tn=(this.tn||0)+1;this.tn%6==5&&Ads.inter();$('pNext').disabled=true;pickTheme(pTarget(),th,this.p).then(p=>{$('pNext').disabled=false;if(p&&tk==this.tk&&cur=='puz')this.load(p)});return}if(this.mode=='daily'){this.mode='rated';$('pTitle').textContent=t('puzzles');$('pRateBox').hidden=false}
  S.pn%6==5&&Ads.inter();this.load(pickPuzzle(pTarget(),this.p));Packs.near(pTarget())}};
$('pHint').onclick=()=>Puz.hint();$('pSol').onclick=()=>Puz.solution();$('pNext').onclick=()=>Puz.next();

/* puzzle hub: rated training with a difficulty offset + theme training (unrated, cx_thp theme→solved cleanly) */
const HUB=[['phMate',['mateIn1','mateIn2','mateIn3','mateIn4','backRankMate','smotheredMate']],
 ['phTac',['fork','pin','skewer','discoveredAttack','doubleCheck','hangingPiece','trappedPiece','sacrifice','deflection','attraction','clearance','interference','xRayAttack','intermezzo','quietMove','zugzwang']],
 ['phAtt',['kingsideAttack','queensideAttack','exposedKing','attackingF2F7','defensiveMove']],
 ['phEnd',['pawnEndgame','rookEndgame','bishopEndgame','knightEndgame','queenEndgame','promotion','advancedPawn','opening']]];
const HUB_IC={mateIn4:'mate',smotheredMate:'mate',kingsideAttack:'sacrifice',queensideAttack:'sacrifice',exposedKing:'mate',attackingF2F7:'fork',doubleCheck:'discovered',pawnEndgame:'endgame',rookEndgame:'endgame',bishopEndgame:'endgame',knightEndgame:'endgame',queenEndgame:'endgame',advancedPawn:'promotion',hangingPiece:'fork',trappedPiece:'pin',deflection:'skewer',attraction:'sacrifice',clearance:'discovered',interference:'pin',xRayAttack:'skewer',intermezzo:'fork',quietMove:'defense',zugzwang:'defense'};
const Hub={async render(){const N=n=>n.toLocaleString(lang);$('phRate').textContent=S.pr;$('phSolved').textContent=t('phSolved',N(S.ps||0));
  const D=$('phDiff');D.innerHTML='';PDIFF.forEach((_,i)=>{const b=document.createElement('button');b.className=i==pdiff?'sel':'';b.textContent=t('df'+i);b.onclick=()=>{pdiff=i;store.set('cx_pdiff',i);[...D.children].forEach((x,j)=>x.className=j==i?'sel':'')};D.appendChild(b)});
  const ix=await Packs.index();$('phCount').textContent=ix?t('phCount',N(ix.n)):'';const q=store.get('cx_thp',{});const G=$('phList');G.innerHTML='';
  HUB.forEach(([g,l])=>{const h=document.createElement('div');h.className='sect';h.textContent=t(g);G.appendChild(h);const W=document.createElement('div');W.className='phg';G.appendChild(W);
   l.forEach(x=>{const n=ix&&ix.th[x]||0;const b=document.createElement('button');b.className='pht';b.innerHTML=IMG('tm_'+(TM_IMG[x]||HUB_IC[x]))+'<span><b></b><small></small></span>';b.querySelector('b').textContent=t('tm_'+x);b.querySelector('small').textContent=n?t('phOf',N(q[x]||0),N(n)):'';b.onclick=()=>Puz.open('theme',null,x);W.appendChild(b)})})}};
$('phGo').onclick=()=>Puz.open('rated');

const Rush={on:false,left:180,score:0,miss_:0,iv:null,
 start(){this.on=true;this.left=180;this.score=0;this.miss_=0;this.ui();$('pHint').disabled=true;$('pSol').disabled=true;this.nextP();this.resume()},
 resume(){clearInterval(this.iv);if(!this.on)return;this.iv=setInterval(()=>{this.left--;this.ui();if(this.left<=10&&this.left>0)SFX.tick();if(this.left<=0)this.finish()},1000)},
 pause(){clearInterval(this.iv)},
 ui(){const m=Math.floor(Math.max(0,this.left)/60),s=Math.max(0,this.left)%60;$('rTimer').textContent=m+':'+String(s).padStart(2,'0');$('rTimer').classList.toggle('low',this.left<=20);$('rScore').textContent=this.score;
  [...$('rStrikes').children].forEach((e,i)=>{e.className=i<this.miss_?'x':'';e.textContent=i<this.miss_?'✕':''})},
 nextP(){const r=Math.min(2600,600+this.score*60);Puz.load(pickPuzzle(r));Packs.near(r+120);$('pHint').disabled=true;$('pSol').disabled=true;$('pNext').hidden=true},
 hit(){this.score++;this.ui();Puz.fb('ok','+1');setTimeout(()=>this.on&&this.nextP(),500)},
 miss(){this.miss_++;this.ui();Puz.done=true;Puz.fb('bad',t('wrong'));if(this.miss_>=3){setTimeout(()=>this.finish(),500);return}setTimeout(()=>this.on&&this.nextP(),700)},
 finish(){if(!this.on)return;this.on=false;clearInterval(this.iv);Puz.done=true;Puz.sync();const best=this.score>S.rush;if(best){S.rush=this.score;saveS()}SFX.end();Ach.check();Tasks.bump('rush5',this.score,true);
  info(best&&this.score?'@m_record':'@m_time',t('rushOver'),t('rushScore',this.score)+(best?'\n'+t('newBest'):'\n'+t('best',S.rush)),[{l:t('home'),f:()=>history.back()},{l:t('again'),pri:1,f:()=>Rush.start()}]);setTimeout(()=>Ads.inter(),400)}};
document.addEventListener('visibilitychange',()=>{if(cur=='game')Game.pause(document.hidden);if(document.hidden)Rush.pause();else if(cur=='puz'&&Rush.on)Rush.resume()});

/* ---------- review & analysis ---------- */
const CLS={bril:['!!','c-bril'],great:['!','c-great'],best:['★','c-best'],exc:['👍','c-exc'],good:['✓','c-good'],inac:['?!','c-inac'],mist:['?','c-mist'],miss:['✕','c-miss'],blun:['??','c-blun']};
const CM={bril:'m_wow',great:'c_great',best:'c_best',exc:'c_good',good:'c_good',inac:'c_inac',mist:'c_mist',miss:'c_miss',blun:'c_blun'};
const CLS_ORDER=['bril','great','best','exc','good','inac','mist','miss','blun'];
const winOf=(v,s)=>Engine.winPct(v*s);
function matBal(fen,col){let s=0;for(const row of new Chess(fen).board())for(const p of row)if(p)s+=(p.color==col?1:-1)*VAL[p.type];return s}
function followPv(fen,pv,n){const c=new Chess(fen);for(const u of (pv||[]).slice(0,n))if(!uciMove(c,u))break;return c.fen()}
function sanOf(fen,uci){if(!uci)return'';const m=uciMove(new Chess(fen),uci);return m?m.san:uci}
function pvSan(fen,pv,n){const c=new Chess(fen);const out=[];for(const u of (pv||[]).slice(0,n)){const m=uciMove(c,u);if(!m)break;out.push(m.san)}return out.join(' ')}
function mateN(v){return Math.max(1,Math.ceil((10000-Math.abs(v))/10))}
function phaseOf(fen,j){let np=0;for(const row of new Chess(fen).board())for(const p of row)if(p&&p.type!='p'&&p.type!='k')np+=VAL[p.type];return np<=26?'end':j<20?'open':'mid'}
const RATE_PTS=[[0,200],[40,400],[50,600],[60,900],[70,1200],[80,1600],[88,2000],[93,2400],[97,2800],[100,3100]];
function accRating(a){for(let i=1;i<RATE_PTS.length;i++){const [x1,y1]=RATE_PTS[i-1],[x2,y2]=RATE_PTS[i];if(a<=x2)return Math.round((y1+(a-x1)/(x2-x1)*(y2-y1))/50)*50}return 3100}
const moveAcc=loss=>Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*loss)-3.1669));

const Rev={cg:null,fens:[],moves:[],evals:[],best:[],pvs:[],v2:[],cls:[],idx:0,mode:'review',me:'w',token:0,sup:false,done:false,gid:0,
 init(){if(!this.cg)this.cg=Chessground($('rBoard'),{animation:{duration:200},highlight:{lastMove:true,check:true},movable:{free:false,showDests:true},premovable:{enabled:false},drawable:{enabled:true}})},
 review(verbose,me,title,sup){this.init();S.revs=(S.revs||0)+1;saveS();Tasks.bump('review1');setTimeout(()=>Ach.check(),1200);this.mode='review';this.me=me;this.sup=!!sup;this.done=false;this.gid++;$('rTitle').textContent=t(this.sup?'superTitle':'review');const ch=new Chess();this.fens=[ch.fen()];this.moves=[];
  for(const m of verbose){ch.move(m.san);this.fens.push(ch.fen());this.moves.push({san:m.san,uci:m.from+m.to+(m.promotion||''),from:m.from,to:m.to})}
  this.evals=[];this.best=[];this.pvs=[];this.v2=[];this.cls=[];this.idx=this.sup?0:this.moves.length;this.cg.set({orientation:me=='w'?'white':'black'});$('rSum').hidden=true;this.ui();this.render();this.analyseAll()},
 free(fen){this.init();this.mode='free';this.sup=false;$('rTitle').textContent=t('analysis');const ch=new Chess(fen||undefined);this.fens=[ch.fen()];this.moves=[];this.evals=[];this.best=[];this.pvs=[];this.v2=[];this.cls=[];this.idx=0;$('rSum').hidden=true;$('rProg').hidden=true;this.ui();this.render();this.live()},
 leave(){this.token++},
 ui(){const rv=this.mode=='review';$('rSuper').hidden=!rv||this.sup||!this.moves.length;$('rCoach').hidden=!(rv&&this.sup);$('rLine').hidden=rv&&this.sup;$('rTitle').textContent=rv?t(this.sup?'superTitle':'review'):t('analysis')},
 async analyseAll(){const tok=++this.token;$('rProg').hidden=false;const n=this.fens.length;
  for(let i=0;i<n;i++){if(tok!=this.token)return;if(this.evals[i]!=null)continue;let e;try{e=await this.evalFen(this.fens[i],11,2)}catch(er){e={v:i?this.evals[i-1]||0:20,best:null}}if(tok!=this.token)return;
   this.evals[i]=e.v;this.best[i]=e.best;this.pvs[i]=e.pv;this.v2[i]=e.v2;
   $('rProg').firstElementChild.style.width=Math.round((i+1)/n*100)+'%';if(i==this.idx||i==this.idx-1)this.render()}
  $('rProg').hidden=true;this.done=true;this.classify();this.render();this.summary();if(this.mode=='review')try{Gym.harvest(this.fens,this.moves.map(m=>m.uci),this.moves.map(m=>m.san),this.evals,this.best,this.me)}catch(e){}},
 async evalFen(fen,depth,mp){const ch=new Chess(fen);const sgn=ch.turn()=='w'?1:-1;
  if(ch.isCheckmate())return{v:-10000*sgn,best:null};if(ch.isDraw()||ch.isStalemate())return{v:0,best:null};
  const r=await eng.analyse(fen,{depth,multipv:mp||1});return{v:Engine.val(r.lines[0])*sgn,best:r.best,pv:r.lines[0]&&r.lines[0].pv,v2:r.lines[1]?Engine.val(r.lines[1])*sgn:null}},
 classify(){this.cls=this.moves.map((m,j)=>{const col=new Chess(this.fens[j]).turn();const s=col=='w'?1:-1;
  const a=winOf(this.evals[j],s),b=winOf(this.evals[j+1],s);const loss=Math.max(0,a-b);
  const isBest=m.uci==this.best[j];let c=isBest?'best':loss<2?'exc':loss<5?'good':loss<10?'inac':loss<20?'mist':'blun';
  let sc=c,sac=0;
  if(c=='best'||c=='exc'){const pt=new Chess(this.fens[j]).get(m.from);
   if(pt&&pt.type!='p'&&pt.type!='k'&&this.pvs[j+1]){sac=matBal(this.fens[j],col)-matBal(followPv(this.fens[j+1],this.pvs[j+1],4),col);if(sac>=2&&b>=50&&a<92)sc='bril'}
   if(sc!='bril'&&isBest&&!uciMove(new Chess(this.fens[j]),m.uci).captured&&this.v2[j]!=null&&a-winOf(this.v2[j],s)>=18&&a<97&&b>=35)sc='great'}
  const vA=this.evals[j+1]*s,vB=this.evals[j]*s;
  if(vA<=-9000&&vB>-9000&&a>=10){c='blun'}else if(vB>=9000&&vA<9000&&!new Chess(this.fens[j+1]).isCheckmate()){if(c!='blun')c='mist'}
  sc=c=='best'||c=='exc'?sc:c;
  if((c=='mist'||c=='blun')&&a>=75&&b>=35)sc='miss';
  return{c,sc,loss,white:col=='w',col,a,b,sac,ph:phaseOf(this.fens[j],j)}})},
 shown(j){const x=this.cls[j];return x?(this.sup?x.sc:x.c):null},
 explain(j){const x=this.cls[j];if(!x)return null;const m=this.moves[j],k=x.sc,f0=this.fens[j],f1=this.fens[j+1],col=x.col,s=x.white?1:-1;
  const vA=this.evals[j+1]*s,vB=this.evals[j]*s,bestSan=sanOf(f0,this.best[j]);const out=[];let line='';
  const pcName=p=>t('pc_'+p);
  if(new Chess(f1).isCheckmate())return{k,text:t('x_mate'),line:''};
  if(k=='bril'){const pt=new Chess(f0).get(m.from);out.push(t('x_bril',pcName(pt.type)))}
  else if(k=='great')out.push(t('x_great'));
  else if(k=='best'||k=='exc'||k=='good'){const mv=uciMove(new Chess(f0),m.uci);
   if(mv&&mv.captured)out.push(t('x_cap',pcName(mv.captured)));
   out.push(k=='best'?t('x_best'):k=='exc'?t('x_exc'):t('x_good',bestSan))}
  else{ // inaccuracy, mistake, miss, blunder
   if(vA<=-9000)out.push(t('x_mateAllowed',mateN(vA)));
   else if(vB>=9000)out.push(t('x_mateMissed',mateN(vB),bestSan));
   else{const r=this.best[j+1];const rm=r&&uciMove(new Chess(f1),r);
    const drop=matBal(f0,col)-matBal(followPv(f1,this.pvs[j+1],4),col);
    if(rm&&rm.captured&&drop>=2)out.push(t('x_hangs',pcName(rm.captured),rm.to,rm.san));
    else{const bm=this.best[j]&&uciMove(new Chess(f0),this.best[j]);const gain=matBal(followPv(f0,this.pvs[j],3),col)-matBal(f0,col);
     if(bm&&bm.captured&&gain>=2)out.push(t('x_missCap',bm.san,pcName(bm.captured),bm.to));
     else if(k=='miss')out.push(t('x_lostWin'));
     else out.push(t(k=='inac'?'x_inac':'x_bad'))}}
   if(bestSan)out.push(t('x_better',bestSan));
   line=pvSan(f0,this.pvs[j],6)}
  out.push(t('x_chances',Math.round(x.a),Math.round(x.b)));
  return{k,text:out.map(x=>['p','n','b','r','q','k'].some(q=>x.startsWith(pcName(q)))?x.charAt(0).toLocaleUpperCase(lang)+x.slice(1):x).join(' '),line}},
 summary(){const acc={w:[],b:[]},cnt={w:{},b:{}},ph={w:{open:[],mid:[],end:[]},b:{open:[],mid:[],end:[]}};
  this.cls.forEach(x=>{const k=x.white?'w':'b';const a=moveAcc(x.loss);acc[k].push(a);ph[k][x.ph].push(a);const c=this.sup?x.sc:x.c;cnt[k][c]=(cnt[k][c]||0)+1});
  const avgN=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;const avg=a=>{const v=avgN(a);return v==null?'—':Math.round(v)};
  let h='<span></span><span class="h">'+t('white')+'</span><span class="h">'+t('black')+'</span><b class="l">'+t('accuracy')+'</b><b>'+avg(acc.w)+'</b><b>'+avg(acc.b)+'</b>';
  if(this.sup){const r=a=>{const v=avgN(a);return v==null?'—':'≈'+accRating(v)};h+='<span class="l">'+t('gameRating')+'</span><span>'+r(acc.w)+'</span><span>'+r(acc.b)+'</span>';
   const em=a=>{const v=avgN(a);return v==null?'—':(v>=85?'👍 ':v>=65?'👌 ':'👎 ')+Math.round(v)};
   for(const p of ['open','mid','end'])h+='<span class="l">'+t('ph_'+p)+'</span><span>'+em(ph.w[p])+'</span><span>'+em(ph.b[p])+'</span>'}
  for(const k of (this.sup?CLS_ORDER:['best','exc','good','inac','mist','blun']))h+='<span class="l"><i class="cls '+CLS[k][1]+'">'+CLS[k][0]+'</i> '+t('cl_'+k)+'</span><span>'+(cnt.w[k]||0)+'</span><span>'+(cnt.b[k]||0)+'</span>';
  $('rSum').innerHTML=h;
  if(this.sup){const key=this.cls.map((x,j)=>({x,j})).filter(o=>o.x.loss>=10||o.x.sc=='bril'||o.x.sc=='great').sort((p,q)=>q.x.loss-p.x.loss).slice(0,5).sort((p,q)=>p.j-q.j);
   const d=document.createElement('div');d.className='keys';const ttl=document.createElement('b');ttl.textContent=t('keyMoments');d.appendChild(ttl);
   if(!key.length){const e=document.createElement('small');e.textContent=t('noKey');d.appendChild(e)}
   key.forEach(o=>{const b=document.createElement('button');const c=o.x.sc;b.innerHTML='<i class="cls '+CLS[c][1]+'">'+CLS[c][0]+'</i> <span></span>';
    b.lastChild.textContent=(Math.floor(o.j/2)+1)+(o.j%2?'... ':'. ')+this.moves[o.j].san+' — '+t('cl_'+c);b.onclick=()=>{this.goTo(o.j+1);$('s-rev').scrollTo({top:0,behavior:'smooth'})};d.appendChild(b)});
   $('rSum').appendChild(d)}
  $('rSum').hidden=false},
 coach(){const i=this.idx;const C=$('rCoach');
  if(!this.done){C.innerHTML='<div class="ch"><b></b></div><p></p>';C.querySelector('b').textContent=t('superWait');C.querySelector('p').textContent=t('superWaitD');return}
  if(i==0){const acc=this.cls.filter(x=>x.col==this.me).map(x=>moveAcc(x.loss));const a=acc.length?Math.round(acc.reduce((p,q)=>p+q,0)/acc.length):0;
   let worst=null;this.cls.forEach((x,j)=>{if(x.col==this.me&&(!worst||x.loss>worst.x.loss))worst={x,j}});
   if(a>=95&&acc.length>=10)S.acc95=1;if(this.cls.some(x=>x.col==this.me&&x.sc=='bril'))S.bril=1;saveS();Ach.check();
   C.innerHTML='<div class="ch">'+IMG(a>=85?'m_win':a>=65?'m_teach':'m_think','cm')+'<b></b></div><p></p>';C.querySelector('b').textContent=t(a>=85?'sum_great':a>=65?'sum_ok':'sum_bad',a);
   C.querySelector('p').textContent=(worst&&worst.x.loss>=10?t('sum_turn',Math.floor(worst.j/2)+1,this.moves[worst.j].san)+' ':'')+t('x_start');return}
  const e=this.explain(i-1);if(!e)return;const j=i-1;
  C.innerHTML='<div class="ch">'+IMG(CM[e.k],'cm')+'<b></b>'+IMG('b_'+(e.k=='exc'?'good':e.k),'cb')+'</div><p></p>'+(e.line?'<small></small>':'');
  C.querySelector('b').textContent=(Math.floor(j/2)+1)+(j%2?'... ':'. ')+this.moves[j].san+' — '+t('cl_'+e.k);C.querySelector('p').textContent=e.text;if(e.line)C.querySelector('small').textContent=t('x_line',e.line)},
 async unlock(){
  const ok=await new Promise(r=>info('@m_review',t('superTitle'),t('superText'),[{l:t('cancel'),esc:1,f:()=>r(false)},{l:t('watch2'),pri:1,f:()=>r(true)}]));if(!ok)return;
  const gid=this.gid;
  if(!await Ads.reward()){toast(t('adFail'));return}
  if(AdMob){const go2=await new Promise(r=>info('@m_unlock',t('adOneDone'),t('adOneDoneD'),[{l:t('cancel'),esc:1,f:()=>r(false)},{l:t('watchSecond'),pri:1,f:()=>r(true)}]));if(!go2)return;
   if(!await Ads.reward()){toast(t('adFail'));return}}
  if(gid!=this.gid||this.mode!='review')return;
  this.sup=true;this.idx=0;toast(t('unlocked'));this.ui();if(this.done){this.classify();this.summary()}this.render()},

 async live(){const tok=++this.token;const i=this.idx;const fen=this.fens[i];$('rLine').textContent='…';
  const ch=new Chess(fen);const sgn=ch.turn()=='w'?1:-1;let e;
  if(ch.isCheckmate())e={v:-10000*sgn};else if(ch.isDraw()||ch.isStalemate())e={v:0};else{let r;try{r=await eng.analyse(fen,{movetime:700,multipv:1})}catch(er){r={lines:[]}}if(tok!=this.token)return;const l=r.lines[0];e={v:Engine.val(l)*sgn,best:r.best,pv:l&&l.pv}}
  if(tok!=this.token)return;this.evals[i]=e.v;this.best[i]=e.best;this.render();
  if(e.pv){$('rLine').textContent=this.evalTxt(e.v)+'  '+pvSan(fen,e.pv,8)}},
 evalTxt(v){if(v==null)return'';if(Math.abs(v)>=9000){const n=mateN(v);return(v>0?'+M':'-M')+n}return(v>0?'+':'')+(v/100).toFixed(1)},
 render(){const i=this.idx;const fen=this.fens[i];const ch=new Chess(fen);const c=turnColor(ch);
  const last=i>0?[this.moves[i-1].from,this.moves[i-1].to]:undefined;
  this.cg.set({fen,turnColor:c,lastMove:last,check:ch.inCheck()?c:false,movable:{color:c,dests:dests(ch),events:{after:(a,b)=>this.user(a,b)}}});
  const v=this.evals[i];const h=v==null?50:Engine.winPct(v);$('rEval').style.height=h+'%';$('rEvalBar').classList.toggle('flip',this.cg.state.orientation=='black');
  const sh=[];const showBest=this.mode=='free'||!this.sup||i==0||!this.cls[i-1]||!['best','bril','great'].includes(this.cls[i-1].sc);
  if(this.mode=='review'&&this.sup&&i>0&&this.best[i-1]&&this.cls[i-1]&&['inac','mist','miss','blun'].includes(this.cls[i-1].sc))sh.push({orig:this.best[i-1].slice(0,2),dest:this.best[i-1].slice(2,4),brush:'green'});
  else if(this.best[i]&&showBest)sh.push({orig:this.best[i].slice(0,2),dest:this.best[i].slice(2,4),brush:'blue'});
  this.cg.setAutoShapes(sh);
  if(this.mode=='review'&&this.sup)this.coach();
  else if(this.mode=='review'&&i>0&&this.cls[i-1]){const k=this.cls[i-1].c;const bm=this.best[i-1];let alt='';if(bm&&k!='best'&&k!='exc'){const m=uciMove(new Chess(this.fens[i-1]),bm);if(m)alt=' · '+t('bestWas',m.san)}
   $('rLine').textContent=this.moves[i-1].san+' — '+t('cl_'+k)+alt+'  ('+this.evalTxt(v)+')'}else if(this.mode=='review')$('rLine').textContent=v!=null?this.evalTxt(v):'';
  const M=$('rMoves');M.innerHTML='';this.moves.forEach((m,j)=>{const e=document.createElement('span');e.className='mv'+(j==i-1?' cur':'');const k=this.shown(j);
   e.innerHTML=(j%2==0?'<span class="n">'+(j/2+1)+'.</span>':'')+'<span></span>'+(k?'<i class="cls '+CLS[k][1]+'">'+CLS[k][0]+'</i>':'');e.children[j%2==0?1:0].textContent=m.san;e.onclick=()=>this.goTo(j+1);M.appendChild(e)});
  const ce=M.querySelector('.cur');if(ce)M.scrollLeft=ce.offsetLeft-M.offsetLeft-M.clientWidth/2+ce.offsetWidth/2;
  $('rPrev').disabled=i==0;$('rStart').disabled=i==0;$('rNext').disabled=i>=this.fens.length-1;$('rEnd').disabled=i>=this.fens.length-1},
 goTo(i){this.idx=Math.max(0,Math.min(this.fens.length-1,i));this.render();if(this.mode=='free'&&this.evals[this.idx]==null)this.live()},
 user(from,to){const ch=new Chess(this.fens[this.idx]);if(isPromo(ch,from,to)){const fen=ch.fen();askPromo(ch.turn()).then(pr=>{if(!pr||this.fens[this.idx]!=fen){this.render();return}this.doUser(from,to,pr)});return}this.doUser(from,to)},
 doUser(from,to,promo){const ch=new Chess(this.fens[this.idx]);let m;try{m=ch.move({from,to,promotion:promo})}catch(e){this.render();return}
  moveSound(m);
  if(this.mode=='review'){this.token++;$('rProg').hidden=true;$('rSum').hidden=true;this.mode='free';this.sup=false;this.cls=[];this.ui()}
  this.fens=this.fens.slice(0,this.idx+1);this.moves=this.moves.slice(0,this.idx);this.evals=this.evals.slice(0,this.idx+1);this.best=this.best.slice(0,this.idx+1);this.pvs=this.pvs.slice(0,this.idx+1);this.v2=this.v2.slice(0,this.idx+1);
  this.fens.push(ch.fen());this.moves.push({san:m.san,uci:m.from+m.to+(m.promotion||''),from:m.from,to:m.to});this.idx++;this.render();this.live()},
 more(){info('⋯',t('analysis'),'',[{l:t('copyFen'),f:()=>{const f=this.fens[this.idx];try{navigator.clipboard.writeText(f);toast(t('copied'))}catch(e){prompt('FEN',f)}}},
  {l:t('loadFen'),f:()=>{const f=prompt('FEN','');if(!f)return;try{new Chess(f.trim());this.free(f.trim())}catch(e){toast(t('badFen'))}}},{l:t('reset'),pri:1,f:()=>this.free()}])}};
$('rStart').onclick=()=>Rev.goTo(0);$('rPrev').onclick=()=>Rev.goTo(Rev.idx-1);$('rNext').onclick=()=>Rev.goTo(Rev.idx+1);$('rEnd').onclick=()=>Rev.goTo(Rev.fens.length-1);$('rMore').onclick=()=>Rev.more();
$('rSuper').onclick=()=>Rev.unlock();$('eSuper').onclick=async()=>{$('mEnd').hidden=true;Rev.review(lastGame.v,lastGame.c,'');go('rev');Rev.unlock()};
$('rFlip').onclick=()=>{Rev.cg&&Rev.cg.toggleOrientation();Rev.render()};


/* ---------- live player counter (Firebase RTDB: pres/{uid} while open, seen/{uid}=last visit) ---------- */
const FIREBASE={apiKey:"AIzaSyA4i8ro7RqqGhxxjR5Y0Gx7DZfoNjQdj7U",authDomain:"chess-hop.firebaseapp.com",databaseURL:"https://chess-hop-default-rtdb.europe-west1.firebasedatabase.app",projectId:"chess-hop",appId:"1:25141794934:web:117b341f68a1431e94a757"};
const Live={db:null,uid:null,F:null,iv:null,now:0,day:0,
 load(){return window.FBX?Promise.resolve():new Promise((r,j)=>{const e=document.createElement('script');e.src='fb.js';e.onload=r;e.onerror=j;document.head.appendChild(e)})},
 init(){if(!this.ready)this.ready=this._init().then(ok=>{if(!ok)this.ready=null;return ok});return this.ready},
 async _init(){try{await this.load();const F=this.F=window.FBX;const emu=TESTING&&new URLSearchParams(location.search).get('emu');if(!this.app){this.app=F.initializeApp(FIREBASE,'cx-live');this.auth=F.getAuth(this.app);if(emu)F.connectAuthEmulator(this.auth,'http://'+emu+':9099',{disableWarnings:true})}const app=this.app,auth=this.auth;
   this.uid=await new Promise((res,rej)=>{const off=F.onAuthStateChanged(auth,u=>{if(u){off();res(u.uid)}});F.signInAnonymously(auth).catch(rej)});
   this.db=F.getDatabase(app);if(emu)F.connectDatabaseEmulator(this.db,emu,9000);
   F.onValue(F.ref(this.db,'.info/connected'),s=>{if(s.val()===true)this.here()});
   document.addEventListener('visibilitychange',()=>{if(!this.db)return;if(document.hidden){F.remove(this.pref()).catch(()=>{});clearInterval(this.iv)}else{this.here();this.poll();this.loop()}});
   this.poll();this.loop();return true}catch(e){console.warn('live off',e&&e.message);return false}},
 pref(){return this.F.ref(this.db,'pres/'+this.uid)},
 here(){const F=this.F,r=this.pref();F.onDisconnect(r).remove().then(()=>F.set(r,F.serverTimestamp())).catch(()=>{});F.set(F.ref(this.db,'seen/'+this.uid),F.serverTimestamp()).catch(()=>{})},
 loop(){clearInterval(this.iv);this.iv=setInterval(()=>this.poll(),60000)},
 async poll(){const F=this.F;try{const [a,b]=await Promise.all([F.get(F.ref(this.db,'pres')),F.get(F.query(F.ref(this.db,'seen'),F.orderByValue(),F.startAt(Date.now()-864e5)))]);
   this.now=Math.max(1,a.size);this.day=Math.max(this.now,b.size);this.ui()}catch(e){}},
 ui(){if(!this.now)return;const f=n=>n.toLocaleString(lang);$('liveNow').innerHTML=t('liveNow','<b>'+f(this.now)+'</b>');$('liveDay').innerHTML=t('liveDay','<b>'+f(this.day)+'</b>');$('live').hidden=false}};

/* ---------- online play (Firebase RTDB: users/, queue/{tc}/{uid}, games/{gid}) ---------- */
const OTC=[['bullet',1,0],['bullet',2,1],['blitz',3,0],['blitz',3,2],['blitz',5,0],['rapid',10,0],['rapid',15,10],['classic',30,0]];
const tcKey=x=>x[1]+'+'+x[2];
let endMode='bot',lastGame=null;
const Online={st:'idle',F:null,db:null,uid:null,offset:0,rat:store.get('cx_orat',1200),ng:store.get('cx_ong',0),tcI:store.get('cx_otc',3),
 async ensure(){if(this.db)return true;const ok=await Live.init();if(!ok||!Live.db)return false;this.F=Live.F;this.db=Live.db;this.uid=Live.uid;
  this.F.onValue(this.r('.info/serverTimeOffset'),s=>this.offset=s.val()||0);
  try{const v=(await this.F.get(this.r('users/'+this.uid))).val();if(v&&v.r){this.rat=v.r;this.ng=v.g||0;store.set('cx_orat',this.rat);store.set('cx_ong',this.ng)}}catch(e){}
  return true},
 r(p){return this.F.ref(this.db,p)},
 now(){return Date.now()+this.offset},
 me(){return {n:(nick||t('guest')).slice(0,24),cc:myCC||'',av:myAvId||'',r:this.rat}},
 async open(){go('online');this.lobby();if(this.st=='search'||this.st=='room')return;this.status('wait');
  if(!await this.ensure()){this.status('err');return}this.lobby();this.status('idle');
  const og=store.get('cx_og',null);if(og){try{const g=(await this.F.get(this.r('games/'+og))).val();if(g&&g.st==0){this.join(og);return}}catch(e){}store.set('cx_og',null)}},
 lobby(){$('oRat').textContent=this.rat;$('oGames').textContent=t('oGamesN',this.ng);const E=$('oTcs');E.innerHTML='';
  OTC.forEach((x,i)=>{const b=document.createElement('button');b.className='otc'+(i==this.tcI?' sel':'');b.innerHTML='<b>'+x[1]+' + '+x[2]+'</b><small></small>';b.querySelector('small').textContent=t('tc_'+x[0]);
   b.onclick=()=>{if(this.st!='idle')return;this.tcI=i;store.set('cx_otc',i);this.lobby()};E.appendChild(b)});
  $('oFind').disabled=$('oFriend').disabled=this.st!='idle'},
 status(k,x){const E=$('oStatus');E.className='ostat '+k;E.innerHTML='';$('oFind').hidden=$('oFriend').hidden=k=='search'||k=='noopp'||k=='room'||k=='joinf'||k=='friend';
  const add=(tag,txt,cls,f)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;if(f)e.onclick=f;E.appendChild(e);return e};
  if(k=='wait')add('p',t('loading'),'muted');
  if(k=='err')add('p',t('netErr'),'bad');
  if(k=='search'||k=='noopp'){E.insertAdjacentHTML('beforeend','<div class="spin"></div>');add('b',t('searching')+' '+tcKey(OTC[this.tcI]).replace('+',' + '));
   if(k=='noopp'){add('p',t('noOpp'),'muted');add('button',t('playBotInstead'),'btn',()=>{this.cancel();show('home');$('goBots').click()})}
   add('button',t('cancel'),'btn',()=>this.cancel())}
  if(k=='friend'){add('b',t('friend'));add('button',t('fCreate'),'btn pri',()=>this.roomCreate());add('button',t('fJoin'),'btn',()=>this.status('joinf'));add('button',t('cancel'),'btn',()=>this.status('idle'))}
  if(k=='joinf'){add('b',t('fCode'));const i=document.createElement('input');i.className='fcode';i.maxLength=6;i.autocapitalize='characters';i.autocomplete='off';i.spellcheck=false;i.placeholder='ABC123';i.value=this.lastCode||'';E.appendChild(i);
   if(x)add('p',x,'bad');const go2=()=>this.roomJoin(i.value);i.onkeydown=e=>{if(e.key=='Enter')go2()};add('button',t('fJoinBtn'),'btn pri',go2);add('button',t('cancel'),'btn',()=>this.status('idle'));setTimeout(()=>i.focus(),50)}
  if(k=='room'){add('p',t('fShare'),'muted');const c=add('div',this.code,'fcode big');c.onclick=()=>this.shareCode();add('small',tcKey(OTC[this.tcI]).replace('+',' + ')+' · '+t('tc_'+OTC[this.tcI][0])+' · '+t('unrated'),'muted');
   E.insertAdjacentHTML('beforeend','<div class="spin"></div>');add('p',t('fWait'),'muted');add('button',t('fCopy'),'btn pri',()=>this.shareCode());add('button',t('cancel'),'btn',()=>this.cancel())}},
 /* play a friend: friends/{code} = {u, tc, r, t, g} — the creator waits, the friend creates the game and writes its id into g */
 async roomCreate(){if(this.st!='idle')return;this.status('wait');if(!await this.ensure()){this.status('err');return}const F=this.F;
  const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let code='';for(let i=0;i<6;i++)code+=A[Math.floor(Math.random()*A.length)];
  this.code=code;this.tc=OTC[this.tcI];this.st='room';this.lobby();F.update(this.r('users/'+this.uid),{...this.me(),t:F.serverTimestamp()}).catch(()=>{});
  this.rref=this.r('friends/'+code);
  try{await F.set(this.rref,{u:this.uid,tc:tcKey(this.tc),r:this.rat,t:F.serverTimestamp()});F.onDisconnect(this.rref).remove()}catch(e){this.st='idle';this.rref=null;this.lobby();this.status('err');return}
  this.roff=F.onValue(this.rref,s=>{const v=s.val();if(v&&v.g&&this.st=='room'){this.st='idle';this.stopRoom();this.join(v.g)}});this.status('room')},
 stopRoom(){if(this.roff){this.roff();this.roff=null}if(this.rref){this.F.onDisconnect(this.rref).cancel().catch(()=>{});this.F.set(this.rref,null).catch(()=>{});this.rref=null}},
 shareCode(){const txt=t('fInvite',this.code);try{if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(this.code).then(()=>toast(t('copied')),()=>toast(this.code))}catch(e){toast(this.code)}},
 async roomJoin(raw){if(this.st!='idle')return;const code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');this.lastCode=code;if(code.length!=6){this.status('joinf',t('fBad'));return}
  this.status('wait');if(!await this.ensure()){this.status('err');return}const F=this.F;this.st='joining';this.lobby();
  const fail=m=>{this.st='idle';this.lobby();this.status('joinf',m)};
  try{const v=(await F.get(this.r('friends/'+code))).val();if(!v||v.g)return fail(t('fBad'));if(v.u==this.uid)return fail(t('fSelf'));
   const tcv=String(v.tc||'3+2').split('+').map(Number);const tc={b:(tcv[0]||3)*60000,i:(tcv[1]||0)*1000};
   let op={};try{op=(await F.get(this.r('users/'+v.u))).val()||{}}catch(e){}
   const gid='f_'+code+'_'+Date.now().toString(36);const w=Math.random()<.5?this.uid:v.u,b=w==this.uid?v.u:this.uid;const mp=this.me(),pp={n:String(op.n||'?').slice(0,24),cc:op.cc||'',av:op.av||'',r:op.r||v.r||1200};
   F.update(this.r('users/'+this.uid),{...mp,t:F.serverTimestamp()}).catch(()=>{});
   await F.set(this.r('games/'+gid),{w,b,pw:w==this.uid?mp:pp,pb:b==this.uid?mp:pp,tc,m:'',cw:tc.b,cb:tc.b,lt:F.serverTimestamp(),cr:F.serverTimestamp(),st:0,fr:1});
   const cl=await F.runTransaction(this.r('friends/'+code),x=>{if(!x)return x;if(x.g)return;x.g=gid;return x},{applyLocally:false});
   if(cl.committed&&cl.snapshot.val()&&cl.snapshot.val().g==gid){this.st='idle';this.join(gid)}else{F.update(this.r('games/'+gid),{st:2}).catch(()=>{});fail(t('fBad'))}
  }catch(e){console.warn('join',e&&e.message);fail(t('netErr'))}},
 async seek(){if(this.st!='idle')return;if(!await this.ensure()){this.status('err');return}
  const F=this.F;this.tc=OTC[this.tcI];const key=tcKey(this.tc);this.st='search';this.noOpp=false;this.status('search');this.lobby();
  F.update(this.r('users/'+this.uid),{...this.me(),t:F.serverTimestamp()}).catch(()=>{});
  this.qref=this.r('queue/'+key+'/'+this.uid);
  try{await F.set(this.qref,{u:this.uid,r:this.rat,t:F.serverTimestamp()});F.onDisconnect(this.qref).remove()}catch(e){this.st='idle';this.status('err');return}
  this.qoff=F.onValue(this.qref,s=>{const v=s.val();if(v&&v.g&&v.g!='lock')this.matched(v.g)});
  this.t0=Date.now();this.scan();this.siv=setInterval(()=>this.scan(),2100+Math.random()*700)},
 stopSearch(){clearInterval(this.siv);if(this.qoff){this.qoff();this.qoff=null}if(this.qref){this.F.onDisconnect(this.qref).cancel().catch(()=>{});this.F.set(this.qref,null).catch(()=>{});this.qref=null}},
 cancel(){if(this.st=='room'){this.st='idle';this.stopRoom();this.status('idle');this.lobby();return}if(this.st!='search')return;this.st='idle';this.stopSearch();this.status('idle');this.lobby()},
 async scan(){if(this.st!='search'||this.claiming)return;const F=this.F,key=tcKey(this.tc);
  if(Date.now()-this.t0>30000&&!this.noOpp){this.noOpp=true;this.status('noopp')}
  let list;try{list=(await F.get(this.r('queue/'+key))).val()||{}}catch(e){return}
  const wide=Math.min(1500,250+(Date.now()-this.t0)/1000*25);
  /* the later player claims the earlier one, otherwise two simultaneous searches lock each other forever; after 9 s anyone may claim (random back-off) */
  const my=list[this.uid],first=x=>!my||x.t<my.t||(x.t==my.t&&x.u<this.uid),any=Date.now()-this.t0>9000&&Math.random()<.4;
  const c=Object.values(list).filter(x=>x&&x.u!=this.uid&&!x.g&&(any||first(x))&&Math.abs((x.r||1200)-this.rat)<=wide&&this.now()-(x.t||0)<180000).sort((a,b)=>a.t-b.t);
  if(!c.length||this.st!='search')return;this.claiming=true;
  try{const own=await F.runTransaction(this.qref,v=>{if(!v)return v;if(v.g)return;v.g='lock';return v});
   const ov=own.snapshot.val();if(!own.committed||!ov||ov.g!='lock'){if(ov&&ov.g&&ov.g!='lock')this.matched(ov.g);return}
   const o=c[0];const gid=key.replace('+','_')+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   let op={};try{op=(await F.get(this.r('users/'+o.u))).val()||{}}catch(e){}
   const w=Math.random()<.5?this.uid:o.u,b=w==this.uid?o.u:this.uid;const mp=this.me(),pp={n:String(op.n||'?').slice(0,24),cc:op.cc||'',av:op.av||'',r:o.r||1200};
   const tc={b:this.tc[1]*60000,i:this.tc[2]*1000};
   await F.set(this.r('games/'+gid),{w,b,pw:w==this.uid?mp:pp,pb:b==this.uid?mp:pp,tc,m:'',cw:tc.b,cb:tc.b,lt:F.serverTimestamp(),cr:F.serverTimestamp(),st:0});
   const cl=await F.runTransaction(this.r('queue/'+key+'/'+o.u),v=>{if(!v)return v;if(v.g)return;v.g=gid;return v});
   if(cl.committed&&cl.snapshot.val()&&cl.snapshot.val().g==gid)this.matched(gid);
   else{F.update(this.r('games/'+gid),{st:2}).catch(()=>{});await F.runTransaction(this.qref,v=>{if(v&&v.g=='lock')delete v.g;return v}).catch(()=>{})}
  }catch(e){console.warn('scan',e&&e.message)}finally{this.claiming=false}},
 matched(gid){if(this.st!='search')return;this.st='idle';this.stopSearch();this.join(gid)},
 join(gid){this.leave();this.rmGo=false;$('mEnd').hidden=true;this.st='play';this.gid=gid;this.g=null;this.color=null;this.over=false;this.applied='';this.ch=new Chess();this.oppOff=0;store.set('cx_og',gid);
  go('og');if(!this.cg)this.cg=Chessground($('oBoard'),{animation:{duration:180},highlight:{lastMove:true,check:true},movable:{free:false,showDests:true},premovable:{enabled:true},drawable:{enabled:false}});
  this.cg.set({fen:'start',lastMove:undefined,check:false,movable:{color:undefined,dests:new Map()}});$('oMoves').innerHTML='';$('oNote').textContent=t('loading');$('oDrawBar').hidden=true;
  this.goff=this.F.onValue(this.r('games/'+gid),s=>this.upd(s.val()));
  clearInterval(this.tiv);this.tiv=setInterval(()=>this.tick(),200)},
 leave(){if(this.goff){this.goff();this.goff=null}clearInterval(this.tiv);if(this.pres)this.F.set(this.pres,false).catch(()=>{})},
 upd(g){if(!g||this.gid==null)return;const first=!this.g;this.g=g;
  if(first){this.color=g.w==this.uid?'w':g.b==this.uid?'b':null;if(!this.color){this.leave();show('home');return}
   const o=this.color=='w'?'white':'black';this.cg.set({orientation:o});const me=g['p'+this.color],op=g['p'+(this.color=='w'?'b':'w')];
   const pav=(el,p)=>{el.innerHTML=p.av&&AVS.includes(p.av)?IMG('av_'+p.av):flagEmoji(p.cc)||'♟'};pav($('ooAv'),op);pav($('omAv'),me);
   $('ooName').textContent=op.n+' ('+op.r+')';$('omName').textContent=me.n+' ('+me.r+')';$('ooSub').textContent=flagEmoji(op.cc);$('omSub').textContent=flagEmoji(me.cc);
   $('ogTitle').textContent=(g.fr?'👥 ':'')+t('tc_'+(OTC.find(x=>x[1]*60000==g.tc.b&&x[2]*1000==g.tc.i)||['blitz'])[0])+' '+g.tc.b/60000+' + '+g.tc.i/1000;
   if(g.st==0){this.pres=this.r('games/'+this.gid+'/on/'+this.color);this.F.onDisconnect(this.pres).set(false);this.F.set(this.pres,true).catch(()=>{});SFX.start()}}
  if((g.m||'')!==this.applied){const all=g.m?g.m.split(' '):[];let last=null;
   if(!(g.m||'').startsWith(this.applied)){this.ch=new Chess();for(const u of all)last=uciMove(this.ch,u)}
   else{const done=this.applied?this.applied.split(' ').length:0;for(const u of all.slice(done))last=uciMove(this.ch,u)}
   this.applied=g.m||'';if(last&&!first&&last.color!=this.color)moveSound(last);this.sync(last?[last.from,last.to]:undefined);this.moves()}
  else if(first){this.sync();this.moves()}
  const opc=this.color=='w'?'b':'w';const on=g.on&&g.on[opc];if(on===false){if(!this.oppOff)this.oppOff=Date.now()}else this.oppOff=0;
  $('oDrawBar').hidden=!(g.st==0&&g.dr&&g.dr!=this.color);this.note();
  $('oResign').querySelector('small').textContent=t(this.n()<2?'abort':'resign');$('oDraw').disabled=g.st!=0||this.n()<2||g.dr==this.color;
  if(g.st==1&&!this.over)this.finish(g);
  if(this.over&&g.st==1&&g.rm&&!$('mEnd').hidden){const op=this.color=='w'?'b':'w';if(g.rm.w&&g.rm.b)this.startRematch(g);else if(g.rm[op]&&!g.rm[this.color]){$('eRematch').textContent=t('acceptRematch');$('eRematch').classList.add('pri');$('eRematch').disabled=false}}if(g.st==2&&!this.over){this.over=true;this.st='idle';this.leave();store.set('cx_og',null);show('online');this.status('idle')}},
 rematch(){if(!this.g||!this.over)return;this.F.update(this.r('games/'+this.gid+'/rm'),{[this.color]:true}).catch(()=>{});$('eRematch').disabled=true;toast(t('rematchSent'))},
 startRematch(g){if(this.rmGo)return;this.rmGo=true;const nid=this.gid+'r',op=this.color=='w'?'b':'w';
  if(this.color=='w'){const F=this.F,me=this.me(),pp=g['p'+op];F.set(this.r('games/'+nid),{w:g.b,b:g.w,pw:pp,pb:me,tc:g.tc,m:'',cw:g.tc.b,cb:g.tc.b,lt:F.serverTimestamp(),cr:F.serverTimestamp(),st:0,...(g.fr?{fr:1}:{})}).catch(()=>{})}
  $('mEnd').hidden=true;this.join(nid)},
 n(){return this.applied?this.applied.split(' ').length:0},
 note(){const g=this.g;let s='';if(!g)return;if(g.st==0){if(this.n()<2)s=t(this.ch.turn()==this.color?'yourMoveStart':'oppMoveStart');if(g.dr==this.color)s=t('drawOffered');if(this.oppOff)s=t('oppLeft')}$('oNote').textContent=s},
 sync(last){const g=this.g;const my=g&&g.st==0&&this.ch.turn()==this.color;const c=turnColor(this.ch);
  this.cg.set({fen:this.ch.fen(),turnColor:c,lastMove:last,check:this.ch.inCheck()?c:false,movable:{color:g&&g.st==0?(this.color=='w'?'white':'black'):undefined,dests:my?dests(this.ch):new Map(),events:{after:(a,b)=>this.move(a,b)}}});
  if(my)this.cg.playPremove()},
 moves(){const h=this.ch.history();const M=$('oMoves');M.innerHTML='';for(let i=0;i<h.length;i+=2){const e=document.createElement('span');e.className='mv'+(i>=h.length-2?' cur':'');e.innerHTML='<span class="n">'+(i/2+1)+'.</span>';e.append(h[i]+(h[i+1]?' '+h[i+1]:''));M.appendChild(e)}M.scrollLeft=1e5},
 left(c){const g=this.g;if(!g)return 0;let v=c=='w'?g.cw:g.cb;if(g.st==0&&this.n()>=2&&this.ch.turn()==c)v-=this.now()-g.lt;return v},
 tick(){const g=this.g;if(!g||cur!='og')return;const me=this.color,op=me=='w'?'b':'w',tn=this.ch.turn();
  for(const [id,c] of [['omClk',me],['ooClk',op]]){const e=$(id),v=this.left(c);e.textContent=fmtClk(v);e.classList.toggle('on',g.st==0&&tn==c);e.classList.toggle('low',v<20000)}
  if(g.st!=0||this.busyEnd)return;const n=this.n();
  if(n>=2&&this.left(tn)<-400)this.endTx(x=>{const nn=x.m?x.m.split(' ').length:0;if(nn!=n)return;const tt=nn%2?'b':'w';const rem=(tt=='w'?x.cw:x.cb)-(this.now()-x.lt);if(rem>0)return;
   x['c'+tt]=0;const winner=tt=='w'?'b':'w';const ch=new Chess(this.ch.fen());const onlyK=ch.board().every(r=>r.every(p=>!p||p.color!=winner||p.type=='k'));x.res=onlyK?'d':winner;x.why='time';return x});
  else if(n<2&&this.now()-(n==0?g.cr:g.lt)>(n==0?40000:30000))this.endTx(x=>{const nn=x.m?x.m.split(' ').length:0;if(nn>=2)return;x.res='a';x.why='abort';return x});
  else if(this.oppOff&&Date.now()-this.oppOff>60000&&n>=2)this.endTx(x=>{x.res=me;x.why='leave';return x})},
 async endTx(f){if(this.busyEnd)return;this.busyEnd=true;try{await this.F.runTransaction(this.r('games/'+this.gid),x=>{if(!x)return x;if(x.st!=0)return;const y=f(x);if(!y)return;y.st=1;y.dr=null;return y},{applyLocally:false})}catch(e){}this.busyEnd=false},
 async move(from,to,promo){const g=this.g;if(!g||g.st!=0||this.ch.turn()!=this.color){this.sync();return}
  if(!promo&&isPromo(this.ch,from,to)){const n=this.n();promo=await askPromo(this.color);if(!promo||this.n()!=n||!this.g||this.g.st!=0){this.sync();return}}
  let m;try{m=this.ch.move({from,to,promotion:promo})}catch(e){this.sync();return}const uci=m.from+m.to+(m.promotion||'');const nBefore=this.n();const prev=this.applied;
  this.applied=prev?prev+' '+uci:uci;moveSound(m);this.sync([m.from,m.to]);this.moves();
  const ch=this.ch;let res=null,why=null;if(ch.isCheckmate()){res=this.color;why='mate'}else if(ch.isStalemate()){res='d';why='stalemate'}else if(ch.isInsufficientMaterial()){res='d';why='mat'}else if(ch.isThreefoldRepetition()){res='d';why='rep'}else if(ch.isDraw()){res='d';why='50'}
  const c=this.color;let ok=false;
  try{const r=await this.F.runTransaction(this.r('games/'+this.gid),x=>{if(!x)return x;if(x.st!=0)return;const arr=x.m?x.m.split(' '):[];if(arr.length!=nBefore)return;
    let rem=c=='w'?x.cw:x.cb;if(arr.length>=2){rem-=this.now()-x.lt;if(rem<=0){x['c'+c]=0;x.st=1;x.res=c=='w'?'b':'w';x.why='time';x.dr=null;return x}rem+=x.tc.i}
    arr.push(uci);x.m=arr.join(' ');x['c'+c]=Math.round(rem);x.lt=this.F.serverTimestamp();x.dr=null;if(res){x.st=1;x.res=res;x.why=why}return x},{applyLocally:false});ok=r.committed}catch(e){}
  if(!ok){this.applied='\u0000';this.upd(this.g)}},
 async resign(){const g=this.g;if(!g||g.st!=0)return;if(this.n()<2){this.endTx(x=>{x.res='a';x.why='abort';return x});return}
  const ok=await new Promise(r=>info('🏳️',t('resign'),t('resignQ'),[{l:t('cancel'),esc:1,f:()=>r(false)},{l:t('resign'),pri:1,f:()=>r(true)}]));if(!ok)return;
  const me=this.color;this.endTx(x=>{x.res=me=='w'?'b':'w';x.why='resign';return x})},
 draw(){const g=this.g;if(!g||g.st!=0)return;if(g.dr&&g.dr!=this.color){this.accept();return}this.F.update(this.r('games/'+this.gid),{dr:this.color}).catch(()=>{});toast(t('drawOffered'))},
 accept(){const op=this.color=='w'?'b':'w';this.endTx(x=>{if(x.dr!=op)return;x.res='d';x.why='agree';return x})},
 decline(){this.F.update(this.r('games/'+this.gid),{dr:null}).catch(()=>{})},
 finish(g){this.over=true;this.st='idle';clearInterval(this.tiv);this.tick();if(this.pres){this.F.onDisconnect(this.pres).cancel();this.F.set(this.pres,false).catch(()=>{})}store.set('cx_og',null);this.sync();
  const me=this.color,op=me=='w'?'b':'w';const res=g.res=='a'?'abort':g.res=='d'?'draw':g.res==me?'win':'loss';
  let delta=0;const done=store.get('cx_orated',[]);
  const rated=!g.fr;if(res!='abort'&&!rated&&!done.includes(this.gid)){S.onl=(S.onl||0)+1;if(res=='win')S.onlW=(S.onlW||0)+1;saveS();store.set('cx_orated',[...done.slice(-30),this.gid])}
  if(res!='abort'&&rated&&!done.includes(this.gid)){const ro=(g['p'+op]||{}).r||1200;const E=1/(1+Math.pow(10,(ro-this.rat)/400));const sc=res=='win'?1:res=='draw'?.5:0;const K=this.ng<20?40:20;
   delta=Math.round(K*(sc-E));this.rat=Math.max(100,Math.min(3500,this.rat+delta));this.ng++;store.set('cx_orat',this.rat);store.set('cx_ong',this.ng);store.set('cx_orated',[...done.slice(-30),this.gid]);
   this.F.update(this.r('users/'+this.uid),{...this.me(),g:this.ng,t:this.F.serverTimestamp()}).catch(()=>{});S.onl=(S.onl||0)+1;if(res=='win')S.onlW=(S.onlW||0)+1;saveS()}
  const W={mate:'byMate',resign:res=='win'?'byOppResign':'byResign',time:'byTime',stalemate:'byStalemate',rep:'byRepetition',mat:'byMaterial','50':'by50',agree:'byAgree',leave:'byLeave',abort:'abortedD'};
  setTimeout(()=>(SFX[res=='loss'?'lose':res=='abort'?'draw':res]||SFX.end)(),300);
  lastGame={v:this.ch.history({verbose:true}),c:me,title:t('online')};endMode='online';if(res!='abort'){Gym.push(lastGame.v,me);Hist.add({k:'onl',id:this.gid,n:((g['p'+op]||{}).n||'').slice(0,24),r:res=='win'?'w':res=='loss'?'l':'d',c:me,v:lastGame.v,ra:rated?this.rat:0})}
  setTimeout(()=>{$('eIcon').innerHTML=IMG(res=='win'?'m_win':res=='loss'?'m_sad':res=='abort'?'m_think':'m_draw','stk');$('eTitle').textContent=t(res=='win'?'youWon':res=='loss'?'youLost':res=='abort'?'aborted':'draw');
   $('eSub').textContent=t(W[g.why]||'by50')+(res!='abort'&&rated?'\n'+t('ratingNow',this.rat,(delta>=0?'+':'')+delta):res!='abort'?'\n'+t('unrated'):'');$('eSuper').hidden=$('eReview').hidden=this.n()<2;
   $('eRematch').textContent=t('rematch');$('eRematch').disabled=false;$('eRematch').classList.remove('pri');$('eNew').textContent=t(g.fr?'lobby':'newOpp');$('mEnd').hidden=false;this.upd(this.g);Ach.check()},600);
  setTimeout(()=>Ads.inter(),700)}};
$('oFind').onclick=()=>Online.seek();$('oFriend').onclick=()=>{if(Online.st=='idle')Online.status('friend')};$('oResign').onclick=()=>Online.resign();$('oDraw').onclick=()=>Online.draw();$('oAccept').onclick=()=>Online.accept();$('oDecline').onclick=()=>{$('oDrawBar').hidden=true;Online.decline()};
$('oFlip').onclick=()=>Online.cg&&Online.cg.toggleOrientation();

/* ---------- achievements ---------- */
const ACH=[['first_game',()=>S.games>=1],['first_win',()=>S.wins>=1],['beat_pip',()=>S.beaten.includes('pip')],['draw',()=>S.draws>=1],['fast',()=>S.fast],['nolose',()=>S.wsMax>=5],
 ['beat_gm',()=>S.beaten.includes('elena')],['beat_titan',()=>S.beaten.includes('titan')],['puzzle1',()=>S.ps>=1],['puzzle100',()=>S.ps>=100],['rating',()=>S.pr>=1500],['rush',()=>S.rush>=15],
 ['streak7',()=>S.dmax>=7],['streak30',()=>S.dmax>=30],['review',()=>S.revs>=1],['brilliant',()=>S.bril],['acc100',()=>S.acc95],['arcade',()=>S.hop],['lesson',()=>S.les>=1],['online',()=>S.onl>=1]];
const Ach={got:store.get('cx_ach',[]),q:[],
 check(silent){const nw=ACH.filter(([id,f])=>f&&!this.got.includes(id)&&f());if(!nw.length)return;nw.forEach(([id])=>this.got.push(id));store.set('cx_ach',this.got);
  if(silent)return;this.q.push(...nw.map(x=>x[0]));if(!this.busy)this.pop();refreshHome()},
 pop(){const id=this.q.shift();if(!id){this.busy=false;return}this.busy=true;const e=$('achPop');e.innerHTML=IMG('ach_'+id)+'<div><small></small><b></b></div>';
  e.querySelector('small').textContent=t('achNew');e.querySelector('b').textContent=t('a_'+id);e.hidden=false;e.classList.remove('out');SFX.achieve();
  setTimeout(()=>e.classList.add('out'),2600);setTimeout(()=>{e.hidden=true;this.pop()},3000)},
 render(){const G=$('achList');G.innerHTML='';$('achCount').textContent=this.got.length+' / '+ACH.length;
  ACH.forEach(([id,f])=>{const ok=this.got.includes(id);const d=document.createElement('div');d.className='ach'+(ok?' ok':'');d.innerHTML=IMG('ach_'+id)+'<b></b><small></small>';
   d.querySelector('b').textContent=t('a_'+id);d.querySelector('small').textContent=f?t('ad_'+id):t('soonLock');G.appendChild(d)})}};
if(S.ps==null)S.ps=S.pn||0;

/* ---------- lessons ---------- */
const LES=window.CX_LESSONS||[];
const Learn={cg:null,les:null,li:0,step:0,done:store.get('cx_learn',{}),
 count(){return LES.filter(l=>this.done[l.id]).length},
 list(){const E=$('lesList');E.innerHTML='';LES.forEach((l,i)=>{const b=document.createElement('button');const ok=!!this.done[l.id];b.className='card les'+(ok?' ok':'');
   b.innerHTML='<span class="cg-wrap lic"><piece class="'+l.pc+' '+(l.blk?'black':'white')+'"></piece></span><div><b></b><small></small></div>'+(ok?'<span class="chk">✓</span>':'');
   b.querySelector('b').textContent=(i+1)+'. '+t('lt_'+l.id);b.querySelector('small').textContent=t('li_'+l.id);b.onclick=()=>this.open(i);E.appendChild(b)});
  $('lesCount').textContent=this.count()+' / '+LES.length},
 open(i){go('les');if(!this.cg)this.cg=Chessground($('lBoard'),{orientation:'white',animation:{duration:200},highlight:{lastMove:true,check:true},movable:{free:false,showDests:true},premovable:{enabled:false},drawable:{enabled:false}});this.set(i)},
 set(i){this.li=i;this.les=LES[i];this.step=0;$('lTitle').textContent=t('lt_'+this.les.id);$('lIntro').textContent=t('li_'+this.les.id);$('s-les').scrollTop=0;this.load()},
 load(){const [fen,goal,sol]=this.les.steps[this.step];this.ch=new Chess(fen);this.ok=false;this.goal=goal;this.sol=sol;this.gid=(this.gid||0)+1;
  this.cg.set({orientation:'white',fen,turnColor:'white',lastMove:undefined,check:this.ch.inCheck()?'white':false,movable:{color:'white',dests:dests(this.ch),events:{after:(a,b)=>this.user(a,b)}}});
  this.marks();this.fb('info',t('lp_'+goal));$('lStep').textContent=t('lp_step',this.step+1,this.les.steps.length);$('lNext').hidden=true;$('lHint').disabled=false;this.dots()},
 marks(extra){const sh=[];if(this.goal=='goto')sh.push({orig:this.sol.slice(2,4),brush:'green'});if(extra)sh.push(extra);this.cg.setAutoShapes(sh)},
 dots(){const E=$('lDots');E.innerHTML='';this.les.steps.forEach((_,j)=>{const d=document.createElement('i');d.className=j<this.step||(j==this.step&&this.ok)?'ok':j==this.step?'cur':'';E.appendChild(d)})},
 fb(c,txt){const e=$('lFb');e.className='fb '+c;e.textContent=txt},
 user(from,to){if(this.ok)return;if(isPromo(this.ch,from,to)){const g=this.gid;askPromo('w').then(pr=>{if(g!=this.gid)return;if(!pr){this.load();return}this.check(from,to,pr)});return}this.check(from,to)},
 check(from,to,promo){let m;try{m=this.ch.move({from,to,promotion:promo})}catch(e){this.load();return}const f=m.flags||'',ch=this.ch,g=this.goal,gid=this.gid;
  const good=g=='goto'?m.from+m.to==this.sol.slice(0,4):g=='cap'?!!m.captured:g=='promo'?!!m.promotion:g=='castleK'?f.includes('k'):g=='castleQ'?f.includes('q'):g=='ep'?f.includes('e'):g=='check'?ch.inCheck():g=='escape'?true:g=='mate'?ch.isCheckmate():false;
  moveSound(m);this.cg.set({fen:ch.fen(),lastMove:[m.from,m.to],turnColor:turnColor(ch),check:ch.inCheck()?turnColor(ch):false,movable:{color:undefined,dests:new Map()}});this.cg.setAutoShapes([]);
  if(!good){setTimeout(()=>SFX.wrong(),150);this.fb('bad',g=='mate'&&ch.isStalemate()?t('lp_stale'):t('wrong'));setTimeout(()=>{if(gid==this.gid&&!this.ok)this.load()},1300);return}
  this.ok=true;this.dots();
  if(this.step<this.les.steps.length-1){setTimeout(()=>SFX.correct(),150);this.fb('ok',t('lp_ok'));setTimeout(()=>{if(gid==this.gid&&cur=='les'){this.step++;this.load()}},1100);return}
  this.finish()},
 finish(){setTimeout(()=>SFX.ok(),150);const first=!this.done[this.les.id];this.done[this.les.id]=1;store.set('cx_learn',this.done);S.les=this.count();saveS();Ach.check();
  this.fb('ok',t('lp_done'));const last=this.li>=LES.length-1;$('lNext').hidden=last;$('lHint').disabled=true;const gid=this.gid;
  setTimeout(()=>{if(cur!='les'||gid!=this.gid)return;info('@m_levelup',t('lp_done'),last?t('lp_all'):t('lp_doneD'),last?[{l:t('ok'),pri:1,f:()=>history.back()}]:[{l:t('learn'),f:()=>history.back()},{l:t('lp_next'),pri:1,f:()=>this.next()}])},first?900:600)},
 next(){if(this.li<LES.length-1)this.set(this.li+1)},
 hint(){if(this.ok)return;this.marks({orig:this.sol.slice(0,2),dest:this.sol.slice(2,4),brush:'blue'})}};
$('lHint').onclick=()=>Learn.hint();$('lRe').onclick=()=>Learn.load();$('lNext').onclick=()=>Learn.next();

/* ---------- daily tasks + streak ---------- */
const TK={puz3:3,daily:1,rush5:5,game1:1,win1:1,review1:1,adv1:1,gym1:1};
const yKey=()=>dayKey(new Date(Date.now()-864e5));
const Tasks={
 st(){let s=store.get('cx_tasks',null);const d=dayKey();if(!s||s.d!=d||!Array.isArray(s.l)){s={d,l:this.pick(d),p:{},ok:0};store.set('cx_tasks',s)}return s},
 pick(d){let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const r=n=>{h=(Math.imul(h,1103515245)+12345)>>>0;return (h>>>8)%n};
  const A=['puz3','daily','rush5','puz3'],B=['game1','win1','game1'],C=['adv1','adv1','review1'];if(Gym.items().length>=3)C.push('gym1','gym1');
  let a=A[r(A.length)];const b=B[r(B.length)];let c=C[r(C.length)];
  if(a=='daily'&&store.get('cx_daily',{}).last==d)a='puz3';
  if(c=='review1'&&!store.get('cx_lastg',null))c='adv1';
  return [a,b,c]},
 bump(k,v=1,max){const s=this.st();if(!s.l.includes(k)||s.ok)return;const N=TK[k];const o=s.p[k]||0;const x=Math.min(N,max?Math.max(o,v):o+v);if(x==o)return;s.p[k]=x;
  const all=s.l.every(q=>(s.p[q]||0)>=TK[q]);if(all)s.ok=1;store.set('cx_tasks',s);
  if(x>=N)setTimeout(()=>toast('✅ '+t('tk_'+k)),700);
  if(all){const n=this.win();setTimeout(()=>{SFX.achieve();Remind.plan();info('@m_levelup',t('tasksAllT'),t('tasksAllD',n),[{l:t('ok'),pri:1,esc:1,f:()=>setTimeout(()=>Remind.ask(),400)}])},2600)}
  refreshHome()},
 streak(){const z=store.get('cx_tstreak',{});return z.last==dayKey()||z.last==yKey()?z.n||0:0},
 win(){const z=store.get('cx_tstreak',{});const d=dayKey();if(z.last==d)return z.n;z.n=z.last==yKey()?(z.n||0)+1:1;z.last=d;z.max=Math.max(z.max||0,z.n);store.set('cx_tstreak',z);S.dmax=Math.max(S.dmax||0,z.n);saveS();Ach.check();return z.n},
 go(k){const bots=()=>{renderBots();go('bots')};
  ({puz3:()=>Puz.open('rated'),daily:()=>Puz.open('daily'),rush5:()=>Puz.open('rush'),game1:bots,win1:bots,adv1:()=>Adv.open(),gym1:()=>Gym.open(),
   review1:()=>{const g=store.get('cx_lastg',null);if(!g)return bots();const ch=new Chess();const v=[];for(const u of g.u){const m=uciMove(ch,u);if(!m)break;v.push(m)}Rev.review(v,g.c,'');go('rev')}})[k]()},
 render(){const s=this.st();const n=this.streak();const F=$('tStreak');F.textContent='🔥 '+n;F.classList.toggle('off',!n);const L=$('tList');L.innerHTML='';
  s.l.forEach(k=>{const b=document.createElement('button');const p=s.p[k]||0,N=TK[k],ok=p>=N;b.className='trow'+(ok?' ok':'');
   b.innerHTML='<span class="ck">'+(ok?'✓':'')+'</span><span class="tx"></span>'+(N>1&&!ok?'<span class="pg">'+p+'/'+N+'</span>':'<span class="pg">'+(ok?'':'›')+'</span>');
   b.querySelector('.tx').textContent=t('tk_'+k);b.onclick=()=>this.go(k);L.appendChild(b)});
  if(s.ok){const d=document.createElement('div');d.className='tdone';d.textContent=t('tasksDone');L.appendChild(d)}}};

/* ---------- evening reminder (local notification, inexact) ---------- */
const Remind={P:isNative&&Cap.Plugins?Cap.Plugins.LocalNotifications:null,
 ok(){return !!this.P},on(){return store.get('cx_rem',true)},
 async granted(){try{return (await this.P.checkPermissions()).display=='granted'}catch(e){return false}},
 async ask(){if(!this.P||!this.on()||store.get('cx_remAsked',0))return;let st;try{st=(await this.P.checkPermissions()).display}catch(e){return}
  if(st=='granted'){this.plan();return}if(st!='prompt'&&st!='prompt-with-rationale')return;store.set('cx_remAsked',1);
  info('@m_notify',t('remAskT'),t('remAskD'),[{l:t('notNow'),esc:1},{l:t('remYes'),pri:1,f:async()=>{try{await this.P.requestPermissions()}catch(e){}this.plan()}}])},
 async set(v){store.set('cx_rem',v);if(v&&this.P){try{if(!await this.granted())await this.P.requestPermissions()}catch(e){}}this.plan()},
 async plan(){if(!this.P)return;try{await this.P.cancel({notifications:[{id:1},{id:2},{id:3}]})}catch(e){}
  if(!this.on()||!await this.granted())return;const now=new Date();const z=store.get('cx_tstreak',{});const doneToday=z.last==dayKey();const n=Tasks.streak();
  const L=[];for(let k=0;k<4&&L.length<3;k++){const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,19,0,0);if(at-now<10*60000)continue;if(k==0&&doneToday)continue;
   const first=!L.length;const keep=first&&n>0&&(k==0||k==1&&doneToday);L.push({id:L.length+1,title:keep?t('remStreakT',n):t('remT'),body:keep?t('remStreakD'):t('remD'),schedule:{at,allowWhileIdle:false},smallIcon:'ic_stat_notify',iconColor:'#FFC400'})}
  try{if(L.length)await this.P.schedule({notifications:L})}catch(e){console.warn('remind',e&&e.message)}}};

/* ---------- mistake gym: your own blunders become puzzles ---------- */
const Gym={busy:false,tok:0,msg:'',
 data(){const d=store.get('cx_gym',null)||{};return{it:d.it||[],q:d.q||[],f:d.f||0}},save(d){store.set('cx_gym',d)},
 items(){return this.data().it},
 push(verbose,c){const u=verbose.map(m=>m.from+m.to+(m.promotion||''));if(u.length>=2)store.set('cx_lastg',{u,c});if(u.length<16)return;
  const d=this.data();const k=u.join(' ');if(d.q.some(g=>g.u.join(' ')==k))return;d.q.push({u,c});if(d.q.length>4)d.q=d.q.slice(-4);this.save(d)},
 harvest(fens,us,sans,ev,bs,me){const d=this.data();const k=us.join(' ');d.q=d.q.filter(g=>g.u.join(' ')!=k);let n=0;
  for(let j=1;j<us.length;j++){if(new Chess(fens[j]).turn()!=me)continue;if(ev[j]==null||ev[j+1]==null||!bs[j]||bs[j]==us[j])continue;
   const s=me=='w'?1:-1;const a=winOf(ev[j],s),b=winOf(ev[j+1],s);if(a-b<14||a<15)continue;
   if(d.it.some(x=>x.fen==fens[j-1]&&x.mv[1]==bs[j]))continue;
   d.it.push({fen:fens[j-1],mv:[us[j-1],bs[j]],pl:sans[j],pu:us[j],a:Math.round(a),w:0});n++}
  if(d.it.length>60)d.it=d.it.slice(-60);this.save(d);return n},
 open(){go('gym')},
 ui(){const d=this.data();const lb=k=>t(k,'').replace(/[:：\s]+$/,'');$('gymN').textContent=d.it.length;$('gymF').textContent=d.f;$('gymNL').textContent=lb('gymN');$('gymFL').textContent=lb('gymFixed');
  const msg=this.busy?(this.msg||t('checking')):d.q.length?t('gymNew',d.q.length):!d.it.length?t('gymEmpty'):'';$('gymSt').textContent=msg;$('gymSt').hidden=!msg;$('gymGo').disabled=!d.it.length},
 async scan(){if(this.busy)return;const Q=this.data().q;if(!Q.length)return;this.busy=true;const tok=++this.tok;this.ui();
  try{for(let gi=0;gi<Q.length;gi++){const g=Q[gi];const ch=new Chess();const fens=[ch.fen()],sans=[],us=[];for(const u of g.u){const m=uciMove(ch,u);if(!m)break;fens.push(ch.fen());sans.push(m.san);us.push(u)}
    const ev=[],bs=[];for(let i=1;i<fens.length;i++){if(tok!=this.tok)return;let e;try{e=await Rev.evalFen(fens[i],10,1)}catch(er){e={v:null}}if(tok!=this.tok)return;ev[i]=e.v;bs[i]=e.best;
     this.msg=t('gymScan',gi+1,Q.length)+' · '+Math.round(i/fens.length*100)+'%';if(cur=='gym'){$('gymSt').hidden=false;$('gymSt').textContent=this.msg}}
    this.harvest(fens,us,sans,ev,bs,g.c);if(cur=='gym')this.ui()}}
  finally{if(tok==this.tok){this.busy=false;this.msg='';if(cur=='gym')this.ui()}}},
 stop(){if(this.busy){this.tok++;this.busy=false;this.msg=''}},
 mk(x){return{id:'g',fen:x.fen,moves:x.mv,rating:0,th:[],gym:x}},
 start(){this.stop();const it=this.items();if(!it.length)return;Puz.open('gym',this.mk(it[0]))},
 same(x,y){return x&&y&&x.fen==y.fen&&x.mv[1]==y.mv[1]},
 solved(p,clean,task){const d=this.data();const i=d.it.findIndex(x=>this.same(x,p.gym));if(i>=0){const x=d.it.splice(i,1)[0];if(clean)d.f++;else{x.w=(x.w||0)+1;d.it.push(x)}this.save(d)}if(task)Tasks.bump('gym1')},
 next(){const d=this.data();const c=Puz.p&&Puz.p.gym;if(c&&!Puz.done){const i=d.it.findIndex(x=>this.same(x,c));if(i>=0){d.it.push(d.it.splice(i,1)[0]);this.save(d)}}
  const x=d.it[0];if(!x){info('@m_done',t('gymAll'),t('gymAllD'),[{l:t('ok'),pri:1,f:()=>history.back()}]);return}Puz.load(this.mk(x))},
 async alt(fenAfter,p,me,uci){if(uci==p.gym.pu)return false;if(new Chess(fenAfter).isCheckmate())return true;let e;try{e=await Rev.evalFen(fenAfter,11,1)}catch(er){return false}
  return winOf(e.v,me=='w'?1:-1)>=(p.gym.a||50)-6},
 info(p){const c=new Chess(p.fen);uciMove(c,p.moves[0]);return t('gymInfo',p.gym.pl,sanOf(c.fen(),p.moves[1]))}};
$('gymGo').onclick=()=>Gym.start();

/* ---------- adventure map: chapter 1 ---------- */
const ADV=[{id:'hang',h:'pip',th:'hangingPiece',r:[400,1150]},{id:'m1',h:'lina',th:'mateIn1',r:[400,1100]},{id:'fork',h:'kofi',th:'fork',r:[600,1250]},
 {id:'pin',h:'mei',th:'pin',r:[700,1350]},{id:'brm',h:'diego',th:'backRankMate',r:[600,1400]},{id:'m2',h:'anya',th:'mateIn2',r:[700,1350]},{id:'boss',h:'omar',boss:1},
 {id:'promo',h:'lina',th:'promotion',r:[400,1300],ch:2},{id:'qmate',h:'diego',prac:1,fen:'8/8/8/4k3/8/8/8/3QK3 w - - 0 1',st:[12,20],ch:2},{id:'pawn',h:'pip',th:'pawnEndgame',r:[500,1500],ch:2},
 {id:'rmate',h:'kofi',prac:1,fen:'8/8/8/4k3/8/8/8/R3K3 w - - 0 1',st:[18,28],ch:2},{id:'rook',h:'anya',th:'rookEndgame',r:[600,1400],ch:2},{id:'apawn',h:'omar',th:'advancedPawn',r:[500,1400],ch:2},{id:'boss2',h:'mei',boss:1,ch:2}];
ADV.forEach(s=>{s.ch=s.ch||1});
const Adv={st:store.get('cx_adv',{}),run:null,
 stars(){return ADV.reduce((a,x)=>a+(this.st[x.id]||0),0)},max:ADV.length*3,
 open(){go('adv')},
 render(){const W=$('advMap');W.innerHTML='';const H=124,xs=[50,76,50,24];const ci=ADV.findIndex((x,i)=>!this.st[x.id]&&this.open_(i));
  for(const c of [1,2]){const idx=ADV.map((s,i)=>s.ch==c?i:-1).filter(i=>i>=0);const lock=!this.open_(idx[0]);
   const hd=document.createElement('div');hd.className='chap'+(lock?' lock':'');hd.innerHTML='<b></b>'+(lock?'<small></small>':'');hd.querySelector('b').textContent=t('advCh'+c);if(lock)hd.querySelector('small').textContent='🔒 '+t('advChLock');W.appendChild(hd);
   const M=document.createElement('div');M.className='map';const n=idx.length,Ht=n*H;M.style.height=Ht+'px';const pts=idx.map((_,k)=>[xs[k%4],k*H+H/2-8]);
   M.innerHTML='<svg viewBox="0 0 100 '+Ht+'" preserveAspectRatio="none"><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#2a3658" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13" vector-effect="non-scaling-stroke"/></svg>';
   idx.forEach((i,k)=>{const s=ADV[i];const b=document.createElement('button');const st=this.st[s.id]||0,op=this.open_(i);b.className='node'+(s.boss?' boss':'')+(st?' done':'')+(!op?' lock':'')+(i==ci?' cur':'');
    b.style.left=pts[k][0]+'%';b.style.top=pts[k][1]+'px';const bot=BOTS.find(x=>x.id==s.h);
    b.innerHTML='<span class="av" style="background:'+bot.bg+'">'+IMG('bot_'+s.h)+'</span>'+(!op?'<span class="lk">🔒</span>':'')+'<b></b><span class="stars">'+'★'.repeat(st)+'<i>'+'★'.repeat(3-st)+'</i></span>';
    b.querySelector('b').textContent=(k+1)+'. '+t('st_'+s.id);b.onclick=()=>op?this.intro(i):toast(t('advLocked'));M.appendChild(b)});W.appendChild(M)}
  $('advStars').textContent='★ '+this.stars()+'/'+this.max;const cn=ci>=0?$('advMap').querySelector('.node.cur'):null;if(cn)setTimeout(()=>cn.scrollIntoView({block:'center'}),60)},
 num(i){const s=ADV[i];return ADV.filter((x,j)=>j<=i&&x.ch==s.ch).length},
 open_(i){return i==0||!!this.st[ADV[i-1].id]},
 intro(i){const s=ADV[i];const bot=BOTS.find(x=>x.id==s.h);
  info('@bot_'+s.h,this.num(i)+'. '+t('st_'+s.id),t('sd_'+s.id)+(s.boss?'\n\n'+t('advBoss',botName(bot)+' ('+bot.elo+')'):s.prac?'\n\n'+t('advPrac',s.st[0],botName(bot)):''),[{l:t('cancel')},{l:t(s.boss||s.prac?'advPlay':'advStart'),pri:1,f:()=>this.start(i)}])},
 async start(i){const s=ADV[i];if(s.boss){const bot=BOTS.find(x=>x.id==s.h);Game.start(bot,Math.random()<.5?'w':'b',{adv:s.id});go('game');return}
  if(s.prac){Game.start(BOTS.find(x=>x.id==s.h),'w',{adv:s.id,fen:s.fen});go('game');return}
  try{await loadPuzzles()}catch(e){toast(t('advNoPz'));return}
  const pool=PZ.list.filter(p=>p.rating>=s.r[0]&&p.rating<=s.r[1]&&p.th.includes(s.th));const fresh=pool.filter(p=>!seen.has(p.id));const src=(fresh.length>=3?fresh:pool).slice();
  const L=[];while(L.length<3&&src.length)L.push(src.splice(Math.floor(Math.random()*src.length),1)[0]);if(!L.length){toast(t('advNoPz'));return}
  this.run={i,L,k:0,miss:0};Puz.open('adv',L[0])},
 title(){const r=this.run;if(!r)return;$('pTitle').textContent=t('st_'+ADV[r.i].id)+' · '+t('advStep',Math.min(r.k+1,r.L.length),r.L.length)},
 solved(clean){const r=this.run;if(!r)return;if(!clean)r.miss++;r.k++;if(r.k>=r.L.length){this.done(ADV[r.i],r.miss==0?3:r.miss==1?2:1);this.run=null;return}$('pNext').hidden=false},
 next(){const r=this.run;if(r&&r.k<r.L.length)Puz.load(r.L[r.k])},
 done(s,st,quiet){this.st[s.id]=Math.max(this.st[s.id]||0,st);store.set('cx_adv',this.st);Tasks.bump('adv1');if(quiet)return;SFX.achieve();
  const last=false;const stars='★'.repeat(st)+'☆'.repeat(3-st);
  setTimeout(()=>{if(cur!='puz')return;info('@m_levelup',t('advDoneT'),t(last?'advDoneLast':'advDoneD',stars),[{l:t('advMap'),pri:1,f:()=>history.back()}])},900)},
 home(){const E=$('advAvs');const ci=ADV.findIndex((x,i)=>!this.st[x.id]&&this.open_(i));const ch=ci>=0?ADV[ci].ch:2;if(E.dataset.ch!=ch){E.dataset.ch=ch;E.innerHTML=''}if(!E.childElementCount)E.innerHTML=ADV.filter(x=>x.ch==ch).slice(0,3).map(s=>{const b=BOTS.find(x=>x.id==s.h);return '<span class="av" style="background:'+b.bg+'">'+IMG('bot_'+s.h)+'</span>'}).join('');
  $('advSub').textContent=t('advCh'+ch)+' · ★ '+this.stars()+'/'+this.max}};
$('goAdv').onclick=()=>Adv.open();$('goGym').onclick=()=>Gym.open();

/* ---------- history + progress ---------- */
const Hist={L:store.get('cx_hist',[]),
 add(g){if(g.id&&this.L.some(x=>x.id==g.id))return;const u=(g.v||[]).map(m=>m.from+m.to+(m.promotion||''));if(u.length<2)return;
  this.L.unshift({ts:Date.now(),k:g.k,b:g.b||'',n:g.n||'',id:g.id||'',r:g.r,c:g.c,u,ra:g.ra||0});this.L=this.L.slice(0,30);store.set('cx_hist',this.L)},
 verbose(u){const c=new Chess();const v=[];for(const x of u){const m=uciMove(c,x);if(!m)break;v.push(m)}return v}};
function prhPush(){const h=store.get('cx_prh',[]);const d=dayKey();if(h.length&&h[h.length-1][0]==d)h[h.length-1][1]=S.pr;else h.push([d,S.pr]);store.set('cx_prh',h.slice(-60))}
function homeSpark(){const h=store.get('cx_prh',[]).map(x=>x[1]);const E=$('homeSpark');if(h.length<2){E.innerHTML='';return}const lo=Math.min(...h),hi=Math.max(...h,lo+1);
  E.innerHTML='<svg viewBox="0 0 72 30"><polyline points="'+h.map((v,i)=>(i*72/(h.length-1)).toFixed(1)+','+(27-(v-lo)*24/(hi-lo)).toFixed(1)).join(' ')+'" fill="none" stroke="#9ff0c0" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>'}
const Prog={
 title(g){return g.k=='local'?t('pp'):g.k=='onl'?t('online')+(g.n?' · '+g.n:''):t('vsBot',botName(BOTS.find(b=>b.id==g.b)||BOTS[0]))},
 graph(){const h=store.get('cx_prh',[]);const E=$('prGraph');const pts=h.map(x=>x[1]);if(!pts.length||pts[0]!=1200&&h.length<60)pts.unshift(1200);if(pts.length<2)pts.push(S.pr);
  const W=320,H=120,P=8;let lo=Math.min(...pts),hi=Math.max(...pts);if(hi-lo<100){const m=(hi+lo)/2;lo=m-50;hi=m+50}
  const X=i=>P+i*(W-2*P)/(pts.length-1),Y=v=>H-P-(v-lo)*(H-2*P)/(hi-lo);const d=pts.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
  E.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><polygon points="'+P+','+(H-P)+' '+d+' '+(W-P)+','+(H-P)+'" fill="rgba(255,196,0,.13)"/><polyline points="'+d+'" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  $('prLo').textContent=Math.round(lo);$('prHi').textContent=Math.round(hi);$('prNow').textContent=S.pr},
 render(){const bg=S.games||0,w=S.wins||0,d=S.draws||0,l=Math.max(0,bg-w-d);const og=S.onl||0,ow=S.onlW||0;
  $('pgGames').textContent=bg+og;$('pgWDL').textContent=w+' / '+d+' / '+l;$('pgWin').textContent=(bg?Math.round(w*100/bg):0)+'%';
  $('pgOnl').textContent=og?store.get('cx_orat',1200):'—';$('pgOnlW').textContent=og?Math.round(ow*100/og)+'%':'—';
  $('pgStreak').textContent=(store.get('cx_tstreak',{}).max||0);$('pgLes').textContent=Object.keys(Learn.done).length+'/'+(window.CX_LESSONS||[]).length;$('pgAdv').textContent=Adv.stars()+'/'+ADV.length*3;$('pgGym').textContent=Gym.data().f;$('pgCoach').textContent=S.coach||0;
  this.graph();const L=$('histList');L.innerHTML='';$('histEmpty').hidden=Hist.L.length>0;
  Hist.L.forEach(g=>{const e=document.createElement('button');e.className='hrow '+g.r;const av=g.k=='bot'?'<span class="av" style="background:'+((BOTS.find(b=>b.id==g.b)||{}).bg||'')+'">'+IMG('bot_'+g.b)+'</span>':'<span class="av">'+IMG(g.k=='local'?'p_wK':'ic_online')+'</span>';
   e.innerHTML=av+'<div><b></b><small></small></div><span class="rs"></span>';e.querySelector('b').textContent=this.title(g);
   const dt=new Date(g.ts);e.querySelector('small').textContent=String(dt.getDate()).padStart(2,'0')+'.'+String(dt.getMonth()+1).padStart(2,'0')+' · '+t('movesN',Math.ceil(g.u.length/2));
   e.querySelector('.rs').textContent=g.k=='local'?(g.r=='w'?'1-0':g.r=='l'?'0-1':'½'):g.r=='w'?t('resW'):g.r=='l'?t('resL'):t('resD');
   e.onclick=()=>{const v=Hist.verbose(g.u);lastGame={v,c:g.c,title:this.title(g)};Rev.review(v,g.c,this.title(g));go('rev')};L.appendChild(e)})}};
/* ---------- home ---------- */
let mini=null;
function refreshHome(){if(cur!='home'&&$('s-home').hidden)return;Tasks.render();Adv.home();{const gn=Gym.items().length,gb=$('gymBadge');gb.textContent=gn?String(gn):t('newBadge')}$('meName').textContent=nick||t('guest');$('meAv').innerHTML=myAvHtml();$('meSub').textContent='🧩 '+S.pr;
  $('stPR').textContent=S.pr;homeSpark();$('achN').textContent=Ach.got.length+'/'+ACH.length;$('achPrev').innerHTML=Ach.got.slice(-4).reverse().map(x=>IMG('ach_'+x)).join('');$('stRush').textContent=S.rush;$('stWins').textContent=S.wins;
  const D=store.get('cx_daily',{});const done=D.last==dayKey();$('dailySub').textContent=done?t('dailyDone',D.streak||1):(D.streak&&D.last==dayKey(new Date(Date.now()-864e5))?t('dailyStreak',D.streak):t('dailyD'));
  const c=store.get('cx_cur',null);const card=$('goResume');if(card)card.remove();
  if(c){const b=c.local?LOCAL:BOTS.find(x=>x.id==c.bot);if(b){const e=document.createElement('button');e.className='card wide';e.id='goResume';e.innerHTML='<span class="av" style="background:'+b.bg+'">'+(c.local?IMG('p_wK'):IMG('bot_'+b.id))+'</span><div><b></b><br><small></small></div>';
    e.querySelector('b').textContent=t('continue');e.querySelector('small').textContent=c.local?t('pp'):c.fen&&c.adv?t('st_'+c.adv):t('vsBot',botName(b));e.onclick=()=>{Game.start(c.local?null:b,c.color,{pgn:c.pgn,tc:c.tc,clk:c.clk,adv:c.adv,fen:c.fen,local:c.local});go('game')};$('goBots').before(e)}}
  loadPuzzles().then(()=>{const p=dailyPuzzle();const ch=new Chess(p.fen);uciMove(ch,p.moves[0]);const o=ch.turn()=='w'?'white':'black';
    if(!mini)mini=Chessground($('dailyMini'),{viewOnly:true,coordinates:false,animation:{enabled:false},drawable:{enabled:false}});mini.set({fen:ch.fen(),orientation:o})}).catch(()=>{})}
$('goBots').onclick=()=>{renderBots();go('bots')};
$('goDaily').onclick=()=>Puz.open('daily');$('goPuz').onclick=()=>go('ph');$('goRush').onclick=()=>Puz.open('rush');
$('goAnalysis').onclick=()=>{Rev.free();go('rev')};
$('goHop').onclick=()=>{S.hop=1;saveS();Ach.check(true);location.href='hop.html'};
$('goOnline').onclick=()=>Online.open();
$('goQuick').onclick=async()=>{await Online.open();if(cur=='online'&&Online.st=='idle'&&Online.db)Online.seek()};
$('goFriend').onclick=async()=>{await Online.open();if(cur=='online'&&Online.st=='idle'&&Online.db)Online.status('friend')};
$('goTwo').onclick=()=>$('ppGo').onclick();
$('goLearn').onclick=()=>{Learn.list();go('learn')};
$('goAch').onclick=()=>{Ach.render();go('ach')};
$('fbLnk').onclick=e=>{e.preventDefault();feedback()};
function feedback(){const sub=encodeURIComponent('ChessHop '+VERSION+' — '+t('feedback'));const body=encodeURIComponent('\n\n---\nChessHop '+VERSION+' · '+lang+' · '+(isNative?'android':'web'));
  info('💬',t('feedback'),t('feedbackT'),[{l:t('cancel')},{l:t('feedbackGo'),pri:1,f:()=>{location.href='mailto:azizsodiqov32@gmail.com?subject='+sub+'&body='+body}}])}
$('goProg').onclick=()=>go('prog');
$('ppGo').onclick=()=>{Game.start(null,'w',{local:1});go('game')};
function coachUi(){$('coachL').textContent=t('coach')+': '+t(coachOn?'on':'off');$('coachTg').classList.toggle('on',coachOn)}
$('coachTg').onclick=()=>{coachOn=!coachOn;store.set('cx_coach',coachOn);coachUi();toast(t(coachOn?'coachOnT':'coachOffT'))};
$('aboutLnk').onclick=e=>{e.preventDefault();info('@logo','ChessHop '+VERSION,t('aboutText'),[{l:t('feedback'),f:()=>feedback()},{l:t('source'),f:()=>open('https://github.com/azizsodiqov-creator/chesshop','_blank')},{l:t('privacy'),f:()=>open('https://azizsodiqov-creator.github.io/chess-hop/privacy.html','_blank')},{l:t('ok'),pri:1}])};

/* ---------- back button & exit ---------- */
const CapApp=isNative&&Cap.Plugins?Cap.Plugins.App:null;
const Exit={open(){$('mExit').hidden=false;Ads.mrec(true)},close(){if($('mExit').hidden)return;$('mExit').hidden=true;Ads.mrec(false)}};
$('exitNo').onclick=()=>Exit.close();$('exitYes').onclick=()=>{$('mExit').hidden=true;CapApp&&CapApp.exitApp()};
$('mExit').onclick=e=>{if(e.target.id=='mExit')Exit.close()};
if(CapApp)try{CapApp.addListener('backButton',()=>{
  if(!$('mExit').hidden){Exit.close();return}
  if(!$('mPromo').hidden){askPromo.cancel&&askPromo.cancel();return}
  if(!$('mProfile').hidden){$('mProfile').onclick({target:{id:'mProfile'}});return}
  for(const id of ['mInfo','mEnd'])if(!$(id).hidden){$(id).hidden=true;if(id=='mInfo'&&info.cancel){const f=info.cancel;info.cancel=null;f()}return}
  if(cur!='home'){history.length>1?history.back():show('home');return}
  Exit.open()})}catch(e){}

/* ---------- boot ---------- */
window.__live=Live;applyPieces();Ach.check(true);applyBoardTheme();applyLang();setTimeout(()=>Live.init(),800);history.replaceState({s:'home'},'','#home');show('home');
setTimeout(()=>Remind.plan(),3000);document.addEventListener('visibilitychange',()=>{if(document.hidden)Remind.plan()});
if(!store.get('cx_hello',0)){store.set('cx_hello',1);setTimeout(()=>info('@m_welcome',t('welcomeT'),t('welcomeD')),600)}
window.__cx={Hist,Prog,Remind,Tasks,Gym,Adv,Learn,Online,Ach,Game,Puz,Rush,Rev,eng,S,loadPuzzles,store};
})();
