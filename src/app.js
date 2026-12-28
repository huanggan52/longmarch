const icons={
 tune:'M9 17V5L20 3V15M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17M20 15A3 3 0 1 1 14 15A3 3 0 1 1 20 15',
 noTune:'M3 3L21 21M9 17V11M11 5L20 3V13M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17M14 15A3 3 0 0 0 18 18',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 exit:'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21',
 muted:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
 map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
 arrow:'M2 12H22L15 5M22 12L15 19',
 back:'M22 12H2L9 5M2 12L9 19',
 x:'M5 5L19 19M19 5L5 19',
 compass:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM16 7L14 14L7 17L10 10Z',
 view:'M8 4H5Q2 4 2 7V17Q2 20 5 20H8M16 4H19Q22 4 22 7V17Q22 20 19 20H16M6 12Q12 4 18 12Q12 20 6 12ZM12 11V13',
 gyro:'M9 2H15Q17 2 17 4V20Q17 22 15 22H9Q7 22 7 20V4Q7 2 9 2ZM4 9Q0 12 4 15M20 9Q24 12 20 15',
 vr:'M5 5H19Q22 5 22 8V16Q22 19 19 19H16L12 15L8 19H5Q2 19 2 16V8Q2 5 5 5ZM7 11H9M15 11H17',
 heart:'M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z',
 point:'M19 10Q19 15 12 22Q5 15 5 10A7 7 0 1 1 19 10M14 10A2 2 0 1 1 10 10A2 2 0 1 1 14 10',
 pin:'M3 21V3Q7 1 12 3T21 3V14Q17 16 12 14T3 14',
 hand:'M8 11V4A1.6 1.6 0 1 1 11.2 4V10V8Q13 6 14.3 8V11V9Q16 7 17.5 9V12V10Q20 8 21 11V15Q21 19 17 22H10L3 14Q2 11 5 12L8 14Z'
}
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'}
function roundBtn(label,key,act,id=''){return '<button title="'+label+'" aria-label="'+label+'" class="round" onclick="'+act+'" id="'+id+'">'+icon(key)+'</button>'}
const pad=x=>String(x).padStart(2,'0')
const star='<svg class="star" aria-hidden="true" viewBox="0 0 100 96"><path d="M50 1L62 36H99L69 58L81 94L50 72L19 94L31 58L1 36H38Z"/></svg>'
let playing=false,timer,muted=true
function notify(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3100)}
function note(f,time,len,vol){
 if(muted)return
 let o=ac.createOscillator(),g=ac.createGain()
 o.frequency.value=f;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol,time+.13);g.gain.exponentialRampToValueAtTime(.0001,time+len)
 o.connect(g);g.connect(music);o.start(time);o.stop(time+len+.05)
}
function sound(){
 if(!startAudio())return notify('当前浏览器无法播放配乐')
 openedSound=true;muted=!muted
 if(muted){silence();stopAir()}
 else if(!lesson&&!touring&&!presenting&&(playing||run))atmosphere(run?.i??reviewing??state.i)
 syncScore();tools()
}
const key='cz-1934-save-v1'
function blank(){return {i:0,hp:100,log:[],views:{},seen:chapters.map(()=>[]),stage:'walk',started:false,badges:chapters.map(()=>0)}}
let state=blank(),volatile=false
try{
 const s=JSON.parse(localStorage.getItem(key))
 if(s&&s.i>=0&&s.i<12&&s.seen?.length===12&&Array.isArray(s.log)&&s.hp>=0&&s.hp<=100)state=s
}catch{volatile=true}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{if(!volatile)notify('无法保存到浏览器，本次进度仅在当前窗口保留');volatile=true}}
const current=()=>chapters[state.i]
const found=()=>state.seen.flat().length
const entry=()=>state.log[state.i]
const logo='<svg class="logo" viewBox="0 0 60 46" aria-hidden="true"><path stroke="none" fill="#e0432d" d="M31 0L34 9H44L36 15L39 24L31 18L23 24L26 15L18 9H28Z"/><path d="M1 40L16 23L21 29L31 21L52 41M9 40L17 32L21 35L30 27L43 40M40 29L46 23L59 40M1 44H59" stroke-width="2"/></svg>'
function tools(){
 if(presenting)return
 if(touring)return tourBar()
 $('top').innerHTML=(playing?
 '<button class="return" title="回到封面" onclick="askExit(home)">'+icon('back')+'<span>封面</span></button><div class="stat">'+icon('heart')+'<b>'+state.hp+'</b><small>/ 100</small><i><u style="width:'+state.hp+'%"></u></i></div>':
 '<div class="brand">'+logo+'<b>长征行记</b></div>')+
 '<nav>'+(playing?'<button class="kit" onclick="supplies()">行囊</button>'+roundBtn('行军路线','map','route()'):'<button class="gallery" onclick="museum()">展厅</button>')+
 '<button class="source" title="史料与说明" aria-label="史料与说明" onclick="info()">'+icon('book')+'<span>史料与说明</span></button>'+
 roundBtn(muted?'开启声音':'关闭声音',muted?'muted':'audio','sound()')+fullButton()+(playing?'':'<small class="edition">__VERSION__</small>')+'</nav>'
}
function mainBtn(text,fn){return '<button class="cta" onclick="'+fn+'">'+text+icon('arrow')+'</button>'}
function trail(){
 return '<section class="trail" aria-label="行军路线">'+chapters.map((ch,i)=>'<button onclick="route('+i+')" class="'+(i===state.i?'active':i<state.i?'done':'')+'">'+(i===state.i?'<i>'+star+'</i>':'<i></i>')+'<span>'+ch.place+'</span></button>').join('')+'</section>'
}
function home(){
 encounter?.stop(false)
 inStory=false
 loadNo++
 silence();stopAir();$('weather').innerHTML=''
 reviewing=null;dlg.close();playing=false;ready=false;sensor=false;document.body.className='cover';tools();syncScore()
 $('ui').innerHTML='<div class="hero">'+
 '<h1><img alt="重走长征路" src="'+assets.title+'"><em>长征<br>行记</em></h1>'+
 '<div class="byline">浙江中医药大学　林佳静</div><p>那年，我十九岁。</p>'+
 '<div class="actions"><button class="cta character" onclick="embark()">互动行军<small>'+(state.stage==='end'?'查看结局':state.started?'继续行军':'看全景 · 寻迹 · 抉择')+'</small></button><button class="ghost quick" onclick="demoStart()">快速回顾<small>十二站连播</small></button></div>'+
 (state.started?'<div class="resume">'+(state.stage==='end'?'已抵达陕北':'第 '+pad(state.i+1)+' 站 · '+current().place)+'　<button onclick="restart()">重新出发</button></div>':'')+'</div>'+trail()
}
function modal(label,title,content,wide=false){
 stopFinal()
 $('toast').classList.remove('show')
 dlg.className=wide?'wide':''
 dlg.innerHTML=roundBtn('关闭','x','dlg.close()','close')+'<div class="eyebrow">'+star+label+'</div><h2>'+title+'</h2>'+content
 dlg.setAttribute('aria-label',title)
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0;$('close').focus({preventScroll:true})
}
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}})
function info(){
 modal('作品说明','一位警卫员的长征',`
 <p>陈昌奉（1915—1986），江西宁都人。长征时，他是毛泽东的警卫员。红军长征历时两年（1934年10月—1936年10月）。陈昌奉的十二站行程从1934年10月的于都出发，到1935年10月的吴起镇收束。</p>
 <h3>互动行军</h3><p>逐景环视，找到两处线索，再替昌奉做一次选择。用“行囊”里的行军手记回看一路的见闻。</p><details><summary>其他模式与操作</summary><h3>二十七景 · 全景导览</h3><p>点展厅里的全景导览，拖动画面环视，点缩略图切换场景。可以连播，也可以点图中标注细读。另有十二幅寻迹近景，随互动行军逐站展开。导览独立于行军手记。</p><button class="eat" onclick="museum()">进入行军展厅　→</button><h3>从战场到诗词</h3><p>互动行军以陈昌奉的手记为线索。在湘江、通道、遵义、赤水、哈达铺、六盘山配读六章。湘江战役不扣生命值、不评星。诗词按行程配读，场景日期与创作时间分别标注。每章中的个人判断和所读诗句可以在手记中回看。其余十一站可在行囊中选择额外体验，可留下 1 到 3 星的印记，每星可抵消本站 1 点选择损失。自由试玩不计入存档。</p><p>${poemSource} 老山界的行军细节参照陆定一《老山界》。</p><p>${references()}</p><h3>怎样体验</h3><p>快速回顾每站精选一景，自动讲解至尾声，可暂停和选站，不改变行军进度。快速回顾和全景导览可点音符单独开关配乐。</p><p>互动行军每站分三步。先拖动环视，逐景确认。再点“看完，去寻迹”，点亮两处光点。最后研读史实、做抉择，答对才能前进。湘江和吴起镇的手记任选一项。答错可以重答，两处见闻会保留。生命值从100开始，归零可恢复答题前的体力。进度${volatile?'仅在本窗口保留':'自动保存在本浏览器'}。在行军路线中点选地名，查看各站史实和央视网节目。行军转场可暂停或直接抵达，关闭转场会留在当前站。已到达的站点可重温全景。</p>
 <p>支持方向传感器的手机可尝试体感环视。在支持 WebXR 的环境中，头显按钮可进入全景模式。向正前方稍低处看，用头部朝向控制金色准星，对准按钮或线索按手柄选择键。</p>
 </details><h3>史实与创作</h3><p>“史实”栏对应公开史料。作品以陈昌奉的回忆为线索，部分对白、见闻和互动情节经过艺术化创作。</p>
 <p>地图采用 Natural Earth 地形与河流数据。路线图标出沿途主要地点。央视网节目由原网站提供，需联网观看。</p><h3>主要参考</h3><p>陈昌奉《跟随毛主席长征》，<a target="_blank" rel="noopener noreferrer" href="https://www.81.cn/wh_208594/9917604.html">中国军网转载原文 ↗</a>。识字、金沙江搭桌、胡长保牺牲、六盘山受助等情节取材于此。</p>
 <p>历史背景可对照《中国共产党的一百年》第一卷《新民主主义革命时期》和《中国共产党简史》第三章《掀起土地革命的风暴》。</p>
 <details><summary>字体许可 · 马善政</summary><pre>${assets.license}</pre></details>`,true)
}
let reviewing=null
function markers(i){
 return chapters[i].clues.map(([name],j)=>'<button hidden class="spot '+(state.seen[i].includes(j)?'found':'')+'" onclick="clue('+j+')"><i></i><span>'+name+(state.seen[i].includes(j)?' ✓':'')+'</span></button>').join('')
}
function review(i){
 reviewFromGame=reviewing===null?playing:reviewFromGame;reviewing=i;dlg.close();playing=true;document.body.className='game';tools()
 $('ui').innerHTML='<div class="review"><b>'+chapters[i].title+'</b><p>'+narrative(i)+'</p><button class="moreViews" onclick="enterTour(atSite(reviewing)[0].n,true)">本站全景</button><button class="ghost" onclick="finishReview()">结束回看</button></div>'+markers(i)+controls()
 loadScene(i,undefined,assets.trace[i])
}
function finishReview(){
 const i=reviewing;reviewing=null
 if(state.started&&reviewFromGame)play();else home()
 route(i)
}
function restart(){
 modal('新的旅程','从于都重新出发？','<p>当前进度和手记会重置。可以先将这次行军手记保存到本地。</p><div class="row"><button class="minor" onclick="download()">保存手记</button>'+mainBtn('重新出发','state=blank();dlg.close();home();embark()')+'</div>')
}
// Two optional, fictional reflections from the old story. No player or checkpoint changes.
function journalAside(i){
 const scene=i===10?22:i===11?26:null
 if(scene===null||!state.log[i]||(i===state.i&&!['result','end'].includes(state.stage)))return ''
 return '<details class="journalAside"><summary>昌奉的心里话</summary><p>'+assets.thread[scene][0]+'</p></details>'
}
function journal(){
 modal('见闻 '+found()+' / 24','行军手记',state.seen.map((list,i)=>{
 const ch=chapters[i],l=state.log[i]
 return !l&&!list.length&&!state.study?.[i]&&!ensureBadges()[i]?'':'<h3>'+pad(i+1)+'　'+ch.place+' · '+ch.title+'</h3>'+(ensureBadges()[i]?'<div class="medals">'+games[i][0]+'　'+starText(state.badges[i])+'　印记 · '+prizes[i]+'</div>':'')+studyNotes(i).map(t=>'<p class="teach">'+t+'</p>').join('')+list.map(j=>'<p>'+ch.clues[j][0]+'　'+ch.clues[j][1]+'</p>').join('')+(l?responseCard(i,l.pick)+'<p class="choice">'+ch.options[l.pick][2]+'</p>'+journalAside(i)+'<details><summary>回看史实 · '+ch.date+'</summary><p>'+ch.fact+'</p></details>':'')
 }).join('')||'<p>手记还是空的。进入全景，点击光点，把沿途见闻记下来。</p>',true)
 dlg.insertAdjacentHTML('beforeend','<div class="row"><button class="minor" onclick="route()">行军路线</button>'+(Object.values(chapterNotes).some(Boolean)?'<button class="minor" onclick="openNotebook(partAt(state.i))">五章感悟</button>':'')+(state.started?mainBtn('保存手记','download()'):'')+'</div>')
}
function download(){
 let text='重走长征路　｜　我的行军手记\n'
 chapters.forEach((ch,i)=>{
 const l=state.log[i];if(!l&&!state.seen[i].length&&!state.study?.[i]&&!ensureBadges()[i])return
 text+='\n'+ch.date+' · '+ch.place+'　'+ch.title+'\n'+narrative(i)+'\n'
 text+='沿途思考 · '+contextNotes[i].join('　')+'\n'
 studyNotes(i).forEach(t=>text+='研读 · '+t+'\n')
 if(ensureBadges()[i])text+='挑战 · '+games[i][0]+'　'+starText(state.badges[i])+'　印记 · '+prizes[i]+'\n'
 state.seen[i].forEach(j=>text+='见闻 · '+ch.clues[j][1]+'\n')
 if(l)text+='我的选择 · '+ch.options[l.pick][0]+'\n'+reportChoice(i,l.pick)+'\n'+ch.options[l.pick][2]+'\n生命值 '+l.before+' → '+l.after+'\n史实 · '+ch.fact+'\n'
 })
 parts.forEach((part,k)=>{if(chapterNotes[k])text+='\n'+part+' · 写给今天\n'+chapterNotes[k]+'\n'})
 text+='\n个人回望　'+starsCount()+' / 33 星 · 见闻 '+found()+' / 24\n行囊　'+(state.gear||[]).map(n=>equipment[n][0]).join('、')+'\n寄语　'+(state.words||'尚未填写')+'\n参考　陈昌奉《跟随毛主席长征》　'+mainSource+'\n'
 if(state.stage==='end')text+='\n尾声　'+Object.values(lastPage).join('\n')+'\n'
 text+=poemSource+'\n'+xiangSources.map(row=>row.join('　')).join('\n')+'\n'
 const a=document.createElement('a');a.download='重走长征路-行军手记.txt';a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function controls(){
 return '<aside>'+(reviewing!==null?roundBtn('寻迹','map','seek()'):'')+roundBtn('重置视角','compass','resetView()')+(window.DeviceOrientationEvent&&navigator.maxTouchPoints?roundBtn('体感环视','gyro','gyro()','gyro'):'')+(vrOK?roundBtn('头显环视','vr','vr()'):'')+roundBtn('隐藏或显示文字','view','quiet()')+'</aside>'
}
function quiet(){document.body.classList.toggle('quiet')}
function play(){
 reviewing=null;dlg.close();playing=true;document.body.className='game'
 if(!state.gear)state.gear=[0,2];state.started=true;save();tools();draw();walkScene()
 if(!session&&state.stage!=='walk')action()
}
function draw(){
 if(needsViews()){$('ui').innerHTML=stationPanel();return}
 const c=current()
 $('ui').innerHTML=`
 <div class="location"><div>${pad(state.i+1)} <small>/ 12</small>　${c.region} · ${c.place}</div><h2>${c.title}</h2><span>${c.date}</span></div>
 <button class="hint" onclick="resetView()">${icon('hand')}拖动环视 · 点击光点</button>
 ${markers(state.i)}
 ${controls()}
 <div class="narrative"><div class="reading"><div class="speaker">${star}陈昌奉 <small>警卫员</small>${sceneLinks(state.i)}</div><p>${narrative(state.i)}</p></div>
 <div class="task">${stepLine()}<div class="primaryTask">${mainBtn(stepName(),'stationAction()')}</div></div></div>`
 paint()
}
function seek(){
 const index=reviewing??state.i,next=[0,1].find(j=>!state.seen[index].includes(j))
 if(next===undefined)return journal()
 const start=yaw,vertical=pitch,time=performance.now()
 resetView()
 const [,,u,v]=chapters[index].clues[next]
 function move(t){
 const k=matchMedia('(prefers-reduced-motion:reduce)').matches?1:clamp((t-time)/640,0,1)
 const q=k*k*(3-2*k)
 yaw=start+normal(u*rad-start)*q;pitch=vertical+(v*rad-vertical)*q;paint()
 if(k<1)animation=requestAnimationFrame(move)
 }
 move(time)
 const spot=document.querySelectorAll('.spot')[next]
 spot.dataset.prompt=observation[index][next]
 clearTimeout(spot.restoreName)
 spot.restoreName=setTimeout(()=>{delete spot.dataset.prompt},3800)
}
function clue(j){
 const i=reviewing??state.i,c=chapters[i],seen=state.seen[i]
 if(i===state.i&&needsViews())return notify('请先在互动行军中看完本站全景')
 if(!ready)return
 if(!seen.includes(j)){seen.push(j);save();if(reviewing===null)draw();else{const el=document.querySelectorAll('.spot')[j];el.classList.add('found');el.querySelector('span').textContent+=' ✓'}if(ac&&i!==1&&!muted)note(660,ac.currentTime,1,.08)}
 if(reviewing!==null)return modal(c.place+' · 回看见闻',c.clues[j][0],'<p>'+c.clues[j][1]+'</p><button class="minor" onclick="dlg.close()">继续环视</button>')
 modal(c.place+' · 见闻 '+seen.length+'/2',c.clues[j][0],'<p>'+c.clues[j][1]+'</p><div class="row"><button class="minor" onclick="dlg.close()">继续环视</button>'+mainBtn(stepName(),'stationAction()')+'</div>')
}
function action(){
 const c=current()
 if(state.stage==='end')return end()
 if(state.stage!=='walk')return result()
 if(needsViews()||!hasClues(state.i))return draw()
 if(needsReading())return stationAction()
 silence()
 const i=state.i
 modal(c.place+' · 第 '+pad(i+1)+' 站',i===1?'记住他们':i===11?'寄给故乡的信':contextNotes[i][0],promptCard(i))
 dlg.classList.add('decision')
}
function choose(pick){
 if(!canAnswer())return
 const before=state.hp
 const delta=current().options[pick][1]
 const bonus=(state.gear?bagBonus():0)+(state.seen[state.i].length===2?5:0)+(state.badges?.[state.i]||0)
 state.hp=clamp(before+Math.min(0,delta+bonus)+Math.max(0,delta),0,100)
 state.log[state.i]={pick,before,after:state.hp}
 const a=assessment(state.i,pick)
 state.stage=!state.hp?'fail':a.valid||a.open?'result':'retry';save();tools();draw();if(!session)result()
}
function result(){
 const c=current(),e=entry(),delta=e.after-e.before,fail=!state.hp
 const a=assessment(state.i,e.pick),retry=fail||(!a.valid&&!a.open)
 modal(c.place+' · '+(fail?'行军中断':a.open?'个人手记':'选择结果'),fail?'体力耗尽':c.token,
 '<div class="outcomeBody">'+responseCard(state.i,e.pick)+
 (a.open?'':'<div class="health '+(delta<0?'bad':'')+'">'+icon('heart')+' 生命值 '+(delta>0?'+':'')+(delta||'不变')+'　'+state.hp+' / 100</div><div class="hpbar"><i style="--prior:'+e.before+'%;width:'+state.hp+'%"></i></div><button class="explain" onclick="readOnlyComparison()">对照三种做法 →</button>')+
 (a.open?'':'<details class="moreHistory" '+(state.i===5?'open':'')+'><summary>手记与史实 · '+c.date+'</summary>')+
 '<p class="personalNote">'+c.options[e.pick][2]+'</p>'+
 (state.i===1?'<div class="teach">“英雄血染湘江渡，江底尽埋英烈骨。”　——桂北民谣</div>':'')+
 '<div class="fact"><h3>史实　·　'+c.date+'</h3>'+c.fact+'</div>'+filmLink(state.i)+(a.open?'':'</details>')+
 (fail?'<p>重答会恢复到答题前的 '+e.before+' 点生命值。</p>':'')+'</div>'+
 '<div class="row"><button class="minor" onclick="journal()">'+icon('book')+'行军手记</button>'+(retry?mainBtn('重答此题','retryAnswer()'):mainBtn(state.i===11?'写下结语':'前往'+chapters[state.i+1].place,'travel()'))+'</div>')
 dlg.classList.add('outcome')
}
function advance(){
 if(!passed())return
 if(state.i===11){state.stage='end';save();draw();if(!session)end();return}
 state.i++
 state.stage='walk';play()
}
function end(){finalPage('journey',!muted)}
let reviewFromGame=false
$('embers').innerHTML=Array.from({length:28},(_,i)=>'<i style="left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*18+'s;animation-duration:'+(10+Math.random()*10)+'s"></i>').join('')
updateJourney()
home()

// A shared demo link starts a self-contained practice session.
function visitDemo(){
 encounter?.stop(false)
 if(session)return
 if(presenting)demoExit()
 if(touring)leaveTour()
 if(lesson){closeLesson();dlg.close()}
 if(run){stopField();field.close()}
 if(riverBox.open)riverBox.close()
 if(gameWindow.location.hash==='#chishui')return openRiver()
 if(gameWindow.location.hash==='#demo')return demoStart(false)
 const scene=gameWindow.location.hash.match(/^#tour(?:-(\d{1,2}))?$/)
 if(scene&&exhibits360[(scene[1]||1)-1])return enterTour((scene[1]||1)-1)
 if(gameWindow.location.hash==='#ending')return finalPage('demo')
 if(gameWindow.location.hash==='#poetry')return selection()
 const illustrated=folioScenes.find(v=>gameWindow.location.hash==='#'+v.hash)
 if(illustrated)return chapterFilm(illustrated.site,true,illustrated.step)
 if(gameWindow.location.hash==='#xiangjiang-3d'){chapterFilm(1,true,1);return enterCrossing()}
 if(gameWindow.location.hash==='#xiangjiang')return chapterFilm(1,true)
 if(gameWindow.location.hash==='#loushan')return chapterFilm(4,true)
 if(gameWindow.location.hash==='#loushan-4')return chapterFilm(4,true,3)
 const match=gameWindow.location.hash.match(/^#trial-(\d{1,2})$/)
 if(gameWindow.location.hash==='#artifacts')return objects()
 if(gameWindow.location.hash==='#museum')return museum()
 if(gameWindow.location.hash==='#then-now')return compareAt(2)
 if(gameWindow.location.hash==='#class')return classroom(0)
 if(match&&Number(match[1])>=1&&Number(match[1])<=12&&!session)launch(Number(match[1])-1,true)
 else if(gameWindow.location.hash==='#trials'&&!session){if(run){stopField();field.close()}arcade()}
}
visitDemo()
if(typeof location!=='undefined')addEventListener('hashchange',visitDemo)
