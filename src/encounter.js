// Dialogue is a separate optional layer. It never advances a checkpoint.
let encounter=null
// One panorama per station, shared by the walk, tour and quick reel.
const dialogueStops=new Set([1,3,7,9,11,12,14,16,18,20,23,25])
// Leave room for a breath after the snowfield and the final arrival.
function replyDelay(n){
 if([3,12,14,18,20].includes(n))return 320
 if([16,25].includes(n))return 830
 return n===1?420:560
}
function conversationButton(i){
 return dialogueStops.has(currentView()?.n)?'<button class="voices" onclick="converse('+i+')">听对话</button>':''
}
function converse(site,quick=false,after=null,player=null){
 if(encounter||session)return
 const n=(touring||(quick?demoReel[demoIndex]:currentView()))?.n
 if(!dialogueStops.has(n))return after?.()
 const script=assets.viewTalk[n]||assets.dialogue[site]
 // Keep the outstretched hand on the snowfield and the reflection at Wuqi.
 const lines=!assets.viewTalk[n]&&site===7?script.slice(1,3)
  :!assets.viewTalk[n]&&site===11?[script[2],script[3]]:script.slice(0,2)
 const box=document.createElement('dialog')
 const soundTrack=player||new Audio()
 const scene=encounter={site,box,quick,soundTrack}
 const previous=player?null:rec
 const resume=previous&&!previous.ended&&!previous.paused
 if(resume){
  previous.onended=null
  previous.pause()
 }
 box.className='conversation'
 box.innerHTML=`<div class="caption"><small>${chapters[site].place}</small>
 <strong></strong><p aria-live="polite"></p><div class="lineCount"></div></div>
 <button class="skipScene">跳过 ›</button>`
 box.dataset.site=site
 document.body.append(box)
 box.show()
 box.querySelector('.skipScene').focus({preventScroll:true})
 const stopPan=panDuringTalk(n)
 let timer,serial=0
 function stop(advance=true){
  if(scene!==encounter)return
  stopPan()
  scene.cancelLantern?.()
  encounter=null
  serial++
  clearTimeout(timer)
  soundTrack.onended=soundTrack.onerror=null
  soundTrack.pause()
  box.close();box.remove()
  syncScore()
  if(advance&&after)after()
  if(advance&&quick&&presenting&&!demoPaused)demoScene(demoIndex+1)
  if(advance&&resume&&previous===rec&&!muted)playSpeech(previous).catch(()=>{})
 }
 scene.stop=stop
 box.oncancel=e=>{e.preventDefault();stop()}
 box.querySelector('.skipScene').onclick=()=>stop()
 function speak(j){
  if(encounter!==scene)return
  if(j===lines.length)return stop()
  const [who,text,url]=lines[j]
  const id=++serial
  box.querySelector('strong').textContent=who
  box.querySelector('p').textContent=text
  box.querySelector('.lineCount').innerHTML=lines.map((_,k)=>'<i class="'+(k===j?'now':'')+'"></i>').join('')
  box.dataset.actor=who==='陈昌奉'?'hero':'other'
  syncScore()
  const duration=Math.max(1900,text.length*255)
  function finished(){
   if(serial!==id)return
   serial++
   clearTimeout(timer)
   soundTrack.pause()
   const last=j===lines.length-1
   if(last&&n===16&&!quick&&(!touring||inStory)){
    if(inStory)timer=setTimeout(()=>stop(),5500)
    return offerHand(box,()=>stop())
   }
   if(n===1&&j===1&&!quick&&(!touring||inStory)){
    const turn=serial
    timer=setTimeout(()=>speak(j+1),4300)
    offerLantern(box,()=>{
     if(serial!==turn)return
     clearTimeout(timer)
     timer=setTimeout(()=>speak(j+1),2100)
    })
    return
   }
   if(last&&n===26&&(!muted||touring))doorSound()
   if(last&&n===5){box.querySelector('.caption').hidden=true}
   timer=setTimeout(()=>speak(j+1),last&&n===5?3000:last?1050:replyDelay(n))
  }
  if(!quick&&!touring&&muted){timer=setTimeout(finished,duration);return}
  soundTrack.src=url
  soundTrack.onended=finished
  const fallback=()=>{
   if(serial!==id)return
   clearTimeout(timer)
   timer=setTimeout(finished,duration)
  }
  soundTrack.onerror=fallback
  timer=setTimeout(finished,Math.max(30000,duration*2.5))
  playSpeech(soundTrack).catch(fallback)
 }
 if(n===0&&(!muted||touring))doorSound()
 speak(0)
}

