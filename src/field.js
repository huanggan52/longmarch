// The independent practice gallery never writes to the player's march record.
const games=[
 ['架起浮桥','对准落板','等木板移到金色虚线框内，点击「落板」或按空格。','河面上一块块门板接了起来。于都百姓借出的板材，托起了出发的脚步。','先看木板的中线。金框亮起就落板，失手后容差会变宽。'],
 ['血战湘江','五昼夜 · 纪念章'],
 ['转兵向西','转动路片','点按方格旋转山路，把右侧通道与左侧黎平连通。','从通道转向贵州，随后召开的黎平会议正式决定改变战略方针。','先转右下角，让路向上拐。从通道往左上方接，红线代表已接通。'],
 ['灯下寻迹','提灯探索','拖动灯光照亮夜色，找到并点取三件藏在楼前的物品。','日历上的一月十五日，是遵义会议开幕的日子。遵义会议集中解决了军事和组织问题。','屋檐下留意日历，门旁有识字本，街道上还有一盏灯。'],
 ['四渡赤水','连缀行程','按时间先后点选渡口记录，看红线怎样往返于两岸。','同一条河，来回四次。渡河的时机和地点不断改变，红军逐步取得战略主动。','先读月份，再读日子。第二次与第四次渡河都有太平渡一带的渡口。'],
 ['渡口调度','分配船载','分两趟运完物资，每趟限重 7 格。对岸急需药箱，第一趟就要送到。','船少人多，过江要分清先后。运送药箱是模拟任务。陈昌奉回忆，搭桌用的木板是过江后在北岸找到的。','药箱占 3 格，和占 4 格的粮袋一起上船，余下正好 7 格。'],
 ['铁索上的风','保持平衡','跟随后续队伍过桥。按住左右两侧或方向键，抵住风，把重心留在金线内。','桥上每一步都来之不易。1935年5月29日红军飞夺泸定桥，为后续队伍打开通路。','轻点微调，持续按住会用力过猛。偏出金线只会暂停前进，在中间就会继续。'],
 ['雪山接力','攀登与休整','按住「攀登」向上走，松开恢复气力。风雪增强时消耗加快。','翻过夹金山后，中央红军与红四方面军在懋功地区会师。冷风里的一次换肩，能帮同伴多走几步。','平静时走，风大时歇。气力耗尽会回到上一面小旗处。'],
 ['水草迷途','记忆寻路','记住短暂亮起的草墩，再点相邻的一格走向红旗。只能上下左右走。','红军穿过的草地有大片沼泽。看似相连的草皮下，可能隔着深深的泥水。','随时可按「再看一次」。连成一线的坚实草墩才能走，踩空后仍能从原地继续。'],
 ['旧报新讯','拼合残页','依次选择两块纸片交换位置，复原报头、插画和正文。','红军在哈达铺从报纸等渠道进一步了解陕北的消息。随后，榜罗镇会议确定了长征落脚点。','看纸片左上的页码，从左到右、从上到下排成一至九。也可按住「看原稿」。'],
 ['雨中热水','控制水量','长按倒水、松手停。让三只搪瓷缸里的水分别停在金色刻度区内。','六盘山风雨中，陈昌奉一度昏倒。大衣、热水和搀扶，帮他重新站了起来。','短按可以慢慢添水。水漫过金线后只需重倒这一缸。'],
 ['寄往于都','制作家书','挑一幅风景、选一句话，再把红印盖在家书上。可以将成品保存为图片。','从于都走到吴起镇。1935年中央红军抵达陕北，次年10月红军三大主力胜利会师。','选择背景、落笔，再按「盖印」。盖章后的家书可以保存到本地。']
]
const prizes=['门环','','路标','灯芯','渡口图','木板','桥索','背带','草穗','报纸','水缸','家书']
const moves=['落板','','转动','提灯','排次序','开船','过桥','攀登','再看一次','看原稿','倒水','盖印']
const field=document.createElement('dialog')
field.id='field';document.body.appendChild(field)
let run=null,fxFrame,posterImg
function ensureBadges(){
 if(!Array.isArray(state.badges))state.badges=Array(12).fill(0)
 state.badges[1]=0
 return state.badges
}
function starsCount(){return ensureBadges().reduce((a,b)=>a+b,0)}
function starText(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
function optionalActivity(){
 if(state.stage!=='walk'||needsViews()||reviewing!==null)return ''
 if(state.i===1)return needsReading()?'<span class="skipstory">五昼夜 · 纪念章</span>':'<button class="skipstory" onclick="chapterFilm(1)">重温纪念章</button>'
 const stars=ensureBadges()[state.i]
 return '<button class="skipstory" onclick="launch(state.i,false)">体验 · '+games[state.i][0]+(stars?'　'+starText(stars):'')+'</button>'
}
function arcade(){
 modal('自由试玩　·　不改变行军存档','分站体验',
 '<div class="arcade-grid">'+games.map(([title,type],i)=>`<button onclick="launch(${i},true)" style="--scene:url(${assets.preview[i]})"><small>${pad(i+1)}　${chapters[i].place}</small><strong>${title}</strong><span>${type}　▷</span></button>`).join('')+'</div><div class="footnote">主线印记　'+starsCount()+' / 33 星　·　试玩可随时退出，湘江纪念章不计星。</div>',true)
 dlg.classList.add('arcade')
}
function launch(i,practice){
 dlg.close();stopField()
 if(i===1){field.close();return chapterFilm(1,practice)}
 const m=run={i,practice,t:0,s:0,tries:0,help:0,hold:0,over:false,items:[],hit:[],seed:Math.random()*30,boost:false,guide:0}
 silence();syncScore();atmosphere(i);m.bg=new Image();m.bg.src=assets.preview[i]
 m.boost=!practice&&i>=6&&(i===7?state.seen[7].length===2:ensureBadges()[i-6]>=2)
 m.memo=games[i]
 field.innerHTML=`<div class="fieldbg" style="background-image:url(${assets.preview[i]})"></div>
 <div class="fieldbox">
 <div class="fieldhead"><button onclick="leaveField()" aria-label="退出挑战">${icon('back')}${practice?'试玩列表':'回到全景'}</button><span>${practice?'自由试玩':'行军挑战'}　·　${pad(i+1)}　${chapters[i].place}</span><button id="fieldSound" onclick="sound();this.innerHTML=icon(muted?'muted':'audio')" aria-label="音乐开关">${icon(muted?'muted':'audio')}</button></div>
 <div class="fieldbody"><div class="brief"><h2>${m.memo[0]}</h2><div class="how">${m.memo[2]}</div></div>
 <div class="board"><canvas width="1536" height="864" id="board" aria-label="${m.memo[0]}"></canvas><div id="callout" aria-live="polite"></div></div>
 <div class="readout"><b id="progress"></b><span id="message"></span></div>
 <div id="pad"></div></div>
 <div class="fieldfoot"><button onclick="replay()">↻ 重来</button><button id="guide" onclick="helpMe()">提示</button>
 <button onclick="leaveField(true)">${practice?'返回列表':'返回主线'} ${icon('arrow')}</button></div></div>`
 if(!field.open)field.showModal()
 field.setAttribute('aria-label',m.memo[0])
 field.scrollTop=0
 m.el=$('board');m.g=m.el.getContext('2d');m.g.scale(2,2)
 m.scene=[planks,null,roads,lamps,dates,ferry,wind,summit,bog,news,tea,letter][i](m)
 try{m.depth=depthScene(m)}catch(e){console.warn('三维显示不可用',e.message);channel3D?.domElement.remove()}
 wire(m)
 m.last=performance.now()
 function loop(time){
  if(m!==run||!field.open||m.over)return
  const dt=document.hidden?0:clamp((time-m.last)/1000,0,.06);m.last=time
  if(!m.paused)m.t+=dt
  m.hit=[]
  m.g.save();m.g.clearRect(0,0,768,432)
  m.scene.paint(m.paused?0:dt);m.depth?.frame();m.g.restore()
  if(m.over)return
  fxFrame=requestAnimationFrame(loop)
 }
 loop(m.last)
}
function stopField(){run?.depth?.dispose();cancelAnimationFrame(fxFrame);run=null;syncScore()}
function leaveField(skip=false){
 if(!run)return
 const practice=run.practice;stopField();field.close();if(playing)atmosphere(state.i);else stopAir()
 if(practice)arcade()
 else{draw();if(skip&&!needsViews()&&hasClues(state.i))stationAction()}
}
field.oncancel=e=>{e.preventDefault();leaveField()}
function replay(){if(run)launch(run.i,run.practice)}
function helpMe(){
 const m=run;if(!m||m.over)return
 m.paused=!m.paused;m.hold=0
 $('guide').textContent=m.paused?'收起提示':'提示'
 $('callout').textContent=m.paused?m.memo[4]:''
 $('callout').className=m.paused?'help':''
}
function wire(m){
 const position=e=>{
  const r=m.el.getBoundingClientRect()
  return [(e.clientX-r.left)*768/r.width,(e.clientY-r.top)*432/r.height]
 }
 m.el.onpointermove=e=>{if(!m.over&&!m.paused)m.scene.move?.(...position(e))}
 m.el.onpointerdown=e=>{
  if(m.paused||m.over)return
  const [x,y]=position(e)
  m.el.setPointerCapture(e.pointerId)
  m.scene.move?.(x,y)
  const h=m.hit.find(([a,b,w,t])=>x>=a&&x<a+w&&y>=b&&y<b+t)
  if(h)h[4]()
  else m.scene.tap?.(x,y)
 }
 const up=()=>release(m)
 m.el.onpointercancel=m.el.onlostpointercapture=m.el.onpointerup=up
 for(const b of field.querySelectorAll('[data-held]')){
  b.onpointerdown=e=>{if(!m.paused&&!m.over){b.setPointerCapture(e.pointerId);press(m,Number(b.dataset.held))}}
  b.onpointercancel=b.onlostpointercapture=b.onpointerup=up
  b.onclick=e=>{if(e.detail===0&&!m.paused&&!m.over){press(m,Number(b.dataset.held));setTimeout(up,180)}}
 }
}
function press(m,v){m.hold=v;m.scene.down?.(v)}
function release(m){
 if(m===run&&m.hold){m.hold=0;if(!m.paused&&!m.over)m.scene.up?.()}
}
field.addEventListener('keydown',e=>{
 const m=run
 if(!m||m.over||m.paused)return
 let v=e.code==='Space'?1:e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:0
 if(!v||!m.scene.key)return
 e.preventDefault();if(e.repeat)return
 press(m,v)
})
field.addEventListener('keyup',e=>{if(run&&['Space','ArrowLeft','ArrowRight'].includes(e.code))release(run)})
addEventListener('blur',()=>{if(run)release(run)})
function padControls(html){$('pad').innerHTML=html}
function holdBtn(text,d=1){return '<button class="playkey" data-held="'+d+'">'+text+'</button>'}
function tapBtn(text,f){padControls('<button class="playkey">'+text+'</button>');$('pad').firstChild.onclick=()=>{if(!run.paused&&!run.over)f()}}
function dataLabel(m,left,right){
 if(m!==run||m.over)return
 if($('progress').textContent!==left)$('progress').textContent=left
 const msg=m.until>m.t?m.msg:right
 if($('message').textContent!==msg)$('message').textContent=msg
}
function bell(k=1){
 if(!muted&&ac){note(k?392+k*66:139,ac.currentTime,.4,.14)}
}
function feedback(m,msg,good=true){
 if(!good)m.tries++
 m.msg=msg;m.until=m.t+1.65;bell(good?2:0)
 $('message').animate([{color:good?'#c2efae':'#ff7758',opacity:.5},{color:'#ffebbe',opacity:1}],600)
}
function win(m,extra=''){
 if(run!==m||m.over)return
 m.over=true;m.hold=0
 const rating=m.tries===0?3:m.tries<=2?2:1
 if(!m.practice){
  ensureBadges()[m.i]=Math.max(ensureBadges()[m.i],rating);save();draw()
 }
 bell(3)
 if(ac&&!muted)note(784,ac.currentTime+.18,.72,.13)
 $('progress').textContent=prizes[m.i]+' · '+starText(rating)
 $('message').textContent=m.practice?'试玩完成':('印记已收录　'+starsCount()+' / 33 星')
 const done=()=>{if(m!==run)return
 $('callout').className='clear'
 $('callout').innerHTML='<b>'+m.memo[0]+'　·　完成</b><span>'+m.memo[3]+'</span>'
 }
 if(m.i!==11)setTimeout(done,430)
 $('guide').hidden=true
 field.querySelector('.fieldfoot button:last-child').hidden=true
 padControls(extra+(m.practice?'<button class="playkey" onclick="launch('+((m.i+1)%12)+',true)">下一站试玩 →</button>':'<button class="playkey" onclick="leaveField(true)">继续剧情 →</button>'))
}
// Drawing primitives share an illustration coordinate system across pointer and touch input.
const gold='#ffda88',ivory='#fff0ca',ink='#3c241a',red='#ac3020'
function rect(g,x,y,w,h,col,r=0,edge){
 g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 if(edge){g.strokeStyle=edge;g.lineWidth=2;g.stroke()}
}
function path(g,a,col,w=0){
 g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 if(w){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke()}else{g.fillStyle=col;g.closePath();g.fill()}
}
function circ(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
function txt(g,str,x,y,size=25,col=ivory,font='serif',align='center'){
 g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px '+font;g.fillText(str,x,y)
}
function wash(g,y,h,c,d){let a=g.createLinearGradient(0,y,0,y+h);a.addColorStop(0,c);a.addColorStop(1,d);rect(g,0,y,768,h,a)}
function backdrop(m,alpha=.24){
 const g=m.g
 if(m.bg.naturalWidth)g.drawImage(m.bg,0,0,768,432)
 else rect(g,0,0,768,432,'#42352b')
 rect(g,0,0,768,432,'rgba(11,17,21,'+alpha+')')
}
function target(m,x,y,w,h,fn){m.hit.push([x,y,w,h,fn])}
function shuffled(a){const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function glow(g,x,y,r,color='#ffb64e'){
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color+'dc');a.addColorStop(1,color+'00');circ(g,x,y,r,a)
}
function river(m,y){
 const g=m.g;wash(g,y,432-y,'#536365','#122832')
 for(let i=0;i<170;i++){
 const r=(i*.7549)%1,x=((i*134.25+m.t*(8+r*33))%880)-54,k=y+(432-y)*r
 path(g,[[x,k],[x+4+r*26,k+Math.sin(m.t*3+i)]],Math.abs(x-540)<r*80+16?'#ecb76eaa':'#d9dbca44',1+r*2)
 }
}
function flagAt(g,x,y,h){
 path(g,[[x,y],[x,y-h]],ink,4)
 path(g,[[x,y-h],[x+h*.67,y-h*.95],[x+h*.54,y-h*.77],[x+h*.69,y-h*.53],[x,y-h*.6]],'#d63820')
}
function person(g,x,y,s,t){
 g.save();g.translate(x,y);g.scale(s,s)
 for(let d of [-1,1]){
 let b=d*Math.sin(t)
 path(g,[[0,-36],[b*7+2,-18],[b*12,-3],[b*12+6,-3]],'#181e1e',7)
 }
 rect(g,-11,-60,22,31,'#222d30',6)
 rect(g,-17,-57,11,24,'#73523a',3,'#211e1b')
 circ(g,1,-67,9,'#36261d')
 path(g,[[-10,-72],[-5,-79],[6,-79],[14,-72],[7,-70],[-8,-69]],'#172627')
 path(g,[[-6,-59],[7,-58],[11,-53]],'#c33c29',4)
 path(g,[[0,-53],[6,-41],[12,-45]],'#455351',6);g.restore()
}
