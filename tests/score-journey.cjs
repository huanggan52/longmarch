const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let fail=true
  await page.route('**/score/yudu.mp3*',route=>{
   if(!fail)return route.continue()
   fail=false
   return route.abort()
  })
  await page.goto(process.env.URL||'http://127.0.0.1:18924/game.html')
  await page.click('.gallery');await page.click('.guideEntry')
  await page.waitForFunction(()=>activeCue?.name==='yudu')
  await page.evaluate(()=>{
   window.meter=ac.createAnalyser()
   scoreMix.connect(meter)
   window.audible=()=>{
    const data=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(data)
    return ac.state==='running'&&Math.max(...data)>.001
   }
  })
  for(let n=0;n<27;n++){
   if(n)await page.evaluate(i=>{narratorOn=true;goView(i)},n)
   await page.waitForFunction(()=>tourAudio?.currentTime>0&&activeCue?.name===viewCue(touring))
   await page.evaluate(()=>{tourAudio.playbackRate=12;tourAudio.currentTime=tourAudio.duration-.12})
   await page.waitForFunction(()=>tourAudio.ended)
   await page.waitForTimeout(280)
   assert(await page.evaluate(()=>audible()),'Missing music at '+n)
   await page.evaluate(()=>pauseGuide())
  }
  await page.evaluate(()=>activeCue.source.disconnect())
  await page.waitForTimeout(3000)
  assert(await page.evaluate(()=>audible()),"Silent output did not recover")
  console.log('All 27 guides ended with audible music')
  await page.evaluate(()=>{leaveTour();demoStart()})
  await page.waitForFunction(()=>activeCue?.name==='yudu'&&demoAudio?.currentTime>0)
  await page.evaluate(()=>demoMenu())
  await page.waitForTimeout(800)
  assert(await page.evaluate(()=>audible()),'Music stopped at the chapter menu')
  await page.evaluate(()=>{dlg.close();demoScene(12)})
  await page.waitForFunction(()=>activeCue?.name==='end'&&audible())
  await page.evaluate(()=>toggleScore())
  await page.waitForTimeout(500)
  assert(await page.evaluate(()=>!audible()))
  assert.deepEqual(errors,[])
  console.log('Menu, ending, retry and mute passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
