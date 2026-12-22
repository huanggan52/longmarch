// Story progress is independent of the optional challenge save.
const parts=['离家','失去','寻路','相扶','抵达']
const partAt=i=>[0,1,1,2,2,2,3,3,3,4,4,4][i]
const partTitle=i=>'第'+'一二三四五'[partAt(i)]+'章 · '+parts[partAt(i)]
let inStory=false,bookmark=0
try{
 const n=Number(localStorage.getItem('march-scene'))
 if(Number.isInteger(n)&&exhibits360[n])bookmark=n
}catch{}
function readingBreak(){
 if(!inStory)return pauseGuide()
 autoGuide=false
 encounter?.stop(false)
 tourStop()
 $('tourVoice').innerHTML=icon('audio')+'听讲解'
 $('continuous').textContent='连续讲解'
 $('continuous').setAttribute('aria-pressed','false')
}
function beginStory(n=bookmark){
 inStory=true
 enterTour(n)
}
function storyScene(v){
 bookmark=v.n
 try{localStorage.setItem('march-scene',v.n)}catch{}
 const s=v.site
 rememberPlace(s)
 document.querySelector('.catalog').insertAdjacentHTML('beforebegin','<button class="myNotes" onclick="openNotebook()">手记</button>')
 const line=document.querySelector(".guideText p")
 line.className="storyLine"
 line.textContent=assets.brief[v.n].match(/^[^。！？]*[。！？]/)[0]
 $("readPanel").textContent="读懂本站"
 const header=document.querySelector('.viewTitle')
 header.querySelector('.viewScene').remove()
 header.querySelector('.viewDate').textContent=chapters[s].place+'　'+(tourDates[v.picture]||chapters[s].date)
 document.querySelector('.tourStamp').outerHTML=`<button class="pathMeter" onclick="tourMap()" aria-label="查看行军路线">
 <span>${partTitle(s)}　${pad(s+1)}/12</span><i>${chapters.map((c,i)=>`<b class="${i===s?'here':i<s?'past':''}"></b>`).join('')}</i></button>`
}
function storyIndex(){
 readingBreak()
 modal('从于都到陕北','五章十二站',parts.map((title,k)=>
 `<div class="partRow"><strong>${'一二三四五'[k]} · ${title}</strong>${chapters.map((c,i)=>partAt(i)===k?`<button aria-current="${i===touring.site}" onclick="goView(${atSite(i)[0].n})">${c.place}</button>`:'').join('')}</div>`).join('')+
 '<button class="minor" onclick="beginStory(0)">从头出发</button>',true)
}

// The personal recollections use the existing Chen recordings, separate from historical narration.
const recollections={0:1,2:0,4:2,7:3,8:4,10:5,13:6,15:16,16:8,19:9,21:10,22:11,23:17,25:12,26:13}
function followVoice(a,text,who){
 const line=document.querySelector('.storyLine')
 if(!line)return
 const phrases=text.match(/[^。！？]+[。！？]?/g)
 let shown=-1
 function update(){
  if(a!==tourAudio||!line.isConnected)return
  const progress=a.duration?a.currentTime/a.duration:0
  let i=0,count=phrases[0].length
  while(i<phrases.length-1&&count<text.length*progress)count+=phrases[++i].length
  if(i!==shown){
   shown=i
   line.dataset.who=who
   line.textContent=phrases[i]
  }
 }
 a.ontimeupdate=update
 update()
}
function memoryVoice(a,id,done){
 nextTimer=setTimeout(()=>{
  if(tourAudio!==a)return
  a.src=assets.audio[id]
  followVoice(a,readings[id],'昌奉')
  a.onended=done
  a.onerror=()=>{
   a.onerror=null
   if(tourAudio===a)done()
  }
  playSpeech(a).catch(()=>{if(tourAudio===a&&a.onerror)a.onerror()})
 },680)
}

