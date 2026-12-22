const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.URL||'http://127.0.0.1:18926/game.html')
  await p.evaluate(()=>{
   window.sequence=[]
   const play=Audio.prototype.play
   Audio.prototype.play=function(){
    if(this.src.match(/\/(thread|sound|tour|dialogue)\//)){
     window.sequence.push([touring?.n,new URL(this.src).pathname])
     this.playbackRate=this.defaultPlaybackRate=10
    }
    return play.call(this)
   }
  })
  await p.click('.mainStory')
  for(let i=0;i<27;i++){
   await p.waitForFunction(n=>touring.n===n&&tourAudio?.currentTime>0,i,{timeout:26000})
   const played=await p.evaluate(()=>sequence.at(-1))
   console.log(i,played[1])
  }
  await p.waitForSelector('#retrace')
  const seq=await p.evaluate(()=>sequence)
  assert.equal(seq.filter(([,s])=>s.includes('/thread/')).length,10)
  assert.equal(seq.filter(([,s])=>s.includes('/dialogue/')).length,14)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
