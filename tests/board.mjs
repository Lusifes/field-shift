// Node 24, no network or production data.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {verify} from '../server/replay.mjs';
import {board} from '../server/board.mjs';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('server/schema.sql','utf8'));
const db={
 prepare(q){return {bind(...args){const stmt=sql.prepare(q);return {run(){
  if(q.startsWith('SELECT'))return {results:stmt.all(...args)};
  return {meta:stmt.run(...args)}
 }}}}},
 batch(stmts){return stmts.map(s=>s.run())}
};
const day=new Date().toISOString().slice(0,10),tag='a'.repeat(64),dif=1;
async function send(body,status=200){
 const req=new Request('https://example.test/v1?dif=1&day='+day,body?{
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
