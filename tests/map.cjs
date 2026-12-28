const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
 for(let [width,height] of [[1300,830],[390,844],[852,393]]){
 const p=await b.newPage({viewport:{width,height}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 const click=s=>p.locator(s).click()
 const shot=async name=>p.screenshot({path:'work/tests/'+name+width+'.jpg',quality:90})
 await p.goto('http://127.0.0.1:8767/')
 await click('.gallery');await click('.routeEntry');await p.waitForSelector('.site');await p.evaluate(()=>document.fonts.ready)
 await p.locator('.site').nth(4).locator('rect').click()
 await p.waitForTimeout(510);await shot('atlas')
 await click('#close');await click('.character');await p.click('#intro button');await p.click('#dialog .minor');await p.waitForSelector('#world.ready')
 await require('./steps.cjs').station(p)
 await click('.primaryTask .cta');await p.locator('.option').nth(1).click()
 await p.waitForTimeout(800);await shot('result');await click('dialog .cta')
 await p.waitForTimeout(1400);await click('#pause');await shot('travel')
 const pos=await p.locator('#traveler').getAttribute('transform')
 await p.waitForTimeout(140)
 assert.equal(pos,await p.locator('#traveler').getAttribute('transform'))
 await click('#pause')
 if(width===1300)await p.waitForSelector('.transfer[open]',{state:'hidden',timeout:10000})
 else await click('dialog .cta')
 assert.equal(await p.evaluate(()=>state.i),1)
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
