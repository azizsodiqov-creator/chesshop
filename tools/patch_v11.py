#!/usr/bin/env python3
"""Chess Hop 1.1: stricter economy, special tiles (gold / gift / ice), moving tiles,
fire mode, daily missions, x2 run coins for a rewarded ad. Usage: patch_v11.py <www dir>"""
import sys, os

www = sys.argv[1]
IDX = os.path.join(www, 'index.html')
WLD = os.path.join(www, 'worlds.js')
s = open(IDX, encoding='utf-8').read()
w = open(WLD, encoding='utf-8').read()


def rep(src, old, new, name):
    n = src.count(old)
    if n != 1:
        raise SystemExit(f'{name}: expected 1 match, found {n}')
    return src.replace(old, new)


# ---------- world prices (about 10x) ----------
for wid, old, new in [('fruits', 20, 150), ('numbers', 20, 200), ('countries', 40, 350),
                      ('piano', 40, 450), ('uzbek', 60, 650), ('space', 80, 900)]:
    w = rep(w, f"{{id:'{wid}',cost:{old},", f"{{id:'{wid}',cost:{new},", 'cost ' + wid)

# ---------- daily gift ----------
s = rep(s, 'const DAILY=[5,10,15,20,25,30,50];', 'const DAILY=[20,30,40,50,60,80,150];', 'daily')

# ---------- CSS ----------
CSS = r'''
.tool{position:relative}.tool .dot{position:absolute;top:6px;right:12px;width:11px;height:11px;border-radius:50%;background:var(--coral);box-shadow:0 0 0 2px #fff}
.mlist{display:grid;gap:10px;margin:14px 0 16px;text-align:left}
.mrow{background:var(--soft);border-radius:16px;padding:10px 12px;display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center}
.mrow p{margin:0;font-weight:700;font-size:15px;line-height:1.25}.mrow small{color:var(--muted);font-weight:700;font-size:12.5px}
.mrow .btn{min-height:42px;font-size:14.5px;padding:0 12px;grid-row:1/4;grid-column:2;border-radius:14px}
.mrow .btn.pri{box-shadow:0 3px 0 var(--brand-d)}.mrow .btn.got{background:transparent;color:var(--muted);box-shadow:none}
.mrow.done{outline:2px solid var(--sun)}
.mnote{color:var(--muted);font-size:13px;margin:0}
#score.fire{color:#ff6a00;text-shadow:0 0 16px #ffb347,0 2px 0 #fff}
#combo.fire{background:linear-gradient(90deg,#ff6a00,#ffb800);color:#fff}
.btn.ad.sm{min-height:46px;font-size:16.5px;box-shadow:0 4px 0 #d1a90f}
#menu .tools{gap:6px}#menu .tool{min-height:50px;padding:4px 8px;font-size:12.5px}#menu .tool svg{width:20px;height:20px}
'''
s = rep(s, '[hidden]{display:none!important}', '[hidden]{display:none!important}' + CSS, 'css')

# ---------- HTML: missions tool button, missions screen, x2 coins, rules ----------
MISS_BTN = ('    <button class="tool" id="missBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
            'stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/>'
            '<path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/></svg><span data-t="miss"></span><i class="dot" id="missDot" hidden></i></button>\n')
s = rep(s, '    <button class="tool" id="statBtn">', MISS_BTN + '    <button class="tool" id="statBtn">', 'missBtn')

DBL = ('\n    <button class="btn ad sm" id="dbl" hidden><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm6 3v6l5-3z"/></svg>'
       '<span><span id="dblT"></span> <small data-t="contSub"></small></span></button>')
s = rep(s, '<small data-t="contSub"></small></span></button>\n    <button class="btn pri" id="again"',
        '<small data-t="contSub"></small></span></button>' + DBL + '\n    <button class="btn pri" id="again"', 'dbl')

