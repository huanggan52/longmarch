// The 2-D control layer owns the challenge rules. A single reusable GL canvas
// renders the first-person view underneath it and can be detached on exit.
let channel3D
function depthScene(m){
 if(![0,6,7].includes(m.i)||!window.THREE)return
 const T=THREE,night=m.i===0,snow=m.i===7
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const canvas=document.createElement('canvas')
 if(!channel3D){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!gl)return
  channel3D=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 }
 const engine=channel3D,screen=engine.domElement
 const soft=/swiftshader|llvmpipe/i.test((()=>{const gl=engine.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):''})())
 engine.setSize(soft?768:1360,soft?432:765,false)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(night?65:68,16/9,.055,214)
 const matTable=new Map(),moving=[],batches=new Map(),meshes=[]
 const tint=night?0xf3a464:snow?0xbdd7eb:0xe7be8a
 const sky=night?0x592f40:snow?0x3475ab:0x627b84
 const hemi=new T.HemisphereLight(snow?0xe5f3ff:0xffefdc,night?0x604136:0x766864,night?1.3:1.7)
 const sun=new T.DirectionalLight(night?0xffbd76:0xfff3d5,night?2.3:2)
 sun.position.set(-22,29,-16)
 scene.add(hemi,sun)
 scene.fog=new T.FogExp2(tint,snow?.026:night?.034:.017)
 let seed=8187
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const shapes={cube:new T.BoxGeometry(),rock:new T.DodecahedronGeometry(.67),point:new T.ConeGeometry(.5,1,7),rod:new T.CylinderGeometry(.5,.5,1,9),ball:new T.IcosahedronGeometry(.5,1)}
 function mat(col,lit=true){
  const key=col+'-'+lit
  if(!matTable.has(key))matTable.set(key,lit?new T.MeshLambertMaterial({color:col,flatShading:true,side:T.DoubleSide}):new T.MeshBasicMaterial({color:col,side:T.DoubleSide}))
  return matTable.get(key)
 }
 function obj(shape,material,at,scale,fixed=false,rot=0,parent=scene){
  const a=fixed?new T.Object3D():new T.Mesh(shapes[shape]||shape,material)
  a.position.copy(at);a.scale.set(...scale)
  if(typeof rot==='number')a.rotation.y=rot;else a.rotation.set(...rot)
  if(fixed){
   a.updateMatrix()
   const id=shape+material.uuid
   if(!batches.has(id))batches.set(id,{geom:shapes[shape],material,list:[]})
   batches.get(id).list.push(a.matrix)
  }else{parent.add(a);meshes.push(a)}
  return a
 }
 const solid=(shape,color,x,y,z,w,h,d,rot=0,lit=true)=>obj(shape,mat(color,lit),V(x,y,z),[w,h,d],true,rot)
 const box=(...a)=>solid('cube',...a)
 function line3(points,col,r){
  const shape=new T.TubeGeometry(new T.CatmullRomCurve3(points),56,r,6,false)
  return obj(shape,mat(col),V(0,0,0),[1,1,1])
 }
 const backdrop=new T.Mesh(new T.SphereGeometry(182,36,22),new T.ShaderMaterial({
  uniforms:{low:{value:new T.Color(tint)},top:{value:new T.Color(sky)}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 low;uniform vec3 top;
   void main(){vec3 r=normalize(d);float a=distance(r,normalize(vec3(.48,.29,-1.)));
   vec3 c=mix(low,top,smoothstep(.02,.65,r.y));
   c+=vec3(1.,.7,.35)*(.4*exp(-a*8.)+.9*(1.-smoothstep(.065,.068,a)));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`,side:T.BackSide,depthWrite:false}))
 scene.add(backdrop)
 function cloth(x,y,z,h){
  solid('rod',0x49332a,x,y+h/2,z,.068,h,.068)
  const geom=new T.PlaneGeometry(h*.72,h*.39,16,5)
  geom.translate(h*.36,0,0)
  const flag=obj(geom,mat(0xc72313,false),V(x,y+h*.76,z),[1,1,1])
  moving.push(t=>{
   let a=flag.geometry.attributes.position
   for(let i=0;i<a.count;i++){let q=a.getX(i);a.setZ(i,q*.15*Math.sin(q*6-t*4+a.getY(i)))}
   a.needsUpdate=true
  })
 }
 // Layered ridges with winding valleys and alpine crests.
 for(let k=0;k<3;k++){
  const v=[],c=[],ix=[],cols=125
  for(let j=0;j<5;j++)for(let i=0;i<=cols;i++){
   const angle=i/cols*Math.PI*2
   const h=Math.abs(Math.sin(3*angle+.92*k))*11+Math.abs(Math.sin(9*angle+k))*6+random()*4+(snow?14:6)
   const radius=51+32*k+j*3+random()*5
   let y=(j/4)*h*(1+k*.36)-8
   if(night)y*=.8
   const C=new T.Color(snow?(j>=3?0xf3faff:0x6188a8):night?[0x1d2732,0x3b3241,0x593444][k]:[0x2a3c3c,0x5d6157,0x60574f][k])
   C.multiplyScalar(.6+random()*.45)
   v.push(Math.sin(angle)*radius,y,Math.cos(angle)*radius);c.push(C.r,C.g,C.b)
   if(i&&j){const p=v.length/3-1;ix.push(p,p-1,p-cols-2,p,p-cols-2,p-cols-1)}
  }
  const land=new T.BufferGeometry();land.setAttribute('position',new T.Float32BufferAttribute(v,3));land.setAttribute('color',new T.Float32BufferAttribute(c,3));land.setIndex(ix);land.computeVertexNormals()
  obj(land,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),V(0,0,0),[1,1,1])
 }
 function pine(x,y,z,size){
  solid('rod',0x422e23,x,y+size*.4,z,size*.07,size,size*.07)
  for(let j=0;j<3;j++){
   const w=size*(.55-.1*j)
   solid('point',night?0x17252b:0x243e38,x,y+size*(.42+j*.22),z,w,size*.64,w)
   if(snow)solid('point',0xd9eaf7,x,y+size*(.49+j*.22),z,w*.87,size*.59,w*.87)
  }
 }
 function walker(x,y,z){
  box(0x343937,x,y+1.04,z,.46,.64,.34)
  for(let d of [-1,1]){
   box(0x2c3333,x+d*.27,y+1.02,z,.11,.6,.15)
   box(0x343d40,x+d*.13,y+.55,z+d*.064,.19,.45,.23)
   box(0x4a4033,x+d*.13,y+.2,z+d*.11,.14,.33,.17)
   box(0x202527,x+d*.13,y+.05,z+d*.11-.04,.16,.12,.29)
  }
  solid('ball',0x422e24,x,y+1.52,z,.29,.36,.3)
  solid('rod',0x4b5452,x,y+1.67,z,.37,.12,.39)
  box(0x773024,x,y+1.38,z,.32,.065,.33)
  box(0x423525,x,y+1.1,z+.22,.38,.4,.22)
  solid('rod',0x807560,x,y+1.32,z+.23,.19,.56,.19,[0,0,1.57])
  for(let d of [-1,1])box(0xa48d61,x+d*.12,y+1.12,z+.34,.03,.52,.035)
 }
 if(!snow){
  const bank=night?16:43,base=night?-.76:-4.3
  const waterG=new T.PlaneGeometry(150,150,84,66);waterG.rotateX(-Math.PI/2)
  const waterM=new T.ShaderMaterial({uniforms:{t:{value:0},night:{value:night?1:0}},vertexShader:`varying vec3 pos;uniform float t;
  void main(){pos=position;pos.y+=.074*sin(pos.x*1.2+t+sin(pos.z*2.))*sin(pos.z*2.+t);gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`,
  fragmentShader:`varying vec3 pos;uniform float t;uniform float night;
  void main(){float a=sin(9.*pos.z+sin(pos.x*2.+t)*1.6+t)*sin(14.*pos.z+sin(pos.x*.7-t)*4.);
  float glint=pow(max(0.,a),6.);
  float gold=exp(-.65*abs(pos.x+pos.z*.39+sin(pos.z*6.+t)));
  vec3 base=mix(vec3(.028,.122,.122),vec3(.026,.043,.064),night);
  gl_FragColor=vec4(base*(1.+.42*a)+vec3(.19,.27,.3)*glint+vec3(.98,.47,.14)*gold*(.17+.86*glint),1.);
  #include <colorspace_fragment>
  }`})
  obj(waterG,waterM,V(0,base,-14),[1,1,1])
  moving.push(t=>waterM.uniforms.t.value=t*1.25)
  box(0x4a4636,0,-2,-bank-9,107,4,20)
  for(let i=0;i<100;i++){
   const x=(random()-.5)*100,z=-bank+random()*1.2
   if(Math.abs(x)<2)continue
   solid('rock',0x514c43,x,-.6,z,1+random()*2,1.4,2,random())
   if(i%3===1)pine(x,0,z-4,2+random()*6)
  }
  for(let j=-7;j<=7;j++){
   if(!j)continue
   let x=j*4.9,z=-bank-3.2-random()*3,h=2.4+random()*2
   box(night?0xac825e:0xdbc295,x,h/2,z,4.1,h,4)
   for(let d of [-1,1])box(0x302e2c,x,h+.35,z+d*1.25,5.2,.2,2.8,[d*.38,0,0])
   for(let j=-2;j<=2;j++)box(night?0xffaf4b:0x4b3b33,x+j*.74,h-.85,z+2.02,.43,.88,.03,0,false)
   box(0x362b27,x,.85,z+2.04,.9,1.7,.05)
  }
  for(let j=0;j<5;j++)walker((j%2-.5)*1.3,0,-bank-j*.71)
  cloth(1.22,0,-bank+.18,3.7)
  if(night){
   const pieces=[],lamp=[]
   for(let j=-1;j<6;j++){
    let z=-j*2.68
    if(j<1)box(0x714b30,0,-.17,z,3.65,.26,2.66)
    else{
     const plank=obj('cube',mat(j%2?0xad7746:0x906039),V(0,0,z),[3.55,.18,2.62]);pieces.push(plank)
    }
    for(const d of [-1,1]){
     box(0x493221,d*1.65,-.48,z,1.05,.5,3)
     solid('rod',0x30221b,d*1.86,.74,z,.095,1.95,.095)
     if(j%2===0){
      const x=d*1.86
      solid('ball',0xffac37,x,1.46,z,.43,.56,.43,0,false)
      for(const y of [1.18,1.72])solid('rod',0x6c291b,x,y,z,.29,.08,.29)
      const l=new T.PointLight(0xff9025,2.3,5);l.position.set(x,1.36,z);lamp.push(l);scene.add(l)
     }
    }
   }
   const cursor=obj('cube',mat(0xffdd81,false),V(0,0,0),[3.61,.03,2.65])
   cursor.material.wireframe=true
   let p=0
   moving.push(t=>{
    p+=(m.s-p)*.085
    const lift=m.dropping?1-m.fall*m.fall:1
    pieces.forEach((piece,j)=>{
     piece.visible=j<=m.s;piece.position.y=j===m.s?lift*1.62-.07:-.085
     piece.position.x=j===m.s?m.dx/29*(m.ok?lift:1):0
     piece.rotation.z=j===m.s?Math.sin(t*4)*.04:0
    })
    cursor.visible=m.s<5;cursor.position.set(0,.02,-2.68*(m.s+1))
    lamp.forEach((l,j)=>l.intensity=3.2+.6*Math.sin(t*4+j))
    cam.position.set(.04*Math.sin(t),2.32+.04*Math.cos(t*2),1.85-2.68*p)
    cam.lookAt(0,.35,cam.position.z-5.2)
   })
  }else{
   const h=z=>-.74*Math.sin(Math.PI*z/43)
   for(let j=0;j<161;j++){
    let z=j*.27
    box([0x794b2d,0x815734,0x936239,0x795333][j%4],0,h(z)-.08,-z,2.45,.15,.257)
    for(let d of [-1,1])solid('rod',0x342b20,d*1.02,h(z),-z,.049,.018,.049)
   }
   for(let d of [-1,1]){
    for(let j=0;j<3;j++)line3(Array.from({length:20},(_,l)=>{let z=l*43/19;return V(d*1.23,h(z)+.29+j*.42,-z)}),0x262c30,.037)
    for(let j=0;j<43;j++){
     solid('rod',0x34322b,d*1.23,.56+h(j),-j,.046,1.15,.046)
     for(let l=0;l<4;l++){
      let z=j+l*.25
      const loop=new T.TorusGeometry(.065,.016,4,9)
      if(!shapes.loop)shapes.loop=loop;else loop.dispose()
      solid('loop',0x393530,d*1.23,1.13+h(z),-z,1.08,1.9,1,[l%2*.9,0,Math.PI/2])
     }
    }
    for(let j=0;j<95;j++){
     let z=random()*56
     solid('rock',j%2?0x635d50:0x4f5449,d*(13+random()*8),random()*3-2,-z,5,8+random()*11,6,random())
     pine(d*(13+random()*4),3+random()*3,-z,2+random()*6)
    }
   }
   for(let j=0;j<2;j++){
    box(0x5b4030,j?1.8:-1.8,2,-42,.51,4,.55)
    box(0x42382d,0,4+j*.27,-42,5.3,.25,1.66+j*.54)
   }
   moving.push(t=>{
    let z=1+39*m.s,x=m.balance/285
    cam.position.set(x+.035*Math.sin(z*3),1.58+h(z)+.047*Math.cos(z*5),-z)
    cam.lookAt(.32*x,h(z)+.46,-z-6.4);cam.rotateZ(-x*.16)
   })
  }
 }else{
  const road=z=>1.9*Math.sin(z*.134)
  const ground=(x,z)=>z*.26+Math.max(0,Math.abs(x-road(z))-1.75)*(.24+.31*Math.sin(x*.6+z*.23))+.08*Math.sin(x*4+z*.54)
  const terrain=new T.PlaneGeometry(95,98,138,150);terrain.rotateX(-Math.PI/2)
  let p=terrain.attributes.position
  for(let i=0;i<p.count;i++){let z=p.getZ(i)-36;p.setZ(i,z);p.setY(i,ground(p.getX(i),-z))}
  terrain.computeVertexNormals();obj(terrain,mat(0xdfeffa),V(0,0,0),[1,1,1])
  for(let j=0;j<180;j++){
   const z=random()*66,d=j%2?1:-1,x=road(z)+d*(2.3+random()*16),y=ground(x,z)
   if(j%4===0)pine(x,y-.6,-z,2+random()*5)
   else solid('rock',j%3?0x849bad:0xb4c5d1,x,y,-z,.4+random()*3,random()*2,1.8,random())
  }
  for(let j=0;j<98;j++){
   let z=j*.51,x=road(z)+(j%2?.18:-.18)
   box(0x849bad,x,ground(x,z)+.012,-z,.145,.028,.293,[.24,0,0])
  }
  for(let i of [12,24,36,48])cloth(road(i)-1.15,ground(road(i)-1.15,i),-i,2.4)
  for(let i of [49,50.6,52])walker(road(i),ground(road(i),i),-i)
  const geo=new T.BufferGeometry(),arr=new Float32Array(1800*3)
  for(let i=0;i<arr.length;i++)arr[i]=random()*20
  geo.setAttribute('position',new T.BufferAttribute(arr,3))
  const flakes=new T.Points(geo,new T.PointsMaterial({color:0xffffff,size:.048,transparent:true,opacity:.9}));flakes.frustumCulled=false;scene.add(flakes)
  moving.push(t=>{
   let z=8*m.s,x=road(z)
   cam.position.set(x+.065*Math.sin(z*3),ground(x,z)+1.56+.06*Math.cos(z*4),-z)
   cam.lookAt(road(z+4),ground(x,z)+1.85,-z-5)
   const a=geo.attributes.position
   for(let i=0;i<a.count;i++)a.setXYZ(i,(i*.983+t*(m.storm?6:.8))%20-10,((i*14.127-t*1.7)%14+14)%14-4,-((i*12.13+t*.82)%20))
   a.needsUpdate=true;geo.setDrawRange(0,m.storm?1800:720);flakes.position.copy(cam.position)
   scene.fog.density+=((m.storm?.083:.026)-scene.fog.density)*.06
  })
 }
 for(let batch of batches.values()){
  let inst=new T.InstancedMesh(batch.geom,batch.material,batch.list.length)
  batch.list.forEach((a,k)=>inst.setMatrixAt(k,a));scene.add(inst)
 }
 screen.className='view3';m.el.before(screen)
 field.classList.add('real3')
 return {
  frame(){
   moving.forEach(f=>f(m.t));engine.render(scene,cam)
   const g=m.g
   if(night){
    g.clearRect(0,0,768,432)
    rect(g,174,16,420,68,'#111419c0',12);rect(g,204,52,360,6,'#ffeed8',5)
    let band=Math.min(54,28+5*m.tries)*1.6
    rect(g,384-band,46,band*2,18,'#f1c367',4);circ(g,384+m.dx*1.6,55,11,m.ok?'#fff9c8':'#c7321b')
    txt(g,m.ok?'落板！':'对准金色区域',384,33,19)
   }else if(snow){
    g.clearRect(0,91,768,341);g.clearRect(422,0,346,95);g.clearRect(0,0,422,16);g.clearRect(0,0,18,93)
   }else{
    g.clearRect(0,108,768,324);g.clearRect(0,0,94,110);g.clearRect(674,0,94,110);g.clearRect(0,0,768,14)
   }
  },
  dispose(){
   screen.remove();field.classList.remove('real3')
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
   engine.renderLists.dispose()
  }
 }
}
// Small, original object studies for the exhibit. The camera redraws on demand.
function specimen(i){
 const el=$('modelspace')
 if(!el||!window.THREE)return
 const T=THREE,scene=new T.Scene(),model=new T.Group(),cam=new T.PerspectiveCamera(34,2,.1,24)
 if(!channel3D){
  const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true})
  if(!context)return
  channel3D=new T.WebGLRenderer({canvas,context,antialias:true})
 }
 const r=channel3D,screen=r.domElement
 screen.className='showpiece';el.replaceChildren(screen);r.setSize(1000,500,false)
 scene.background=new T.Color(0x233035)
 scene.add(model,new T.HemisphereLight(0xfff0cd,0x837464,1.9))
 const sun=new T.DirectionalLight(0xfff1bc,2.2);sun.position.set(2,5,4);scene.add(sun)
 const rim=new T.DirectionalLight(0x9cd0ff,2);rim.position.set(-3,3,-5);scene.add(rim)
 function mesh(geom,color,x,y,z,mode={}){
  const a=new T.Mesh(geom,new T.MeshStandardMaterial({color,roughness:.77,...mode}))
  a.position.set(x,y,z);model.add(a);return a
 }
 const cube=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z)
 const ring=(x,y,z,rad,width)=>mesh(new T.TorusGeometry(rad,width,12,36),0x96806a,x,y,z,{metalness:.6,roughness:.33})
 const wood=0x975633
 if(i===0){
  for(let j=-2;j<=2;j++)cube(wood+j*0x050300,.29*j,0,0,.284,2.18,.105)
  for(let j of [-1,1]){cube(0x774122,0,j*.76,-.091,1.44,.15,.12)
   for(let k of [-1,1])mesh(new T.SphereGeometry(.045),0x483b2e,k*.57,j*.76,.05)}
  cube(0x362821,.42,.21,.085,.21,.26,.04);ring(.42,.02,.19,.19,.035);ring(.42,.19,.15,.073,.024).rotation.y=1.57
 }else if(i===1){
  cube(0x666c57,0,-.08,0,1.37,1.39,.68)
  cube(0x4c513d,0,.3,.35,1.4,.5,.13)
  cube(0x847b5c,0,-.32,.36,1.15,.62,.19)
  mesh(new T.CylinderGeometry(.27,.27,1.89,32),0x808370,0,.85,0).rotation.z=1.57
  for(let k of [-1,1]){
   ring(.48*k,.85,0,.276,.032).rotation.y=1.57
   cube(0x573722,.48*k,-.09,.47,.087,1.39,.055)
   cube(0xb29060,.48*k,.019,.507,.155,.13,.038)
   cube(0x463426,.39*k,-.09,-.465,.138,1.24,.23)
  }
 }else if(i===2){
  for(let j=-2;j<=2;j++)cube(wood+j*0x030300,0,.31,j*.305,2.5,.12,.295)
  for(let k of [-1,1])for(let j of [-1,1])cube(0x61351f,k*.95,-.32,j*.518,.18,1.18,.18)
  cube(0xead6ae,-.19,.39,0,1.26,.021,.83).rotation.y=.15
  for(let k=0;k<6;k++)cube(0x756a55,-.16,.41,-.28+k*.104,.64+.12*Math.sin(k*5),.007,.015)
  mesh(new T.CylinderGeometry(.02,.02,.86,8),0x553626,.66,.41,.15).rotation.x=1.49
 }else if(i===3){
  for(let k=-2;k<=2;k++){
   let shape=new T.CatmullRomCurve3(Array.from({length:24},(_,j)=>{let a=j*Math.PI/12;return new T.Vector3(.49*Math.cos(a),.255*Math.sin(a),0)}),true)
   mesh(new T.TubeGeometry(shape,52,.077,12,true),0x95887b,k*.72,0,0,{metalness:.54,roughness:.32}).rotation.x=k%2?1.57:0
  }
 }else if(i===4){
  const paper=document.createElement('canvas');paper.width=768;paper.height=920
  const g=paper.getContext('2d');g.fillStyle='#ebdbb9';g.fillRect(0,0,768,920)
  txt(g,'陕 北 消 息',384,103,101,ink);rect(g,38,189,688,8,ink)
  for(let y=0;y<29;y++)for(let x=0;x<3;x++)rect(g,38+237*x,226+y*20,191+16*Math.sin(x+y),8,'#625344')
  txt(g,'教学示意 · 非报纸原件',384,865,34,ink)
  cube(0xdbc69d,0,0,0,1.83,2.2,.045)
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
  mesh(new T.PlaneGeometry(1.83,2.2),0xffffff,0,0,.024,{map})
 }else{
  mesh(new T.CylinderGeometry(.66,.62,1.4,48,1,true),0xeee8d3,0,0,0,{side:T.DoubleSide})
  mesh(new T.CylinderGeometry(.62,.62,.04,48),0x94948a,0,-.68,0)
  const lip=ring(0,.7,0,.66,.039);lip.rotation.x=1.57;lip.material.color.set(0x233758)
  const handle=ring(.793,0,0,.41,.066);handle.scale.x=.85;handle.material.color.set(0xe6dabe)
 }
 model.rotation.set(.22,-.41,-.04)
 function paintModel(){cam.position.z=Number($('zoomObject').value)/10;r.render(scene,cam)}
 let last
 screen.onpointerdown=e=>{last=[e.clientX,e.clientY];screen.setPointerCapture(e.pointerId)}
 screen.onpointermove=e=>{
  if(!last)return
  model.rotation.y+=(e.clientX-last[0])*.014
  model.rotation.x+=(e.clientY-last[1])*.014
  last=[e.clientX,e.clientY];paintModel()
 }
 screen.onlostpointercapture=()=>last=null
 $('zoomObject').oninput=paintModel;paintModel()
 const dispose=()=>{
  model.traverse(a=>{a.geometry?.dispose();a.material?.map?.dispose();a.material?.dispose()})
  if(el.contains(screen)){screen.onpointerdown=screen.onpointermove=screen.onlostpointercapture=null;screen.remove()}
  watch.disconnect();dlg.removeEventListener('close',dispose)
 }
 const watch=new MutationObserver(()=>{if(!el.isConnected)dispose()})
 watch.observe(dlg,{childList:true});dlg.addEventListener('close',dispose)
}
