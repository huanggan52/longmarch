const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 await p.goto('http://127.0.0.1:8767/#trials')
 assert.equal(await p.locator('.arcade-grid button').count(),12)
 await p.locator('.arcade-grid button').nth(6).tap()
 await p.locator('[data-held="-1"]').tap()
 await p.waitForFunction(()=>run.s>0)
 await p.goto('http://127.0.0.1:8767/#trial-8')
 await p.waitForFunction(()=>run.i===7)
 await p.goto('http://127.0.0.1:8767/#trial-1')
 await p.waitForFunction(()=>run.i===0)
 await p.goto('http://127.0.0.1:8767/#trial-12')
 await p.waitForFunction(()=>run.i===11)
 await p.waitForTimeout(350)
 for(let i=0;i<3;i++)await p.locator('#pad button').nth(i).tap()
 await p.waitForFunction(()=>run.over)
 const [file]=await Promise.all([p.waitForEvent('download'),p.getByText('保存图片',{exact:true}).tap()])
 await file.saveAs('work/tests/mobilecard.png')
 assert.equal(await p.evaluate(()=>localStorage.getItem(key)),null)
 assert.deepEqual(errors,[])
 console.log('Demo routes, touch input, no save writes, postcard passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
