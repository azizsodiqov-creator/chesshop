/* ================= ECONOMY, WORLDS, DAILY, STATS, RANKING, MUSIC ================= */
let coins=store.get('ch_coins',0);
let st=store.get('ch_st',{hops:0,centers:0,streak:0,earned:0,wb:{}});
const wName=id=>{const w=WD.get(id);return 'w_'+(w.id=='holiday'?w.season:w.id)};
const wDesc=id=>{const w=WD.get(id);return 'd_'+(w.id=='holiday'?w.season:w.id)};
function addCoins(n){coins+=n;if(n>0){st.earned+=n;store.set('ch_st',st)}store.set('ch_coins',coins);ecoRefresh()}
function ecoRefresh(){['coinHud','coinMenu','coinW'].forEach(id=>{const e=$(id);if(e)e.textContent=coins});
  const w=WD.get(worldSel);$('worldName').textContent=t(wName(w.id));$('worldSw').style.background=w.sw;
  $('lbEdit').textContent=nick?t('editNick',nick+' · '+ccName(myCC)):t('setNick')}
window.__ecoRefresh=ecoRefresh;

/* music (original, generated in music.js) */
const music=CHMusic(()=>{try{ac=ac||new AudioContext();if(ac.state=='suspended')ac.resume()}catch(e){ac=null}return ac});
let musicOn=store.get('ch_music',true),musicStarted=false;
function playMusic(){if(!musicOn||!musicStarted)return;const id=activeWorld().music;if(music.current!==id||!id)music.play(id)}
function setMusic(v){musicOn=v;store.set('ch_music',v);$('musBtn').classList.toggle('done',!v);if(!v)music.stop();else{music.current=undefined;playMusic()}}
addEventListener('pointerdown',()=>{if(!musicStarted){musicStarted=true;playMusic()}},{capture:true});

/* decorations behind the scene */
const REGISTAN='<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" fill="rgba(31,74,110,.22)"><path d="M0 300V250h1200v50z"/>'+
 [[110,0],[480,1],[850,0]].map(([x,big])=>{const w=big?240:200,h=big?190:160;return `<rect x="${x}" y="${300-h}" width="${w}" height="${h}"/><rect x="${x+w*.3}" y="${300-h-40}" width="${w*.4}" height="${h+40}"/><path d="M${x+w*.38} 300v-${h*.55}a${w*.12} ${w*.12} 0 0 1 ${w*.24} 0v${h*.55}z" fill="rgba(255,255,255,.35)"/><rect x="${x-14}" y="${300-h-70}" width="14" height="${h+70}"/><rect x="${x+w}" y="${300-h-70}" width="14" height="${h+70}"/><circle cx="${x+w*.5}" cy="${300-h-40}" r="${w*.17}"/>`}).join('')+'</svg>';
function setDeco(w){const d=$('deco');d.className=w.deco||'';d.innerHTML=w.deco=='registan'?REGISTAN:''}

/* worlds screen */
function openWorlds(){renderWorlds();$('worlds').hidden=false}
function renderWorlds(){const g=$('wgrid');g.innerHTML='';
  for(const w of WD.list){const own=owned.includes(w.id),sel=w.id==worldSel;const c=document.createElement('div');c.className='wcard'+(sel?' sel':'');
    const sw=document.createElement('i');sw.className='wsw';sw.style.background=w.sw;c.appendChild(sw);
    if(w.id=='holiday'){const f=document.createElement('span');f.className='tagfree';f.textContent=t('free');c.appendChild(f)}
    const b=document.createElement('b');b.textContent=t(wName(w.id));c.appendChild(b);
    const sm=document.createElement('small');sm.textContent=t(wDesc(w.id));c.appendChild(sm);
    const btn=(cls,html,fn,dis)=>{const x=document.createElement('button');x.className='btn '+cls;x.innerHTML=html;x.disabled=!!dis;x.onclick=fn;c.appendChild(x)};
    if(own)btn(sel?'ghost':'pri',sel?t('selected'):t('select'),()=>{worldSel=w.id;store.set('ch_world',worldSel);tone(800,.07);renderWorlds();ecoRefresh();lastSky='';if(phase=='menu')playMusic()},sel);
    else{btn('pri',`${t('unlockBtn')} · <i class="coin"></i> ${w.cost}`,()=>{if(coins<w.cost){toast(t('notEnough'));tone(180,.12);return}addCoins(-w.cost);owned.push(w.id);store.set('ch_owned',owned);worldSel=w.id;store.set('ch_world',worldSel);toast(t('unlockedW',t(wName(w.id))));tone(990,.2,'sine',.1);renderWorlds();ecoRefresh();lastSky='';playMusic()});
      btn('ad',t('tryAd'),async()=>{const ok=await Ads.rewarded();if(!ok){toast(t('adFail'));return}trialPending=w.id;$('worlds').hidden=true;start()})}
    g.appendChild(c)}
  const all=WD.list.every(w=>owned.includes(w.id));$('allBtn').hidden=all;$('allBtn').textContent=t('allW')+' · '+Shop.prices.all_worlds}
