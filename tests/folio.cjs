const {chromium,devices}=require('playwright-core'),assert=require('node:assert/strict')
const base=process.env.URL||'file://'+require('path').resolve('release/index.html')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({...devices['iPhone 16'],viewport:{width:852,height:307},screen:{width:852,height:393},deviceScaleFactor:1,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.setDefaultTimeout(16000)
  const tap=s=>page.locator(s).tap(),saved=()=>page.evaluate(()=>localStorage.getItem(key))
  const go=async name=>{
   await page.goto(base+'#'+name)
   await page.waitForSelector('.plate-'+name)
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.querySelectorAll('.folio img'),i=>i.decode()))})
  }
  async function size(w,h){
   await page.setViewportSize({width:w,height:h})
   await page.evaluate(w=>{
    const root=document.documentElement
    for(const edge of ['L','R','B'])root.style.setProperty('--safe'+edge,(w===852?(edge==='B'?21:59):0)+'px')
    stageFilm.scrollTop=0
   },w)
  }
  const cases={lamps:2,trail:4,pass:5,sky:3}
  for(const [id,length] of Object.entries(cases)){
   await go(id)
   assert.equal(await page.locator('.riverEntry').count(),0)
   const stops=page.locator('.folioRail button:not(.platePlay)')
   assert.equal(await stops.count(),length)
   for(const [w,h] of [[1300,800],[393,659],[320,568],[852,393],[852,307],[852,280]]){
    await size(w,h)
    for(let i=0;i<length;i++){
     await stops.nth(i).tap()
     assert.equal(await stops.nth(i).getAttribute('aria-pressed'),'true')
     const issue=await page.evaluate(()=>{
      if(stageFilm.scrollWidth>innerWidth+1)return 'width'
      const plate=document.querySelector('.folio'),r=plate.getBoundingClientRect()
      if(plate.scrollWidth>plate.clientWidth+1)return 'plate width'
      if(innerWidth===852&&(r.left<59||r.right>793.5||r.bottom>innerHeight-20||r.top<43))return r.toJSON()
      if(innerWidth>=852)for(const item of plate.querySelectorAll('button')){
       const b=item.getBoundingClientRect()
       if(!item.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))return 'obstruction'
      }
     })
     assert(!issue,JSON.stringify({id,w,h,i,issue}))
    }
   }
   if(id==='lamps')assert.equal(await page.locator('.wick').count(),86)
   if(id==='pass')assert.match(await page.locator('.folioCaption').innerText(),/整个战役/)
   if(id==='trail')assert.equal(await page.locator('.torch.lit').count(),22)
   const art=page.locator('.folioArt')
   await art.press('Home')
   assert.equal(await art.getAttribute('aria-valuenow'),'0')
   const r=await art.boundingBox()
   await page.mouse.move(r.x+1,r.y+r.height/2)
   await page.mouse.down()
   await page.mouse.move(r.x+r.width-1,r.y+r.height/2,{steps:7})
   await page.mouse.up()
   assert.equal(await stops.last().getAttribute('aria-pressed'),'true')
   await stops.first().tap()
   await tap('.platePlay')
   await page.waitForFunction(()=>rec?.currentTime>.1)
   await tap('.platePlay')
   assert.equal(await page.evaluate(()=>rec),null)
   await tap('.platePlay')
   for(let i=0;i<length;i++){
    await page.waitForFunction(i=>+document.querySelector('.folio').dataset.frame===i&&rec?.currentTime>0,i)
    await page.evaluate(()=>{rec.playbackRate=10})
   }
   await page.waitForFunction(()=>!rec&&!document.querySelector('.narrating'))
   console.log(id,'sizing, swipe, keyboard and narration passed')
  }
  assert.equal(await saved(),null)
  await page.goto(base+'#demo')
  await page.waitForSelector('#world.ready')
  await page.evaluate(()=>demoScene(4))
  await page.waitForFunction(()=>demoReady)
  await tap('#demoPlay')
  await page.waitForFunction(()=>demoAudio?.currentTime>0)
  await tap('.demoFolio')
  await page.waitForSelector('.plate-pass')
  await tap('.platePlay')
  await page.waitForFunction(()=>rec?.currentTime>0&&demoAudio?.paused)
  await page.keyboard.press('PageDown')
  await tap('#chronicle .cta')
  assert(await page.evaluate(()=>presenting&&demoPaused&&demoIndex===4&&!lesson&&!rec))
  await tap('#demoPlay')
  await page.waitForFunction(()=>!demoAudio.paused)
  await tap('.return')
  assert.equal(await saved(),null)
  await page.evaluate(()=>lookup())
  for(const [term,word] of [['青石嘴','百余匹'],['邓萍','二十七岁'],['栈道','伤病员']]){
   await page.fill('#query',term)
   assert((await page.locator('#response').innerText()).includes(word),term)
  }
  assert.deepEqual(errors,[])
  console.log('Quick mode interruption and resume without progress changes passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
