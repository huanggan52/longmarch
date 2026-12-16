const standalone=()=>!!navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches
const activeFull=()=>document.fullscreenElement||document.webkitFullscreenElement
const gameWindow=window.frameElement?.id==='phonePlayer'?parent:window
function fullButton(){
 if(gameWindow!==window)return '<button class="round expand" onclick="askExit(gameWindow.leaveWide)" aria-label="退出横屏" title="退出横屏">'+icon('exit')+'<span>退出</span></button>'
 const label=activeFull()?'退出全屏':standalone()?'全屏模式':'全屏'
 return `<button class="round expand" onclick="full()" title="${label}" aria-label="${label}">${icon(activeFull()?'exit':'full')}<span>${label}</span></button>`
}
function syncScreen(){
 document.querySelectorAll('.expand').forEach(el=>el.outerHTML=fullButton())
 if(ready)sizeScene()
}
function screenHelp(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const embedded=/MicroMessenger|Weibo|XiaoHongShu/i.test(navigator.userAgent)
 const tip=$('screenHelp')
 tip.innerHTML=`<h2>${standalone()?'已在全屏模式中':'怎样全屏观看？'}</h2><p>${standalone()?'当前已从主屏幕或全屏窗口打开。可用系统手势离开应用。':(embedded?'请先从右上角菜单选择在外部浏览器打开。':'')+(ios?'在 Safari 中打开网页，点“分享”，选择“添加到主屏幕”。如果有“作为网页 App 打开”，请打开它。再从主屏幕图标进入，就能隐藏浏览器工具栏。':'当前浏览器没有允许页面全屏。请用 Chrome 或 Edge 打开网页，点右上角“全屏”。也可从浏览器菜单选择“添加到主屏幕”或“安装应用”。')}${location.protocol==='file:'?' 主屏幕模式需要网页版。':''}</p><button class="minor" onclick="this.closest('dialog').close()">知道了</button>`
 tip.showModal()
}
async function full(){
 const root=document.documentElement
 try{
  if(activeFull()){
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  }else{
   const request=root.requestFullscreen||root.webkitRequestFullscreen
   if(!request||standalone()||document.fullscreenEnabled===false&&!root.webkitRequestFullscreen)return screenHelp()
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'})
   else await request.call(root)
  }
 }catch{screenHelp()}
}
document.addEventListener('fullscreenchange',syncScreen)
document.addEventListener('webkitfullscreenchange',syncScreen)
