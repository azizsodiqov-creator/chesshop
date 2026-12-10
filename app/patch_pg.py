"""Make the shared game code Playgama-Bridge aware (window.PG) and file-audio ready.
Runs on www/index.html; the mobile/artifact build keeps working with BR=null."""
P='/home/claude/chesshop/www/index.html'
s=open(P).read()
def R(a,b,cnt=1):
    global s
    assert a in s,'MISSING: '+a[:90]
    s=s.replace(a,b,cnt)

# ---- CSS ----
R("body.has-banner{--bn:56px}","body.has-banner{--bn:56px}\nbody.pg.has-banner{--bn:96px}\nbody.pg #banner{display:none!important}\n.onb{position:fixed;left:50%;bottom:calc(var(--bn) + max(92px,env(safe-area-inset-bottom) + 70px));width:64px;height:64px;margin-left:-32px;border-radius:50%;border:4px solid #2f5bff;pointer-events:none;opacity:0;transition:opacity .4s}\n.onb.on{opacity:1;animation:press 1.6s ease-in-out infinite}\n.onb::after{content:'';position:absolute;inset:14px;border-radius:50%;background:#2f5bff}\n@keyframes press{0%,100%{transform:scale(1)}45%,60%{transform:scale(.72)}}")
R('<div id="hint" data-t="hint"></div>','<div class="onb" id="onb"></div>\n<div id="hint" data-t="hint"></div>')

# ---- main becomes a function the boot script calls ----
R("<script>\n(()=>{\nconst $=id=>","<script>\nwindow.__main=()=>{\nconst $=id=>")
i=s.rfind("requestAnimationFrame(frame);\n})();\n</script>")
assert i>0
s=s[:i]+"requestAnimationFrame(frame);\n};\n</script>"+s[i+len("requestAnimationFrame(frame);\n})();\n</script>"):]

# ---- storage through Bridge in PG ----
R("const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};",
"""const PGS=window.__pg||null,BR=(window.PG&&PGS&&window.bridge)?window.bridge:null;
if(window.PG)document.body.classList.add('pg');
const memStore={};
const store=window.PG?{get(k,d){const c=PGS?PGS.cache:memStore;return c[k]==null?d:c[k]},set(k,v){if(PGS){PGS.cache[k]=v;PGS.dirty.add(k);PGS.schedule()}else memStore[k]=v}}
 :{get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const flushSave=()=>{if(PGS)PGS.flush()};""")

# ---- language from Bridge ----
R("let lang=store.get('ch_lang',null);\nif(!LANGS.includes(lang)){const n=(navigator.language||'en').slice(0,2);lang=n=='uz'?'uz':n=='ru'?'ru':'en'}",
"""let lang=window.PG?null:store.get('ch_lang',null);
if(!LANGS.includes(lang)){const n=((BR?BR.platform.language:navigator.language)||'en').slice(0,2).toLowerCase();lang=n=='uz'?'uz':n=='ru'?'ru':'en'}
const LANG_NAMES={uz:"O'zbekcha",ru:'Русский',en:'English'};""")
R("$('langLbl').textContent=lang.toUpperCase();","$('langLbl').textContent=LANG_NAMES[lang];")
R("$('langBtn').onclick=()=>{lang=LANGS[(LANGS.indexOf(lang)+1)%3];store.set('ch_lang',lang);applyLang()};",
  "$('langBtn').onclick=()=>{lang=LANGS[(LANGS.indexOf(lang)+1)%3];if(!window.PG)store.set('ch_lang',lang);sfx('click',()=>tone(800,.07));applyLang()};")
R('noAdsDone:"Reklamasiz ✓"','noAdsDone:"Reklama o\'chirilgan"')
R('noAdsDone:"Без рекламы ✓"','noAdsDone:"Реклама отключена"')
R('noAdsDone:"No ads ✓"','noAdsDone:"Ads removed"')

# ---- Ads via Bridge ----
R("const Ads={\n async init(){if(!AdMob)return;","""let interRes=null,rewRes=null,rewGot=false;
const REW=!BR||!!BR.advertisement.isRewardedSupported;
if(BR){const E=BR.EVENT_NAME;
  BR.advertisement.on(E.INTERSTITIAL_STATE_CHANGED,st=>{if((st=='closed'||st=='failed')&&interRes){const r=interRes;interRes=null;r(true)}});
  BR.advertisement.on(E.REWARDED_STATE_CHANGED,st=>{if(st=='rewarded')rewGot=true;if((st=='closed'||st=='failed')&&rewRes){const r=rewRes;rewRes=null;setTimeout(()=>r(rewGot),50)}});
  BR.advertisement.on(E.BANNER_STATE_CHANGED,st=>{document.body.classList.toggle('has-banner',st=='shown');resize&&resize()})}
const Ads={
 async init(){if(BR||!AdMob)return;""")
