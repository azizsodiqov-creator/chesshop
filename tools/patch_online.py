import sys
p=sys.argv[1]+'/index.html';s=open(p).read()
def R(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a,s.count(a));s=s.replace(a,b)
R('<script src="music.js"></script>','<script src="music.js"></script>\n<script src="online.js"></script>')
R("window.__main=()=>{\nconst $=id=>document.getElementById(id);","window.__main=()=>{\nconst $=id=>document.getElementById(id);\nlet ON={active:false};")
R("const activeWorld=()=>WD.get(trialRun||worldSel);","const activeWorld=()=>WD.get(ON.active?'classic':(trialRun||worldSel));")
R("function newBlock(prev){const lvl=","function newBlock(prev){if(!ON.active)return newBlock0(prev);const mr=Math.random,sc=score;Math.random=ON.rng(tileNo+1);score=tileNo*2;try{return newBlock0(prev)}finally{Math.random=mr;score=sc}}\nfunction newBlock0(prev){const lvl=")
R("function gameOver(){if(phase=='over')return;","function gameOver(){if(phase=='over'||phase=='menu'||phase=='spect')return;if(ON.active){ON.fell();return}")
R("blocks.push(newBlock(nb));if(blocks.length>8){dropBlock(blocks.shift());cur--}phase='ready';if(sx.slide)X.startSlide()}",
  "blocks.push(newBlock(nb));if(blocks.length>8){dropBlock(blocks.shift());cur--}phase='ready';if(sx.slide)X.startSlide();if(ON.active)ON.landed()}")
R("  X.tick(now);\n","  X.tick(now);if(ON.tick)ON.tick(now);\n")
R("function press(){if(phase!='ready'||paused)return;","function press(){if(phase!='ready'||paused)return;if(ON.active&&!ON.canPlay())return;")
R("async function toMenu(){cancelCharge();","async function toMenu(){if(ON.active){ON.quit();return}cancelCharge();")
R("function applyLang(){","function applyLang(){if(window.__chOnLang)setTimeout(window.__chOnLang);")
R("ecoRefresh();LB.submit();if(!$('lb').hidden)","ecoRefresh();LB.submit();if(ON.refresh)ON.refresh();if(!$('lb').hidden)")
# api + init
api='''
function onStartRace(){if(paused&&!adOpen())setPaused(false);document.body.classList.remove('inmenu');['menu','end','how','worlds','daily','statsS','lb','nickS'].forEach(id=>{const e=$(id);if(e)e.hidden=true});
  trialRun=null;lastSky='';playMusic();audio();try{reset()}catch(e){reportErr(e,'online reset')}phase='ready'}
function onRespawn(){const b=blocks[cur];combo=0;$('combo').textContent='';Object.assign(pl,{x:b.x,z:b.z,y:BH,vy:0,tip:0,wob:null,teet:null});clearTilt();spinG.rotation.z=0;jump=null;phase='ready'}
if(window.CHOnline&&!window.PG){try{ON=CHOnline({lang:()=>lang,nick:()=>nick,cc:()=>myCC,askNick:()=>{document.body.appendChild($('nickS'));openNick()},fbConfig:()=>FIREBASE,
  toast,sfx:n=>sfx(n,()=>tone(n=='unlock'?880:800,.08)),addCoins,flush:flushSave,store,startRace:onStartRace,respawn:onRespawn,
  freeze:()=>{cancelCharge();if(phase=='ready'||phase=='charge'||phase=='slide')phase='spect'},toMenu,score:()=>score,inter:async()=>{if(!noAds&&Date.now()-lastInter>60000){await Ads.interstitial();lastInter=Date.now();sinceAd=0}},testing:TESTING,onLang:cb=>{window.__chOnLang=cb}})}catch(e){reportErr(e,'online')}}
setMute(muted);reset();applyLang();menuRefresh();'''
R("\nsetMute(muted);reset();applyLang();menuRefresh();",api)
open(p,'w').write(s)
