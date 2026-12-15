const {chromium,devices}=require('playwright-core'),assert=require('node:assert/strict')
const url=process.env.URL||'file://'+require('path').resolve('release/index.html')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
  const p=await b.newPage({...devices['iPhone 16'],deviceScaleFactor:1,viewport:{width:852,height:307},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.goto(url)
  await p.evaluate(()=>{
   for(const side of ['L','R','B'])document.documentElement.style.setProperty('--safe'+side,(side==='B'?21:59)+'px')
  })
  assert.equal(await p.evaluate(()=>new Set([...assets.trace,...exhibits360.map(v=>assets[v.picture])]).size),39)
  for(let i=0;i<12;i++){
   await p.evaluate(i=>{
    state=blank();state.i=i;state.views[i]=atSite(i).length-1
    play()
   },i)
   await p.waitForSelector('#world.ready')
   assert(await p.evaluate(()=>img.getAttribute('src')===assets[currentView().picture]))
   await p.locator('.primaryTask .cta').tap()
   await p.waitForSelector('#world.ready')
   assert(await p.evaluate(()=>img.getAttribute('src')===assets.trace[state.i]&&img.width===4096&&img.height===2048))
   for(let j=0;j<2;j++){
    const c=p.locator('.primaryTask .cta')
    await c.tap()
    const spot=p.locator('.spot').nth(j)
    assert(await spot.isVisible())
    const r=await spot.boundingBox()
    assert(Math.abs(r.x+r.width/2-426)<2&&Math.abs(r.y+r.height/2-153.5)<2)
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/check'+i+'-'+j+'.jpg'})
    await spot.tap({timeout:4000})
    await p.locator('#close').tap()
   }
   assert(await p.evaluate(()=>hasClues(state.i)))
  }
  assert.deepEqual(errors,[])
  console.log('39 distinct sources, 12 new spherical views, 24 centred touch targets and station transitions passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
