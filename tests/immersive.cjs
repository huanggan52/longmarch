const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto('file://'+require('path').resolve('release/index.html'))
await p.locator('.character').click();await p.click('#intro button');await p.click('#dialog .minor')
await p.waitForSelector('#world.ready')
// Exercise the sphere texture and mapped actions only. No hardware is emulated.
const out=await p.evaluate(async()=>{
 if(!gl)throw Error('Expected WebGL')
 session={};texture()
 function aim(j){
 const [x,y,w,h]=targets[j];gazeX=(x+w/2)/4800;gazeY=(y+h/2)/2400;vrSelect()
 }
 for(let i=0;i<12;i++){
 if(state.i!==i||vrPage!=='walk')throw Error('State at '+i)
 while(needsViews()){aim(0);await imgReady()}
 aim(0);aim(0);aim(1);aim(0)
 if(state.seen[i].length!==2)throw Error('Clues')
 aim(2);while(vrPage.startsWith('study')){
  const n=Number(vrPage.slice(5)),f=campaign[i].steps[n]
  if(f.choices){aim(0);if(vrPage!=='study'+n)throw Error('skipped wrong answer');aim(f.answer)}
  aim(0)
 }
 aim(current().options.findIndex(o=>o[1]>=0))
 if(vrPage!=='result')throw Error(vrPage)
 aim(0)
 if(i<11)await imgReady()
 }
 function imgReady(){return new Promise((resolve,reject)=>{
 let limit=250;const t=setInterval(()=>{if(ready){clearInterval(t);resolve()}else if(!limit--){clearInterval(t);reject(Error('texture timeout'))}},20)
 })}
 return [vrPage,state.stage,state.hp,gl.getError()]
})
console.log('VR artwork, gaze selection and state only',out)
assert.deepEqual(out,['end','end',100,0]);assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
