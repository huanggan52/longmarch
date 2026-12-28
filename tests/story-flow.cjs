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
  await p.click('#intro button')
  await p.click('#dialog .minor')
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
   console.log('station',i+1,'stopped for clues after',views)
   await steps.station(p)
   await p.click('.primaryTask button')
   await steps(p)
   assert.equal(await p.locator('.decision .option').count(),3)
   await p.locator('.option').nth([1,0,2,0,1,2,0,1,2,0,1,2][i]).click()
   await p.click('.outcome .cta')
   if(i<11)await p.click('.transfer .cta')
  }
  await p.waitForSelector('#retrace')
  assert.match(await p.innerText('#whoThen'),/举高/)
  await p.click('#skipRecall')
  assert.match(await p.innerText('.reunion'),/1936/)
  const seq=await p.evaluate(()=>sequence)
  assert.equal(new Set(seq.map(([n])=>n)).size,27)
  assert.equal(seq.filter(([,s])=>s.includes('/thread/')).length,10)
  assert.equal(seq.filter(([,s])=>s.includes('/dialogue/')).length,14)
  assert(await p.evaluate(()=>gestures.has('lamp')&&gestures.has('hand')&&state.stage==='end'))
  assert.deepEqual(errors,[])
  console.log('27 panoramas, 10 monologues, 14 dialogue lines, gestures and choices passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
