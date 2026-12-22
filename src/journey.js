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
