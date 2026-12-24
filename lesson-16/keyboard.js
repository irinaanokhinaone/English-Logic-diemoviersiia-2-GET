// The keyboard accessory bar can overlap the bottom of the visual viewport.
function answerBounds(height, top, rowHeight) {
 const bottomGap=Math.min(108,Math.floor(height*.29))
 const lower=top+height-bottomGap
 const upper=top+Math.min(104,Math.max(8,height-bottomGap-rowHeight-16))
 return {upper,lower}
}
function bindAnswer(field){
 const viewport=window.visualViewport
 const root=document.documentElement
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 let frame,settle,late,active=false,initialHeight
 function place(){
  if(!active||document.activeElement!==field||!field.isConnected)return
  const top=viewport?.offsetTop||0
  let height=viewport?.height||innerHeight
  // Embedded iOS views sometimes keep reporting the full screen height.
  if(mobile&&height>initialHeight*.86&&innerWidth<600&&height>480)height=Math.round(height*.52)
  const extra=mobile?Math.max(0,root.clientHeight-height)+Math.ceil(height*.42):0
  root.style.setProperty('--keyboard-room',extra+'px')
  const row=field.form.getBoundingClientRect()
  const {upper,lower}=answerBounds(height,top,row.height)
  let delta=0
  if(row.bottom>lower)delta=Math.ceil(row.bottom-lower)
  else if(row.top<upper)delta=Math.floor(row.top-upper)
  if(Math.abs(delta)>1)window.scrollBy(0,delta)
 }
 function queue(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(place)
 }
 function resize(){
  clearTimeout(settle)
  settle=setTimeout(queue,80)
 }
 function cancelLate(){clearTimeout(late);clearTimeout(settle)}
 function end(){
  if(!active)return
  active=false;cancelLate();cancelAnimationFrame(frame)
  viewport?.removeEventListener('resize',resize)
  window.removeEventListener('resize',resize)
  window.removeEventListener('touchmove',cancelLate)
  root.style.removeProperty('--keyboard-room')
 }
 field.addEventListener('focus',()=>{
  active=true;initialHeight=Math.max(innerHeight,root.clientHeight)
  viewport?.addEventListener('resize',resize)
  window.addEventListener('resize',resize)
  window.addEventListener('touchmove',cancelLate,{passive:true})
  settle=setTimeout(queue,260)
  late=setTimeout(queue,680)
 })
 field.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==field)end()},220))
 field.addEventListener('input',queue)
 field.addEventListener('click',resize)
 return end
}
