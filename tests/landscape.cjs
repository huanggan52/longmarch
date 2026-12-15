const {chromium,devices}=require('playwright-core'),assert=require('node:assert/strict')
const url=process.env.URL||'http://127.0.0.1:8767/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
 const p=await b.newPage({...devices['iPhone 16'],viewport:{width:852,height:307},screen:{width:852,height:393}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(16000)
 const tap=s=>p.locator(s).tap()
 const saved=()=>p.evaluate(()=>localStorage.getItem(key))
 async function lowerEntry(selector,above){
  const entry=p.locator(selector)
  await entry.waitFor()
  const r=await entry.boundingBox(),h=p.viewportSize().height
  assert(r.width>=210&&r.height>=44&&r.y>=h/2&&r.y+r.height<=h-21,
   selector+' at '+h+'px '+JSON.stringify(r))
  if(above){
   const prev=await p.locator(above).boundingBox()
   assert(prev.y+prev.height<=r.y+1,selector+' overlaps '+above)
  }
  assert(await entry.evaluate(el=>{
   const rect=el.getBoundingClientRect()
   return el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
  }))
 }
 async function size(width,height){
  await p.setViewportSize({width,height})
  // The browser emulator has no cutout. Reserve the horizontal insets and home indicator.
  await p.evaluate(w=>{
   const style=document.documentElement.style
   for(const side of ['L','R'])style.setProperty('--safe'+side,w===852?'59px':'0px')
   style.setProperty('--safeB',w===852?'21px':'0px')
  },width)
 }
 async function fits(dialog,controls){
  const issues=await p.locator(dialog).evaluate((box,controls)=>{
   const rect=box.getBoundingClientRect(),out=[]
   const safe=side=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe'+side))||0
   if(rect.left<safe('L')-1||rect.top<0||rect.bottom>innerHeight-safe('B')+1||rect.right>innerWidth-safe('R')+1)out.push('unsafe area')
   if(box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1)out.push('overflow '+(box.scrollHeight-box.clientHeight)+'px')
   for(const el of box.querySelectorAll(controls)){
    const r=el.getBoundingClientRect()
    if(r.bottom>rect.bottom+1||r.top<rect.top-1||r.left<rect.left-1||r.right>rect.right+1||!r.width)out.push(el.className||el.id)
   }
   return out
  },controls)
  assert.deepEqual(issues,[],dialog+' '+JSON.stringify(p.viewportSize())+' '+issues)
 }
 await p.goto(url+'#then-now')
 await p.waitForSelector('.compare')
 await p.evaluate(()=>document.fonts.ready)
 const original=await saved()
 const range=p.locator('.compare input')
 const title=new Set()
 for(let n=0;n<4;n++){
  title.add(await p.locator('#dialog h2').innerText())
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.compare img')].map(img=>img.decode())))
  for(const h of [393,307,280]){
   await size(852,h)
   await fits('#dialog','.compare,.row button,#close')
  }
  await range.press('ArrowRight')
  assert.equal(await range.inputValue(),'51')
  if(n===0){
   const cdp=await p.context().newCDPSession(p)
   const rect=await range.boundingBox()
   const touch=(type,fraction)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:fraction?[{x:rect.x+rect.width*fraction,y:rect.y+rect.height/2}]:[]})
   await touch('touchStart',.51)
   for(const fraction of [.56,.65,.80])await touch('touchMove',fraction)
   await touch('touchEnd')
   const value=await range.inputValue()
   assert(+value>=75,'touch drag '+value)
   await size(393,659);await fits('#dialog','.compare,.row button')
   await size(852,307)
   assert.equal(await p.locator('.compare').evaluate(el=>el.style.getPropertyValue('--cut')),value+'%')
   await tap('.photoCredit summary')
   await fits('#dialog','.compare,.row button')
  }
  await tap('#dialog .cta')
 }
 assert.equal(title.size,4)
 await tap('#dialog .row button:first-child')
 await fits('#dialog','.exhibits button,.row button')
 await p.getByText('课堂讨论',{exact:true}).tap()
 await tap('#dialog summary')
 await fits('#dialog','.sceneplate,.row button')
 await tap('#close')
 console.log('All comparisons, touch drag, rotation and exhibit controls passed')
 await size(852,307)
 await p.goto(url+'#chishui')
 await p.waitForFunction(()=>riverPlaying&&riverElapsed>700)
 const offset=()=>p.evaluate(()=>riverPaths.map(t=>parseFloat(t.line.style.strokeDashoffset)))
 const before=await offset()
 await p.waitForTimeout(300)
 await tap('#riverPlay')
 const stopped=await offset()
 assert(stopped.every((n,i)=>n<before[i]&&n>0))
 await p.waitForTimeout(240)
 assert.deepEqual(await offset(),stopped)
 for(const [w,h] of [[852,393],[852,307],[852,280],[393,659],[1280,720]]){
  await size(w,h)
  for(let i=0;i<4;i++){
   await p.locator('.riverTabs button').nth(i).tap()
   assert.equal(await p.locator('.riverTabs [aria-pressed=true]').innerText(),'一二三四'[i]+'渡')
   assert.equal(await p.locator('#riverArt .oldLeg').count(),i)
   assert.deepEqual(await offset(),[0,0])
   await fits('#riverMap','.riverCanvas,.riverControls button,.riverTabs button,#closeRiver')
  }
 }
 await size(852,307)
 await tap('#riverPlay')
 await p.waitForFunction(()=>riverIndex===3&&!riverPlaying&&riverElapsed>=legDuration)
 await tap('#riverPlay')
 await p.waitForFunction(()=>riverIndex===0&&riverPlaying)
 await tap('#closeRiver')
 await p.waitForFunction(()=>!location.hash)
 console.log('Animated paths, pause, individual crossings, replay and safe areas passed')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(url+'#loushan')
 const noEntry=async()=>assert.equal(await p.locator('.riverEntry,.riverPreview,[onclick*="openRiver"]').count(),0)
 await p.locator('.plans button').last().tap()
 for(let n=0;n<3;n++){
  await noEntry()
  await tap('#chronicle .cta')
 }
 assert.equal(await p.locator('#chronicle h2').innerText(),'山怎么会奔腾？')
 assert.equal(await p.locator('.riverEntry').count(),1)
 for(const height of [393,280,307]){
  await size(852,height)
  for(let i=0;i<4;i++){
   await p.locator('.crossTabs button').nth(i).tap()
   await lowerEntry('.enlargeRiver','.crossNote')
  }
 }
 await p.locator('.crossTabs button').nth(2).tap()
 await tap('.enlargeRiver')
 assert(!await p.evaluate(()=>riverPlaying))
 assert.equal(await p.evaluate(()=>riverIndex),2)
 await tap('#riverNext')
 await tap('#closeRiver')
 await p.waitForFunction(()=>lesson.crossing===3)
 await tap('#chronicle .riverPreview')
 assert.equal(await p.evaluate(()=>riverIndex),3)
 await p.keyboard.press('Escape')
 assert(await p.locator('#chronicle[open]').isVisible())
 await tap('.chronBottom button:first-child')
 await noEntry()
 await p.goto(url+'#loushan-4')
 await p.waitForSelector('#chronicle .enlargeRiver')
 assert.equal(await p.locator('#chronicle h2').innerText(),'山怎么会奔腾？')
 await lowerEntry('.enlargeRiver','.crossNote')
 await p.goto(url+'#tour-11')
 await p.waitForSelector('#world.ready')
 await noEntry()
 await tap('.nextScene')
 await p.waitForFunction(()=>touring.n===11&&ready)
 await noEntry()
 await p.goto(url+'#demo')
 await p.waitForSelector('#world.ready')
 await tap('nav button:first-child')
 await p.locator('.demoList button').nth(4).tap()
 await p.waitForFunction(()=>demoIndex===4&&ready&&demoAudio?.currentTime>0)
 await noEntry()
 await tap('#demoPlay')
 assert(await p.evaluate(()=>demoPaused&&demoIndex===4&&demoAudio.paused))
 await tap('#demoPlay')
 await p.waitForFunction(()=>!demoPaused&&!demoAudio.paused)
 await tap('.return')
 assert.equal(await saved(),original)
 await p.evaluate(()=>{state=blank();state.i=4;draw()})
 await noEntry()
 await p.evaluate(()=>{state.views[4]=atSite(4).length;draw()})
 await noEntry()
 await p.evaluate(()=>route(4))
 await noEntry()
 await tap('#close')
 await p.evaluate(()=>home())
 // Render all prompts without submitting answers or persisting the temporary state.
 for(let i=0;i<12;i++){
  await p.evaluate(i=>{
   state=blank();state.i=i;state.views[i]=atSite(i).length
   state.seen[i]=[0,1];state.study={[i]:{5:1,0:1}}
   action()
  },i)
  assert.equal(await p.locator('.decision .option').count(),3)
  await fits('#dialog','.option,.questionText,.support,#close')
 }
 assert.equal(await saved(),original)
 assert.deepEqual(errors,[])
 console.log('Map entry limited to 山怎么会奔腾？, direct link, 12 landscape questions and save isolation passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
