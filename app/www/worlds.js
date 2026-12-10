/* Chess Hop — worlds: tile looks, bonuses, skies.
   window.CHWorlds(THREE, BH, home) -> {list, get(id), season, decorate(w,b,n), mesh(w,b), land(w,b,bull)} */
(function(){
window.CHWorlds=function(T,BH,home){
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const texCache={},matCache={};
function tex(key,draw,w=256,h=256){if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return texCache[key]=t}
function mTex(key,draw,w,h){return matCache['t'+key]||(matCache['t'+key]=new T.MeshStandardMaterial({map:tex(key,draw,w,h),roughness:.55}))}
function mCol(hex,r=.55,m=0){const k='c'+hex+r+m;return matCache[k]||(matCache[k]=new T.MeshStandardMaterial({color:hex,roughness:r,metalness:m}))}
const C=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function box(s,side,top){const g=new T.BoxGeometry(2*s,BH,2*s);return new T.Mesh(g,[side,side,top,side,side,side])}
function cyl(s,side,top){const g=new T.CylinderGeometry(s,s,BH,48);return new T.Mesh(g,[side,top,side])}

/* ---------- season for the holiday world ---------- */
const mo=new Date().getMonth();const season=(mo==11||mo<=1)?'newyear':(mo==2||mo==3)?'navruz':'party';

/* ---------- classic ---------- */
const COLS=[0xffd23f,0x7fa2ff,0xff8a7a,0x7ee0b8,0xc4b5ff,0xf6f6f6,0x8fd8ff,0xffb86b];
const chessTop=()=>mTex('chess',(g,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#f6efe2':'#2b3150';g.fillRect(i*w/4,j*w/4,w/4,w/4)}g.strokeStyle='#7a4e33';g.lineWidth=10;g.strokeRect(0,0,w,w)});

/* ---------- fruits ---------- */
const FRUIT={
 watermelon:{side:0x2e8b3a,juice:0xff4d5e,draw(g,w){const c=w/2;C(g,'#2e8b3a',c,c,c);C(g,'#a8e07a',c,c,c*.9);C(g,'#f5ffe8',c,c,c*.84);C(g,'#ff4d5e',c,c,c*.8);for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=c*(.45+(i%2)*.15);g.fillStyle='#222';g.beginPath();g.ellipse(c+Math.cos(a)*r,c+Math.sin(a)*r,4,7,a,0,7);g.fill()}}},
 orange:{side:0xf39a1e,juice:0xffa630,draw(g,w){const c=w/2;C(g,'#f39a1e',c,c,c);C(g,'#fff4dc',c,c,c*.9);C(g,'#ffb347',c,c,c*.85);g.strokeStyle='#fff4dc';g.lineWidth=5;for(let i=0;i<10;i++){const a=i*Math.PI/5;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*c*.85,c+Math.sin(a)*c*.85);g.stroke()}C(g,'#fff4dc',c,c,c*.1)}},
 lemon:{side:0xf5d90a,juice:0xfff27a,draw(g,w){const c=w/2;C(g,'#f5d90a',c,c,c);C(g,'#fffbe0',c,c,c*.9);C(g,'#fff27a',c,c,c*.85);g.strokeStyle='#fffbe0';g.lineWidth=5;for(let i=0;i<9;i++){const a=i*Math.PI*2/9;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*c*.85,c+Math.sin(a)*c*.85);g.stroke()}}},
 kiwi:{side:0x7a5a3a,juice:0x8cc63f,draw(g,w){const c=w/2;C(g,'#7a5a3a',c,c,c);const gr=g.createRadialGradient(c,c,c*.1,c,c,c*.93);gr.addColorStop(0,'#d9ef9a');gr.addColorStop(1,'#6fae22');C(g,gr,c,c,c*.93);C(g,'#f4f1c1',c,c,c*.2);for(let i=0;i<22;i++){const a=i*Math.PI*2/22;g.fillStyle='#1d1d1d';g.beginPath();g.ellipse(c+Math.cos(a)*c*.3,c+Math.sin(a)*c*.3,3,6,a,0,7);g.fill()}}},
 apple:{side:0xc0392b,juice:0xfff3d6,draw(g,w){const c=w/2;C(g,'#c0392b',c,c,c);C(g,'#fff3d6',c,c,c*.92);g.strokeStyle='#e8d6a8';g.lineWidth=4;g.beginPath();for(let i=0;i<=10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?c*.12:c*.3;g.lineTo(c+Math.cos(a)*r,c+Math.sin(a)*r)}g.stroke();for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;g.fillStyle='#5b3a1a';g.beginPath();g.ellipse(c+Math.cos(a)*c*.2,c+Math.sin(a)*c*.2,4,8,a+Math.PI/2,0,7);g.fill()}}},
 pitaya:{side:0xe84393,juice:0xff7ab8,draw(g,w){const c=w/2;C(g,'#e84393',c,c,c);C(g,'#fbfbf5',c,c,c*.9);for(let i=0;i<160;i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*c*.82;C(g,'#222',c+Math.cos(a)*r,c+Math.sin(a)*r,2.2)}}},
 lime:{side:0x5fae1f,juice:0xa8e05f,draw(g,w){const c=w/2;C(g,'#5fae1f',c,c,c);C(g,'#f1ffe0',c,c,c*.9);C(g,'#a8e05f',c,c,c*.85);g.strokeStyle='#f1ffe0';g.lineWidth=5;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*c*.85,c+Math.sin(a)*c*.85);g.stroke()}}}};
