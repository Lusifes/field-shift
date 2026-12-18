// Generated from Field Shift · MIT, 2026 Agent Herding contributors.

const shapes = [[0,1],[0,8],[0,1,2],[0,8,16],[0,1,8],[0,1,9],[0,8,9],[1,8,9],[0,1,8,9],[0,1,2,9],[1,2,8,9],[0,8,16,17],[0,1,8,16],[0,1,2,8],[0,1,2,10]];
const delta = n => [-n,1,n,-1];
function travel(pieces,n,d,frames){
  let a = pieces.map(p=>({...p,c:p.c.slice()})), stars=0, lines=0,waves=0;
  const step=delta(n)[d];
  for(;;){
    const from=frames?a.map(p=>({...p,c:p.c.slice()})):null;
    let occ=new Int32Array(n*n);
    for(const p of a) for(let x of p.c) occ[x]=p.id;
    let more=true;
    while(more){
      more=false;
      for(const p of a){
        if(p.fixed || p.c.some(x=>x+step<0||x+step>=n*n||(d===1 && x%n===n-1)||(d===3 && x%n===0)||(occ[x+step] && occ[x+step]!==p.id))) continue;
        for(let x of p.c) occ[x]=0;
        for(let i=0;i<p.c.length;i++){p.c[i]+=step;occ[p.c[i]]=p.id}
        if(p.star>=0)p.star+=step;
        more=true;
      }
    }
    const row=new Uint8Array(n), col=new Uint8Array(n), hit=[];
    for(const p of a) if(!p.fixed) for(let x of p.c){row[Math.floor(x/n)]++;col[x%n]++}
    const count=row.filter(v=>v===n).length+col.filter(v=>v===n).length;
    if(frames)frames.push({a:a.slice(),hit,from});
    if(!count)break;
    lines+=count; waves++;
    a=a.map(p=>{
      let star=p.star;
      const c=p.c.filter(x=>{
        if(row[Math.floor(x/n)]!==n&&col[x%n]!==n)return true;
        if(star===x){stars++;star=-1}
        hit.push(x);return false;
      });
      return {...p,c,star}
    }).filter(p=>p.c.length);
    // A cut can leave disconnected pieces. Split the remaining cells by edge contact.
    let id=Math.max(0,...a.map(p=>p.id))+1;
    const parts=[];
    for(const p of a){
      const pool=new Set(p.c);
      while(pool.size){
        const c=[pool.values().next().value];pool.delete(c[0]);
        for(let x of c)for(let y of pool)if(Math.abs(x%n-y%n)+Math.abs(Math.floor(x/n)-Math.floor(y/n))===1){c.push(y);pool.delete(y)}
        parts.push({...p,id:c.includes(p.c[0])?p.id:id++,c,star:c.includes(p.star)?p.star:-1})
      }
    }
    a=parts;
  }
  return {a,stars,lines,waves}
}
function key(a){return a.map(p=>(p.fixed?'#':'')+p.c.join('.')+':'+p.star).sort().join('|')}

function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function random(s){
  s.seed=(s.seed+0x6d2b79f5)>>>0;let t=s.seed;
  t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;
}

const modes=['story','daily','flow'],arrows=['↑','→','↓','←'];

function check(s){
 const used=new Set(),ids=new Set(),num=x=>Number.isSafeInteger(x)&&x>=0;
 if(!modes.includes(s.mode)||![7,8,9].includes(s.n)||!num(s.steps)||!num(s.score)||!num(s.lines)||!num(s.seed)||!num(s.got)||!num(s.forgot)||!Array.isArray(s.a)||typeof s.done!=='boolean'||!num(s.lv)||s.lv>=24||![0,1,2].includes(s.dif)||typeof s.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s.date))throw Error('state');
 if(s.mode!=='story'&&(!Array.isArray(s.next)||!s.next.length||!s.next.every(x=>num(x)&&x<32)||!num(s.color)||s.color>4))throw Error('preview');
 if(s.custom&&(!/^\d{6}$/.test(s.custom.code)||!Number.isInteger(s.custom.pins)||s.custom.pins<0||s.custom.pins>3||!Array.isArray(s.custom.stars)||!Array.isArray(s.custom.board)||!Array.isArray(s.custom.fixed)||typeof s.custom.path!=='string'||!/^[0123]{2,7}$/.test(s.custom.path)))throw Error('custom');
 for(const p of s.a){
  if(!num(p.id)||!p.id||ids.has(p.id)||!num(p.color)||p.color>4||!p.c.length||p.star!==-1&&!p.c.includes(p.star))throw Error('piece');
  ids.add(p.id);
  for(let x of p.c){if(!num(x)||x>=s.n*s.n||used.has(x))throw Error('collision');used.add(x)}
 }
 if(s.mode==='story'&&(s.n!==8||s.got+s.a.filter(p=>p.star>=0).length!==(s.custom??levels[s.lv]).stars.length||s.done!==(s.got===(s.custom??levels[s.lv]).stars.length)))throw Error('stars');
 if(s.mode==='daily'&&(s.steps>60||s.done!==(s.steps===60)))throw Error('daily');
}

