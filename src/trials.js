function planks(m){
 const g=m.g
 let drop=-3,shift=0,good=false,pending=false
 function plank(x,y){
  rect(g,x-56,y-12,112,24,'#7b4123',3,'#301a13')
  rect(g,x-56,y-14,112,8,'#d69047',2)
  for(let j of [-43,0,43])circ(g,x+j,y,3,'#402719')
  path(g,[[x-39,y+4],[x-11,y+5],[x+12,y+3]],'#b77843',2)
 }
 function put(){
  if(pending)return
  drop=m.t;pending=true;good=m.ok;shift=m.dx
 }
 tapBtn('落板　↓',put)
 return{key:true,down:put,tap:put,paint(){
  backdrop(m,.15);river(m,215)
  const y=282;let x=160+112*m.s
  for(let i=0;i<=5;i++){
   let a=104+112*i
   path(g,[[a-44,305],[a-29,334],[a+27,334],[a+44,305]],'#331f17')
   path(g,[[a-43,305],[a+43,305]],'#a15c31',5)
   rect(g,a-10,y-7,20,33,ink)
   if(i<m.s)plank(a+56,y)
  }
  for(let a of [0,664])rect(g,a,270,104,90,'#231f1b')
  for(let a of [39,730]){
   path(g,[[a,275],[a,160]],ink,7)
   glow(g,a,182,70);rect(g,a-15,157,30,52,'#c24221',9,gold);rect(g,a-6,158,12,49,'#ffce65',6)
  }
  const pct=clamp((m.t-drop)/.32,0,1)
  m.dx=pending?shift:106*Math.sin(m.t*(1.92+m.s*.24)+m.seed)
  m.dropping=pending;m.fall=pct;m.ok=Math.abs(m.dx)<Math.min(54,28+5*m.tries)
  g.setLineDash([9,6]);rect(g,x-55,y-17,110,34,m.ok?'#ffdb8166':'#231a0eee',3,gold);g.setLineDash([])
  let u=x+m.dx,v=pending?106+164*pct*pct:106
  if(pending&&good)u=x+m.dx*(1-pct)
  if(!pending){
   path(g,[[u-43,v-14],[u-18,0],[u+18,0],[u+43,v-14]],'#d7a768',3)
   path(g,[[u,v+20],[u,y-23]],m.ok?gold:'#ffebd98c',2)
  }
  if(m.ok)glow(g,u,v,96)
  plank(u,v)
  person(g,x-87,268,1.05,0)
  if(pending&&pct===1){
   pending=false
   if(good){plank(x,y);m.s++;feedback(m,'桥面又长了一截');if(m.s===5)win(m)}
   else feedback(m,'落偏了，等金框变亮再放',false)
  }
  dataLabel(m,'桥板 '+m.s+' / 5',m.ok?'现在落板！':'等木板对准金框')
 }}
}
function roads(m){
 const g=m.g,terrain=new Image();terrain.src=assets.terrain
 // Each corner connects directions k and k+1, clockwise from north.
 m.turns=[0,3,0,2,1,3,1,0,0]
 const dirs=(k,i)=>[k,(k+(i===0?2:1))%4],dx=[0,1,0,-1],dy=[-1,0,1,0]
 return{paint(){
  if(terrain.naturalWidth)g.drawImage(terrain,300,890,900,506,0,0,768,432)
  rect(g,0,0,768,432,'#62472177')
  let j=8,d=1,route=[]
  while(j>=0&&j<9&&!route.includes(j)&&dirs(m.turns[j],j).includes(d)){
   route.push(j);const e=dirs(m.turns[j],j).find(k=>k!==d)
   if(j===0&&e===3){m.finish=true;break}
   if(j%3+dx[e]<0||j%3+dx[e]>2)break
   j+=dx[e]+3*dy[e];d=(e+2)%4
  }
  for(let i=0;i<9;i++){
   let x=252+132*(i%3),y=84+132*Math.floor(i/3)
   rect(g,x-64,y-64,128,128,'#ffe4b3db',8,ink)
   const a=dirs(m.turns[i],i).map(d=>[x+65*dx[d],y+65*dy[d]])
   path(g,[a[0],[x,y],a[1]],route.includes(i)?red:'#826345',16)
   circ(g,x,y,10,route.includes(i)?red:ink)
   target(m,x-64,y-64,128,128,()=>{m.turns[i]=(m.turns[i]+1)%4;bell()})
  }
  for(let [x,y,t] of [[105,84,'黎平'],[663,348,'通道']]){
   rect(g,x-76,y-29,152,58,red,5,gold);txt(g,t,x,y,31)
  }
  txt(g,'西 ←',102,164,32)
  dataLabel(m,'连通 '+route.length+' 格','沿红线向左上方接通')
  if(m.finish)win(m)
 }}
}
function lamps(m){
 const g=m.g,spots=[[198,117,'一月十五日','历'],[466,291,'识字本','册'],[640,190,'街灯','灯']]
 let a=363,b=184
 const move=(x,y)=>{a=x;b=y}
 return{move,tap(x,y){
  const found=spots.findIndex(([u,v])=>Math.hypot(x-u,y-v)<60)
  if(found>=0&&!m.items.includes(found)){m.items.push(found);feedback(m,'发现了'+spots[found][2])}
 },paint(){
  backdrop(m,.06)
  for(const [x,y,t,h] of spots){
   rect(g,x-32,y-36,64,72,'#efd6a1',4,'#83341c');rect(g,x-32,y-36,64,15,red,2);txt(g,h,x,y+6,35,ink)
  }
  let l=g.createRadialGradient(a,b,38,a,b,145)
  l.addColorStop(0,'#ffbd4a30');l.addColorStop(.56,'#46271083');l.addColorStop(1,'#060b12f0')
  rect(g,0,0,768,432,l)
  spots.forEach(([x,y,t],i)=>{
   if(m.items.includes(i)){rect(g,x-83,y-25,166,50,'#743223',6,gold);txt(g,t+' ✓',x,y,23)}
   else{glow(g,x,y,23+10*Math.sin(4*m.t+i));circ(g,x,y,4,gold)}
  })
  dataLabel(m,'寻到 '+m.items.length+' / 3','移动灯光，寻找三个光点')
  if(m.items.length===3)win(m)
 }}
}
function dates(m){
 const g=m.g,entries=[['1月29日','土城'],['2月18日起','太平渡等'],['3月16日起','茅台'],['3月21日起','太平渡等']]
 m.order=shuffled([0,1,2,3])
 if(m.order[0]===0)m.order.reverse()
 return{paint(){
  backdrop(m,.53);river(m,117);rect(g,0,265,768,167,'#271e18bf')
  let points=[[36,226],[190,96],[330,226],[470,96],[648,226]]
  for(let j=1;j<=4;j++){
   const [x,y]=points[j]
   if(j<=m.s)path(g,[points[j-1],points[j]],gold,5)
   circ(g,x,y,16,j<=m.s?red:ink);txt(g,''+j,x,y,21)
   if(j<=m.s)txt(g,entries[j-1][1],x,y-42,25)
  }
  m.order.forEach((k,j)=>{
   let x=12+j*189,done=k<m.s
   rect(g,x,283,177,130,done?'#926044':'#efd4a0',6,'#ffdd99')
   txt(g,done?'第'+(k+1)+'渡 ✓':entries[k][0],x+88,319,25,done?ivory:red)
   txt(g,entries[k][1],x+88,371,30,done?ivory:ink)
   target(m,x,283,177,130,()=>{
    if(done)return
    if(k!==m.s)return feedback(m,'先看月份，再比较日期',false)
    m.s++;feedback(m,'踏上了另一岸')
   })
  })
  dataLabel(m,'过河 '+m.s+' / 4','按日期重排行程')
  if(m.s===4)win(m)
 }}
}
function ferry(m){
 const g=m.g,items=[['粮袋',4],['药箱',3],['行囊',3],['毯子',2],['油布',2]]
 let aboard=[],cross=0
 const weight=()=>aboard.reduce((s,i)=>s+items[i][1],0)
 function send(){
  if(cross)return
  if(!m.s&&!aboard.includes(1))return feedback(m,'对岸急需药箱，第一趟就要带上',false)
  if(weight()!==7)return feedback(m,'两趟要运完 14 格，每趟都得装满 7 格',false)
  cross=m.t||.001;bell(4)
 }
 tapBtn('开船 →',send)
 return{paint(){
  backdrop(m,.28);river(m,168)
  let f=cross?clamp((m.t-cross)/1.3,0,1):0
  let x=185+400*f,y=203+4*Math.sin(4*m.t)
  path(g,[[x-138,y],[x+138,y],[x+96,y+34],[x-95,y+34]],'#241914')
  person(g,x-70,y,.86,0)
  aboard.forEach((k,i)=>rect(g,x-24+i*40,y-items[k][1]*12,39,items[k][1]*12,'#9b6034',2,ink))
  for(let j=0;j<7;j++)rect(g,195+j*55,28,46,16,j<weight()?gold:'#251d19',2)
  items.forEach(([name,w],i)=>{
   let a=12+151*i,done=m.items.includes(i),sel=aboard.includes(i)
   rect(g,a,282,139,132,done?'#322d28':sel?red:'#f0d8a6',6,gold)
   txt(g,name,a+69,324,30,sel||done?ivory:ink);txt(g,done?'已运到':w+' 格'+(sel?' ✓':''),a+69,374,26,sel||done?gold:red)
   target(m,a,282,139,132,()=>{
    if(cross||done)return
    if(sel)aboard.splice(aboard.indexOf(i),1)
    else if(weight()+w<=7)aboard.push(i)
    else return feedback(m,'放不下了，再点一次可以卸下',false)
    bell()
   })
  })
  dataLabel(m,'载重 '+weight()+' / 7',m.s?'第二趟 · 运完物资':'第一趟 · 带上药箱')
  if(f===1){m.s++;m.items.push(...aboard);aboard=[];cross=0;if(m.s===2)win(m)}
 }}
}
function wind(m){
 const g=m.g
 let x=0,started=false,off=false,elapsed=0
 padControls(holdBtn('←  向左',-1)+holdBtn('向右  →',1))
 return{key:true,down(){started=true},tap(u){press(m,u<384?-1:1)},paint(dt){
  if(started)elapsed+=dt
  const gust=16+80*Math.cos(elapsed*.83)+38*Math.sin(elapsed*1.77)
  if(started)x=clamp(x+dt*(gust+m.hold*146),-237,237)
  const bound=m.boost?91:72
  m.balance=x
  const safe=Math.abs(x)<bound
  if(!safe&&!off){off=true;feedback(m,'先稳住重心，再往前走',false)}
  if(safe){off=false;if(started)m.s+=dt/9}
  backdrop(m,.2);river(m,221)
  g.save();g.translate(384,181);g.rotate(x*.00053)
  let lean=-x*.58
  const pos=(t,d)=>[d*(40+244*t)+lean*t,268*t]
  for(let i=0;i<24;i++){
   let t=((i+m.s*60)%24)/24,u=Math.pow(t,2.1),v=Math.pow(t+.039,2.1)
   path(g,[pos(u,-1),pos(v,-1),pos(v,1),pos(u,1)],i%2?'#895c3a':'#986844')
   for(let d of [-1,1]){
    let [a,b]=pos(u,d)
    circ(g,a-d*(7+12*u),b+2,1+u*3,'#362117')
    if(i%3===0)path(g,[[a,b],[a,b-48-u*112]],'#191b1b',2+5*u)
   }
  }
  for(let d of [-1,1])for(let j=0;j<3;j++)path(g,[[40*d,-48+j*23],[284*d+lean,108+j*80]],'#1b1d1f',6)
  g.restore()
  for(let j=1;j<36;j++){
   let a=((j*1711+elapsed*430*Math.sign(gust))%900+900)%900-50
   path(g,[[a,81+j*9],[a+gust*.6,79+j*9]],'#ffffff6e',2)
  }
  rect(g,94,14,580,94,'#151719cf',12)
  txt(g,started?(gust>0?'风向右 →':'← 风向左'):'轻按左右，开始过桥',384,42,25)
  rect(g,144,73,480,7,'#bb9f7c',3)
  rect(g,384-bound,67,bound*2,18,gold,3);circ(g,384+x,76,15,'#fff3d4');circ(g,384+x,76,12,red)
  dataLabel(m,'过桥 '+Math.min(100,Math.floor(m.s*100))+'%',!safe?(x>0?'按左侧':'按右侧'):m.boost?'门环印记 · 平衡区加宽':'保持重心在金色区间')
  if(m.s>=1)win(m)
 }}
}
function summit(m){
 const g=m.g,p=[[55,390],[226,325],[190,272],[416,217],[370,165],[625,125],[693,86]]
 let energy=100,rest=false
 padControls(holdBtn('按住攀登　↑'))
 return{key:true,tap(){press(m,1)},paint(dt){
  const storm=m.t%6.2>4.1
  if(rest&&energy>=48)rest=false
  const step=m.hold&&!rest
  if(step){
   energy-=dt*(storm?42:19)*(m.boost?.73:1)*(!m.practice&&state.gear?.includes(2)?.70:1);m.s=Math.min(6,m.s+dt*.74)
   if(energy<=0){m.s=Math.floor(m.s/2)*2;rest=true;feedback(m,'气力不足，退到上一面旗旁',false)}
  }else energy=Math.min(100,energy+dt*33)
  m.energy=energy;m.storm=storm
  backdrop(m,.18)
  path(g,[...p,[768,102],[768,432],[0,432]],'#c6d8dbee')
  path(g,p,ivory,22);path(g,p,'#556568',4)
  for(let i=0;i<=6;i+=2)flagAt(g,...p[i],48)
  const k=Math.min(5,Math.floor(m.s)),q=m.s-k
  person(g,p[k][0]*(1-q)+p[k+1][0]*q,p[k][1]*(1-q)+p[k+1][1]*q,.83,m.s*15)
  for(let i=0;i<(storm?290:85);i++){
   let x=(i*573+800-(m.t*(storm?230:32))%800)%800
   circ(g,x,(i*73+m.t*(67+i%9*5))%432,i%3+1,'#ffffffe0')
  }
  rect(g,18,16,404,75,'#122029ce',9)
  txt(g,(storm?'风雪增强':'风势渐缓')+'　气力 '+Math.round(energy),218,40,25)
  rect(g,46,65,344,10,'#ffffff50',3);rect(g,46,65,Math.max(1,3.44*energy),10,energy<30?'#f26542':gold,3)
  dataLabel(m,'山程 '+Math.round(m.s/6*100)+'%',rest?'正在休整':storm?'松手避风':m.boost?'轮流换肩 · 降低消耗':'松开可以恢复气力')
  if(m.s>=6)win(m)
 }}
}
function bog(m){
 const g=m.g
 const routes=[[24,25,19,13,14,15,21,22,16,10,4,5],[24,18,19,20,14,8,9,3,4,5],[24,25,26,20,21,15,9,8,2,3,4,5]]
 m.route=routes[Math.floor(Math.random()*routes.length)]
 let until=m.boost?6:4,wrong=-1,when=0
 tapBtn('再看一次',()=>{until=m.t+3;m.tries++;bell()})
 return{paint(){
  backdrop(m,.64)
  for(let i=0;i<30;i++){
   let x=104+112*(i%6),y=57+79*Math.floor(i/6),j=m.route.indexOf(i),safe=j>=0
   let show=safe&&(j<=m.s||m.t<until)
   g.save();g.translate(x,y)
   g.scale(1,.58);circ(g,0,9,47,'#162524');circ(g,0,0,47,wrong===i&&m.t<when?'#ad5037':show?'#f1c574':'#767857');circ(g,-3,3,39,show?'#a98840':'#4e6043');g.restore()
   for(let l=0;l<10;l++){
    let u=x-32+7*l
    path(g,[[u,y],[u+3,y-12-(i*l%15)]],show?gold:'#a5a468',3)
   }
   if(i===5)flagAt(g,x,y,51)
   if(j===m.s)person(g,x,y+6,.8,0)
   else if(j>=0&&j<m.s)txt(g,'✓',x,y,26)
   target(m,x-52,y-36,104,74,()=>{
    let a=m.route[m.s]
    if(Math.abs(a%6-i%6)+Math.abs(Math.floor(a/6)-Math.floor(i/6))!==1)return
    if(j===m.s+1){m.s++;bell()}
    else if(!safe){wrong=i;when=m.t+.5;feedback(m,'这里有泥水，换一块试试',false)}
   })
  }
  dataLabel(m,'脚步 '+m.s+' / '+(m.route.length-1),m.t<until?'记住金色草墩 '+Math.ceil(until-m.t)+' 秒':'顺着刚才的路线走')
  if(m.s===m.route.length-1)win(m)
 }}
}
function news(m){
 const g=m.g,paper=document.createElement('canvas')
 paper.width=1320;paper.height=792
 const p=paper.getContext('2d');p.scale(2,2)
 rect(p,0,0,660,396,'#f3deb1');txt(p,'陕 北 消 息',330,60,62,ink,'brush')
 path(p,[[16,114],[644,114]],ink,4)
 for(let i=0;i<9;i++){
  txt(p,'一二三四五六七八九'[i],i%3*220+21,Math.floor(i/3)*132+21,22,red)
 }
 const col=['报上写到了陕北的红军','这里还有一片根据地','远方传来了新的消息']
 col.forEach((s,j)=>{
  txt(p,s,110+j*220,190,19,ink)
  for(let i=0;i<5;i++)rect(p,j*220+13,215+i*9,180+Math.sin(i)*12,3,'#6b5543')
  for(let i=0;i<8;i++)rect(p,j*220+29,301+i*9,143+Math.cos(i)*28,3,'#816747')
 })
 txt(p,'据史实改写',334,384,17,ink)
 m.tiles=shuffled([0,1,2,3,4,5,6,7,8])
 if(m.boost){let u=m.tiles.indexOf(0);[m.tiles[u],m.tiles[0]]=[m.tiles[0],0]}
 if(!m.practice&&state.gear?.includes(3))for(let j of [1,2]){let u=m.tiles.indexOf(j);[m.tiles[u],m.tiles[j]]=[m.tiles[j],j]}
 let sel=-1
 padControls(holdBtn('按住看原稿'))
 return{key:true,paint(){
  backdrop(m,.7)
  m.tiles.forEach((a,i)=>{
   let k=m.hold?i:a,x=52+i%3*222,y=16+Math.floor(i/3)*134
   g.drawImage(paper,k%3*440,Math.floor(k/3)*264,440,264,x,y,220,132)
   if(i===sel||i===a)rect(g,x+3,y+3,214,126,i===sel?'#db6c3344':'transparent',2,i===sel?red:'#909355')
   target(m,x,y,220,132,()=>{
    if(m.hold)return
    if(sel<0){sel=i;bell();return}
    if(i!==sel){
     const b=m.tiles
     ;[b[i],b[sel]]=[b[sel],b[i]]
     if(b[i]!==i&&b[sel]!==sel)m.tries++
     bell()
    }
    sel=-1
   })
  })
  m.s=m.tiles.filter((a,i)=>i===a).length
  dataLabel(m,'复原 '+m.s+' / 9',m.boost?'灯芯印记 · 已复原第一片':'点击两块残页交换')
  if(m.s===9)win(m)
 }}
}
function tea(m){
 const g=m.g,marks=[.52,.78,.65],band=m.boost?.19:.13
 let a=0,wait=0,lock=false
 function letgo(){
  if(lock||wait>m.t)return
  if(a>=marks[m.s]-band&&a<=marks[m.s]+band){
   m.s++;wait=m.t+.35;feedback(m,'这一缸倒好了');a=0
  }else if(a<marks[m.s])feedback(m,'还差一点，短按添水')
 }
 padControls(holdBtn('按住倒水'))
 return{key:true,tap(){press(m,1)},up(){if(lock)lock=false;else letgo()},paint(dt){
  backdrop(m,.38)
  const pouring=m.hold&&!lock&&m.t>=wait
  if(pouring){
   a+=dt*.42
   if(a>marks[m.s]+band){a=0;lock=true;feedback(m,'倒多了，松手重新来',false)}
  }
  m.amount=a
  rect(g,0,354,768,78,'#583820')
  for(let j=0;j<3;j++){
   let x=68+j*236,y=164,h=184
   const ht=j<m.s?marks[j]:m.s===j?a:0
   if(m.s===j){
    txt(g,'第'+(j+1)+'缸',x+81,38,25)
    path(g,[[x+160,50],[x+141,94],[x+89,122],[x+72,114],[x+128,72],[x+132,39]],'#212725')
    if(pouring)path(g,[[x+79,115],[x+80,y+180-ht*h]],'#ffe4b1',7)
   }
   rect(g,x+135,y+32,67,109,'transparent',24,ivory);rect(g,x+141,y+38,55,97,'transparent',21,ivory)
   rect(g,x,y,158,h+8,'#e3dbbf',16,ink);rect(g,x+6,y+4,145,h-2,'#717368',12)
   rect(g,x+6,y+h-ht*h,145,ht*h,'#e19446',9)
   rect(g,x+5,y+h-(marks[j]+band)*h,148,band*h*2,'#ffe9a74d',0,gold)
   if(j<m.s){
    txt(g,'✓',x+79,236,42)
    for(let k=0;k<3;k++)path(g,Array.from({length:23},(_,i)=>[x+44+k*30+Math.sin(i*.35+m.t*3)*5,y-i*3]),'#ffffff8c',3)
   }
  }
  dataLabel(m,'热水 '+m.s+' / 3',a>=marks[m.s]-band?'松手！':m.boost?'渡口图印记 · 刻度区加宽':'水面到达金框就松开')
  if(m.s===3)win(m)
 }}
}
function letter(m){
 const g=m.g,scenes=[0,6,7,11].map(i=>{let im=new Image();im.src=assets.preview[i];return im})
 const lines=['乡亲们，去年你们帮着架桥，我们连夜过了河。','翻雪山时，我们轮流帮走不动的同志背行李。','走过雪山草地，终于在陕北看见了灯火。']
 let bg=-1,text=-1,stamp=false
 padControls('<button class="paperkey">换风景</button><button class="paperkey">换一句</button><button class="playkey">盖印</button>')
 const buttons=$('pad').children
 for(let k=0;k<3;k++)buttons[k].onclick=()=>{
  if(m.paused||m.over)return
  if(k===0)bg=(bg+1)%4
  if(k===1)text=(text+1)%3
  if(k===2){
   if(bg<0||text<0)return feedback(m,'先选风景，再选一句话')
   if(!scenes[bg].naturalWidth)return
   stamp=true
  }
  bell()
 }
 return{paint(){
  rect(g,0,0,768,432,'#f3dfb7')
  let pic=scenes[Math.max(bg,0)]
  if(pic.naturalWidth)g.drawImage(pic,0,88,1152,430,0,0,768,245)
  wash(g,0,245,'#1711119e','#190d0911')
  txt(g,'寄往于都',32,58,54,ivory,'brush','left')
  txt(g,'1935 年 10 月　·　吴起镇',735,49,20,ivory,'serif','right')
  path(g,[[32,328],[737,328]],'#a6774e',1.4)
  txt(g,text<0?'乡亲们，见字如面……':lines[text],33,291,26,ink,'serif','left')
  const memo=ensureBadges().map((a,j)=>a?prizes[j]:'').filter(Boolean).slice(-5).join(' · ')
  txt(g,m.practice?'于都至吴起镇　·　自由试玩':'沿途印记　'+(memo||'于都至吴起镇'),32,362,20,ink,'serif','left')
  txt(g,'《重走长征路》互动纪念卡',32,402,17,'#815736','serif','left')
  if(stamp){
   g.save();g.translate(671,373);g.rotate(-.12)
   rect(g,-65,-34,130,68,'#b32d15',4);rect(g,-60,-29,120,58,'transparent',3,ivory)
   txt(g,'抵达陕北',0,0,26);g.restore()
   win(m,'<button class="paperkey" onclick="getPostcard()">保存图片</button>')
  }else dataLabel(m,'家书 '+((bg>=0)+(text>=0))+' / 2',bg<0?'先选一幅画面':text<0?'再写下一句话':'盖印后可保存图片')
 }}
}
function getPostcard(){
 const link=document.createElement('a');link.href=run.el.toDataURL('image/png');link.download='重走长征路-寄往于都.png';link.click()
}
