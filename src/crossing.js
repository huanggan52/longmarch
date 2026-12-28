// Mount inside the active chapter. Keep its audio mix, notes and progress gates.
function enterCrossing(){
 if(lesson?.i!==1||lesson.n!==1||lesson.cancelCrossing)return
 stopSceneSound();silence()
 const host=document.createElement('div')
 stageFilm.replaceChildren(host)
 stageFilm.setAttribute('aria-label','湘江渡口 · 让担架先过')
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='__CROSSING_HTML__'
 const by=id=>root.getElementById(id)
 const events=new AbortController(),{signal}=events
 const skip=['直接看点名',()=>{if(by('silent').checked!==muted)sound();showStep(2)}]
 const exit=['返回战场',()=>showStep(1)]
 const {min,max,abs,sin,cos,hypot}=Math
 const clip=(x,l,h)=>min(h,max(l,x))

 let engine,frame=0,last=0,g=null,mode='loading',bus,noiseBuffer,keys=new Set(),aim=null,joy=null,fire=null,joyX=0,joyY=0
 const world=by('world'),stage=by('stage'),touch=matchMedia('(pointer:coarse)').matches
 by('calm').checked=matchMedia('(prefers-reduced-motion:reduce)').matches
 by('silent').checked=openedSound&&muted
 function soundOn(){
  if(by('silent').checked!==muted)sound()
  if(muted||!ac||bus)return
  bus=ac.createGain();bus.connect(music)
  noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
  const data=noiseBuffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 function noise(cutoff,duration,level,pan=0){
  if(!bus||muted)return
  const src=ac.createBufferSource(),lo=ac.createBiquadFilter(),gain=ac.createGain(),ti=ac.currentTime
  src.buffer=noiseBuffer;lo.type='lowpass';lo.frequency.value=cutoff
  gain.gain.setValueAtTime(.0001,ti);gain.gain.linearRampToValueAtTime(level,ti+.009);gain.gain.exponentialRampToValueAtTime(.0001,ti+duration)
  src.connect(lo);lo.connect(gain)
  if(ac.createStereoPanner){const p=ac.createStereoPanner();gain.connect(p);p.pan.value=pan;p.connect(bus)}else gain.connect(bus)
  src.start(ti,Math.random()*.32,duration)
 }
 function boom(x,s,k=1,water=false){
  engine.burst(x,s,k,water);noise(water?630:190,1.37,.82*min(1,k),clip(x/10,-1,1));noise(water?1760:850,.68,.17)
 }
 function clear(){
  keys.clear();joy=null;aim=null;fire=null;joyX=joyY=0;by('knob').style.transform=''
  by('attack').classList.remove('on');by('jump').classList.remove('on')
 }
 function panel(next,phase,title,words,opts){
  cancelAnimationFrame(frame);mode=next;clear()
  by('hud').hidden=true;by('panels').hidden=false
  by('phase').textContent=phase;by('headline').textContent=title;by('words').textContent=words
  by('config').hidden=!['start','paused'].includes(next)
  by('opts').replaceChildren()
  opts.forEach(([label,fn,cls='glass'])=>{
   const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=()=>fn(b);by('opts').append(b)
  })
  by('panels').scrollTop=0
  by('opts').querySelector('.prime')?.focus({preventScroll:true})
 }

 lesson.cancelCrossing=()=>{if(mode==='walk')pause();else showStep(1)}
 lesson.unmount=()=>{
  events.abort();cancelAnimationFrame(frame);clear()
  clearTimeout(deadline);bus?.disconnect();engine?.dispose()
  delete lesson.cancelCrossing
  delete lesson.unmount
 }
 function fallback(){
  if(signal.aborted)return
  clearTimeout(deadline)
  panel('fallback','湘江渡口','暂时无法加载三维画面','可以继续观看点名，或返回战场重新进入。',[skip,exit])
 }
 const deadline=setTimeout(fallback,25000)
 world.addEventListener('webglcontextlost',fallback,{signal})
 async function launch(){
  fresh()
  panel('loading','湘江渡口','正在进入渡口','准备浮桥和江面…',[skip,exit])
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  if(signal.aborted||mode!=='loading')return
  try{
   engine=makeBank(world,touch,by('calm'))
   await engine.ready
   if(signal.aborted||mode!=='loading')return
   clearTimeout(deadline)
   engine.resize();engine.render(g,0)
   panel('start','血战湘江　／　第一人称','让担架先过',touch?
    '右手推杆移动，推到底冲刺。左手按攻击或跳跃。\n听到炮声，向路边躲避。':
    '方向键或 WASD 移动，J 掩护，空格跳跃。\n听到炮声，向路边躲避。',[
    ['随队出发',resume,'prime'],skip,exit])
  }catch{fallback()}
 }
 function fresh(){
  for(const el of ['stick','buttons','aim'])by(el).hidden=false
  g={s:0,x:0,t:0,bob:0,walk:0,jump:0,vy:0,shot:0,warning:0,impact:0,yaw:0,pitch:0,rate:0,blocked:0,passed:false,dodged:false,aid:0,done:false,det:1.76,km:0,jumped:false,phase:'',count:0,side:0,fps:[],lastCue:-2}
 }
 function resume(){
  clear();soundOn();mode='walk';by('panels').hidden=true;by('hud').hidden=false
  by('mute').textContent=by('silent').checked?'已静音':'声音开'
  last=performance.now();frame=requestAnimationFrame(loop)
 }
 function pause(){
  if(mode!=='walk')return
  panel('paused','湘江　／　已暂停','在这里歇一会儿','继续将保留当前位置。',[
  ['继续',resume,'prime'],skip,['从头再走',()=>{fresh();resume()}],exit])
 }
 function hint(str,alert=false,progress=null){
  if(by('tip').textContent!==str)by('tip').textContent=str
  by('cue').classList.toggle('urgent',alert)
  by('meter').classList.toggle('hide',progress===null)
  if(progress!==null)by('bar').style.width=100*clip(progress,0,1)+'%'
 }
 function jump(){
  if(mode!=='walk'||g.atLitter||g.jump>.01||g.vy>0||g.blocked>0)return
  g.vy=3.81;noise(585,.188,.15)
 }
 function fireOne(){
  if(g.atLitter||g.rate>0||g.blocked>0)return
  g.shot=1;g.rate=.335;noise(2060,.216,.145);noise(319,.39,.38)
  if(g.s>=18.4&&!g.done){g.impact=1;g.aid+=1/3;engine.burst(8.3+.2*sin(g.t),54,.24)}
 }
 function loop(now){
  if(mode!=='walk')return
  const delta=(now-last)/1000,dt=clip(delta,.001,.095)
  last=now
  if(g.t>1&&g.fps.length<16&&delta<1){
   g.fps.push(delta)
   if(g.fps.length===16&&g.fps.reduce((a,b)=>a+b,0)>1.57)engine.scale(.66)
  }
  g.t+=dt
  if(g.atLitter){
   g.atLitter+=dt
   const progress=min(1,g.atLitter/.93),ease=progress*progress*(3-2*progress)
   g.yaw=g.lastYaw*(1-ease)+Math.atan2(.8+g.x,41.9-g.s)*ease
   g.pitch=g.lastPitch*(1-ease)-ease*.386
   g.walk=0;g.jump=0;g.impact=0;g.shot=0
   engine.render(g,dt)
   if(g.atLitter>2.2){showStep(2);return}
   frame=requestAnimationFrame(loop);return
  }
  let xd=joyX+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  let yd=joyY+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  const len=hypot(xd,yd);xd/=max(1,len);yd/=max(1,len)
  if(len<.13||g.blocked>0)xd=yd=0
  const speed=len>.88?3.58:2.78
  if(!aim){g.yaw*=Math.exp(-dt*3.7);g.pitch*=Math.exp(-dt*4)}
  let old=g.s,next=clip(g.s+yd*speed*dt,0,43),w=clip(2.75-max(0,next-18.8)*.64,1.21,2.75)
  g.x=clip(g.x+xd*speed*dt,-w,w)
  g.jump=max(0,g.jump+g.vy*dt-4.9*dt*dt);g.vy=g.jump>0?g.vy-9.8*dt:0
  g.shot=max(0,g.shot-dt*4.7);g.impact=max(0,g.impact-dt*3);g.rate=max(0,g.rate-dt)
  g.blocked=max(0,g.blocked-dt)
  if((keys.has('KeyJ')||fire!==null)&&!g.blocked)fireOne()
  if(g.blocked>0)next=max(2.86,g.s-dt*4.9)
  if(!g.dodged&&next>=5.64){
   if(abs(g.x)<1.06){
    g.blocked=.78;g.count++;boom(.05,7.5,1.16);next=5.54
   }else{g.dodged=true;boom(-Math.sign(g.x)*.94,7.45,.84)}
  }
  g.warning=!g.dodged&&next>1.05
  if(!g.jumped&&next>=14&&g.jump<.296)next=13.99
  if(!g.jumped&&next>=14&&g.jump>=.296)g.jumped=true
  if(g.jumped&&next<14)next=14
  if(!g.done&&next>=18.4){
   g.side=abs(g.x)>1.21&&len<.16?g.side+dt:0
   if(g.aid>.99||g.side>1.25){
    g.done=true;g.endAid=g.t;g.helped=g.aid>.99?'cover':'yield'
    boom(-5.4,32.3,.87,true)
   }else next=min(20.8,next)
  }
  if(g.done&&next<18.4)next=18.4
  if(g.done&&g.t-g.endAid<1.1)next=min(next,21.1)
  g.s=next
  const step=hypot(next-old,xd*dt*2.9)
  g.walk=clip(step/(dt*2.8),0,1);g.bob+=step*5.28;g.km+=step
  if(g.jump===0&&g.km>.89){g.km=0;noise(next<22?360:910,.127,.14);if(next>=22)noise(163,.28,.18)}
  if(g.done&&g.t-g.endAid<2.35&&g.t-g.lastCue>.27){noise(447,.17,.26,clip((g.t-g.endAid)*.8-.88,-1,1));g.lastCue=g.t}
  g.det-=dt
  if(g.det<=0){
   g.det=2.84+.84*sin(g.t*.41)
   const S=g.s+8.96+3.15*cos(g.t*2.19)
   boom((sin(g.t*8.41)>0?1:-1)*(4.17+1.19*cos(g.t*5)),S,.92,S>24)
  }
  let title='01　避开炮火'
  if(g.blocked>0)hint('冲击过强，向两侧绕开',true)
  else if(!g.dodged)hint(g.warning?'前方落弹　向左或向右绕行':'向前移动　注意路中间',g.warning)
  else if(!g.jumped){
   title='02　越过断木'
   hint(next>11.9?'向前移动，同时按跳跃':'向前走，靠近倒木再跳')
  }else if(!g.done){
   title='03　让担架先过'
   if(next<18.4)hint('前进到桥头')
   else hint(g.side>0?'停在路边，为担架让路':'按住攻击掩护，或靠边停下',false,max(g.aid,g.side/1.25))
  }else{
   title='04　随队冲锋'
   if(g.t-g.endAid<2.55)hint('担架过去了，跟上队伍')
   else if(next>38.12)hint('桥边，留下了一副空担架')
   else hint('冲向桥上的红旗')
  }
  if(title!==g.phase){g.phase=title;by('goal').innerHTML=title+'<small>湘江渡口</small>'}
  if(g.s>=39.43){
   g.atLitter=.01;g.lastYaw=g.yaw;g.lastPitch=g.pitch;clear()
   for(const el of ['stick','buttons','aim'])by(el).hidden=true
   hint('桥边，留下了一副空担架')
  }
  engine.render(g,dt);frame=requestAnimationFrame(loop)
 }
 function readJoystick(e){
  const box=by('stick').getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2
  const size=box.width*.31,range=max(size,hypot(dx,dy));joyX=dx/range;joyY=-dy/range
  by('knob').style.transform='translate('+joyX*size+'px,'+(-joyY)*size+'px)'
 }
 by('stick').onpointerdown=e=>{if(mode!=='walk'||joy!==null)return;joy=e.pointerId;by('stick').setPointerCapture(joy);readJoystick(e)}
 by('stick').onpointermove=e=>{if(joy===e.pointerId)readJoystick(e)}
 world.onpointerdown=e=>{if(mode!=='walk'||aim)return;aim={id:e.pointerId,x:e.clientX,y:e.clientY,a:g.yaw,b:g.pitch};world.setPointerCapture(e.pointerId)}
 world.onpointermove=e=>{if(aim?.id!==e.pointerId)return;g.yaw=clip(aim.a+(e.clientX-aim.x)*.0035,-.82,.82);g.pitch=clip(aim.b+(e.clientY-aim.y)*.0032,-.52,.37)}
 by('jump').onpointerdown=e=>{by('jump').setPointerCapture(e.pointerId);by('jump').classList.add('on');jump()}
 by('attack').onpointerdown=e=>{if(mode!=='walk'||fire!==null)return;fire=e.pointerId;by('attack').setPointerCapture(fire);by('attack').classList.add('on');fireOne()}
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{
  if(joy===e.pointerId){joy=null;joyX=joyY=0;by('knob').style.transform=''}
  if(fire===e.pointerId){fire=null;by('attack').classList.remove('on')}
  if(aim?.id===e.pointerId)aim=null
  if(e.target.closest?.('#jump'))by('jump').classList.remove('on')
 })
 addEventListener('keydown',e=>{
  if(mode!=='walk'||!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','KeyJ','Space'].includes(e.code))return
  e.preventDefault();keys.add(e.code)
  if(e.code==='Space'&&!e.repeat){jump();by('jump').classList.add('on')}
  if(e.code==='KeyJ'&&!e.repeat){fireOne();by('attack').classList.add('on')}
 },{signal})
 addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='Space')by('jump').classList.remove('on')
  if(e.code==='KeyJ')by('attack').classList.remove('on')
 },{signal})

 addEventListener('blur',pause,{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},{signal})
 addEventListener('resize',()=>{
  if(innerWidth<innerHeight)pause()
  if(engine&&!['loading','fallback'].includes(mode)){engine.resize();engine.render(g,0)}
 },{signal})
 by('pause').onclick=pause
 by('quit').onclick=exit[1]
 by('mute').onclick=()=>{
  by('silent').checked=!muted
  soundOn()
  by('mute').textContent=muted?'已静音':'声音开'
 }
 launch()
}
