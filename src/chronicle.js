const xiangSources=[
 ['中央党校 · 党史上的今天','https://www.ccps.gov.cn/dssdjt/202403/t20240328_161759.shtml'],
 ['中国军网 · 湘江战役','https://www.81.cn/yljnt_208627/lsda_208656/16478649.html'],
 ['中国军网 · 光华铺阻击战','https://www.81.cn/2021zt/2021-02/04/content_9980784.htm'],
 ['中国军网 · 湘江战役电报','https://www.81.cn/2019zt/2019-07/09/content_9551412.htm'],
 ['新华社 · 陈树湘','https://www.xinhuanet.com/politics/2017-07/09/c_1121289268.htm']
]
const references=(sources=xiangSources)=>sources.map(([title,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>').join('　')
const poemSource='毛泽东《毛泽东诗词集》，中央文献出版社，1996年。'
const contextNotes=[
 ['群众支前','渡河要木料。百姓卸下自家的门板、床板，木匠和船工也赶到江边。木船并排系稳，铺上板材，队伍才能成批过河。'],
 ['生死攸关的五昼夜','从11月27日至12月1日，红军抢渡湘江。过了江的人，靠的是许多没能过江的人。'],
 ['实事求是','湘江战役后，原定去湘西会合的方向已有重兵堵截。通道会议讨论转兵，去向变了，沿路接应的人怎么办？'],
 ['交接哨位','遵义会议期间，陈昌奉是毛泽东身边的警卫员。楼上讨论军事和组织问题，楼下值勤的同志要把每班的任务交代清楚。'],
 ['路线复盘','从土城到太平渡、二郎滩，再经茅台又回到太平渡一带。同一处渡口，红军曾在不同时间通过。'],
 ['分工与责任','主力渡过金沙江需要时间。陈昌奉已经过江，另一岸还有人等待。他记得那间临时办公的石洞连桌子都没有。'],
 ['群众纪律','夺桥部队为后续队伍打开了通路。走过桥，部队要向百姓借宿。群众借出的是自家过日子要用的东西。'],
 ['团结互助','夹金山上又冷又缺氧。一个人的体力有极限，前后的人能不能彼此照应，关系到整支队伍能走多远。'],
 ['共同担险','毛儿盖会议进一步明确北上方针。穿越沼泽和草甸，难找干地，也难补粮。分一缸炒面时，谁最容易被忘记？'],
 ['调查与判断','北去哪里落脚？在哈达铺，报纸为红军了解陕北提供了线索。读错地名，传出去的可能就是另一条消息。'],
 ['战友之情','陈昌奉在回忆中写到，自己在六盘山上昏倒了。一个人走不动的时候，谁带他继续往前？'],
 ['胜利与记忆','中央红军到达吴起镇时，红四方面军仍在长征途中。写信给于都的乡亲，你想讲哪件事，想让他们记住谁？']
]
const campaign={
 1:{name:'血战湘江',steps:[
 {time:'1934.11.27　广西 · 全州至兴安',title:'湘江战役',voice:18,scene:1,fx:1,
 text:'中央红军连破三道封锁线，第四道就在湘江。先头部队已经渡江，携带大批辎重的后续纵队还在赶往渡口。谁来为他们争取时间？',next:'走近阻击战场'},
 {time:'1934.11.28 — 12.01　桂北',title:'谁在掩护渡江？',voice:19,scene:'east',fx:2,
 text:'从11月28日起，红军在新圩、光华铺、脚山铺等地阻击敌军，掩护后续部队渡江。12月1日，战斗进入紧要关头。',quote:'“一日战斗，关系我野战军全部西进”',credit:'12月1日紧急电报节录 · 据中国军网',
 tabs:[['光华铺','在兴安光华铺，红三军团第四师第十团掩护界首渡口。团长沈述清和接替他指挥的师参谋长杜中美先后牺牲。'],['新圩','11月28日，桂军向灌阳新圩发起猛攻。红三军团第五师在这里坚守了三天两夜，为后续部队渡江争取时间。'],['脚山铺','在全州以南，红一军团第一师、第二师与湘军反复争夺阵地，阻止敌军从北面逼近渡口。']],next:'直接看点名'},
 {time:'1934.12.01　湘江西岸',title:'又点了一遍名。',voice:20,scene:'litter',quiet:true,
 text:'过江以后，队伍里开始点名。点到一个名字，没人答应。又叫了一遍，大家都往队尾看。',next:'回望东岸'},
 {time:'战后追记　湘江战役',title:'记住他们的名字',voice:33,scene:'east',quiet:true,
 text:'红五军团第三十四师担负殿后任务。主力过了江，他们却被阻在东岸，突围中几近全军覆没。师长陈树湘负伤被俘，后来在押送途中牺牲。',names:['沈述清','杜中美','陈树湘'],credit:'沈述清、杜中美在光华铺牺牲。陈树湘是红三十四师师长。',next:'翻开人数记录'},
 {time:'长征出发时与湘江战役后　中央红军人数对照',title:'渡江后，还剩多少人？',voice:21,scene:'litter',quiet:true,folio:'lamps',
 text:'从出发时的8.6万余人到湘江战役后的3万余人，减员包括沿途作战伤亡、伤病掉队等。两数之差不能当作湘江一战的牺牲人数。',next:'战后追问'},
 {time:'湘江之后　从牺牲到反思',title:'还按原计划走吗？',voice:32,scene:'dawn',
 text:'拼死掩护，才冲破第四道封锁线。红军内部开始反思此前机械照搬经验、脱离实际的错误。原定北上湘西的路上又有重兵堵截。',question:'中央红军随后选择了哪个方向？',
 answer:1,choices:[['继续北上湘西，争取会合','与红二、红六军团会合是原来的设想。可湘江一战后，队伍已大幅减员，原路又有重兵堵截。继续沿原路前进，可能陷入包围。'],['转向贵州，再定去向','这与后来通道转兵的方向相合。改变原有计划，需要承认判断失误，也要把队伍的实际状况和前方形势放在一起看。']],
 outcome:'红军先翻越老山界。12月12日，通道会议讨论行军方向。12月18日，黎平会议正式决定改变战略方针。对失败原因的反思，延续到了遵义。'}
 ]},
 2:{name:'翻越老山界',steps:[
 {time:'1934年12月　广西 · 老山界',scene:'torches',title:'担架过不去，怎么办？',voice:22,folio:'trail',
 text:'陆定一记下了老山界的夜路。山崖边架着几根圆木，伤病员得下担架。队伍在这里慢了下来。',
 tabs:[['过栈道','战士们把伤病员背在身上，或是扶着他们，一步步挪过湿滑的圆木。'],['等后队','前面的人到了山腰，后面的人还在山脚。顺着火把看下去，哪一段最需要有人回身接应？']]}
 ]},
 3:{name:'遵义会议',steps:[
 {time:'1935.01.15 — 17　贵州 · 遵义',scene:'meeting',title:'小楼里讨论了什么？',voice:23,
 text:'湘江战役后，红军转兵贵州。到了遵义，中共中央政治局召开扩大会议，追问第五次反“围剿”和长征初期失利的原因。',
 tabs:[['总结教训','第五次反“围剿”中，红军与兵力、装备占优势的敌军打阵地战，难以发挥运动战的优势。湘江一战的损失，进一步促使大家反思军事指挥上的错误。'],['调整领导','会议增选毛泽东为中央政治局常委，开始确立以毛泽东同志为主要代表的马克思主义正确路线在党中央的领导地位。']]}
 ]},
 4:{name:'再越娄山关',steps:[
 {time:'1935年2月　川黔滇交界',scene:4,title:'要不要走回头路？',voice:24,
 text:'遵义会议后，红军原想在泸州、宜宾之间北渡长江。土城一战受挫，一渡赤水，到了云南扎西一带。追兵又逼近了，黔北的守军却少了。',question:'一渡赤水后，红军实际上怎样调整了行军方向？',
 answer:1,choices:[['按原定方向，继续争取北渡','北渡原本是为了摆脱围追堵截。可形势变了，继续按原线路行动，会让队伍受到新的牵制。'],['采用运动战，回师黔北','红军作出了这样的选择。回到曾经走过的地方，看似绕远，却与当时的形势变化相适应。']],
 outcome:'2月，中央红军二渡赤水，重返贵州北部。眼前又是娄山关。',next:'回到娄山关'},
 {time:'1935年2月下旬　黔北 · 娄山关',scene:'dawn',title:'通往遵义的山口',voice:25,folio:'pass',hoof:true,
 text:'从桐梓南下，娄山关挡在前面。沿着图中的日期，看红军怎样夺下关口，又怎样守住它。',next:'跟到遵义城下'},
 {time:'1935.02.27 — 28　贵州 · 遵义',scene:'passage',title:'再占遵义',voice:26,
 text:'2月27日，红三军团参谋长邓萍在遵义前线牺牲，年仅二十七岁。次日，红军再次占领遵义。',
 tabs:[['回看山口','25日至26日，红军同黔军反复争夺娄山关。守住关口，后续部队才能继续南下。','pass'],['追记战友','2月27日，红军已逼近遵义城。邓萍在前沿阵地观察敌情时中弹牺牲。','passage']],next:'看四次渡河'},
 {time:'1935年1月至3月　四渡赤水',scene:4,title:'为什么又过这条河？',voice:27,route:true,
 text:'依次点选四次渡河，留意追兵向哪一岸集中。红军怎样利用对方调动兵力的时间，给自己争取行动的余地？'}
 ]},
 9:{name:'哈达铺的报纸',steps:[
 {time:'1935年9月　甘肃 · 哈达铺',scene:'post',title:'旧报纸带来什么消息？',voice:28,
 text:'翻过腊子口，队伍来到哈达铺。报纸上有关陕北红军和根据地的消息，为寻找落脚点提供了线索。',
 tabs:[['核实消息','报纸的出版日期和事情发生的日期可能不同。读一条消息，既要看报头，也要看正文里写的时间和地点。'],['联系处境','长途行军消耗很大。哪里有根据地，哪里有可以相互支援的队伍，关系到下一步往哪里走。']],next:'沿路到榜罗镇'},
 {time:'1935年9月下旬　甘肃 · 榜罗镇',scene:9,title:'在哪里定下落脚点？',voice:29,
 text:'在哈达铺读到陕北的消息后，队伍继续北上。到了榜罗镇，党中央召开会议，确定把长征的落脚点放在陕北。',
 tabs:[['哈达铺','红军从报纸等渠道进一步了解陕北的情况。北上红军在此休整，正式宣布成立陕甘支队。','post'],['榜罗镇','党中央在榜罗镇召开会议，正式确定把长征的落脚点放在陕北。下一段路，队伍要翻越六盘山。']]}
 ]},
 10:{name:'翻越六盘山',steps:[
 {time:'1935.10.07　六盘山（今宁夏境内）',scene:10,title:'昌奉倒在了山路上',voice:30,folio:'sky',
 text:'毛泽东扶起陈昌奉，让曾先基去找卫生员。拖动分界线，看看陈昌奉后来怎样走下了六盘山。',next:'翻过山口'},
 {time:'1935年10月　陕北在望',scene:'geese',title:'山那边还有多远？',voice:31,
 text:'翻过六盘山，陕甘支队继续北上。回想从于都出发的那个夜晚，队伍是怎样一步步走到这里的？',
 tabs:[['回望于都','乡亲们借出门板、床板和木船。木匠和船工连夜架桥，红军主力得以渡过于都河。',0],['再看山路','战友停下脚步，找来卫生员，递来热水。对昌奉来说，能不能走完这几步，关系到能不能跟上队伍。',10],['前往吴起镇','1935年10月19日，中央红军到达陕北吴起镇。此时，红四方面军仍在长征途中。',11]]}
 ]}
}

function studyNotes(i){
 const notes=state.study?.[i]
 if(!notes||!campaign[i])return []
 return campaign[i].steps.flatMap((f,n)=>{
  // Legacy numeric tab indices referred to different content. Keep historical answers only.
  const topic=notes.topics?.[n]??(i===1?notes[n]:undefined)
  const item=f.choices?f.choices[notes[n]]:f.tabs?.[topic]
  const lines=[]
  if(item)lines.push((f.choices?(f.answer===notes[n]?'与史实相符 · ':'与史实不符 · '):'沿途思考 · ')+item[0]+'　'+item[1]+(f.outcome?'　'+f.outcome:''))
  return lines
 })
}

// Each step has a local reading. A standalone visit holds its annotations in memory only.
const stageFilm=document.createElement('dialog')
stageFilm.id='chronicle'
document.body.appendChild(stageFilm)
const lessons=Object.keys(campaign).map(Number)
let lesson=null,fxTimer,fxBus
const frameArt=id=>assets.preview[id]||assets.thumbs[id]||assets[id]
// Optional excerpts are confined to the gallery and the journal.
const excerpts={
 4:['忆秦娥·娄山关','雄关漫道真如铁，而今迈步从头越。'],
 10:['清平乐·六盘山','天高云淡，望断南飞雁。']
}
function extraReading(i){
 if(!excerpts[i])return ''
 const [title,line]=excerpts[i]
 return '<details class="extraReading"><summary>延伸阅读 · 《'+title+'》</summary><p>'+line+'</p><small>节选自'+poemSource+'</small></details>'
}
const riverHistory={
 5:['巧渡金沙江，“巧”在哪里？',[
  ['4月　调动滇军','四渡赤水后，中央红军主力南渡乌江，进逼贵阳。滇军奉命增援，云南境内兵力减少。红军随即西进云南，威逼昆明，转而向北抢渡金沙江。'],
  ['5月3日至9日　皎平渡','先遣部队控制两岸渡口。船工轮班摆渡，部队分批上船。主力渡江进入四川会理地区，摆脱了数十万敌军的围追堵截。'],
  ['5月12日　会理会议','连续迂回行军，有人对指挥提出了疑问。中共中央政治局在会理召开扩大会议，总结遵义会议以来的作战经验，统一认识，明确继续北上的行动方针。']
 ],[['中国军网 · 巧渡金沙江','https://www.81.cn/wh_208594/10016869.html'],['共产党员网 · 会理会议','https://www.12371.cn/2021/05/10/ARTI1620627600579703.shtml']]],
 6:['拿下安顺场，为什么还要夺桥？',[
  ['5月22日　彝海结盟','红军先遣队尊重当地风俗，向沿途群众说明来意。刘伯承和彝族首领小叶丹按当地习俗结盟。在彝族群众引路、护送下，红军顺利通过彝族聚居区。'],
  ['5月24日至25日　强渡大渡河','24日晚，红一团夺取安顺场南岸渡口。次日，17名勇士在船工帮助下，冒着对岸的火力乘船强渡，夺下北岸阵地。'],
  ['5月26日至29日　飞夺泸定桥','水流湍急，船只有限，身后还有追兵。红军分兵沿大渡河两岸向上游急进。29日，红四团22名突击队员攀着铁索冲向对岸，后面的战士跟进铺板，为大部队开辟通路。']
 ],[['彝海结盟','https://www.12371.cn/2021/04/16/VIDE1618529701955641.shtml'],['强渡大渡河','https://www.81.cn/tp_207717/16463016.html'],['飞夺泸定桥','https://www.12371.cn/2021/05/24/VIDE1621818302445676.shtml']]]
}
function riverReview(i){
 if(!riverHistory[i])return ''
 const [title,events,sources]=riverHistory[i]
 return `<details class="marchTimeline riverReview"><summary>${title}</summary><ol>${events.map(([date,text])=>`<li><b>${date}</b>${text}</li>`).join('')}</ol><small>${references(sources)}</small></details>`
}
function marchTimeline(){
 return `<details class="marchTimeline"><summary>1934—1936　各路红军的长征</summary>
 <ol>
 <li><b>1934年7月　北上抗日先遣队</b>日本侵华加剧，民族危机日益深重。红七军团改编为北上抗日先遣队，向闽浙皖赣边区进发。</li>
 <li><b>1934年10月　中央红军出发</b>受“左”倾教条主义错误影响，中央苏区第五次反“围剿”失败。中共中央和中革军委率中央红军主力从赣南、闽西等地出发，开始战略转移。本作从于都河畔讲起。</li>
 <li><b>1934年11月　红二十五军从河南出发</b>红二十五军从罗山出发，转战鄂豫陕，创建了新的根据地。1935年9月，他们先期到达陕北，与红二十六军、红二十七军会合，合编为红十五军团。</li>
 <li><b>1935年3月至6月　从嘉陵江到懋功</b>红四方面军强渡嘉陵江后向西转移。中央红军渡过金沙江和大渡河，翻越夹金山。6月，两军在四川懋功地区会师，两河口会议确定北上方针。</li>
 <li><b>1935年9月至10月　落脚陕北</b>中共中央率红一方面军主力先行北上。俄界会议后，部队突破腊子口，在哈达铺休整时正式宣布成立陕甘支队。随后，党中央在榜罗镇确定落脚陕北。10月19日，陕甘支队抵达吴起镇。</li>
 <li><b>1935年11月至1936年7月　从桑植到甘孜</b>红二、红六军团从湖南桑植等地出发，在四川甘孜与红四方面军会师。此后，红二、红六军团和红三十二军组成红二方面军，同红四方面军一起北上。</li>
 <li><b>1936年10月　会宁与将台堡</b>红一、红四方面军先在甘肃会宁会师。随后，红一、红二方面军在将台堡（今属宁夏西吉）会师。至此，红军三大主力胜利会师，长征胜利结束。</li>
 </ol><small>${references([['共产党员网 · 多视角下看长征','https://www.12371.cn/2021/10/19/ARTI1634643519286309.shtml'],['中国共产党一百年大事记','https://www.12371.cn/2021/06/28/ARTI1624828749818652.shtml']])}</small></details>`
}
function selection(){
 modal('数字展厅　·　独立体验','长征纪事',`${marchTimeline()}<div class="study-grid">${lessons.map((i,n)=>`<button style="--view:url(${frameArt([1,'torches','meeting','passage','post',10][n])})" onclick="chapterFilm(${i},true)"><b>${campaign[i].name}</b><small>${['阻击与渡江','山路上的互助','总结教训，纠正错误','回师黔北','从消息到决策','掉队的战友'][n]}</small></button>`).join('')}</div><p class="footnote">选章体验不计分，不改变行军进度。</p>${Object.keys(excerpts).map(extraReading).join('')}`,true)
}
function chapterFilm(i,practice=false,step=0,reel=false){
 lesson?.unmount?.()
 dlg.close();silence();stopAir()
 lesson={i,practice,reel,n:0,notes:{}}
 if(!openedSound&&navigator.userActivation?.isActive)sound()
 if(!stageFilm.open)stageFilm.showModal()
 showStep(practice?step:0)
}
stageFilm.oncancel=e=>{e.preventDefault();if(lesson?.cancelCrossing)lesson.cancelCrossing();else closeLesson()}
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
 if(!muted){
  readAloud(f.voice)
  sceneSound(f)
 }
}
function showStep(n){
 const {i,practice,notes,reel}=lesson,c=campaign[i],f=c.steps[n]
 const prior=c.steps[lesson.n]
 if(n>lesson.n&&!practice&&prior.choices&&notes[lesson.n]!==prior.answer)return
 if(!f)return closeLesson(true)
 lesson.unmount?.()
 lesson.n=n;syncScore()
 const items=f.tabs||f.choices,selected=f.choices?notes[n]:notes.topics?.[n]
 stageFilm.className=(f.fx?'battle':f.quiet?'hush':'inquiry')+(f.folio?' illustrated':'')
 stageFilm.setAttribute('aria-label',c.name+' · '+f.title)
 stageFilm.innerHTML=`<div class="sceneStill"></div>${f.fx?'<canvas id="sparks" aria-hidden="true"></canvas>':''}
 <div class="chronShade"></div><div class="chronContent">
 <div class="chronHead"><button onclick="closeLesson()">${icon('back')}${reel?'连播':practice?'选章':'全景'}</button><span>${c.name}　${reel?'图解':pad(n+1)+' / '+pad(c.steps.length)}</span><div class="stageTools"><button id="readStep" onclick="stepSound(true)"></button>${fullButton()}</div></div>
 <div class="chronBody" tabindex="-1">
 ${f.folio?'<div class="folioCopy">':''}
 <div class="chronDate">${f.time}</div><h2>${f.title}</h2>
 ${f.quote?'<div class="dispatch">'+f.quote+'</div>':''}
 ${f.names?'<div class="honour">'+f.names.map(s=>'<b>'+s+'</b>').join('')+'</div>':''}
 ${f.credit?'<small>'+f.credit+'</small>':''}
 <p>${f.text}</p>
 ${f.question?'<p class="ask">'+f.question+'</p>':''}
 ${items?`<div class="readType">${f.choices?(practice?'史实判断 · 选一项，看历史记录，可改选':'史实判断 · 选对后继续，可重新选择'):'点选查看详情'}</div><div class="turns ${f.choices?'plans':''}">${items.map(([t],j)=>`<button aria-pressed="false" onclick="stepPick(${j})">${t}</button>`).join('')}</div><div class="unfold" role="status"></div>`:''}
 ${f.folio?folioSources(f.folio)+'</div>'+folioMarkup(f.folio):''}
 ${f.route?riverDiagram():''}
 <div class="chronBottom">${i===1&&n===1&&!reel?'<button class="crossingEntry" onclick="enterCrossing()">随队渡江 · 3D</button>':''}${n&&!reel?'<button onclick="showStep(lesson.n-1)">上一幕</button>':''}<button onclick="stepSound()">▷ 重听</button>
 ${reel?mainBtn('返回连播','closeLesson()'):mainBtn(f.next||(practice?'返回选章':i===1?'留下手记':'回到队伍'),'showStep(lesson.n+1)')}</div>
 <small class="credit">${f.choices?'历史回望 · 不影响生命值':i===1?'史料据中央党校、中国军网、新华社':''}</small>
 </div></div>`
 stageFilm.querySelector('.sceneStill').style.backgroundImage='url('+frameArt(f.scene)+')'
 if(selected!=null)stepPick(selected,false)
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
 if(f.choices)notes[n]=j
 else {notes.topics??={};notes.topics[n]=j}
 stageFilm.querySelectorAll('.turns button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
 const box=stageFilm.querySelector('.unfold')
 const tag=!f.choices?'':j===f.answer?'<strong>选对了 · 与史实相符</strong>':'<strong>与史实不符 · 史实为「'+f.choices[f.answer][0]+'」'+(lesson.practice?'':'，请再选一次')+'</strong>'
 box.innerHTML=tag+description+(f.outcome?'<div><b>历史进程　</b>'+f.outcome+'</div>':'')
 if(scene!==undefined)stageFilm.querySelector('.sceneStill').style.backgroundImage='url('+frameArt(scene)+')'
 stageFilm.querySelector('.cta').disabled=!!f.choices&&!lesson.practice&&j!==f.answer
 if(focus&&box.getBoundingClientRect().bottom>innerHeight-50)box.scrollIntoView({block:'center'})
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