function drawShape(s){
 const list=shapes.slice(0,[8,13,15][s.dif]);
 s.next=list[Math.floor(random(s)*list.length)].slice();
 s.color=Math.floor(random(s)*5);
}

function rotatePiece(s){
 const h=Math.max(...s.next.map(x=>Math.floor(x/8)));
 s.next=s.next.map(x=>(x%8)*8+h-Math.floor(x/8));
 if(s.mode==='daily'&&typeof s.replay==='string')s.spin=(s.spin+1)%4
}
function place(s,d){
 const n=s.n,maxX=Math.max(...s.next.map(x=>x%8)),maxY=Math.max(...s.next.map(x=>Math.floor(x/8)));
 const blocked=new Set(s.a.flatMap(p=>p.c));
 const k=n-(d%2?maxY:maxX),first=Math.floor(random(s)*k);
 for(let i=0;i<k;i++){
  const u=(first+i)%k,x0=d===1?0:d===3?n-1-maxX:u,y0=d===2?0:d===0?n-1-maxY:u;
  const c=s.next.map(x=>x0+x%8+n*(y0+Math.floor(x/8)));
  if(c.some(x=>blocked.has(x)))continue;
  const id=Math.max(0,...s.a.map(p=>p.id))+1;
  s.a.push({id,c,color:s.color,star:-1});drawShape(s);return true
 }
 return false
}
function fresh(mode,lv=data.lv,custom=null,day=dateKey(),dif=data.dif){
 const s={mode,lv,dif,n:mode==='story'?8:9-dif,date:day,steps:0,lines:0,score:0,got:0,forgot:0,done:false,undo:[],a:[],seed:hash(mode==='daily'?day+'-'+dif+'-night2':String(Math.random()))};
 if(mode==='daily'){s.replay='';s.spin=0}
 if(mode==='story'){
  if(custom)s.custom=custom;
  s.a=unpack(custom??levels[lv])
 }else{
  drawShape(s);
  for(let i=0;i<3+dif;i++){
   if(!place(s,2))throw Error('initial spawn');
   s.a=travel(s.a,s.n,2).a
  }
 }
 check(s);return s
}

function step(s,d,frames){
 const before=s.a,story=s.mode==='story';
 if(s.mode==='daily'&&typeof s.replay==='string'){
  s.replay+=(4*s.spin+d).toString(16);
  s.spin=0
 }
 function fall(){
  const q=travel(s.a,s.n,d,frames);
  s.a=q.a;s.lines+=q.lines;s.got+=q.stars;
  s.score+=q.lines*260+Math.max(0,q.lines-1)*180+(q.waves-Number(q.waves>0))*260
 }
 fall();
 if(story&&key(before)===key(s.a))return false;
 s.steps++;
 if(story)s.done=s.got===(s.custom??levels[s.lv]).stars.length;
 else{
  while(!place(s,d)){
   if(s.mode==='flow'){s.done=true;break}
   if(!s.a.length)throw Error('spawn');
   s.a=s.a.slice(1);s.forgot++;s.score=Math.max(0,s.score-80)
  }
  if(!s.done){fall();s.score+=4}
  if(s.mode==='daily'&&s.steps===60)s.done=true
 }
 check(s);return true
}

export function verify(day,dif,path){
  if(typeof path!=='string'||!/^[0-9a-f]{60}$/.test(path)||![0,1,2].includes(dif))throw Error('invalid run');
  const s=fresh('daily',0,null,day,dif);
  for(const hex of path){
   const code=parseInt(hex,16);
   for(let i=0;i<(code>>2);i++)rotatePiece(s);
   step(s,code&3);
  }
  if(!s.done||s.replay!==path)throw Error('invalid replay');
  return {score:s.score,lines:s.lines};
 }