function offerHand(box,complete){
 const hand=document.createElement('button')
 hand.className='helpUp'
 hand.textContent='长按，握住战友的手'
 box.querySelector('.caption').append(hand)
 let id
 function cancel(){clearTimeout(id);hand.classList.remove('holding')}
 function start(){
  cancel();hand.classList.add('holding')
  id=setTimeout(()=>{
   if(!box.open)return
   keepGesture('hand')
   hand.textContent='一起走！'
   hand.disabled=true
   setTimeout(complete,1200)
  },900)
 }
 hand.onpointerdown=e=>{hand.setPointerCapture(e.pointerId);start()}
 hand.onpointerup=hand.onpointercancel=cancel
 hand.oncontextmenu=e=>e.preventDefault()
 hand.onclick=e=>{if(e.detail===0)start()}
 hand.focus({preventScroll:true})
}

// Move gently until the player takes control. Keep their final view.
function panDuringTalk(n){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,last=performance.now(),elapsed=0
 const direction=n%2?-1:1
 function cancel(){
  cancelAnimationFrame(frame)
  world.removeEventListener('pointerdown',cancel)
  world.removeEventListener('wheel',cancel)
  window.removeEventListener('keydown',key)
 }
 function key(e){if(e.key.startsWith('Arrow'))cancel()}
 function tick(now){
  if(sensor||session||drag||reduced.matches)return cancel()
  const dt=Math.min(65,now-last)
  last=now
  if(ready&&!document.hidden){
   elapsed+=dt
   yaw=normal(yaw+direction*dt*.000024*Math.min(1,elapsed/850)/zoom)
   paint()
  }
  if(elapsed<17500)frame=requestAnimationFrame(tick)
  else cancel()
 }
 world.addEventListener('pointerdown',cancel)
 world.addEventListener('wheel',cancel)
 window.addEventListener('keydown',key)
 frame=requestAnimationFrame(tick)
 return cancel
}

function offerLantern(box,lifted){
 const control=document.createElement('button')
 control.className='riverAction'
 control.textContent='长按举灯照路'
 control.setAttribute('aria-label','长按举灯，为后面的队伍照亮河面')
 box.append(control)
 let timer,done=false
 function cancel(){if(!done){clearTimeout(timer);control.classList.remove('holding')}}
 function start(e){
  if(done)return
  e?.preventDefault()
  control.classList.add('holding')
  timer=setTimeout(()=>{
   done=true
   control.remove()
   keepGesture('lamp')
   box.classList.add('riverLit')
   const light=document.createElement('i')
   light.className='riverBeam'
   light.setAttribute('aria-hidden','true')
   box.append(light)
   const label=document.createElement('div')
   label.className='riverCue'
   label.setAttribute('role','status')
   label.textContent='灯光照亮了河面'
   box.append(label)
   lifted()
  },720)
 }
 control.onpointerdown=e=>{control.setPointerCapture(e.pointerId);start(e)}
 control.onpointerup=control.onpointercancel=cancel
 control.oncontextmenu=e=>e.preventDefault()
 control.onclick=e=>{if(e.detail===0)start(e)}
 if(encounter)encounter.cancelLantern=cancel
}
