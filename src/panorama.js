const $=id=>document.getElementById(id),world=$('world'),dlg=$('dialog'),rad=Math.PI/180
let gl,program,tex,session,img,ctx,drag,ready=false,yaw=0,pitch=0,zoom=1,loadNo=0,vrOK=false,sensor=false,baseAngle=null
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const normal=x=>Math.atan2(Math.sin(x),Math.cos(x))
const scale=()=>Math.max(innerWidth*.54,innerHeight*1.03)*zoom
function setupGL(){
 gl=world.getContext('webgl',{alpha:false,antialias:false})
 if(!gl){ctx=world.getContext('2d');return}
 program=gl.createProgram()
 function add(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
 }
 add(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}')
 add(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;uniform vec3 gaze;uniform mat3 rot;uniform vec4 lens;uniform sampler2D pano;
 void main(){
 vec3 ray=normalize(rot*vec3(uv*lens.xy+lens.zw,1.));
 gl_FragColor=texture2D(pano,vec2(.5+atan(ray.x,ray.z)/6.2831853,.5-asin(clamp(ray.y,-1.,1.))/3.14159265));if(dot(ray,gaze)>.999955)gl_FragColor=vec4(1.,.78,.35,1.);}`)
 gl.linkProgram(program);gl.useProgram(program)
 const p=gl.getAttribLocation(program,'p')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 for(const i of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,i,gl.LINEAR)
 for(const i of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,i,gl.CLAMP_TO_EDGE)
}
function texture(){
 if(!gl)return
 let src=session?vrPoster():img,m=gl.getParameter(gl.MAX_TEXTURE_SIZE)
 if(m<img.width){
 const big=src;src=document.createElement('canvas');src.width=m;src.height=m/2;src.getContext('2d').drawImage(big,0,0,m,m/2)
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)
}
// Viewing the station and looking for clues use different panoramas.
const tracePitch=[-.19,-.09,-.09,.075,-.12,-.045,-.09,-.10,-.14,-.045,-.055,-.065]
let animation=0
function resetView(){
 cancelAnimationFrame(animation);
 sensor=false;baseAngle=null;yaw=0;pitch=touring?.pitch??(presenting?demoReel[demoIndex].pitch:playing&&reviewing===null&&needsViews()?currentView().pitch:tracePitch[reviewing??state.i]);zoom=1;paint()
 $('gyro')?.classList.remove('on')
}
// The first panorama is shared by the walk and the independent gallery.
// Keep the hint inside #ui so a scene change removes it without touching audio.
let galleryHintSeen=false
function firstPanHint(id){
 const gallery=!!touring
 if(gallery?galleryHintSeen:state.panHintSeen)return
 const hint=document.createElement('div')
 hint.id='panHint'
 hint.setAttribute('role','status')
 hint.hidden=true
 $('ui').append(hint)
 function show(){
  if(id!==loadNo||!hint.isConnected||!playing||presenting||session)return
  const voice=gallery?tourAudio:rec
  if(voice&&!voice.paused&&!voice.ended&&!voice.error){
   const events=['ended','pause','error']
   const stopped=()=>{
    for(const event of events)voice.removeEventListener(event,stopped)
    show()
   }
   for(const event of events)voice.addEventListener(event,stopped)
   return
  }
  if(document.hidden||document.body.classList.contains('quiet')||document.querySelector('dialog[open]')){
   setTimeout(show,350)
   return
  }
  if(gallery)galleryHintSeen=true
  else{state.panHintSeen=true;save()}
  hint.hidden=false
  hint.innerHTML=icon('back')+'左右滑动查看全景'+icon('arrow')
  setTimeout(()=>hint.remove(),5200)
 }
 setTimeout(show,1200)
}
function loadScene(n,onReady,source=assets[n]){
 encounter?.stop(false)
 changeScenery(n)
 syncScore()
 ready=false;world.classList.remove('ready');resetView()
 const id=++loadNo
 const photo=new Image()
 photo.onload=()=>{
 if(id!==loadNo)return
 img=photo;if(!gl&&!ctx)setupGL()
 texture();ready=true;sizeScene();world.classList.add('ready');onReady?.()
 if(n==='home'&&!presenting)firstPanHint(id)
 }
 photo.onerror=()=>notify('画卷未能加载，请返回封面后重试')
 photo.src=source
}
function sizeScene(){
 const r=Math.min(devicePixelRatio,2,2600/innerWidth)
 world.width=innerWidth*r;world.height=innerHeight*r
 if(ctx)ctx.setTransform(r,0,0,r,0,0)
 paint()
}
function render(rot,lens){
 gl.uniformMatrix3fv(gl.getUniformLocation(program,'rot'),false,rot)
 gl.uniform4fv(gl.getUniformLocation(program,'lens'),lens)
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
}
function paint(){
 locateScenery()
 if(!ready||session)return
 const w=innerWidth,h=innerHeight,f=scale(),x=Math.sin(yaw),z=Math.cos(yaw),s=Math.sin(pitch),c=Math.cos(pitch)
 if(gl){
 gl.viewport(0,0,world.width,world.height)
 render([z,0,-x,-s*x,c,-s*z,c*x,s,c*z],[w/2/f,h/2/f,0,0])
 }else{
 const width=f*Math.PI*2
 for(let i=-1;i<=1;i++)ctx.drawImage(img,(.5-normal(yaw)/(Math.PI*2)+i-1)*width+w/2,h/2+pitch*f-width/4,width,width/2)
 }
 document.querySelectorAll('.spot').forEach((el,i)=>{
 let [u,v]=touring?[touring.az,touring.el]:chapters[reviewing??state.i].clues[i].slice(2)
 const a=normal(u*rad-yaw),b=v*rad,l=Math.cos(a)*Math.cos(b),t=Math.sin(b),d=l*c+t*s
 const X=w/2+f*(gl?Math.sin(a)*Math.cos(b)/d:a)
 const Y=h/2-f*(gl?(c*t-s*l)/d:b-pitch)
 el.hidden=d<=0||X<30||X>w-30||Y<80||Y>h-61
 el.style.left=X+'px';el.style.top=Y+'px'
 })
}
world.onpointerdown=e=>{if(!sensor){cancelAnimationFrame(animation);drag=[e.clientX,e.clientY,yaw,pitch];world.setPointerCapture(e.pointerId)}}
world.onpointermove=e=>{
 if(!drag)return
 if(Math.abs(drag[0]-e.clientX)>6)$('panHint')?.remove()
 yaw=normal(drag[2]+(drag[0]-e.clientX)/scale())
 pitch=clamp(drag[3]+(e.clientY-drag[1])/scale(),-.86,.86);paint()
}
world.onlostpointercapture=world.onpointercancel=world.onpointerup=()=>drag=null
world.onwheel=e=>{e.preventDefault();zoom=clamp(zoom-e.deltaY*.00075,.74,1.8);paint()}
addEventListener('resize',()=>{if(ready)sizeScene()})
addEventListener('keydown',e=>{
 if(!playing||dlg.open||riverBox.open||stageFilm.open||field.open||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 $('panHint')?.remove()
 yaw+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.085
 pitch=clamp(pitch+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.06,-.86,.86);paint()
})
world.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false})
world.addEventListener('webglcontextrestored',()=>{setupGL();texture();ready=true;paint()})
async function gyro(){
 if(sensor)return resetView()
 try{
 if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error()
 baseAngle=null;sensor=true;$('gyro').classList.add('on')
 setTimeout(()=>{if(sensor&&!baseAngle){resetView();notify('未收到方向数据，请拖动画面环视')}},2200)
 }catch{notify('未能使用方向传感器，请拖动画面环视')}
}
addEventListener('deviceorientation',e=>{
 if(field.open||!sensor||e.alpha==null||e.beta==null||!playing||dlg.open)return
 if(!baseAngle)baseAngle=[e.alpha,e.beta,yaw,pitch]
 yaw=baseAngle[2]-(e.alpha-baseAngle[0])*rad;pitch=clamp(baseAngle[3]+(e.beta-baseAngle[1])*rad,-.86,.86);paint()
})
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{vrOK=ok}).catch(()=>{})
async function vr(){
 if(!gl||!ready||!vrOK)return notify('当前环境请使用拖动全景，头显模式需要支持 WebXR 的浏览器')
 try{
 if(touring)autoGuide=false
 session=await navigator.xr.requestSession('immersive-vr')
 session.addEventListener('end',()=>{session=null;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.uniform3f(gl.getUniformLocation(program,'gaze'),0,0,0);vrPage='walk';vrCanvas=null;texture();sizeScene();if(!touring&&reviewing===null&&state.stage!=='walk')action()})
 await gl.makeXRCompatible()
 vrPage=reviewing!==null?'review':state.stage;texture();const layer=new XRWebGLLayer(session,gl)
 session.updateRenderState({baseLayer:layer})
 const space=await session.requestReferenceSpace('local')
 function frame(time,frame){
 if(!session)return
 session.requestAnimationFrame(frameFn)
 const pose=frame.getViewerPose(space);if(!pose)return
 const a=pose.transform.matrix
 gl.uniform3f(gl.getUniformLocation(program,'gaze'),-a[8],-a[9],a[10])
 gazeX=.5+Math.atan2(-a[8],a[10])/(2*Math.PI);gazeY=.5-Math.asin(clamp(-a[9],-1,1))/Math.PI
 gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer)
 for(const v of pose.views){
 const b=layer.getViewport(v),m=v.transform.matrix,p=v.projectionMatrix
 gl.viewport(b.x,b.y,b.width,b.height)
 render([m[0],m[1],-m[2],m[4],m[5],-m[6],-m[8],-m[9],m[10]],[1/p[0],1/p[5],p[8]/p[0],p[9]/p[5]])
 }
 }
 const frameFn=frame
 session.addEventListener('select',vrSelect)
 session.requestAnimationFrame(frame)
 }catch{session?.end();notify('头显暂不可用，请拖动画面环视')}
}
// In headset mode, the menu and hotspots are placed on the same sphere as the art.
// Use the central viewing direction to select targets in either eye.
let vrNotes={},vrCanvas,vrPage='walk',targets=[],gazeX=.5,gazeY=.5
function vrSelect(){
 if(!ready)return
 const hit=targets.find(([x,y,w,h])=>gazeX*4800>=x&&gazeX*4800<=x+w&&gazeY*2400>=y&&gazeY*2400<=y+h)
 if(hit)hit[4]()
}
function vrPoster(){
 if(!vrCanvas){vrCanvas=document.createElement('canvas');vrCanvas.width=4800;vrCanvas.height=2400}
 const g=vrCanvas.getContext('2d'),i=reviewing??state.i,ch=chapters[i]
 g.drawImage(img,0,0,4800,2400);targets=[]
 function text(t,x,y,font=27,color='#fff5df'){g.fillStyle=color;g.font='500 '+font+'px sans-serif';g.textBaseline='middle';g.fillText(t,x,y)}
 function block(t,y,n=28){
 let lines=Array.from(t)
 while(lines.length){text(lines.splice(0,n).join(''),2028,y,26);y+=36}
 return y
 }
 function btn(x,y,w,label,fn,col='#973322'){
 g.fillStyle=col;g.fillRect(x,y,w,62);text(label,x+15,y+31,25)
 targets.push([x,y,w,62,fn])
 }
 function go(page){vrPage=page;texture()}
 if(touring){tourPoster(g,text,block,btn);return vrCanvas}
 let observing=vrPage==='walk'||vrPage==='review',top=observing?1370:985
 g.fillStyle='#151c20f2';g.fillRect(2000,top,800,observing?298:527)
 text(ch.place+' · '+ch.title+'    '+ch.date+(i===1?'':'    生命值 '+state.hp),2028,top+37,25,'#ffd28e')
 if(observing&&reviewing===null&&needsViews()){
 const v=currentView()
 block(v.title+'　'+v.story,top+82,29)
 btn(2028,top+211,365,stepName(),confirmView)
 }else if(observing){
 block(narrative(i),top+82,29)
 ch.clues.forEach(([name,,az,el],j)=>{
 btn(2310+az/360*4800,Math.min(1298,1169-el/180*2400),180,(state.seen[i].includes(j)?'✓ ':'◇ ')+name,()=>{
 if(i===state.i&&needsViews())return
 if(!state.seen[i].includes(j)){state.seen[i].push(j);save();if(reviewing===null)draw();else document.querySelectorAll('.spot')[j].classList.add('found')}
 go('clue'+j)
 },'#433626e6')
 })
 if(reviewing===null&&hasClues(i))btn(2028,top+211,280,needsReading()?'读行军史实':'作出选择',()=>{vrNotes={};go(needsReading()?'study0':'pick')})
 text(hasClues(i)?'按选择键继续':'寻找两处光点 '+state.seen[i].length+'/2',2322,top+242,20)
 }else if(vrPage.startsWith('study')){
 const n=Number(vrPage.slice(5)),steps=campaign[i].steps,f=steps[n]
 text(f.title,2028,top+82,28,'#ffd28e')
 block((f.lines?.join('')||'')+f.text+(f.question&&f.choices?f.question:f.outcome||''),top+125)
 if(f.choices&&vrNotes[n]!==f.answer){
 f.choices.forEach(([t],j)=>btn(2028,top+260+j*72,720,t,()=>{vrNotes[n]=j;go(vrPage)}))
 if(vrNotes[n]!=null)text('与史实不符，请再选一次',2028,top+438)
 }else{
 if(f.choices)block('选对了。'+f.outcome,top+285)
 btn(2028,top+405,260,n+1<steps.length?'下一幕':'作出选择',()=>{if(n+1<steps.length)go('study'+(n+1));else{state.study??={};state.study[i]=vrNotes;save();draw();go('pick')}})
 }
 }else if(vrPage==='pick'){
 block((reasons[i].length?'选最合适的一项　':'自由书写，不分对错　')+ch.question,top+82,28)
 ch.options.forEach(([name],j)=>btn(2028,top+194+85*j,743,name,()=>{choose(j);go(state.stage)}))
 }else if(vrPage.startsWith('clue')){
 const [name,t]=ch.clues[Number(vrPage.slice(-1))]
 block(name+'　'+t,top+105)
 btn(2028,top+405,278,'返回画卷',()=>go(reviewing===null?'walk':'review'))
 }else{
 const fail=state.stage==='fail',ended=state.stage==='end'
 const a=assessment(i,entry().pick)
 let y=block(a.summary+'　'+(a.open?ch.options[entry().pick][2]:a.why+(a.valid?'':' 推荐：'+ch.options[a.best][0])),top+83)
 block('史实　'+ch.fact,y+26)
 if(ended)block(lastPage.line,top+352,26)
 else if(fail||state.stage==='retry')btn(2028,top+405,325,'重答此题',()=>{retryAnswer();go('pick')})
 else btn(2028,top+405,325,i===11?'写下结语':'前往'+chapters[i+1].place,()=>{
 vrPage='walk';advance();if(state.stage==='end')go('end')
 })
 }
 btn(2597,top+(observing?211:451),178,'退出头显',()=>session.end(),'#474342')
 return vrCanvas
}
