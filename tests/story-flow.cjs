const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const steps=require('./steps.cjs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(15000)
  await p.goto(process.env.URL||'http://127.0.0.1:18938/game.html')
  await p.evaluate(()=>{
   window.sequence=[]
   const play=Audio.prototype.play
   Audio.prototype.play=function(){
    if(this.src.match(/\/(thread|sound|tour|dialogue)\//)){
     if(needsViews()&&playing)sequence.push([currentView().n,new URL(this.src).pathname])
     this.playbackRate=this.defaultPlaybackRate=12
    }
    return play.call(this)
   }
  })
  await p.click('.character')
  // Let the prologue finish naturally. Skipping it would mask a stale fallback timer.
  await p.waitForSelector('.packing[open]')
  await p.click('.packing .minor')
  assert.deepEqual(await p.evaluate(()=>state.gear),[0,2])
  for(let i=0;i<12;i++){
   const views=await p.evaluate(i=>atSite(i).map(v=>v.n),i)
   for(const n of views){
    await p.waitForFunction(n=>currentView()?.n===n&&rec?.walkView?.n===n&&rec.currentTime>0,n)
    if(n===1||n===16){
     const btn=p.locator(n===1?'.riverAction':'.helpUp')
     await btn.click({delay:1100})
    }
   }
   await p.waitForFunction(()=>!rec&&!encounter)
   assert.equal(await p.innerText('.primaryTask button'),'去寻迹')
   assert.equal(await p.evaluate(()=>state.log.length),i)
   assert.equal(await p.locator('.packing[open]').count(),0)
   assert.deepEqual(await p.evaluate(()=>state.gear),[0,2])
   console.log('station',i+1,'stopped for clues after',views)
   await steps.station(p)
   assert(await p.evaluate(()=>!rec&&activeCue&&document.querySelector('.reading p').textContent.length<36))
   if(i===1)assert(await p.evaluate(()=>clueLine(1).includes('收紧')))
   await p.click('.primaryTask button')
   if(i===1)assert.equal(await p.evaluate(()=>lesson.n),3)
   await steps(p)
   assert.equal(await p.locator('.decision .option').count(),3)
   await p.locator('.option').nth([1,0,2,0,1,2,0,1,2,0,1,2][i]).click()
   assert.equal(await p.locator('.outcome .personalNote').count(),1)
   assert.equal(await p.locator('.outcome details[open]').count(),0)
   assert.doesNotMatch(await p.innerText('.outcome'),/你选了/)
   await p.click('.outcome .cta')
   if(i<11)await p.click('.transfer .cta')
  }
  await p.waitForSelector('.reunion')
  assert.equal(await p.locator('#retrace').count(),0)
  await p.waitForFunction(()=>finalVoice?.currentTime>0&&finalVoice.src.includes('/sound/13.mp3'))
  await p.getByText('重看路线',{exact:true}).click()
  await p.waitForSelector('#retrace')
  assert.match(await p.innerText('#whoThen'),/举高/)
  await p.click('#skipRecall')
  assert.match(await p.innerText('.reunion'),/1936/)
  const seq=await p.evaluate(()=>sequence)
  assert.equal(new Set(seq.map(([n])=>n)).size,27)
  assert.equal(seq.filter(([,s])=>!s.includes('/dialogue/')).length,27)
  assert.deepEqual(seq.filter(([,s])=>s.includes('/thread/')).map(([n])=>n),[5,6,22,26])
  assert(!seq.some(([,s])=>s.includes('/tour/story13.mp3')))
  assert.equal(seq.filter(([,s])=>s.includes('/dialogue/')).length,8)
  assert(await p.evaluate(()=>gestures.has('lamp')&&gestures.has('hand')&&state.stage==='end'))
  assert.deepEqual(errors,[])
  console.log('27 single-voice panoramas, 4 callbacks, 8 dialogue lines, gestures and choices passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
