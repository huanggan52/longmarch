// Short, original orchestral loops. Narration travels separately so it stays intelligible.
const stationCues=['yudu','xiang','pass','zunyi','chishui','jinsha','luding','snow','grass','paper','liupan','wuqi']
const sceneCues={litter:'names',passage:'loushan',letter:'letter'}
const viewCue=v=>sceneCues[v.picture]||stationCues[v.site]
let ac,music,scoreMix,activeCue=null,pendingCue=null,guideMusic=true
let scoreMeter,scoreSamples
const watchedVoices=new WeakSet()
let nativeMusic=null,nativeCue=null
function syncNativeMusic(){
 const next=cueForPage()
 if(!next){nativeMusic.pause();return}
 if(next!==nativeCue){
  nativeMusic.src=assets.score[next]
  nativeCue=next
 }
 nativeMusic.volume=isSpeaking() ? .25 : .54
 if(nativeMusic.paused)nativeMusic.play().catch(()=>{})
}
function isSpeaking(){
 return [rec,tourAudio,demoAudio,finalVoice,encounter?.soundTrack].some(a=>a&&!a.paused&&!a.ended)
}
function startAudio(){
 if(nativeMusic)return true
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   ac.addEventListener('statechange',resumeScore)
   music=ac.createGain()
   music.gain.value=0
   music.connect(ac.destination)
   scoreMix=ac.createGain()
   scoreMix.gain.value=0
   scoreMix.connect(ac.destination)
   scoreMeter=ac.createAnalyser()
   scoreSamples=new Float32Array(scoreMeter.fftSize)
   scoreMix.connect(scoreMeter)
   // Keep checking even when nobody is speaking or interacting.
   setInterval(checkScore,1200)
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
  return true
 }catch{
  ac=null
  nativeMusic=new Audio()
  nativeMusic.loop=true
  return true
 }
}
// Some mobile browsers suspend Web Audio when the speech element ends.
function resumeScore(){
 if(!ac||!['suspended','interrupted'].includes(ac.state)||!cueForPage())return
 ac.resume().catch(()=>{})
}
document.addEventListener('pointerdown',resumeScore)
window.addEventListener('pageshow',resumeScore)
function checkScore(){
 if(document.hidden)return
 const next=cueForPage()
 if(next&&ac.state!=='running')resumeScore()
 if(((pendingCue||activeCue)?.name??null)!==next)return syncScore()
 if(!next||pendingCue||!activeCue||ac.state!=='running')return
 // The context can report running while the music branch outputs silence.
 scoreMeter.getFloatTimeDomainData(scoreSamples)
 if(scoreSamples.some(x=>Math.abs(x)>.0001))activeCue.silentChecks=0
 else if(++activeCue.silentChecks>=2){
  const {name,source}=activeCue
  syncScore()
  startCue(name,source.buffer)
 }
}
function playSpeech(a){
 startAudio()
 if(!watchedVoices.has(a)){
  watchedVoices.add(a)
  for(const e of ['playing','pause','ended','error'])a.addEventListener(e,syncScore)
 }
 // Start speech within the tap, independently of the music backend.
 const playback=a.play()
 syncScore()
 return playback
}
function cueForPage(){
 if(document.hidden)return null
 if(dlg.open&&dlg.classList.contains('finalPage')){
  const musicEnabled=presenting||touring||!playing?guideMusic:!muted
  return musicEnabled?'end':null
 }
 if(lesson?.reel&&!guideMusic)return null
 if(presenting&&!lesson)return guideMusic?viewCue(demoReel[demoIndex]):null
 if(touring)return guideMusic?viewCue(touring):null
 if(muted)return null
 if(lesson){
  const f=campaign[lesson.i].steps[lesson.n]
  if(f.quiet||f.voice===20||f.voice===32)return 'names'
  if(f.voice===25||f.voice===26)return 'loushan'
  return stationCues[lesson.i]
 }
 if(run)return stationCues[run.i]
 if(dlg.open&&dlg.classList.contains('transfer'))return 'road'
 if($('intro').open||dlg.open&&dlg.classList.contains('packing'))return 'yudu'
 if(!playing)return 'cover'
 if(reviewing!==null)return stationCues[reviewing]
 if(needsViews())return viewCue(currentView())
 if(state.i===1&&studyComplete(1))return 'names'
 if(state.i===11)return 'letter'
 return stationCues[state.i]
}
function fadeCue(seconds){
 if(!activeCue)return
 const {source,level}=activeCue,t=ac.currentTime
 activeCue=null
 level.gain.cancelScheduledValues(t)
 level.gain.setTargetAtTime(0,t,seconds/5)
 source.stop(t+seconds)
}
function syncScore(){
 if(nativeMusic)return syncNativeMusic()
 if(!ac)return
 const next=cueForPage(),t=ac.currentTime
 if(next)resumeScore()
 const speaking=isSpeaking()
 syncScenery(speaking)
 const effectsMuted=document.hidden||muted||touring||presenting
 const effectsVolume=speaking ? .35 : .62
 // Dialogue panels can remain open for an interaction after the last line.
 const scoreVolume=!next ? 0 : speaking ? .25 : .54
 music.gain.setTargetAtTime(effectsMuted?0:effectsVolume,t,.055)
 scoreMix.gain.setTargetAtTime(scoreVolume,t,!next||speaking ? .055 : .22)
 if(pendingCue?.name===next)return
 if(pendingCue){pendingCue.controller.abort();pendingCue=null}
 if(activeCue?.name===next)return
 if(!next)return fadeCue(.24)
 const request=pendingCue={name:next,controller:new AbortController()}
 loadCue(request)
}
async function loadCue(request){
 const {name,controller}=request
 const timeout=setTimeout(()=>controller.abort(),15000)
 try{
  const response=await fetch(assets.score[name],{signal:controller.signal})
  if(!response.ok)throw Error('HTTP '+response.status)
  const buffer=await ac.decodeAudioData(await response.arrayBuffer())
  // Decoding may finish after a jump, a pause, or a switch to another mode.
  if(controller.signal.aborted||pendingCue!==request||cueForPage()!==name)return
  startCue(name,buffer)
 }catch(err){
  if(!controller.signal.aborted)console.warn('配乐暂时无法载入',name,err.message)
 }finally{
  clearTimeout(timeout)
  if(pendingCue===request)pendingCue=null
 }
}
function startCue(name,buffer){
 const source=ac.createBufferSource(),level=ac.createGain()
 source.buffer=buffer
 source.loop=true
 source.connect(level);level.connect(scoreMix)
 level.gain.value=0
 level.gain.setTargetAtTime(1,ac.currentTime,.24)
 source.onended=()=>{
  source.disconnect();level.disconnect()
  if(activeCue?.source===source){
   activeCue=null
   syncScore()
  }
 }
 // Keep the previous loop audible through network and decoding delays.
 source.start()
 fadeCue(1.15)
 activeCue={name,source,level,silentChecks:0}
}
function scoreButton(){
 const title=guideMusic?'关闭配乐':'开启配乐'
 return '<button class="round scoreToggle" onclick="toggleScore()" aria-pressed="'+guideMusic+'" aria-label="'+title+'" title="'+title+'">'+icon(guideMusic?'tune':'noTune')+'</button>'
}
function toggleScore(){
 guideMusic=!guideMusic
 if(guideMusic)startAudio()
 document.querySelectorAll('.scoreToggle').forEach(b=>b.outerHTML=scoreButton())
 syncScore()
}
document.addEventListener('visibilitychange',syncScore)
dlg.addEventListener('close',syncScore)
