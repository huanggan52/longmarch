const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  await page.goto(process.env.URL||'http://127.0.0.1:18924/game.html')
  await page.click('.gallery');await page.click('.guideEntry')
  await page.waitForFunction(()=>touring?.n===0&&tourAudio.currentTime>0&&activeCue?.name==='yudu')
  const samples=await page.evaluate(async()=>{
   const meter=ac.createAnalyser(),source=activeCue.source
   scoreMix.connect(meter)
   await new Promise(resolve=>tourAudio.addEventListener('ended',resolve,{once:true}))
   const data=new Float32Array(meter.fftSize),results=[]
   for(let i=0;i<12;i++){
    // Model a mobile browser suspending Web Audio after media playback.
    if(i===4)await ac.suspend()
    await new Promise(resolve=>setTimeout(resolve,250))
    meter.getFloatTimeDomainData(data)
    results.push([ac.state,activeCue?.source===source,Math.max(...data)])
   }
   return results
  })
  console.log(samples.map(([state,,peak])=>state==='running'?peak.toFixed(3):state))
  assert(samples.every(([state,same,peak])=>state==='running'&&same&&peak>.001))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