RULES = ('\n    <li><i style="background:#ffc928">$</i><span data-t="how6"></span></li>'
         '\n    <li><i style="background:#ffb4c0">?</i><span data-t="how9"></span></li>'
         '\n    <li><i style="background:#bfeaff">~</i><span data-t="how10"></span></li>'
         '\n    <li><i style="background:#c4b5ff">&harr;</i><span data-t="how7"></span></li>'
         '\n    <li><i style="background:#ff9a3c;color:#fff">x2</i><span data-t="how8"></span></li>')
s = rep(s, '<span data-t="how5"></span></li>', '<span data-t="how5"></span></li>' + RULES, 'rules')

MISS_SCREEN = '''
<!-- DAILY MISSIONS -->
<div class="screen dim" id="miss" hidden><div class="card">
  <div class="head"><h2 data-t="missT"></h2><button class="x" id="missClose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="mlist" id="mlist"></div>
  <p class="mnote" data-t="mNew"></p>
</div></div>
'''
s = rep(s, '\n<!-- HOW TO -->', MISS_SCREEN + '\n<!-- HOW TO -->', 'missScreen')

# ---------- texts ----------
L3 = r'''const L3={
uz:{miss:"Vazifalar",missT:"Kunlik vazifalar",mClaim:"Olish +{n}",mGot:"Olindi",mDone:"Vazifa bajarildi!",mNew:"Har kuni yangi vazifalar beriladi",
 m_score:"Bir o'yinda {n} ochko to'pla",m_streak:"Markazga ketma-ket {n} marta tush",m_centers:"Markazga jami {n} marta tush",m_coins:"O'yinda {n} ta tanga ter",
 m_games:"{n} marta o'yna",m_special:"{n} ta maxsus plitkaga tush",m_gift:"Sovg'ani {n} marta ol",m_fever:"Olov rejimini {n} marta yoq",
 gold:"Oltin! +5 tanga",giftWait:"Sovg'a! Joyingda 2 soniya tur",giftGot:"Sovg'a!",giftLost:"Sovg'a qochdi",ice:"Muz! Sirpanadi",
 fever:"OLOV ×2 · {n}",feverOn:"Olov rejimi! Ochkolar ×2",dbl:"Tangalar ×2 (+{n})",
 how6:"Oltin plitka: +5 tanga",how9:"Sovg'a plitka: ustida 2 soniya qimirlamay tursangiz +10 ochko",how10:"Muz plitka: dona sirpanib ketadi, chetga yaqin tushmang",
 how7:"50 ochkodan keyin ba'zi plitkalar oldinga-orqaga yuradi",how8:"Markazga ketma-ket 5 marta tushsangiz: Olov rejimi, 10 soniya ochkolar ×2"},
ru:{miss:"Задания",missT:"Задания на день",mClaim:"Забрать +{n}",mGot:"Получено",mDone:"Задание выполнено!",mNew:"Каждый день новые задания",
 m_score:"Набери {n} очков за одну игру",m_streak:"Попади в центр {n} раз подряд",m_centers:"Попади в центр {n} раз",m_coins:"Собери {n} монет в игре",
 m_games:"Сыграй {n} раз",m_special:"Приземлись на {n} особые плитки",m_gift:"Получи подарок {n} раз",m_fever:"Включи режим огня {n} раз",
 gold:"Золото! +5 монет",giftWait:"Подарок! Постой 2 секунды",giftGot:"Подарок!",giftLost:"Подарок упущен",ice:"Лёд! Скользко",
 fever:"ОГОНЬ ×2 · {n}",feverOn:"Режим огня! Очки ×2",dbl:"Монеты ×2 (+{n})",
 how6:"Золотая плитка: +5 монет",how9:"Подарок: постойте на нём 2 секунды, не двигаясь, и получите +10 очков",how10:"Ледяная плитка: фигура скользит, не приземляйтесь у края",
 how7:"После 50 очков некоторые плитки двигаются вперёд-назад",how8:"5 попаданий в центр подряд: режим огня, 10 секунд очки ×2"},
en:{miss:"Missions",missT:"Daily missions",mClaim:"Claim +{n}",mGot:"Claimed",mDone:"Mission complete!",mNew:"New missions every day",
 m_score:"Score {n} in one run",m_streak:"Hit the center {n} times in a row",m_centers:"Hit the center {n} times",m_coins:"Collect {n} coins in runs",
 m_games:"Play {n} runs",m_special:"Land on {n} special tiles",m_gift:"Open {n} gift",m_fever:"Start fire mode {n} time",
 gold:"Gold! +5 coins",giftWait:"Gift! Stay still for 2 seconds",giftGot:"Gift!",giftLost:"Gift lost",ice:"Ice! Slippery",
 fever:"FIRE ×2 · {n}",feverOn:"Fire mode! Points ×2",dbl:"Coins ×2 (+{n})",
 how6:"Gold tile: +5 coins",how9:"Gift tile: stay still on it for 2 seconds for +10 points",how10:"Ice tile: the piece slides, so don't land near the edge",
 how7:"After 50 points some tiles move back and forth",how8:"5 center hits in a row: fire mode, points ×2 for 10 seconds"}};
for(const k in L3)Object.assign(L[k],L3[k]);
'''
s = rep(s, 'for(const k in L2)Object.assign(L[k],L2[k]);\n', 'for(const k in L2)Object.assign(L[k],L2[k]);\n' + L3, 'L3')

