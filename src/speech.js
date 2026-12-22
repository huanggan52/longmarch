// One Web Audio context keeps the music output alive between speech clips.
class SpeechClip extends EventTarget{
 constructor(url){
  super()
  this.volume=1
  this.rate=1
  this.paused=true
  this.src=url
 }
 set src(url){
  this.pause()
  this.url=url
  this.buffer=null
  this.offset=0
  this.ended=false
 }
 get src(){return this.url}
 get duration(){return this.buffer?.duration??NaN}
 get currentTime(){
  return this.source?Math.min(this.duration,this.offset+(ac.currentTime-this.started)*this.rate):this.offset
 }
 set currentTime(time){
  this.offset=Math.min(Math.max(0,time),this.duration||Infinity)
  if(this.source)this.begin()
 }
 get playbackRate(){return this.rate}
 set playbackRate(rate){
  this.offset=this.currentTime
  this.rate=rate
  if(this.source){
   this.started=ac.currentTime
   this.source.playbackRate.value=rate
  }
 }
 release(){
  if(!this.source)return
  this.source.onended=null
  this.source.stop()
  this.source.disconnect()
  this.gain.disconnect()
  this.source=null
 }
 pause(){
  if(this.paused)return
  this.offset=this.currentTime
  this.paused=true
  this.request?.abort()
  this.release()
  this.dispatchEvent(new Event('pause'))
 }
 begin(){
  this.release()
  const node=this.source=ac.createBufferSource()
  node.buffer=this.buffer
  node.playbackRate.value=this.rate
  this.gain=ac.createGain()
  this.gain.gain.value=this.volume
  node.connect(this.gain).connect(ac.destination)
  node.onended=()=>{
   if(this.source!==node)return
   this.offset=this.duration
   this.ended=this.paused=true
   this.release()
   this.dispatchEvent(new Event('ended'))
   this.onended?.()
  }
  this.started=ac.currentTime
  node.start(0,this.offset)
  this.dispatchEvent(new Event('playing'))
 }
 async play(){
  if(!this.paused)return
  if(this.ended)this.offset=0
  this.paused=this.ended=false
  const request=this.request=new AbortController()
  const timer=setTimeout(()=>request.abort(),15000)
  try{
   if(!this.buffer){
    const response=await fetch(this.url,{signal:request.signal})
    if(!response.ok)throw Error('HTTP '+response.status)
    const buffer=await ac.decodeAudioData(await response.arrayBuffer())
    if(this.request!==request||this.paused)return
    this.buffer=buffer
   }
   this.begin()
  }catch(error){
   if(this.request!==request||this.paused)return
   this.paused=true
   this.dispatchEvent(new Event('error'))
   if(this.onerror)this.onerror()
   else throw error
  }finally{
   clearTimeout(timer)
   if(this.request===request)this.request=null
  }
 }
}
function speechClip(src){
 return window.AudioContext?new SpeechClip(src):new Audio(src)
}
