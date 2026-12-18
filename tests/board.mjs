// Node 24, no network or production data.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {verify} from '../server/replay.mjs';
import {board} from '../server/board.mjs';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('server/schema.sql','utf8'));
sql.exec(readFileSync('server/0001_return_visit.sql','utf8'));
const db={
 prepare(q){return {bind(...args){const stmt=sql.prepare(q);return {run(){
  if(q.startsWith('SELECT'))return {results:stmt.all(...args)};
  return {meta:stmt.run(...args)}
 }}}}},
 batch(stmts){return stmts.map(s=>s.run())}
};
const day=new Date().toISOString().slice(0,10),tag='a'.repeat(64),dif=1;
async function send(body,status=200,params='day='+day){
 const req=new Request('https://example.test/v1?dif=1&'+params,body?{
  method:'POST',headers:{Origin:'https://lusifes.github.io','Content-Type':'application/json'},body:JSON.stringify(body)
 }:{});
 const res=await board(req,db);
 assert.equal(res.status,status);
 return res.json()
}
const runs=['123f','3202','1111','da42'].map(x=>{
 const replay=x.repeat(15);
 return {day,dif,tag,replay,event:'submit',nickname:'Nova',...verify(day,dif,replay)}
}).sort((a,b)=>a.score-b.score||a.lines-b.lines);
const low=runs[0],high=runs.at(-1);
await send({...high,score:high.score+1},422);
await send({...high,replay:'f'},422);
await send({...high,nickname:'<br>'},400);
await send({...high,day:'2000-01-01'},409);
assert.equal((await send()).players,0);
await send({day,tag,event:'play'});
assert.equal((await send()).daily,0);
await send({...low,event:'finish'});
await send({day,tag,event:'daily'});
assert.equal((await send()).top.length,0);
await send(low);await send(high);await send(low);
await send({...high,tag:'b'.repeat(64),nickname:'Echo'});
await send({...low,dif:2,...verify(day,2,low.replay)});
const result=await send();
assert.deepEqual([result.players,result.daily,result.finished],[2,2,2]);
assert.deepEqual(result.top.map(x=>x.nickname),['Nova','Echo']);
assert.equal(result.top[0].score,high.score);
assert(!JSON.stringify(result).includes(tag));
console.log('Daily leaderboard and counts verified');

const source=readFileSync('index.html','utf8');
const identitySource=source.slice(source.indexOf('function dailyIdentity('),source.indexOf('async function requestBoard('));
let record=null;
const identity=vm.runInNewContext(identitySource+';dailyIdentity',{crypto:webcrypto,localStorage:{
 getItem:()=>record,setItem:(_,s)=>{record=s}
}});
const first=identity('2026-12-31');
assert.equal(first.returning,false);
assert.equal(identity('2026-12-31').returning,false);
const second=identity('2027-01-02');
assert.notEqual(first.tag,second.tag);assert.equal(second.returning,true);
assert.equal(identity('2027-01-02').returning,true);
assert.equal(identity('2027-01-02').tag,second.tag);
assert(!record.includes(first.tag));
record=JSON.stringify({day:'2026-12-18',tag});
assert(!('returning' in identity('2026-12-18')));
assert.equal(identity('2026-12-19').returning,true);
await send({day,tag,event:'play',returning:'yes'},400);
await send(null,400,'day='+day+'&trend=10');
const history=async(span,end=day)=>(await send(null,200,'day='+end+'&trend='+span)).trend;
const old=(await history(7)).at(-1);
assert.equal(old.returning,null);assert.equal(old.unknown,2);
for(const flag of [true,true,false])await send({day,tag,event:'daily',returning:flag});
assert.equal((await history(7)).at(-1).confirmed,1);
await send({day,tag:'b'.repeat(64),event:'play',returning:false});
const current=(await history(30)).at(-1);
assert.equal(current.returning,1);assert.equal(current.players,2);assert.equal(current.finished,2);
const ActualDate=globalThis.Date;
try{
 globalThis.Date=class extends ActualDate{
  constructor(...args){if(args.length)super(...args);else super('2028-03-01T04:30:00Z')}
 };
 sql.exec("INSERT INTO visits VALUES ('2028-02-29','fixture',1,1,1)");
 const month=await history(30,'2028-03-01');
 assert.equal(month.length,30);assert.equal(month[0].day,'2028-02-01');
 assert.equal(month.at(-2).day,'2028-02-29');assert.equal(month.at(-2).returning,1);
 assert.equal(month.at(-1).players,0);assert.equal(month.at(-1).returning,0);
 assert.deepEqual(month.slice(-7),await history(7,'2028-03-01'));
 assert.equal((await history(30,'2027-01-05'))[0].players,null);
 assert.equal((await history(7,'2026-12-18'))[5].returning,null);
}finally{globalThis.Date=ActualDate}
console.log('History, gaps, legacy keys, anonymous return flag, dedup and leap day verified');