R(" async banner(on){document.body.classList.toggle('has-banner',on);resize&&resize();",
  " async banner(on){if(window.PG){if(!BR||!BR.advertisement.isBannerSupported)return;try{on&&!noAds?BR.advertisement.showBanner('bottom','menu'):BR.advertisement.hideBanner()}catch(e){}return}\n   document.body.classList.toggle('has-banner',on);resize&&resize();")
R(" async interstitial(){if(AdMob)"," async interstitial(){if(window.PG){if(!BR||noAds||!BR.advertisement.isInterstitialSupported)return true;return new Promise(res=>{interRes=res;try{BR.advertisement.showInterstitial('game_over')}catch(e){interRes=null;res(true);return}\n     setTimeout(()=>{const st=BR.advertisement.interstitialState;if(interRes&&st!='loading'&&st!='opened'){interRes=null;res(true)}},1500)})}\n   if(AdMob)")
R(" async rewarded(){if(AdMob)"," async rewarded(pl='revive'){if(window.PG){if(!BR||!REW)return false;return new Promise(res=>{rewGot=false;rewRes=res;try{BR.advertisement.showRewarded(pl)}catch(e){rewRes=null;res(false)}})}\n   if(AdMob)")

# ---- Payments via Bridge ----
R(" init(){const C=window.CdvPurchase;if(!isNative||!C)return;",
  """ pg:false,
 init(){if(window.PG){if(!BR||!BR.payments.isSupported){['noAdsBtn','allBtn','restore'].forEach(id=>{const e=$(id);if(e)e.hidden=true});this.off=true;return}
   this.pg=true;$('buyTest').hidden=true;
   BR.payments.getCatalog().then(items=>{(items||[]).forEach(i=>{if(i&&i.id&&i.price)this.prices[i.id]=String(i.price)})}).catch(()=>{});
   this.sync(false);return}
   const C=window.CdvPurchase;if(!isNative||!C)return;""")
R(" async buy(pid=PRODUCT_ID){"," sync(show){if(!this.pg)return Promise.resolve();return BR.payments.getPurchases().then(ps=>{let n=0;(ps||[]).forEach(p=>{const id=p&&(p.id||p.productID||p.productId);if(id==PRODUCT_ID){grantNoAds();n++}if(id==PRODUCT_ALL){window.__grantAll&&__grantAll();n++}});if(show)toast(n?t('restored'):t('noRestore'))}).catch(()=>{if(show)toast(t('noRestore'))})},\n async buy(pid=PRODUCT_ID){if(this.pg){try{await BR.payments.purchase(pid);pid==PRODUCT_ALL?(window.__grantAll&&__grantAll()):grantNoAds();flushSave()}catch(e){}return}")
R(" async restore(){"," async restore(){if(this.pg)return this.sync(true);")
R("function grantNoAds(){if(noAds)return;noAds=true;store.set('ch_noads',true);Ads.banner(false);applyLang();$('buy').hidden=true;tone(990,.2,'sine',.1)}",
  "function grantNoAds(){if(noAds)return;noAds=true;store.set('ch_noads',true);Ads.banner(false);applyLang();$('buy').hidden=true;sfx('unlock',()=>tone(990,.2,'sine',.1))}")

