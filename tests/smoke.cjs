const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=process.env.URL||'file://'+require('path').resolve('release/index.html')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
let errors=[]
for(const [w,h] of [[1440,900],[390,844],[852,393]]){
const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'})
p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,120))})
p.setDefaultTimeout(5500)
await p.goto(url);await p.evaluate(()=>document.fonts.ready)
const shot=async name=>p.screenshot({path:'work/'+w+name+'.jpg',quality:86})
await shot('home')
await p.locator('.character').click();await p.click('#intro button');await p.click('#dialog .minor')
await p.waitForSelector('#world.ready')
await p.evaluate(()=>document.fonts.ready)
await shot('game')
console.log(w,await p.evaluate(()=>[!!gl,world.width,world.height,document.querySelectorAll('.spot:not([hidden])').length]))
await require('./steps.cjs').station(p)
await p.locator('.primaryTask .cta').click();await shot('decision')
await p.locator('.option').first().click()
await shot('feedback')
await p.close()
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
