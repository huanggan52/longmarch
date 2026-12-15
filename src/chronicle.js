// Dates in the captions refer to the march. Verse dates belong to the work as a whole.
const xiangSources=[
 ['中央党校 · 党史上的今天','https://www.ccps.gov.cn/dssdjt/202403/t20240328_161759.shtml'],
 ['中国军网 · 湘江战役','https://www.81.cn/yljnt_208627/lsda_208656/16454315.html'],
 ['新华社 · 陈树湘','https://www.xinhuanet.com/politics/2017-07/09/c_1121289268.htm']
]
const references=(sources=xiangSources)=>sources.map(([title,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>').join('　')
const poemSource='毛泽东《毛泽东诗词集》，中央文献出版社，1996年。按行程配读，场景日期不代表落笔日期。'
const contextNotes=[
 ['群众支前','渡河要木料。百姓卸下自家的门板、床板，木匠和船工也赶到江边。过桥的人越多，脚下的门板就越不能松。'],
 ['生死攸关的五昼夜','从11月27日至12月1日，红军抢渡湘江。过了江的人，靠的是许多没能过江的人。'],
 ['实事求是','湘江战役后，原定去湘西会合的方向已有重兵堵截。通道会议讨论转兵，去向变了，沿路接应的人怎么办？'],
 ['独立自主','从湘江的惨痛教训到遵义的争论，党要靠自己总结经验、纠正错误。对在楼外传话的警卫员来说，第一步就是把不同的声音听准确。'],
 ['运动战','从土城到太平渡、二郎滩，再经茅台又回到太平渡一带。只标一个终点，能看出红军怎样一步步争取主动吗？'],
 ['分工与责任','主力渡过金沙江需要时间。陈昌奉已经过江，另一岸还有人等待。他记得那间临时办公的石洞连桌子都没有。'],
 ['群众纪律','夺桥部队为后续队伍打开了通路。走过桥，部队要向百姓借宿。群众借出的是自家过日子要用的东西。'],
 ['团结互助','夹金山上又冷又缺氧。一个人的体力有极限，前后的人能不能彼此照应，关系到整支队伍能走多远。'],
 ['共同担险','毛儿盖会议进一步明确北上方针。穿越沼泽和草甸，难找干地，也难补粮。分一缸炒面时，谁最容易被忘记？'],
 ['调查与判断','北去哪里落脚？在哈达铺，报纸为红军了解陕北提供了线索。读错地名，传出去的可能就是另一条消息。'],
 ['战友之情','“不到长城非好汉”，可陈昌奉在回忆中写到，自己就在六盘山上昏倒了。一个人走不动的时候，谁带他继续往前？'],
 ['胜利与记忆','到达吴起镇的是中央红军。此时别的红军部队还在长征路上。今天写家书，怎样讲清这一年，怎样记下没有走到这里的人？']
]
const campaign={
 1:{name:'血战湘江',steps:[
 {time:'1934.11.27　广西 · 全州至兴安',title:'湘江战役',voice:18,scene:1,fx:1,
 text:'前三道封锁线已经突破。第四道，就在湘江。先头部队已经渡江，后续纵队带着沉重的辎重，还在赶往渡口。谁来为他们争取时间？',next:'走近阻击战场'},
 {time:'1934.11.28 — 12.01　桂北',title:'渡口还能走多久？',voice:19,scene:'east',fx:2,
 text:'12月1日，战斗到了最激烈的一天。硝烟遮住江面，鲜血染红湘江。两岸的阻击部队仍在为主力抢渡争取时间。',quote:'“一日战斗，关系我野战军全部”',credit:'12月1日紧急电报节录 · 据《中国国防报》',
 tabs:[['光华铺','兴安境内，阵地数次易手。红五师第十团团长沈述清牺牲，接任的杜中美也牺牲了。通往界首渡口的路仍在红军手中。'],['新圩','灌阳境内，11月28日凌晨，红五师遭到桂军猛烈进攻。主力在江边多等一天，阻击部队就要多坚持一天。'],['脚山铺','全州以南，红一军团第一师、第二师反复争夺阵地。有的连队只剩十几人，还在为渡江的队伍坚持。']],next:'随队渡江'},
 {time:'1934.12.01　湘江西岸',title:'又点了一遍名。',voice:20,scene:'litter',quiet:true,
 text:'我听见有人在点名。念到一个名字，等了很久。又念了一遍。江那边，还是没有人回答。',credit:'警卫员视角 · 情境创作',next:'回望东岸'},
 {time:'战后追记　红五军团第三十四师',title:'没能过江的人',voice:33,scene:'east',quiet:true,
 text:'红三十四师担负殿后任务。主力过了江，他们却被阻在东岸，突围中几近全军覆没。师长陈树湘负伤被俘，后来在押送途中牺牲。',names:['沈述清','杜中美','陈树湘'],credit:'谨以这些名字，纪念牺牲的红军将士',next:'翻开人数记录'},
 {time:'从于都到湘江　中央红军人数对照',title:'渡江后，还剩多少人？',voice:21,scene:'litter',quiet:true,folio:'lamps',
 text:'于都出发约8.6万人，湘江战役后只剩3万余人。这段路上，行军和此前的战斗也造成了减员。两数之差不能当作湘江一战的牺牲人数。',next:'战后追问'},
 {time:'湘江之后　从牺牲到反思',title:'还按原计划走吗？',voice:32,scene:'dawn',
 text:'拼死掩护，才冲破第四道封锁线。红军内部开始反思此前机械照搬经验、脱离实际的错误。原定北上湘西的路上又有重兵堵截。',question:'中央红军随后选择了哪个方向？',
 answer:1,choices:[['继续北上湘西，争取会合','与红二、红六军团会合是原来的设想。可湘江一战后，队伍已大幅减员，原路又有重兵堵截。原有目标有意义，走法却需要重新判断。'],['转向贵州，再定去向','这与后来通道转兵的方向相合。改变原有计划，需要承认判断失误，也要把队伍的实际状况和前方形势放在一起看。']],
 outcome:'红军先翻越老山界。12月12日，通道会议讨论行军方向。12月18日，黎平会议正式决定改变战略方针。对失败原因的反思，延续到了遵义。'}
 ]},
 2:{name:'翻越老山界',steps:[
 {time:'1934年12月　翻越老山界',scene:'torches',title:'山有多高？',voice:22,folio:'trail',poem:'十六字令三首 · 其一',year:'1934—1935',
 lines:['山，快马加鞭未下鞍。','惊回首，离天三尺三。'],
 text:'在陆定一的《老山界》里，山路陡得几乎直上直下。抬头一看，火把排到了天上。',question:'湖南民谣唱“人过要低头，马过要下鞍”。词里为什么偏说“未下鞍”？',
 tabs:[['未','民谣里要下鞍，词里偏偏“未下鞍”。一个“未”字，就是要跟这座山较较劲。'],['惊','不是先站在山脚估量它有多高。人已经上来了，回头一看，连自己都吃了一惊。']] }
 ]},
 3:{name:'小楼里的转折',steps:[
 {time:'1935.01.15 — 17　贵州 · 遵义',scene:'meeting',title:'谁来撑住这片天？',voice:23,poem:'十六字令三首 · 其三',year:'1934—1935',
 lines:['山，刺破青天锷未残。','天欲堕，赖以柱其间。'],
 text:'湘江的伤亡，让越来越多人追问行军指挥出了什么问题。遵义会议总结第五次反“围剿”和长征初期的教训，集中解决军事和组织问题。',question:'同一座山，为什么从挡在面前，变成了撑住天空？',
 tabs:[['读“柱”','“柱”在这里是支撑。可以把山读成在危局中挺身而出的人。回想湘江边，是谁为身后的队伍撑住了通路？'],['看转折','遵义会议体现了党独立自主解决中国革命实际问题的能力。敢于正视错误、改变决策，也是危急关头的一种担当。']]}
 ]},
 4:{name:'再越娄山关',steps:[
 {time:'1935年2月　川黔滇交界',scene:4,title:'要不要走回头路？',voice:24,
 text:'遵义会议后，红军原想在泸州、宜宾之间北渡长江。土城一战受挫，一渡赤水，到了云南扎西一带。追兵又逼近了，黔北的守军却少了。',question:'一渡赤水后，红军实际上怎样调整了行军方向？',
 answer:1,choices:[['按原定方向，继续争取北渡','北渡原本是为了摆脱围追堵截。可形势变了，继续按原线路行动，会让队伍受到新的牵制。'],['采用运动战，回师黔北','红军作出了这样的选择。回到曾经走过的地方，看似绕远，却与当时的形势变化相适应。']],
 outcome:'2月，中央红军二渡赤水，重返贵州北部。眼前又是娄山关。',next:'回到娄山关'},
 {time:'1935年2月下旬　黔北 · 娄山关',scene:'dawn',title:'霜晨月',voice:25,folio:'pass',poem:'忆秦娥·娄山关 · 上阕',year:'1935年2月',
 lines:['西风烈，长空雁叫霜晨月。','霜晨月，马蹄声碎，喇叭声咽。'],hoof:true,
 text:'二渡赤水后，红军重返黔北。2月25日至26日，红军在遵义以北的娄山关与黔军激战。词里先让你听见了什么？',tabs:[['碎','一声挨一声，短促而密。一个“碎”字，让看不见的队伍有了急促的脚步。'],['咽','读作 yè。声音像哽在喉头，低沉、断续。霜晨里的紧张，压在这一声里。']],next:'越过雄关'},
 {time:'1935年2月下旬　娄山关至遵义',scene:'passage',title:'从头越',voice:26,poem:'忆秦娥·娄山关 · 下阕',year:'1935年2月',
 lines:['雄关漫道真如铁，而今迈步从头越。','从头越，苍山如海，残阳如血。'],
 text:'从娄山关到遵义城外的老鸦山，战斗还在继续。再占遵义，红军取得长征以来的第一次大胜。回想邓萍牺牲的那一天，读到“残阳如血”，你还能读出怎样的心情？',tabs:[['漫道','“漫道”是“莫说”。关山的险峻没有变，变的是人面对它的口气。'],['从头越','地理上看，这是回头路。放回遵义会议后的处境里读，重新迈步，也有从挫折中再出发的意味。']],next:'再看四次渡河'},
 {time:'1935年1月至3月　四渡赤水',scene:4,title:'山怎么会奔腾？',voice:27,route:true,poem:'十六字令三首 · 其二',year:'1934—1935',
 lines:['山，倒海翻江卷巨澜。','奔腾急，万马战犹酣。'],
 text:'一渡向西，二渡向东。三月，红军又从茅台一带西渡，再从太平渡等处东渡。把四次渡河连起来，才看得见运动战的主动性。',tabs:[['卷','群山本来不动，眼里却翻起了巨浪。一路在群山中穿行，人和山仿佛一起奔跑。'],['酣','“酣”写的是激战正盛。把它和湘江边的点名声放在一起读，更能感到这股精气神来得多么不易。']]}
 ]},
 9:{name:'回望万水千山',steps:[
 {time:'1935年秋　从哈达铺到通渭',scene:'post',title:'真的“只等闲”吗？',voice:28,poem:'七律·长征',year:'1935年10月',
 lines:['红军不怕远征难，万水千山只等闲。','五岭逶迤腾细浪，乌蒙磅礴走泥丸。'],
 text:'通渭流传着毛泽东在联欢会上朗诵《七律·长征》的故事。回想雪坡上换肩的人、草地上分的那一口粮。诗里为什么把山越写越小？',
 tabs:[['细浪','绵延的五岭只像水面的小浪。先把山写得长，再让它缩小。'],['泥丸','磅礴的乌蒙山成了脚下滚动的泥丸。亲自走过险路的人，才知道这份轻松里有多大的力量。']],next:'重看两条江'},
 {time:'行军回望　金沙江与大渡河',scene:5,title:'一暖，一寒',voice:29,poem:'七律·长征',year:'1935年10月',
 lines:['金沙水拍云崖暖，大渡桥横铁索寒。','更喜岷山千里雪，三军过后尽开颜。'],
 text:'点“暖”和“寒”，再看一次走过的两处渡口。最后是“尽开颜”，笑容落在了走过雪山的整支队伍脸上。',
 tabs:[['暖','在金沙江，有限的船只把队伍送往对岸。渡江后摆得下地图的那块木板，你还记得吗？“暖”里可以读出脱险的喜悦。',5],['寒','在大渡河，夺桥的人先走过险境，后续队伍才有通路。“寒”把桥上的危险留在了胜利的记忆里。',6]]}
 ]},
 10:{name:'六盘山上',steps:[
 {time:'1935.10.07　宁夏 · 六盘山',scene:10,title:'回头，向南望',voice:30,folio:'sky',poem:'清平乐·六盘山 · 上阕',year:'1935年10月',
 lines:['天高云淡，望断南飞雁。','不到长城非好汉，屈指行程二万。'],
 text:'10月7日，陕甘支队翻越六盘山。这是中央红军抵达陕北前的最后一座高山。陈昌奉冷得昏倒了，词里却写“天高云淡”。两种记述矛盾吗？',tabs:[['望断','一直望到看不见。循着雁阵南去的方向，你会想到于都送行的百姓，还是还在路上的同志？'],['二万','屈指一算，走过的路已有两万里。“长城”可以寄托北上抗日的志向，不能把这句诗当作此地到长城的里程表。']],next:'向北看'},
 {time:'1935年10月　陕北在望',scene:'geese',title:'为什么以问句收尾？',voice:31,poem:'清平乐·六盘山 · 下阕',year:'1935年10月',
 lines:['六盘山上高峰，红旗漫卷西风。','今日长缨在手，何时缚住苍龙？'],
 text:'六盘山下，红军在青石嘴战斗中缴获战马百余匹。陕北就在前方，词却停在“何时”。想一想，走到陕北以后，还要面对什么？',tabs:[['今日','从湘江的被动，到四渡赤水逐步争取主动。回看这一年，“在手”两字里多了一份把握。'],['何时','中央红军即将抵达陕北，北上抗日的任务还在前面。这一问，把视线从已经走过的二万里引向了将来。'],['两年后','1937年9月，八路军第一一五师在山西取得平型关大捷。把后来的抗战史与这首词对读，可以追问北上与抗日的联系。平型关大捷发生在这首词写成之后。']]}
 ]}
}

// Each step has a local reading. A standalone visit holds its annotations in memory only.
const stageFilm=document.createElement('dialog')
stageFilm.id='chronicle'
document.body.appendChild(stageFilm)
const lessons=Object.keys(campaign).map(Number)
let lesson=null,fxTimer,fxBus
const frameArt=id=>assets.preview[id]||assets.thumbs[id]||assets[id]
function selection(){
 modal('选章研读　·　独立体验','诗词里的长征',`<div class="study-grid">${lessons.map((i,n)=>`<button style="--view:url(${frameArt(['1','dawn',3,'pass',5,10][n])})" onclick="chapterFilm(${i},true)"><b>${campaign[i].name}</b><small>${['五昼夜 · 灯火对照','十六字令 · 循光登山','十六字令 · 其三','忆秦娥 · 战役五日','七律 · 长征','清平乐 · 风雨对读'][n]}</small></button>`).join('')}</div><p class="footnote">沿行军路线配读。战役推演和诗词赏析不计分，不改主线存档。<br>${poemSource}</p>`,true)
}
function chapterFilm(i,practice=false,step=0,reel=false){
 lesson?.unmount?.()
 dlg.close();silence();stopAir()
 lesson={i,practice,reel,n:0,notes:{}}
 if(!openedSound&&navigator.userActivation?.isActive)sound()
 if(!stageFilm.open)stageFilm.showModal()
 showStep(practice?step:0)
}
stageFilm.oncancel=e=>{e.preventDefault();closeLesson()}
function closeLesson(done=false){
 const {i,practice,notes,reel}=lesson
 if(done&&!practice&&campaign[i].steps.some((f,n)=>f.choices&&notes[n]!==f.answer))return
 lesson.unmount?.();stopSceneSound();silence();stageFilm.close();stageFilm.innerHTML='';lesson=null;syncScore()
 if(reel)return demoControls()
 if(playing)atmosphere(state.i)
 if(!practice&&done){
  state.study??={};state.study[i]=notes;save();draw();action()
 }else if(practice)selection()
}
function stepSound(toggle=false){
 lesson.stopReading?.()
 if(toggle||muted)sound()
 stopSceneSound()
 $('readStep').innerHTML=icon(muted?'muted':'audio')+(muted?'开启声音':'静音')
 const f=campaign[lesson.i].steps[lesson.n]
 if(!muted){readAloud(f.voice);sceneSound(f)}
}
function showStep(n){
 const {i,practice,notes,reel}=lesson,c=campaign[i],f=c.steps[n]
 const prior=c.steps[lesson.n]
 if(n>lesson.n&&!practice&&prior.choices&&notes[lesson.n]!==prior.answer)return
 if(!f)return closeLesson(true)
 lesson.unmount?.()
 lesson.n=n;syncScore()
 const items=f.tabs||f.choices,selected=notes[n]??(f.tabs?0:null)
 stageFilm.className=(f.fx?'battle':f.quiet?'hush':f.poem?'readingVerse':'inquiry')+(f.folio?' illustrated':'')
 stageFilm.setAttribute('aria-label',c.name+' · '+f.title)
 stageFilm.innerHTML=`<div class="sceneStill"></div>${f.fx?'<canvas id="sparks" aria-hidden="true"></canvas>':''}
 <div class="chronShade"></div><div class="chronContent">
 <div class="chronHead"><button onclick="closeLesson()">${icon('back')}${reel?'连播':practice?'选章':'全景'}</button><span>${c.name}　${reel?'图解':pad(n+1)+' / '+pad(c.steps.length)}</span><div class="stageTools"><button id="readStep" onclick="stepSound(true)"></button>${fullButton()}</div></div>
 <div class="chronBody" tabindex="-1">
 ${f.folio?'<div class="folioCopy">':''}
 <div class="chronDate">${f.time}</div><h2>${f.title}</h2>
 ${f.poem?`<div class="verse"><div>毛泽东　${f.poem}　<small>${f.year}</small></div>${f.lines.map(s=>'<b>'+s+'</b>').join('')}</div>`:''}
 ${f.quote?'<div class="dispatch">'+f.quote+'</div>':''}
 ${f.names?'<div class="honour">'+f.names.map(s=>'<b>'+s+'</b>').join('')+'</div>':''}
 ${f.credit?'<small>'+f.credit+'</small>':''}
 <p>${f.text}</p>
 ${f.question?'<p class="ask">'+f.question+'</p>':''}
 ${items?`<div class="readType">${f.choices?(practice?'史实判断 · 选一项，看历史记录，可改选':'史实判断 · 选对后继续，可重新选择'):'点按关键词读赏析 · 没有标准答案'}</div><div class="turns ${f.choices?'plans':''}">${items.map(([t],j)=>`<button aria-pressed="false" onclick="stepPick(${j})">${t}</button>`).join('')}</div><div class="unfold" role="status"></div>`:''}
 ${f.folio?folioSources(f.folio)+'</div>'+folioMarkup(f.folio):''}
 ${f.route?riverDiagram():''}
 <div class="chronBottom">${n&&!reel?'<button onclick="showStep(lesson.n-1)">上一幕</button>':''}<button onclick="stepSound()">▷ 重听</button>
 ${reel?mainBtn('返回连播','closeLesson()'):mainBtn(f.next||(practice?'返回选章':i===1?'留下手记':'回到队伍'),'showStep(lesson.n+1)')}</div>
 <small class="credit">${f.poem?'沿途配读 · 赏析供讨论，配景不指创作地点':f.choices?'历史回望 · 不影响生命值':i===1?'史料据中央党校、中国军网、新华社 · 画面及声音为创作示意':''}</small>
 </div></div>`
 stageFilm.querySelector('.sceneStill').style.backgroundImage='url('+frameArt(f.scene)+')'
 if(selected!==null)stepPick(selected,false)
 else if(f.choices)stageFilm.querySelector('.cta').disabled=true
 stageFilm.scrollTop=0
 stageFilm.querySelector('.chronBody').focus({preventScroll:true})
 stopSceneSound();silence()
 $('readStep').innerHTML=icon(muted?'muted':'audio')+(muted?'开启声音':'静音')
 if(!muted)stepSound()
 if(f.folio)mountFolio(f.folio)
 if(f.route)crossing(0)
 if(f.fx)sceneEffects(f.fx)
}
function stepPick(j,focus=true){
 const {i,n,notes}=lesson,f=campaign[i].steps[n]
 const [,description,scene]=(f.tabs||f.choices)[j]
 notes[n]=j
 stageFilm.querySelectorAll('.turns button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
 const box=stageFilm.querySelector('.unfold')
 const tag=!f.choices?'':j===f.answer?'<strong>选对了 · 与史实相符</strong>':'<strong>与史实不符 · 历史上选择了「'+f.choices[f.answer][0]+'」'+(lesson.practice?'':'，请再选一次')+'</strong>'
 box.innerHTML=tag+description+(f.outcome?'<div><b>历史进程　</b>'+f.outcome+'</div>':'')
 if(scene!==undefined)stageFilm.querySelector('.sceneStill').style.backgroundImage='url('+frameArt(scene)+')'
 stageFilm.querySelector('.cta').disabled=!!f.choices&&!lesson.practice&&j!==f.answer
 if(focus&&box.getBoundingClientRect().bottom>innerHeight-50)box.scrollIntoView({block:'center'})
}
function studyNotes(i){
 const notes=state.study?.[i]
 if(!notes||!campaign[i])return []
 return campaign[i].steps.flatMap((f,n)=>{
  const item=(f.tabs||f.choices)?.[notes[n]]
  const lines=f.poem?[f.poem+'　'+f.lines.join('')]:[]
  if(item)lines.push((f.choices?(f.answer===notes[n]?'与史实相符 · ':'与史实不符 · '):'读到这里 · ')+item[0]+'　'+item[1]+(f.outcome?'　'+f.outcome:''))
  return lines
 })
}
function stopSceneSound(){
 clearInterval(fxTimer)
 if(fxBus){fxBus.disconnect();fxBus=null}
}
// Low, irregular distant impacts give way to silence at roll call.
function sceneSound(f){
 if(!ac||muted||(!f.fx&&!f.hoof))return
 const bus=fxBus=ac.createGain();bus.connect(music)
 const wave=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=wave.getChannelData(0)
 for(let k=0;k<a.length;k++)a[k]=Math.random()*2-1
 function strike(delay,length,hz,vol){
  const t=ac.currentTime+delay,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner()
  filter.frequency.value=hz;filter.Q.value=2;src.buffer=wave;pan.pan.value=Math.random()*1.6-.8
  src.connect(filter);filter.connect(g);g.connect(pan);pan.connect(bus)
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+length)
  src.start(t);src.stop(t+length+.01)
 }
 function cluster(){
  if(document.hidden||muted)return
  if(f.hoof){for(const d of [0,.13,.24,.42])strike(d,.12,380,.48);return}
  const t=Math.random()*.44
  strike(t,1.8,165,1.05);strike(t,.36,750,.42)
  if(f.fx===2)strike(t+.43,1.32,220,.94)
 }
 cluster();fxTimer=setInterval(cluster,f.hoof?820:f.fx===2?1830:3210)
}
function sceneEffects(level){
 const canvas=$('sparks'),g=canvas.getContext('2d')
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const motes=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()])
 let last=0
 function renderFx(t){
  if(!canvas.isConnected)return
  requestAnimationFrame(renderFx)
  if(t-last<32||document.hidden)return
  last=t
  if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
  const w=canvas.width,h=canvas.height,mid=w<=700?h*.17:h*.5
  g.clearRect(0,0,w,h)
  for(const [x,y,k] of motes){
   const p=(y+t*.00013*(.4+k))%1
   g.globalAlpha=(1-p)*.94
   g.fillStyle=k>.3?'#ffc06a':'#ff5521'
   g.fillRect((x+.15*p+.008*Math.sin(12*p+y*8))%1*w,mid+h*(.06-p*.52),1+2*k,1+4*k)
  }
  for(let j=0;j<level+1;j++){
   const z=(t/(level===2?3800:5400)+j*.39)%1
   const x=[.65,.9,.48][j]*w,y=mid+.023*h,r=w*.21*(.7+z)
   g.globalAlpha=.65*Math.exp(-7*z)
   glow(g,x,y,r,'#ff772e')
   g.globalAlpha=.6*Math.sin(Math.PI*z)
   for(let k=0;k<5;k++)glow(g,x+w*(z*.08+.03*Math.cos(k+j)),y-h*(z*.21+k*.024),r*.65,'#211c20')
  }
 }
 requestAnimationFrame(renderFx)
}

function riverDiagram(){
 return `<div class="crossings"><div class="crossTabs">
 ${riverLegs.map((leg,k)=>`<button onclick="crossing(${k})" aria-label="${leg.title}"><b>${k%2?'→':'←'}</b>${leg.title.slice(0,2)}</button>`).join('')}</div>
 <button class="riverPreview" aria-label="放大所选渡次的地图" onclick="openRiver(lesson.crossing)"></button>
 <div class="crossNote" aria-live="polite"></div>
 <button class="riverEntry enlargeRiver" aria-haspopup="dialog" aria-controls="riverMap" onclick="openRiver(lesson.crossing)">
 ${icon('map')}放大地图<span>看追兵动向</span>${icon('full')}</button></div>`
}
function crossing(k){
 lesson.crossing=k
 const panel=stageFilm.querySelector('.crossings'),preview=panel.querySelector('.riverPreview')
 panel.querySelectorAll('.crossTabs button').forEach((el,j)=>el.setAttribute('aria-pressed',String(k===j)))
 preview.innerHTML=riverCanvas(k,true)
 for(const [path,head] of [['.redLeg','.redHead'],['.pursuit','.blueHead']]){
  const line=preview.querySelector(path)
  riverArrow(line,preview.querySelector(head),line.getTotalLength())
 }
 const leg=riverLegs[k]
 panel.querySelector('.crossNote').textContent=leg.title.slice(0,2)+'　'+leg.date+'　'+leg.summary
}