const turningPoints=[
 ['为什么离开家乡？','第五次反“围剿”失利，中央红军被迫转移。于都百姓连夜架桥，让大部队得以渡河。','集结｜借船搭桥｜夜渡'],
 ['渡口背后，谁在争取时间？','行军队伍长，辎重多。主力渡江时，阻击部队仍在东岸作战。','出发 8.6 万余｜湘江战后 3 万余'],
 ['路走不通，怎样转向？','通道会议促成向贵州转兵。随后召开的黎平会议，正式作出改变战略方针的决定。','通道｜黎平｜遵义'],
 ['小楼里改变了什么？','遵义会议总结第五次反“围剿”和长征初期的教训，集中解决军事和组织问题。','检讨失利｜纠正错误｜调整领导'],
 ['为什么四次过同一条河？','追兵向一岸集中，另一岸就有了空隙。反复改变渡河方向，给红军争取了主动。','西渡｜东返｜西渡｜东返'],
 ['几只船怎样渡过大部队？','船工昼夜往返，部队分批过江。抢渡金沙江后，红军把追兵甩在了南岸。','控制渡口｜轮流摆渡｜渡江北上'],
 ['为什么要抢时间夺桥？','安顺场船少水急，大部队难以迅速渡河。沿河急进、夺取泸定桥，能打开另一条通路。','安顺场｜沿河急进｜泸定桥'],
 ['最后几步为什么最难？','高山空气稀薄，寒风和负重又加快体力消耗。风雪一来，连前人的脚印也很快消失。','缺氧｜严寒｜体力消耗'],
 ['满眼都是草，哪里能落脚？','草皮下面可能就是泥潭。更难的是，入夜后很难找到能让队伍休息的干地。','探路｜避开泥潭｜找干地'],
 ['一张报纸能指路吗？','报纸带来了陕北根据地的消息。结合其他信息，党中央随后在榜罗镇会议上确定了落脚点。','哈达铺｜榜罗镇｜陕北'],
 ['雁群南飞，队伍往哪走？','翻越六盘山，队伍继续向陕北前进。再读“望断南飞雁”，试着想象山顶的视野。','南飞雁｜北上人'],
 ['长征在哪一年结束？','1935 年中央红军抵达吴起镇。1936 年红军三大主力会师，标志着红军长征胜利结束。','1935 吴起镇｜1936 三大主力会师']
]
function historyPage(v,source,poem){
 const i=v.site,[title,text,steps]=turningPoints[i]
 modal(chapters[i].place+'　·　'+chapters[i].date,title,`
 <div class="factChain">${steps.split('｜').map((x,k)=>`<span style="--k:${k}">${x}</span>`).join('')}</div>
 <p class="teach">${text}</p>
 ${i===1?'<small>人数变化含掉队等多种减员，不能直接当作牺牲人数。</small>':''}
 <details><summary>近看 · ${v.item}</summary><p>${v.story}</p><p>${v.detail}</p></details>
 ${poem?.length?`<details><summary>沿途诗词</summary>${poem.map(p=>'<h3>'+p.poem+'</h3><p>'+p.lines.join('<br>')+'</p>').join('')}<small>${poemSource}</small></details>`:''}
 <details><summary>史料与影像</summary><p>人物独白和对话为情境演绎。历史背景参阅《中国共产党简史》第三章。</p>
 <p>${source}　${references([['陈昌奉《跟随毛主席长征》',mainSource]])}</p>${filmLink(i)}</details>
 <div class="row"><button class="minor" onclick="${i===4?'openRiver()':'tourMap()'}">${i===4?'看四渡推演':'查看路线'}</button>${mainBtn('继续环视','dlg.close()')}</div>`,true)
 dlg.classList.add('historyPage')
}

