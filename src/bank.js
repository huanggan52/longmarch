function makeBank(canvas,coarse,calm) {
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=s=>new T.Color(s)
 const {sin,cos,PI,exp,abs,min,max,pow,sqrt}=Math
 let seed=439244
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const R=(a,b)=>a+(b-a)*r(),S=(x,a,b)=>min(b,max(a,x)),mix=(a,b,f)=>a+(b-a)*f
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,h=(a,b)=>{let n=Math.imul(a,779771)^Math.imul(b,19417);n=Math.imul(n^(n>>>13),163323025);return (n^(n>>>16))/2147483648}
 return mix(mix(h(i,j),h(i+1,j),f*f*(3-2*f)),mix(h(i,j+1),h(i+1,j+1),f*f*(3-2*f)),g*g*(3-2*g))}
 const fb=(x,y)=>noise(x,y)+.51*noise(x*2.3,y*2.3)+.24*noise(x*5,y*5)+.12*noise(x*12,y*12)+.06*noise(x*31,y*31)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const ctx=renderer.getContext(),debug=ctx.getExtension('WEBGL_debug_renderer_info'),soft=debug&&/swiftshader|llvmpipe|software/i.test(ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,2,.044,820)
 scene.fog=new T.FogExp2(0xb5a196,.0108)
 const sun=new T.DirectionalLight(0xffdba0,2.85)
 sun.position.set(33,24,-57);sun.target.position.set(0,0,-13)
 scene.add(sun,sun.target,new T.HemisphereLight(0xcedcf6,0x76635d,1.55))
 Object.assign(sun.shadow.camera,{top:24,bottom:-18,left:-30,right:26,near:1,far:125})
 sun.shadow.mapSize.setScalar(coarse?1024:2048)
 sun.castShadow=true;sun.shadow.bias=-.00018;sun.shadow.normalBias=.021;renderer.shadowMap.needsUpdate=true
 const tex=new T.TextureLoader(),pool={},uploads=[]
 function map(name,lin=false){
  if(pool[name])return pool[name]
  let finish
  uploads.push(new Promise((resolve,reject)=>{finish={resolve,reject}}))
  let t=tex.load(assets.bank[name],finish.resolve,undefined,finish.reject)
  if(!lin)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  return pool[name]=t
 }
 function mesh(g,m,parent=scene,shadow=true){
  const o=new T.Mesh(g,m);parent.add(o);o.castShadow=shadow;o.receiveShadow=shadow;return o
 }
 const woodMap=map('wood'),mud=map('mud'),bump=map('earth',true),grain=map('fiber',true)
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,...props})
 const sky=mesh(new T.PlaneGeometry(1300,530),new T.MeshBasicMaterial({map:map('sky'),fog:false,depthWrite:false}),scene,false)
 sky.position.set(0,187,-340);sky.renderOrder=-5
 scene.background=C(0xa6a1a0)
 const batches=new Map()
 function batch(material,shadow=true){
  if(batches.has(material))return batches.get(material)
  const pos=[],uv=[],colors=[],idx=[]
  const out={add:(x,y,z,u,v,c)=>{pos.push(x,y,z);uv.push(u,v);colors.push(c.r,c.g,c.b)},id:()=>pos.length/3,tri:(...a)=>idx.push(...a),
   finish:()=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
    material.vertexColors=true;material.side=T.DoubleSide;mesh(g,material,scene,shadow)
   }}
  batches.set(material,out);return out
 }
 function surface(b,m,n,fn,reverse=false){
  const k=b.id()
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   fn(i/m,j/n,i,j)
   if(i===m||j===n)continue
   const a=k+i+j*(m+1),h=a+m+1
   if(reverse)b.tri(a,h,a+1,h,h+1,a+1)
   else b.tri(a,a+1,h,h,a+1,h+1)
  }
 }
 // A physically scaled riverbank. X is cross-track, s=-Z is the distance down the route, Y=0 the water surface.
 function ground(x,s){
  const side=S((abs(x)-2.2)*.55,0,1)
  return .58+.035*(26-s)+.065*sin(s*.66)+(.097+.28*side)*fb(x*.71,s*.49)+(.64+.5*fb(x*.12,s*.11))*side+.056*noise(x*8,s*8)-.18*exp(-((s-7)**2+x*x)*.49)-S((s-23+.7*fb(x*.7,2))*.16,0,1)*2.4
 }
 const soil=batch(mat(0xf5e6d0,{map:mud,normalMap:bump,normalScale:new T.Vector2(.89,.89),roughness:.65}))
 surface(soil,208,218,(u,v)=>{
  const x=(u-.5)*45,s=v*39-7,y=ground(x,s)
  let col=C(0xffffff).multiplyScalar(.85+.25*fb(x*.34,s*.46)-.29*exp(-((s-7)**2+x*x)*.32)-.13*S(abs(x)-2,0,1))
  soil.add(x,y,-s,(x+.12*sin(s*.9))/4.3,s/5.7,col)
 })
 const hills=batch(mat(0xd7d6d8,{map:mud,roughness:1}),false)
 for(let j=0;j<5;j++){
  const d=94+j*37,seed=j*37+5
  surface(hills,527,34,(u,v)=>{
   const x=(u-.5)*d*4.4,s=d+(v-.15)*37+fb(x*.023,seed)*5
   const w=(.56+abs(u-.53)*2)
   let h=(11+j*6+fb(x/(11+j*5),seed)*8+11*sin(x*.046+seed))*w
   h=(max(3,h)*pow(sin(PI*v),.76)-1.1)+fb(x*.49,v*6+seed)*2.3+noise(x*3,j+5)*1.34*pow(sin(PI*v),.76)
   hills.add(x,h,-s,x/15,v,C(j===0?0x2b302e:0x333744).multiplyScalar(.78+.33*noise(x*.8,v*11)))
  })
 }
 const timber=batch(mat(0xffffff,{map:woodMap,normalMap:grain,normalScale:new T.Vector2(.58,.58),roughness:.72}))
 const bark=batch(mat(0xb2a18c,{map:woodMap,normalMap:grain,roughness:.94}))
 const stone=batch(mat(0xa69c8d,{map:mud,normalMap:bump,roughness:.79}))
 const hemp=batch(mat(0xb29675,{map:woodMap,normalMap:grain,roughness:.83}))
 const canvasBag=batch(mat(0xcebf97,{map:mud,normalMap:bump,roughness:.89}))
 // Tapered, scarred timber and hemp. All profiles and weathering are generated per piece.
 function pole(b,a,z,r1,r2,col,seg=13,knots=5,rough=.115){
  const dir=z.clone().sub(a),len=dir.length();dir.normalize()
  const x=dir.clone().cross(abs(dir.y)>.95?V(0,0,1):V(0,1,0)).normalize(),y=dir.clone().cross(x)
  const q=r()*10.5,c=C(col),w=R(.3,.82)
  surface(b,seg,knots+2,(u,v,i,j)=>{
   const ang=2*PI*u,t=S((j-1)/knots,0,1),k=cos(ang),m=sin(ang)
   const rad=j===0||j===knots+2?0:mix(r1,r2,t)*(1+rough*fb(k*3+q,m*3+t))
   const A=rad*k,B=rad*m
   b.add(a.x+t*len*dir.x+x.x*A+y.x*B,a.y+t*len*dir.y+x.y*A+y.y*B,a.z+t*len*dir.z+x.z*A+y.z*B,q+t*len*w,q*.26+u*r1*3,c)
  })
 }
 function cord(x,s,z,remain,dra,rad=.026){
  let a=V(x,z,-s)
  for(let n=1;n<=10;n++){
   let t=n/10,p=V(x+.03*sin(PI*t),z-sin(t*PI)*dra,-(s+remain*t))
   pole(hemp,a,p,rad,rad,0xf6ecd9,9,1,.03);a=p
  }
 }
 function stoneAt(x,y,s,w,h,d,b=stone,tint=0xb3ada9,bag=false){
  let seed=r()*200,base=C(tint).multiplyScalar(R(.54,1.19)),ang=bag?R(-.14,.14):r()*6
  let k=cos(ang),l=sin(ang)
  const tpow=(v,e)=>Math.sign(v)*abs(v)**e
  surface(b,bag?22:13,bag?13:8,(u,v)=>{
   let a=u*PI*2,beta=(v-.5)*PI, round=bag?.47:.77
   let A=tpow(cos(a),round)*pow(cos(beta),round),B=tpow(sin(a),round)*pow(cos(beta),round),D=tpow(sin(beta),round)
   let m=bag?1+.063*noise(A*6+seed,B*2+D*4)+.016*sin(A*35+D*18):1+.22*fb(A*1.4+seed,B*1.9+D)
   let dx=A*w*m,dz=B*d*m
   b.add(x+dx*k+dz*l,y+D*h*m,-s-dz*k+dx*l,seed+A*w+.28*B,v*.75+seed,base)
  })
 }
 const grass=batch(mat(0xc0ae78,{roughness:.95}),false)
 for(let i=0;i<820;i++){
  let sign=r()<.5?-1:1,x=sign*R(2.65,13),s=R(-2,25),y=ground(x,s),w=R(.08,.86)
  if(i<145)stoneAt(x,y,s,w,w*R(.51,1.33),w*R(.7,1.25))
  if(i<216&&r()<.6)continue
  let h=R(.14,.89),color=C(0x817652).multiplyScalar(R(.53,1.23))
  for(let t=0;t<12;t++){
   let id=grass.id(),k=x+R(-.22,.22),j=s+R(-.15,.15),v=ground(k,j)-.022,lean=R(-.2,.3),b=R(.01,.04),H=h*R(.42,1.25)
   grass.add(k-b,v,-j,0,0,color);grass.add(k+b,v,-j,0,0,color)
   grass.add(k+lean*.4-b*.54,v+H*.64,-j+.04,0,0,color);grass.add(k+lean*.4+b*.54,v+H*.64,-j+.06,0,0,color)
   grass.add(k+lean,v+H,-j+.1,0,0,color.clone().multiplyScalar(1.68))
   grass.tri(id,id+1,id+2,id+2,id+1,id+3,id+2,id+3,id+4)
  }
 }
 for(let i=0;i<320;i++){
  let x=R(-3.6,3.6),s=R(-1,23),h=R(.018,.135)
  stoneAt(x,ground(x,s)-.035,s,h,h*.65,h*.83)
 }
 for(let i=0;i<27;i++){
  let x=(i%2?1:-1)*R(4,18),s=R(4,23),y=ground(x,s),h=R(2.1,9.2)
  let a=V(x,y-.34,-s),tip=V(x+R(-1.5,1.5),y+h,-s+R(-1.5,1.5))
  pole(bark,a,tip,h*.036,.032,0x454039)
  for(let j=0;j<7;j++){
   let base=a.clone().lerp(tip,R(.33,.94)),end=base.clone().add(V(R(-1.9,1.9),R(.28,2.1),R(-1.2,1.2)))
   pole(bark,base,end,.065,.012,0x56473d,8,3)
   for(let k=0;k<2;k++){
    let p=base.clone().lerp(end,R(.44,.9));pole(bark,p,p.clone().add(V(R(-.7,.7),R(.25,1.17),R(-.7,.7))),.03,.004,0x65564b,7,2)
   }
  }
 }
 for(let i=0;i<4;i++){
  const sign=i%2?-1:1,spot=[3.8,9.5,18,20.8][i]
  for(let j=0;j<9;j++){
   const x=sign*(i>1?2.35:3.25)+R(-.09,.09),s=spot+(j%5-2)*.84+(j>=5?.38:0)
   stoneAt(x,ground(x,s)+.11+(j>=5?.28:0),s,.32,.178,.456,canvasBag,0xf3edd2,true)
  }
 }
 const fallen=14.6
 pole(bark,V(-4.5,1.165,-fallen-.23),V(4.4,1.01,-fallen+.23),.274,.21,0x9d8171,32,37,.12)
 pole(bark,V(-1.8,1.36,-fallen),V(-2.76,2.03,-fallen-.39),.104,.017,0x8c7158)
 // Curved plank surfaces retain bevels, fractures, knots and occlusion.
 function plank(s,width,x=0,extra=0){
  const thick=R(.109,.143),dip=R(-.014,.009),q=R(.01,.99),len=R(3.48,3.91),L=R(-.055,.055)
  const profile=[[0,-thick],[0,-.025],[.043,0],[.19,.004],[.47,.008],[.83,.003],[.961,0],[1,-.016],[1,-thick],[0,-thick]]
  const color=C(0xe9d3bd).multiplyScalar(R(.64,1.24))
  surface(timber,13,profile.length-1,(u,v,i,j)=>{
   const [z,h]=profile[j],X=x+(u-.5)*len+noise(u*12+q*80,v*4)*.028
   const y=.60+h+dip+sin(u*3.14)*.02+L*u+.011*fb(u*6,q+z)+extra
   timber.add(X,y,-s-z*width-X*L*.25,q+u*1.44,q+z*width*.64,color.clone().multiplyScalar(j===1||j===8?.46:1))
  })
 }
 for(let s=21.6;s<129;){
  let w=R(.216,.372);plank(s,w,R(-.075,.075));s+=w+.018
 }
 for(let side of [-1,1])for(let i=0;i<25;i++){
  const s=22+4.23*i,x=side*1.65
  pole(bark,V(x,.05,-s),V(x+.024*side,1.48+R(-.08,.08),-s),.082,.061,0xa9977c,14,4)
  pole(bark,V(x,.392,-s),V(x,.392,-s-4.25),.178,.163,0xb5a084)
  cord(x,s,1.327,4.23,R(.112,.37))
  for(let n=0;n<3;n++)pole(hemp,V(x,1.282+n*.028,-s),V(x,1.307+n*.028,-s),.092,.085,0xf3e3c8,13,1)
 }
 // Tied wooden pontoons, individually shaped hulls.
 for(let i=0;i<18;i++){
  const s=25.4+5.9*i,x=R(-.9,.8),length=R(8.63,10.59)
  surface(bark,37,18,(u,v)=>{
   const f=sin(PI*u)**.51,a=v*PI
   bark.add(x+(u-.5)*length,.36+.45*(1-f*f)-.92*f*sin(a),-s+cos(a)*1.18*f,u*3,v,C(0x967367))
  })
 }
 // An empty field litter laid by the pontoon, its two poles tied to a creased canvas bed.
 const bedding=batch(mat(0xa49c7b,{map:mud,normalMap:grain,normalScale:new T.Vector2(.28,.24)}))
 for(let side of [-1,1]){
  const x=-.81+side*.312
  pole(bark,V(x,.725,-40.56),V(x,.734,-43.2),.037,.036,0xf9d6a2,17,13)
  for(let end of [41.04,42.8]){
   pole(bark,V(x,.6,-end),V(x,.72,-end),.035,.033,0xc4a785)
   for(let j=0;j<6;j++)pole(hemp,V(x,.73,-end-j*.013),V(x,.73,-end-(j+1)*.013),.049,.047,0xb9ab93,15,1)
  }
 }
 for(let end of [41.04,42.8])pole(bark,V(-1.15,.693,-end),V(-.48,.693,-end),.029,.026,0xdbc6a0)
 surface(bedding,34,56,(u,v)=>{
  const y=.749+sin(PI*u)*(-.057+.026*noise(u*5,v*4))+.012*fb(11*u,21*v)
  bedding.add(-1.133+.646*u,y,-40.94-1.97*v,u,v,C(0xfff6e3).multiplyScalar(1+.13*fb(u*3,v*9)))
 })
 // Windblown sedge breaks the shoreline, patched as the terrain drops into water.
 for(let j=0;j<800;j++){
  const x=R(3.4,27)*(j%2?1:-1),s=R(21,25.5),y=max(0,ground(x,s)-.22),h=R(.41,1.46),col=C(0x8b775d).multiplyScalar(R(.45,1.28))
  let k=grass.id()
  grass.add(x-.028,y,-s,0,0,col);grass.add(x+.032,y,-s,0,0,col)
  grass.add(x+R(-.3,.4),y+h,-s-.08,0,0,col.clone().multiplyScalar(1.4))
  grass.tri(k,k+1,k+2)
 }
 for(let b of batches.values())b.finish()
 batches.clear()
 const flags=[]
 function pennant(x,y,s,size,tilt){
  let bar=V(x+tilt,y+size*2.3,-s)
  const g=new T.CylinderGeometry(.025*size,.036*size,size*2.3,22)
  let staff=mesh(g,mat(0xb6844a,{map:woodMap}))
  staff.position.set(x+tilt*.5,y+size*1.15,-s);staff.rotation.z=-Math.atan2(tilt,size*2.3)
  const cloth=new T.PlaneGeometry(1,1,55,29),m=mat(0xb52410,{roughness:.82,side:T.DoubleSide,normalMap:grain,normalScale:new T.Vector2(.12,.09)})
  const clothM=mesh(cloth,m);clothM.frustumCulled=false;clothM.position.copy(bar);flags.push({cloth,size,tilt})
 }
 pennant(2.72,ground(2.72,10.8),10.8,1.52,.24)
 pennant(1.66,.51,42,1.42,.09)
 pennant(-1.66,.52,88,1.03,-.13)
 function wave(time){
  for(const {cloth:g,size,tilt} of flags){
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const v=Math.floor(i/56)/29,u=(i%56)/55
    const d=u*(1-(u>.96?.024*(sin(v*179)+1):0))
    const q=time*3.65-d*7+v*.5,z=.18*sin(q)+.08*sin(q*2.37+v*2)
    p.setXYZ(i,size*(d*1.19+.037*d*sin(q*2))-v*tilt*.27,size*(-.82*v-d*.21+.12*d*cos(q)+.031*sin(6*q+v*3)*d),z*d*size*1.25)
   }p.needsUpdate=true;g.computeVertexNormals()
  }
 }
 // Reflection pass mirrors the physical camera about the water plane.
 const reflected=new T.WebGLRenderTarget(coarse?384:656,coarse?192:328,{type:T.UnsignedByteType,depthBuffer:true})
 const mirror=new T.PerspectiveCamera(),reflectMatrix=new T.Matrix4()
 const ripples=map('ripples',true)
 const water=new T.ShaderMaterial({
  uniforms:{surface:{value:ripples},bank:{value:reflected.texture},time:{value:0},project:{value:reflectMatrix}},
  vertexShader:`uniform mat4 project;varying vec4 projected;varying vec3 place;
   void main(){vec4 w=modelMatrix*vec4(position,1.);place=w.xyz;projected=project*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec4 projected;varying vec3 place;uniform sampler2D surface;uniform sampler2D bank;uniform float time;
   void main(){vec2 uv=place.xz*.042;
    vec3 a=texture2D(surface,uv+time*vec2(.0045,.013)).rgb*2.-1.;
    vec3 b=texture2D(surface,uv*2.41-time*vec2(.013,.003)).rgb*2.-1.;
    vec3 n=normalize(vec3(.105*a.x+.048*b.x,1.,.124*a.y+.079*b.y));
    vec3 eye=normalize(cameraPosition-place);
    vec2 p=projected.xy/projected.w*.5+.5+n.xz*vec2(.042,.167);
    vec3 refl=texture2D(bank,clamp(p,.003,.997)).rgb;
    vec3 halfV=normalize(eye+normalize(vec3(.43,.27,-1.)));
    vec3 col=mix(vec3(.034,.047,.055),refl,.29+.66*pow(1.-clamp(dot(n,eye),0.,1.),4.));
    col+=vec3(1.,.60,.19)*pow(max(0.,dot(halfV,n)),280.)*.82;
    col=mix(col,vec3(.47,.35,.31),smoothstep(48.,143.,distance(cameraPosition,place)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const river=mesh(new T.PlaneGeometry(400,128),water,scene,false);river.rotation.x=-PI/2;river.position.set(0,0,-82)
 const smokeGroup=new T.Group();scene.add(smokeGroup)
 let vapors=[],fires=[],flashes=[]
 const maps=Array.from({length:4},(_,i)=>map('vapor'+i))
 function particle(i,tint,add=false){
  const m=new T.SpriteMaterial({map:maps[i%4],color:tint,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
  const sprite=new T.Sprite(m);smokeGroup.add(sprite);return sprite
 }
 for(const [x,z,w,h] of [[-8,16,3,16],[9.5,23,4,22],[-16,33,4.7,30],[22,51,7,31],[-27,81,9,38],[-7,94,4.2,22],[15,105,5,33],[-61,84,12,36],[-31,20,4,18]]){
  let y=z<25?ground(x,z):.16
  if(z<30){
   const light=new T.PointLight(0xff6a14,49,11,1.7);light.position.set(x,y+1.3,-z);scene.add(light);fires.push(light)
  }
  for(let i=0;i<24;i++){
   const v=particle(i,0x332e2c);v.material.rotation=r()*6.28
   vapors.push({v,x:x+R(-.48,.55)*w,y,z:z+R(-.51,.55)*w,w,h,f:r(),speed:R(.037,.067),t:r()*6})
  }
  for(let j=0;j<9;j++){
   const v=particle(j,j%3?0xff520f:0xff9426,true);v.material.rotation=r()*.8
   flashes.push({v,x:x+R(-.47,.6)*w,y,z:z-.6*w,w,h,f:r(),speed:R(.63,1.24)})
  }
 }
 function smoke(t){
  for(const {v,x,y,z,w,h,f,speed,t:phase} of vapors){
   let q=(f+t*speed)%1,d=w*(.79+q*2.04)
   v.position.set(x+pow(q,1.23)*h*.58+sin(q*11+phase)*.28*w,y+q*h,-z+sin(q*6+phase)*.6)
   v.scale.set(d,d*1.36,1);v.material.opacity=min(1,.36+q*7)*(1-q**1.65)*.98
   v.material.rotation=phase+q*1.7
  }
  for(const {v,x,y,z,w,f,speed} of flashes){
   let q=(f+t*speed)%1
   v.position.set(x+.29*q*w,y+w*q*.87,-z)
   v.scale.set(w*(.54-q*.24),w*(1.27-q*.65),1)
   v.material.opacity=(1-q)**1.73*.74
  }
  for(const l of fires)l.intensity=57+18*sin(t*11+l.position.x)+14*cos(t*17)
 }
 const ash=new T.BufferGeometry(),ap=new Float32Array(400*3)
 for(let j=0;j<ap.length;j+=3){ap[j]=R(-18,18);ap[j+1]=R(.5,12);ap[j+2]=R(-55,4)}
 ash.setAttribute('position',new T.BufferAttribute(ap,3))
 const cinders=new T.Points(ash,new T.PointsMaterial({color:0xffab50,size:.027,depthWrite:false,transparent:true,opacity:.86,blending:T.AdditiveBlending}));scene.add(cinders)
 const smokePuffs=Array.from({length:4},(_,j)=>({
  life:-1,light:new T.PointLight(0xff9537,0,16,1.38),
  embers:Array.from({length:7},(_,i)=>particle(j+i,i<3?0xffb43d:0xff7228,true)),
  fumes:Array.from({length:13},(_,i)=>particle(j+i,0x534742)),
  trail:new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(186),3)),new T.PointsMaterial({color:0x231b17,size:.064}))
 }))
 for(let o of smokePuffs){
  scene.add(o.light,o.trail);o.trail.frustumCulled=false
  for(let p of [...o.fumes,...o.embers,o.trail])p.visible=false
 }
 let slot=0,shake=0
 function burst(x,s,power=1,wet=false){
  const o=smokePuffs[slot++%4];o.x=x;o.s=s;o.y=s>24&&abs(x)>2?.01:s>21?.65:ground(x,s);o.life=0;o.power=power;o.wet=wet
  o.light.position.set(x,o.y+1.4,-s)
  o.vel=Array.from({length:62},()=>[R(-4,4),R(2.2,9.5),R(-4,4)])
  o.trail.material.color.set(wet?0xcdc5ba:0x2a2018)
  shake=max(shake,min(1.6,9.5*power/max(2,abs(-cam.position.z-s))))
 }
 function blastFx(dt){
  for(let o of smokePuffs){
   if(o.life<0)continue
   const {x,y,s,power:w,wet}=o,t=o.life+=dt
   o.light.intensity=wet?0:260*w*exp(-t*5)
   for(let j=0;j<o.embers.length;j++){
    const v=o.embers[j],a=j*2.419
    v.visible=!wet&&t<.94;v.material.opacity=S(1.42-t*2.2,0,1)
    v.position.set(x+w*t*cos(a)*3,y+.3+w*t*(4+sin(j*27)*2),-s+w*t*sin(a)*3)
    v.scale.setScalar(w*(2.5+t*3))
   }
   for(let j=0;j<o.fumes.length;j++){
    const v=o.fumes[j],a=j*2.449,f=1-exp(-t*3.1),d=w*(.48+2.4*f+.74*t)
    v.visible=t<3.1;v.material.color.set(wet?0xd1c9bf:0x675245)
    v.position.set(x+w*f*cos(a)*1.66+.71*t,y+w*(f*(1.75+sin(j*28)*1.8)+t*.77),-s+w*f*sin(a)*2.1)
    v.material.rotation=a+t*.8;v.material.opacity=S(1.07-t*.34,0,.89);v.scale.set(d,d*1.15,1)
   }
   let pos=o.trail.geometry.attributes.position
   o.trail.visible=t<2
   for(let j=0;j<o.vel.length;j++){
    let [u,v,k]=o.vel[j];pos.setXYZ(j,x+w*u*t,y+v*t*w-4.9*t*t,-s+k*t*w)
   }pos.needsUpdate=true
   if(t>=3.1)o.life=-1
  }
 }
 const poolLight=new T.PointLight(0xff611c,0,7,1.37);scene.add(poolLight)
 const fireLight=new T.PointLight(0xffab38,0,5,1.6);scene.add(fireLight)
 const flash=particle(1,0xff9743,true)
 const splash=particle(3,0xffca7e,true)
 let frame=0,quality=soft?.52:1
 function resize(){
  let w=canvas.clientWidth,h=canvas.clientHeight
  let ratio=min(1.45,Math.sqrt((coarse?730000:1420000)/max(1,w*h)))
  renderer.setSize(Math.max(2,w*ratio*quality),Math.max(2,h*ratio*quality),false)
  cam.aspect=w/max(1,h);cam.fov=cam.aspect>2.1?53:62;cam.updateProjectionMatrix()
  frame=0
 }
 function render(g,dt){
  const {x,s,t,walk,bob,jump,shot,warning,impact,yaw,pitch}=g
  let ratio=S((s-18.5)/3.2,0,1)
  const y=mix(.58+.035*(26-s)+.061*sin(s*.66)+.052*fb(x*.63,s*.48),.61,ratio)
  const kick=calm.checked?0:1
  shake=max(0,shake-dt*2.4)
  cam.position.set(x+.032*walk*cos(bob*.5)*kick,y+1.53+jump+.039*walk*sin(bob)*kick+.045*shake*sin(t*61)*kick,-s)
  cam.rotation.set(-.083-.095*S((5-s)/5,0,1)+pitch+.005*walk*sin(bob+1)*kick+.045*shot*kick+.02*shake*sin(t*83)*kick,yaw,(-.009*walk*sin(bob*.5)+.013*shake*sin(t*29))*kick,'YXZ')
  cam.updateMatrixWorld()
  wave(t);smoke(t);blastFx(dt)
  cinders.position.set(sin(.42*t)*3.5,.78*sin(1.66*t),0)
  water.uniforms.time.value=t
  poolLight.position.set(0,ground(0,7)+.51,-7)
  poolLight.intensity=warning?17+6*sin(t*15):0
  flash.position.set(8.3,2.28,-54)
  flash.material.opacity=impact;flash.scale.setScalar(1.35+impact*3.1)
  splash.position.copy(V(.15,-.11,-.52).applyMatrix4(cam.matrixWorld))
  splash.scale.set(.3,.38,1);splash.material.opacity=shot*.66
  fireLight.position.copy(cam.position);fireLight.intensity=shot*13
  if(frame++%(soft?12:coarse?6:3)===0){
   mirror.copy(cam);mirror.position.y*=-1
   const dir=cam.getWorldDirection(V());dir.y*=-1
   mirror.up.set(0,1,0);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld()
   reflectMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   river.visible=false;renderer.setRenderTarget(reflected);renderer.render(scene,mirror);renderer.setRenderTarget(null);river.visible=true
  }
  renderer.render(scene,cam)
 }
 resize()
 function dispose(){
  const resources=new Set(Object.values(pool))
  scene.traverse(o=>{
   if(o.geometry)resources.add(o.geometry)
   if(o.material)resources.add(o.material)
  })
  resources.forEach(resource=>resource.dispose())
  reflected.dispose();sun.shadow.dispose();renderer.dispose()
  renderer.forceContextLoss()
 }
 return {render,resize,burst,dispose,scale(v){quality=min(quality,v);resize()},ready:Promise.all(uploads)}
}
