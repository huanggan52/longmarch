// Each plate is a reading aid. Its state lives only for the current scene.
const folios={
 lamps:{
  label:'湘江人数对照',title:'灯火里的队伍',hint:'一盏约千人，余数略去',
  stops:[
   ['于都出发','1934年10月','八万六千多人从赣南出发。中央红军原计划去湘西，和红二、红六军团会合。'],
   ['湘江战后','1934年12月','冲破四道封锁线，队伍只剩三万余人。暗下去的灯表示沿途减员，不能据此推算阵亡人数。']
  ],sources:xiangSources
 },
 trail:{
  label:'老山界夜行',title:'一条火龙爬上山',hint:'向右滑动，循光登山',
  stops:[
   ['山脚','仰望','湘江战役后，队伍来到越城岭。陆定一记下了长征中翻过的第一座难走的山。'],
   ['栈道','脚下','圆木架在崖边，青苔又湿又滑。伤病员下了担架，战友背着、搀着，一步一步挪过去。'],
   ['半山','过夜','夜深了，战士们就在山路上睡。为了不翻身滚下去，大家把身体紧贴着山壁。'],
   ['回首','再读“惊”','走在山腰时，火把一直排到头顶。登高再回望，那条光带里，有多少人曾伸手拉过别人一把？']
  ],sources:[['央视 · 老山界上红军路','https://tv.cctv.com/2019/07/08/VIDEkQJaPs4DAefhYyDkDPbf190708.shtml']],
  credit:'据陆定一《老山界》、《红军长征史》配读，山路为示意。'
 },
 pass:{
  label:'娄山关五日',title:'遵义战役 · 2月24—28日',hint:'滑动切换日期',
  stops:[
   ['24日','桐梓','二渡赤水，红军回师黔北，进占桐梓。再往南，川黔通道要从娄山关穿过。',4],
   ['25日','娄山关','山口北接桐梓，南通遵义。双方反复争夺山头，红军在激战中夺下关口。','dawn'],
   ['26日','雾中守关','清晨，黔军借浓雾反扑。经过两天激战，红军控制了娄山关，通往遵义的路打开了。','pass'],
   ['27日','遵义城下','战斗从山口延伸到遵义城下。红三军团参谋长邓萍在前线牺牲，年仅二十七岁。',3],
   ['28日','再占遵义','五天里，红军先后击溃和歼灭国民党军两个师又八个团，俘敌约三千人。这是整个战役的战果。','passage']
  ],sources:[
   ['战役始末','https://www.12371.cn/2021/04/16/ARTI1618535655307143.shtml'],
   ['邓萍生平','https://www.12371.cn/2013/08/05/ARTI1375687374850411.shtml'],
   ['老鸦山战斗','https://www.12371.cn/2024/02/01/ARTI1706745563200490.shtml']
  ],credit:'共产党员网 · 行程按日梳理，画面为诗意配景。'
 },
 sky:{
  label:'六盘山对读',title:'同一座山，两种目光',hint:'拖动分界线',
  stops:[
   ['看回忆','陈昌奉的回忆','“我身上已经穿上了主席的皮大衣。”醒来时，曾先基正端着一碗水。快到山顶的几步，是战友陪他走过的。'],
   ['对照','雨声与雁声','一个人记着浑身发冷的那个瞬间，一首词把视线送向远方。知道了风雨，再读“好汉”，你想起了谁？'],
   ['读诗词','《清平乐·六盘山》','“天高云淡，望断南飞雁。”队伍北上，雁阵南飞。诗人把一路走来的二万里，收进这一眼回望。']
  ],sources:[
   ['陈昌奉回忆原文',mainSource],
   ['青石嘴战斗史料','https://www.12371.cn/2026/10/21/ARTI1792544429696810.shtml'],
   ['央视 · 青石嘴战斗','https://tv.cctv.com/2021/06/18/VIDEn7D1xJtyCsyOBOU1oNct210618.shtml']
  ],credit:'回忆与诗词对读，配景不代表当天天气变化。'
 }
}

const folioScenes=lessons.flatMap(site=>campaign[site].steps.flatMap((f,step)=>
 f.folio?[{site,step,hash:f.folio}]:[]))

