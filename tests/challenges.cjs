const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1200,height:780},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 p.setDefaultTimeout(4500)
 await p.goto(process.env.URL||'file://'+require('path').resolve('release/index.html'))
 const click=s=>p.locator(s).click(),wait=async (expr,timeout=5000)=>p.waitForFunction(expr,null,{timeout})
 const key=async k=>p.keyboard.press(k)
 await click('.gallery');await click('.freestyle')
 await p.locator('.arcade-grid button').nth(0).click()
 await click('#guide');await click('#guide')
 await key('Escape');await click('#close')
 assert.equal(await p.evaluate(()=>state.started),false)
 await click('.character');await p.click('#intro button');await p.click('#dialog .minor')
 for(let i=0;i<12;i++){
  await p.waitForSelector('#world.ready')
  await require('./steps.cjs').station(p)
  if(i===1){
   await click('.primaryTask .cta');await require('./steps.cjs')(p)
   await p.locator('.option').first().click();await click('#dialog .cta');await click('.transfer .cta')
   continue
  }
  await click('.kit');await click('.skipstory')
  assert.equal(await p.evaluate(()=>run.i),i);if([0,6,7].includes(i))assert(await p.evaluate(()=>!!run.depth))
  const box=await p.locator('#board').boundingBox()
  async function point(x,y){await p.mouse.click(box.x+x*box.width/768,box.y+y*box.height/432)}
  let d
  if(i===0){
   for(let n=0;n<13;n++){
    await wait(()=>run.ok||run.over)
    if(await p.evaluate(()=>run.over))break
    await key('Space');await p.waitForTimeout(420)
   }
  }
  if(i===2){
   for(let [j,v] of [[5,2],[4,0],[1,2],[0,1]]){
    let t=await p.evaluate(j=>run.turns[j],j)
    for(let k=0;k<(v-t+4)%4;k++)await point(252+j%3*132,84+132*Math.floor(j/3))
   }
  }
  if(i===3)for(let [x,y] of [[198,117],[466,291],[640,190]])await point(x,y)
  if(i===4){d=await p.evaluate(()=>run.order);for(let k=0;k<4;k++)await point(100+d.indexOf(k)*189,328)}
  if(i===5){
   for(let a of [[0,1],[2,3,4]]){
    for(let k of a)await point(80+k*151,322)
    await click('#pad .playkey');await p.waitForTimeout(1600)
   }
  }
  if(i===6){
   let last=''
   await key('ArrowLeft')
   for(let n=0;n<350;n++){
    const {over,x}=await p.evaluate(()=>({over:run.over,x:run.balance}))
    if(over)break
    let k=x>17?'ArrowLeft':x< -17?'ArrowRight':''
    if(last!==k){if(last)await p.keyboard.up(last);if(k)await p.keyboard.down(k);last=k}
    await p.waitForTimeout(86)
   }
   if(last)await p.keyboard.up(last)
  }
  if(i===7){
   for(let j=0;j<8;j++){
    await p.keyboard.down('Space');await wait(()=>run.energy<22||run.over,16000);await p.keyboard.up('Space')
    if(await p.evaluate(()=>run.over))break
    await wait(()=>run.energy>92)
   }
  }
  if(i===8){
   d=await p.evaluate(()=>run.route)
   for(let k of d.slice(1))await point(104+k%6*112,57+Math.floor(k/6)*79)
  }
  if(i===9){
   for(let j=0;j<9;j++){
    let ix=await p.evaluate(j=>run.tiles.indexOf(j),j)
    if(ix===j)continue
    for(let k of [ix,j])await point(150+k%3*222,72+Math.floor(k/3)*134)
   }
  }
  if(i===10){
   for(let target of [.52,.78,.65]){
    await p.keyboard.down('Space')
    await p.waitForFunction(t=>run.amount>t,target)
    await p.keyboard.up('Space')
    await p.waitForTimeout(480)
   }
  }
  if(i===11){
   for(let k=0;k<3;k++)await p.locator('#pad button').nth(k).click()
   await wait(()=>run.over);let [download]=await Promise.all([p.waitForEvent('download'),click('#pad .paperkey')])
   await download.saveAs('work/tests/postcard.png')
   assert(fs.statSync('work/tests/postcard.png').size>5000)
  }
  await wait(()=>run.over)
  const s=await p.evaluate(()=>[state.badges[run.i],run.tries,run.boost])
  console.log(i+1,s);assert(s[0]>0)
  await click('#pad .playkey');await require('./steps.cjs')(p)
  if(!i){
   await click('#close');await p.reload();await click('.character')
   assert.equal(await p.evaluate(()=>state.badges[0]),s[0])
   await click('.primaryTask .cta')
  }
  await p.locator('.option').nth([0,0,2,0,1,2,0,1,2,0,1,2][i]).click()
  if(!i){
   assert.equal(await p.evaluate(()=>state.hp),89+s[0]);await click('.outcome .cta');await p.locator('.option').nth(1).click()
  }
  await click('#dialog .cta')
  if(i<11)await click('.transfer .cta')
 }
 assert.equal(await p.evaluate(()=>state.stage),'end')
 assert.deepEqual(errors,[])
 console.log('All challenges and ending passed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
