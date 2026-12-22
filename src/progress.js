// A scene counts only after it has loaded and the reader confirms it.
const viewedCount=(i=state.i)=>state.views?.[i]||0
const currentView=()=>atSite(state.i)[viewedCount()]
const hasClues=i=>[0,1].every(j=>state.seen[i].includes(j))
const needsViews=()=>state.stage==='walk'&&!!currentView()
function phaseIndex(){
 if(state.stage!=='walk')return state.stage==='result'||state.stage==='end'?3:2
 return needsViews()?0:!hasClues(state.i)?1:2
}
function stepLine(){
 const i=state.i,n=phaseIndex(),labels=['看全景','寻迹',reasons[i].length?'做抉择':'写手记']
 const counts=[(viewedCount()+1)+'/'+atSite(i).length,state.seen[i].length+'/2','']
 return '<div class="journeySteps" aria-label="本站进度">'+labels.map((label,k)=>
 `<span class="${n>k?'done':n===k?'now':'locked'}" ${n===k?'aria-current="step"':''}><b>${n>k?'✓':k+1}</b>${label}${n===k?' '+counts[k]:''}</span>`).join('<i></i>')+'</div>'
}
function stepName(){
 if(needsViews())return viewedCount()+1<atSite(state.i).length?'看下一景':'看完，去寻迹'
 if(state.stage==='walk'&&!hasClues(state.i))return '找一找 · '+current().clues[state.seen[state.i].includes(0)?1:0][0]
 if(state.stage==='retry'||state.stage==='fail')return '重新作答'
 if(state.stage==='walk'){
  if(needsReading())return '先读'+campaign[state.i].name
  return reasons[state.i].length?'做抉择':'写手记'
 }
 return {result:'查看结果',end:'查看结局'}[state.stage]
}
function walkScene(){
 const v=needsViews()?currentView():null
 if(v){
  const b=document.querySelector('.primaryTask .cta')
  if(b)b.disabled=true
  silence();stopAir();$('weather').innerHTML=''
  loadScene(v.picture,()=>{
   if(!needsViews()||currentView()!==v||reviewing!==null||touring||!playing)return
   if(b)b.disabled=false
   if(!encounter&&!session&&!muted&&!dlg.open&&!riverBox.open)readAloudGuide(v.n)
  })
 }else{
  loadScene(state.i,undefined,assets.trace[state.i])
  listen(state.i)
 }
}
function readAloudGuide(n){
 if(muted)sound()
 silence()
 const a=rec=speechClip(assets.guide[n])
 a.volume=.91
 a.onended=()=>{
  if(rec!==a||muted||!playing||touring||presenting||!needsViews()||currentView().n!==n||document.querySelector('dialog[open]')||!dialogueStops.has(n))return
  setTimeout(()=>{if(rec===a&&!muted&&playing&&!touring&&!presenting&&needsViews()&&currentView().n===n&&!document.querySelector('dialog[open]'))converse(state.i,false,null,a)},520)
 }
 playSpeech(a).catch(()=>{if(a===rec&&!encounter)notify('点击讲解按钮可重听')})
}
function confirmView(){
 if(!ready||!needsViews()||presenting||touring||reviewing!==null||!playing)return
 state.views??={}
 state.views[state.i]=viewedCount()+1
 save();draw();walkScene()
}
function stationAction(){
 dlg.close()
 if(needsViews())return confirmView()
 if(state.stage==='walk'&&!hasClues(state.i))return seek()
 if(state.stage==='retry'||state.stage==='fail')return retryAnswer()
 if(needsReading())return chapterFilm(state.i)
 action()
}
function retryAnswer(){
 if(!['retry','fail'].includes(state.stage))return
 if(state.stage==='fail')state.hp=entry().before
 state.log.length=state.i
 state.stage='walk';save();tools();draw()
 if(!session)action()
}
function studyComplete(i){
 if(!campaign[i])return true
 const notes=state.study?.[i]
 return !!notes&&campaign[i].steps.every((f,n)=>!f.choices||notes[n]===f.answer)
}
function needsReading(){return state.stage==='walk'&&!studyComplete(state.i)}
function stationReady(){
 return viewedCount()>=atSite(state.i).length&&hasClues(state.i)&&studyComplete(state.i)
}
function canAnswer(){
 return state.stage==='walk'&&stationReady()&&reviewing===null&&!touring&&!presenting
}
function passed(){
 const e=entry()
 if(state.stage!=='result'||!e)return false
 const a=assessment(state.i,e.pick)
 return (a.open||a.valid)&&stationReady()
}
function updateJourney(){
 // Finished stations in earlier editions stay finished. Recheck unfinished results.
 if(!state.views)state.views={}
 for(let i=0;i<state.i;i++)state.views[i]=atSite(i).length
 if(state.stage==='end')state.views[11]=atSite(11).length
 if(state.stage==='result'&&!passed()||['retry','fail'].includes(state.stage)&&!stationReady()){
  if(!state.hp)state.hp=entry()?.before||100
  state.stage='walk';state.log.length=state.i
 }
}
function stationPanel(){
 const i=state.i,v=currentView()
 return `<div class="location"><div>${pad(i+1)} <small>/ 12</small>　${chapters[i].place} · 本站全景</div><h2>${v.title}</h2><span>${tourDates[v.picture]||chapters[i].date}</span></div>
 ${controls()}
 <div class="narrative"><div class="reading"><div class="speaker">${star}${v.place}<div class="extras">${conversationButton(i)}<button onclick="readAloudGuide(${v.n})">▷ 讲解</button></div></div>
 <p>${assets.brief[v.n]}</p></div>
 <div class="task">${stepLine()}<div class="primaryTask">${mainBtn(stepName(),'stationAction()')}</div></div></div>`
}