function folioSources(id){
 const f=folios[id]
 return `<div class="citations">${f.credit?'<div>'+f.credit+'</div>':''}${references(f.sources)}</div>`
}

function folioArt(id,stops){
 const photo=(name,cls='')=>`<img alt="" draggable="false" class="${cls}" src="${frameArt(name)}">`
 const layer=(viewBox,content)=>`<svg viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true">${content}</svg>`
 const halo='<defs><radialGradient id="lampGlow"><stop stop-color="#fff4bb"/><stop offset=".15" stop-color="#ffbf60" stop-opacity=".93"/><stop offset=".45" stop-color="#ff652c" stop-opacity=".38"/><stop offset="1" stop-color="#ff6a1e" stop-opacity="0"/></radialGradient></defs>'
 switch(id){
 case 'lamps':{
  const flames=Array.from({length:86},(_,k)=>{
   const x=22+(k%15)*32,y=14+Math.floor(k/15)*26
   return `<g class="wick" style="--lag:${k*11}ms" transform="translate(${x} ${y})"><circle r="14" fill="url(#lampGlow)"/><path d="M0 -6Q7 4 0 4Q-5 4 0 -6" fill="#fff0bc"/><path d="M-6 7h12l-3 2h-6z" fill="#d69356"/></g>`
  }).join('')
  return photo('litter')+'<div class="headcount"></div>'+layer('0 0 492 160',halo+flames)
 }
 case 'trail':{
  // Flame positions in the mirrored preview, from the valley to the ridge.
  const lights=[[31,200],[74,232],[152,176],[163,229],[188,203],[209,185],[228,166],[247,148],[266,130],[285,116],[298,100],[313,91],[332,80],[347,65],[363,56],[378,48],[392,40],[406,36],[424,27],[443,21],[467,14],[489,18]]
  return photo('torches')+layer('0 0 500 280',halo+lights.map(([x,y],k)=>
   `<g class="torch" transform="translate(${x} ${y})" style="--delay:-${(k*37)%83/100}s"><circle r="23" fill="url(#lampGlow)"/><ellipse rx="2" ry="5" fill="#fffdc9"/></g>`).join(''))
 }
 case 'pass':
  return stops.map(s=>photo(s[3],'dayView')).join('')+'<div class="mist"></div><div class="dayMark"></div>'
 case 'sky':{
  const shower=Array.from({length:80},(_,k)=>`<path d="M${(k*103)%550} ${(k*59)%330-45}l-5 15" opacity="${.1+k%5*.08}"/>`).join('')
  const flock=[[-26,16],[-9,8],[10,0],[29,5],[48,12],[68,20]].map(([x,y])=>`<path d="M${x} ${y}q4 -4 8 0q3 -4 8 -2"/>`).join('')
  return photo('geese')+layer('0 0 500 280','<g class="flock">'+flock+'</g>')+
   '<div class="rainSide">'+photo(10)+layer('0 0 500 280','<g class="rainStrokes">'+shower+'</g>')+'</div><div class="splitHair"><span>‹ ›</span></div>'
 }
 }
}

function folioMarkup(id){
 const {title,hint,stops}=folios[id]
 return `<section class="folio plate-${id}" aria-label="${title}">
  <div class="folioTop"><b>${title}</b><span>${hint}</span></div>
  <div class="folioArt" role="slider" aria-label="${title}" tabindex="0" aria-valuemin="0" aria-valuemax="${id==='sky'?100:stops.length-1}">${folioArt(id,stops)}</div>
  <div class="folioRail">${stops.map(([label])=>'<button aria-pressed="false">'+label+'</button>').join('')}<button class="platePlay" aria-label="播放图解"></button></div>
  <div class="folioCaption" role="status" aria-atomic="true"></div>
 </section>`
}

