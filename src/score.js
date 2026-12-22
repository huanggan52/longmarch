// Short, original orchestral loops. Narration travels separately so it stays intelligible.
const stationCues=['yudu','xiang','pass','zunyi','chishui','jinsha','luding','snow','grass','paper','liupan','wuqi']
const sceneCues={litter:'names',passage:'loushan',letter:'letter'}
const viewCue=v=>sceneCues[v.picture]||stationCues[v.site]
let ac,music,scoreMix,activeCue=null,pendingCue=null,guideMusic=true
const watchedVoices=new WeakSet()
function startAudio(){
 try{
  if(!ac){
   ac=new AudioContext()
   music=ac.createGain()
   music.gain.value=0
   music.connect(ac.destination)
   scoreMix=ac.createGain()
   scoreMix.gain.value=0
   scoreMix.connect(ac.destination)
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
  return true
 }catch{return false}
}
function playSpeech(a){
 startAudio()
 if(!watchedVoices.has(a)){
  watchedVoices.add(a)
  for(const e of ['playing','pause','ended','error'])a.addEventListener(e,syncScore)
 }
 return a.play()
}
function cueForPage(){
 if(document.hidden)return null
 if(dlg.open&&dlg.classList.contains('finalPage')){
  const musicEnabled=presenting||touring||!playing?guideMusic:!muted
  return musicEnabled&&finalVoice&&!finalVoice.paused?'end':null
 }
 if(lesson?.reel&&!guideMusic)return null
 if(presenting&&!lesson)return !demoPaused&&guideMusic?viewCue(demoReel[demoIndex]):null
 if(touring)return narratorOn&&guideMusic?viewCue(touring):null
 if(muted)return null
 if(lesson){
  const f=campaign[lesson.i].steps[lesson.n]
  if(f.voice===20)return null // Leave the pauses between the names entirely unscored.
  if(f.quiet||f.voice===32)return 'names'
  if(f.voice===25||f.voice===26)return 'loushan'
  return stationCues[lesson.i]
 }
 if(run)return stationCues[run.i]
 if(dlg.open&&dlg.classList.contains('transfer'))return $('pause').getAttribute('aria-pressed')==='true'?null:'road'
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
 if(!ac)return
 const next=cueForPage(),t=ac.currentTime
 const speaking=!!encounter||[rec,tourAudio,demoAudio,finalVoice].some(a=>a&&!a.paused&&!a.ended)
 syncScenery(speaking)
 const effectsMuted=document.hidden||muted||touring||presenting
 const effectsVolume=speaking ? .35 : .62
 const scoreVolume=encounter ? (encounter.site===1 ? .18 : .29) : speaking ? .2 : .46
 music.gain.setTargetAtTime(effectsMuted?0:effectsVolume,t,.055)
 scoreMix.gain.setTargetAtTime(scoreVolume,t,speaking ? .055 : .45)
 if(pendingCue?.name===next)return
 if(pendingCue){pendingCue.controller.abort();pendingCue=null}
 if(activeCue?.name===next)return
 if(!next)return fadeCue(.24)
 const request=pendingCue={name:next,controller:new AbortController()}
 loadCue(request)
}
async function loadCue(request){
 const {name,controller}=request
 try{
  const response=await fetch(assets.score[name],{signal:controller.signal})
  if(!response.ok)throw Error('HTTP '+response.status)
  const buffer=await ac.decodeAudioData(await response.arrayBuffer())
  // Decoding may finish after a jump, a pause, or a switch to another mode.
  if(pendingCue!==request||cueForPage()!==name)return
  const source=ac.createBufferSource(),level=ac.createGain()
  source.buffer=buffer
  source.loop=true
  source.connect(level);level.connect(scoreMix)
  level.gain.value=0
  level.gain.setTargetAtTime(1,ac.currentTime,.24)
  source.onended=()=>{source.disconnect();level.disconnect()}
  // Keep the previous loop audible through network and decoding delays.
  source.start()
  fadeCue(1.15)
  activeCue={name,source,level}
 }catch(err){
  if(!controller.signal.aborted)console.warn('配乐暂时无法载入',name,err.message)
 }finally{if(pendingCue===request)pendingCue=null}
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