const roadLines=[
 '越过三道封锁线，前面就是湘江。','越过老山界，队伍又走到了岔路口。','从湘西转向贵州，一条新路在乌江对岸展开。',
 '走出遵义，前方是赤水河谷。','渡过赤水还不够。金沙江上的船，在哪里？','江水越来越急，大家沿河奔向同一座桥。',
 '河谷渐远，山路越走越高。','翻过雪山，脚下又换成了水和草。','穿过草地，越过腊子口，终于又见到了街市。',
 '有了陕北的消息，山那边就有了方向。','又是十月。离开于都，已经一年了。'
]
function onward(n){
 const v=exhibits360[n]
 if(!inStory||!v||touring.site===v.site||session)return goView(n)
 const prev=touring,i=prev.site
 tourStop()
 encounter?.stop(false)
 const panel=document.createElement('dialog')
 panel.className='onRoad'
 panel.innerHTML=atlas(v.site,true)+`<section><small>${partTitle(v.site)}</small>
 <h2>${chapters[i].place} → ${chapters[v.site].place}</h2>
 <p>${roadLines[i]}</p>${partAt(i)!==partAt(v.site)?`<div class="roadQuestion">${todayPrompts[partAt(i)]}</div>`:''}<button class="minor">抵达${chapters[v.site].place} ›</button></section>`
 document.body.append(panel)
 panel.showModal()
 const leg=panel.querySelector('#leg'),pin=panel.querySelector('#traveler')
 const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 function finish(){
  if(!panel.isConnected)return
  panel.close()
  panel.remove()
  if(touring===prev)goView(n)
 }
 panel.oncancel=e=>{e.preventDefault();finish()}
 panel.querySelector('button').onclick=finish
 function tick(t){
  if(!panel.isConnected)return
  if(touring!==prev){panel.remove();return}
  const progress=reduced?1:Math.max(0,Math.min(1,(t-start-400)/4000))
  const point=leg.getPointAtLength(leg.getTotalLength()*progress)
  leg.style.strokeDashoffset=1-progress
  pin.setAttribute('transform',`translate(${point.x} ${point.y})`)
  if(t-start>=5700)return finish()
  requestAnimationFrame(tick)
 }
 tick(start)
}

const todayPrompts=[
 '第一次离开家时，谁替你收拾了行李？',
 '如果只能向后来的人讲起一个人，你会讲谁？',
 '发现原来的办法行不通，你会怎样向同伴开口？',
 '有人说“我还能走”，你会留意他身上的哪些变化？',
 '走到今天，有哪一双扶过你的手，你一直记得？'
]
const notebookLines=[
 '脚下的桥板，还带着门环。','点过名字，江面上只听见水声。','向贵州走，前面的路变了。',
 '小楼的灯亮了一夜。','草鞋快磨穿了，队伍又渡过赤水。','船刚靠岸，又得划回去。','桥上的人走过，铁索还在晃。',
 '伸出手的时候，风雪还没停。','一只搪瓷缸，几个人分。','一张旧报纸，带来了远方的消息。','醒来时，身上多了一件大衣。','放下两床毯子，又想起于都的门。'
]
const seenSites=new Set(),chapterNotes={}
try{
 for(let i=0;i<12;i++)if(localStorage.getItem('march-seen-'+i))seenSites.add(i)
 for(let k=0;k<5;k++)chapterNotes[k]=localStorage.getItem('march-note-'+k)||''
}catch{}
function rememberPlace(i){
 seenSites.add(i)
 try{localStorage.setItem('march-seen-'+i,'1')}catch{}
}
function openNotebook(k=partAt(touring.site)){
 readingBreak()
 const places=Array.from(seenSites).sort((a,b)=>a-b).filter(i=>partAt(i)===k)
 modal('行军手记　·　'+parts[k],'写给今天',`
 <div class="noteTabs">${parts.map((part,i)=>`<button aria-pressed="${i===k}" onclick="openNotebook(${i})">${part}</button>`).join('')}</div>
 <section class="noteLeaves">${places.map(i=>`<div><small>${chapters[i].date}　${chapters[i].place}</small><p>${notebookLines[i]}</p></div>`).join('')||'这一章还没走到。'}</section>
 ${k===3?'<details><summary>从照护者的角度</summary><p>六盘山上，昌奉掉队后，同行的人回头发现了他。在见习或志愿服务中，谁最容易因为不主动求助而被忽略？</p></details>':''}
 <label for="myNote">${todayPrompts[k]}</label>
 <textarea id="myNote" maxlength="300" rows="2" placeholder="愿意的话，写下一句话"></textarea>
 <div class="row"><small id="savedNote" role="status">手记只保存在本机</small>${mainBtn('返回旅程','dlg.close()')}</div>`,true)
 dlg.classList.add('myBook')
 const field=$('myNote')
 field.value=chapterNotes[k]||''
 field.oninput=()=>{
  chapterNotes[k]=field.value
  try{
   localStorage.setItem('march-note-'+k,field.value)
   $('savedNote').textContent='已保存到本机'
  }catch{$('savedNote').textContent='浏览器未允许保存，仅本次有效'}
 }
}

