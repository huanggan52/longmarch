const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=process.env.URL||'file://'+require('path').resolve('release/index.html')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:1340,height:800},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.setDefaultTimeout(5000)
 const click=s=>p.locator(s).click(),shot=async name=>{await p.waitForTimeout(100);await p.screenshot({path:'work/tests/'+name+'.jpg',quality:86})}
 await p.goto(url+'#xiangjiang')
 await click('#readStep')
 await p.waitForFunction(()=>rec?.currentTime>0)
 await p.emulateMedia({reducedMotion:'no-preference'})
 await click('#chronicle .cta')
 await p.waitForTimeout(960)
 await p.waitForFunction(()=>activeCue?.name==='xiang')
 await shot('fire')
 await click('#chronicle .cta')
 await p.waitForFunction(()=>activeCue?.name==='names'&&cueForPage()==='names')
 await click('#chronicle .cta')
 await p.waitForFunction(()=>activeCue?.name==='names')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.keyboard.press('Escape')
 await shot('chooser');await click('#close');await shot('front')
 await click('.gallery');await click('.verseEntry')
 for(const [w,h] of [[1340,800],[390,844],[844,390]]){
  await p.setViewportSize({width:w,height:h})
  for(let i=0;i<6;i++){
   await p.locator('.study-grid button').nth(i).click()
   let n=0
   while(await p.locator('#chronicle[open]').count()){
    assert.equal(await p.locator('.riverEntry').count(),i===3&&n===3?1:0)
    const btns=p.locator('.turns button')
    if(await p.locator('.plans').count())assert(await p.locator('#chronicle .cta').isDisabled())
    if(await p.locator('.verseMore').count())await click('.verseMore summary')
    for(let j=0;j<await btns.count();j++){
     await btns.nth(j).click();assert(await p.locator('.unfold').innerText())
    }
    if(i===3&&n===3)for(let k=0;k<4;k++){
      await p.locator('.crossings button').nth(k).click()
      assert((await p.locator('.crossNote').innerText()).startsWith('一二三四'[k]+'渡'))
    }
    const widths=await p.evaluate(()=>[stageFilm.scrollWidth,innerWidth,stageFilm.scrollHeight,innerHeight])
    assert(widths[0]<=widths[1]+1)
    if(i===0||i===3||w===390&&i===4)await shot('s'+w+'-'+i+'-'+n)
    await click('#chronicle .cta')
    n++;assert(n<10)
   }
  }
  console.log('visited 6 chapters',w)
 }
 assert.equal(await p.evaluate(()=>localStorage.getItem(key)),null)
 await click('#close')
 await p.evaluate(()=>{state=blank();state.i=1;state.started=true;state.badges[1]=3;state.log[0]={before:100,after:100,pick:1};save();play()})
 await p.waitForSelector('#world.ready')
 await p.setViewportSize({width:390,height:844});await shot('mobileWalk')
 await require('./steps.cjs').station(p)
 await click('.primaryTask .cta')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state.study),undefined)
 await click('.primaryTask .cta')
 assert.equal(await p.evaluate(()=>lesson.n),0)
 for(let k=0;k<5;k++)await click('#chronicle .cta')
 await p.locator('.plans button').first().click();assert(await p.locator('#chronicle .cta').isDisabled())
 await p.locator('.plans button').last().click();await click('#chronicle .cta')
 await p.locator('.option').nth(1).click()
 assert.equal(await p.evaluate(()=>state.hp),100)
 assert.equal(await p.evaluate(()=>starsCount()),0)
 assert.equal(await p.evaluate(()=>state.study[1][5]),1)
 await p.reload();await p.keyboard.press('Escape');await click('#close')
 await click('.character')
 assert(await p.locator('.outcome').isVisible())
 assert.deepEqual(errors,[])
 console.log('Sound, standalone play, abort, study, legacy save, no HP loss and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