window.__grantAll=()=>{owned=WD.list.map(w=>w.id);store.set('ch_owned',owned);$('buy').hidden=true;toast(t('restored'));if(!$('worlds').hidden)renderWorlds()};
let buyPid=PRODUCT_ID;
function openBuy(pid){buyPid=pid;const all=pid==PRODUCT_ALL;$('buyT').textContent=all?t('allW'):t('buyT');$('buyD').textContent=all?t('allWD'):t('buyD');$('price').textContent=Shop.prices[pid];$('buy').hidden=false}
$('worldBtn').onclick=openWorlds;$('wClose').onclick=()=>{$('worlds').hidden=true;menuRefresh()};$('allBtn').onclick=()=>openBuy(PRODUCT_ALL);

/* daily gift */
const DAILY=[5,10,15,20,25,30,50];
const dayStr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
let dailyPending=null;
function checkDaily(){const today=dayStr(new Date()),y=new Date();y.setDate(y.getDate()-1);const rec=store.get('ch_daily',{d:'',s:0});if(rec.d==today)return;
  const s=rec.d==dayStr(y)?(rec.s%7)+1:1;dailyPending={today,s,amt:DAILY[s-1]};
  $('days').innerHTML='';DAILY.forEach((a,i)=>{const d=document.createElement('div');d.className=i+1==s?'now':i+1<s?'done':'';const n=document.createElement('span');n.textContent=t('dayN',i+1);const b=document.createElement('b');b.textContent=a;d.append(n,b);$('days').appendChild(d)});
  $('dTake').textContent=t('take',dailyPending.amt);$('daily').hidden=false}
function claimDaily(mult){if(!dailyPending)return;addCoins(dailyPending.amt*mult);store.set('ch_daily',{d:dailyPending.today,s:dailyPending.s});toast(t('coinGot',dailyPending.amt*mult));tone(990,.2,'sine',.1);dailyPending=null;$('daily').hidden=true}
$('dTake').onclick=()=>claimDaily(1);$('dDouble').onclick=async()=>{const ok=await Ads.rewarded();if(ok)claimDaily(2);else toast(t('adFail'))};

/* stats */
function recordRun(){const wid=trialRun||worldSel;st.hops+=stats.j;st.centers+=stats.c;st.streak=Math.max(st.streak,stats.m);st.wb[wid]=Math.max(st.wb[wid]||0,score);store.set('ch_st',st);LB.submit()}
function openStats(){const cells=[[games,'sGames'],[best,'sBest'],[st.hops,'sHops'],[st.centers,'sCenters'],[st.streak,'sStreak'],[st.earned,'sCoins']];
  $('sgrid').innerHTML='';cells.forEach(([v,k])=>{const d=document.createElement('div');const b=document.createElement('b');b.textContent=v;const s=document.createElement('span');s.textContent=t(k);d.append(b,s);$('sgrid').appendChild(d)});
  $('wbest').innerHTML='';WD.list.forEach(w=>{const li=document.createElement('li');const i=document.createElement('i');i.style.background=w.sw;const n=document.createElement('span');n.textContent=t(wName(w.id));const b=document.createElement('b');b.textContent=st.wb[w.id]||0;li.append(i,n,b);$('wbest').appendChild(li)});
  $('statsS').hidden=false}
$('statBtn').onclick=openStats;$('stClose').onclick=()=>$('statsS').hidden=true;

