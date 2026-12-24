const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[’']/g,'').replace(/[^a-zа-я0-9]+/g,' ').trim().replace(/did not/g,'didnt')
const key=s=>s.trim().replaceAll('’',"'").toLowerCase()
const audio=new Audio()
let playing=false,mode='ask',mood='',input=null,rec=null,serial=0,line=0,startTime=0,slide=0,i=0,solved=false,picks=[],opts=[],scores=new Map(),fixed=false,heard=false
let highlighted=null
function clearHighlight(){
 if(!highlighted)return
 highlighted.removeAttribute('aria-current')
 highlighted.closest('.script')?.querySelector('.marker')?.classList.remove('shown')
 highlighted=null
}
function highlight(el){
 const row=el?.closest('.line'),bar=row?.closest('.script')?.querySelector('.marker')
 if(!bar)return
 highlighted?.removeAttribute('aria-current');highlighted=el;el.setAttribute('aria-current','true')
 if(!row.offsetHeight)return
 bar.style.transform='translateY('+row.offsetTop+'px)'
 bar.style.height=row.offsetHeight+'px'
 if(!bar.classList.contains('shown')){void bar.offsetHeight;bar.classList.add('shown')}
}
const reflow=()=>{if(highlighted)highlight(highlighted)}
const observer=window.ResizeObserver?new ResizeObserver(reflow):null
window.addEventListener('resize',reflow)
function stop(keep=false){
 if(!keep)clearHighlight()
 if($('listenAll'))$('listenAll').textContent='▷ Ещё раз'
 serial++;rec?.cancel();playing=false;audio.onended=audio.onerror=audio.onplaying=null;audio.pause();window.speechSynthesis?.cancel();document.querySelectorAll('.active').forEach(e=>e.classList.remove('active'))
}
function say(t,done,el){
 const phrase=el?.classList.contains('phrase');stop(!!phrase);if(phrase&&done&&$('listenAll'))$('listenAll').textContent='Ⅱ Остановить';const id=serial,idx=clips[key(t)]
 $('notice').textContent=''
 const begin=()=>{if(serial!==id)return;startTime=performance.now();playing=true;line=failed?0:(idx??0)+1;if(phrase)highlight(el);else el?.classList.add('active')}
 const end=()=>{if(serial!==id)return;playing=false;el?.classList.remove('active');if(!done)clearHighlight();if(done)setTimeout(()=>{if(serial===id)done()},200)}
 let failed=false
 function fallback(){
 if(serial!==id||failed)return;failed=true
 const err=()=>{if(serial===id){$('notice').textContent='Не удалось включить звук. Нажми на фразу ещё раз.';end()}}
 try{let u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.88;u.onstart=begin;u.onend=end;u.onerror=err;speechSynthesis.speak(u)}catch{err()}
 }
 if(idx==null)return fallback()
 audio.src='voice/'+idx+'.mp3?v=2';audio.onplaying=begin;audio.onended=end;audio.onerror=fallback;audio.play().catch(fallback)
}
function play(s,sub='',cl=''){return '<button class="play '+cl+'" data-say="'+esc(s)+'"><span>'+esc(s)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>'}
document.addEventListener('click',e=>{let b=e.target.closest('[data-say]');if(b)say(b.dataset.say,null,b)})
function shuffle(a){let b=a.slice();for(let j=b.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[b[j],b[k]]=[b[k],b[j]]}return b}
function msg(t,ok=false){$('msg').textContent=t;$('msg').className=ok?'ok':'bad'}
function next(label='Далее →'){ $('advance').innerHTML='<button class=primary onclick="go(slide+1)">'+label+'</button>' }
const reminder='<b>Кто + didn’t + глагол без -ed</b>'+play("He didn't help.",'Он не помог.')+'Прошлое уже показано словом <b>didn’t</b>. После него пиши <b>help</b>.'
const short='Вопрос с <b>Did</b> — о прошлом. В коротком ответе повтори, о ком спрашивают.'+play('Did he help?','Он помог?')+play('Yes, he did.','Да.')+play("No, he didn't.",'Нет.')+play("No, she didn't.",'Она — нет.')+play("No, they didn't.",'Они — нет.')+play("No, it didn't.",'О предмете — нет.')
function words(n){
 return [...new Set(dict[n].split('|').filter(Boolean))].map(x=>{let k=x.search(/ [а-яё]/i);return k<0?'':play(x.slice(0,k),x.slice(k+1))}).join('')
}
function go(n){
 observer?.disconnect()
 stop();slide=Math.max(0,Math.min(12,n));i=0;mode='ask';mood='';input=null;heard=false
 $('cat').hidden=slide!==12;$('chat').innerHTML=$('notice').textContent=$('foot').innerHTML=''
 $('jump').value=slide;$('bar').value=slide+1
 const head='<div class=ey>Урок 15 · '+(slide?'Past Simple':'Необитаемый остров')+'</div><h1>'+titles[slide]+'</h1>'
 let html=head
 if(!slide){
 html+='<div class=highlight><b>did not = didn’t</b><br>Так говорим, что в прошлом кто-то чего-то <strong>не сделал</strong>.<div class=grid>'+play('did not')+play("didn't")+'</div></div><p>Сравни две фразы. Нажми на каждую, чтобы услышать разницу.</p>'+rules.slice(0,2).map(([s,r])=>play(s,r)).join('')+'<p>В слове <b>played</b> окончание <em>-ed</em> показывает прошлое. В отрицании эту работу берёт на себя <b>didn’t</b>. Поэтому остаётся <b>play</b>.</p><div class=highlight><b>Кто + didn’t + глагол</b><br>Схема одна для всех. После didn’t у глагола нет окончания -ed или -s.</div>'+rules.slice(2).map(([s,r])=>play(s,r)).join('')+'<details><summary>Вспомнить слова</summary>'+words(0)+'</details><div id=advance></div>'
 }else{
 let extra=slide===2?'<p>У слова stop в прошлом две p — stopped. После didn’t остаётся stop.</p>':slide===5?'<p>Сначала нажми на лишнюю форму глагола, потом выбери верную.</p>':slide===10?'<p>Обычно — he plays. Сейчас — he is playing. Вчера — he played. В вопросе после Did тоже ставим play.</p>':slide===12?'<p>Можно ответить одним словом. На Do you…? можно сказать Yes, I do или No, I do not.</p>':''
 html+='<details><summary>Памятка · didn’t</summary>'+reminder+extra+'</details>'
 if([3,4,12].includes(slide))html+='<details '+(slide===3?'open':'')+'><summary>Короткие ответы с Did</summary>'+short+'</details>'
 if(slide!==11)html+='<details '+(false?'open':'')+'><summary>Слова с озвучкой</summary>'+words(slide)+'</details>'
 if(slide===11)html+='<p>Три этапа по пять заданий. Все слова уже встречались в истории.</p><details><summary>Вспомнить слова</summary>'+[1,2,3,4,5,6,7,8,9,10].map(words).join('')+'</details>'
 if(slide===1)html+='<div class=highlight>'+play('sea','море')+play('island','остров')+play('beach','пляж')+play('swim','плавать')+play('stop','остановиться')+'</div>'
 if(slide===5)html+='<div class=highlight>'+play('make a fire','развести костёр')+play('wait','ждать')+'</div>'
 if(slide===8)html+='<div class=highlight>'+play('waiter','официант')+play('please','пожалуйста')+'</div>'
 if(slide===9)html+='<div class=highlight>'+play('hotel','отель')+play('room','номер')+'</div>'
 if(slide===2)html+='<p class=muted>Вспомни форму stop → stopped. После didn’t снова пишем stop.</p>'
 if(slide===3)html+='<p class=muted>Look! — Посмотри! Smile! — Улыбнись! Так можно попросить кого-то о действии.</p>'
 if(slide===4)html+='<div class=highlight>'+play('phone','телефон')+play('call','звонить')+play('catch','поймать')+'</div>'
 if(slide===6)html+='<div class=highlight>'+play('stop for food','остановиться поесть')+play('her','её')+'</div>'
 if(slide===7)html+='<div class=highlight>'+play('she has','у неё есть')+'</div>'
 if(slide===11)html+='<div class=highlight>'+play('plane','самолёт')+play('seat','кресло')+'</div>'
 if(slide<=10)html+='<img class=photo width=1536 height=1024 alt="'+titles[slide]+'" src="photos/'+slide+'.webp">'
 if(lines[slide])html+='<div id=dialog></div>'
 if(slide!==12)html+='<div id=work></div>'
 }
 $('app').innerHTML=html
 if(!slide)next('Начать путешествие →')
 else if(slide===12)talk()
 else{if(lines[slide])dialog();if(slide!==8)ask()}
 if(slide)$('foot').innerHTML='<button class=back onclick="go(slide-1)">‹ Назад</button>'
 window.scrollTo(0,0)
}
const names={'Б':'Брэд','А':'Анджелина','К':'Кошка','О':'Официант','Н':''}
function dialog(){
 const reading=slide===7
 let text=lines[slide].map((s,k)=>'<div class=line><small>'+names[s[0]]+'</small>'+play(s.slice(2),'','phrase')+'</div>').join('')
 if(slide===6)text=lines[slide].map((s,k)=>{let j=[2,4,8,10,12].indexOf(k);return '<div class=line><small>'+names[s[0]]+'</small>'+(j>=0&&j>=i?'<div class=blank>'+tasks[6][j][1]+'</div>':play(s.slice(2),'','phrase'))+'</div>'}).join('')
 text='<div class="script '+(reading?'reading':'')+'"><div class=marker aria-hidden=true></div>'+text+'</div>'
 $('dialog').innerHTML=(slide===6?'<h2>Заполни реплики Брэда</h2>':'<button id=listenAll class=primary onclick="sequence()">▷ '+(reading?'Послушать историю':'Послушать диалог')+'</button>')+(slide===8?'<details id=transcript><summary>Открыть текст</summary>'+text+'</details>':text)
 observer?.observe(document.querySelector('#dialog .script'))
 $('transcript')?.addEventListener('toggle',reflow)
 if(slide===8&&!heard)$('work').innerHTML='<button class=play onclick="beginQuiz()">К вопросам →</button>'
}
function beginQuiz(){stop();heard=true;if($('listenAll'))$('listenAll').textContent='▷ Ещё раз';ask();focusWork()}
function sequence(){
 let btn=$('listenAll')
 if(btn.textContent.startsWith('Ⅱ')){stop();btn.textContent='▷ Продолжить с начала';return}
 btn.textContent='Ⅱ Остановить'
 const seq=[...document.querySelectorAll('.phrase')]
 function step(j){if(j===seq.length){clearHighlight();btn.textContent='▷ Ещё раз';if(slide===8&&!heard){heard=true;ask()}return}
 let el=seq[j];say(el.dataset.say,()=>step(j+1),el)}
 step(0)
}
function focusWork(){$('work').scrollIntoView({block:'nearest'})}
function choices(list,full=false){
 opts=shuffle(list)
 return '<div class="grid '+(full?'full':'')+'">'+opts.map((t,k)=>'<div class=pair><button onclick="pick('+k+')">'+esc(t)+'</button>'+(/[a-z]/i.test(t)?'<button class=audio aria-label="Послушать '+esc(t)+'" data-say="'+esc(t)+'"></button>':'')+'</div>').join('')+'</div>'
}
function typed(){return '<form class=row onsubmit="written();return false"><input id=answer lang=en-US aria-label="Ответ" placeholder="Твой ответ" autocomplete=off autocorrect=off autocapitalize=none spellcheck=false enterkeyhint=send><button aria-label="Отправить">→</button></form>'}
// Reserve space for the iOS keyboard toolbar even on the last question.
let frame,settle
function revealAnswer(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  const field=document.activeElement
  if(!field?.matches('#typed,#answer'))return
  const view=window.visualViewport,h=view?.height||innerHeight
  const bounds=field.getBoundingClientRect(),bottom=bounds.bottom-(view?.offsetTop||0)
  const excess=bottom-Math.max(bounds.height+12,h-Math.min(118,h*.34))
  if(excess>1)window.scrollBy(0,Math.ceil(excess))
 })
}
document.addEventListener('focusin',e=>{
 if(!e.target.matches('#typed,#answer'))return
 revealAnswer()
 clearTimeout(settle);settle=setTimeout(revealAnswer,400)
})
window.visualViewport?.addEventListener('resize',revealAnswer)
window.addEventListener('resize',revealAnswer)
const shortReading=[
 ['On the island','island',/^(?:(?:they are |brad and angelina are )?(?:(?:at|on) )?(?:(?:the|an) )?island)$/],
 ['No','no',/^(?:no(?: he didnt(?: make a fire)?)?|(?:he|brad) didnt(?: make a fire)?|didnt)$/],
 ['No','no',/^(?:no(?: she didnt(?: call)?)?|(?:she|angelina) didnt(?: call)?|didnt)$/],
 ['Brad','brad',/^brad(?: is(?: hungry)?)?$/],
 ['Fish','fish',/^(?:(?:she|the cat) has )?(?:a |the )?(?:big )?fish$/],
 ['Sleeping','sleeping',/^(?:sleep|sleeps|(?:now )?(?:(?:she|the cat) is )?sleeping(?: now)?)$/]
]
function shortVerb(sentence){return sentence.split("didn't ")[1].split(/[ .]/)[0]}
function validWritten(n,k,v){
 const [,full,ru]=tasks[n][k]
 if(n===7)return shortReading[k][2].test(v)||(!/(^| )(да|не на|не спит|не брэд|не бред|нет рыб|не остров|не рыб)( |$)/.test(v)&&new RegExp(ru).test(v))
 const phrase=norm(full),tail=phrase.split('didnt ')[1]
 return [phrase,tail,shortVerb(full),'didnt '+tail].includes(v)
}
function ask(){
 solved=fixed=false;picks=[]
 let list=tasks[slide],[a,b,c,...d]=list[i],part=slide===11?Math.floor(i/5):0
 let title=['','Выбери глагол','Собери отрицание','Ответь по фото','Собери короткий ответ','Нажми на ошибку','Вставь слово в реплику','Можно одним словом','Ответь по диалогу','Впиши один глагол','Выбери форму глагола',['Переведи на русский','Найди английское слово','Вставь слово'][part]][slide]
 let h='<div class=top><small>'+title+'</small><span class=chip>'+(i+1)+' / '+list.length+'</span></div>'
 if(slide===11)h+='<div class=ey>Этап '+(part+1)+' из 3</div>'
 if([2,4].includes(slide))h+=play(a,'','big')+'<div id=sentence class=answer></div><small>Нажми на слово в ответе, чтобы убрать его.</small>'+choices(b.replace(/[.,]/g,'').split(' ').concat(c))
 else if(slide===5)h+='<div class=wrap style="margin-top:14px">'+a.replace('.','').split(' ').map(w=>'<button onclick="fix(this)">'+esc(w)+'</button>').join('')+'</div><div id=fix></div>'
 else if([7,9].includes(slide)){
 const reading=slide===7
 h+='<p class=question>'+a+'</p>'+(reading?'':'<p lang=en><b>'+b.replace("didn't "+shortVerb(b),"didn't ___")+'</b></p>')+typed()+'<details><summary>Подсказка</summary>'+(reading?shortReading[i][0]+' · '+b:shortVerb(b))+'</details>'
 }
 else if([3,8].includes(slide)||slide===11&&i<10)h+=(/[a-z]/i.test(a)?play(a,'','big'):'<p class=question>'+a+'</p>')+choices([b,c,...d].filter(Boolean),slide===3)
 else h+='<p>'+a+'</p><div class=big>'+b.replace('__','___')+'</div>'+choices([c,...d])
 $('work').innerHTML='<div class=box><div id=task>'+h+'</div><div id=msg aria-live=polite></div><div id=advance></div></div>'
}
function wrong(hint='Неверно. Попробуй ещё раз.'){window.elTrack?.(false);scores.set(slide+'-'+i,false);msg(hint)}
function fix(b){
 if(solved)return
 let [,w,...list]=tasks[5][i]
 if(b.textContent!==w)return wrong('Посмотри на глагол после didn’t.')
 b.classList.add('wrong');fixed=true;$('fix').innerHTML='<p>Чем заменить <b>'+w+'</b>?</p>'+choices(list)
}
function renderPicks(){
 $('sentence').innerHTML=picks.map((k,j)=>'<button onclick="undo('+j+')">'+esc(opts[k])+'</button>').join(' ')
 document.querySelectorAll('#task .pair button:first-child').forEach((el,k)=>el.disabled=picks.includes(k))
}
function undo(j){if(solved)return;picks.splice(j,1);renderPicks();msg('')}
function pick(k){
 if(solved)return
 let v=opts[k],[a,b,c]=tasks[slide][i]
 if([2,4].includes(slide)){
 if(picks.includes(k))return
 picks.push(k);renderPicks()
 let phrase=picks.map(n=>opts[n]).join(' ')
 if(norm(phrase)===norm(b))return win(b)
 if(picks.length>=b.split(' ').length)return wrong('Проверь порядок слов. Нажми на лишнее слово, чтобы убрать его.')
 return
 }
 let chooseSecond=[3,8].includes(slide)||slide===11&&i<10
 if(v!==(chooseSecond?b:c))return wrong()
 win(slide===5?a.replace(b,c):chooseSecond?(/[a-z]/i.test(b)?b:a):b.replace('__',c))
}
function written(){
 if(solved)return
 let [,b,c]=tasks[slide][i],v=norm($('answer').value)
 if(!v)return msg('Введи ответ.')
 if(!validWritten(slide,i,v))return wrong('Попробуй ещё раз. Можно открыть подсказку.')
 if(slide===7)win(shortReading[i][0],shortReading[i][1])
 else win(b)
}
function win(t,sound=t){
 solved=true;window.elTrack?.(true)
 if(!scores.has(slide+'-'+i))scores.set(slide+'-'+i,true)
 $('task').querySelectorAll('button:not([data-say]),input').forEach(b=>b.disabled=true)
 msg('Верно! '+t,true)
 if(slide===6){let b=document.querySelectorAll('#dialog .line')[ [2,4,8,10,12][i] ];b.innerHTML='<small>Брэд</small>'+play(t,'','phrase');say(t,null,b.querySelector('.phrase'))
 if(i===4)$('dialog').querySelector('h2').outerHTML='<button class=primary id=listenAll onclick="sequence()">▷ Послушать диалог</button>'
 }else if(/[a-z]/i.test(sound))say(sound)
 if(i+1<tasks[slide].length)$('advance').innerHTML='<button class=primary onclick="stop();i++;ask();focusWork()">Следующий вопрос →</button>'
 else if(slide===8)$('advance').innerHTML='<h2>Откуда официант?</h2><p>Выбери свою версию.</p>'+['Приплыл на лодке','Живёт на острове','Работает в отеле','Это сон Брэда'].map(t=>'<button class=play onclick="go(9)">'+t+'</button>').join('')
 else next(slide===11?'Поговорить с Лапишем →':slide===10?'Проверить слова →':'Далее →')
 $('advance').scrollIntoView({block:'nearest'})
}
function voiceText(s){return norm(s).replace(/^yeah$|^yep$/,'yes').replace(/^nope$/,'no').replace(/\bdidnt\b/g,"didn't").replace(/\bi\b/g,'I').replace(/^(yes|no) /,'$1, ').replace(/^./,x=>x.toUpperCase())+'.'}
function talk(reply='',echo=''){
 stop();mode='ask'
 const box=$('chat')
 if(i===chat.length){
 mode='end'
 box.innerHTML='<h2>Ты молодец!</h2><p>Все 8 вопросов Лапиша пройдены.</p><div class=highlight>С первой попытки — '+[...scores.values()].filter(Boolean).length+' из '+scores.size+' выполненных заданий.</div>'+play('Well done!')+'<a class=primary style="display:block;text-align:center;text-decoration:none" href="../books/read.html?book=toy">Читать сказку Let’s Go Together!</a><a class=primary style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="../lesson-16/">Урок 16 →</a><a href="../" style="display:block;text-align:center;color:inherit;padding:15px">Все уроки</a><button class=primary onclick="scores.clear();go(0)">Начать заново</button>'
 say(reply||'Well done!',reply?()=>say('Well done!'):null);return
 }
 let [q,r,a]=chat[i]
 box.innerHTML=(i===0?'<p class=muted>Вспомни, как они делали селфи.</p>':i===4?'<p class=muted>Вспомни вечер у шалаша.</p>':'')+'<small>Вопрос '+(i+1)+' из 8 · Можно одним словом</small>'+(echo?'<p class=muted>Ты · '+esc(echo)+'</p>':'')+(reply?play(reply):'')+play(q,'','big')+'<form class=row onsubmit="respond(input.value);return false"><button type=button class=mic id=mic aria-label="Ответить голосом" onclick="hear()"><svg width=32 height=32 stroke=currentColor stroke-width=3 stroke-linecap=round viewBox="0 0 32 32"><path d="M4 13v6M10 8v16M16 3v26M22 8v16M28 13v6"/></svg></button><input id=typed lang=en-US aria-label="Твой ответ" placeholder="Твой ответ" autocomplete=off autocorrect=off><button aria-label="Отправить">→</button></form><div role=status id=msg></div><details><summary>Подсказка</summary><p>'+r+'</p>'+a.split(' / ').map(t=>play(t)).join('')+'</details><small class=voice>Браузер может передавать звук своей службе распознавания.</small>'
 input=$('typed')
 if(reply)say(reply,()=>say(q));else if(navigator.userActivation?.isActive)say(q);else msg('Нажми на вопрос, чтобы услышать Лапиша.',true)
}
function accepts(k,v){
 let [,,,pol,p]=chat[k]
 if(k===7)return /^(yes|no|yes you can|no you cant|no you cannot|of course|you can)$/.test(v)
 if(pol==='either')return /^(yes|no|yes i do|no i dont|i do|i dont)$/.test(v.replace(/do not/g,'dont'))||[k===5?'i like the sea':'i want a fish',k===5?'i dont like the sea':'i dont want a fish'].includes(v.replace(/do not/g,'dont'))
 const tail=p+' '+(pol==='yes'?'did':'didnt')
 return [pol,pol+' '+tail,tail].includes(v)
}
function respond(s){
 if(!s.trim()||i>=chat.length)return
 stop();input.value=s
 const v=norm(s)
 if(!accepts(i,v)){mood='help';return wrong('Попробуй ещё раз. '+chat[i][1])}
 mood='happy';window.elTrack?.(true);if(!scores.has(slide+'-'+i))scores.set(slide+'-'+i,true)
 let reply=chat[i][5]||(/^(no|i dont|i do not)/.test(v)?'Oh!':i===7?'Thank you!':'Me too!')
 i++;talk(reply,s)
}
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
$('jump').innerHTML=titles.map((t,k)=>'<option value="'+k+'">'+(k+1)+' / 13</option>').join('')
$('jump').onchange=e=>go(+e.target.value)
go((parseInt(new URLSearchParams(location.search).get('slide'))||1)-1)
