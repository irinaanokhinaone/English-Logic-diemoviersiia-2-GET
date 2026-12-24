const $=id=>document.getElementById(id),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',paw='<svg viewBox="0 0 24 24"><ellipse cx="4" cy="9" rx="2.3" ry="3.7" transform="rotate(-25 4 9)"/><ellipse cx="9" cy="5" rx="2.3" ry="3.7"/><ellipse cx="15" cy="5" rx="2.3" ry="3.7"/><ellipse cx="20" cy="9" rx="2.3" ry="3.7" transform="rotate(25 20 9)"/><path d="M4 18Q12 2 20 18Q22 24 12 21Q2 24 4 18"/></svg>'
const norm=t=>t.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9 ]/g,'').trim().replace(/ +/g,' ')
const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
let slide=0,q,rec=null,playing=false,startTime=0,line=0,input=null,mode='ask',mood='',serial=0,all=false,review=false,repeatQueue=null
const audio=new Audio(),indices=Array(15).fill(0),solved=Array(15).fill(false),done=new Set(),words=vocabulary.concat([['an actor','актёр'],['be','быть'],["don't",'не после I в настоящем'],['Brad and Angelina','Брэд и Анджелина']])
const read=(t,label=t,cl='')=>'<button class="'+cl+'" data-say="'+esc(t)+'" aria-label="Послушать '+esc(t)+'">'+label+' '+icon+'</button>'
const rule='<b>I, he, she, it → was</b><p>Брэд или одна кошка — тоже was.</p><b>You, we, they → were</b><p>После you всегда were, даже когда говорим «ты».</p>'+read('I was here.','I was here.','example')+read('We were here.','We were here.','example')
const memo=()=>'<details><summary>Памятка · was или were?</summary><div>'+rule+'</div></details>'
function glossary(){
 let list=[...new Set((focus[slide]+'|was|were|'+(slide===6?'an actor|please':slide===14?"be|don't|did|a film star":'')).split('|').filter(Boolean))]
 return '<details><summary>Слова с озвучкой</summary><div class="wheel"><div class="roll">'+list.map((w,i)=>read(w,'<span>'+w+'</span><span>'+words.find(x=>x[0]===w)[1]+'</span>','word '+(!i?'mid':''))).join('')+'</div></div></details>'
}
const sharedThemeKey='english-logic.theme.v1',sharedThemeMedia=matchMedia('(prefers-color-scheme:dark)');function applySharedTheme(){let mode='system';try{mode=localStorage.getItem(sharedThemeKey)||'system'}catch{}const effective=mode==='system'?(sharedThemeMedia.matches?'dark':'light'):mode;document.documentElement.dataset.theme=effective;const night=['dark','graphite','blue'].includes(effective);document.documentElement.dataset.elTheme=night?'night':'day';document.body.classList.toggle('night',night);const color=document.querySelector('meta[name=theme-color]');if(color)color.content=night?({graphite:'#18191c',blue:'#101926'}[effective]||'#000000'):'#fffbf2';}
function theme(){try{localStorage.setItem(sharedThemeKey,document.body.classList.contains('night')?'light':'dark')}catch{}applySharedTheme()}
applySharedTheme();sharedThemeMedia.addEventListener('change',applySharedTheme);window.addEventListener('pageshow',applySharedTheme);
function stop(){
 serial++;rec?.cancel();playing=all=false;audio.pause();window.speechSynthesis?.cancel()
 document.querySelectorAll('.active').forEach(e=>e.classList.remove('active'))
 if($('listenAll'))$('listenAll').textContent='▷ Слушать целиком'
 if($('bar'))$('bar').style.opacity=0
}
function say(t,el,seq=false){
 if(!seq)stop()
 const id=serial;$('notice').textContent=''
 if(el?.classList.contains('phrase')){
  let bar=$('bar');bar.style.height=el.offsetHeight+'px';bar.style.transform='translateY('+el.offsetTop+'px)';bar.style.opacity=1
  let rect=el.getBoundingClientRect()
  if(seq&&(rect.bottom>innerHeight-100||rect.top<0))el.scrollIntoView({block:'center',behavior:'smooth'})
 }
 let ended=false
 function end(err=false){
 if(id!==serial||ended)return;ended=true;playing=false;el?.classList.remove('active')
 if(err){stop();$('notice').textContent='Звук недоступен. Проверь английский голос в браузере.';if(!solved[slide]&&q?.listen&&$('hearText'))$('hearText').hidden=false;return}
 if(seq&&el.nextElementSibling)setTimeout(()=>{if(id===serial)say(el.nextElementSibling.dataset.say,el.nextElementSibling,true)},360)
 else if(el?.classList.contains('phrase'))setTimeout(()=>{if(id===serial)stop()},400)
 }
 try{let u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.84;u.volume=1;u.onstart=()=>{if(id===serial){playing=true;startTime=performance.now();el?.classList.add('active')}};u.onend=()=>end();u.onerror=()=>end(true);speechSynthesis.speak(u)}catch{end(true)}
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-say]');if(!b)return
 if(b.matches('.word:not(.mid)')){b.parentNode.scrollTo({top:[...b.parentNode.children].indexOf(b)*52,behavior:'smooth'});return}
 say(b.dataset.say,b)})
