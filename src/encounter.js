// Dialogue is a separate optional layer. It never advances a checkpoint.
let encounter=null
const storyStops=Array.from({length:12},(_,i)=>i)
function conversationButton(i){
 return storyStops.includes(i)?'<button class="voices" onclick="converse('+i+')">听对话</button>':''
}
function converse(site,quick=false,after=null,player=null){
 if(encounter||session)return
 const n=(touring||(quick?demoReel[demoIndex]:currentView()))?.n
 const script=assets.viewTalk[n]||assets.dialogue[site]
 const lines=quick?script.slice(0,3):script
 const box=document.createElement('dialog')
 const soundTrack=player||new Audio()
 const scene=encounter={site,box,quick}
 const previous=player?null:rec
 const resume=previous&&!previous.ended&&!previous.paused
 if(resume){
  previous.onended=null
  previous.pause()
 }
 box.className='conversation'
 box.innerHTML=`<div class="caption"><small>情境创作　·　${chapters[site].place}</small>
 <strong></strong><p aria-live="polite"></p><div class="lineCount"></div></div>
 <button class="skipScene">跳过 ›</button>`
 box.insertAdjacentHTML("afterbegin",encounterArt(site,n))
 box.dataset.site=site
 document.body.append(box)
 box.show()
 box.querySelector('.skipScene').focus({preventScroll:true})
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
   if(last&&n===16&&!quick&&!touring)return offerHand(box,()=>stop())
   if(last&&n===26&&(!muted||touring))doorSound()
   if(last&&n===5){box.querySelector('.caption').hidden=true;box.querySelector('.storyArt').style.opacity=0}
   timer=setTimeout(()=>speak(j+1),last&&n===5?3000:last?950:420)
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
  timer=setTimeout(finished,Math.max(15000,duration*2))
  playSpeech(soundTrack).catch(fallback)
 }
 if(n===0&&(!muted||touring))doorSound()
 speak(0)
}

// Cut-paper figures share a pin at the shoulder and face each other.
function encounterArt(site,n){
 function figure(hero){
  const elder=n===0&&!hero,boat=(n===12||n===1)&&!hero
  const head=elder?'<path d="M-15-48Q-23-82 4-78Q23-75 17-59L0-64L-14-35Z"/><circle cx="-17" cy="-67" r="9"/>':
   boat?'<path d="M-32-61L-4-86L35-61Z"/>':
   '<path d="M-18-61L-17-73L-9-79L12-76L17-67L27-64L18-60Z"/><path fill="#bb5137" d="M9-74L10-71L14-71L11-69L12-65L9-68L6-66L7-69L4-71L8-71Z"/>'
  const gesture=hero?'M13-28L32-6L58-19L63-10L31 9L3-12Z':'M13-28L37-12L66-21L71-10L35 4L4-9Z'
  return `<g transform="translate(${hero?308:133} 127) scale(${hero?-1:1} 1)">
   <g class="${hero?'actorHero':'actorGuest'}">
   ${hero?'<path d="M-21-36L-40-31L-43 14L-22 22Z"/><rect x="-49" y="-46" width="36" height="17" rx="7"/>':''}
   <path d="M-11-62Q-2-77 14-64L16-54L20-50L16-48L14-39L6-39L6-33L18-26L28 29L-31 29L-23-22Q-21-31-8-34Z"/>
   ${head}
   <path d="${gesture}" class="reach"/><path d="M57-18L69-26L68-22L80-23L82-18L71-12L59-10Z" class="reach"/>
   <path d="M-15-31L13 4M-25 7L21 3" fill="none" stroke="#dbac73" opacity=".52" stroke-width="3"/>
   </g></g>`
 }
 const objects=[
  '<path d="M206 152V49H238V152" fill="#493026"/><circle cx="228" cy="92" r="6" stroke="#eac584" fill="none" stroke-width="2"/>',
  '<path d="M164 129H255M178 133H269" stroke="#341c14" stroke-width="4"/>',
  '<path d="M212 161L230 76" stroke="#361c12" stroke-width="5"/><path class="ember" fill="#ffc458" d="M227 80Q209 65 234 31Q229 54 241 60Q246 73 227 80"/>',
  '<path d="M198 152V62H242V152Z" fill="#663b21"/><path d="M204 68H217V93H204ZM223 68H236V93H223Z" fill="#f7c579"/>',
  '<path d="M168 146Q276 119 200 103T240 66" fill="none" stroke="#ffce90" stroke-width="4" stroke-dasharray="6 4"/>',
  '<path d="M132 123Q211 151 306 119L279 150H158Z"/>',
  '<path d="M80 90Q220 167 360 90" stroke="#241913" fill="none" stroke-width="4" stroke-dasharray="9 2"/>',
  '',
  '<path d="M188 95H218L213 115H192Z" fill="#f7deb0"/><path d="M218 99Q233 99 217 110" stroke="#f7deb0" fill="none" stroke-width="3"/>',
  '<path d="M183 86L218 94L248 84L240 118L211 126L178 115Z" fill="#f6dfaf"/><path d="M191 96L211 101M188 103L209 108M220 102L239 96" stroke="#66432e" stroke-width="3"/>',
  '<path d="M183 92H206V111H183Z" fill="#f5d59c"/>',
  '<path d="M225 149V29" stroke="#3f241c" stroke-width="4"/><path class="banner" fill="#b73624" d="M225 30Q248 19 263 33T306 35L300 70Q274 77 256 63T225 65Z"/>'
 ]
 return `<svg class="storyArt" aria-hidden="true" viewBox="0 0 440 160" fill="#211b19">
 <circle cx="220" cy="95" r="76" fill="#fbd29a" opacity=".82"/>
 <path d="M0 148L57 115L87 126L155 86L168 94L213 62L253 94L285 78L347 120L369 105L440 148Z" fill="#725448" opacity=".57"/>
 ${figure(false)}${figure(true)}${objects[n===1?5:n===2||n===17||n===26?7:site]}
 <path d="M0 151Q111 144 202 149T440 150L383 155H58Z"/></svg>`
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
   box.classList.add('together')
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
