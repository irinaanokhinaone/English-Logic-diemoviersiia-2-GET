(()=>{
 const script=document.currentScript
 const url=new URL('./',script.src)
 const id=script.dataset.lesson
 url.searchParams.set('lesson',id)
 url.searchParams.set('view','emotion1')
 let dialog
 function open(e){
  if(e.ctrlKey||e.metaKey||e.shiftKey||!window.HTMLDialogElement)return
  e.preventDefault()
  if(dialog)return
  document.dispatchEvent(new Event('ginger:open'))
  document.querySelectorAll('audio,video').forEach(el=>el.pause())
  window.speechSynthesis?.cancel()
  const frame=document.createElement('iframe')
  frame.title='Разговор с Джинджером · Урок '+id
  frame.allow='microphone; autoplay'
  frame.setAttribute('scrolling','no')
  frame.style.cssText='display:block;position:absolute;inset:0;width:1px;min-width:100%;max-width:100%;height:100%;max-height:100%;border:0;margin:0;padding:0;background:#fffbf1'
  dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label',frame.title)
  dialog.style.cssText='position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;box-sizing:border-box;min-width:0;min-height:0;width:100vw;max-width:100vw;max-height:100dvh;background:#fffbf1;overflow:hidden;contain:strict'
  const viewport=window.visualViewport
  function fit(){
   if(!dialog)return
   const visible=viewport && Math.abs(viewport.scale-1)<.01
   const h=Math.floor(visible?viewport.height:innerHeight)
   dialog.style.height=h+'px'
   dialog.style.top=(visible?viewport.offsetTop:0)+'px'
   dialog.style.left=(visible?viewport.offsetLeft:0)+'px'
  }
  window.addEventListener('resize',fit)
  viewport?.addEventListener('resize',fit)
  viewport?.addEventListener('scroll',fit)
  const overflow=document.documentElement.style.overflow
  function receive(ev){
   if(ev.origin===location.origin&&ev.source===frame.contentWindow&&ev.data==='ginger-close')dialog.close()
  }
  dialog.onclose=()=>{
   window.removeEventListener('message',receive)
   window.removeEventListener('resize',fit)
   viewport?.removeEventListener('resize',fit)
   viewport?.removeEventListener('scroll',fit)
   document.documentElement.style.overflow=overflow
   dialog.remove()
   dialog=null
  }
  window.addEventListener('message',receive)
  document.documentElement.style.overflow='hidden'
  fit()
  frame.src=url.href
  dialog.append(frame)
  document.body.append(dialog)
  dialog.showModal()
  fit()
 }
 window.elGingerLink=()=>{
  const link=document.createElement('a')
  link.href=url.href
  link.textContent='Разговор с Джинджером →'
  link.style.cssText='display:block;box-sizing:border-box;max-width:100%;width:fit-content;margin:12px auto;padding:12px 19px;border-radius:26px;background:#1c5142;color:#fff;text-align:center;text-decoration:none;font:600 16px/1.3 system-ui'
  link.onclick=open
  return link
 }
 document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
  const drawer=document.querySelector('#courseDrawer')
  const rows=drawer?.querySelector('.courseLinks')
  if(!rows)return
  const link=document.createElement('a')
  link.href=url.href
  link.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h18v13H9l-6 4zM7 10h10"/></svg>Разговор с Джинджером'
  link.onclick=e=>{drawer.querySelector('.courseHead button').click();open(e)}
  rows.firstElementChild.after(link)
 },0),{once:true})
})()