# ---- audio: platform mute/pause + audio files ----
R("function audio(){if(muted)return null;try{ac=ac||new AudioContext();if(ac.state=='suspended')ac.resume()}catch(e){ac=null}return ac}",
"""function getAC(){try{ac=ac||new AudioContext();if(ac.state=='suspended'&&!audioHeld())ac.resume()}catch(e){ac=null}return ac}
function audio(){if(muted)return null;return getAC()}
let platformMuted=BR?!BR.platform.isAudioEnabled:false,paused=false,pauseStart=0;
const audioHeld=()=>platformMuted||paused||document.hidden;
function applyAudio(){if(!ac)return;try{audioHeld()?ac.suspend():ac.resume()}catch(e){}}
/* recorded audio files (audio/*.mp3); synth sounds are only a fallback when a file is missing */
const AUD={buf:{},has(k){return !!this.buf[k]},
  NAMES:['jump','land','perfect','coin','bonus','fall','wobble','click','unlock','charge','piano','music_classic','music_fruits','music_numbers','music_countries','music_uzbek','music_space','music_newyear','music_navruz','music_party'],
  async load(){const a=getAC();if(!a)return;await Promise.all(this.NAMES.map(async n=>{try{const r=await fetch('audio/'+n+'.mp3');if(!r.ok)return;const ab=await r.arrayBuffer();this.buf[n]=await new Promise((ok,no)=>a.decodeAudioData(ab,ok,no))}catch(e){}}));if(window.__onAudioLoaded)__onAudioLoaded()}};
let sfxGain=null;
function playBuf(name,rate=1,vol=.9){const a=getAC();if(!a||!AUD.buf[name])return null;if(!sfxGain){sfxGain=a.createGain();sfxGain.gain.value=vol;sfxGain.connect(a.destination)}const s=a.createBufferSource();s.buffer=AUD.buf[name];s.playbackRate.value=rate;s.connect(sfxGain);s.start();return s}
function sfx(name,fb,rate=1){if(muted)return;if(AUD.has(name))playBuf(name,rate);else if(fb)fb()}""")
R("function chargeSound(on){if(osc){try{osc.stop()}catch(e){}osc=null}if(!on)return;const a=audio();if(!a)return;",
  "function chargeSound(on){if(osc){try{osc.stop()}catch(e){}osc=null}if(!on)return;const a=audio();if(!a)return;if(AUD.has('charge')){osc=playBuf('charge');return}")

# ---- sound call sites ----
R("pl.yaw=Math.atan2(-dz,dx);phase='jump';stats.j++;tone(520,.08)}","pl.yaw=Math.atan2(-dz,dx);phase='jump';stats.j++;sfx('jump',()=>tone(520,.08))}")
R("ring(nb);tone(660+combo*90,.25,'sine',.14);buzz(25)}else{combo=0;tone(330,.12);buzz(10)}",
  "ring(nb);sfx('perfect',()=>tone(660+combo*90,.25,'sine',.14),1+Math.min(combo-1,6)*.06);buzz(25)}else{combo=0;sfx('land',()=>tone(330,.12));buzz(10)}")
R("if(wl.pts||wl.mult)setTimeout(()=>tone(990,.2,'sine',.1),120);","if(wl.pts||wl.mult)setTimeout(()=>sfx('bonus',()=>tone(990,.2,'sine',.1)),120);")
R("if(wl.note&&!muted)music.pianoNote(pianoIdx++);","if(wl.note&&!muted){if(AUD.has('piano')){const PT=[0,2,4,7,9,12,9,7,4,2,0,4,7,12,7,4];playBuf('piano',Math.pow(2,PT[pianoIdx++%PT.length]/12))}else music.pianoNote(pianoIdx++)}")
R("setTimeout(()=>tone(1320,.12,'sine',.08),60)","setTimeout(()=>sfx('coin',()=>tone(1320,.12,'sine',.08)),60)")
R("else if(on(blocks[cur],x,z)){near(ec);phase='ready';tone(300,.08);","else if(on(blocks[cur],x,z)){near(ec);phase='ready';sfx('land',()=>tone(300,.08));")
R("else{phase='fall';pl.vy=0;tone(140,.4,'sawtooth',.07);","else{phase='fall';pl.vy=0;sfx('fall',()=>tone(140,.4,'sawtooth',.07));")
R("tone(260,.1);setTimeout(()=>tone(230,.1),220);setTimeout(()=>tone(200,.1),440)}","sfx('wobble',()=>{tone(260,.1);setTimeout(()=>tone(230,.1),220);setTimeout(()=>tone(200,.1),440)})}")
R("te.done=true;tone(140,.35,'sawtooth',.07);","te.done=true;sfx('fall',()=>tone(140,.35,'sawtooth',.07));")
R("phase='ready';tone(880,.2,'sine',.1)}","phase='ready';sfx('unlock',()=>tone(880,.2,'sine',.1))}")
R("viewIdx=(viewIdx+d+PIECES.length)%PIECES.length;tone(620,.06);","viewIdx=(viewIdx+d+PIECES.length)%PIECES.length;sfx('click',()=>tone(620,.06));")
s=s.replace("tone(800,.07);","sfx('click',()=>tone(800,.07));")
s=s.replace("tone(990,.2,'sine',.1);renderWorlds()","sfx('unlock',()=>tone(990,.2,'sine',.1));renderWorlds()")
s=s.replace("toast(t('coinGot',dailyPending.amt*mult));tone(990,.2,'sine',.1);","toast(t('coinGot',dailyPending.amt*mult));sfx('unlock',()=>tone(990,.2,'sine',.1));")
s=s.replace("if(p.need>best){tone(180,.12);return}","if(p.need>best){sfx('click',()=>tone(180,.12));return}")
s=s.replace("toast(t('notEnough'));tone(180,.12);return","toast(t('notEnough'));sfx('click',()=>tone(180,.12));return")

