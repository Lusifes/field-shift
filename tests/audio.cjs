// Run from the repository root with Node.js, Playwright and Edge.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const headed=process.env.AUDIO_HEADED==='1';
 const browser=await chromium.launch({channel:'msedge',headless:!headed,args:['--disable-audio-output']});
 try {
  const context=await browser.newContext({viewport:{width:375,height:720}});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(7500);
  const click=name=>page.click('[data-do="'+name+'"]:visible');
  const ready=()=>page.waitForFunction(()=>ac?.state==='running'&&player&&scoreBuffer?.duration>113);
  const report=()=>page.evaluate(()=>({music:data.musicVolume,fx:data.fxVolume,enabled:data.sound,musicOn:data.music}));
  const url=process.argv[2]||pathToFileURL(path.resolve('index.html')).href;
  await page.goto(url);
  assert.deepEqual(await report(),{music:66,fx:58,enabled:false,musicOn:true});
  await page.evaluate(()=>{
   const copy=JSON.parse(localStorage.getItem(KEY));delete copy.musicVolume;delete copy.fxVolume;
   copy.best[0]=1;localStorage.setItem(KEY,JSON.stringify(copy))
  });
  await page.reload();
  assert(await page.evaluate(()=>data.best[0]===1&&writeOK&&data.musicVolume===66&&data.fxVolume===58));
  await click('sound');await ready();await click('settings');
  await page.waitForFunction(()=>ac.currentTime>.5);
  console.log('Playing',await page.evaluate(()=>[scoreBuffer.numberOfChannels,scoreBuffer.sampleRate,scoreBuffer.duration]));
  if(process.env.AUDIO_SCREEN)await page.screenshot({path:process.env.AUDIO_SCREEN});
  await page.locator('#musicVolume').press('Home');await page.waitForTimeout(330);
  assert(await page.evaluate(()=>musicBus.gain.value<.001&&fxBus.gain.value>.3));
  await page.locator('#musicVolume').press('End');await page.locator('#fxVolume').press('Home');
  await page.waitForTimeout(330);
  console.log('Mixer',await report(),await page.evaluate(()=>[ac.state,musicBus.gain.value,fxBus.gain.value,ac.currentTime]));
  assert(await page.evaluate(()=>musicBus.gain.value>.99&&fxBus.gain.value<.001));
  await click('musicSet');
  const paused=await page.evaluate(()=>[playFrom,player===null]);
  assert(paused[0]>0&&paused[1]);
  await click('musicSet');await ready();
  assert.equal(await page.evaluate(()=>playFrom),paused[0]);
  await click('soundSet');await page.waitForFunction(()=>ac.state==='suspended');
  await page.reload();
  assert.deepEqual(await report(),{music:100,fx:0,enabled:false,musicOn:true});
  await click('sound');await ready();
  await page.evaluate(()=>{
   window.audioStates=[];
   ac.onstatechange=()=>audioStates.push(ac.state);
  });
  // Headless Edge treats every tab as visible. Simulate only the browser's
  // visibility signal there. The mixer and AudioContext remain real.
  const visibility=hidden=>page.evaluate(hidden=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
   document.dispatchEvent(new Event('visibilitychange'))
  },hidden);
  if(headed){const other=await context.newPage();await other.bringToFront()}
  else await visibility(true);
  await new Promise(resolve=>setTimeout(resolve,460));
  const away=await page.evaluate(()=>[document.hidden,ac.state]);
  if(headed)await page.bringToFront();else await visibility(false);
  await page.waitForTimeout(330);
  const back=await page.evaluate(()=>[document.hidden,ac.state]);
  console.log(headed?'Tab switch':'Simulated visibility event',away,back,await page.evaluate(()=>audioStates));
  assert.deepEqual(away,[true,'suspended']);assert.deepEqual(back,[false,'running']);
  assert.deepEqual(errors,[]);
  console.log('Audio decode, independent gain controls, pause/resume and old save verified')
 }finally{await browser.close()}
})()
