/* Chess Hop — original background music, composed in code (WebAudio).
   Every note is generated here, so the music needs no outside licence.
   window.CHMusic(getAC) -> {play(trackId), stop(), setOn(bool), pianoNote(i)} */
(function(){
const mtof=m=>440*Math.pow(2,(m-69)/12);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MAJ=[0,2,4,5,7,9,11],PENT=[0,2,4,7,9],MINP=[0,3,5,7,10],HIJAZ=[0,1,4,5,7,8,10],MIXO=[0,2,4,5,7,9,10];
const TRACKS={
 classic:{bpm:100,root:60,scale:PENT,chords:[[0,4,7],[5,9,12],[7,11,14],[9,12,16]],lead:'pluck',dens:.45,kick:[0,8],hat:true,seed:11},
 fruits:{bpm:124,root:65,scale:PENT,chords:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],lead:'marimba',dens:.55,kick:[0,6,8],hat:true,seed:23},
 numbers:{bpm:104,root:67,scale:PENT,chords:[[0,4,7],[5,9,12],[0,4,7],[7,11,14]],lead:'bell',dens:.4,kick:[0,8],hat:true,seed:5},
 countries:{bpm:112,root:62,scale:MAJ,chords:[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],lead:'square',dens:.5,kick:[0,4,8,12],snare:[4,12],seed:31},
 uzbek:{bpm:96,root:62,scale:HIJAZ,chords:[[0,7,12],[0,7,12],[-2,5,10],[0,7,12]],lead:'dutor',dens:.6,doira:true,seed:47},
 space:{bpm:72,root:57,scale:MINP,chords:[[0,3,7],[-4,0,3],[-7,-3,0],[-2,2,5]],lead:'bell',dens:.22,pad:true,seed:3},
 newyear:{bpm:116,root:64,scale:MAJ,chords:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],lead:'bell',dens:.5,kick:[0,8],sleigh:true,seed:12},
 navruz:{bpm:104,root:62,scale:MIXO,chords:[[0,4,7],[-2,2,5],[0,4,7],[5,9,12]],lead:'dutor',dens:.55,doira:true,seed:21},
 party:{bpm:128,root:65,scale:PENT,chords:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],lead:'square',dens:.55,kick:[0,4,8,12],hat:true,seed:77}
};
// melody: 4 bars x 16 steps, bar 3 repeats bar 1 so the loop has a shape
function compose(tr){const r=rng(tr.seed),bars=[];let d=4;
  for(let b=0;b<4;b++){if(b==2){bars.push(bars[0]);continue}const bar=[];
    for(let s=0;s<16;s++){if(r()<tr.dens&&(s%2==0||r()<.25)){d+=Math.floor(r()*5)-2;d=Math.max(0,Math.min(9,d));bar.push({s,d,len:r()<.3?2:1})}}
    bars.push(bar)}
  return bars}
