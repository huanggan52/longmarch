// A separate viewport keeps canvas coordinates, native dialogs and CSS media
// queries aligned when the browser doesn't support orientation locking.
function setupLandscape(template){
 const gate=document.createElement('section')
 gate.id='phoneGate'
 gate.innerHTML=`<small class="edition">__VERSION__</small><div class="gateCopy">
  <div class="years">1934　★　1935</div>
  <img alt="重走长征路" src="__title__">
  <div class="byline">浙江中医药大学　林佳静</div><p>请横拿手机，点击下方按钮</p>
  <button class="cta" type="button">
   <svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="6" width="24" height="16" rx="3"/><path d="M21 12v4"/></svg>
   全屏进入（横屏）
  </button></div>`
 document.body.append(gate)
 const frame=document.createElement('iframe')
 frame.name='longmarch-player'
 frame.title=document.title
 frame.allowFullscreen=true
 frame.id='phonePlayer'
 let entered=false,loaded=false
 function layout(){
  const w=innerWidth,h=innerHeight,rotate=h>w
  frame.style.width=(rotate?h:w)+'px'
  frame.style.height=(rotate?w:h)+'px'
  frame.style.transform=rotate?'translateX('+w+'px) rotate(90deg)':'none'
  if(!loaded)return
  const style=frame.contentDocument.documentElement.style
  for(const [i,key] of ['T','R','B','L'].entries()){
   const edge=['T','R','B','L'][(i+Number(rotate))%4]
   style.setProperty('--safe'+key,getComputedStyle(document.documentElement).getPropertyValue('--safe'+edge))
  }
 }
 frame.onload=()=>{loaded=true;layout()}
 addEventListener('resize',layout)
 addEventListener('hashchange',()=>frame.contentWindow?.visitDemo?.())
 window.leaveWide=async()=>{
  entered=false
  button.innerHTML=initialButton
  prompt.textContent=initialPrompt
  button.onclick=start
  retry.hidden=true
  frame.remove()
  loaded=false
  gate.hidden=false
  try{screen.orientation.unlock()}catch{}
  try{await (document.exitFullscreen||document.webkitExitFullscreen)?.call(document)}catch{}
 }
 const button=gate.querySelector('button')
 const initialButton=button.innerHTML, prompt=gate.querySelector("p"), initialPrompt=prompt.textContent
 const retry=document.createElement('button')
 retry.className='minor'
 retry.textContent='重试全屏'
 retry.hidden=true
 button.after(retry)
 const isFull=()=>document.fullscreenElement||document.webkitFullscreenElement||matchMedia('(display-mode: fullscreen)').matches
 async function requestWide(){
  const root=document.documentElement
  if(isFull()||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return true
  try{
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'})
   else if(root.webkitRequestFullscreen){
    await root.webkitRequestFullscreen()
    if(!isFull())await new Promise(resolve=>setTimeout(resolve,400))
   }
  }catch{}
  return !!isFull()
 }
 async function start(){
  button.disabled=retry.disabled=true
  const ok=await requestWide()
  button.disabled=retry.disabled=false
  if(ok)return enter()
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)
  gate.querySelector('p').textContent=/MicroMessenger/i.test(navigator.userAgent)?'微信未开启全屏。点右上角「···」选择「在浏览器打开」。':'未进入全屏。'+(ios?'请用 Safari 分享到主屏幕，再从图标启动。':'请用 Chrome 打开，或重试全屏。')
  button.textContent='仅横屏进入'
  button.onclick=enter
  retry.hidden=false
 }
 button.onclick=retry.onclick=start
 let current='__VERSION__'
 let gameHTML
 async function enter(){
  button.disabled=retry.disabled=true
  prompt.textContent='正在检查版本…'
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  async function fresh(path){
   const response=await fetch(path+'?t='+Date.now(),{cache:'no-store',signal:controller.signal})
   if(!response.ok)throw Error()
   return response.text()
  }
  try{
   const version=(await fresh('version.txt')).trim()
   if(!/^v[0-9]+[.][0-9]+$/.test(version))throw Error()
   if(version!==current){
    prompt.textContent='正在加载 '+version+'…'
    const html=await fresh('game.html')
    if(!html.includes('class="edition">'+version+'<'))throw Error()
    gameHTML=html
    current=version
    gate.querySelector('.edition').textContent=current
   }
  }catch{
   prompt.textContent='无法确认最新版本，请检查网络后重试。'
   return
  }finally{
   clearTimeout(timer)
   button.disabled=retry.disabled=false
  }
  entered=true
  gate.hidden=true
  frame.hidden=false
  layout()
  if(!frame.isConnected){
   frame.srcdoc=gameHTML||'<!DOCTYPE html><html lang="zh-CN"><head>'+document.head.innerHTML+'</head><body>'+template.innerHTML+'</body></html>'
   document.body.append(frame)
  }
  if(entered)try{await screen.orientation.lock('landscape')}catch{}
 }
}
if(document.getElementById('phoneGame'))setupLandscape(document.getElementById('phoneGame'))
