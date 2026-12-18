// Export the same daily rules used by the single-file game to the score service.
const fs=require('node:fs');
const src=fs.readFileSync('index.html','utf8').replaceAll('\r','');
function part(first,next){
 const a=src.indexOf(first),b=src.indexOf(next,a+1);
 if(a<0||b<=a)throw Error('Missing rule: '+first);
 return src.slice(a,b).trim();
}
const code=[
 '// Generated from Field Shift · MIT, 2026 Agent Herding contributors.',
 part('const shapes =','function solve('),
 part('function hash(s)','const levels='),
 part('const modes=','const blank='),
 part('function check(s)','function load()'),
 part('function drawShape(s)','function rotateNext()'),
 part('function rotatePiece(s)','function mount(s)'),
 part('function step(s,d,frames)','function record()'),
 `export function verify(day,dif,path){
  if(typeof path!=='string'||!/^[0-9a-f]{60}$/.test(path)||![0,1,2].includes(dif))throw Error('invalid run');
  const s=fresh('daily',0,null,day,dif);
  for(const hex of path){
   const code=parseInt(hex,16);
   for(let i=0;i<(code>>2);i++)rotatePiece(s);
   step(s,code&3);
  }
  if(!s.done||s.replay!==path)throw Error('invalid replay');
  return {score:s.score,lines:s.lines};
 }`
].join('\n\n')+'\n';
if(process.argv[2])fs.writeFileSync(process.argv[2],code);
else process.stdout.write(code);
