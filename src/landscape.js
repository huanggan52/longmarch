// Place local effects in panorama coordinates so a turn moves them off screen.
const scenery=[
 ['glow','ring'],['smoke','water'],['rain','drip'],['glow','paper'],
 ['water','hoof'],['water','oar'],['mist','chain'],['snow','step'],
 ['reed','marsh'],['paper','paper'],['rain','drip'],['sun','bird']
]
const variations={
 home:['glow','ring'],boats:['water','oar'],east:['smoke','wind'],litter:['mist','water'],
 torches:['glow','step'],meeting:['glow','paper'],passage:['sun','wind'],cave:['mist','paper'],
 gorge:['mist','water'],camp:['spark','fire'],post:['paper','paper'],letter:['glow','ring'],
 geese:['sun','bird'],loess:['smoke','wind'],0:['water','plank']
}
let sceneFx=null
function changeScenery(pic){
 const site=touring?.site??(presenting?demoIndex:reviewing??state.i)
 const [kind,sound]=variations[pic]||scenery[site]
 const layer=$('sceneFx')
 layer.replaceChildren()
 sceneFx={site,pic,kind,sound,angle:pic==='home'?-12:pic==='boats'?20:0}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(kind==='water'){
  for(let j=0;j<8;j++){
   const ripple=document.createElement('b')
   ripple.style.cssText='left:'+(7+j*12)+'%;top:'+(58+j*7%17)+'%;animation-delay:-'+j*.71+'s'
   layer.append(ripple)
  }
 }
 if(pic==='geese'||pic==='loess'||pic===11){
  const flock=document.createElement('div')
  flock.className='flock'
  for(let j=-3;j<=3;j++){
   const bird=document.createElement('b')
   bird.style.cssText='left:'+(80-Math.abs(j)*24)+'%;top:'+(50+13*j)+'%'
   flock.append(bird)
  }
  layer.append(flock)
 }
 const amount={glow:1,water:35,smoke:7,reed:24,spark:35,paper:9,mist:7,sun:1,snow:55,rain:52}[kind]
 layer.className=kind
 for(let j=0;j<amount;j++){
  const node=document.createElement('i')
  const x=Math.random(),y=Math.random()
  const h=kind==='water'?54+23*y:kind==='reed'?72+24*y:kind==='spark'?79:kind==='snow'||kind==='rain'?-10:30+36*y
  node.style.cssText='left:'+x*100+'%;top:'+h+'%;animation-delay:-'+Math.random()*12+'s;--r:'+(x*50-25)+'deg;--s:'+(y*.8+.55)
  layer.append(node)
 }
}
function locateScenery(){
 if(fieldPan)fieldPan.pan.setTargetAtTime(.7*Math.sin((sceneFx?.angle||0)*rad-yaw),ac.currentTime,.09)
 if(!sceneFx)return
 const layer=$('sceneFx'),a=normal(sceneFx.angle*rad-yaw)
 const y=sceneFx.pic==='home'?-.22:sceneFx.kind==='sun'?.12:-.08
 if(['glow','sun'].includes(sceneFx.kind)){
  layer.hidden=Math.abs(a)>1.4&&sceneFx.kind!=='sun'
  layer.style.transform='translate('+Math.sin(a)*scale()+'px,'+Math.tan(pitch-y)*scale()+'px)'
 }else{
  layer.hidden=false
  layer.style.transform=['snow','rain','paper','mist'].includes(sceneFx.kind)?'':'translate('+(-Math.sin(yaw)*6)+'vw,'+(pitch+.08)*scale()+'px)'
 }
}
// Short synthetic sounds share the scene bus. No samples loaded at startup.
let fieldMix,fieldPan,fieldNoise,fieldFilter,fieldClock
function syncScenery(speaking){
 if(!ac||!ac.createStereoPanner)return
 const enabled=playing&&sceneFx&&!document.hidden&&!session&&!dlg.open&&!lesson&&!run&&
  (presenting?!demoPaused:touring?narratorOn:!muted)
 if(!enabled&&!fieldMix)return
 if(!fieldMix){
  fieldMix=ac.createGain();fieldMix.gain.value=0;fieldMix.connect(ac.destination)
  fieldPan=ac.createStereoPanner();fieldPan.connect(fieldMix)
  fieldNoise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const data=fieldNoise.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
  const src=ac.createBufferSource(),bed=ac.createGain()
  fieldFilter=ac.createBiquadFilter();fieldFilter.Q.value=.15
  bed.gain.value=.14;src.buffer=fieldNoise;src.loop=true
  src.connect(fieldFilter).connect(bed).connect(fieldPan);src.start()
 }
 fieldMix.gain.setTargetAtTime(enabled ? (encounter ? .34 : speaking ? .22 : .39) : 0,ac.currentTime,.12)
 if(!enabled||fieldClock?.scene!==sceneFx){
  clearTimeout(fieldClock?.timer)
  fieldClock=enabled?{scene:sceneFx,timer:setTimeout(soundDetail,520)}:null
 }
}
function detailHit(hz,level,length,delay=0,noise=false){
 if(!fieldPan)return
 const t=ac.currentTime+delay,g=ac.createGain()
 const src=noise?ac.createBufferSource():ac.createOscillator()
 if(noise){
  const f=ac.createBiquadFilter()
  src.buffer=fieldNoise;f.type='bandpass';f.frequency.value=hz
  src.connect(f).connect(g)
 }else{
  src.frequency.value=hz;src.connect(g)
 }
 g.connect(fieldPan)
 g.gain.setValueAtTime(.00001,t)
 g.gain.exponentialRampToValueAtTime(level,t+Math.min(.04,length*.12))
 g.gain.exponentialRampToValueAtTime(.00001,t+length)
 src.start(t);src.stop(t+length+.02)
}
function doorSound(){
 for(const d of [0,.17]){
  detailHit(184,.24,.23,d,true)
  detailHit(731,.083,.55,d)
  detailHit(1217,.041,.4,d)
 }
}
function soundDetail(){
 const {sound,site}=sceneFx
 const rnd=Math.random()
 const water=['oar','chain','water','marsh','plank'].includes(sound)
 fieldFilter.frequency.setTargetAtTime((water?1050:sound==='drip'?3400:site===7?650:270)*(.78+.5*rnd),ac.currentTime,.4)
 if(sound==='drip')detailHit(1300+rnd*580,.065,.18)
 if(sound==='bird'){detailHit(1780,.037,.27);detailHit(2010,.028,.21,.17)}
 if(sound==='fire')for(let n=0;n<4;n++)detailHit(2300+rnd*900,.29,.05,Math.random(),true)
 if(sound==='paper')for(let n=0;n<4;n++)detailHit(3100-n*370,.14,.27,n*.09,true)
 if(sound==='chain'){detailHit(897,.06,.37);detailHit(1240,.04,.3,.1)}
 if(sound==='ring'&&!encounter)doorSound()
 if(water)detailHit(420+340*rnd,.35,1.55,0,true)
 if(sound==='oar'||sound==='plank')detailHit(160,.105,.26,.4)
 if(['hoof','step','marsh'].includes(sound))for(let n=0;n<4;n++){
  const d=n*(sound==='hoof'?.24:.56)
  detailHit(sound==='step'?1450:280,.27,.36,d,true)
  detailHit(99+n*3,.088,.19,d)
 }
 fieldClock.timer=setTimeout(soundDetail,({ring:9600,drip:370,fire:900,step:3000,hoof:2450,paper:5500,bird:5600}[sound]||1900)+rnd*750)
}