function rememberJourney(){
 tourStop()
 encounter?.stop(false)
 autoGuide=false
 modal('回望来路','那年，他十九岁。',`
 <div id="retrace">${atlas(1,true)}
 <section><div class="memoryImage"></div>
 <small id="whereThen"></small><p id="whoThen"></p>
 <button class="minor" id="skipRecall" onclick="afterJourney()">走进尾声 ›</button></section></div>`,true)
 dlg.classList.add('finalPage','recall')
 syncScore()
 const panel=$('retrace'),routes=panel.querySelectorAll('.track'),pins=panel.querySelectorAll('.site')
 const leg=panel.querySelector('#leg'),pin=panel.querySelector('#traveler')
 const photo=panel.querySelector('.memoryImage')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const started=performance.now()
 let index=-1
 function drawMemory(t){
  if(!dlg.open||!panel.isConnected)return
  const elapsed=Math.max(0,t-started)/3400
  if(elapsed>=12)return afterJourney()
  const i=Math.floor(elapsed)
  if(i!==index){
   index=i
   routes.forEach((path,j)=>path.classList.toggle('past',j<i))
   pins.forEach((site,j)=>{
    site.classList.toggle('picked',j===i)
    site.classList.toggle('visited',j<=i)
   })
   $('whereThen').textContent=chapters[i].date+'　'+chapters[i].place
   $('whoThen').textContent=notebookLines[i]
   photo.style.backgroundImage='url("'+demoReel[i].preview+'")'
   if(routes[i])leg.setAttribute('d',routes[i].getAttribute('d'))
  }
  const u=i===11?1:reduced?0:Math.min(1,(elapsed-i)*1.1)
  const point=leg.getPointAtLength(u*leg.getTotalLength())
  leg.style.strokeDashoffset=1-u
  pin.setAttribute('transform',`translate(${point.x} ${point.y})`)
  requestAnimationFrame(drawMemory)
 }
 drawMemory(started)
}
function afterJourney(){
 modal('回望来路　·　吴起镇','那年，他十九岁。',`
 <div class="arrival"><span><b>1935 年 10 月</b>中央红军抵达陕北吴起镇</span>
 <span><b>1936 年 10 月</b>红军三大主力会师，长征胜利结束</span></div>
 <div class="keepsake"><p>从于都到陕北，你最想记住谁？</p>
 <button class="minor" id="finalRead" onclick="toggleFinal()">听尾声</button></div>
 <div class="row"><button class="minor" onclick="rememberJourney()">重看路线</button>
 <button class="minor" onclick="openNotebook()">翻手记</button>
 <button class="minor sendThought" onclick="askExit(leaveTour,true)">留下感想</button>
 ${mainBtn('回到封面','leaveTour()')}</div>`,true)
 dlg.classList.add('finalPage','arrivalPage')
 if(narratorOn)playFinal()
 syncScore()
}
