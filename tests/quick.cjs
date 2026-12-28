const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const url=process.env.URL||'file://'+require('path').resolve('release/index.html')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(20000)
 const click=s=>p.locator(s).tap(),storage=()=>p.evaluate(()=>localStorage.getItem(key))
 fs.mkdirSync('work/tests',{recursive:true})
 const shot=name=>p.screenshot({path:'work/tests/'+name+'.jpg',quality:88})
 await p.goto(url+'#demo')
 await p.waitForSelector('#world.ready')
 await p.evaluate(()=>document.fonts.ready)
 await shot('direct')
 assert.equal(await storage(),null)
 assert.equal(await p.evaluate(()=>demoPaused&&demoIndex===0),true)
 await click('#demoPlay')
 await p.waitForFunction(()=>demoAudio?.currentTime>0&&activeCue?.name==='yudu'&&Math.abs(scoreMix.gain.value-.25)<.01)
 assert.equal(await p.locator('.scoreToggle').getAttribute('aria-pressed'),'true')
 await p.evaluate(()=>{
  const meter=ac.createAnalyser()
  scoreMix.connect(meter)
  window.scorePeak=()=>{
   const data=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(data)
   return Math.max(...data.map(Math.abs))
  }
 })
 await p.waitForFunction(()=>scorePeak()>.003)
 await click('.scoreToggle')
 assert(await p.evaluate(()=>!activeCue&&!demoAudio.paused))
 await p.waitForFunction(()=>scorePeak()<.00001)
 await click('.scoreToggle')
 await p.waitForFunction(()=>activeCue?.name==='yudu')
 await click('#demoPlay')
 assert(await p.evaluate(()=>demoPaused&&demoAudio.paused&&activeCue?.name==='yudu'))
 await click('.demoControls button:last-child')
 await p.waitForFunction(()=>demoIndex===1&&ready)
 await shot('xiang')
 await click('.demoControls button:first-child')
 await p.waitForFunction(()=>demoIndex===0&&ready)
 await click('nav button:first-child')
 await p.locator('.demoList button').nth(4).tap()
 await p.waitForFunction(()=>demoIndex===4&&demoAudio?.currentTime>0&&ready)
 await click('.return');await click('.exitNote .minor')
 assert.equal(await storage(),null)
 await click('.character');await click('#intro button');await shot('bag')
 await click('.packing .minor')
 await p.waitForSelector('#world.ready');await click('.primaryTask .cta')
 await p.waitForSelector('#world.ready');await click('.return');await click('.exitNote .minor')
 const save=await storage()
 assert.equal(JSON.parse(save).views[0],1)
 await shot('resume')
 assert.match(await p.locator('.quick small').innerText(),/十二站连播/)
 await click('.quick')
 let seconds=0
 for(let k=0;k<12;k++){
  await p.waitForFunction(k=>ready&&demoIndex===k&&demoAudio?.currentTime>0&&Number.isFinite(demoAudio.duration),k).catch(async error=>{
   console.error('Expected',k,'received',await p.evaluate(()=>[demoIndex,ready,demoPaused,demoAudio?.currentTime,demoAudio?.duration,demoAudio?.error?.message]))
   throw error
  })
  assert.equal(await p.locator('.task,.stat,.option,.kit,.spot').count(),0)
  assert.equal(await p.evaluate(()=>demoReel[demoIndex].site),k)
  await p.waitForFunction(()=>activeCue?.name===viewCue(demoReel[demoIndex])&&activeCue?.source.buffer.length>10000)
  if(k===1){await p.setViewportSize({width:844,height:390});await shot('landscape')}
  if(k===2){await p.setViewportSize({width:1366,height:768});await shot('projector')}
  if(k===10){await p.setViewportSize({width:320,height:568});await shot('small')}
  // Let the browser decode and finish each recording, including on non-seekable servers.
  seconds+=await p.evaluate(()=>{
   demoAudio.playbackRate=6
   return demoAudio.duration
  })
 }
 await p.waitForSelector('.finalPage[open]')
 await p.waitForFunction(()=>finalVoice?.currentTime>0&&activeCue?.name==='end')
 seconds+=await p.evaluate(()=>finalVoice.duration)
 await click('.finalPage .cta')
 await p.waitForFunction(()=>demoIndex===0&&ready&&demoAudio?.currentTime>0)
 await click('.return');await click('.exitNote .minor')
 await shot('smallcover')
 assert.equal(await storage(),save)
 assert.deepEqual(errors,[])
 console.log('Quick playback, 12 soundtracks, narration levels, controls, ending and save isolation passed.',Math.round(seconds),'seconds')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
