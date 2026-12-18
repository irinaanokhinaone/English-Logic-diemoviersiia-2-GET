const $=s=>document.querySelector(s),mic=$('#mic'),show=(s,v)=>$(s).textContent=v
const lesson=Number(new URLSearchParams(location.search).get('lesson'))
const unit=course[lesson]||course[8],turns=unit.turns,lines=unit.lines,speech=unit.speech
const back=$('#back')
back.textContent='‹ Урок '+unit.id
back.href='../lesson-'+unit.id+'/'
function leave(e){
 if(parent!==window){e?.preventDefault();parent.postMessage('ginger-close',location.origin)}
 else if(!e)location.assign(back.href)
}
back.onclick=leave
document.addEventListener('keydown',e=>{if(e.key==='Escape')leave()})
const clip=i=>unit.id+'/'+i+'.mp3'
document.title='Джинджер · '+unit.topic
let playing=false,line=0,mode='ask',mood='',n=0,session,ctx,sound,began=0,seq=0
const media=new Audio(),buffers=new Map()
media.preload='auto'
media.setAttribute('playsinline','')
let nativePlaying=false,unlocked=false
const player={get currentTime(){return playing?(nativePlaying?media.currentTime:ctx.currentTime-began):0}}
const repeat=$('#repeat')
function primeMedia(){
 if(unlocked)return
 try{
  media.src='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=='
  media.play().catch(()=>{})
  media.pause()
  unlocked=true
 }catch{}
}
function playFile(i){
 return new Promise((resolve,reject)=>{
  let done=false
  const timer=setTimeout(()=>finish(true),2200)
  let endTimer
  function finish(error){
   if(done)return
   done=true
   clearTimeout(timer);clearTimeout(endTimer)
   media.onplaying=media.onended=media.onerror=null
   playing=nativePlaying=false
   if(error){media.pause();reject(Error())}else resolve()
  }
  media.src=clip(i)
  media.playbackRate=unit.id<11?.9:.95
  media.muted=false
  media.onplaying=()=>{
   clearTimeout(timer)
   nativePlaying=playing=true
   if(!endTimer)endTimer=setTimeout(()=>finish(true),12000)
  }
  media.onended=()=>finish(false)
  media.onerror=()=>finish(true)
  try{media.play().catch(()=>finish(true))}catch{finish(true)}
 })
}
function state(m,msg){
 repeat.disabled=m==='live'||m==='talk'
 mode=m;document.body.className=m;show('#hint',msg)
 mic.setAttribute('aria-pressed',String(m==='live'));mic.disabled=m==='talk'
 mic.setAttribute('aria-label',m==='live'?'Завершить ответ':m==='end'?'Вернуться к уроку':'Ответить голосом')
}
function question(msg='Скажи или напиши ответ',example=false){
 mood='';line=turns[n].q
 show('#say',lines[line][0]);show('#note',lines[line][1])
 show('#step',(n+1)+' из '+turns.length)
 $('#example').hidden=!example
 if(example)show('#example','Например, '+turns[n].answers[0][0])
 else show('#heard','')
 state('ask',msg)
}
function buffer(i){
 if(!buffers.has(i))buffers.set(i,fetch(clip(i)).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).catch(()=>{buffers.delete(i);return null}))
 return buffers.get(i)
}
const input=$('#words'),send=$('#send'),form=$('#reply')
input.oninput=()=>{send.hidden=!input.value.trim()}
form.onsubmit=e=>{
 e.preventDefault()
 const text=input.value.trim()
 if(!text||session||mode!=='ask')return

 input.blur();unlock(false);respond(text)
}
// Keep the default browser audio policy across mic and playback.
function recover(){
 if(ctx&&ctx.state!=='running'&&ctx.state!=='closed'&&!session&&!document.hidden)ctx.resume().catch(()=>{})
}
document.addEventListener('visibilitychange',recover)
window.addEventListener('pageshow',recover)
let ctxPrimed=false
function unlock(prime=true){
 if(prime)primeMedia()
 try{
 if(!ctx||ctx.state==='closed'){
 ctxPrimed=false
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 ctx.onstatechange=()=>{if(ctx.state==='interrupted'&&mode==='talk')setTimeout(recover,150)}
}
 ctx.resume().catch(()=>{})
 if(!ctxPrimed){
 const src=ctx.createBufferSource();src.buffer=ctx.createBuffer(1,1,ctx.sampleRate);src.connect(ctx.destination);src.start();ctxPrimed=true
 }
 for(const i of [0,...turns[n].replies,turns[n+1]?.q].filter(Number.isInteger))buffer(i)
 }catch{}
}
async function say(i){
 const id=++seq
 state('talk','Джинджер отвечает…');line=i;mood=i===0?'help':turns.some(t=>t.q===i)?'':'happy'
 show('#say',lines[i][0]);show('#note',lines[i][1])
 try{await playFile(i);return true}catch{}
 try{
 if(!ctx)throw Error()
 const a=await Promise.race([buffer(i),new Promise(r=>setTimeout(r,4000))])
 if(a==null)throw Error()
 await new Promise((resolve,reject)=>{
 let finished=false,last=ctx.currentTime,stalled=0
 const node=sound=ctx.createBufferSource();node.buffer=a;node.connect(ctx.destination)
 function finish(failed){
 if(finished)return
 finished=true;clearInterval(check);node.onended=null
 if(failed)try{node.stop()}catch{}
 node.disconnect();failed?reject(Error()):resolve()
 }
 const check=setInterval(()=>{
 if(document.hidden)return
 if(ctx.state!=='running'||ctx.currentTime===last){
 recover()
 if(++stalled>=14)finish(true)
 }else stalled=0
 last=ctx.currentTime
 },250)
 node.onended=()=>finish(false)
 recover();began=ctx.currentTime+0.045
 try{node.start(began);playing=true}catch{finish(true)}
 })
 }catch{
 playing=false
 return false
 }
 if(seq===id)playing=false
 return true
}
const retryHint='Коснись английской фразы, чтобы включить звук'
repeat.onclick=async()=>{
 if(session||mode==='talk')return
 const before=mode,hint=$('#hint').textContent
 unlock(false)
 const ok=await say(line)
 if(before==='end')return finish()
 state(before,ok?(hint===retryHint?'Скажи или напиши ответ':hint):retryHint)
}
function normalize(value){
 return value.toLowerCase().replace(/[’‘']/g,'').replace(/[^a-z ]/g,' ').replace(/ +/g,' ').trim()
 .replace(/\b(doesnt|dont|cant|cannot|arent|isnt|theyre|youre|hes|shes|its)\b/g,w=>({
 doesnt:'does not',dont:'do not',cant:'can not',cannot:'can not',arent:'are not',isnt:'is not',theyre:'they are',youre:'you are',hes:'he is',shes:'she is',its:'it is'
 }[w])).replace(/\bgrey\b/g,'gray').replace(/\bbradley\b/g,'brad')
}
function matchAnswer(turn,value){
 const key=normalize(value)
 return turn.answers.findIndex(list=>list.some(a=>normalize(a)===key))
}
function finish(){
 state('end','Разговор завершён · '+turns.length+' из '+turns.length)
 mic.textContent='Вернуться к уроку'
}
async function respond(words,fromVoice=false){
 input.value='';input.oninput();$('#example').hidden=true
 state('talk','Джинджер отвечает…')
 if(fromVoice)await new Promise(r=>setTimeout(r,125))
 show('#heard','Ты · '+words)
 const turn=turns[n],answer=matchAnswer(turn,words)
 const ok=await say(answer<0?0:turn.replies[answer])
 if(!ok)await new Promise(r=>setTimeout(r,1600))
 if(answer<0)return question('Попробуй ещё раз',true)
 if(n===turns.length-1)return finish()
 await new Promise(r=>setTimeout(r,240))
 n++;show('#heard','');show('#step',(n+1)+' из '+turns.length)
 const played=await say(turns[n].q)
 question(played?undefined:retryHint)
}
function listen(){
 const API=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!API)return question('Браузер не поддерживает распознавание. Открой ссылку в Safari.')
 let r
 try{r=new API()}catch{return question('Браузер не смог включить микрофон. Нажми ещё раз.')}
 const s=session={words:''}
 state('live','Включаю микрофон…');show('#heard','')
 // A final transcript can arrive before iOS releases its recording session.
 function release(code){
 if(session!==s)return
 session=null;clearTimeout(s.limit);clearTimeout(s.pause);clearTimeout(s.guard)
 r.onstart=r.onaudiostart=r.onaudioend=r.onspeechstart=r.onspeechend=r.onresult=r.onerror=r.onend=null
 if(s.cancelled)return question()
 if(s.words)return respond(s.words,true)
 const msg={'not-allowed':'Разреши микрофон и распознавание речи в браузере.',network:'Нет связи со службой речи. Нажми ещё раз.', 'service-not-allowed':'Служба речи недоступна. Проверь доступ к распознаванию в Safari.', 'audio-capture':'Микрофон недоступен. Проверь доступ в браузере.',startup:'Микрофон не запустился. Проверь разрешения и нажми ещё раз.'}
 question(msg[code]||'Не расслышал. Нажми и повтори.')
 }
 function stopCapture(code){
 if(session!==s||s.closing)return
 s.closing=true;clearTimeout(s.limit);clearTimeout(s.pause)
 if(s.words){show('#heard','Ты · '+s.words);state('talk','Джинджер отвечает…')}
 // Preserve late final results. Bound the wait on browsers missing the end event.
 s.guard=setTimeout(()=>{
  if(session!==s)return
  try{r.abort()}catch{}
  if(session===s)s.guard=setTimeout(()=>release(code),180)
 },s.words?700:1050)
 try{r.stop()}catch{}
 }
 function active(){
 if(session!==s||s.active||s.closing)return
 s.active=true;clearTimeout(s.limit);s.limit=setTimeout(stopCapture,20000)
 show('#hint','Слушаю…')
 }
 s.done=()=>stopCapture()
 r.lang='en-US';r.continuous=false;r.interimResults=true;r.maxAlternatives=1
 r.onstart=r.onaudiostart=active
 r.onspeechstart=()=>{active();show('#hint','Слышу тебя…')}
 r.onresult=e=>{
 if(session!==s)return
 active()
 const results=Array.from(e.results),words=results.map(x=>x[0]?.transcript||'').join(' ').trim()
 if(!words)return
 s.words=words;show('#heard','Ты · '+words);show('#hint','Слышу тебя…')
 clearTimeout(s.pause)
 s.final=results.every(x=>x.isFinal)
 if(s.closing)return
 if(s.final)return stopCapture()
 s.pause=setTimeout(stopCapture,1200)
 }
 r.onspeechend=()=>{if(s.closing)return;clearTimeout(s.pause);s.pause=setTimeout(stopCapture,s.words?350:900)}
 // Audio capture may stop before the recognition service disconnects.
 r.onaudioend=()=>{if(s.words&&!s.closing)stopCapture()}
 r.onerror=e=>{s.error=e.error;if(s.words)return stopCapture(e.error);release(e.error)}
 r.onend=()=>release(s.error)
 s.limit=setTimeout(()=>stopCapture('startup'),9000)
 s.cancel=()=>{s.cancelled=true;s.words='';try{r.abort()}catch{}release()}
 try{unlock();r.start()}catch{release('startup')}
}
mic.onclick=()=>{if(session)return session.done();if(mode==='end')return leave();if(mode==='ask')listen()}
window.addEventListener('pagehide',()=>session?.cancel())

question()
if(parent!==window)window.addEventListener('load',async()=>{
 if(mode!=='ask'||session||input.value||document.activeElement===input)return
 const ok=await say(turns[0].q)
 question(ok?undefined:'Нажми на фразу, чтобы послушать Джинджера')
},{once:true})
