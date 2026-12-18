// Run from the repository root with Node 20+.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const logic=src.slice(0,src.indexOf('const $='))+src.slice(src.indexOf('const dateKey='),src.indexOf('const modal='));
const sandbox={assert,console,structuredClone};
vm.runInNewContext(logic+'\n('+test.toString()+')()',sandbox,{timeout:60000});
function test(){
 let testSeed={seed:1474};
 Math.random=()=>random(testSeed);
 assert.equal(levels.length,24);
 assert.equal(levels[0].path,'2');
 for(const [i,l] of levels.entries()){
  let s=fresh('story',i);
  assert.equal(solve(s.a,8,l.path.length-1,Infinity),null);
  for(const d of l.path){assert(!s.done);assert(step(s,+d,[]))}
  assert(s.done);assert.equal(s.got,l.stars.length);
 }
 console.log('Shortest solutions verified:',levels.map(l=>l.path.length).join(','));
 let lab=0;
 for(let pins=0;pins<4;pins++)for(let i=0;i<10;i++){
  const code=String(100001+i),l=generate(code,pins);
  assert(l);assert.equal(JSON.stringify(l),JSON.stringify(generate(code,pins)));
  let s=fresh('story',0,l);
  for(const d of l.path)assert(step(s,+d,[]));
  assert(s.done);lab++
 }
 console.log('Reproducible generated puzzles:',lab);
 let total=0,ended=0;
 for(data.dif=0;data.dif<3;data.dif++){
  for(let trial=1;trial<=12;trial++){
   const rng={seed:trial},s=fresh('daily'),r=fresh('daily'),flow=fresh('flow');
   flow.seed=trial;
   for(let j=1;j<=60;j++){
    const d=Math.floor(random(rng)*4);
    const prev=snapshot(s);
    step(s,d,[]);step(r,d,[]);step(prev,d,[]);
    assert.equal(JSON.stringify(s),JSON.stringify(r));
    assert.equal(JSON.stringify(snapshot(s)),JSON.stringify(prev));
    assert.equal(s.done,j===60);
    total++;
   }
   for(let j=0;j<350&&!flow.done;j++)step(flow,Math.floor(random(rng)*4),[]);
   if(flow.done)ended++;
  }
 }
 assert(ended>0);console.log('Daily moves and replay checks:',total,'Endless runs ending by 350 moves:',ended,'/ 36');
}
