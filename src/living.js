const equipment=[
 ['草鞋','多走一段','赤水、泸定桥、六盘山，失误时少扣 4 点。',[4,6,10]],
 ['干粮','分给同行人','可在行囊中加餐两次，每次恢复 8 点生命值。',[]],
 ['棉衣','抵御风雪','雪山攀登消耗降低三成，夹金山和草地失误少扣 6 点。',[7,8]],
 ['识字本','随行认字','遵义和哈达铺失误少扣 5 点，拼残报时额外复原两片。',[3,9]]
]
const memories=[
 [0,'河边那盏灯','同行者','浮桥用木板拼接而成。夜里过桥，灯光能帮战士看清板缝和门环。',14],
 [5,'等着过江的人','陈昌奉 · 金沙江','陈昌奉起先忙着烧水。经毛泽东提醒，他找来一块堵洞口的小木板，两人一起把它架成了办公桌。',15],
 [7,'班长的位置','胡长保 · 大渡河之后','胡长保是陈昌奉所在警卫班的班长。行军中遭遇空袭后，卫生员钟福昌赶来救护。班长牺牲后，陈昌奉递上夹被，毛泽东为他盖上。',16],
 [10,'山顶前的几步','曾先基、钟福昌 · 六盘山','陈昌奉因虚弱和寒冷倒下。毛泽东让警卫员曾先基去找卫生员钟福昌。陈昌奉醒来时，身上已穿着毛泽东的皮大衣，曾先基正端着一碗水。',17]
]
const today=[
 [0,'于都贡江沿岸','2017','Ee0703','A_photo_of_yudu_city_beside_the_gong_river.jpg','江岸的房屋变了，河还在。找找两幅画面中的小船，想想当年的百姓怎样帮助人们过河。'],
 [3,'遵义会议会址','2005','小小新手','ZunyiMeeting.jpg','看看实景中二楼的长廊和窗户。'],
 [6,'从西岸看泸定桥','2026','N509FZ','Luding_Bridge_from_the_west_(20260205115349).jpg','照片上有了平整的桥面。今天走过的桥，与当年抢渡时的桥况有什么不同？'],
 [10,'从六盘山纪念馆西眺','2010','董辰兴','六盘山红军长征纪念馆西眺.jpg','顺着山谷找一找远处的路。试着解释，为什么陈昌奉说山顶近在眼前，自己却再也迈不开步？']
]
const mainSource='https://www.81.cn/wh_208594/9917604.html'
const bagBonus=()=>equipment.reduce((s,e,i)=>s+((state.gear||[]).includes(i)&&e[3].includes(state.i)?[4,0,6,5][i]:0),0)
let rec,air,ambTimer,weatherAnim,openingTimer,openedSound=false
function silence(){if(rec){rec.pause();rec=null}}
function readAloud(id){
 silence()
 if(muted)return
 const a=rec=new Audio(assets.audio[id]);a.volume=.86
 playSpeech(a).catch(()=>{if(a===rec)notify('点击旁白按钮播放声音')})
}
function voiceAgain(id){if(muted)sound();readAloud(id)}
function stopAir(){
 clearInterval(ambTimer)
 if(air){air.stop();air=null}
}
function atmosphere(i){
 stopAir();if(muted||!ac)return
 const water=[0,1,4,5,6].includes(i),rain=[2,10].includes(i)
 const buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=buffer.getChannelData(0)
 for(let k=0;k<a.length;k++)a[k]=Math.random()*2-1
 const src=air=ac.createBufferSource(),filter=ac.createBiquadFilter(),p=ac.createStereoPanner(),gain=ac.createGain()
 src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.Q.value=.4;filter.frequency.value=water?840:rain?3200:390
 gain.gain.value=rain?.11:water?.19:i===7?.23:.07
 src.connect(filter);filter.connect(p);p.connect(gain);gain.connect(music);src.start()
 let foot=0
 ambTimer=setInterval(()=>{
  if(document.hidden||muted||!air)return
  const t=ac.currentTime
  p.pan.setTargetAtTime(Math.sin(yaw+t*.18)*.72,t,.26)
  filter.frequency.setTargetAtTime((rain?3000:water?750:400)*(.9+.36*Math.sin(t*1.3)),t,.28)
  if(!run||run.over||run.paused||!([6,7].includes(run.i))||run.i===7&&!run.hold||run.i===6&&!run.s)return
  const thud=ac.createBufferSource(),f=ac.createBiquadFilter(),b=ac.createGain(),pan=ac.createStereoPanner()
  thud.buffer=buffer;f.frequency.value=i===6?380:1370;pan.pan.value=(foot++%2?.48:-.48)
  b.gain.setValueAtTime(.44,t);b.gain.exponentialRampToValueAtTime(.0001,t+.2)
  thud.connect(f);f.connect(b);b.connect(pan);pan.connect(music);thud.start(t);thud.stop(t+.24)
 },460)
}
function weather(i){
 const box=$('weather');box.innerHTML=''
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const mode=i===1?'embers':i===7?'snow':[2,10].includes(i)?'rain':[0,3,9,11].includes(i)?'embers':'mist'
 box.className=mode
 const count=({snow:105,rain:115,embers:22,mist:6})[mode]
 for(let j=0;j<count;j++){
  const flake=document.createElement('i')
  const length=({snow:6,rain:.76,embers:12,mist:31})[mode]*(.6+.9*Math.random())
  flake.style.cssText='left:'+(-5+Math.random()*115)+'%;top:'+(mode==='mist'?30+Math.random()*44:mode==='embers'?92:-5)+'%;animation-duration:'+length+'s;animation-delay:-'+length*Math.random()+'s;opacity:'+(Math.random()*.45+.17)
  box.appendChild(flake)
 }
}
function listen(i){weather(i);atmosphere(i);if(!muted&&state.stage==='walk'&&!session)readAloud(i+1)}
function embark(){
 dlg.close()
 if(muted&&!openedSound)sound()
 if(state.started)return play()
 const marker=$('intro')
 marker.innerHTML=`<div class="introwall" style="--bridge:url(${assets.prologue})"></div>
 <div class="introcopy">
  <div class="introdate">一九三四年十月　·　江西于都</div>
  <div class="identity">
   <h2><span>我叫</span>陈昌奉<em>序章</em></h2>
   <p>江西宁都人，今年十九岁。<br>我是毛主席身边的警卫员。</p>
  </div>
  <div class="departure">
   <p>临走时，我背上了两床毯子。<br>谁能想到，这一走，就是</p>
   <h2>两万五千里</h2>
  </div>
 </div>
 <button onclick="packing()">跳过序章 ${icon('arrow')}</button>`
 marker.showModal();marker.oncancel=e=>{e.preventDefault();packing()}
 syncScore();atmosphere(0);readAloud(0);clearTimeout(openingTimer)
 const voice=rec,copy=marker.querySelector('.introcopy')
 const depart=()=>copy.classList.add('leaving')
 // Keep both titles readable even if speech is muted or cannot start.
 const fallback=setTimeout(()=>{
  if(!voice||voice.error||!voice.currentTime)depart()
 },voice?6700:5250)
 marker.onclose=()=>clearTimeout(fallback)
 if(voice){
  // The two original recordings meet at the pause after “警卫员”.
  voice.ontimeupdate=()=>{
   if(marker.open&&rec===voice&&voice.currentTime>=6.7)depart()
  }
  voice.onended=()=>{
   if(!marker.open||rec!==voice)return
   // Replace the fallback instead of leaving it to reopen the bag mid-march.
   clearTimeout(openingTimer)
   openingTimer=setTimeout(packing,600)
  }
 }
 openingTimer=setTimeout(packing,rec?23000:10500)
}
let picked=[]
function packing(){
 if(!$('intro').open||state.started)return
 clearTimeout(openingTimer);silence();$('intro').close();picked=[]
 modal('警卫员　·　陈昌奉','背包里还剩两个空位',`<p>两床毯子压在肩上，再带点什么？选两件随身物品，一路都用得上。</p><div class="loadout">${equipment.map(([name,s,desc],i)=>`<button onclick="packSelect(${i})" aria-pressed="false"><b>${name}</b><span>${s}</span><small>${desc}</small></button>`).join('')}</div><div class="row"><button class="minor" onclick="beginWith([0,2])">用草鞋和棉衣出发</button>${mainBtn('装进行囊','beginWith(picked)')}</div>`,true)
 dlg.classList.add('packing')
 dlg.querySelector('.cta').disabled=true
}
function packSelect(n){
 if(picked.includes(n))picked=picked.filter(k=>k!==n)
 else {if(picked.length===2)picked.shift();picked.push(n)}
 dlg.querySelectorAll('.loadout button').forEach((b,j)=>b.setAttribute('aria-pressed',String(picked.includes(j))))
 dlg.querySelector('.cta').disabled=picked.length!==2
}
function beginWith(list){
 if(state.started||!dlg.open||!dlg.classList.contains('packing')||list.length!==2)return
 state.gear=[...list];state.food=list.includes(1)?2:0;play()
}
function supplies(){
 if(!state.gear){state.gear=[0,2];save()}
 modal('陈昌奉　·　随身物品','我的行囊',`<div class="bagContents"><div class="loadout">${state.gear.map(i=>`<div><b>${equipment[i][0]}</b><small>${equipment[i][2]}</small></div>`).join('')}</div>
 ${state.gear.includes(1)?`<button class="eat" onclick="eat()" ${!state.food||state.hp===100||state.stage!=='walk'?'disabled':''}>加餐　+8 生命值　剩 ${state.food} 份</button>`:''}
 <p>生命值 ${state.hp} / 100　·　挑战 ${starsCount()} / 33 星</p>
 ${optionalActivity()}</div>
 <div class="companions"><h3>同行的人</h3>${memories.map(([start,title,n],a)=>`<button class="memory" ${state.i<start?'disabled':''} onclick="moment(${a})">${title}　<small>${state.i<start?'抵达'+chapters[start].place+'后解锁':n}</small></button>`).join('')}
 </div><div class="row"><button onclick="journal()">行军手记</button><button onclick="museum()">行军展厅 →</button></div>`,true)
 dlg.classList.add('bagPage')
}
function eat(){
 if(state.food>0&&state.hp<100&&state.stage==='walk'){state.food--;state.hp=Math.min(100,state.hp+8);save();tools();supplies()}
}
// The same content flows vertically or in two columns as the viewport changes.
function exhibit(label,title,media,text,actions){
 modal(label,title,`<div class="exhibitMedia">${media}</div>
 <div class="exhibitText">${text}</div><div class="row">${actions}</div>`,true)
 dlg.classList.add('exhibit')
}
function moment(j){
 const [i,title,who,detail,id]=memories[j]
 exhibit(who,title,
 `<div class="sceneplate" style="background-image:url(${assets.preview[i]})"><button onclick="voiceAgain(${id})">▷　听这段往事</button></div>`,
 `<p>${readings[id]}</p><div class="fact">${detail}</div>
 <div class="footnote">${i?'<a href="'+mainSource+'" target="_blank" rel="noopener noreferrer">查看陈昌奉回忆原文 ↗</a>':''}</div>`,
 `<button onclick="supplies()">查看行囊</button>${mainBtn('继续行军','dlg.close()')}`)
 readAloud(id)
}
function sceneLinks(i){
 const a=memories.findIndex(row=>row[0]===i),b=today.findIndex(row=>row[0]===i)
 return `<div class="extras"><button onclick="voiceAgain(${i+1})">▷ 旁白</button>${a>=0?`<button onclick="moment(${a})">${memories[a][1]}</button>`:''}${b>=0?`<button onclick="compareAt(${b})">今昔对照</button>`:''}</div>`
}
function museum(){
 modal('长征行记 · 数字展厅','沿途见证',`<div class="row resources"><button class="minor guideEntry" onclick="enterTour(0,playing)">全景导览</button><button class="minor routeEntry" onclick="route()">行军路线</button><button class="minor historyEntry" onclick="selection()">长征纪事</button></div>
 <div class="exhibits">${today.map(([i,n,,a],k)=>`<button onclick="compareAt(${k})" style="background-image:linear-gradient(#15121211,#151515d9),url(${assets.now[k]})"><b>${chapters[i].place}</b>今昔对照　↗</button>`).join('')}</div>
 <div class="row"><button class="minor" onclick="objects()">行军物件</button><button class="minor" onclick="lookup()">史料问答</button><button class="minor" onclick="classroom(0)">课堂讨论</button></div>
 <button class="freestyle" onclick="arcade()">附加互动 · 分站体验 →</button><details><summary>创作说明与授权</summary><p>对照照片来自维基共享资源，各图作者、原图与许可在对照页标明。实景照片已缩放并转为 WebP。实时三维使用 Three.js r160。</p><pre>${assets.threelicense}</pre></details>`,true)
 dlg.classList.add('museumPage')
}
function compareAt(k){
 const [i,n,date,author,url,prompt]=today[k],v=k===1?'3.0':'4.0'
 exhibit('今昔对照 · 左右拖动分界线',n,
 `<div class="compare" style="--cut:50%">
 <div class="nowView"><img alt="${n}" src="${assets.now[k]}"><b>${date} 年实景</b></div>
 <div class="pastView"><img alt="长征场景" src="${assets.preview[i]}"><b>长征场景画</b></div>
 <input type="range" min="0" max="100" value="50" aria-label="调整今昔对照" oninput="this.parentElement.style.setProperty('--cut',this.value+'%')"></div>`,
 `<p>${prompt}</p><details class="photoCredit"><summary>摄影 © ${author} · 图片来源与许可</summary>
 两幅图取景角度不同。<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(url)}" target="_blank" rel="noreferrer">原图</a>　<a href="https://creativecommons.org/licenses/by-sa/${v}/" target="_blank" rel="noreferrer">CC BY-SA ${v}</a>，缩放、转码与显示裁切，图片沿用原许可。</details>`,
 `<button onclick="museum()">回到展厅</button>${mainBtn('下一处','compareAt('+((k+1)%today.length)+')')}`)
}
function objects(i=0){
 const exhibits=[
 ['门板','于都乡亲借出门板和床板，木匠把它们铺在并排系好的船上，搭成浮桥。',0,'木板上的铁环'],
 ['背包','陈昌奉回忆，毛泽东的公文包有九个口袋。陈昌奉负责背毯子等行装。',0,'于都河上的浮桥'],
 ['木桌','金沙江边的石洞没有桌子。陈昌奉和毛泽东架起一块木板，让文件有了地方摆放。',5,'石山下的渡口'],
 ['桥索','桥上的铁索连接大渡河两岸。游戏取后续队伍的视角，让你体会高处行走时的紧张。',6,'大渡河上的桥'],
 ['旧报','红军在哈达铺从报纸等渠道进一步获知陕北红军和根据地的情况。',9,'哈达铺街市'],
 ['水缸','六盘山上的一碗水和一件大衣，帮助陈昌奉缓过劲来。游戏把这段记忆改编成了倒水的挑战。',10,'六盘山的雨']
 ]
 const [name,desc,id,caption]=exhibits[i]
 exhibit('物件与故事',name,
 `<div id="modelspace"><div class="sceneplate" style="background-image:url(${assets.preview[id]})"><span>${caption}</span></div></div><label class="spin">拖动旋转　近 <input type="range" id="zoomObject" min="31" max="72" value="47"> 远</label>`,
 `<p>${desc}</p>
 <div class="objects">${exhibits.map(([n],j)=>`<button class="${j===i?'chosen':''}" onclick="objects(${j})" aria-pressed="${j===i}">${n}</button>`).join('')}</div>`,
 `<button onclick="museum()">回到展厅</button><button onclick="route(${id})">查看本站史料 →</button>`)
 try{specimen(i)}catch(e){console.warn('保留场景预览',e.message)}
}
function lookup(){
 modal('本地资料查询　·　不联网','史料问答',`<input class="query" id="query" maxlength="80" placeholder="输入地名、人名或问题，如四渡赤水" oninput="answerQuery(this.value)" aria-label="历史问题"><div id="response"></div><div class="row"><button onclick="museum()">回到展厅</button></div>`,true)
 dlg.classList.add('searchPage')
 answerQuery('');$('query').focus()
}
function answerQuery(q){
 const rows=chapters.map((c,i)=>[c.place+' · '+watchFor[i],answers[i],i,c.fact])
 rows.push(['陈昌奉是谁？','陈昌奉（1915—1986），江西宁都人，长征中担任毛泽东警卫员。游戏主线取材于他的回忆。',-1,'警卫员 身份 主人公'])
 memories.slice(1).forEach(m=>rows.push([m[2],m[3],-1,m[1]]))
 rows.push(['湘江 · 湘江战役后，队伍还剩多少人？',chapters[1].fact,1,'八万六千 8.6万人 牺牲 减员'])
 for(const {site,hash} of folioScenes){
  const {label,stops,sources}=folios[hash]
  for(const [mark,where,copy] of stops){
   const title=label+' · '+(hash==='pass'?'2月'+mark+' ':'')+where
   rows.push([title,copy,site,mark,sources])
  }
 }
 rows.push(['青石嘴战斗发生在哪里？',exhibits360.find(v=>v.picture==='geese').detail,10,'六盘山 青石咀 陕甘支队',folios.sky.sources])
 for(const [i,[title,events,sources]] of Object.entries(riverHistory)){
  for(const [date,copy] of events)rows.push([date,copy,Number(i),title,sources])
 }
 for(const i of lessons)for(const f of campaign[i].steps){
  if(f.tabs&&i===1)for(const [place,copy] of f.tabs)rows.push([place+'阻击战',copy,i,'湘江',xiangSources])
  rows.push([f.title,f.text+(f.outcome||''),i,[f.time,f.names,f.title].join('')])
 }
 const query=q.replace(/[的了呢为什是样么哪谁？?，。\s]/g,'')
 const hits=rows.map(r=>{
 const s=r.slice(0,4).join('')
 let score=0
 for(let j=0;j<query.length;j++){
 if(s.includes(query[j]))score++
 if(j&&s.includes(query.slice(j-1,j+1)))score+=10
 }
 return {r,score}
 }).filter(v=>!query||v.score>=(query.length>1?10:1)).sort((a,b)=>b.score-a.score).slice(0,query?3:5)
 $('response').innerHTML=hits.map(({r:[title,answer,i,,sources]})=>`<details ${query?'open':''}><summary>${title}</summary><p>${answer}</p>${sources?references(sources):i>=0?filmLink(i):'<a href="'+mainSource+'" target="_blank" rel="noreferrer">中国军网 · 陈昌奉回忆原文 ↗</a>'}</details>`).join('')||'<p>资料中未找到对应问题，请试试“湘江”“陈昌奉”或“六盘山”。</p>'
}
function classroom(i){
 exhibit('课堂讨论　·　'+pad(i+1)+' / 12',chapters[i].place,
 `<div class="sceneplate" style="background-image:url(${assets.preview[i]})"></div>`,
 `<h3>${watchFor[i]}</h3><details><summary>讨论后展开参考答案</summary><p>${answers[i]}</p>${filmLink(i)}</details>`,
 `<button onclick="museum()">回到展厅</button><button onclick="classroom(${(i+11)%12})">上一题</button>${mainBtn('下一题','classroom('+((i+1)%12)+')')}`)
}
function reflection(){
 modal('行军回望 · 个人学习记录','写给一九三四年的你',`<p>从于都的门板到六盘山的热水，哪一件事让你停下来想了想？如果把长征精神带回自己的生活，你准备从哪件具体的小事做起？</p>
 <textarea id="myWords" placeholder="亲爱的陈昌奉……" maxlength="480" aria-label="我的寄语"></textarea><div class="footnote">文字只保存在本浏览器，随手记一起导出。</div>
 <div class="fact">走过 ${state.log.length} 站　·　研读 ${Object.keys(state.study||{}).length} 章　·　见闻 ${found()}/24<br>随身物品　${(state.gear||[]).map(n=>equipment[n][0]).join('、')||'未记录'}<br>收集印记　${ensureBadges().map((b,i)=>b?prizes[i]:'').filter(Boolean).join('、')||'尚未收集'}</div>
 <div class="row"><button onclick="end()">返回结局</button>${mainBtn('保存学习报告','download()')}</div>`,true)
 $('myWords').value=state.words||''
 $('myWords').oninput=e=>{state.words=e.target.value;save()}
}
