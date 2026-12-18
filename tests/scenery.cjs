// Run from the repository root with Node.js, Playwright and Edge. No moves or score submissions.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-audio-output']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:768}});
  p.setDefaultTimeout(12000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const click=k=>p.click('[data-do="'+k+'"]');
  const scene=id=>p.waitForFunction(id=>scenery.id===id&&!scenery.previous&&document.body.dataset.scene===String(id),id);
  const song=id=>p.waitForFunction(id=>player&&data.track===id&&loadedId===id,id);
  const state=()=>p.evaluate(()=>JSON.stringify(S));
  const frame=()=>p.evaluate(async()=>{
   const c=$('sky'),rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rgba))).join('-')
  });
  const shot=async label=>{if(process.env.SCENE_SCREEN)await p.screenshot({path:process.env.SCENE_SCREEN+label+'.png'})};
  await p.goto(process.argv[2]||pathToFileURL(path.resolve('index.html')).href);
  await p.evaluate(()=>{
   const old=JSON.parse(localStorage.getItem(KEY));delete old.scene;old.track=2;old.order='sequence';old.upcoming=[];
   old.best[1]=1;localStorage.setItem(KEY,JSON.stringify(old))
  });
  await p.reload();await scene(2);
  assert(await p.evaluate(()=>data.scene==='auto'&&writeOK&&data.best[1]===1));
  const original=await state();
  await click('scenes');
  const hashes=new Set();
  for(let id=0;id<4;id++){
   await click('scene'+id);
   assert(await p.evaluate(()=>!!scenery.previous));
   await scene(id);
   const still=await frame();hashes.add(still);
   await p.waitForTimeout(300);
   assert.notEqual(await frame(),still);
   assert(await p.evaluate(()=>!data.sound&&$('scene'+data.scene).getAttribute('aria-pressed')==='true'));
   await click('close');await shot(id);await click('scenes')
  }
  assert.equal(hashes.size,4);
  await shot('picker');
  await p.reload();await scene(3);
  assert(await p.evaluate(()=>data.track===2&&data.scene===3&&writeOK));
  await click('radio');await click('track1');await song(1);await scene(3);
  await click('advance');await song(2);await scene(3);
  await click('previous');await song(1);await scene(3);
  await p.locator('#modal [data-do="scenes"]').click();await click('followMusic');await scene(1);
  assert(await p.evaluate(()=>data.scene==='auto'&&player&&loadedId===1));
  await click('close');await click('radio');await click('advance');await song(2);await scene(2);
  // Finish a real source and keep the picker open during the automatic change.
  await p.evaluate(()=>{$('seek').value=86.4;$('seek').dispatchEvent(new Event('change'))});
  await p.locator('#modal [data-do="scenes"]').click();await song(3);await scene(3);
  assert.equal(await p.textContent('#sceneStatus'),'深海');
  await click('close');await click('settings');await click('reduce');await click('lang');await click('close');
  await click('scenes');
  for(const id of [1,2,3,0]){
   await click('scene'+id);
   assert(await p.evaluate(()=>!scenery.animate&&!scenery.previous));
   const a=await frame();await p.waitForTimeout(280);assert.equal(await frame(),a)
  }
  for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[901,740],[1024,768],[1440,900]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>Math.abs(scenery.base.width/scenery.base.height-innerWidth/innerHeight)<.015);
   assert(await p.evaluate(()=>modal.scrollWidth<=modal.clientWidth&&document.documentElement.scrollWidth<=innerWidth&&
    $('logo').getBoundingClientRect().right<$('actions').getBoundingClientRect().left&&
    Math.abs($('logo').getBoundingClientRect().top-$('actions').getBoundingClientRect().top)<25),'layout '+width);
   if(width===360)await shot('phone')
  }
  await click('close');await click('settings');await click('reduce');await click('close');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!scenery.animate);
  await click('scenes');await click('followMusic');await scene(3);
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForFunction(()=>scenery.animate);
  await p.evaluate(()=>{for(const n of [1,0,3,1,2])$('scene'+n).click()});
  await scene(2);
  assert.equal(await state(),original);assert.deepEqual(errors,[]);
  console.log('Verified four animated scenes, crossfades, manual and automatic song changes, pin, migration, reduced motion and responsive layouts.')
 }finally{await browser.close()}
})()
