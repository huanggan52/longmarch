// The paths show broad changes of direction in 1935. They are not individual unit tracks.
const riverLegs=[
 {date:'1月29日',title:'一渡 · 从土城西渡',summary:'土城西渡，向川南转移。',
  red:'M536 301 Q566 251 515 192 T355 120 Q285 117 234 86 Q176 66 151 138 T88 277',
  blue:'M546 43 Q479 57 437 103 T336 104 Q251 77 200 132',
  text:'土城战斗后，中央红军西渡赤水河。川军等向川南集中，北渡长江的计划遇阻，红军随后转向云南扎西。'},
 {date:'2月18日至21日',title:'二渡 · 东返黔北',summary:'从太平渡等处东渡，重返黔北。',
  red:'M88 277 Q132 185 220 187 T320 172 Q408 141 515 192 Q566 246 536 301',
  blue:'M34 41 Q100 83 126 146 T100 229',
  text:'各路追兵向川滇边境集中，黔北兵力相对空虚。红军从太平渡、二郎滩等处东渡，再过娄山关，重占遵义。'},
 {date:'3月16日至17日',title:'三渡 · 从茅台西渡',summary:'茅台西渡，追兵转向西岸。',
  red:'M536 301 Q472 273 404 260 Q328 256 269 216 T218 126',
  blue:'M662 382 Q613 278 540 264 Q468 239 434 278 T288 292',
  text:'国民党军向遵义一带合围。红军从茅台附近西渡，再入川南。追兵随之向赤水河西岸调动。'},
 {date:'3月21日至22日',title:'四渡 · 折返东岸',summary:'再从太平渡等处东渡，后渡乌江。',
  red:'M218 126 Q230 152 272 175 T345 181 Q416 178 461 231 Q482 270 461 309 Q443 345 472 404',
  blue:'M318 336 Q294 268 225 251 T138 132',
  text:'追兵向西岸集结，红军主力却从太平渡、二郎滩等处折回东岸，随后南渡乌江，逐步摆脱围追堵截。'}
]
const riverStops=[
 ['土城',355,120,48,-10],['太平渡',313,173,-64,-20],['二郎滩',353,182,41,35],
 ['茅台',404,260,-46,34],['扎西',88,277,0,40],['娄山关',515,192,61,-8],['遵义',536,301,52,13]
]
const riverBox=document.createElement('dialog')
riverBox.id='riverMap'
riverBox.setAttribute('aria-label','四渡赤水动态地图')
document.body.appendChild(riverBox)
let riverIndex=0,riverFrame=0,riverElapsed=0,riverPlaying=false,riverPaths=[],riverReturn=null
const legDuration=7600
function riverCanvas(k,preview=false){
 const leg=riverLegs[k]
 return `<svg class="riverCanvas" viewBox="0 0 680 430" role="img" aria-label="${leg.title}，红军行程与国民党军动向示意">
 <defs>
 ${preview?'':`<pattern id="riverGrid" width="68" height="61" patternUnits="userSpaceOnUse"><path d="M68 0H0V61" stroke="#7e6845" opacity=".21" stroke-width="1.5"/></pattern>
 <mask id="blueReveal"><path id="blueTrack" fill="none" d="${leg.blue}" stroke="white" stroke-width="16"/></mask>`}
 </defs>
 ${preview?'':'<rect width="680" height="430" fill="url(#riverGrid)"/>'}
 <g class="riverWater">
 <path d="M253 -8 C250 42 343 51 355 120 S271 142 313 173 Q327 188 353 182 C402 174 373 241 404 260 C426 278 391 300 339 294 S281 377 210 365 S97 340 44 438"/>
 <path d="M671 436 Q603 378 551 382 T443 366 T319 377"/>
 </g>
 <g class="riverRegion"><text x="160" y="52">川 南</text><text x="590" y="104">黔 北</text><text x="95" y="379">滇 东 北</text></g>
 <g class="waterLabels"><text x="340" y="54" transform="rotate(24 340 54)">赤水河</text><text x="560" y="414">乌江</text></g>
 <g class="riverNorth" transform="translate(637 44)"><text y="-8">北</text><path d="M0 1L-11 37L0 30L11 37Z"/></g>
 ${riverLegs.slice(0,k).map(l=>`<path class="oldLeg" d="${l.red}"/>`).join('')}
 <path class="pursuit" d="${leg.blue}" ${preview?'':'mask="url(#blueReveal)"'}/>
 <path class="redLeg" d="${leg.red}"/>
 ${riverStops.map(([n,x,y,dx,dy],i)=>`<g class="riverStop ${[[0],[1,2],[3],[1,2]][k].includes(i)?'ford':''}" transform="translate(${x} ${y})"><circle r="7"/><text x="${dx}" y="${dy}">${n}</text></g>`).join('')}
 <path class="riverArrow blueHead" fill="#344b69" d="M12 0L-17 -12 -11 0 -17 12Z"/>
 <path class="riverArrow redHead" fill="#b71e13" d="M12 0L-17 -12 -11 0 -17 12Z"/>
 </svg>`
}
function openRiver(k=0){
 if(riverBox.open)return
 if(presenting)demoPause()
 if(touring)readingBreak()
 riverReturn=rec&&!rec.paused&&!rec.ended?rec:null
 riverReturn?.pause()
 if(lesson)stopSceneSound()
 riverBox.innerHTML=`<section class="riverVisual"><div id="riverArt"></div>
 <div class="riverLegend"><span>中央红军</span><span>国民党军动向</span><span>此前行程</span></div></section>
 <section class="riverPanel">
 <header><h2>四渡赤水</h2><button id="closeRiver" aria-label="关闭地图" onclick="riverBox.close()">${icon('x')}</button></header>
 <div class="riverTabs">${riverLegs.map((l,j)=>`<button onclick="selectRiver(${j})">${l.title.slice(0,2)}</button>`).join('')}</div>
 <div id="riverCaption" aria-live="polite"></div>
 <div class="riverFoot"><a href="https://tv.cctv.com/2024/10/20/VIDEdTQ7xVjoZTWhJi07aW2h241020.shtml" rel="noreferrer" target="_blank">央视讲解 ↗</a>　双方路线仅作动向示意</div>
 <div class="riverControls"><button id="riverPlay" onclick="toggleRiver()"></button>
 <button id="riverNext" onclick="selectRiver((riverIndex+1)%4)"></button></div></section>`
 riverBox.showModal()
 selectRiver(k,!matchMedia('(prefers-reduced-motion:reduce)').matches)
}
function riverArrow(line,head,distance){
 const point=line.getPointAtLength(distance)
 const last=line.getPointAtLength(Math.max(0,distance-3))
 head.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${Math.atan2(point.y-last.y,point.x-last.x)*180/Math.PI})`)
}
function paintRiver(complete=false){
 const reduced=complete||matchMedia('(prefers-reduced-motion:reduce)').matches
 const progress=Math.min(1,riverElapsed/5200)
 for(const {line,head,length,blue} of riverPaths){
  const ratio=reduced?1:Math.max(0,Math.min(1,blue?(progress-.1)/.9:progress*1.18))
  const distance=ratio*length
  line.style.strokeDashoffset=length-distance
  head.style.opacity=ratio>0?1:0
  riverArrow(line,head,distance)
 }
}
function selectRiver(k,play=riverPlaying){
 riverIndex=k;riverElapsed=0
 const leg=riverLegs[k]
 $('riverArt').innerHTML=riverCanvas(k)
 riverPaths=['red','blue'].map(col=>{
  const line=riverBox.querySelector(col==='blue'?'#blueTrack':'.redLeg'),length=line.getTotalLength()
  line.style.strokeDasharray=length+' '+length
  return {line,length,head:riverBox.querySelector('.'+col+'Head'),blue:col==='blue'}
 })
 riverBox.querySelectorAll('.riverTabs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)))
 $('riverCaption').innerHTML=`<h3>${leg.title}</h3><small>1935年${leg.date}</small><p>${leg.text}</p>`
 $('riverNext').textContent=k===3?'回到一渡':'下一渡 →'
 paintRiver(!play)
 runRiver(play)
}
function runRiver(play){
 cancelAnimationFrame(riverFrame)
 riverPlaying=play
 $('riverPlay').textContent=play?'Ⅱ 暂停':riverElapsed>=legDuration?'↻ 重播':'▶ 连播'
 if(!play)return
 let last=performance.now()
 function frame(t){
  if(!riverBox.open||!riverPlaying)return
  riverElapsed+=Math.max(0,Math.min(t-last,120));last=t
  paintRiver()
  if(riverElapsed>=legDuration)return riverIndex===3?runRiver(false):selectRiver(riverIndex+1,true)
  riverFrame=requestAnimationFrame(frame)
 }
 riverFrame=requestAnimationFrame(frame)
}
function toggleRiver(){
 if(riverElapsed>=legDuration)return selectRiver(0,true)
 runRiver(!riverPlaying)
}
function closeRiver(){
 cancelAnimationFrame(riverFrame)
 riverPlaying=false;riverPaths=[]
 if(lesson&&stageFilm.querySelector('.crossings'))crossing(riverIndex)
 if(riverReturn&&riverReturn===rec&&!document.hidden){
  playSpeech(rec).catch(()=>{})
 }
 if(lesson&&!document.hidden)sceneSound(campaign[lesson.i].steps[lesson.n])
 riverReturn=null
 if(gameWindow.location.hash==='#chishui')gameWindow.history.replaceState(null,'',gameWindow.location.href.split('#')[0])
}
riverBox.addEventListener('close',closeRiver)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&riverBox.open)runRiver(false)})
