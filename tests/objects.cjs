const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5000)
 await p.goto('http://127.0.0.1:8767/?v=4#artifacts')
 for(let i=0;i<6;i++){
 await p.locator('.objects button').nth(i).click()
 const l=p.locator('.showpiece')
 await l.waitFor()
 const pos=await l.boundingBox()
 await p.mouse.move(pos.x+120,pos.y+100)
 await p.mouse.down();await p.mouse.move(pos.x+150,pos.y+121);await p.mouse.up()
 await p.locator('#zoomObject').press('ArrowLeft')
 await l.screenshot({path:'work/tests/object'+i+'.jpg'})
 }
 await p.click('#close')
 await p.click('.gallery')
 await p.click('.freestyle')
 await p.locator('.arcade-grid button').nth(6).click()
 await p.waitForSelector('.view3')
 assert.deepEqual(errors,[])
 console.log('All 6 objects rotate/zoom and switch back to game')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
