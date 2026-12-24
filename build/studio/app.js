(() => {
'use strict';
const tag=document.currentScript, lesson=+tag.dataset.lesson, role=tag.dataset.role;
const root=tag.src?new URL('../',tag.src):new URL(document.baseURI);
const doc=document.documentElement;
doc.dataset.elPage=role;
// Some phone browsers report a tablet-sized layout viewport at reduced page zoom.
// Use layout measurements, never visualViewport.scale (pinch zoom stays available).
function fitPhone(){
 const w=doc.clientWidth||window.innerWidth;
 const screenShort=Math.min(screen.width,screen.height);
 const portrait=matchMedia('(orientation:portrait)').matches;
 const iphone=/iPhone|iPod/i.test(navigator.userAgent);
 const installed=navigator.standalone===true || matchMedia('(display-mode: standalone)').matches;
 const entry=doc.dataset.elLaunch==='app';
 const tall=w<=1100 && matchMedia('(max-aspect-ratio:2/3)').matches;
 const mobile=entry || installed || iphone || matchMedia('(pointer:coarse)').matches;
 const phone=mobile && (iphone || screenShort<=540 || tall);
 const target=screenShort>0 && screenShort<=540 ? screenShort : 393;
 const scale=phone && w>540 && portrait ? Math.min(2.8,w/target) : 1;
 if(scale>1.1){
  doc.style.setProperty('--el-scale',String(scale));
  doc.style.zoom=String(scale);
 }else{
  doc.style.removeProperty('--el-scale');
  doc.style.removeProperty('zoom');
 }
}
fitPhone();
addEventListener('resize',fitPhone);
addEventListener('pageshow',fitPhone);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitPhone()});
addEventListener('orientationchange',()=>requestAnimationFrame(fitPhone));
const key='english-logic.studio.v2';
const $=(s,p=document)=>p.querySelector(s);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localDay=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
let state={days:[],scores:{},errors:[],words:[],dark:false,mastered:[]}, offline=false;
function read(){try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{offline=true}}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{offline=true}}
read();
const themeKey='english-logic.theme.v1',themeMedia=matchMedia('(prefers-color-scheme:dark)');let themeMode='system';try{if(!localStorage.getItem(themeKey)&&state.dark===true)localStorage.setItem(themeKey,'dark')}catch{}const theme=()=>{try{themeMode=localStorage.getItem(themeKey)||'system'}catch{}const effective=themeMode==='system'?(themeMedia.matches?'dark':'light'):themeMode;state.dark=['dark','graphite','blue'].includes(effective);doc.dataset.elTheme=state.dark?'night':'day';doc.dataset.theme=effective;const color=document.querySelector('meta[name=theme-color]');if(color)color.content=state.dark?({graphite:'#18191c',blue:'#101926'}[effective]||'#000000'):'#fff8e9';};themeMedia.addEventListener('change',theme);
theme();
const topics=['На рыбалке','На кухне','После ужина','На пикнике','У озера','На развилке','В парке','У кастрюли','Кот и мышонок','Фотоальбом Рейчел','Кот на яблоне','Тайное свидание','Одна луна на двоих','Незваный пассажир','Необитаемый остров','Случайные кинозвёзды'];
const rules=['С I ставим am, с you — are.','С he, she и it ставим is.','С we и they ставим are.','Для отрицания поставь not после am, is или are.','В вопросе с to be перенеси am, is или are в начало.','Where — где, who — кто, why — почему, what — что.','Для действия нужен смысловой глагол. С he, she и it добавь -s или -es.','В вопросе о действии ставь does с he, she, it. С остальными используй do. После них глагол без -s.','После don’t и doesn’t глагол идёт без -s. С he, she и it выбирай doesn’t.','Повтори формы to be и вопросы о действиях.','Can — могу, can’t — не могу. I can jump. Я умею прыгать. Чтобы спросить, начни с can. Can I jump?','Сейчас — am, is или are + действие с -ing. Добавь not после помощника или перенеси помощника вперёд для вопроса.','Обычно — Present Simple. Сейчас — am, is или are + глагол с -ing.','В прошлом к правильному глаголу добавь -ed. После Did оставь глагол без -ed.','После didn’t ставим глагол без окончания -ed.'];
// Each row contains a translation, a sentence, the missing word and distractors.
const deck=[
['Я Лео.','I _ Leo.','am','are','is'],
['Ты Брэд.','You _ Brad.','are','is','am'],
['Я на рыбалке.','I _ fishing.','am','is','are'],
['Он дома.','He _ at home.','is','are','am'],
['Она счастлива.','She _ happy.','is','are','am'],
['Это рыба.','It _ a fish.','is','are','am'],
['Мы сыты.','We _ full.','are','is','am'],
['Они друзья.','They _ friends.','are','am','is'],
['Мы дома.','_ are at home.','We','He','I'],
['Мы не дома.','We are _ at home.','not','no','do'],
['Он не устал.','He _ not tired.','is','am','are'],
['Я не голодна.','I _ not hungry.','am','are','is'],
['Мы готовы?','_ we ready?','Are','Is','Am'],
['Она у озера?','_ she at the lake?','Is','Are','Am'],
['Я опоздала?','_ I late?','Am','Are','Is'],
['Где мы?','_ are we?','Where','Who','Why'],
['Кто они?','_ are they?','Who','What','Where'],
['Почему ты здесь?','_ are you here?','Why','What','Who'],
['Рейчел видит кота.','Rachel _ the cat.','sees','see','is see'],
['Кот рыжий.','The cat _ orange.','is','does','are'],
['Они видят кота.','They _ the cat.','see','sees','are see'],
['Он любит мясо?','_ he like meat?','Does','Do','Is'],
['Ты любишь мясо?','_ you like meat?','Do','Does','Are'],
['Кот ест рыбу?','Does the cat _ fish?','eat','eats','eating'],
['Я не хочу тебя ловить.','I _ want to catch you.','don’t','doesn’t','am not'],
['Он меня не видит.','He _ see me.','doesn’t','don’t','isn’t'],
['Кот не ест мясо.','The cat doesn’t _ meat.','eat','eats','eating'],
['Они сыты?','_ they full?','Are','Is','Do'],
['Он хочет помочь мышонку?','_ he want to help the mouse?','Does','Is','Do'],
['Она не дома.','She _ not at home.','is','are','does'],
['Кот умеет прыгать.','The cat _ jump.','can','is','does'],
['Я не могу до него дотянуться.','I _ reach him.','can’t','am not','doesn’t'],
['Ты можешь мне помочь?','_ you help me?','Can','Does','Are'],
['Брэд ведёт машину.','Brad _ driving.','is','am','are'],
['Он не прячется.','He _ hiding.','is not','do not','are not'],
['Они едят?','_ they eating?','Are','Is','Do'],
["Анджелина сейчас держит серую кошку.","Angelina _ the gray cat now.","is holding","holds","are holding"],
["Рэйчел часто сидит здесь по вечерам.","Rachel often _ here in the evening.","sits","is sitting","sit"],
["Сейчас они смотрят на одну и ту же луну.","They _ at the same moon now.","are looking","look","is looking"],
['Брэд открыл чемодан.','Brad _ the suitcase.','opened','open','opening'],
['Кошка прыгнула в чемодан.','The cat _ into the suitcase.','jumped','jump','jumps'],
['Брэд открыл чемодан?','Did Brad _ the suitcase?','open','opens','opened'],
['Брэд не развёл костёр.',"Brad didn't _ a fire.",'make','made','makes'],
['Анджелина не позвонила.',"Angelina didn't _.",'call','called','calls'],
['Они не ели.',"They didn't _.",'eat','eats','eating'],
['Она была счастлива.','She _ happy.','was','were','is'],
['Они были вместе.','They _ together.','were','was','are'],
['Брэд был здесь.','Brad _ here.','was','were','is']
];
// The same frame is used by the lesson, home, catalog and practice.
const lessonPhotos=[
  null, ...Array.from({length:6},(_,i)=>'lesson-10/photo-'+(i+1)+'.webp'),
  'lesson-7/art/park.webp',
  'lesson-10/photo-8.webp',
  'lesson-10/photo-9.webp',
  'lesson-10/rachel-album-cover.webp',
  'lesson-11/scene-0.webp',
  'lesson-12/2.webp',
  'lesson-13/7.webp',
  'lesson-14/8.webp',
  'lesson-15/photos/5.webp', 'lesson-16/01-film.webp'
];
const photo=n=>new URL(lessonPhotos[n]||'menu-cover.png',root).href;
window.elLessonPhoto=photo;
const sentence=i=>deck[i][1].replace('_',deck[i][2]);
const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
function total(){return Object.values(state.scores).reduce(([a,b],[x,y])=>[a+x,b+y],[0,0])}
function streak(){let day=localDay(),n=0;if(!state.days.includes(day))day--;while(state.days.includes(day--))n++;return n}
function activity(correct=false){if(correct){state.daily||={};state.daily[localDay()]=(state.daily[localDay()]||0)+1}if(!state.days.includes(localDay()))state.days.push(localDay())}
let panel, box, recognition, current=lesson<=topics.length&&lesson||1;
function stats(){
 daily();
 const [hits,attempts]=total();
 const el=$('#elStats');
 if(el)el.dataset.streak=streak()+' дн.';
 if(el)el.textContent='Серия · '+streak()+' дн.   ✓ '+hits;
 const meter=$('#elMeter');
 if(meter)meter.textContent=attempts?Math.round(hits/attempts*100)+'% верно':'Мой прогресс';
}
function record(ok,n,id){
 if(!n||n>topics.length)return;
 const pair=state.scores[n] ||= [0,0];
 pair[1]++; if(ok)pair[0]++;
 activity(ok);
 if(!ok&&!state.errors.includes(id))state.errors.push(id);
 if(ok&&typeof id==='number'&&!miss){
  state.errors=state.errors.filter(x=>x!==id&&x!=='topic'+n);
  if(!state.mastered.includes(id))state.mastered.push(id);
 }
 save();stats();
}
window.elTrack=ok=>{
 record(Boolean(ok),lesson,'topic'+lesson);
 const el=$('#elPulse');
 if(el){el.textContent=ok?'✓ Верно':'Тема для повтора';el.dataset.good=String(!!ok);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate?.([{transform:'scale(.94)'},{transform:'scale(1.05)'},{transform:'none'}],350);}
};
document.addEventListener('el9:correct',()=>window.elTrack(true));
const clips=new Set(/* voice manifest */);
let player=null,utterance=null;
function stop(){
 if(recognition){recognition.onend=recognition.onerror=recognition.onresult=null;recognition.abort();recognition=null}
 if(player){player.pause();player=null}
 if(utterance){utterance=null;window.speechSynthesis?.cancel()}
}
function useVoice(text){
 const fail=()=>notice('Не удалось воспроизвести звук. Проверь подключение и нажми ещё раз.');
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){fail();return}
 const u=utterance=new SpeechSynthesisUtterance(text);
 u.lang='en-US';u.rate=.83;
 u.onend=()=>{if(utterance===u)utterance=null};
 u.onerror=()=>{if(utterance===u){utterance=null;fail()}};
 speechSynthesis.resume();
 speechSynthesis.speak(u);
}
if(role==='lesson')window.elReadTerm=speak;
function speak(text){
 stop();
 const file=text.toLowerCase().trim().replace(/[’',]/g,'').replace(/[.?!]+$/,'').replace(/ +/g,'-')+'.mp3';
 if(!clips.has(file)){useVoice(text);return}
 // Start playback inside the tap handler, including on iOS.
 const audio=player=new Audio(new URL('studio/voice/'+file,root).href);
 const fallback=()=>{if(player===audio){player=null;useVoice(text)}};
 audio.onerror=fallback;
 audio.onended=()=>{if(player===audio)player=null};
 audio.play().catch(fallback);
}
function notice(text){const el=$('#elMessage');if(el)el.textContent=text}
function saveWord(word,ru){
 const existing=state.words.findIndex(w=>w.word===word&&w.ru===ru);
 if(existing>=0)return false;
 state.words.push({word,ru,due:localDay(),stage:0});save();return true;
}
if(lesson===13)window.elReviewWord=(word,ru)=>{
 const card=state.words.find(w=>w.word===word&&w.ru===ru);
 if(!card)return saveWord(word,ru);
 card.due=localDay();card.stage=0;save();
};
window.elSaveButton=(li,word,ru)=>{
 const b=document.createElement('button');b.className='elSave';b.type='button';
 b.ariaLabel='Сохранить в словарь: '+word;
 b.textContent=state.words.some(w=>w.word===word&&w.ru===ru)?'✓':'+';
 b.onclick=()=>{saveWord(word,ru);b.textContent='✓'};li.append(b);
};
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>';
const art=n=>'<img class="elArt" src="'+photo(n)+'" alt="'+topics[n-1]+'">';
const pick=()=>'<select aria-label="Тема тренировки" id="elTopic">'+topics.map((t,i)=>'<option value="'+(i+1)+'" '+(current===i+1?'selected':'')+'>'+(i+1)+' · '+t+'</option>').join('')+'</select>';
function draw(title,content){
 stop();
 box.innerHTML='<div class="top">'+'<a class="link" href="'+root.href+'">English Logic</a>'+btn('close','Закрыть ×','link')+'</div><h2>'+title+'</h2>'+content+
 '<div role="status" id="elMessage"></div>'+(offline?'<p>Браузер блокирует сохранение. Данные доступны до закрытия страницы.</p>':'');
 if(!panel.open){
  document.dispatchEvent(new Event('el:practice'));
  panel.showModal();
 }panel.scrollTop=0;
 const select=$('#elTopic');if(select)select.onchange=()=>{current=+select.value;practice()};
}
function practice(){
 draw('Практика',pick()+art(current)+'<p>'+rules[current-1]+'</p>'+
 btn('start','Начать · 3 задания →','primary')+
 workshops()+btn('voice','Произношение')+btn('retry','Работа над ошибками · '+state.errors.length)+btn('words','Личный словарь · '+state.words.length)+btn('progress','Прогресс и карта курса'));
}
function progress(){
 const [hits,attempts]=total(),percent=attempts?Math.round(100*hits/attempts):0;
 draw('Мой прогресс','<div class="metrics"><b>'+percent+'%<small>Точность</small></b><b>'+hits+'/'+attempts+'<small>Верно</small></b><b>'+streak()+'<small>Дней подряд</small></b></div>'+
 '<p>Точность учитывает проверенные ответы в уроках и практике, включая повторные попытки.</p>'+
 week()+btn('retry','Повторить ошибки · '+state.errors.length,'primary')+
 '<h3>Маршрут обучения</h3><div class="route"><b>A0</b> → A1 → A2 → B1 → B2</div><p>Доступен A0. Остальные уровни в планах.</p><h3>Без подсказок · '+state.mastered.length+' из 30</h3>'+
 topics.map((t,i)=>btn('topic:'+i,'<span>'+(i+1)+' · '+t+'</span><b>'+state.mastered.filter(x=>Math.floor(x/3)===i).length+'/3</b>','row')).join(''));
}
let queue=[],step=0,clean=0,miss=false,voiceIndex=0;
function run(ids){
 queue=ids;step=clean=0;
 if(!queue.length)return draw('Ошибок нет','<p>Здесь появятся задания на темы, в которых были ошибки.</p>'+btn('start','Тренироваться','primary'));
 task();
}
function task(){
 if(step===queue.length)return draw('Ты молодец!',art(3)+'<h3>С первой попытки · '+clean+' из '+step+'</h3>'+(state.errors.length?btn('retry','Закрепить ошибки · '+state.errors.length,'primary'):'')+btn('progress','Мой прогресс')+btn('practice','Выбрать тему'));
 miss=false;
 const i=queue[step],row=deck[i];current=1+Math.floor(i/3);
 draw('Шаг '+(step+1)+' из '+queue.length,'<progress max="'+queue.length+'" value="'+step+'"></progress>'+art(current)+
 '<p>'+row[0]+'</p><h3 lang="en">'+row[1].replace('_','____')+'</h3><div class="choices">'+shuffle([2,3,4]).map(x=>btn('answer:'+x,row[x])).join('')+'</div><div id="elResult" role="status"></div>');
}
const avatar=name=>new URL('lesson-1/images/'+name+'-avatar.jpg',root).href;
function reaction(ok){
 const who=ok?'leo':'brad';
 return '<div class="elReaction"><img src="'+avatar(who)+'" alt="'+(ok?'Лео':'Брэд')+'"><p class="'+(ok?'win':'bad')+'">'+
 (ok?'✓ Правильно!':('Неверно. '+rules[current-1]))+'</p></div>';
}
function answer(x){
 const i=queue[step],ok=x===2;
 record(ok,current,i);
 if(!ok){miss=true;$('[data-act="answer:'+x+'"]').disabled=true;$('#elResult').innerHTML=reaction(false);return}
 if(!miss)clean++;
 $('progress',box).value=step+1;
 $('.choices',box).remove();
 $('h3',box).textContent=sentence(i);
 $('#elResult').innerHTML=reaction(true)+btn('next',step+1===queue.length?'Итоги':'Далее →','primary')+btn('listen','Послушать')+btn('save','В словарь');
 $('[data-act="next"]').focus({preventScroll:true});
}
function words(){
 const due=state.words.filter(w=>w.due<=localDay());
 draw('Личный словарь',(due.length?btn('review','Повторить сегодня · '+due.length,'primary'):'')+
 '<p>Сохраняй слова кнопкой «+» в разделе «Слова» или добавляй фразы после ответа. Интервалы повторения — 1, 3, 7, 14 и 30 дней.</p>'+
 '<a href="'+new URL('words/',root).href+'">Все слова курса →</a>'+
 state.words.map((w,i)=>'<div class="word">'+btn('sound:'+i,'▶ '+escape(w.word),'link')+'<p>'+escape(w.ru)+'</p><small>'+ (w.due<=localDay()?'Сегодня':'Через '+(w.due-localDay())+' дн.')+'</small>'+btn('delete:'+i,'Убрать','link')+'</div>').join(''));
}
let card;
function review(){
 card=state.words.find(w=>w.due<=localDay());
 if(!card)return words();
 draw('Вспомни перевод','<h3>'+escape(card.word)+'</h3>'+btn('hear','Послушать')+btn('show','Показать перевод','primary')+
 '<div hidden id="elBack"><p>'+escape(card.ru)+'</p>'+btn('known','Помню','primary')+btn('again','Повторить завтра')+'</div>');
}
function voice(){
 const i=(current-1)*3+voiceIndex;
 const available=window.SpeechRecognition||window.webkitSpeechRecognition;
 draw('Произношение',art(current)+'<h3 lang="en">'+sentence(i)+'</h3><p>'+deck[i][0]+'</p>'+btn('example','Послушать пример')+
 (available?'<p>Браузер может отправлять речь своему сервису распознавания. Сравним распознанные слова с фразой.</p>'+btn('mic','Включить микрофон','primary'):'<p>Здесь распознавание речи недоступно. Прослушай пример и повтори вслух.</p>')+
 '<p id="elTranscript" role="status"></p>'+btn('another','Другая фраза →'));
}
function listen(){
 stop();
 const field=$('#elTranscript'),norm=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z ]/g,'').trim().replace(/ +/g,' ');
 try{
  const R=window.SpeechRecognition||window.webkitSpeechRecognition,r=recognition=new R();
  r.lang='en-US';r.continuous=false;
  field.textContent='Говори…';
  r.onresult=e=>{
   const text=e.results[0][0].transcript,match=norm(text)===norm(sentence((current-1)*3+voiceIndex));
   field.textContent=(match?'✓ Фраза совпала! ':'Сравни с примером. Распознано — ')+text;
   if(match){activity();save();stats()}
  };
  r.onerror=()=>field.textContent='Не удалось распознать речь. Проверь доступ к микрофону.';
  r.onend=()=>{recognition=null;if(field.textContent==='Говори…')field.textContent='Попробуй ещё раз.'};
  r.start();
 }catch{field.textContent='Браузер не разрешил запись.'}
}
const actions={
 practice,progress,words,review,close:()=>panel.close(),
 topic:i=>{current=i+1;practice()},
 start:()=>run([0,1,2].map(i=>3*(current-1)+i)),
 retry:()=>run([...new Set(state.errors.map(id=>typeof id==='number'?id:(+id.slice(5)-1)*3))]),
 answer,next:()=>{step++;task()},listen:()=>speak(sentence(queue[step])),
 save:()=>{const i=queue[step];saveWord(sentence(i),deck[i][0]);notice('Фраза в словаре')},
 sound:i=>speak(state.words[i].word),
 delete:i=>{state.words.splice(i,1);save();words()},
 hear:()=>speak(card.word),
 show:()=>{$('#elBack').hidden=false;$('[data-act="show"]').hidden=true},
 known:()=>{card.due=localDay()+[1,3,7,14,30][card.stage];card.stage=Math.min(4,card.stage+1);activity();save();stats();review()},
 again:()=>{card.due=localDay()+1;card.stage=0;activity();save();stats();review()},
 voice:()=>{voiceIndex=0;voice()},example:()=>speak(sentence((current-1)*3+voiceIndex)),mic:listen,
 another:()=>{voiceIndex=(voiceIndex+1)%3;voice()},
 theme:()=>{try{localStorage.setItem(themeKey,state.dark?'light':'dark')}catch{}theme();save();if($('#elTheme'))$('#elTheme').textContent=state.dark?'Светлая':'Тёмная'},
 library:()=>draw('Библиотека',btn('words','Личный словарь','primary')+'<a href="'+new URL('books/',root).href+'">Книги →</a><a href="'+new URL('words/',root).href+'">Слова курса →</a>')
};
// Insert workshop
if(role==="tracking"){addEventListener("pageshow",read);return}
window.addEventListener('click',e=>{
 const target=e.target.closest('button');
 if(!target)return;
 let action=target.closest('#elPanel,.elBar,.hub')?target.dataset.act:null;
 if(target.closest('[data-el-global-header] nav'))action=({'Практика':'practice','Прогресс':'progress','Библиотека':'library'})[target.textContent.trim()];
 if(!action||!panel)return;
 e.preventDefault();e.stopImmediatePropagation();
 document.dispatchEvent(new CustomEvent('el:action',{detail:target}));
 const [name,arg]=action.split(':');actions[name](Number(arg));
},true);
function init(){
 panel=document.createElement('dialog');panel.id='elPanel';panel.setAttribute('aria-label','English Logic');
 panel.innerHTML='<div id="elBox"></div>';document.body.append(panel);box=panel.firstChild;
 panel.onclose=()=>{stop();daily()};
 panel.onclick=e=>{if(e.target===panel)panel.close()};
 const header=$('[data-el-global-header]')||$('header');
 if(!header)return;
 const bar=document.createElement('div');bar.className='elBar';
 bar.innerHTML=(lesson?'<a href="'+root.href+'">← Уроки</a><span id="elPulse" aria-live="polite">Урок '+lesson+'</span>':'')+
 btn(role==='words'?'words':'practice',role==='words'?'Мой словарь':'Практика','elMain')+
 '<button id="elMeter" data-act="progress">Мой прогресс</button><button id="elTheme" data-act="theme">'+(state.dark?'Светлая':'Тёмная')+'</button>';
 if(role==='home'){
  try{current=Math.min(topics.length,Math.max(1,Number(localStorage.getItem('english-logic.home.v1.last'))||1))}catch{}
  mountWorkshop();
  document.querySelectorAll('.wheel article').forEach((el,i)=>{
   if(i>=topics.length)return;
   const pic=new Image();pic.loading='lazy';pic.src=photo(i+1);pic.alt='';pic.className='elMini';
   $('.number',el).replaceWith(pic);
   $('small',el).textContent='Урок '+(i+1)+' · '+topics[i];
  });
 }else header.after(bar);
 const top=$('[data-el-global-header] > div > span');
 if(top){
  for(const node of [...top.childNodes])if(node.nodeType===3)node.remove();
  const el=document.createElement('span');el.id='elStats';top.prepend(el);
 }
 stats();
 if(role==='home'&&['#practice','#progress','#library'].includes(location.hash))actions[location.hash.slice(1)]();
}
document.addEventListener('DOMContentLoaded',init);
addEventListener('pagehide',stop);
addEventListener('pageshow',()=>{read();stats();theme()});
})();
