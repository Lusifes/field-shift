// Run from the repository root with Node.js, Playwright and Edge.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-audio-output']});
 try{
  const p=await browser.newPage({viewport:{width:360,height:640}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(12000);
  const click=k=>p.locator('[data-do="'+k+'"]:visible').first().click();
  const ready=id=>p.waitForFunction(id=>ac?.state==='running'&&player&&loadedId===id&&data.track===id&&
   player.buffer.numberOfChannels===2&&Math.abs(player.buffer.duration-songs[id].seconds)<.15,id);
  const seek=left=>p.evaluate(left=>{
   $('seek').value=songs[data.track].seconds-left;
   $('seek').dispatchEvent(new Event('change'))
  },left);
  const shot=async label=>{if(process.env.RADIO_SCREEN)await p.screenshot({path:process.env.RADIO_SCREEN+label+'.png'})};
  await p.goto(process.argv[2]||pathToFileURL(path.resolve('index.html')).href);
  await p.evaluate(()=>{
   const old=JSON.parse(localStorage.getItem(KEY));
   delete old.track;delete old.order;delete old.upcoming;
   old.musicVolume=53;old.fxVolume=41;old.best[0]=1;
   localStorage.setItem(KEY,JSON.stringify(old))
  });
  await p.reload();
  const board=await p.evaluate(()=>JSON.stringify(S));
  assert(await p.evaluate(()=>writeOK&&data.musicVolume===53&&data.fxVolume===41&&data.best[0]===1&&data.order==='shuffle'&&data.track===0));
  assert(await p.evaluate(()=>{
   const old=data;data=structuredClone(data);
   try{
    let last=-1;
    for(let i=0;i<1000;i++){
     const round=new Set();
     for(let j=0;j<4;j++){
      if(data.track===last||peekTrack()===data.track)return false;
      last=data.track;round.add(last);data.track=navigateTrack(1)
     }
     if(round.size!==4)return false
    }
    return true
   }finally{data=old;played.length=0}
  }));
  await shot('home');await click('radio');await click('track1');await ready(1);await shot('jazz');
  assert(await p.evaluate(()=>modal.scrollWidth<=modal.clientWidth));
  await click('advance');
  const next=await p.evaluate(()=>data.track);
  assert.notEqual(next,1);await click('previous');await ready(1);
  await click('advance');await ready(next);
  await p.evaluate(()=>{for(const t of [3,0,1,3,2])$('track'+t).click()});
  await ready(2);
  await click('repeat');await ready(2);await seek(.7);await ready(2);
  await p.waitForFunction(()=>player?.loop&&position()<1);
  assert.equal(await p.evaluate(()=>data.track),2);
  await click('sequence');await ready(2);await seek(2.5);
  await p.waitForFunction(()=>pendingAudio?.track===3);
  await ready(3);await shot('ocean');
  await click('playPause');
  const from=await p.evaluate(()=>playFrom);
  assert(await p.evaluate(()=>!player&&data.sound&&!data.music));
  await click('playPause');await ready(3);
  assert.equal(await p.evaluate(()=>playFrom),from);
  await seek(.7);await ready(0);
  await click('shuffle');await ready(0);
  const upcoming=await p.evaluate(()=>peekTrack());
  await seek(.7);await ready(upcoming);
  await p.locator('#radioVolume').press('End');
  assert.equal(await p.evaluate(()=>JSON.stringify(S)),board);
  const state=()=>p.evaluate(()=>[data.track,data.order,data.upcoming,data.musicVolume,data.fxVolume,data.music,data.sound,writeOK]);
  const expected=await state();
  assert.deepEqual(expected.slice(3),[100,41,true,true,true]);
  await p.reload();
  assert.deepEqual(await state(),expected);
  await click('settings');await click('lang');await p.locator('#modal [data-do="radio"]').click();
  await click('playPause');await ready(upcoming);
  for(const [width,height] of [[320,600],[375,720],[1280,768]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>modal.scrollWidth<=modal.clientWidth&&document.body.scrollWidth<=innerWidth));
   await shot('en'+width)
  }
  // Simulate a browser blocking the synth worker. Effects must stay enabled and retry must work.
  const retry=upcoming===1?2:1;
  await p.evaluate(id=>{
   const original=window.Worker;
   try{
    window.Worker=function(){throw Error('Blocked for test')};
    $('track'+id).click()
   }finally{window.Worker=original}
  },retry);
  await p.waitForFunction(()=>musicError&&!player&&data.sound&&!data.music&&fxBus.gain.value>0);
  await click('playPause');await ready(retry);
  assert(await p.evaluate(()=>!musicError));
  assert.deepEqual(errors,[]);
  console.log('Verified four stereo tracks, natural transitions, repeat, 1000 shuffle rounds, history, rapid switching, save migration, preferences and game state.')
 }finally{await browser.close()}
})()
