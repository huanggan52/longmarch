// Dialogue is a separate optional layer. It never advances a checkpoint.
let encounter=null
const storyStops=Array.from({length:12},(_,i)=>i)
function conversationButton(i){
 return storyStops.includes(i)?'<button class="voices" onclick="converse('+i+')">听对话</button>':''
}
function converse(site,quick=false){
 if(encounter||session)return
 const lines=assets.dialogue[site]
 const box=document.createElement('dialog')
 const soundTrack=new Audio()
 const scene=encounter={site,box,quick}
 const previous=rec
 const resume=previous&&!previous.ended&&!previous.paused
 if(resume)previous.pause()
 box.className='conversation'
 box.innerHTML=`<div class="caption"><small>情境创作　·　${chapters[site].place}</small>
 <strong></strong><p aria-live="polite"></p><div class="lineCount"></div></div>
 <button class="skipScene">跳过 ›</button>`
 document.body.append(box)
 box.showModal()
 let timer,serial=0
 function stop(advance=true){
  if(scene!==encounter)return
  encounter=null
  serial++
  clearTimeout(timer)
  soundTrack.onended=soundTrack.onerror=null
  soundTrack.pause()
  box.close();box.remove()
  syncScore()
  if(advance&&quick&&presenting&&!demoPaused)demoScene(demoIndex+1)
  if(advance&&resume&&previous===rec&&!muted)playSpeech(previous).catch(()=>{})
 }
 scene.stop=stop
 box.oncancel=e=>{e.preventDefault();stop()}
 box.querySelector('.skipScene').onclick=()=>stop()
 function speak(j){
  if(encounter!==scene)return
  if(j===lines.length||(quick&&j===2))return stop()
  const [who,text,url]=lines[j]
  const id=++serial
  box.querySelector('strong').textContent=who
  box.querySelector('p').textContent=text
  box.querySelector('.lineCount').innerHTML=lines.slice(0,quick?2:lines.length).map((_,k)=>'<i class="'+(k===j?'now':'')+'"></i>').join('')
  box.dataset.actor=who==='陈昌奉'?'hero':'other'
  syncScore()
  const duration=Math.max(1900,text.length*255)
  function finished(){
   if(serial!==id)return
   serial++
   clearTimeout(timer)
   soundTrack.pause()
   const last=j===lines.length-1
   if(last&&site===1)box.querySelector('.caption').hidden=true
   timer=setTimeout(()=>speak(j+1),last&&site===1?3000:last?950:420)
  }
  if(!quick&&muted){timer=setTimeout(finished,duration);return}
  soundTrack.src=url
  soundTrack.onended=finished
  const fallback=()=>{
   if(serial!==id)return
   clearTimeout(timer)
   timer=setTimeout(finished,duration)
  }
  soundTrack.onerror=fallback
  timer=setTimeout(finished,Math.max(15000,duration*2))
  playSpeech(soundTrack).catch(fallback)
 }
 speak(0)
}
