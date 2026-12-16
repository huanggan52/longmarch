// Quick playback uses a representative scene at each stop. It never calls save().
const demoReel=[2,3,7,9,11,12,14,16,18,20,23,25].map(n=>exhibits360[n])
const demoPlayer=new Audio()
let presenting=false,demoIndex=0,demoAudio=null,demoPaused=true,demoReady=false,demoToken=0
function demoStop(){
 demoToken++
 if(demoAudio){demoAudio.onended=demoAudio.onerror=null;demoAudio.pause();demoAudio=null}
}
function demoExit(){
 demoStop();stopFinal();presenting=false;dlg.close()
 if(gameWindow.location.hash==='#demo')gameWindow.history.replaceState(null,'',gameWindow.location.href.split('#')[0])
 home()
}
function demoStart(auto=true){
 tourStop();stopAir();stopFinal();silence();dlg.close()
 presenting=true;playing=true;reviewing=null;demoPaused=!auto
 document.body.className='game touring presentation'
 $('weather').innerHTML=''
 demoScene(0)
}
function demoFolio(){
 const page=folioScenes.find(v=>v.site===demoIndex)
 if(!page||!presenting)return
 demoPause()
 chapterFilm(page.site,true,page.step,true)
}
function demoScene(k){
 if(!presenting||k<0)return
 if(k>=demoReel.length){
  demoStop()
  finalPage('reel',!demoPaused)
  demoPaused=true;demoControls()
  return
 }
 demoStop()
 const v=demoReel[k],plate=folioScenes.find(page=>page.site===k)
 demoIndex=k;demoReady=false
 $('top').innerHTML=`<button class="return" onclick="askExit(demoExit)">${icon('back')}封面</button>
 <div class="tourStamp">快速模式</div><nav><button onclick="demoMenu()">${icon('map')}选站</button>${plate?'<button class="demoFolio" onclick="demoFolio()">图解</button>':''}${scoreButton()}${fullButton()}</nav>`
 $('ui').innerHTML=`<section class="viewTitle"><div class="viewDate">${tourDates[v.picture]||chapters[v.site].date}</div>
 <h2>${v.title}</h2><div class="viewScene">${pad(k+1)} / 12　${chapters[k].place}　·　${tourLabels[k]}</div></section>
 <section class="demoLower"><p>${assets.brief[v.n]}${k===1?'<small>于都出发约 8.6 万人，湘江战役后余 3 万多人。</small>':''}</p>
 <div class="demoTrack">${demoReel.map((el,i)=>`<button class="${i===k?'active':i<k?'past':''}" aria-label="${chapters[i].place}" onclick="demoScene(${i})"><i></i></button>`).join('')}</div>
 <div class="demoControls"><button onclick="demoScene(${k-1})" ${k?'':'disabled'}>${icon('back')}上一站</button><button id="demoPlay" onclick="demoToggle()"></button><button onclick="demoScene(${k+1})">${k===11?'尾声':'下一站'}${icon('arrow')}</button></div></section>`
 loadScene(v.picture,()=>{demoReady=true;demoControls()})
 // Start on the tap itself and reuse this element across stations on mobile.
 if(!demoPaused)demoSpeak()
 demoControls()
}
function demoSpeak(){
 if(!presenting)return
 const token=demoToken,a=demoPlayer
 if(!demoAudio){
  a.src=assets.guide[demoReel[demoIndex].n]
  a.onerror=()=>{
   if(token!==demoToken)return
   demoPaused=true;demoAudio=null;demoControls()
   notify('讲解暂时无法播放，可重试或手动换站')
  }
 }
 demoAudio=a
 a.onended=()=>{if(presenting&&!demoPaused&&token===demoToken){const index=demoIndex;setTimeout(()=>{if(presenting&&!demoPaused&&token===demoToken&&demoIndex===index)converse(index,true,null,a)},520)}}
 playSpeech(a).catch(()=>{if(token===demoToken){demoPaused=true;demoControls();notify('请点播放按钮继续讲解')}})
}
function demoControls(){
 syncScore()
 const button=$('demoPlay')
 if(button){
  button.innerHTML=demoPaused?(demoAudio&&!demoAudio.ended?'▶ 继续播放':'▶ 开始讲解'):'Ⅱ 暂停讲解'
  button.disabled=!demoReady&&demoPaused
 }
}
function demoPause(){
 demoPaused=true;demoAudio?.pause();demoControls()
}
function demoToggle(){
 if(!demoPaused)return demoPause()
 demoPaused=false;demoSpeak();demoControls()
}
function demoMenu(){
 demoPause()
 modal('十二站连播 · 免答题','选择起点',`<div class="demoList">${chapters.map((c,i)=>`<button onclick="dlg.close();demoPaused=false;demoScene(${i})">${pad(i+1)}　${c.place}</button>`).join('')}</div><button class="minor" onclick="dlg.close();demoScene(12)">直接看尾声 →</button>`)
}
document.addEventListener('visibilitychange',()=>{
 if(!presenting||!document.hidden)return
 demoPause()
 if(finalVoice&&!finalVoice.paused)toggleFinal()
})
addEventListener('keydown',e=>{
 if(!presenting||lesson||dlg.open||riverBox.open)return
 if(e.key==='Escape')demoExit()
 else if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();demoScene(demoIndex+(e.key==='PageDown'?1:-1))}
})