function mountFolio(id){
 const {stops}=folios[id],last=stops.length-1
 const box=stageFilm.querySelector('.folio'),art=box.querySelector('.folioArt')
 const buttons=box.querySelectorAll('.folioRail button'),play=box.querySelector('.platePlay')
 const caption=box.querySelector('.folioCaption'),scenery=stageFilm.querySelector('.sceneStill')
 const torches=art.querySelectorAll('.torch'),days=art.querySelectorAll('.dayView')
 const sky=id==='sky'
 let current=-1,position=0,timer,drag,reading=false,resume=false,serial=0,fromStart=false
 const voice=new Audio()
 voice.volume=.9
 function paint(value){
  position=Math.max(0,Math.min(1,value))
  const n=Math.round(position*last)
  if(sky)art.style.setProperty('--divide',position*100+'%')
  if(torches.length)torches.forEach((t,i)=>t.classList.toggle('lit',i<=2+position*(torches.length-3)))
  art.setAttribute('aria-valuenow',sky?Math.round(position*100):n)
  if(n===current)return
  current=n
  const [label,where,copy,scene]=stops[n]
  box.dataset.frame=n
  art.setAttribute('aria-valuetext',label+'，'+where)
  buttons.forEach((b,i)=>{if(b!==play)b.setAttribute('aria-pressed',String(i===n))})
  caption.innerHTML='<b>'+where+'</b>'+copy
  if(days.length){
   days.forEach((img,i)=>img.classList.toggle('exposed',i===n))
   art.querySelector('.dayMark').textContent='2月'+label+'　'+where
   scenery.style.backgroundImage='url('+frameArt(scene)+')'
  }
  if(id==='lamps')art.querySelector('.headcount').textContent=n?'3 万余人':'约 8.6 万人'
 }
 // Reuse one audio element across the sequence for mobile playback.
 function halt(keep=false){
  serial++
  reading=false
  fromStart=false
  resume=keep&&rec===voice&&!voice.ended
  clearTimeout(timer)
  voice.onended=voice.onerror=null
  if(rec===voice)silence()
  play.textContent=resume?'▶ 继续':'▶ 讲解'
  play.setAttribute('aria-label',resume?'继续图解':'播放图解')
  box.classList.remove('narrating')
 }
 function select(n){halt();paint(n/last)}
 function narrate(){
  const token=++serial
  function advance(){
   if(token!==serial)return
   if(current===last){
    halt()
    fromStart=true
    play.textContent='▶ 重播'
    return
   }
   paint((current+1)/last)
   narrate()
  }
  function silentStep(){
   if(token!==serial)return
   voice.onended=voice.onerror=null
   clearTimeout(timer)
   timer=setTimeout(advance,7600)
  }
  if(muted)return silentStep()
  rec=voice
  if(!resume)voice.src=assets.folio[id+current]
  resume=false
  voice.onended=advance
  voice.onerror=silentStep
  playSpeech(voice).catch(silentStep)
 }
 play.onclick=()=>{
  if(reading)return halt(true)
  if(!openedSound&&muted){
   sound()
   $('readStep').innerHTML=icon(muted?'muted':'audio')+(muted?'开启声音':'静音')
  }
  silence();stopSceneSound()
  if(fromStart)paint(0)
  fromStart=false
  reading=true
  box.classList.add('narrating')
  play.textContent='Ⅱ 暂停'
  play.setAttribute('aria-label','暂停图解')
  narrate()
 }
 lesson.stopReading=()=>halt()
 buttons.forEach((b,i)=>{if(b!==play)b.onclick=()=>select(i)})
 art.onkeydown=e=>{
  const tick=sky ? .05 : 1/last
  const value={Home:0,End:1,ArrowLeft:position-tick,ArrowRight:position+tick,ArrowDown:position-tick,ArrowUp:position+tick}[e.key]
  if(value!==undefined){e.preventDefault();halt();paint(value)}
 }
 function scrub(e){
  const rect=art.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width
  paint(x)
 }
 art.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  halt();drag=e.pointerId;art.setPointerCapture(drag);scrub(e)
 }
 art.onpointermove=e=>{if(drag===e.pointerId)scrub(e)}
 art.onlostpointercapture=()=>{drag=null}
 const hide=()=>{if(document.hidden&&reading)halt(true)}
 document.addEventListener('visibilitychange',hide)
 lesson.unmount=()=>{
  halt()
  document.removeEventListener('visibilitychange',hide)
  delete lesson.unmount
  delete lesson.stopReading
 }
 select(sky?1:0)
 fromStart=true
}