# ---- music: files first, synth fallback ----
R("function playMusic(){if(!musicOn||!musicStarted)return;const id=activeWorld().music;if(music.current!==id||!id)music.play(id)}",
"""const MF={src:null,cur:null,gain:null,
  play(id){const key=id&&AUD.has('music_'+id)?'music_'+id:(id&&AUD.has('music_classic')?'music_classic':null);if(!key)return false;if(this.cur==key&&this.src)return true;this.stop();
    const a=getAC();if(!a)return false;if(!this.gain){this.gain=a.createGain();this.gain.gain.value=.5;this.gain.connect(a.destination)}const s=a.createBufferSource();s.buffer=AUD.buf[key];s.loop=true;s.connect(this.gain);s.start();this.src=s;this.cur=key;return true},
  stop(){try{this.src&&this.src.stop()}catch(e){}this.src=null;this.cur=null}};
function playMusic(){if(!musicOn||!musicStarted)return;const id=activeWorld().music;
  if(MF.play(id)){music.stop();music.current='file:'+id;return}MF.stop();if(music.current!==id||!id)music.play(id)}
window.__onAudioLoaded=()=>{music.current=undefined;MF.cur=null;playMusic()};""")
R("if(!v)music.stop();else{music.current=undefined;playMusic()}}","if(!v){music.stop();MF.stop()}else{music.current=undefined;playMusic()}}")

# ---- pause handling ----
R("function frame(now){\n  const b=blocks[cur];","""function setPaused(p){if(p==paused)return;paused=p;const now=performance.now();
  if(p){pauseStart=now;cancelCharge()}else{const d=now-pauseStart;if(jump)jump.t0+=d;if(pl.teet)pl.teet.t0+=d;if(pl.wob)pl.wob.t0+=d;blocks.forEach(b=>{if(b.hit)b.hit+=d;b.born+=d})}applyAudio()}
if(BR){BR.platform.on(BR.EVENT_NAME.AUDIO_STATE_CHANGED,en=>{platformMuted=!en;applyAudio()});BR.platform.on(BR.EVENT_NAME.PAUSE_STATE_CHANGED,p=>setPaused(!!p))}
function frame(now){
  if(paused){renderer.render(scene,cam);requestAnimationFrame(frame);return}
  const b=blocks[cur];""")
R("document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCharge();try{ac&&ac.suspend()}catch(e){}}else{try{ac&&ac.resume()}catch(e){}}});",
  "document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCharge();flushSave()}applyAudio()});")

# ---- flow: interstitial at natural pauses, banner only on idle screens, saving ----
R("function start(){trialRun=trialPending;","function start(){if(window.PG)Ads.banner(false);$('onb').classList.toggle('on',games<3);trialRun=trialPending;")
R("async function again(){if(!noAds&&sinceAd>=3&&Date.now()-lastInter>45000){$('end').hidden=true;await Ads.interstitial();lastInter=Date.now();sinceAd=0}start()}",
  "async function again(){if(window.PG){$('end').hidden=true;await Ads.interstitial();start();return}if(!noAds&&sinceAd>=3&&Date.now()-lastInter>45000){$('end').hidden=true;await Ads.interstitial();lastInter=Date.now();sinceAd=0}start()}")
R("function toMenu(){cancelCharge();$('end').hidden=true;","async function toMenu(){cancelCharge();const fromEnd=!$('end').hidden;$('end').hidden=true;if(window.PG){if(fromEnd)await Ads.interstitial();Ads.banner(true);if(phase!='over'&&phase!='menu'&&BR)BR.platform.sendMessage('level_paused')}")
R("function press(){if(phase!='ready')return;","function press(){if(phase!='ready'||paused)return;$('onb').classList.remove('on');")
R("$('cont').hidden=revived||score==0;$('end').hidden=false;$('again').focus();recordRun()}",
  "$('cont').hidden=revived||score==0||!REW;$('end').hidden=false;$('again').focus();recordRun();if(window.PG){Ads.banner(true);if(BR)BR.platform.sendMessage('level_failed')}}")
R("function recordRun(){","function recordRun(){setTimeout(flushSave,0);")

# ---- leaderboard through Bridge in PG ----
R("const LB={kind:null,db:null,uid:null,ready:false,busy:Promise.resolve(),\n  async init(){",
  "const LB={kind:null,db:null,uid:null,ready:false,busy:Promise.resolve(),\n  async init(){if(window.PG){const ty=BR?BR.leaderboards.type:'not_available';this.kind='bridge:'+ty;this.ready=ty=='in_game';$('lbBtn').hidden=!(ty=='in_game'||ty=='native_popup');['lbTabs','lbEdit'].forEach(id=>$(id).hidden=true);return}\n    ")
