/* ChessHop: Play & Learn — Stockfish wrapper (GPL-3.0). One worker, requests run one after another. */
(function(){
const SF='chess/sf/stockfish-19-lite-single.js';
class Engine{
  constructor(){this.w=null;this.q=Promise.resolve();this.lis=null;this.ready=null;this.curElo=null}
  _boot(){if(this.ready)return this.ready;
    this.ready=new Promise((res,rej)=>{try{this.w=new Worker(SF)}catch(e){rej(e);return}
      this.w.onmessage=e=>{const l=String(e.data);if(this.lis)this.lis(l)};
      this.w.onerror=e=>rej(e);
      this._wait('uciok',()=>this.send('uci')).then(()=>{this.send('setoption name Hash value 16');return this._wait('readyok',()=>this.send('isready'))}).then(res,rej)});
    return this.ready}
  send(s){this.w&&this.w.postMessage(s)}
  _wait(prefix,start,onLine){return new Promise(res=>{this.lis=l=>{onLine&&onLine(l);if(l.startsWith(prefix)){this.lis=null;res(l)}};start&&start()})}
  /* every request has a time limit; on failure or hang the worker is restarted so the next request works */
  run(fn,ms=30000){const p=this.q.then(()=>this._boot()).then(()=>new Promise((res,rej)=>{const to=setTimeout(()=>rej(new Error('engine timeout')),ms);Promise.resolve().then(fn).then(v=>{clearTimeout(to);res(v)},e=>{clearTimeout(to);rej(e)})}))
    .catch(e=>{this.reset();throw e});this.q=p.catch(()=>{});return p}
  reset(){try{this.w&&this.w.terminate()}catch(e){}this.w=null;this.ready=null;this.lis=null;this.curElo=null}
  newGame(){return this.run(()=>{this.send('ucinewgame');return this._wait('readyok',()=>this.send('isready'))})}
  /* opts: {depth, movetime, multipv, elo}. Returns {best, lines:[{move,cp,mate,pv,depth}]} with scores from the side to move */
  analyse(fen,opts={}){return this.run(async()=>{
    const mpv=opts.multipv||1;
    const lim=opts.elo&&opts.elo>=1320;
    if(this.curElo!==(lim?opts.elo:0)){
      this.send('setoption name UCI_LimitStrength value '+(lim?'true':'false'));
      if(lim)this.send('setoption name UCI_Elo value '+Math.min(3190,opts.elo));
      this.curElo=lim?opts.elo:0}
    this.send('setoption name MultiPV value '+mpv);
    await this._wait('readyok',()=>this.send('isready'));
    const lines={};
    const go=opts.depth?'go depth '+opts.depth:'go movetime '+(opts.movetime||500);
    const bm=await this._wait('bestmove',()=>{this.send('position fen '+fen);this.send(go)},l=>{
      if(!l.startsWith('info')||l.indexOf(' pv ')<0)return;
      const m=l.match(/ depth (\d+).* multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/);if(!m)return;
      lines[m[2]]={depth:+m[1],cp:m[3]=='cp'?+m[4]:null,mate:m[3]=='mate'?+m[4]:null,pv:m[5].split(' '),move:m[5].split(' ')[0]}});
    const best=bm.split(' ')[1];
    const arr=Object.keys(lines).sort((a,b)=>a-b).map(k=>lines[k]);
    return{best:best&&best!='(none)'?best:null,lines:arr}})}
  stop(){this.send('stop')}
}
/* score helpers: cp from side to move → number (mate = ±10000 minus distance) */
Engine.val=l=>l?(l.mate!=null?(l.mate>0?10000-l.mate*10:-10000-l.mate*10):l.cp):0;
Engine.winPct=cp=>50+50*(2/(1+Math.exp(-0.00368208*Math.max(-1500,Math.min(1500,cp))))-1);
window.CHEngine=Engine;
})();
