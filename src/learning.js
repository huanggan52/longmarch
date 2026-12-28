function promptCard(i){
 const c=chapters[i],open=!reasons[i].length
 return `<div class="kind">${open?'任选一项，不计分':'选一项'}</div>
 <p class="questionText">${c.question}</p>
 <div class="choices">${c.options.map(([name],j)=>`<button class="option" onclick="choose(${j})"><b>${'甲乙丙'[j]}</b>${name}</button>`).join('')}</div>
 <details class="support"><summary>了解当时的处境</summary><p>${contextNotes[i][1]}</p></details>`
}
function responseCard(i,pick,journal=false){
 const a=assessment(i,pick),c=chapters[i]
 const [chosen,,story]=c.options[pick]
 if(!journal&&(a.open||a.valid)){
  return `<section class="answerNote ${a.open?'personal':'right'}"><p class="personalNote">${story}</p></section>`
 }
 return `<section class="answerNote ${a.open?'personal':a.valid?'right':'wrong'}">
 ${journal?`<strong>${a.summary}</strong><div>你选了「${chosen}」</div>`:''}
 ${a.open?'':`<p>${a.why}</p>${a.valid?'':`<div class="better"><b>可以试试 · ${'甲乙丙'[a.best]}</b><br>${c.options[a.best][0]}</div>`}`}
 </section>`
}
function reportChoice(i,pick){
 const a=assessment(i,pick)
 return a.summary+'　'+a.why+(!a.open&&!a.valid?'\n更合适的选择 · '+chapters[i].options[a.best][0]+'　'+reasons[i][a.best]:'')
}
function readOnlyComparison(){
 const c=current(),saved=entry()
 modal(c.place+' · 回看这道题','三种做法，各有什么影响？',
 `<p class="questionText">${c.question}</p>${c.options.map(([label],j)=>`<section class="compareItem"><b>${'甲乙丙'[j]}　${label}</b>
 <small>${j===saved.pick?'你的选择　':''}${assessment(state.i,j).valid?'推荐做法':''}</small><p>${reasons[state.i][j]}</p></section>`).join('')}
 <button class="minor" onclick="result()">返回结果</button>`)
}
const lastPage={
 title:'走过长征路，今天的路怎么走？',
 history:'1935年10月19日，中央红军抵达陕北吴起镇，完成长征。其他红军部队仍在途中。',
 message:'于都的乡亲卸下自家的门板，湘江东岸的战士把过江的机会留给别人。湘江一战的惨痛教训促使人们反思。到了遵义，党独立自主地纠正错误，重新寻找前进的方向。',
 question:'今天，发现原来的办法行不通，我们有没有勇气讲出实情、一起改正？看见有人掉队，愿不愿意停下来，扶他一把？',
 line:'坚定理想，实事求是，和人民走在一起。我们怎样回答，长征精神就怎样活在今天。'
}
let finalVoice=null
function stopFinal(){
 if(finalVoice){finalVoice.pause();finalVoice=null}
}
function playFinal(id=34){
 stopFinal();silence()
 const el=$('finalRead')
 if(!el)return
 const a=finalVoice=presenting?demoPlayer:new Audio()
 a.src=assets.audio[id]
 el.textContent='暂停旁白'
 a.onended=()=>{
  if(finalVoice!==a)return
  el.textContent='重听尾声';finalVoice=null
 }
 playSpeech(a).catch(()=>{if(finalVoice===a){finalVoice=null;el.textContent='听尾声'}})
}
function toggleFinal(){
 if(!finalVoice)return playFinal(Number($('finalRead').dataset.voice))
 if(finalVoice.paused){playSpeech(finalVoice).catch(stopFinal);$('finalRead').textContent='暂停旁白'}
 else{finalVoice.pause();$('finalRead').textContent='继续旁白'}
}
function finalPage(kind,read=false){
 const journey=kind==='journey'
 const image=journey?assets.thumbs.letter:assets.thumbs.torches
 const voice=journey?13:34
 const f=lastPage
 modal('尾声　·　从吴起镇到三大主力会师',journey?'放下两床毯子':f.title,`
 <div class="finalImage" style="background-image:linear-gradient(0deg,#11151ed9,transparent),url(${image})">
 <span>1934　—　1936</span><button id="finalRead" data-voice="${voice}" onclick="toggleFinal()">听尾声</button></div>
 ${journey?`<p class="lastMemory">${readings[13]}</p>`:''}
 <p>${f.history}</p>
 <section class="reunion"><b>1936年10月　·　三大主力胜利会师</b><div>红一、红四方面军在甘肃会宁会师。随后，红一、红二方面军在将台堡（今属宁夏）会师。三大主力会师，标志着红军长征胜利结束。长征保存了革命力量，也为北上抗日创造了条件。</div></section>
 ${journey?'':`<p>${f.message}</p>
 <div class="todayQuestion">${f.question}</div>
 <p class="lastLine">${f.line}</p>`}
 ${journey?`<button class="eat" onclick="reflection()">写给一九三四年的你　·　学习报告　→</button>
 <div class="row"><button class="minor" onclick="home()">回到封面</button><button class="minor" onclick="journal()">翻阅手记</button><button class="minor" onclick="rememberJourney()">重看路线</button><button class="minor sendThought" onclick="askExit(home,true)">留下感想</button>${mainBtn('保存手记','download()')}</div>`:
 kind==='reel'?`<div class="row"><button class="minor" onclick="demoExit()">回到封面</button>${mainBtn('重新播放','demoStart()')}</div>`:
 `<div class="row"><button class="minor" onclick="${touring?'leaveTour()':'home()'}">${tourOrigin?'返回行军':'回到封面'}</button>${touring?'<button class="minor" onclick="tourCatalogue()">回看全景</button>':''}${mainBtn('从头再看',touring?'goView(0)':'enterTour(0)')}</div>`}`,true)
 dlg.classList.add('finalPage')
 if(read)playFinal(voice)
 syncScore()
}
dlg.addEventListener('close',()=>{if(!dlg.open)stopFinal()})