R("  submit(){if(!this.ready||!nick||best<=0)return;","  submit(){if(window.PG){if(BR&&best>0&&this.kind!='bridge:not_available')BR.leaderboards.setScore('best',best).catch(()=>{});return}\n    if(!this.ready||!nick||best<=0)return;")
R("  async top(){if(this.kind=='firebase')","  async top(){if(window.PG){const es=await BR.leaderboards.getEntries('best');return (es||[]).map(e=>({id:String(e.id),nick:String(e.name||'?').slice(0,16),cc:'',best:Math.floor(+e.score||0),rank:e.rank}))}\n    if(this.kind=='firebase')")
R("function openLB(){","function openLB(){if(window.PG&&LB.kind=='bridge:native_popup'){BR.leaderboards.showNativePopup('best').catch(()=>{});return}")
R("function row(rank,cc,name,sub,score,me){const li=document.createElement('li');if(me)li.className='me';\n  const r=document.createElement('span');r.className='rk';r.textContent=rank;const im=document.createElement('img');im.alt='';im.src=flagURL(cc);",
  "function row(rank,cc,name,sub,score,me){const li=document.createElement('li');if(me)li.className='me';\n  const r=document.createElement('span');r.className='rk';r.textContent=rank;const im=document.createElement('img');im.alt='';if(cc)im.src=flagURL(cc);else im.style.visibility='hidden';")

# ---- rewarded UI hidden when unsupported; placements ----
R("btn('ad',t('tryAd'),async()=>{const ok=await Ads.rewarded();","if(REW)btn('ad',t('tryAd'),async()=>{const ok=await Ads.rewarded('try_world');")
R("$('dDouble').onclick=async()=>{const ok=await Ads.rewarded();","$('dDouble').hidden=!REW;$('dDouble').onclick=async()=>{const ok=await Ads.rewarded('double_gift');")
R("function claimDaily(mult){if(!dailyPending)return;addCoins(dailyPending.amt*mult);store.set('ch_daily',{d:dailyPending.today,s:dailyPending.s});",
  "function claimDaily(mult){if(!dailyPending)return;addCoins(dailyPending.amt*mult);store.set('ch_daily',{d:dailyPending.today,s:dailyPending.s});flushSave();")

# ---- first session: onboarding instead of auto rules dialog; game_ready ----
R("if(!store.get('ch_howSeen',false))$('how').hidden=false;else checkDaily();","checkDaily();")
R("Ads.init().then(()=>Ads.banner(!noAds));Shop.init();","Ads.init().then(()=>Ads.banner(!noAds));Shop.init();AUD.load();\nif(BR){if(BR.advertisement.interstitialState=='opened')setPaused(true);requestAnimationFrame(()=>requestAnimationFrame(()=>BR.platform.sendMessage('game_ready')))}")
R("function start(){if(window.PG)Ads.banner(false);","function start(){if(BR)BR.platform.sendMessage('level_started');if(window.PG)Ads.banner(false);")

# ---- boot script ----
R("</script>\n</body>","""</script>
<script>
(function(){
  if(!window.PG||!window.bridge){window.__main();return}
  var KEYS=['ch_best','ch_mute','ch_piece','ch_skin','ch_noads','ch_games','ch_howSeen','ch_coins','ch_st','ch_world','ch_owned','ch_daily','ch_music','ch_nick','ch_cc'];
  function makeStore(cache){var pg={cache:cache,dirty:new Set(),timer:null,busy:false,
    schedule:function(){clearTimeout(pg.timer);pg.timer=setTimeout(pg.flush,1500)},
    flush:function(){clearTimeout(pg.timer);if(!pg.dirty.size)return;var ks=Array.from(pg.dirty);pg.dirty.clear();
      bridge.storage.set(ks,ks.map(function(k){return JSON.stringify(pg.cache[k])})).catch(function(){ks.forEach(function(k){pg.dirty.add(k)})})}};return pg}
  bridge.initialize().then(function(){
    return bridge.storage.get(KEYS).then(function(vals){var c={};KEYS.forEach(function(k,i){var v=vals&&vals[i];if(v!=null&&v!==''){try{c[k]=typeof v=='string'?JSON.parse(v):v}catch(e){c[k]=v}}});return c}).catch(function(){return {}})
  }).then(function(cache){window.__pg=makeStore(cache);window.__main()}).catch(function(){window.__main()});
})();
</script>
</body>""")
open(P,'w').write(s)
print('ok',len(s))
