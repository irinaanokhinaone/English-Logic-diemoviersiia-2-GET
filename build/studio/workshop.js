// Runs inside the studio module and shares its saved state, speech and navigation.
const scenes=[
 [['Hi! I’m Brad. What’s your name?','I’m Leo.','Я Лео.'],['Are you ready to fish?','Yes, I am.','Да, готов.'],['Am I in your way?','No, you aren’t.','Нет, ты не мешаешь.']],
 [['Where is Leo?','He is at home.','Он дома.'],['Is Rachel happy?','Yes, she is.','Да, она счастлива.'],['What is on the table?','It is a fish.','Это рыба.']],
 [['Are we hungry?','No, we are full.','Нет, мы сыты.'],['Where are Brad and Leo?','They are in the kitchen.','Они на кухне.'],['Are they tired?','Yes, they are.','Да, они устали.']],
 [['Are you at home?','No, I am not at home.','Нет, я не дома.'],['Is Brad hungry?','No, he is not hungry.','Нет, он не голоден.'],['Are we late?','No, we are not late.','Нет, мы не опоздали.']],
 [['You look worried.','Are we late?','Мы опоздали?'],['No, we have time.','Is Rachel ready?','Рейчел готова?'],['Yes, she is.','Are the bikes here?','Велосипеды здесь?']],
 [['I can see the lake.','Where are we?','Где мы?'],['We are at the fork in the road.','Who is that?','Кто это?'],['It’s Brad.','Why is he here?','Почему он здесь?']],
 [['What does Rachel see?','She sees a cat.','Она видит кота.'],['What colour is it?','It is orange.','Он рыжий.'],['Does it like the basket?','Yes, it likes the basket.','Да, ему нравится корзина.']],
 [['The cat looks hungry.','Does he like meat?','Он любит мясо?'],['Yes, he does.','Do we have any meat?','У нас есть мясо?'],['No, but we have fish.','Does he eat fish?','Он ест рыбу?']],
 [['Do you want to catch me?','No, I don’t.','Нет, не хочу.'],['Does the cat see us?','No, he doesn’t.','Нет, не видит.'],['What does he want?','He wants to help.','Он хочет помочь.']],
 [['Who is in this photo?','It is Rachel.','Это Рейчел.'],['Where is she?','She is at the lake.','Она у озера.'],['Does she like fishing?','Yes, she does.','Да, ей нравится рыбалка.']],
 [['Where is the cat?','He is in the tree.','Он на дереве.'],['Can you reach him?','No, I can’t.','Нет, не могу.'],['Can Leo help?','Yes, he can.','Да, может.']],
 [['Is Brad driving?','Yes, he is.','Да, он ведёт машину.'],['Are the cats sleeping?','No, they are not.','Нет, они не спят.'],['What are they doing?','They are eating.','Они едят.']],
 [['What is Angelina holding?','She is holding the gray cat.','Она держит серую кошку.'],['Where does the cat usually sleep?','She sleeps in a basket.','Она спит в корзинке.'],['What are the cats looking at now?','They are looking at the moon.','Они смотрят на луну.']],
 [['Did Brad open the suitcase?','Yes, he did.','Да, открыл.'],['What was inside?','A cat.','Кошка.'],['Did she stay home?','No, she didn’t.','Нет, не осталась.']],
 [['Did Brad make a fire?', "No, he didn't.",'Нет, не развёл.'],['Did Angelina call?', "No, she didn't.",'Нет, не позвонила.'],['Did the cat catch a fish?', 'Yes, she did.','Да, поймала.']],
 [['Where are the actors?','They are here.','Они здесь.'],['Did the cat want a fish?','Yes, she did.','Да, хотела.'],['Do you like the film?','Yes, I do.','Да, нравится.']]
];
const lexicon=[
 'lake озеро|fish рыба|friend друг|boat лодка|ready готов',
 'table стол|kitchen кухня|home дом|happy счастливый|plate тарелка',
 'dinner ужин|full сытый|hungry голодный|tired уставший|together вместе',
 'picnic пикник|forest лес|outside снаружи|grass трава|food еда',
 'bike велосипед|late поздно|water вода|time время|here здесь',
 'where где|why почему|what что|who кто|road дорога',
 'orange рыжий|cat кот|basket корзина|see видеть|small маленький',
 'meat мясо|pot кастрюля|eat есть|like нравиться|milk молоко',
 'mouse мышь|catch ловить|want хотеть|help помогать|know знать',
 'photo фотография|album альбом|look смотреть|remember помнить|story история',
 'jump прыгать|tree дерево|reach дотянуться|ladder лестница|garden сад',
 'football футбол|watch смотреть|drive вести машину|sleep спать|smile улыбаться',
 'moon луна|basket корзинка|hold держать|window окно|often часто',
 'suitcase чемодан|open открывать|jump прыгать|plane самолёт|seat кресло',
 'island остров|boat лодка|sea море|fire огонь|fish рыба',
 'was был, была|were были|actor актёр|film фильм|star звезда'
].map(set=>set.split('|').map(pair=>pair.split(' ')));
let mode='talk', round=0, right=0, order=[], picked=[], left=null, pairs=[], misses=new Set();
const workshopNames={talk:'Диалог',build:'Собери фразу',ear:'На слух',match:'Пары'};
function workshops(){
 return '<div class="workshops">'+Object.entries(workshopNames).map(([m,title])=>btn(m,title)).join('')+'</div>';
}
const todayCount=()=>state.daily?.[localDay()]||0;
function daily(){
 const count=todayCount();
 const ring=$('#goalRing');
 if(ring){
  ring.style.setProperty('--done',Math.min(100,count*20)+'%');
  ring.textContent=Math.min(5,count)+'/5';
  $('#goalTitle').textContent=count>=5?'Цель достигнута!':'Пять верных ответов';
  $('#goalNote').textContent=count>=5?'Сегодня верно · '+count:'Занимайся в любом режиме';
  $('#errCount').textContent=state.errors.length;
  $('#wordCount').textContent=state.words.filter(w=>w.due<=localDay()).length;
 }
 document.querySelectorAll('.wheel article').forEach(el=>{
  const n=+el.dataset.number;
  const count=state.mastered.filter(i=>Math.floor(i/3)+1===n).length;
  el.style.setProperty('--progress',count*100/3+'%');
  if(count)el.title='Грамматика без подсказок · '+count+' из 3';
 });
}
function week(){
 return '<div class="week">'+Array.from({length:7},(_,i)=>{
  const day=localDay()-6+i, n=state.daily?.[day]||0;
  const date=new Date(day*86400000).toLocaleDateString('ru-RU',{weekday:'short',timeZone:'UTC'});
  return '<div><b>'+n+'</b><i style="height:'+Math.min(64,5+n*10)+'px"></i>'+date+'</div>';
 }).join('')+'</div><small>Верные ответы за последние 7 дней</small>';
}
function startMode(m){
 mode=m;round=right=0;misses.clear();
 if(mode==='match')return matching();
 stepMode();
}
function modeScore(ok){
 const pair=state.scores[current]||=[0,0];pair[1]++;
 if(ok){pair[0]++;if(!misses.has(round))right++}
 else{misses.add(round);const id='topic'+current;if(!state.errors.includes(id))state.errors.push(id)}
 activity(ok);save();stats();
}
function finishMode(){
 const k=mode+'-'+current;
 state.best||={};state.best[k]=Math.max(state.best[k]||0,right);
 save();
 const next={talk:'build',build:'ear',ear:'match',match:'talk'}[mode];
 draw('Готово!',art(current)+'<h3>С первой попытки · '+right+' из '+(mode==='match'?5:3)+'</h3><p>Лучший результат в этой теме · '+state.best[k]+'</p>'+
 btn(next,'Дальше · '+workshopNames[next],'primary')+btn(mode,'Ещё раз')+btn('practice','Выбрать тему'));
}
function matching(){
 const set=lexicon[current-1];
 left=null;pairs=[];
 const col=j=>shuffle([0,1,2,3,4]).map(i=>btn((j?'ru:':'en:')+i,set[i][j])).join('');
 draw('Найди пары','<p>Выбери английское слово и его перевод.</p><progress value="0" max="5"></progress><div class="pairGrid"><div>'+col(0)+'</div><div>'+col(1)+'</div></div><div id="pairInfo"></div>');
}
function chooseLeft(i){
 left=i;
 box.querySelectorAll('[data-act^="en:"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='en:'+i));
 speak(lexicon[current-1][i][0]);
}
function chooseRight(i){
 if(left===null)return notice('Сначала выбери слово слева.');
 round=left;modeScore(i===left);
 if(i!==left)return notice('Неверно. Попробуй другой перевод.');
 pairs.push(i);
 for(const side of ['en','ru'])$('[data-act="'+side+':'+i+'"]',box).disabled=true;
 $('progress',box).value=pairs.length;left=null;
 notice('✓ '+lexicon[current-1][i].join(' — '));
 $('#pairInfo').innerHTML=btn('keepPair:'+i,'В словарь · '+lexicon[current-1][i][0])+(pairs.length===5?btn('end','Итоги','primary'):'');
}
function sample(){
 const i=(current-1)*3+round;
 return mode==='talk'?scenes[current-1][round].slice(1):[sentence(i),deck[i][0]];
}
function stepMode(){
 if(round>=3)return finishMode();
 const [en,ru]=sample();
 let content='<progress max="3" value="'+round+'"></progress>';
 if(mode==='talk'){
  const scene=scenes[current-1];
  content+=art(current)+'<div class="speech">'+escape(scene[round][0])+btn('sayLine','▷ Слушать','link')+'</div><p>Ответь по-английски · '+ru+'</p>'+
   '<div id="attempt">'+shuffle([0,1,2]).map(i=>btn('reply:'+i,scene[i][1])).join('')+'</div>';
 }else{
  const words=en.replace(/[.?!]$/,'').split(' ');
  order=shuffle(words.slice());picked=[];
  const sequential=()=>[order,order.slice().reverse()].some(v=>v.join(' ')===words.join(' '));
  if(sequential()&&words.length>2)[order[0],order[1]]=[order[1],order[0]];
  content+=(mode==='ear'?'<div class="soundwave">'+Array.from({length:29},(_,i)=>'<i style="height:'+(10+Math.abs(Math.sin(i*37))*44)+'px"></i>').join('')+'</div>'+btn('speakLine','▷ Слушать фразу','primary')+btn('hint','Показать перевод'):'<p>'+ru+'</p>')+
   '<div id="attempt"><div id="answerLine" aria-live="polite"></div><div class="tokens">'+order.map((w,j)=>btn('token:'+j,escape(w))).join('')+'</div>'+
   btn('undo','← Убрать слово','link')+btn('checkLine','Проверить','primary')+'</div>';
 }
 draw(workshopNames[mode]+' · '+(round+1)+'/3',content+'<div id="feedbackLine" role="status"></div>');
 if(mode!=='talk')updateLine();
 if(mode==='ear')speak(en);
}
function updateLine(){
 $('#answerLine').textContent=picked.map(i=>order[i]).join(' ')||'Выбирай слова по порядку';
 box.querySelectorAll('[data-act^="token:"]').forEach((el,i)=>el.disabled=picked.includes(i));
 $('#feedbackLine').textContent='';
}
function verdict(ok){
 modeScore(ok);
 if(!ok){
  $('#feedbackLine').innerHTML=reaction(false);
  if(mode==='talk')$('.bad',$('#feedbackLine')).textContent='Неверно. Сверь ответ с переводом реплики.';
  return;
 }
 const [en,ru]=sample();
 $('#attempt').remove();$('progress',box).value=round+1;
 $('#feedbackLine').innerHTML=reaction(true)+'<h3>'+escape(en)+'</h3><p>'+escape(ru)+'</p>'+btn('forwardLine',round===2?'Итоги':'Далее →','primary')+btn('keepLine','В словарь')+btn('speakLine','▷ Послушать');
 $('[data-act="forwardLine"]').focus({preventScroll:true});
 speak(en);
}
function goal(){
 const pending=state.errors;
 if(pending.length)return actions.retry();
 const ids=shuffle(deck.map((_,i)=>i)).sort((a,b)=>Number(state.mastered.includes(a))-Number(state.mastered.includes(b)));
 run(ids.slice(0,5));
}
function mountWorkshop(){
 const cover=$('.feature');
 const hub=document.createElement('section');hub.className='hub';
 const pictures=current<8?[1,2,4,5].map(photo):['lesson-6/story/art/fishing.webp','lesson-7/art/ride-basket.webp','lesson-8/cat-dinner.webp','lesson-9/cat-mouse-bike.webp'];
 const desc=['Выбери реплику','Расставь слова','Пойми на слух','Найди перевод'];
 hub.innerHTML='<div class="dayHead"><h2>Сегодня</h2>'+btn('theme',state.dark?'Светлая':'Тёмная','switch')+'</div>'+
 '<button data-act="goal" class="goal"><b id="goalRing"></b><span><strong id="goalTitle"></strong><small id="goalNote"></small></span><i>→</i></button>'+
 '<div class="modes">'+Object.entries(workshopNames).map(([key,name],i)=>'<button data-act="selectMode:'+i+'"><img alt="" src="'+new URL(pictures[i],root).href+'"><span><strong>'+name+'</strong><small>'+desc[i]+'</small></span></button>').join('')+'</div>'+
 '<div class="quick"><button data-act="retry">Ошибки <b id="errCount"></b></button><button data-act="words">Повторить <b id="wordCount"></b></button><button data-act="progress" id="elMeter"></button></div>';
 cover.after(hub);$('.switch',hub).id='elTheme';
 const title=$('.catalog .title');
 title.insertAdjacentHTML('afterend','<input id="findLesson" autocomplete="off" type="search" placeholder="Найти урок по теме или номеру" aria-label="Найти урок">');
 $('#findLesson').oninput=()=>document.dispatchEvent(new Event('el:filter'));
}
Object.assign(actions,{
 goal,selectMode:i=>{
  const m=Object.keys(workshopNames)[i];
  draw(workshopNames[m],pick()+art(current)+btn(m,'Начать →','primary'));
  $('#elTopic').onchange=e=>{current=+e.target.value;$('.elArt',box).src=photo(current);$('.elArt',box).alt=topics[current-1]};
 },
 talk:()=>startMode('talk'),build:()=>startMode('build'),match:()=>startMode('match'),ear:()=>startMode('ear'),
 en:chooseLeft,ru:chooseRight,end:finishMode,
 keepPair:i=>{saveWord(...lexicon[current-1][i]);notice('Слово добавлено');daily()},
 sayLine:()=>speak(scenes[current-1][round][0]),
 speakLine:()=>speak(sample()[0]),
 reply:i=>{if(i!==round)$('[data-act="reply:'+i+'"]').disabled=true;verdict(i===round)},
 token:i=>{picked.push(i);updateLine()},
 undo:()=>{picked.pop();updateLine()},
 checkLine:()=>{
  if(picked.length<order.length)return notice('Используй все слова.');
  notice('');verdict(picked.map(i=>order[i]).join(' ')===sample()[0].replace(/[.?!]$/,''));
 },
 hint:()=>{notice(sample()[1]);misses.add(round)},
 keepLine:()=>{saveWord(...sample());notice('Фраза добавлена');daily()},
 forwardLine:()=>{round++;stepMode()}
});