const FRUITS=Object.keys(FRUIT);

/* ---------- numbers ---------- */
const NUMC=['#7fa2ff','#ff8a7a','#7ee0b8','#ffb86b','#c4b5ff','#8fd8ff'];
function numTop(n){const gold=n%10==0,bg=gold?'#ffd23f':NUMC[n%NUMC.length];
  return mTex('n'+n,(g,w)=>{g.fillStyle=bg;g.fillRect(0,0,w,w);C(g,'#fff',w/2,w/2,w*.38);g.fillStyle='#141a33';g.font=`800 ${n>99?86:n>9?110:130}px Rubik,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,w/2+6)})}

/* ---------- countries ---------- */
const FL=window.CH_FLAGS;const sideOf={};
function flagTop(code){return mTex('f'+code,(g,w)=>{g.fillStyle='#eef2fb';g.fillRect(0,0,w,w);const fw=w*.92,fh=fw*2/3,x=(w-fw)/2,y=(w-fh)/2;
  g.save();g.translate(x,y);if(code=='CH'){g.translate((fw-fh)/2,0);FL.draw(g,code,fh,fh)}else FL.draw(g,code,fw,fh);g.restore();
  const p=g.getImageData(Math.round(x+fw*.5),Math.round(y+fh*.85),1,1).data;sideOf[code]=(p[0]<<16)|(p[1]<<8)|p[2];
  g.strokeStyle='rgba(20,26,51,.25)';g.lineWidth=3;g.strokeRect(x,y,fw,fh)})}

/* ---------- uzbek ---------- */
const ikat=()=>mTex('ikat',(g,w,h)=>{const cols=['#e5386d','#ffd23f','#5b2a86','#1aa3b8','#f4f1e8','#2e8b57'];const bw=w/8;
  for(let i=0;i<8;i++){g.fillStyle=cols[i%cols.length];g.fillRect(i*bw,0,bw+1,h);g.fillStyle=cols[(i+2)%cols.length];
    for(let y=-20;y<h;y+=48){g.beginPath();g.moveTo(i*bw+bw/2,y);for(let k=0;k<6;k++)g.lineTo(i*bw+bw/2+(k%2?bw*.45:bw*.32)*(k<3?1:-1),y+k*8);g.lineTo(i*bw+bw/2,y+44);for(let k=0;k<6;k++)g.lineTo(i*bw+bw/2-(k%2?bw*.45:bw*.32),y+44-k*8);g.fill()}}},256,128);
const suzani=()=>mTex('suzani',(g,w)=>{g.fillStyle='#f6ecd6';g.fillRect(0,0,w,w);const ros=(x,y,r,a,b)=>{for(let i=0;i<10;i++){const t=i*Math.PI/5;C(g,a,x+Math.cos(t)*r*.62,y+Math.sin(t)*r*.62,r*.34)}C(g,b,x,y,r*.55);C(g,a,x,y,r*.3);C(g,'#f6ecd6',x,y,r*.12)};
  g.strokeStyle='#2e8b57';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.arc(w/2,w/2,w*.36,i*Math.PI/2+.3,i*Math.PI/2+1.2);g.stroke()}
  ros(w/2,w/2,w*.26,'#c8102e','#1a2b6d');[[.14,.14],[.86,.14],[.14,.86],[.86,.86]].forEach(([x,y])=>ros(w*x,w*y,w*.11,'#1a2b6d','#c8102e'))});
const nonTop=()=>mTex('non',(g,w)=>{const c=w/2,gr=g.createRadialGradient(c,c,c*.2,c,c,c);gr.addColorStop(0,'#f3d08a');gr.addColorStop(.62,'#e2a54f');gr.addColorStop(.8,'#b8702a');gr.addColorStop(1,'#8a4f1c');C(g,gr,c,c,c);
  C(g,'#f1dca6',c,c,c*.5);for(let r=.12;r<.5;r+=.09)for(let i=0;i<Math.round(r*60);i++){const a=i*Math.PI*2/Math.round(r*60);C(g,'#c99a55',c+Math.cos(a)*c*r,c+Math.sin(a)*c*r,2.4)}
  for(let i=0;i<40;i++){const a=Math.random()*7,r=Math.random()*c*.42;g.fillStyle='#fff8e6';g.beginPath();g.ellipse(c+Math.cos(a)*r,c+Math.sin(a)*r,2,3.5,a,0,7);g.fill()}});
const majTop=()=>mTex('maj',(g,w)=>{g.fillStyle='#1aa3b8';g.fillRect(0,0,w,w);const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*s+s/2,y=j*s+s/2;g.fillStyle='#fff';g.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?s*.22:s*.42;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();C(g,'#1a2b6d',x,y,s*.16);C(g,'#ffd23f',x,y,s*.06)}g.strokeStyle='#1a2b6d';g.lineWidth=6;g.strokeRect(0,0,w,w)});
const majSide=()=>mTex('majs',(g,w,h)=>{g.fillStyle='#1a2b6d';g.fillRect(0,0,w,h);g.strokeStyle='#5fd6e8';g.lineWidth=3;for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,h/2);g.lineTo(x+16,h*.2);g.lineTo(x+32,h/2);g.lineTo(x+16,h*.8);g.closePath();g.stroke()}},256,64);

/* ---------- space ---------- */
const PLANET={
 jupiter:{side:0xb07a4a,draw(g,w){const c=w/2;g.save();g.beginPath();g.arc(c,c,c,0,7);g.clip();const b=['#e8c9a0','#c48a5a','#f1dcc0','#a8673d','#e3bf93','#c99665'];for(let i=0;i<12;i++){g.fillStyle=b[i%6];g.fillRect(0,i*w/12,w,w/12+1)}g.fillStyle='#b5422e';g.beginPath();g.ellipse(w*.66,w*.62,w*.12,w*.07,0,0,7);g.fill();g.restore()}},
 mars:{side:0x8e3b22,draw(g,w){const c=w/2;C(g,'#c1440e',c,c,c);for(let i=0;i<18;i++)C(g,'rgba(90,30,10,.35)',rnd(20,w-20),rnd(20,w-20),rnd(8,26));C(g,'rgba(255,255,255,.8)',c,w*.1,w*.1)}},
 earth:{side:0x1d5fa8,draw(g,w){const c=w/2;C(g,'#2f7fd6',c,c,c);g.fillStyle='#4caf50';[[.35,.35,.18],[.62,.55,.2],[.4,.72,.12],[.7,.28,.1]].forEach(([x,y,r])=>{g.beginPath();g.ellipse(w*x,w*y,w*r,w*r*.7,x*5,0,7);g.fill()});g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=7;for(let i=0;i<5;i++){g.beginPath();g.arc(rnd(40,w-40),rnd(40,w-40),rnd(20,50),0,2);g.stroke()}}},
 moon:{side:0x8a8f99,bonus:3,draw(g,w){const c=w/2;C(g,'#c9ccd3',c,c,c);for(let i=0;i<14;i++){const x=rnd(30,w-30),y=rnd(30,w-30),r=rnd(6,24);C(g,'#a9adb6',x,y,r);C(g,'#b9bdc5',x-r*.2,y-r*.2,r*.7)}}},
 saturn:{side:0xc7a46a,ring:true,draw(g,w){const c=w/2;g.save();g.beginPath();g.arc(c,c,c,0,7);g.clip();const b=['#f1dfb5','#d9bb83','#ead29f','#c7a46a'];for(let i=0;i<10;i++){g.fillStyle=b[i%4];g.fillRect(0,i*w/10,w,w/10+1)}g.restore()}},
 neptune:{side:0x2a4fb8,draw(g,w){const c=w/2,gr=g.createRadialGradient(c*.8,c*.8,c*.1,c,c,c);gr.addColorStop(0,'#7fb2ff');gr.addColorStop(1,'#2a4fb8');C(g,gr,c,c,c);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.arc(c,c*1.8,c*(.9+i*.2),3.6,5.8);g.stroke()}}},
 venus:{side:0xc9a24a,draw(g,w){const c=w/2;C(g,'#e8c77a',c,c,c);g.strokeStyle='rgba(255,245,210,.6)';g.lineWidth=8;for(let i=0;i<6;i++){g.beginPath();g.arc(c+rnd(-40,40),c+rnd(-40,40),rnd(30,90),rnd(0,3),rnd(3,6));g.stroke()}}}};
const PLANETS=Object.keys(PLANET);

/* ---------- piano ---------- */
const pianoTop=()=>mTex('piano',(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);const k=w/7;g.strokeStyle='#c9cbd6';g.lineWidth=3;for(let i=1;i<7;i++){g.beginPath();g.moveTo(i*k,0);g.lineTo(i*k,w);g.stroke()}
  g.fillStyle='#15151c';[1,2,4,5,6].forEach(i=>{g.fillRect(i*k-k*.3,0,k*.6,w*.58)});g.strokeStyle='#15151c';g.lineWidth=6;g.strokeRect(0,0,w,w)});

/* ---------- holiday ---------- */
const GIFT=['#e63946','#2a9d8f','#3a6ff7','#f4a261','#9b5de5'];
function giftTop(col){return mTex('g'+col,(g,w)=>{g.fillStyle=col;g.fillRect(0,0,w,w);g.fillStyle='#ffd23f';g.fillRect(w*.42,0,w*.16,w);g.fillRect(0,w*.42,w,w*.16);
  g.fillStyle='#ffe27a';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{g.beginPath();g.ellipse(w/2+a*w*.12,w/2+b*w*.12,w*.13,w*.07,a*b*Math.PI/4,0,7);g.fill()});C(g,'#e0a800',w/2,w/2,w*.07)})}
function giftSide(col){return mTex('gs'+col,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';g.fillRect(w*.42,0,w*.16,h)},128,64)}
const grassTop=()=>mTex('grass',(g,w)=>{g.fillStyle='#6cc04a';g.fillRect(0,0,w,w);for(let i=0;i<300;i++){g.fillStyle=Math.random()<.5?'#5aa83c':'#7fd65a';g.fillRect(rnd(0,w),rnd(0,w),2,7)}
  for(let i=0;i<9;i++){const x=rnd(24,w-24),y=rnd(24,w-24),col=pick(['#e63946','#ff6fa1','#ffd23f','#f4a261']);g.fillStyle=col;g.beginPath();g.moveTo(x-10,y);g.lineTo(x-10,y-14);g.lineTo(x-4,y-8);g.lineTo(x,y-16);g.lineTo(x+4,y-8);g.lineTo(x+10,y-14);g.lineTo(x+10,y);g.quadraticCurveTo(x,y+10,x-10,y);g.fill()}});
const sumalakTop=()=>mTex('sumalak',(g,w)=>{const c=w/2;C(g,'#222',c,c,c);const gr=g.createRadialGradient(c,c,c*.1,c,c,c*.88);gr.addColorStop(0,'#7a4a22');gr.addColorStop(1,'#4a2a12');C(g,gr,c,c,c*.88);for(let i=0;i<10;i++)C(g,'#d9c39a',rnd(c*.4,c*1.6),rnd(c*.4,c*1.6),7)});
const confTop=col=>mTex('cf'+col,(g,w)=>{g.fillStyle=col;g.fillRect(0,0,w,w);for(let i=0;i<60;i++){g.fillStyle=pick(['#fff','#ffd23f','#2f5bff','#ff6b5b','#7ee0b8']);g.save();g.translate(rnd(0,w),rnd(0,w));g.rotate(rnd(0,3));g.fillRect(-6,-2,12,4);g.restore()}});

/* ---------- world list ---------- */
const list=[
 {id:'classic',cost:0,music:'classic',cycle:true,sw:'linear-gradient(135deg,#ffd23f 0 33%,#7fa2ff 0 66%,#ff8a7a 0)'},
 {id:'fruits',cost:150,music:'fruits',sky:['#fff3e0','#ffd3a8'],sw:'radial-gradient(circle at 50% 50%,#ff4d5e 0 45%,#f5ffe8 0 52%,#2e8b3a 0)'},
 {id:'numbers',cost:200,music:'numbers',sky:['#eef9ff','#bfe6ff'],sw:'radial-gradient(circle,#fff 0 30%,#7fa2ff 0)'},
 {id:'countries',cost:350,music:'countries',sky:['#e9f2ff','#c9dcff'],sw:'linear-gradient(#0099b5 0 33%,#fff 0 66%,#1eb53a 0)'},
 {id:'piano',cost:450,music:'piano',sky:['#f2f0ff','#d9d4ff'],sw:'repeating-linear-gradient(90deg,#fff 0 14px,#15151c 0 22px)'},
 {id:'uzbek',cost:650,music:'uzbek',sky:['#fdf1dc','#9fd3e8'],deco:'registan',sw:'repeating-linear-gradient(90deg,#e5386d 0 10px,#ffd23f 0 20px,#5b2a86 0 30px,#1aa3b8 0 40px)'},
 {id:'space',cost:900,music:'space',sky:['#0b1030','#232a66'],night:true,grav:1.35,deco:'stars',sw:'radial-gradient(circle at 60% 40%,#e8c9a0 0 25%,#232a66 0)'},
 {id:'holiday',cost:0,music:season,season,sky:season=='newyear'?['#cfe3ff','#eef5ff']:season=='navruz'?['#dff7e3','#bfe9ff']:['#fff0f6','#ffd6e8'],deco:season=='newyear'?'snow':season=='navruz'?'petals':'confetti',
   sw:season=='newyear'?'linear-gradient(#e63946 0 42%,#ffd23f 0 58%,#e63946 0)':season=='navruz'?'radial-gradient(circle,#e63946 0 25%,#6cc04a 0)':'linear-gradient(135deg,#ff6fa1,#ffd23f)'}];
const byId=id=>list.find(w=>w.id==id)||list[0];

function decorate(w,b,n,score){
  switch(w.id){
  case 'fruits':b.type='cyl';b.kind=pick(FRUITS);break;
  case 'numbers':b.type='box';b.n=n;break;
  case 'countries':{const h=home();b.type='box';b.kind=(h&&FL.list.includes(h)&&Math.random()<.15)?h:pick(FL.list);break}
  case 'piano':b.type='box';break;
  case 'uzbek':{const r=Math.random();b.kind=r<.28?'non':r<.6?'maj':'atlas';b.type=b.kind=='non'?'cyl':'box';break}
  case 'space':b.type='cyl';b.kind=pick(PLANETS);break;
  case 'holiday':if(season=='navruz'){b.kind=Math.random()<.15?'sumalak':'grass';b.type=b.kind=='sumalak'?'cyl':'box'}else if(season=='newyear'){b.type='box';b.kind=pick(GIFT);b.big=Math.random()<.12}else{b.type=Math.random()<.4?'cyl':'box';b.kind=pick(['#ff6fa1','#7fa2ff','#ffd23f','#7ee0b8'])}break;
  default:{const chess=score>4&&Math.random()<.13;b.type=chess?'chess':Math.random()<.4?'cyl':'box';b.col=pick(COLS);if(chess)b.s=Math.max(b.s,46)}}
}
function mesh(w,b){const s=b.s;let m;
  switch(w.id){
  case 'fruits':{const f=FRUIT[b.kind];m=cyl(s,mCol(f.side,.5),mTex('fr'+b.kind,(g,x)=>f.draw(g,x)));
    const leaf=new T.Mesh(new T.SphereGeometry(6,10,8),mCol(0x3f9d3a));leaf.scale.set(1.6,.4,.8);leaf.position.set(s*.55,BH/2+2,-s*.55);m.add(leaf);break}
  case 'numbers':{const top=numTop(b.n);m=box(s,mCol(b.n%10==0?0xe0b400:new T.Color(NUMC[b.n%NUMC.length]).getHex(),.5),top);break}
  case 'countries':{const top=flagTop(b.kind);m=box(s,mCol(sideOf[b.kind]??0xdde3f2,.5),top);break}
  case 'piano':m=box(s,mCol(0x15151c,.25),pianoTop());break;
  case 'uzbek':m=b.kind=='non'?cyl(s,mCol(0xa8642a,.7),nonTop()):b.kind=='maj'?box(s,majSide(),majTop()):box(s,ikat(),suzani());break;
  case 'space':{const p=PLANET[b.kind];m=cyl(s,mCol(p.side,.6),mTex('pl'+b.kind,(g,x)=>p.draw(g,x)));
    if(p.ring){const r=new T.Mesh(new T.RingGeometry(s*1.15,s*1.5,48),new T.MeshStandardMaterial({color:0xe8d3a0,side:T.DoubleSide,transparent:true,opacity:.8}));r.rotation.x=-Math.PI/2+.15;r.position.y=BH*.1;m.add(r)}break}
  case 'holiday':
    if(season=='newyear'){m=box(s,giftSide(b.kind),giftTop(b.kind));if(b.big){const bow=new T.Mesh(new T.TorusGeometry(7,2.5,8,20),mCol(0xffd23f,.3));bow.position.y=BH/2+5;m.add(bow)}}
    else if(season=='navruz')m=b.kind=='sumalak'?cyl(s,mCol(0x1d1d1d,.3,.4),sumalakTop()):box(s,mCol(0x8a5a3b,.8),grassTop());
    else{const col=new T.Color(b.kind).getHex();m=b.type=='cyl'?cyl(s,mCol(col),confTop(b.kind)):box(s,mCol(col),confTop(b.kind))}break;
  default:
    if(b.type=='chess')m=box(s,mCol(0x8a5a3b,.6),chessTop());
    else if(b.type=='cyl')m=new T.Mesh(new T.CylinderGeometry(s,s,BH,48),mCol(b.col));
    else m=new T.Mesh(new T.BoxGeometry(2*s,BH,2*s),mCol(b.col));
  }
  return m}
/* returns bonus points, a label key/text, particle colour, extra coins, sound */
function land(w,b,bull,t,lang){const r={pts:0,label:'',color:0xffffff,coins:0,note:false};
  switch(w.id){
  case 'fruits':r.color=FRUIT[b.kind].juice;break;
  case 'numbers':r.label=String(b.n);if(b.n%10==0){r.pts=10;r.label=b.n+'! +10'}break;
  case 'countries':{let name=b.kind;try{name=new Intl.DisplayNames([lang],{type:'region'}).of(b.kind)||b.kind}catch(e){}r.label=name;if(b.kind==home()){r.mult=2;r.label=name+' ×2'}break}
  case 'piano':r.note=true;break;
  case 'uzbek':if(b.kind=='non'){r.pts=3;r.label=t('non')+' +3';r.color=0xf3d08a}else r.color=b.kind=='maj'?0x5fd6e8:0xe5386d;break;
  case 'space':r.label=t('pl_'+b.kind);if(PLANET[b.kind].bonus){r.pts=3;r.label+=' +3'}break;
  case 'holiday':if(b.big){r.coins=2;r.label=t('gift')}if(b.kind=='sumalak'){r.pts=5;r.label=t('sumalak')+' +5'}r.color=0xffd23f;break;
  default:if(b.type=='chess'){r.pts=5;r.label=t('chess')}}
  return r}
return {list,get:byId,season,decorate,mesh,land}};
})();
