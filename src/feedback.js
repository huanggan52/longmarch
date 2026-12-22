function askExit(done,reflection=false){
 const box=document.createElement('dialog')
 box.className='exitNote'
 const local=gameWindow.location.hostname==='112.124.104.171'||gameWindow.location.hostname==='127.0.0.1'
 box.innerHTML=`<h2 tabindex="-1">离开前，想说点什么？</h2>
 ${local?'<textarea maxlength="500" aria-label="意见或建议" placeholder="哪一幕让你印象最深？有什么可以改进的地方？"></textarea><small role="status">选填，最多 500 字。请勿填写个人信息。</small>':'<p><a target="_blank" rel="noopener" href="http://112.124.104.171/feedback.html">打开反馈页，提交意见或建议 ↗</a></p>'}
 <div><button class="minor">跳过并退出</button>${local?'<button class="cta">提交并退出</button>':''}</div>`
 if(reflection){
  box.querySelector('h2').textContent='你最想记住谁？为什么？'
  if(local)box.querySelector('textarea').placeholder='选填，提交后交给教学团队。不会附带私人手记。'
 }
 document.body.append(box)
 box.onclose=()=>box.remove()
 box.showModal()
 box.querySelector('h2').focus()
 const exit=()=>{box.close();done()}
 const skip=box.querySelector('.minor')
 skip.onclick=exit
 if(!local)return
 const input=box.querySelector('textarea'),send=box.querySelector('.cta'),msg=box.querySelector('small')
 send.onclick=async()=>{
  const text=input.value.trim()
  if(!text){msg.textContent='请填写建议，或直接跳过。';return}
  send.disabled=skip.disabled=input.disabled=true
  msg.textContent='正在提交…'
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000)
  try{
   const r=await fetch('/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,version:'__VERSION__'}),signal:controller.signal})
   if(r.status!==204)throw Error()
   msg.textContent='已收到，谢谢你的建议！'
   setTimeout(()=>{if(box.open)exit()},750)
  }catch{
   msg.textContent='未确认收到，请重试或跳过。'
   send.disabled=skip.disabled=input.disabled=false
  }finally{clearTimeout(timer)}
 }
}
