import {verify} from './replay.mjs';
const order="score DESC, lines DESC, submitted ASC, id ASC";
const firstDay='2026-12-18';
function minusDays(day,count){
 return new Date(Date.parse(day)-count*86400000).toISOString().slice(0,10)
}
function historyRows(day,span,results){
 const byDate=new Map(results.map(row=>[row.day,row]));
 return Array.from({length:span},(_,i)=>{
  const date=minusDays(day,span-1-i);
  if(date<firstDay)return {day:date,players:null,finished:null,returning:null,unknown:null,confirmed:null};
  // Only a successful grouped query with no row on a tracked day means zero.
  const r=byDate.get(date);
  if(!r)return {day:date,players:0,finished:0,returning:0,unknown:0,confirmed:0};
  const {players,finished,confirmed,unknown}=r;
  return {day:date,players,finished,confirmed,unknown,returning:unknown===0?confirmed:null}
 })
}
const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
async function digest(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function board(request,db){
 const u=new URL(request.url),origin=request.headers.get('Origin');
 const headers={'Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600'};
 const respond=(o,status=200)=>Response.json(o,{headers,status});
 const fail=(error,status=400)=>respond({error},status);
 if(origin&&origin!=='https://lusifes.github.io'&&origin!==u.origin)return fail('origin',403);
 if(origin)headers['Access-Control-Allow-Origin']=origin;
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 const today=new Date().toISOString().slice(0,10);
 try{
  if(request.method==='GET'){
   const day=u.searchParams.get('day')??today;
   const d=u.searchParams.get('dif');
   if(!validDay(day)||day>today||!['0','1','2'].includes(d))return fail('date');
   const span=u.searchParams.get('trend');
   if(span!==null&&(!['7','30'].includes(span)||day<'2000-01-01'))return fail('range');
   const queries=[
    db.prepare('SELECT count(*) AS players,count(CASE WHEN daily=1 THEN 1 END) AS daily,count(CASE WHEN finished=1 THEN 1 END) AS finished FROM visits WHERE day=?').bind(day),
    db.prepare('SELECT nickname,score,lines FROM scores WHERE day=? AND difficulty=? ORDER BY '+order+' LIMIT 50').bind(day,+d)
   ];
   if(span)queries.push(db.prepare(`SELECT day,count(*) AS players,sum(finished) AS finished,
     count(CASE WHEN return_visit=1 THEN 1 END) AS confirmed,
     count(CASE WHEN return_visit IS NULL THEN 1 END) AS unknown
     FROM visits WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day`).bind(minusDays(day,+span-1),day));
   const [counts,top,trend]=await db.batch(queries);
   const result={day,dif:+d,...counts.results[0],top:top.results};
   if(span)Object.assign(result,{today,firstDay,trend:historyRows(day,+span,trend.results)});
   return respond(result);
  }
  if(request.method!=='POST'||!origin)return fail('method',405);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return fail('format',415);
  if(!request.body||Number(request.headers.get('Content-Length'))>1024)return fail('size',413);
  const bytes=new Uint8Array(1024);
  let length=0;
  for await (const chunk of request.body){
   if(length+chunk.length>1024)return fail('size',413);
   bytes.set(chunk,length);length+=chunk.length;
  }
  let p;
  try{p=JSON.parse(new TextDecoder().decode(bytes.subarray(0,length)))}catch{return fail('json')}
  if(!p||p.day!==today)return fail('date',409);
  if(typeof p.tag!=='string'||!/^[a-f0-9]{64}$/.test(p.tag))return fail('identity');
  if(!['play','daily','finish','submit','verify'].includes(p.event))return fail('event');
  if('returning' in p&&typeof p.returning!=='boolean')return fail('returning');
  const returning='returning' in p?Number(p.returning):null;
  const actor=await digest(p.day+':'+p.tag);
  const finished=['finish','submit','verify'].includes(p.event);
  if(finished){
   if(![0,1,2].includes(p.dif)||typeof p.replay!=='string'||!/^[a-f0-9]{60}$/.test(p.replay))return fail('replay',422);
   const v=verify(today,p.dif,p.replay);
   if(p.score!==v.score||p.lines!==v.lines)return fail('score',422);
   if(p.event==='verify')return respond({verified:true,...v});
  }
  const visit=db.prepare(`INSERT INTO visits(day,actor,daily,finished,return_visit) VALUES(?,?,?,?,?)
    ON CONFLICT(day,actor) DO UPDATE SET daily=max(visits.daily,excluded.daily),
    finished=max(visits.finished,excluded.finished),return_visit=coalesce(visits.return_visit,excluded.return_visit)
    WHERE visits.daily<excluded.daily OR visits.finished<excluded.finished
       OR (visits.return_visit IS NULL AND excluded.return_visit IS NOT NULL)`)
    .bind(today,actor,p.event==='play'?0:1,finished?1:0,returning);
  if(p.event!=='submit'){
   await visit.run();
   return respond({ok:true});
  }
  if(typeof p.nickname!=='string'||!/^([\p{L}\p{N}_-]){1,12}$/u.test(p.nickname))return fail('nickname');
  const upsert=db.prepare(`INSERT INTO scores(day,difficulty,actor,nickname,score,lines,submitted)
   VALUES(?,?,?,?,?,?,?) ON CONFLICT(day,difficulty,actor) DO UPDATE SET
   nickname=excluded.nickname,score=excluded.score,lines=excluded.lines,submitted=excluded.submitted
   WHERE excluded.score>scores.score OR (excluded.score=scores.score AND excluded.lines>scores.lines)`)
   .bind(today,p.dif,actor,p.nickname,p.score,p.lines,Date.now());
  const mine=db.prepare('SELECT pos,nickname,score,lines FROM (SELECT ROW_NUMBER() OVER (ORDER BY '+order+') AS pos, actor,nickname,score,lines FROM scores WHERE day=? AND difficulty=?) WHERE actor=?').bind(today,p.dif,actor);
  const [,saved,rank]=await db.batch([visit,upsert,mine]);
  return respond({ok:true,improved:saved.meta.changes>0,mine:rank.results[0]});
 }catch(e){console.error('board error',e.name);return fail('unavailable',503)}
}
