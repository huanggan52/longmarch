// Story progress is independent of the optional challenge save.
const parts=['离家','失去','寻路','相扶','抵达']
const partAt=i=>[0,1,1,2,2,2,3,3,3,4,4,4][i]
const partTitle=i=>'第'+'一二三四五'[partAt(i)]+'章 · '+parts[partAt(i)]
let inStory=false,bookmark=0
try{
 const n=Number(localStorage.getItem('march-scene'))
 if(Number.isInteger(n)&&exhibits360[n])bookmark=n
}catch{}
function beginStory(n=bookmark){
 inStory=true
 enterTour(n)
}
function storyScene(v){
 bookmark=v.n
 try{localStorage.setItem('march-scene',v.n)}catch{}
 const s=v.site
 const line=document.querySelector(".guideText p")
 line.className="storyLine"
 line.textContent=assets.brief[v.n].match(/^[^。！？]*[。！？]/)[0]
 const header=document.querySelector('.viewTitle')
 header.querySelector('.viewScene').remove()
 header.querySelector('.viewDate').textContent=chapters[s].place+'　'+(tourDates[v.picture]||chapters[s].date)
 document.querySelector('.tourStamp').outerHTML=`<button class="pathMeter" onclick="tourMap()" aria-label="查看行军路线">
 <span>${partTitle(s)}　${pad(s+1)}/12</span><i>${chapters.map((c,i)=>`<b class="${i===s?'here':i<s?'past':''}"></b>`).join('')}</i></button>`
}
function storyIndex(){
 pauseGuide()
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
 const n=touring.n
 nextTimer=setTimeout(()=>{
  if(tourAudio!==a||touring?.n!==n)return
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