window.CHMusic=function(getAC){
  let on=true,timer=null,tr=null,mel=null,next=0,step=0,master=null,noise=null;
  const ac=()=>getAC();
  function out(){const a=ac();if(!master){master=a.createGain();master.gain.value=.55;master.connect(a.destination)}return master}
  function noiseBuf(a){if(noise)return noise;noise=a.createBuffer(1,a.sampleRate*.5,a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noise}
  function voice(kind,f,t,dur,vol){const a=ac(),g=a.createGain(),o=a.createOscillator();let end=t+dur;
    const types={pluck:'triangle',marimba:'sine',bell:'sine',square:'square',dutor:'sawtooth',bass:'triangle',piano:'triangle'};o.type=types[kind]||'sine';o.frequency.value=f;
    let node=o;
    if(kind=='dutor'||kind=='square'){const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=kind=='dutor'?1800:2200;o.connect(lp);node=lp;vol*=kind=='square'?.45:.6}
    const decay=kind=='marimba'?.28:kind=='bell'?1.1:kind=='piano'?1.4:kind=='dutor'?.45:dur;
    end=t+Math.max(dur,decay);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,end);
    node.connect(g).connect(out());o.start(t);o.stop(end+.05);
    if(kind=='bell'||kind=='piano'){const o2=a.createOscillator(),g2=a.createGain();o2.frequency.value=f*(kind=='bell'?2.76:2);g2.gain.setValueAtTime(vol*.3,t);g2.gain.exponentialRampToValueAtTime(.0008,t+decay*.6);o2.connect(g2).connect(out());o2.start(t);o2.stop(t+decay)}}
  function pad(notes,t,dur){const a=ac();notes.forEach(f=>{[-6,6].forEach(dt=>{const o=a.createOscillator(),g=a.createGain(),lp=a.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;lp.type='lowpass';lp.frequency.value=700;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+dur*.3);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(lp).connect(g).connect(out());o.start(t);o.stop(t+dur+.05)})})}
  function drum(type,t){const a=ac();
    if(type=='kick'||type=='dum'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(type=='dum'?120:140,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(type=='dum'?.35:.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(out());o.start(t);o.stop(t+.3);return}
    const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf(a);
    const cfg={hat:['highpass',7000,.035,.05],snare:['bandpass',1800,.12,.15],tak:['bandpass',2600,.13,.08],sleigh:['highpass',9000,.03,.09]}[type];
    f.type=cfg[0];f.frequency.value=cfg[1];g.gain.setValueAtTime(cfg[2],t);g.gain.exponentialRampToValueAtTime(.001,t+cfg[3]);s.connect(f).connect(g).connect(out());s.start(t);s.stop(t+cfg[3]+.02)}
  function deg(d){const sc=tr.scale;return tr.root+12+sc[d%sc.length]+12*Math.floor(d/sc.length)}
  function play(s,t){const bar=Math.floor(s/16)%4,st=s%16,sp=60/tr.bpm/4,ch=tr.chords[bar];
    if(st==0){if(tr.pad)pad(ch.map(c=>mtof(tr.root+c)),t,sp*16);else ch.forEach(c=>voice('marimba',mtof(tr.root+c),t,.4,.03));}
    if(st==0||st==8||(st==10&&!tr.pad))voice('bass',mtof(tr.root-12+ch[0]),t,sp*3,tr.pad?.09:.13);
    for(const n of mel[bar])if(n.s==st)voice(tr.lead,mtof(deg(n.d)),t,sp*n.len,tr.lead=='bell'?.06:.08);
    if(tr.kick&&tr.kick.includes(st))drum('kick',t);
    if(tr.snare&&tr.snare.includes(st))drum('snare',t);
    if(tr.hat&&st%4==2)drum('hat',t);
    if(tr.sleigh&&st%2==0)drum('sleigh',t);
    if(tr.doira){if(st==0||st==6||st==8)drum('dum',t);if(st==4||st==11||st==12||st==14)drum('tak',t)}}
  function tick(){const a=ac();if(!a||!tr)return;const sp=60/tr.bpm/4;while(next<a.currentTime+.3){play(step,next);next+=sp;step++}}
  const api={current:null,
    play(id){this.current=id;stop();if(!on||!id||!TRACKS[id])return;const a=ac();if(!a)return;tr=TRACKS[id];mel=compose(tr);next=a.currentTime+.15;step=0;timer=setInterval(tick,50)},
    stop,setOn(v){on=v;if(!v)stop();else this.play(this.current)},
    pianoNote(i){const a=ac();if(!a)return;const sc=PENT,r=rng(99);if(!api._tune){api._tune=[];let d=5;for(let k=0;k<64;k++){d+=Math.floor(r()*5)-2;d=Math.max(0,Math.min(10,d));api._tune.push(d)}}
      const d=api._tune[i%64],m=60+sc[d%5]+12*Math.floor(d/5);voice('piano',mtof(m),a.currentTime,.6,.16);if(i%4==0)voice('piano',mtof(48+sc[(d+2)%5]),a.currentTime,.6,.08)}};
  function stop(){clearInterval(timer);timer=null}
  return api};
})();
