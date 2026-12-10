// Tiny stand-in for Firebase Realtime Database, used only for local tests of the online mode.
// Protocol (JSON over WebSocket): {id,op,...} -> {id,ok,val}; subscriptions push {sid,val}.
const {WebSocketServer}=require('ws');
const PORT=+process.argv[2]||8799;
let data={};let nextId=1;
const segs=p=>String(p).split('/').filter(Boolean);
function getAt(p){let o=data;for(const s of segs(p)){if(o==null||typeof o!='object')return null;o=o[s]}return o===undefined?null:o}
function clean(o){if(o&&typeof o=='object'){for(const k of Object.keys(o)){o[k]=clean(o[k]);if(o[k]==null)delete o[k]}if(!Object.keys(o).length)return null}return o}
function setAt(p,v){v=v==null?null:JSON.parse(JSON.stringify(v));const ss=segs(p);if(!ss.length){data=clean(v)||{};return}
  let o=data;for(let i=0;i<ss.length-1;i++){if(o[ss[i]]==null||typeof o[ss[i]]!='object')o[ss[i]]={};o=o[ss[i]]}
  if(v==null)delete o[ss[ss.length-1]];else o[ss[ss.length-1]]=v;data=clean(data)||{}}
const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x=='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((a,k2)=>(a[k2]=x[k2],a),{}):x);
const subs=new Map();// key -> {ws,sid,path,last}
function notify(){for(const [,s] of subs){const sid=s.sid;const v=getAt(s.path),j=stable(v);if(j!==s.last){s.last=j;try{s.ws.send(JSON.stringify({sid,val:v}))}catch(e){}}}}
const wss=new WebSocketServer({port:PORT});
let cidN=0;wss.on('connection',ws=>{ws.cid=++cidN;const disc=new Set();
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}let val=null,ok=true;
    switch(m.op){
      case 'auth':val='u'+(nextId++)+Math.random().toString(36).slice(2,6);break;
      case 'now':val=Date.now();break;
      case 'get':val=getAt(m.path);break;
      case 'set':setAt(m.path,m.val);break;
      case 'update':for(const k of Object.keys(m.val||{}))setAt(m.path+'/'+k,m.val[k]);break;
      case 'remove':setAt(m.path,null);break;
      case 'cas':if(stable(getAt(m.path))===stable(m.expect)){setAt(m.path,m.val)}else{ok=false;val=getAt(m.path)}break;
      case 'findEq':{const o=getAt(m.path)||{};val=Object.keys(o).sort().filter(k=>o[k]&&o[k][m.child]===m.eq).slice(0,m.limit||5).map(k=>({key:k,val:o[k]}));break}
      case 'top':{const o=getAt(m.path)||{};val=Object.keys(o).map(k=>({key:k,val:o[k]})).sort((a,b)=>(b.val[m.child]||0)-(a.val[m.child]||0)).slice(0,m.limit||50);break}
      case 'sub':subs.set(ws.cid+':'+m.sid,{ws,sid:m.sid,path:m.path,last:undefined});break;
      case 'unsub':subs.delete(ws.cid+':'+m.sid);break;
      case 'disc':disc.add(m.path);break;
      case 'undisc':disc.delete(m.path);break;
    }
    if(m.id)ws.send(JSON.stringify({id:m.id,ok,val}));notify()});
  ws.on('close',()=>{for(const p of disc)setAt(p,null);for(const [sid,s] of subs)if(s.ws===ws)subs.delete(sid);notify()})});
console.log('mockdb on',PORT);
