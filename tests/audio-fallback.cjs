const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{window.AudioContext=window.webkitAudioContext=undefined})
  await page.goto(process.env.URL||'http://127.0.0.1:18924/game.html')
  await page.tap('.gallery');await page.tap('.guideEntry')
  await page.waitForFunction(()=>tourAudio?.currentTime>.3&&nativeMusic?.currentTime>.3)
  await page.evaluate(()=>goView(1))
  await page.waitForFunction(()=>encounter&&tourAudio.currentTime>.2&&tourAudio.src.includes('t1-0.mp3'))
  await page.waitForFunction(()=>encounter&&tourAudio.currentTime>.2&&tourAudio.src.includes('t1-1.mp3'))
  await page.waitForFunction(()=>!encounter)
  assert(await page.evaluate(()=>!nativeMusic.paused&&nativeMusic.loop&&!nativeMusic.muted))
  await page.evaluate(()=>toggleScore())
  assert(await page.evaluate(()=>nativeMusic.paused))
  assert.deepEqual(errors,[])
  console.log('Native guide, dialogue, music and mute passed with Web Audio unavailable')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
