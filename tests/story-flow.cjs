const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const steps=require('./steps.cjs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(15000)
  await p.goto(process.env.URL||'http://127.0.0.1:8767/game.html')
  await p.evaluate(()=>{
   window.sequence=[]
   const play=Audio.prototype.play
   Audio.prototype.play=function(){
    if(this.src.match(/\/(thread|sound|tour|dialogue)\//)){
     sequence.push(new URL(this.src).pathname)
     this.playbackRate=this.defaultPlaybackRate=10
    }
    return play.call(this)
   }
  })
  await p.click('.character')
  await p.waitForSelector('.packing[open]')
  await p.click('.packing .minor')
  for(let i=0;i<12;i++){
   const views=await p.evaluate(i=>atSite(i).map(v=>v.n),i)
   for(const n of views){
    await p.waitForFunction(n=>currentView()?.n===n&&ready&&rec?.src.endsWith(assets.guide[n])&&rec.currentTime>0,n)
    if(n===0){
     assert(await p.locator('#panHint').isVisible())
     await p.waitForFunction(()=>rec.ended)
     await p.waitForSelector('#panHint',{state:'detached'})
    }else{
     assert.equal(await p.locator('#panHint').count(),0)
    }
    if(n===1||n===16){
     await p.locator(n===1?'.riverAction':'.helpUp').click({delay:1100})
     await p.waitForFunction(()=>!encounter)
    }
    assert.equal(await p.evaluate(()=>currentView().n),n)
    assert.equal(await p.innerText('.primaryTask button'),n===views.at(-1)?'看完，去寻迹':'看下一景')
    await p.click('.primaryTask button')
   }
   if(i===0){
    assert.doesNotMatch(await p.innerText('.reading p'),/我叫陈昌奉|十九岁/)
    assert.match(await p.innerText('.reading p'),/门环/)
   }
   assert.equal(await p.evaluate(()=>state.log.length),i)
   assert.equal(await p.locator('.packing[open]').count(),0)
   assert.deepEqual(await p.evaluate(()=>state.gear),[0,2])
   await steps.station(p)
   await p.click('.primaryTask button')
   if(i===1)assert.equal(await p.evaluate(()=>lesson.n),0)
   await steps(p)
   assert.equal(await p.locator('.decision .option').count(),3)
   await p.locator('.option').nth([1,0,2,0,1,2,0,1,2,0,1,2][i]).click()
   assert.equal(await p.locator('.outcome .journalAside').count(),0)
   await p.click('.outcome .cta')
   if(i<11)await p.click('.transfer .cta')
   console.log('station',i+1,views)
  }
  await p.waitForSelector('.reunion')
  const seq=await p.evaluate(()=>sequence)
  assert.equal(seq.filter(s=>s.includes('/tour/story')).length,27)
  assert(!seq.some(s=>s.includes('/thread/')))
  assert(await p.evaluate(()=>!inStory&&!touring&&state.stage==='end'))
  const before=await p.evaluate(()=>localStorage.getItem(key))
  await p.getByText('翻阅手记',{exact:true}).click()
  assert.equal(await p.locator('.extraReading').count(),2)
  assert.equal(await p.locator('.extraReading[open]').count(),0)
  assert.equal(await p.locator('.journalAside').count(),2)
  assert.equal(await p.locator('.journalAside[open]').count(),0)
  for(const [i,words] of [/落在最后/,/胡长保班长/].entries()){
   const aside=p.locator('.journalAside').nth(i)
   await aside.locator('summary').click()
   assert.match(await aside.innerText(),words)
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem(key)),before)
  assert.deepEqual(errors,[])
  console.log('27 manual views, dialogue gestures, 12 choices and two optional journal entries passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
