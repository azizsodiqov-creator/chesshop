/* Chess Hop — stylised national flags drawn with canvas (no images needed).
   window.CH_FLAGS.list   : ISO codes available
   window.CH_FLAGS.draw(g, code, w, h) : draws the flag filling w×h */
(function(){
const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const stripes=(g,cols,W,H,dir,weights)=>{const tot=(weights||cols.map(()=>1)).reduce((a,b)=>a+b,0);let p=0;
  cols.forEach((c,i)=>{const k=(weights?weights[i]:1)/tot;if(dir=='h')rect(g,c,0,p*H,W,k*H+1);else rect(g,c,p*W,0,k*W+1,H);p+=k})};
const circle=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
const star=(g,c,x,y,r,n=5,inner=.4,rot=-Math.PI/2)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r*inner:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()};
const crescent=(g,c,bg,x,y,r,dx,dy=0,k=.8)=>{circle(g,c,x,y,r);circle(g,bg,x+dx,y+dy,r*k)};
const sun=(g,c,x,y,r,rays,len)=>{g.fillStyle=c;for(let i=0;i<rays;i++){const a=i*2*Math.PI/rays;g.beginPath();g.moveTo(x+Math.cos(a-.08)*r,y+Math.sin(a-.08)*r);g.lineTo(x+Math.cos(a)*(r+len),y+Math.sin(a)*(r+len));g.lineTo(x+Math.cos(a+.08)*r,y+Math.sin(a+.08)*r);g.fill()}circle(g,c,x,y,r)};
const nordic=(g,bg,c1,W,H,vx,vw,hy,hh,c2,inset)=>{rect(g,bg,0,0,W,H);rect(g,c1,vx*W,0,vw*W,H);rect(g,c1,0,hy*H,W,hh*H);if(c2){rect(g,c2,(vx+inset)*W,0,(vw-2*inset)*W,H);rect(g,c2,0,(hy+inset*W/H)*H,W,(hh-2*inset*W/H)*H)}};

const F={
UZ(g,W,H){stripes(g,['#0099b5','#ffffff','#1eb53a'],W,H,'h');rect(g,'#ce1126',0,H/3-H*.025,W,H*.05);rect(g,'#ce1126',0,2*H/3-H*.025,W,H*.05);
  rect(g,'#0099b5',0,0,W,H/3-H*.025);crescent(g,'#fff','#0099b5',W*.12,H*.165,H*.11,H*.04);
  [[3,.07],[4,.165],[5,.26]].forEach(([n,y])=>{for(let j=0;j<n;j++)star(g,'#fff',W*.42-j*W*.065,y*H,H*.032)})},
TR(g,W,H){rect(g,'#e30a17',0,0,W,H);crescent(g,'#fff','#e30a17',W*.36,H*.5,H*.25,H*.0625);star(g,'#fff',W*.52,H*.5,H*.125,5,.4,Math.PI)},
AZ(g,W,H){stripes(g,['#0092bc','#e4002b','#00af66'],W,H,'h');crescent(g,'#fff','#e4002b',W*.47,H*.5,H*.12,H*.03);star(g,'#fff',W*.56,H*.5,H*.06,8,.5)},
KZ(g,W,H){rect(g,'#00afca',0,0,W,H);sun(g,'#fec50c',W*.5,H*.43,H*.13,32,H*.09);g.fillStyle='#fec50c';g.beginPath();g.moveTo(W*.38,H*.7);g.quadraticCurveTo(W*.5,H*.58,W*.62,H*.7);g.quadraticCurveTo(W*.5,H*.64,W*.38,H*.7);g.fill();
  for(let i=0;i<8;i++){rect(g,'#fec50c',W*.04,H*(.08+i*.11),W*.05,H*.06)}},
KG(g,W,H){rect(g,'#e8112d',0,0,W,H);sun(g,'#ffef00',W*.5,H*.5,H*.2,40,H*.12);circle(g,'#e8112d',W*.5,H*.5,H*.15);circle(g,'#ffef00',W*.5,H*.5,H*.125);
  g.strokeStyle='#e8112d';g.lineWidth=H*.02;for(const d of[-.05,0,.05]){g.beginPath();g.arc(W*.5+d*W,H*.5,H*.11,Math.PI*.15,Math.PI*.85,true);g.stroke()}},
TJ(g,W,H){stripes(g,['#cc0000','#ffffff','#006600'],W,H,'h',[2,3,2]);g.fillStyle='#f8c300';g.beginPath();g.moveTo(W*.44,H*.56);g.lineTo(W*.56,H*.56);g.lineTo(W*.57,H*.47);g.lineTo(W*.53,H*.51);g.lineTo(W*.5,H*.45);g.lineTo(W*.47,H*.51);g.lineTo(W*.43,H*.47);g.closePath();g.fill();
  for(let i=0;i<7;i++){const a=Math.PI*(1.15+i*.7/6);star(g,'#f8c300',W*.5+Math.cos(a)*H*.2,H*.56+Math.sin(a)*H*.2,H*.03)}},
RU(g,W,H){stripes(g,['#ffffff','#0039a6','#d52b1e'],W,H,'h')},
UA(g,W,H){stripes(g,['#0057b7','#ffd700'],W,H,'h')},
DE(g,W,H){stripes(g,['#000000','#dd0000','#ffce00'],W,H,'h')},
FR(g,W,H){stripes(g,['#0055a4','#ffffff','#ef4135'],W,H,'v')},
IT(g,W,H){stripes(g,['#009246','#ffffff','#ce2b37'],W,H,'v')},
ES(g,W,H){stripes(g,['#aa151b','#f1bf00','#aa151b'],W,H,'h',[1,2,1])},
JP(g,W,H){rect(g,'#fff',0,0,W,H);circle(g,'#bc002d',W/2,H/2,H*.3)},
CN(g,W,H){rect(g,'#de2910',0,0,W,H);star(g,'#ffde00',W*.17,H*.25,H*.15);[[.33,.1],[.4,.2],[.4,.35],[.33,.45]].forEach(([x,y])=>star(g,'#ffde00',W*x,H*y,H*.05))},
IN(g,W,H){stripes(g,['#ff9933','#ffffff','#138808'],W,H,'h');g.strokeStyle='#000080';g.lineWidth=H*.02;g.beginPath();g.arc(W/2,H/2,H*.13,0,7);g.stroke();
  g.lineWidth=H*.008;for(let i=0;i<24;i++){const a=i*Math.PI/12;g.beginPath();g.moveTo(W/2,H/2);g.lineTo(W/2+Math.cos(a)*H*.13,H/2+Math.sin(a)*H*.13);g.stroke()}},
PK(g,W,H){rect(g,'#01411c',0,0,W,H);rect(g,'#fff',0,0,W*.25,H);crescent(g,'#fff','#01411c',W*.62,H*.5,H*.3,H*.07,-H*.06,.85);star(g,'#fff',W*.7,H*.36,H*.09,5,.4,-Math.PI/4)},
ID(g,W,H){stripes(g,['#ce1126','#ffffff'],W,H,'h')},
PL(g,W,H){stripes(g,['#ffffff','#dc143c'],W,H,'h')},
NL(g,W,H){stripes(g,['#ae1c28','#ffffff','#21468b'],W,H,'h')},
BE(g,W,H){stripes(g,['#000000','#fdda24','#ef3340'],W,H,'v')},
IE(g,W,H){stripes(g,['#169b62','#ffffff','#ff883e'],W,H,'v')},
AT(g,W,H){stripes(g,['#ed2939','#ffffff','#ed2939'],W,H,'h')},
HU(g,W,H){stripes(g,['#ce2939','#ffffff','#477050'],W,H,'h')},
EE(g,W,H){stripes(g,['#0072ce','#000000','#ffffff'],W,H,'h')},
LT(g,W,H){stripes(g,['#fdb913','#006a44','#c1272d'],W,H,'h')},
LV(g,W,H){stripes(g,['#9e3039','#ffffff','#9e3039'],W,H,'h',[2,1,2])},
AM(g,W,H){stripes(g,['#d90012','#0033a0','#f2a800'],W,H,'h')},
GE(g,W,H){rect(g,'#fff',0,0,W,H);rect(g,'#ff0000',W*.43,0,W*.14,H);rect(g,'#ff0000',0,H*.4,W,H*.2);
  [[.2,.2],[.8,.2],[.2,.8],[.8,.8]].forEach(([x,y])=>{rect(g,'#ff0000',W*x-W*.025,H*y-H*.11,W*.05,H*.22);rect(g,'#ff0000',W*x-W*.07,H*y-H*.035,W*.14,H*.07)})},
NG(g,W,H){stripes(g,['#008751','#ffffff','#008751'],W,H,'v')},
SE(g,W,H){nordic(g,'#006aa7','#fecc02',W,H,5/16,2/16,4/10,2/10)},
NO(g,W,H){nordic(g,'#ba0c2f','#ffffff',W,H,6/22,4/22,6/16,4/16,'#00205b',1/22)},
DK(g,W,H){nordic(g,'#c8102e','#ffffff',W,H,12/37,4/37,12/28,4/28)},
FI(g,W,H){nordic(g,'#ffffff','#002f6c',W,H,5/18,3/18,4/11,3/11)},
CH(g,W,H){rect(g,'#da291c',0,0,W,H);const c=H*.6,t=H*.2;rect(g,'#fff',W/2-t/2,H/2-c/2,t,c);rect(g,'#fff',W/2-c/2,H/2-t/2,c,t)},
BD(g,W,H){rect(g,'#006a4e',0,0,W,H);circle(g,'#f42a41',W*.45,H*.5,H*.3)},
VN(g,W,H){rect(g,'#da251d',0,0,W,H);star(g,'#ffff00',W/2,H/2,H*.3)},
BR(g,W,H){rect(g,'#009c3b',0,0,W,H);g.fillStyle='#ffdf00';g.beginPath();g.moveTo(W*.08,H/2);g.lineTo(W/2,H*.1);g.lineTo(W*.92,H/2);g.lineTo(W/2,H*.9);g.closePath();g.fill();
  circle(g,'#002776',W/2,H/2,H*.22);g.strokeStyle='#fff';g.lineWidth=H*.035;g.beginPath();g.arc(W*.45,H*.8,H*.42,Math.PI*1.25,Math.PI*1.72);g.stroke()},
AR(g,W,H){stripes(g,['#74acdf','#ffffff','#74acdf'],W,H,'h');sun(g,'#f6b40e',W/2,H/2,H*.07,16,H*.05)},
GR(g,W,H){for(let i=0;i<9;i++)rect(g,i%2?'#fff':'#0d5eaf',0,i*H/9,W,H/9+1);const s=H*5/9;rect(g,'#0d5eaf',0,0,s,s);rect(g,'#fff',s*.4,0,s*.2,s);rect(g,'#fff',0,s*.4,s,s*.2)},
US(g,W,H){for(let i=0;i<13;i++)rect(g,i%2?'#fff':'#b22234',0,i*H/13,W,H/13+1);const cw=W*.4,ch=H*7/13;rect(g,'#3c3b6e',0,0,cw,ch);
  for(let r=0;r<9;r++){const n=r%2?5:6;for(let j=0;j<n;j++)circle(g,'#fff',cw*((j+(r%2?1:.5))/6),ch*(r+.75)/10,H*.015)}},
GB(g,W,H){rect(g,'#012169',0,0,W,H);g.lineCap='butt';g.strokeStyle='#fff';g.lineWidth=H*.2;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();
  g.strokeStyle='#c8102e';g.lineWidth=H*.067;g.stroke();rect(g,'#fff',W/2-H*.167,0,H*.333,H);rect(g,'#fff',0,H/2-H*.167,W,H*.333);rect(g,'#c8102e',W/2-H*.1,0,H*.2,H);rect(g,'#c8102e',0,H/2-H*.1,W,H*.2)},
AE(g,W,H){stripes(g,['#00732f','#ffffff','#000000'],W,H,'h');rect(g,'#ff0000',0,0,W*.25,H)},
CZ(g,W,H){stripes(g,['#ffffff','#d7141a'],W,H,'h');g.fillStyle='#11457e';g.beginPath();g.moveTo(0,0);g.lineTo(W/2,H/2);g.lineTo(0,H);g.fill()},
TH(g,W,H){stripes(g,['#a51931','#f4f5f8','#2d2a4a','#f4f5f8','#a51931'],W,H,'h',[1,1,2,1,1])},
CL(g,W,H){stripes(g,['#ffffff','#d52b1e'],W,H,'h');rect(g,'#0039a6',0,0,H/2,H/2);star(g,'#fff',H/4,H/4,H*.1)},
CO(g,W,H){stripes(g,['#fcd116','#003893','#ce1126'],W,H,'h',[2,1,1])},
PE(g,W,H){stripes(g,['#d91023','#ffffff','#d91023'],W,H,'v')},
};
window.CH_FLAGS={list:Object.keys(F),draw(g,code,W,H){g.save();(F[code]||F.UZ)(g,W,H);g.restore()}};
})();
