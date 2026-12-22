// The public tour does not read or advance the role-play checkpoint.
const exhibits360=assets.tour.map(([site,picture,place,title,pitch,story,item,az,el,detail],n)=>({
 site,picture,place,title,pitch,story,item,az,el,detail,n,
 preview:typeof picture==='number'?assets.preview[picture]:assets.thumbs[picture]
}))
const atSite=i=>exhibits360.filter(v=>v.site===i)
const tourDates={torches:'1934年12月',passage:'1935年2月下旬',east:'1934年11月底至12月初',litter:'1934年12月',letter:'1935年10月 · 回望'}
const tourLabels=['群众支前','湘江战役','翻越老山界与通道转兵','遵义会议','四渡赤水','巧渡金沙江','大渡河畔','雪山行军','穿越草地','北上陕甘','翻越六盘山','抵达陕北']
let touring=null,tourOrigin=null,narratorOn=false,autoGuide=false,nextTimer,tourAudio=null
function enterTour(index=0,fromWalk=false){
 if(session)return
 if(!touring)tourOrigin=fromWalk?(reviewing!==null?'review':'walk'):null
 if(navigator.userActivation?.isActive&&!openedSound)narratorOn=true
 else if(!touring)narratorOn=!muted
 goView(index)
}
function tourStop(){
 if(inStory)encounter?.stop(false)
 clearTimeout(nextTimer)
 if(tourAudio){tourAudio.ontimeupdate=tourAudio.onerror=tourAudio.onended=null;tourAudio.pause();tourAudio=null}
}
function leaveTour(){
 const back=tourOrigin,selected=reviewing
 tourStop();autoGuide=false;touring=null;tourOrigin=null
 dlg.close()
 if(back==='walk')play()
 else if(back==='review')review(selected)
 else home()
}
function tourBar(){
 $('top').innerHTML=`<button class="return" aria-label="离开导览" onclick="tourOrigin?leaveTour():askExit(leaveTour)">${icon('back')}<span>${tourOrigin?'返回行军':'封面'}</span></button>
 <div class="tourStamp">全景导览</div><nav><button class="catalog" onclick="tourCatalogue()">${icon('book')}目录</button>
 ${roundBtn('路线图','map','tourMap()')}${scoreButton()}${fullButton()}</nav>`
}
function guideAudio(){
 tourStop()
 const b=$('tourVoice'),c=$('continuous')
 if(!b)return
 b.innerHTML=icon(narratorOn?'audio':'muted')+(narratorOn?'停止讲解':'听讲解')
 c.textContent=autoGuide?'停止连播':'连续讲解'
 c.setAttribute('aria-pressed',String(autoGuide))
 if(!narratorOn)return syncScore()
 const a=tourAudio=new Audio()
 a.volume=.91
 if(inStory)return playBeats(a,storyBeats(touring.n),finish)
 a.src=assets.guide[touring.n]
 a.onended=finish
 function finish(){
  if(tourAudio!==a)return
  a.ontimeupdate=a.onerror=null
  if(session||document.querySelector('dialog[open]'))return afterTalk()
  const n=touring.n,site=touring.site
  nextTimer=setTimeout(()=>{
   if(tourAudio!==a||touring?.n!==n)return
   if((inStory?storyTalks:dialogueStops).has(n))converse(site,false,afterTalk,a)
   else afterTalk()
  },520)
 }
 function afterTalk(){
  if(tourAudio!==a)return
  if(autoGuide&&touring.n===exhibits360.length-1){
   nextTimer=setTimeout(()=>{if(tourAudio===a&&autoGuide)tourClosePage()},1500)
   b.innerHTML=icon('audio')+'即将进入尾声'
  }else if(autoGuide){
   nextTimer=setTimeout(()=>{if(tourAudio===a&&autoGuide)onward(touring.n+1)},inStory?(touring.n===5?3200:touring.n===3?550:1300):2100)
   b.innerHTML=icon('audio')+'即将转场'
  }else{
   b.innerHTML=icon('audio')+'重听讲解'
   autoGuide=false;c.textContent='连续讲解';c.setAttribute('aria-pressed','false')
  }
 }
 playSpeech(a).catch(()=>{if(tourAudio===a)pauseGuide()})
}
function pauseGuide(){
 autoGuide=false;narratorOn=false;guideAudio()
}
function flipVoice(){
 if(tourAudio&&!tourAudio.ended)return pauseGuide()
 narratorOn=true;guideAudio()
}
function flipGuide(){
 if(inStory&&tourAudio&&!tourAudio.ended){
  autoGuide=!autoGuide
  $('continuous').textContent=autoGuide?'停止连播':'连续讲解'
  $('continuous').setAttribute('aria-pressed',String(autoGuide))
  return
 }
 if(autoGuide)return pauseGuide()
 autoGuide=true;narratorOn=true;guideAudio()
}
function tourThumb(v){
 return `<button class="tourThumb" onclick="goView(${v.n})" aria-current="${touring===v}" aria-label="${v.title}"><img src="${v.preview}" alt=""><span>${v.place}</span></button>`
}
function goView(n){
 const v=exhibits360[n]
 if(!v)return
 dlg.close();tourStop();stopAir();silence()
 const s=v.site,group=atSite(s),last=n===exhibits360.length-1
 touring=v;playing=true;document.body.className='game touring'+(inStory?' story':'')
 $('weather').innerHTML=''
 if(['blizzard','camp',7,10,1,'east'].includes(v.picture))weather(v.picture==='camp'?10:s)
 tourBar()
 $('ui').innerHTML=`
 <section class="viewTitle">
 <div class="viewDate">${tourDates[v.picture]||chapters[s].date}</div>
 <h2>${v.title}</h2>
 <div class="viewScene">${pad(s+1)}　${tourLabels[s]}　/　${v.place}</div>
 </section>
 <button class="spot tourMark" hidden onclick="tourDetails()"><i></i><span>${v.item}</span></button>
 <aside>
 ${roundBtn('重置视角','compass','resetView()')}
 ${window.DeviceOrientationEvent&&navigator.maxTouchPoints?roundBtn('体感环视','gyro','gyro()','gyro'):''}
 ${vrOK?roundBtn('头显环视','vr','vr()'):''}
 ${roundBtn('隐藏或显示文字','view','quiet()')}
 </aside>
 <div class="tourLower">
 <section class="guideText">
 <div class="listenLine"><button id="tourVoice" onclick="flipVoice()"></button><button id="continuous" onclick="flipGuide()"></button><button id="readPanel" onclick="tourDetails()">细读 · ${v.item} ${icon('book')}</button></div>
 <p>${assets.brief[v.n]}</p>
 </section>
 <section class="filmStrip"><div class="viewSet">${group.map(tourThumb).join('')}</div>
 <div class="stepLine"><button onclick="goView(${n-1})" class="prevScene" ${n?'':'disabled'}>${icon('back')} 上一景</button><span>${pad(n+1)} <small>/ ${exhibits360.length}</small></span>
 <button class="nextScene" onclick="${last?'tourClosePage()':'onward('+(n+1)+')'}">${last?'走进尾声':exhibits360[n+1].site===s?'下一景':'前往'+chapters[s+1].place} ${icon('arrow')}</button></div>
 </section></div>
 <div class="tourFoot">拖动环视</div>`
 if(inStory)storyScene(v)
 loadScene(v.picture)
 guideAudio()
}
function tourClosePage(){
 if(inStory)return rememberJourney()
 const voiced=narratorOn
 pauseGuide()
 finalPage('tour',voiced)
}
function tourCatalogue(){
 if(inStory)return storyIndex()
 pauseGuide()
 modal('十二站　·　二十七幅全景','全景目录',`<div class="sceneMenu">${chapters.map((ch,i)=>`<section><h3>${pad(i+1)}　${ch.place}　<small>${tourLabels[i]}</small></h3><div class="viewSet">${atSite(i).map(tourThumb).join('')}</div></section>`).join('')}</div>`,true)
 dlg.classList.add('panMenu')
 dlg.querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'})
}
function tourMap(i=touring.site){
 readingBreak()
 modal('中央红军长征　·　路线示意','沿线看全景',`<div class="atlas-layout"><div>${atlas(i,false,true)}<div class="mapfine">选地名查看各站 · 行程连线不代表实测路径</div></div>
 <div class="profile"><div class="date">${chapters[i].date}</div><h3>${chapters[i].place} · ${tourLabels[i]}</h3><p>${chapters[i].fact}</p>
 <div class="viewSet">${atSite(i).map(tourThumb).join('')}</div></div></div>`,true)
 dlg.classList.add('mapDialog')
}
function tourDetails(){
 readingBreak()
 const v=touring,s=v.site
 const source=s===1?references():v.picture==='torches'?'陆定一《老山界》、中共党史出版社《红军长征史》':
  s===4?references(folios.pass.sources):s===10?references(folios.sky.sources):
  s===5||v.picture===3?references([['陈昌奉《跟随毛主席长征》',mainSource]]):'党史参阅《中国共产党简史》第三章'
 const poem=campaign[s]?.steps.filter(step=>step.poem)
 if(inStory)return historyPage(v,source,poem)
 modal(v.place+'　·　'+(tourDates[v.picture]||chapters[s].date),'细读 · '+v.item,`<p>${v.story}</p><p>${v.detail}</p>
 ${s===1?'<div class="tourNumbers"><b>于都出发　约 8.6 万人</b><i></i><b>湘江战役后　3 万余人</b><i></i></div>':''}
 <div class="teach"><b>放回历史中看　</b>${chapters[s].fact}</div>
 ${poem?.length?`<details><summary>沿途配读　·　毛泽东诗词</summary>${poem.map(p=>'<h3>'+p.poem+'</h3><p>'+p.lines.join('<br>')+'</p>').join('')}<small>${poemSource}</small></details>`:''}
 <p class="footnote">${source}</p>
 ${filmLink(s)}<div class="row"><button class="minor" onclick="tourMap()">路线图</button>${mainBtn('继续环视','dlg.close()')}</div>`,true)
}
function tourPoster(g,text,block,btn){
 const v=touring,n=v.n
 g.fillStyle='#14191dee';g.fillRect(2000,1360,800,302)
 text(v.place+'　·　'+v.title,2028,1402,29,'#ffe0ad')
 block(v.story,1449,28)
 if(n)btn(2025,1576,210,'上一景',()=>goView(n-1))
 if(n+1<exhibits360.length)btn(2250,1576,250,'下一景',()=>goView(n+1))
 btn(2517,1576,244,'退出头显',()=>session.end(),'#464543')
}
addEventListener('keydown',e=>{
 if(!touring||session||dlg.open||riverBox.open)return
 if(e.key==='Escape')leaveTour()
 if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();goView(touring.n+(e.key==='PageDown'?1:-1))}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&touring&&!session)pauseGuide()})
