const {chromium}=require('playwright'),assert=require('node:assert/strict'); (async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});p.setDefaultTimeout(3000);const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e)});await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);const snap=async file=>p.screenshot(),click=async id=>p.click('[data-do="'+id+'"]'),idle=async()=>p.waitForFunction(()=>!busy);
const get=()=>p.evaluate(()=>JSON.stringify(S)),view=async(width,height)=>p.setViewportSize({width,height});
await snap('desktop');
await click('sound');await p.waitForFunction(()=>ac&&ac.state==='running');
await p.waitForFunction(()=>player&&scoreBuffer&&scoreBuffer.duration>113);
console.log('Audio:',await p.evaluate(()=>[ac.state,scoreBuffer.duration]));
await click('sound');await p.waitForFunction(()=>ac.state==='suspended');
await view(360,740);await snap('phone');
let cd=await p.context().newCDPSession(p);
for(const [type,y] of [['touchStart',260],['touchMove',360],['touchEnd',0]])await cd.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:160,y}]:[]});
await idle();assert(await p.evaluate(()=>S.done&&S.got===3&&modal.open));await click('forward');
await click('map');await click('level15');await click('hint');
await p.keyboard.press('ArrowDown');await idle();const one=await get();
await p.reload();assert.equal(await get(),one);await click('undo');assert.equal(await p.evaluate(()=>S.steps),0);
await p.keyboard.press('s');await idle();assert.equal(await get(),one);
await view(1440,900);await snap('rocks');
await click('map');await snap('map');await click('lab');await p.fill('#code','100001');await click('generate');
assert.equal(await p.evaluate(()=>S.custom.code),'100001');const room=await get();await p.reload();assert.equal(await get(),room);
await click('daily');await snap('daily');await click('rotate');await p.keyboard.press('a');await idle();const daily=await get();
await click('flow');await click('difficulty');await click('dif-2');assert.equal(await p.evaluate(()=>S.n),7);
await click('daily');assert.equal(await get(),daily);
await click('settings');await click('reduce');await click('lang');await click('close');
for(const [w,h] of [[360,640],[390,844],[768,1024],[1024,768],[1280,720],[1920,1080]]){
 await view(w,h);await p.waitForTimeout(100);
 const layout=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,$('board').getBoundingClientRect().bottom,$('tools').getBoundingClientRect().bottom]);
 console.log(w,h,layout);assert(layout[0]<=w&&layout[2]<=h&&layout[3]<=h);
 if(w===360)await snap('tiny');
}
for(let i=1;i<60;i++)await p.keyboard.press(['s','a','d','w'][i%4]);
assert(await p.evaluate(()=>S.done&&S.steps===60&&modal.open&&data.records.daily1.length===1));
await click('share');assert((await p.inputValue('#share')).includes('Daily'));await click('close');
await click('story');assert.equal(await get(),room);
await click('map');await click('level0');
for(let i=0;i<24;i++){
 const path=await p.evaluate(()=>levels[S.lv].path);
 for(let d of path)await p.keyboard.press(['w','d','s','a'][+d]);
 assert(await p.evaluate(()=>S.done&&modal.open));
 if(i<23)await click('forward');
}
assert.equal(await p.evaluate(()=>Object.keys(data.best).length),24);
await p.click('dialog[open] [data-do="map"]');await snap('all');
await click('close');
await p.evaluate(()=>{data.slots.daily.date='2000-01-01';save()});
await click('daily');await click('today');assert(await p.evaluate(()=>S.date===dateKey()&&S.steps===0));
await p.evaluate(()=>localStorage.setItem(KEY,'broken'));await p.reload();
assert(await p.evaluate(()=>!writeOK&&!$('warning').hidden&&localStorage.getItem(KEY)==='broken'));
console.log('Touch, undo, resume, replay, rotation, modes, English, 60 moves, share, all 24 wins, corrupt storage verified.');
assert.deepEqual(errors,[])}finally{await browser.close()}})()