# ---------- newBlock / dropBlock ----------
s = rep(s, "  b.mesh=makeMesh(b);b.mesh.position.set(b.x,BH/2,b.z);scene.add(b.mesh);\n  if(Math.random()<.38){",
        "  X.pick(b);\n  b.mesh=makeMesh(b);b.mesh.position.set(b.x,BH/2,b.z);scene.add(b.mesh);X.dress(b);X.move(b,prev,d);\n  if(!b.sp&&Math.random()<.38){",
        'newBlock')
s = rep(s, 'function dropBlock(b){scene.remove(b.mesh);b.mesh.geometry.dispose();if(b.coin)scene.remove(b.coin)}',
        'function dropBlock(b){scene.remove(b.mesh);b.mesh.geometry.dispose();if(b.plate)b.plate.geometry.dispose();if(b.coin)scene.remove(b.coin);if(b.icon)scene.remove(b.icon)}',
        'dropBlock')

XMOD = r'''
/* ===== 1.1 extras: special tiles, moving tiles, fire mode, daily missions ===== */
const X=(()=>{
  const cv=(draw)=>{const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));return new T.CanvasTexture(c)};
  const plateMat={
    gold:new T.MeshStandardMaterial({map:cv(g=>{const gr=g.createLinearGradient(0,0,128,128);gr.addColorStop(0,'#fff2a8');gr.addColorStop(.45,'#ffd23f');gr.addColorStop(1,'#e0a100');g.fillStyle=gr;g.fillRect(0,0,128,128);
      g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(64,30);for(let i=1;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?14:34;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.closePath();g.fill();
      g.strokeStyle='#b37a00';g.lineWidth=6;g.strokeRect(3,3,122,122)}),roughness:.35,metalness:.25,emissive:0x6a4a00}),
    ice:new T.MeshStandardMaterial({map:cv(g=>{const gr=g.createLinearGradient(0,0,128,128);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#9fdcff');g.fillStyle=gr;g.fillRect(0,0,128,128);
      g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=4;for(const [x,y,l] of [[20,30,40],[70,20,30],[40,80,50],[90,70,26]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+l*.6);g.stroke()}
      g.strokeStyle='#5fb8e8';g.lineWidth=3;g.translate(64,64);for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,26);g.moveTo(0,16);g.lineTo(7,22);g.moveTo(0,16);g.lineTo(-7,22);g.stroke()}}),
      roughness:.05,metalness:.1,emissive:0x0d2a3a})};
  {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#ff4d6d';g.fillRect(0,0,128,128);
   g.fillStyle='#ffd23f';g.fillRect(54,0,20,128);g.fillRect(0,54,128,20);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;
   for(let i=-128;i<128;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}
   plateMat.gift=new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.5})}
  const iconMat=plateMat.gift,iconGeo=new T.BoxGeometry(16,16,16);
  let fever=0,feverN=0,gift=null,slide=null,lastNow=0,runCoins=0,runPaid=0,dblDone=false,counted=false;
  /* missions */
  const POOL={score:[[20,30],[35,50],[60,90]],streak:[[3,30],[5,50],[7,90]],centers:[[10,30],[25,60]],coins:[[8,30],[20,60]],
    games:[[3,30],[6,50]],special:[[3,40],[6,70]],gift:[[1,40],[2,70]],fever:[[1,60]]};
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
  function seedRnd(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%100000)/100000}}
  function load(){let m=store.get('ch_miss',null);const d=today();
    if(!m||m.d!=d){const r=seedRnd('ch'+d),keys=Object.keys(POOL),list=[];
      while(list.length<3){const k=keys[Math.floor(r()*keys.length)];if(list.some(x=>x.k==k))continue;const lv=POOL[k][Math.floor(r()*POOL[k].length)];list.push({k,n:lv[0],r:lv[1],p:0,c:false})}
      m={d,list};store.set('ch_miss',m)}
    return m}
  let M=load();
  function save(){store.set('ch_miss',M)}
  function badge(){const any=M.list.some(x=>x.p>=x.n&&!x.c);$('missDot').hidden=!any}
  function ev(k,v=1,max=false){if(M.d!=today())M=load();let ch=false;
    for(const x of M.list){if(x.k!=k||x.p>=x.n)continue;const np=max?Math.max(x.p,v):x.p+v;if(np!=x.p){x.p=Math.min(x.n,np);ch=true;if(x.p>=x.n){toast(t('mDone')+' '+t('m_'+x.k,x.n));setTimeout(()=>sfx('unlock',()=>tone(990,.2,'sine',.1)),200)}}}
    if(ch){save();badge()}}
  function render(){if(M.d!=today())M=load();const box=$('mlist');box.innerHTML='';
    for(const x of M.list){const row=document.createElement('div');row.className='mrow'+(x.p>=x.n&&!x.c?' done':'');
      const p=document.createElement('p');p.textContent=t('m_'+x.k,x.n);const bar=document.createElement('div');bar.className='wprog';const fill=document.createElement('i');fill.style.width=(x.p/x.n*100)+'%';bar.appendChild(fill);
      const sm=document.createElement('small');sm.textContent=x.p+' / '+x.n;const b=document.createElement('button');
      if(x.c){b.className='btn got';b.textContent='✓ '+t('mGot');b.disabled=true}
      else{b.className='btn '+(x.p>=x.n?'pri':'ghost');b.textContent=t('mClaim',x.r);b.disabled=x.p<x.n;
        b.onclick=()=>{if(x.c||x.p<x.n)return;x.c=true;save();addCoins(x.r);flushSave();toast(t('coinGot',x.r));sfx('coin',()=>tone(1320,.12,'sine',.08));badge();render()}}
      row.append(p,b,bar,sm);box.appendChild(row)}}
  $('missBtn').onclick=()=>{sfx('click',()=>tone(620,.06));render();$('miss').hidden=false};
  $('missClose').onclick=()=>{$('miss').hidden=true};
  badge();
  $('dbl').onclick=async()=>{if(dblDone||runCoins<1)return;const ok=await Ads.rewarded('double_coins');if(!ok){toast(t('adFail'));return}
    dblDone=true;addCoins(runCoins);flushSave();toast(t('coinGot',runCoins));sfx('coin',()=>tone(1320,.12,'sine',.08));$('dbl').hidden=true};
  function setFireUi(on,left){$('score').classList.toggle('fire',on);$('combo').classList.toggle('fire',on);if(on)$('combo').textContent=t('fever',left+'s')}
  return {
    pick(b){b.sp=null;if(tileNo<4||score<3||b.type=='chess')return;const r=Math.random();
      if(r<.05)b.sp='gold';else if(r<.11&&score>=5)b.sp='gift';else if(r<.19&&score>=15)b.sp='ice'},
    dress(b){if(!b.sp)return;const g=b.type=='cyl'?new T.CylinderGeometry(b.s*.97,b.s*.97,2.4,40):new T.BoxGeometry(b.s*1.94,2.4,b.s*1.94);
      const p=new T.Mesh(g,plateMat[b.sp]);p.position.y=BH/2+1.2;p.receiveShadow=true;b.mesh.add(p);b.plate=p;
      b.mesh.children.forEach(c=>{if(c.geometry===ringGeo)c.position.y=BH/2+2.8});
      if(b.sp=='gift'){const ic=new T.Mesh(iconGeo,iconMat);ic.castShadow=true;scene.add(ic);b.icon=ic}},
    move(b,prev,d){if(score<50||b.type=='chess')return;if(Math.random()>Math.min(.35,.15+(score-50)/500))return;
      const gap=d-prev.s-b.s,A=Math.min(45,gap-28);if(A<12)return;b.mv={A,ph:Math.random()*6.28,sp:1.5+Math.random()*1.1,bx:b.x,bz:b.z}},
    fever(){return fever>performance.now()},
    onLand(nb,bull){const r={coins:0,label:'',pts:0};
      if(bull&&combo>=5&&!this.fever()){fever=performance.now()+10000;feverN++;ev('fever');r.label=t('feverOn');setTimeout(()=>sfx('bonus',()=>tone(990,.2,'sine',.1)),150);buzz([20,30,20])}
      if(bull){ev('centers');ev('streak',combo,true)}
      if(nb.sp){ev('special');
        if(nb.sp=='gold'){r.coins=5;r.label=t('gold')}
        else if(nb.sp=='gift'){gift={b:nb,t0:performance.now(),done:false};r.label=t('giftWait')}
        else if(nb.sp=='ice'){r.label=t('ice');r.slide=true}}
      return r},
    coin(n){runCoins+=n;ev('coins',n)},
    startSlide(){const dist=14+Math.random()*12,dx=Math.cos(pl.yaw),dz=-Math.sin(pl.yaw);slide={x0:pl.x,z0:pl.z,x1:pl.x+dx*dist,z1:pl.z+dz*dist,t0:performance.now()};phase='slide'},
    shift(d){if(fever)fever+=d;if(gift)gift.t0+=d;if(slide)slide.t0+=d},
    tick(now){const dt=Math.min(.05,(now-(lastNow||now))/1000);lastNow=now;
      const nb=blocks[cur+1];
      if(nb&&nb.mv&&(phase=='ready'||phase=='charge')){const m=nb.mv;m.ph+=m.sp*dt;const off=m.A*Math.sin(m.ph);nb.x=m.bx+(nb.dir=='x'?off:0);nb.z=m.bz-(nb.dir=='z'?off:0);nb.mesh.position.x=nb.x;nb.mesh.position.z=nb.z}
      for(const bl of blocks){if(!bl.icon)continue;const top=bl.mesh.position.y+BH*bl.mesh.scale.y/2;bl.icon.position.set(bl.x,top+30+Math.sin(now/300+bl.x)*4,bl.z);bl.icon.rotation.y=now/600}
      if(slide&&phase=='slide'){const k=Math.min(1,(now-slide.t0)/320),e=1-Math.pow(1-k,2);pl.x=slide.x0+(slide.x1-slide.x0)*e;pl.z=slide.z0+(slide.z1-slide.z0)*e;
        if(Math.random()<.4)spawnDot({x:pl.x,y:BH+2,z:pl.z,vx:0,vz:0,vy:.6,color:0xcfefff});
        if(k>=1){slide=null;phase='ready';const e2=edgeInfo(blocks[cur],pl.x,pl.z);
          if(e2.out>0){if(e2.out<R_BASE)teeter(e2);else{phase='fall';pl.vy=0;sfx('fall',()=>tone(140,.4,'sawtooth',.07));buzz([30,40,30]);setTimeout(gameOver,1000)}}}}
      if(gift&&!gift.done){const gb=gift.b;
        if(blocks[cur]!==gb||phase=='over'){gift.done=true}
        else if(phase=='charge'||phase=='jump'){gift.done=true;popText(gb,'',t('giftLost'));if(gb.icon){scene.remove(gb.icon);gb.icon=null}}
        else if(phase=='ready'&&now-gift.t0>=2000){gift.done=true;let p=10;if(this.fever())p*=2;score+=p;$('score').textContent=score;popText(gb,'+'+p,t('giftGot'),true);
          sfx('bonus',()=>tone(990,.2,'sine',.1));buzz(30);dust(gb.x,gb.z,16,0xff4d6d);ev('gift');if(gb.icon){scene.remove(gb.icon);gb.icon=null}}}
      if(fever){const left=Math.ceil((fever-now)/1000);
        if(left<=0||phase=='over'){fever=0;setFireUi(false);$('combo').textContent=combo>1?t('center',combo):''}
        else{setFireUi(true,left);if(Math.random()<(MOBILE?.35:.6)){const a=Math.random()*6.28;spawnDot({x:pl.x+Math.cos(a)*14,y:pl.y+10+Math.random()*50,z:pl.z+Math.sin(a)*14,vx:Math.cos(a)*.3,vz:Math.sin(a)*.3,vy:1.6+Math.random(),color:Math.random()<.5?0xff6a00:0xffc400})}}}},
    reset(){fever=0;gift=null;slide=null;runCoins=0;runPaid=0;dblDone=false;counted=false;setFireUi(false);$('dbl').hidden=true},
    over(){fever=0;setFireUi(false);slide=null},
    endRun(earnedTotal){const add=Math.max(0,earnedTotal-runPaid);runPaid=Math.max(runPaid,earnedTotal);runCoins+=add;
      ev('score',score,true);if(!counted){counted=true;ev('games')}
      const show=!!REW&&!dblDone&&runCoins>=3;$('dbl').hidden=!show;if(show)$('dblT').textContent=t('dbl',runCoins);return add},
    ev,badge};
})();
'''
s = rep(s, 'function dropBlock(b){', XMOD + 'function dropBlock(b){', 'XMOD')

