const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone) Mobile MicroMessenger/8.0'})
  await page.goto(process.env.URL||'http://127.0.0.1:18924/')
  assert.equal(await page.locator("#phoneGate .cta").innerText(),"踏上征途")
  assert.equal(await page.locator("#phoneGate p").isVisible(),false)
  const button=await page.locator('#phoneGate .cta').boundingBox()
  assert(Math.abs(button.y+button.height-844*.85)<3)
  await page.tap('#phoneGate .cta')
  await page.frameLocator('#phonePlayer').locator('.character').waitFor()
  for(const [width,height] of [[390,844],[844,390],[360,720]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(()=>{
    const frame=document.querySelector('#phonePlayer')
    const box=frame.getBoundingClientRect()
    return frame.contentWindow.innerWidth>frame.contentWindow.innerHeight&&Math.abs(box.width-innerWidth)<2&&Math.abs(box.height-innerHeight)<2
   })
  }
  await page.evaluate(()=>leaveWide())
  await page.tap('#phoneGate .cta')
  await page.frameLocator('#phonePlayer').locator('.character').waitFor()
  assert.equal(page.frames().length,2)
  const frame=page.frame({name:'longmarch-player'})
  await frame.locator('.gallery').tap()
  await frame.locator('.guideEntry').tap()
  await frame.waitForFunction(()=>tourAudio?.currentTime>0&&activeCue?.name==='yudu')
  await frame.evaluate(()=>{window.bed=activeCue.source})
  await frame.waitForFunction(()=>tourAudio.ended)
  await page.waitForTimeout(2500)
  assert(await frame.evaluate(()=>{
   scoreMeter.getFloatTimeDomainData(scoreSamples)
   return activeCue.source===window.bed&&Math.max(...scoreSamples)>.001&&scoreMix.gain.value>.5
  }))
  console.log('One tap, portrait, landscape and reentry passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
