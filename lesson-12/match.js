(()=>{
'use strict';
const tasks=[
[1,'gap','Брэд ведёт машину.','Brad is driving.','is'],
[1,'gap','Я улыбаюсь.','I am smiling.','am'],
[2,'gap','Они смотрят футбол.','They are watching football.','are'],
[2,'build','Рэйчел держит кота.','Rachel is holding the cat.'],
[2,'build','Мы смотрим матч.','We are watching the match.'],
[3,'gap','Кот не спит.','The cat is not sleeping.','is not'],
[3,'build','Он не смотрит футбол.','He is not watching football.'],
[3,'build','Я не бегу.','I am not running.'],
[4,'hear','Мы не играем.','We are not playing.'],
[4,'hear','Они не смотрят матч.','They are not watching the match.'],
[5,'first','Они едят?','Are they eating?','Are'],
[5,'first','Он улыбается?','Is he smiling?','Is'],
[5,'build','Коты сидят?','Are the cats sitting?'],
[6,'build','Она смотрит на него?','Is she looking at him?'],
[6,'build','Я улыбаюсь?','Am I smiling?'],
[7,'build','Он прячется.','He is hiding.'],
[7,'hear','Она не спит.','She is not sleeping.'],
[7,'build','Они смеются?','Are they laughing?'],
[7,'build','Он закрывает глаза.','He is covering his eyes.'],
[7,'hear','Мы не спим.','We are not sleeping.'],
[8,'type','Она улыбается.','She is smiling.'],
[8,'type','Он не прячется.','He is not hiding.'],
[8,'type','Они смотрят?','Are they watching?'],
[8,'type','Они не играют.','They are not playing.'],
[8,'type','Они аплодируют.','They are clapping.']
];
const examples=['He is playing.','He is not playing.','Is he playing?','They are sleeping.',"It's time for the Kiss Cam!",'Kiss! Kiss! Kiss!','The cat is running.','The fans are cheering.','She is rubbing her cheek against his.'];
const extras='am is are not they he she we I playing sleeping smiling looking at him the cat running laughing cats watching eating'.split(' ');
const words=[null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "against", "am", "are", "at", "brad", "cam", "cat", "cats", "cheek", "cheering", "clapping", "covering", "driving", "eating", "eyes", "fans", "football", "for", "he", "her", "hiding", "him", "his", "holding", "i", "is", "it's", "kiss", "laughing", "looking", "match", "not", "playing", "rachel", "rubbing", "running", "she", "sitting", "sleeping", "smiling", "the", "they", "time", "watching", "we", "drive", "smile", "watch", "hold", "sleep", "play", "run", "eat", "sit", "look", "hide", "laugh", "cover", "clap", "cheer", "rub"];

const scenes=[
['Четыре билета','Брэд и Анджелина зовут друзей на футбол. Что происходит прямо сейчас? За каждую верную фразу получишь гол.',25],
['На стадион!','Кто выполняет действие? Выбери am, is или are.',0],
['На трибуне','Ты комментатор. Расскажи, что видишь на трибуне.',2],
['Гол! А где кот?','Все вскочили с мест. Скажи, чего сейчас не происходит. Поставь not после am, is или are.',31],
['Камера поцелуев','Перерыв. Кого покажут на экране? Послушай и собери фразу.',29],
['Так вот он где!','Чтобы задать вопрос, перенеси am, is или are в начало.',10],
['Взгляд на трибунах','Зрители замерли. Задай вопросы о том, что видишь.',13],
['Рыжий смутился','Трибуны скандируют «Kiss!» Веди репортаж и следи за порядком слов.',15],
['Щека к щеке','Теперь ты комментатор без подсказок. Переведи пять фраз.',33],
['Ты молодец!','Все 25 голов на твоём счету. А домой едет уже на одну кошку больше.',28]
];
const $=id=>document.getElementById(id);
const key='english-logic.match.1';
let done=0,pos=-1,ambient=true,slide=-1;
try{const n=Number(localStorage.getItem(key));if(Number.isInteger(n)&&n>=0&&n<=25)done=n}catch{}
function save(){try{localStorage.setItem(key,done)}catch{}}
const voice=new Audio(),effect=new Audio();
const track='stands.mp3?v=soft1';
let ctx,bed,accent,buffer,source,loading,fallback,stopped=false;
function mixer(){
 if(fallback)return;
 if(!ctx){
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   bed=ctx.createGain();bed.connect(ctx.destination);
   accent=ctx.createGain();
   ctx.createMediaElementSource(effect).connect(accent).connect(ctx.destination);
  }catch{if(!bed)useFallback()}
 }
 if(!ctx)return;
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 if(!loading&&!buffer){
  loading=fetch(track).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes))
   .then(data=>{buffer=data;sound()}).catch(useFallback);
 }
}
function useFallback(){
 fallback=new Audio(track);fallback.loop=true;sound()
}
function silence(){
 if(source){source.stop();source.disconnect();source=null}
 fallback?.pause();effect.pause()
}
function stop(){stopped=true;voice.pause();silence()}
function sound(event=false){
 if(stopped||!ambient||slide<2||slide>8||document.hidden){silence();return}
 const level=voice.paused ? .26:.035;
 if(bed)bed.gain.setTargetAtTime(level,ctx.currentTime,.055);
 const strength=(slide===3||slide===8) ? .31 : .5;
 const volume=voice.paused ? strength : strength*.16;
 if(accent)accent.gain.setTargetAtTime(volume,ctx.currentTime,.035);
 else effect.volume=volume;
 if(buffer&&!source){
  source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
  source.connect(bed);source.start()
 }
 if(fallback){
  fallback.volume=level;
  if(!voice.paused)fallback.pause();
  else if(fallback.paused)fallback.play().catch(()=>{})
 }
 if(event){
  effect.pause();
  const file=({2:'whistle',3:'clap',4:'whistle',7:'chant',8:'clap'})[slide];
  if(file){effect.src=file==='clap'?'applause.mp3':'audio/'+file+'.mp3';effect.play().catch(()=>{})}
 }
}
$('match').addEventListener('click',()=>{stopped=false;mixer();sound()},true);
voice.onplay=voice.onended=voice.onerror=()=>sound();
function speak(i){
 voice.src='audio/'+i+'.mp3';
 voice.play().catch(err=>{if(err.name!=='AbortError')$('status').textContent='Повтори звук кнопкой ▷'});
}
function resumeMatch(){if(!stopped){if(ctx)mixer();sound()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.pause();silence()}else resumeMatch()});
addEventListener('pageshow',e=>{if(e.persisted){stopped=false;resumeMatch()}});
addEventListener('pagehide',stop);
document.addEventListener('el:practice',stop);
$('fx').onclick=()=>{ambient=!ambient;$('fx').textContent='Трибуны · '+(ambient?'вкл':'выкл');$('fx').setAttribute('aria-pressed',String(ambient));sound(true)};
$('comment').onclick=()=>{const id=scenes[slide][2];$('call').hidden=false;$('call').textContent=tasks[id]?.[3]||examples[id-25];speak(id)};
function button(t,fn,cls=''){
 const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;b.className=cls;return b
}
function el(tag,t='',cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=t;return e}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const normal=s=>s.trim().toLowerCase().replace(/’/g,"'").replace(/isn't/g,'is not').replace(/aren't/g,'are not').replace(/'re\b/g,' are').replace(/'s\b/g,' is').replace(/'m\b/g,' am').replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
function check(value){
 if(pos!==done||pos<0||pos>=tasks.length)return;
 const ok=normal(value.trim())===normal(tasks[pos][3]);
 window.elTrack?.(ok);
 if(!ok){$('status').textContent='Неверно.';return}
 done++;save();render();speak(pos)
}
function bank(parent,text){
 const target=normal(text).split(' '),choice=[];
 const result=el('div','','answer'),grid=el('div','','choices');
 result.setAttribute('aria-live','polite');
 const pool=[...new Set(target.concat(shuffle([...extras].map(x=>x.toLowerCase()))))].slice(0,10);
 let sorted;
 do{shuffle(pool);const indexes=target.map(x=>pool.indexOf(x));sorted=[1,-1].some(sign=>indexes.slice(1).every((x,i)=>(x-indexes[i])*sign>0))}while(sorted);
 const display=w=>['i','brad','rachel'].includes(w)?w[0].toUpperCase()+w.slice(1):w;
 function update(){result.textContent=choice.map(display).join(' ')||'…';$('status').textContent='';if(choice.length===target.length)check(choice.join(' '))}
 for(const w of pool){
  const pair=el('div','','pair'),play=button('',()=>speak(words.indexOf(w)));
  play.setAttribute('aria-label','Послушать '+w);
  play.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" fill="none" stroke-width="2"/></svg>';
  pair.append(button(display(w),()=>{if(choice.length===target.length)choice.length=0;choice.push(w);update()}),play);grid.append(pair)
 }
 const edit=el('div','','row');edit.append(button('↶ Убрать слово',()=>{choice.pop();update()}),button('Очистить',()=>{choice.length=0;update()}));parent.append(result,grid,edit);update()
}
function exercise(t){
 const [,kind,ru,en,answer]=tasks[pos];
 if(pos<done){t.append(el('p',ru),el('p',en,'win'),button('▷ Послушать',()=>speak(pos)));return}
 t.append(el('small',({gap:'Заполни пропуск',first:'Начни вопрос',build:'Собери фразу',hear:'На слух',type:'Комментарий в эфире'})[kind]+' · '+(pos+1)+' / 25'));
 if(kind!=='hear')t.append(el('h2',ru));
 if(answer){
  t.append(el('p',en.replace(answer,' ___ '),'answer'));
  const opts=kind==='first'?['Am','Is','Are']:answer==='is not'?['am not','are not','is not']:['am','is','are'];
  const row=el('div','','choices');for(const opt of shuffle(opts))row.append(button(opt,()=>check(en.replace(answer,opt))));t.append(row)
 }else if(kind==='type'){
  const form=el('form'),input=el('input');input.placeholder='Напиши по-английски';input.setAttribute('aria-label',input.placeholder);input.lang='en';input.autocomplete='off';input.spellcheck=false;
  input.oninput=()=>{$('status').textContent=''};
  const go=button('В эфир →',()=>{});go.type='submit';form.onsubmit=e=>{e.preventDefault();check(input.value)};form.append(input,go);
  const hint=el('details');hint.append(el('summary','Нужна подсказка?'),el('p',en));t.append(form,hint)
 }else{
  if(kind==='hear')t.append(button('▷ Послушать фразу',()=>speak(pos),'primary listen'));
  bank(t,en)
 }
}
function render(){
 const scene=pos<0?0:pos===tasks.length?9:tasks[pos][0];
 const [title,story]=scenes[scene],t=$('task');
 if(scene!==slide){
  slide=scene;$('frame').src=slide+'.webp';$('frame').alt=title+'. '+story;
  $('number').textContent=(slide+1)+' / 10';$('title').textContent=title;$('story').textContent=story;
  $('rule').open=slide===0;$('call').hidden=true;
  $('stage').textContent=slide===0?'ТАЙНОЕ СВИДАНИЕ':slide<3?'УТВЕРЖДЕНИЕ':slide<5?'ОТРИЦАНИЕ':slide<7?'ВОПРОС':slide<9?'КОММЕНТАТОР':'ФИНАЛ';
  sound(true);
  if(slide===4||slide===9)speak(scenes[slide][2]);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('frame').animate?.([{opacity:.25},{opacity:1}],350)
 }
 $('score').textContent=String(done).padStart(2,'0')+' / 25';$('fill').style.width=done*4+'%';
 $('status').textContent='';t.replaceChildren();
 $('back').textContent=pos===-1?'← Урок 11':'← Назад';
 $('next').disabled=pos>=done&&pos!==25;
 $('next').textContent=pos===25?'К урокам →':pos===-1?'Начать матч →':pos===24?'К финалу →':'Далее →';
 if(pos===25){
  t.append(button('▷ They are sleeping.',()=>speak(28)),el('p','Они спят.'),button('Пройти ещё раз',()=>{done=0;save();move(-1)}))
 }else if(pos===-1){if(done)t.append(button(done===25?'К финалу':'Продолжить · '+(done+1),()=>move(done)))}
 else exercise(t)
}
function move(n){
 if(n< -1||n>done)return;
 voice.pause();const was=slide;pos=n;render();
 if(was!==slide)window.scrollTo(0,0);
 else if($('task').getBoundingClientRect().bottom>innerHeight)$('task').scrollIntoView({block:'nearest'});
 sound()
}
$('back').onclick=()=>pos<0?location.assign('../lesson-11/'):move(pos-1);
$('next').onclick=()=>pos===25?location.assign('../'):move(pos+1);
['Он играет.','Он не играет.','Он играет?'].forEach((ru,i)=>$('samples').append(button('▷ '+examples[i]+' — '+ru,()=>speak(25+i))));
document.querySelectorAll('#terms [data-word]').forEach((b,i)=>{b.onclick=()=>speak(words.indexOf(b.dataset.word))});
render()
})();