# ---------- land(): specials, fire x2, coins ----------
s = rep(s, "let gotC=wl.coins;if(nb.coin&&!nb.coin.got){nb.coin.got=performance.now();gotC+=1}",
        "let gotC=wl.coins;if(nb.coin&&!nb.coin.got){nb.coin.got=performance.now();gotC+=1}"
        "const sx=X.onLand(nb,bull);gotC+=sx.coins;if(sx.label)label=label?label+' · '+sx.label:sx.label;if(X.fever())pts*=2;if(gotC)X.coin(gotC);",
        'land specials')
s = rep(s, "blocks.push(newBlock(nb));if(blocks.length>8){dropBlock(blocks.shift());cur--}phase='ready'}",
        "blocks.push(newBlock(nb));if(blocks.length>8){dropBlock(blocks.shift());cur--}phase='ready';if(sx.slide)X.startSlide()}",
        'land slide')

# ---------- frame / pause / reset / gameOver / recordRun ----------
s = rep(s, "const b=blocks[cur];if(!b){renderer.render(scene,cam);requestAnimationFrame(frame);return}",
        "const b=blocks[cur];if(!b){renderer.render(scene,cam);requestAnimationFrame(frame);return}\n  X.tick(now);", 'tick')
s = rep(s, "if(pl.wob)pl.wob.t0+=d;", "if(pl.wob)pl.wob.t0+=d;X.shift(d);", 'pause shift')
s = rep(s, "function reset(){clearRun();score=0;", "function reset(){clearRun();X.reset();score=0;", 'reset')
s = rep(s, "function gameOver(){if(phase=='over')return;phase='over';", "function gameOver(){if(phase=='over')return;phase='over';X.over();", 'gameOver')
s = rep(s, "function recordRun(){const earned=Math.floor(score/10);if(earned>0){",
        "function recordRun(){const earned=X.endRun(Math.floor(score/10));if(earned>0){", 'recordRun')
# the revive button must not be covered by the new mission/x2 state; nothing else to change in revive()

# ---------- Playgama storage keys ----------
s = rep(s, "'ch_nick','ch_cc'];", "'ch_nick','ch_cc','ch_miss'];", 'pg keys')

open(IDX, 'w', encoding='utf-8').write(s)
open(WLD, 'w', encoding='utf-8').write(w)
print('patched', IDX, WLD)