/* ranking: shared database when this page offers one */
let nick=store.get('ch_nick','');
const flagCache={};
function flagURL(cc){if(flagCache[cc])return flagCache[cc];const c=document.createElement('canvas');c.width=60;c.height=40;CH_FLAGS.draw(c.getContext('2d'),cc,60,40);return flagCache[cc]=c.toDataURL()}
function ccName(cc){try{return new Intl.DisplayNames([lang],{type:'region'}).of(cc)||cc}catch(e){return cc}}
const LB={db:null,uid:null,ready:false,busy:Promise.resolve(),
  async init(){try{if(!window.claude||!claude.use)return;const [db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;this.db=db;this.uid=id;this.ready=true;if(!$('lb').hidden)renderLB()}catch(e){}},
  submit(){if(!this.ready||!nick||best<=0)return;const doc={nick:nick.slice(0,16),cc:CH_FLAGS.list.includes(myCC)?myCC:'UZ',best,games,t:Date.now()};
    this.busy=this.busy.then(()=>this.db.collection('scores').doc(this.uid).set(doc)).catch(()=>{})},
  async top(){const s=await this.db.collection('scores').orderBy('best','desc').limit(500).get();return s.docs.filter(d=>d.exists).map(d=>{const v=d.data()||{};return{id:d.id,nick:String(v.nick||'?').slice(0,16),cc:CH_FLAGS.list.includes(v.cc)?v.cc:'UZ',best:Math.max(0,Math.floor(+v.best||0))}})}};
let lbTab='world';
function row(rank,cc,name,sub,score,me){const li=document.createElement('li');if(me)li.className='me';
  const r=document.createElement('span');r.className='rk';r.textContent=rank;const im=document.createElement('img');im.alt='';im.src=flagURL(cc);
  const n=document.createElement('span');n.className='nm';n.textContent=name;if(sub){const s=document.createElement('span');s.className='sub';s.textContent=sub;n.appendChild(s)}
  const sc=document.createElement('span');sc.className='sc';sc.textContent=score;li.append(r,im,n,sc);return li}
async function renderLB(){const list=$('lbList'),note=$('lbNote');list.innerHTML='';
  document.querySelectorAll('#lbTabs button').forEach(b=>b.classList.toggle('on',b.dataset.k==lbTab));
  if(!LB.ready){note.textContent=t('lbOff');list.appendChild(row(1,myCC,nick||'—','',best,true));return}
  note.textContent=t('lbLoad');let rows;
  const timer=setTimeout(()=>{if(note.textContent==t('lbLoad'))note.textContent=t('lbErr')},10000);
  try{rows=await LB.top()}catch(e){clearTimeout(timer);note.textContent=t('lbErr');return}clearTimeout(timer);note.textContent='';
  if(lbTab=='countries'){const agg={};rows.forEach(r=>{const a=agg[r.cc]||(agg[r.cc]={cc:r.cc,sum:0,n:0});a.sum+=r.best;a.n++});
    const arr=Object.values(agg).sort((a,b)=>b.sum-a.sum);if(!arr.length)note.textContent=t('lbEmpty');
    arr.slice(0,50).forEach((a,i)=>list.appendChild(row(i+1,a.cc,ccName(a.cc),t('players',a.n),a.sum,a.cc==myCC)));return}
  const sel=lbTab=='mine'?rows.filter(r=>r.cc==myCC):rows;if(!sel.length)note.textContent=t('lbEmpty');
  sel.slice(0,100).forEach((r,i)=>list.appendChild(row(i+1,r.cc,r.nick,'',r.best,r.id==LB.uid)));
  const me=sel.findIndex(r=>r.id==LB.uid);if(me>=0)note.textContent=t('yourRank',me+1)}
function openLB(){ecoRefresh();$('lb').hidden=false;renderLB()}
$('lbBtn').onclick=openLB;$('lbClose').onclick=()=>$('lb').hidden=true;
$('lbTabs').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;lbTab=b.dataset.k;renderLB()});
function openNick(){$('nickIn').value=nick;const sel=$('ccIn');sel.innerHTML='';CH_FLAGS.list.map(c=>[c,ccName(c)]).sort((a,b)=>a[1].localeCompare(b[1])).forEach(([c,n])=>{const o=document.createElement('option');o.value=c;o.textContent=n;sel.appendChild(o)});sel.value=CH_FLAGS.list.includes(myCC)?myCC:'UZ';$('nickS').hidden=false;$('nickIn').focus()}
$('lbEdit').onclick=openNick;$('nickNo').onclick=()=>$('nickS').hidden=true;
$('nickOk').onclick=()=>{const v=$('nickIn').value.replace(/[<>]/g,'').trim().slice(0,16);if(!v){$('nickIn').focus();return}nick=v;myCC=$('ccIn').value;store.set('ch_nick',nick);store.set('ch_cc',myCC);$('nickS').hidden=true;ecoRefresh();LB.submit();if(!$('lb').hidden)setTimeout(renderLB,600)};
$('musBtn').onclick=()=>setMusic(!musicOn);
setMusic(musicOn);ecoRefresh();
