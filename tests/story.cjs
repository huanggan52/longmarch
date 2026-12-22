const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(process.env.URL||'http://127.0.0.1:18924/game.html')
 await p.click('.mainStory')
 await p.waitForFunction(()=>tourAudio?.currentTime>0)
 await p.screenshot({path:'/tmp/story.png'})
 await p.click('.pathMeter')
 await p.click('#close')
 await p.click('.catalog')
 assert.equal(await p.locator('.partRow button').count(),12)
 await p.locator('.partRow button').nth(4).click()
 await p.waitForFunction(()=>touring.site===4)
 await p.click('.nextScene')
 assert.equal(await p.evaluate(()=>bookmark),11)
 assert.deepEqual(errors,[])
 console.log('Story, map, chapter index and progress passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