function listenAll(){if(all)return stop();stop();all=true;$('listenAll').textContent='Ⅱ Остановить';let el=document.querySelector('.phrase');say(el.dataset.say,el,true)}
function script(){
 return '<button class="main" id="listenAll" onclick="listenAll()">▷ Слушать целиком</button><div class="track"><div class="bar" id="bar"></div>'+scripts[slide].map(([who,t,ru])=>read(t,'<span>'+(who?'<small>'+cast[who]+'</small>':'')+t+(ru?'<span class="ru">'+ru+'</span>':'')+'</span>','phrase')).join('')+'</div>'
}
function intro(past){
 $('lesson').innerHTML='<p>Говорим о том, где кто-то был или каким он был.</p><p><b>I, he, she, it → was</b> · '+$('verbs').content.querySelector('dd').textContent+'<br><b>You, we, they → were</b> · '+$('verbs').content.querySelector('dd:last-child').textContent+'</p><p class="ru">Даже если you значит «ты», ставь were. Переключи время и сравни фразы.</p><div class="tabs">'+['Сегодня','Вчера'].map((l,i)=>'<button class="'+(i===past?'chosen':'')+'" onclick="intro('+i+')">'+l+'</button>').join('')+'</div><div class="pop">'+pairs.map(([s,end,a,b],i)=>{
 let verb=(past?['was','were','was','was','was','were','were']:['am','are','is','is','is','are','are'])[i]
 return read(s+' '+verb+' '+end+'.','<span><span class="sample">'+s+' <b>'+verb+'</b> '+end+'.</span><br><span class="ru">'+(past?b:a)+'.</span></span>','example')}).join('')+'</div>'
}
const idx=()=>indices[slide],list=()=>quiz[slide]||[]
function progress(){
 $('marks').innerHTML=titles.map((t,i)=>'<button title="'+t+'" aria-label="'+(i+1)+' '+t+'" onclick="go('+i+')" class="'+(i===slide?'current':done.has(i)?'done':'')+'">'+paw+'</button>').join('')
 $('chapters').innerHTML=titles.map((t,i)=>'<button class="'+(i===slide?'here':'')+'" onclick="menu.close();go('+i+')">'+(i+1)+'. '+t+(done.has(i)?' ✓':'')+'</button>').join('')
}
function go(n,repeat=false){
 if(!repeat)repeatQueue=null
 stop();slide=Math.min(14,Math.max(0,n||0));mode='ask';mood='';q=null;input=null
 $('notice').textContent='';$('jump').value=slide;progress()
 $('pet').hidden=slide!==14
 let photo=photos[slide],page=$('page')
 page.innerHTML='<div class="eyebrow">Урок 16 · Was / Were</div><h1>'+titles[slide]+'</h1>'+(slide?memo():'')+glossary()+(photo?'<img class="photo" src="'+String(photo).padStart(2,'0')+'-film.webp" alt="'+alts[photo]+'">':'')+(scripts[slide]?script():'')+(!slide?'<div id="lesson"></div>':'')
 let roll=page.querySelector('.roll');roll.onscroll=()=>{let m=Math.round(roll.scrollTop/52);[...roll.children].forEach((el,i)=>{el.classList.toggle('mid',i===m);el.style.transform='perspective(400px) rotateX('+Math.min(65,Math.abs(i-roll.scrollTop/52)*20)+'deg)'})}
 if(!slide)intro(0)
 if(slide===12)page.insertAdjacentHTML('beforeend','<p><b>Где был? Каким был?</b> Выбирай was или were.</p>'+read('Brad was here.','Brad was here. · Брэд был здесь.','example')+'<p><b>Что сделал?</b> У правильного глагола в прошлом появляется -ed. После didn’t оставь глагол без -ed.</p>'+read('Brad helped Angelina.','Brad helped Angelina.','example')+read("Brad didn't help Angelina.","Brad didn’t help Angelina.",'example'))
 if(slide===13&&!review){review=true;quiz[13]=shuffle(quiz[13])}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)page.animate([{opacity:.12},{opacity:1}],{duration:350})
 render();window.scrollTo(0,0)
}
const instructions=['','Выбери was или were','Узнай героя','Перенеси фразу в прошлое','Собери предложение','Нажми на ошибку и исправь её','Вспомни диалог','Послушай и выбери перевод','Сегодня или вчера?','Впиши was или were','Ответь одним словом или коротко','Переведи на английский','Выбери слово','Проверь себя','Ответь по-английски']
let releaseField
function render(){
 releaseField?.();releaseField=null
 let el=$('activity');el.innerHTML='';$('nav').innerHTML='';input=null
 if(!slide){nav();return}
 q=list()[idx()];let k=idx()
 if(!q)return
 let top='<div class="between block"><strong>'+instructions[slide]+'</strong><span>'+(k+1)+' / '+list().length+'</span></div>'
 if(slide===13)top+="<small>"+(q.fix?"Нажми на ошибку и исправь её":q.build?"Собери предложение":q.listen?"Аудирование":q.options?"Выбери ответ":q.en?"Впиши слово":"Переведи на английский")+"</small>"
 let html=top+'<div class="pop">'
 if(slide===14)html+=read(q.en,q.en,'sentence')+'<div class="ru">'+q.ru+'</div>'
 else if(q.listen)html+='<button class="main" onclick="say(q.en,this)">Послушать '+icon+'</button>'+'<div id="hearText" hidden>'+q.en+'</div>'
 else{
 if(q.ru)html+='<div class="question">'+q.ru+'</div>'
 if(q.fix)html+='<div class="sentence">'+q.en.split(' ').map(w=>'<button class="fix" onclick="spot(this,'+(w==='___')+')">'+(w==='___'?(q.ans==='was'?'were':'was'):w)+'</button>').join(' ')+'</div>'
 else if(q.en)html+=q.literal?read(q.en,q.en,'sentence'):'<div class="sentence">'+q.en+'</div>'
 }
 if(!solved[slide]){
 if(q.build)html+='<div class="slot" id="slot"></div><small>Нажми на слово, чтобы вернуть его.</small><div class="opts" id="pool"></div>'
 else if(q.options)html+='<div id="options" '+(q.fix?'hidden':'')+'><div class="opts '+(q.options.some(v=>v.length>9)?'long':'')+'">'+shuffle(q.options).map(t=>'<button onclick="check(this.textContent,this)">'+t+'</button>').join('')+'</div></div>'
 else html+='<form class="row" onsubmit="event.preventDefault();respond(input.value)">'+(slide===14?'<button type="button" aria-label="Микрофон" aria-pressed="false" id="mic" onclick="hear()"><svg viewBox="0 0 24 24"><path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>':'')+'<input autocomplete="off" class="field" id="answer" aria-label="Твой ответ" placeholder="'+(slide===10?'Короткий ответ':'Ответ на английском')+'" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button aria-label="Отправить">→</button></form>'
 }
 html+='<div id="msg" role="status"></div><div id="result"></div></div>'
 if(slide===14)html+='<details><summary>Подсказка</summary><div>'+q.hint+'</div></details><small>Браузер может передавать звук своей службе распознавания.</small>'
 if(!q.options&&!q.build&&slide!==14&&!solved[slide])html+='<details><summary>Подсказка</summary><div>'+q.ans+'</div></details>'
 el.innerHTML=html;input=$('answer')
 if(input)releaseField=bindAnswer(input)
 if(q.build&&!solved[slide])fill()
 if(solved[slide])success(false)
 else nav()
}
function nav(){
 let yes=!slide||solved[slide]
 $('nav').innerHTML=(slide?'<button onclick="back()">Назад</button>':'')+(yes?'<button class="main" onclick="next()">'+(repeatQueue?(repeatQueue.length?'Дальше →':'Итоги'):slide===14&&idx()===6?'Итоги':idx()<list().length-1?'Дальше →':'Следующий слайд →')+'</button>':'')
}
function msg(t,ok=false){$('msg').textContent=t;$('msg').className=ok?'ok':'wrong'}
function spot(b,ok){if(solved[slide])return;if(ok){$('options').hidden=false;b.textContent='___';msg('Выбери верную форму.',true)}else fail()}
function fill(){
 const arr=q.ans.replaceAll('.','').split(' ');let mix=shuffle(arr);if(mix.join(' ')===arr.join(' '))mix.push(mix.shift())
 for(let w of mix){let b=document.createElement('button');b.textContent=w;b.onclick=()=>{
 msg('');let slot=$('slot'),pool=$('pool');(b.parentNode===pool?slot:pool).append(b)
 if(!pool.children.length)check([...slot.children].map(c=>c.textContent).join(' '))};$('pool').append(b)}
}
const firstAnswers=new Map()
function recordFirst(right){
 const key=slide+'-'+idx()
 if(!firstAnswers.has(key)){firstAnswers.set(key,right);window.elTrack?.(right)}
}
function score(){
 const mistakes=[...firstAnswers].filter(([,right])=>!right).map(([key])=>key)
 const total=firstAnswers.size
 return {percent:total?Math.round(100*(total-mistakes.length)/total):0,mistakes}
}
function fail(){recordFirst(false);mood='help';msg('Неверно')}
// Match the entire reply, including the subject and verb of this question.
const talkForms=[
 [/^(?:they|brad and angelina) (?:did(?: walk near the sea)?|walked near the sea)$/],
 [/^(?:she|the cat) (?:did(?: want a fish)?|wanted a fish)$/],
 [null,/^(?:he|brad) (?:didnt|did not)(?: catch the cat(?: on the screen)?)?$/],
 [/^(?:she|the cat) (?:did(?: help the director)?|helped the director)$/],
 [/^i (?:did(?: see the cat)?|saw the cat)$/, /^i (?:didnt|did not)(?: see the cat)?$/],
 [/^i (?:do|(?:do )?like (?:it|the film))$/, /^i (?:dont|do not)(?: like (?:it|the film))?$/],
 [/^you can(?: be a film star)?$/, /^you (?:cant|cannot|can not)(?: be a film star)?$/]
]
function talkAnswer(a,i){
 const [positive,negative]=talkForms[i]
 const [prefix,...words]=a.split(' ')
 const lead=['yes','yeah','yep','sure'].includes(prefix)?'yes':['no','nope'].includes(prefix)?'no':null
 if(lead&&!words.length)return lead
 const body=lead?words.join(' '):a
 const answer=negative?.test(body)?'no':positive?.test(body)?'yes':null
 return lead&&lead!==answer?null:answer
}
function check(t,b){
 if(solved[slide])return
 let a=norm(t);if(!a)return msg('Введи ответ.')
 let pass=[q.ans,...(q.alt||'').split('|')].map(norm).includes(a)
 if(slide===14){
 const answer=talkAnswer(a,idx())
 pass=!!answer&&(q.ans==='both'||answer===q.ans)
 q.response=q.reply||(['','','','','Right!','Me too!','Thank you!'][idx()]||'Right!')
 if(answer==='no'&&q.ans==='both')q.response=idx()===6?'Oh!':'OK!'
 q.spoken=t
 }
 if(!pass){if(b)b.classList.add('bad');return fail()}
 recordFirst(true);solved[slide]=true;if(idx()===list().length-1)done.add(slide)
 mood='happy';stop();render();progress()
 let last=$('result').querySelector('[data-say]');if(last)say(last.dataset.say,last)
 let r=$('nav').getBoundingClientRect();if(r.bottom>innerHeight-90)$('nav').scrollIntoView({block:'center',behavior:'smooth'})
}
function respond(t){if(rec)rec.cancel();check(t)}
function success(){
 msg('✓ Верно!',true)
 let s=q.listen?q.en:q.literal?'':q.en?q.en.replace('___',q.ans):q.ans
 if(slide===14)s=q.response
 if(q.en&&!q.literal&&slide!==14&&!q.listen)$('activity').querySelector('.sentence')?.remove()
 if(q.listen){$('activity').querySelector('.main').hidden=true;$('hearText').hidden=true}
 $('result').innerHTML=(slide===14?'<div>Ты · '+esc(q.spoken)+'</div>':'')+(s&&!/[а-я]/i.test(s)?read(s,s,'example yes'):'<b>'+q.ans+'</b>')
 nav()
}
function step(n){
 stop();solved[slide]=false;indices[slide]=n;mood='';render()
 let el=$('activity'),r=el.getBoundingClientRect()
 if(r.top<15||r.bottom>innerHeight-90)el.scrollIntoView({block:'center'})
 if(slide===14)say(q.en)
}
function back(){if(repeatQueue)return results();if(idx()>0)step(idx()-1);else go(slide-1)}
function repeatNext(){
 if(!repeatQueue.length)return results()
 const [s,k]=repeatQueue.shift().split('-').map(Number)
 indices[s]=k;solved[s]=false;go(s,true)
}
function next(){
 if(repeatQueue)return repeatNext()
 if(!slide)done.add(0)
 if(idx()<list().length-1)return step(idx()+1)
 if(slide<14)return go(slide+1)
 results()
}
function results(){
 stop();releaseField?.();repeatQueue=null;mode='end';$('notice').textContent=''
 $('pet').hidden=true
 const {percent,mistakes}=score()
 const missing=titles.findIndex((t,i)=>!done.has(i))
 $('page').innerHTML='<div class="eyebrow">Итоги · Урок 16</div><h1>'+(missing<0?'Урок пройден!':'Промежуточный результат')+'</h1>'
 $('activity').innerHTML='<div class="score pop"><div class="ring" style="--pct:'+percent+'%"><strong>'+percent+'%</strong></div><div>Верно с первой попытки</div></div>'
 $('nav').innerHTML=''
 function action(title,fn,primary){
  const button=document.createElement('button')
  button.textContent=title;button.onclick=fn
  if(primary)button.className='main'
  $('nav').append(button)
 }
 if(missing>=0)action('Продолжить',()=>go(missing),true)
 if(mistakes.length)action('Повторить ошибки',()=>{repeatQueue=mistakes.slice();repeatNext()},missing<0)
 action('Все уроки',()=>location.assign('../'))
 action('Сначала',()=>location.assign(location.pathname),missing<0&&!mistakes.length)
 window.scrollTo(0,0)
}
const voiceText=t=>norm(t).replace(/^yeah$|^yep$/,'yes').replace(/^nope$/,'no').replace(/\bi\b/g,'I')
let speechCtx
function unlock(){
 try{
 if(!speechCtx||speechCtx.state==='closed'){
 speechCtx=new (window.AudioContext||window.webkitAudioContext)()
 const src=speechCtx.createBufferSource()
 src.buffer=speechCtx.createBuffer(1,1,speechCtx.sampleRate)
 src.connect(speechCtx.destination);src.start()
 }
 speechCtx.resume().catch(()=>{})
 }catch{}
}
function hear(){
 if(rec)return rec.finish()
 stop()
 $('notice').textContent=''
 input.blur()
 const API=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!API)return msg('Этот браузер не поддерживает распознавание. Можно ответить текстом.')
 let r
 try{r=new API()}catch{return msg('Не удалось запустить распознавание. Попробуй ещё раз.')}
 const s=rec={words:''}
 const button=$('mic')
 mode='live';button.classList.add('on');button.setAttribute('aria-pressed','true');msg('Включаю микрофон…',true)
 // A final transcript can arrive before iOS releases its recording session.
 function release(code){
 if(rec!==s)return
 rec=null;clearTimeout(s.limit);clearTimeout(s.pause);clearTimeout(s.guard)
 r.onstart=r.onaudiostart=r.onaudioend=r.onspeechstart=r.onspeechend=r.onresult=r.onerror=r.onend=null
 mode='ask';button.classList.remove('on');button.setAttribute('aria-pressed','false')
 if(s.cancelled){$('msg').textContent='';return}
 if(s.words)return respond(voiceText(s.words))
 const errors={'not-allowed':'Разреши микрофон и распознавание речи в браузере.',network:'Нет связи со службой речи. Нажми ещё раз.', 'service-not-allowed':'Служба речи недоступна. Проверь доступ к распознаванию в Safari.', 'audio-capture':'Микрофон недоступен. Проверь доступ в браузере.',startup:'Микрофон не запустился. Проверь разрешения и нажми ещё раз.'}
 msg(errors[code]||'Не расслышал. Нажми и повтори.')
 }
 function stopCapture(code){
 if(rec!==s||s.closing)return
 s.closing=true;clearTimeout(s.limit);clearTimeout(s.pause)
 if(s.words)msg('Лапиш отвечает…',true)
 // Preserve late final results. Bound the wait on browsers missing the end event.
 s.guard=setTimeout(()=>{
  if(rec!==s)return
  try{r.abort()}catch{}
  if(rec===s)s.guard=setTimeout(()=>release(code),180)
 },s.words?700:1050)
 try{r.stop()}catch{}
 }
 function active(){
 if(rec!==s||s.active||s.closing)return
 s.active=true;clearTimeout(s.limit);s.limit=setTimeout(stopCapture,20000)
 msg('Слушаю…',true)
 }
 s.finish=()=>stopCapture()
 r.lang='en-US';r.continuous=false;r.interimResults=true;r.maxAlternatives=1
 r.onstart=r.onaudiostart=active
 r.onspeechstart=()=>{active();msg('Слышу тебя…',true)}
 r.onresult=e=>{
 if(rec!==s)return
 active()
 const results=Array.from(e.results),words=results.map(x=>x[0]?.transcript||'').join(' ').trim()
 if(!words)return
 s.words=words;input.value=voiceText(words);msg('Слышу тебя…',true)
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
window.addEventListener('pagehide',()=>rec?.cancel())
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
document.addEventListener('input',e=>{if(e.target===input)rec?.cancel()})
$('jump').innerHTML=titles.map((t,i)=>'<option value="'+i+'">'+(i+1)+' / 15</option>').join('')
$('jump').onchange=e=>go(+e.target.value)
go(Number(new URLSearchParams(location.search).get('slide')||1)-1)
