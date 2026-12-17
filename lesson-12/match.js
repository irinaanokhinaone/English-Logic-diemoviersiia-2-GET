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
const track='stands.mp3?v=soft1';
const effects={2:'audio/whistle.mp3',3:'applause.mp3',4:'audio/whistle.mp3',7:'audio/chant.mp3',8:'applause.mp3'};
const sceneAt=n=>n<0?0:n>=tasks.length?9:tasks[n][0];
const speechURL=i=>'audio/'+i+'.mp3';
const frames=new Map(),clips=new Map();
let ctx,bed,accent,stopped=false,transition=0;
function mixer(){
 if(!ctx){
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   bed=ctx.createGain();bed.connect(ctx.destination);
   accent=ctx.createGain();accent.connect(ctx.destination);
  }catch{return}
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
}
function picture(id){
 if(!frames.has(id)){
  const img=id===0&&slide<=0?$('frame'):new Image();
  if(!img.getAttribute('src'))img.src=id+'.webp';
  const ready=img.decode().then(()=>img,()=>{frames.delete(id);return null});
  frames.set(id,ready);
 }
 return frames.get(id)
}
function prepare(url){
 if(!clips.has(url)){
  const bytes=fetch(url).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .catch(()=>{clips.delete(url);return null});
  clips.set(url,{bytes})
 }
 const entry=clips.get(url);
 if(!ctx)return entry.bytes;
 return entry.decoded??=entry.bytes.then(data=>data?ctx.decodeAudioData(data):null).catch(()=>null)
}
function warmScene(id){
 const list=[picture(id)];
 if(ambient&&effects[id])list.push(prepare(effects[id]));
 if(id===4||id===9)list.push(prepare(speechURL(scenes[id][2])));
 return Promise.all(list)
}
function warm(){
 const next=slide===0&&done?sceneAt(done):slide+1;
 if(next<scenes.length)warmScene(next);
 if(slide>0)picture(slide-1);
 if(slide===0&&next!==1)warmScene(1);
 if(ambient&&next>=2&&next<=8)prepare(track);
 for(const i of [pos,pos+1,slide===0?done:-1,scenes[slide][2]])
  if(i>=0&&i<words.length)prepare(speechURL(i));
 for(const id of frames.keys())if(Math.abs(id-slide)>1&&id!==next)frames.delete(id);
}
function channel(loop=false){
 const audio=new Audio();audio.loop=loop;
 let node,serial=0,url='';
 function pause(){
  ++serial;url='';audio.pause();
  if(node){node.onended=null;node.stop();node.disconnect();node=null}
 }
 function play(path,output){
  if(loop&&url===path)return;
  pause();url=path;
  const token=serial;
  function end(failed){
   if(token!==serial)return;
   url='';node=null;
   if(!loop)sound();
   if(failed&&audio===voice.audio)$('status').textContent='Повтори звук кнопкой ▷'
  }
  function nativePlay(){
   audio.onended=()=>end(false);audio.src=path;
   audio.play().catch(()=>end(true))
  }
  if(!ctx){nativePlay();return}
  prepare(path).then(data=>{
   if(serial!==token)return;
   if(!data){nativePlay();return}
   node=ctx.createBufferSource();node.buffer=data;node.loop=loop;
   node.connect(output||ctx.destination);node.onended=()=>end(false);node.start()
  })
 }
 return {audio,pause,play,get paused(){return !url}}
}
const voice=channel(),effect=channel(),crowd=channel(true);
function silence(){crowd.pause();effect.pause()}
function stop(){transition++;$('match').removeAttribute('aria-busy');stopped=true;voice.pause();silence()}
function sound(event=false){
 if(stopped||!ambient||slide<2||slide>8||document.hidden){silence();return}
 const level=voice.paused ? .26:.035;
 const volume=((slide===3||slide===8) ? .31 : .5)*(voice.paused?1:.16);
 if(bed)bed.gain.setTargetAtTime(level,ctx.currentTime,.045);
 if(accent)accent.gain.setTargetAtTime(volume,ctx.currentTime,.025);
 crowd.audio.volume=level;effect.audio.volume=volume;
 crowd.play(track,bed);
 if(event){
  effect.pause();
  if(effects[slide])effect.play(effects[slide],accent)
 }
}
$('match').addEventListener('click',()=>{stopped=false;mixer();sound()},true);
function speak(i){
 voice.play(speechURL(i));sound()
}
function resumeMatch(){if(!stopped){if(ctx)mixer();sound()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){transition++;$('match').removeAttribute('aria-busy');voice.pause();silence()}else resumeMatch()});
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
  const id=words.indexOf(w);
  if(id>=0)prepare(speechURL(id));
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
function render(img){
 const scene=sceneAt(pos);
 const [title,story]=scenes[scene],t=$('task');
 if(scene!==slide){
  slide=scene;
  if(img&&img!==$('frame')){
   img.id='frame';img.width=1536;img.height=1024;$('frame').replaceWith(img)
  }else if(!img&&slide!==0)$('frame').src=slide+'.webp';
  $('frame').alt=title+'. '+story;
  $('number').textContent=(slide+1)+' / 10';$('title').textContent=title;$('story').textContent=story;
  $('rule').open=slide===0;$('call').hidden=true;
  $('stage').textContent=slide===0?'ТАЙНОЕ СВИДАНИЕ':slide<3?'УТВЕРЖДЕНИЕ':slide<5?'ОТРИЦАНИЕ':slide<7?'ВОПРОС':slide<9?'КОММЕНТАТОР':'ФИНАЛ';
  if(slide===4||slide===9)speak(scenes[slide][2]);
  sound(true);
 }
 $('score').textContent=String(done).padStart(2,'0')+' / 25';$('fill').style.width=done*4+'%';
 $('status').textContent='';t.replaceChildren();
 $('back').textContent=pos===-1?'← Урок 11':'← Назад';
 $('next').disabled=pos>=done&&pos!==25;
 $('next').textContent=pos===25?'Урок 13 →':pos===-1?'Начать матч →':pos===24?'К финалу →':'Далее →';
 if(pos===25){
  t.append(button('▷ They are sleeping.',()=>speak(28)),el('p','Они спят.'),button('К урокам',()=>location.assign('../')),button('Пройти ещё раз',()=>{done=0;save();move(-1)}))
 }else if(pos===-1){if(done)t.append(button(done===25?'К финалу':'Продолжить · '+(done+1),()=>move(done)))}
 else exercise(t)
 warm();
}
async function move(n){
 if(n< -1||n>done||$('match').hasAttribute('aria-busy'))return;
 const was=slide,target=sceneAt(n),token=++transition;
 voice.pause();sound();
 let img;
 if(was!==target){
  $('match').setAttribute('aria-busy','true');
  const timer=setTimeout(()=>{if(token===transition)$('status').textContent='Загружаем сцену…'},240);
  const media=warmScene(target);
  // A slow effect must not hold up the lesson.
  let limit;
  const ready=Promise.race([media,new Promise(resolve=>{limit=setTimeout(resolve,450)})]);
  let imgLimit;
  [img]=await Promise.all([Promise.race([picture(target),new Promise(resolve=>{imgLimit=setTimeout(()=>resolve(null),8000)})]),ready]);
  clearTimeout(timer);clearTimeout(limit);clearTimeout(imgLimit);
  if(token!==transition)return;
  $('match').removeAttribute('aria-busy');
 }
 voice.pause();pos=n;render(img);
 if(was!==slide)window.scrollTo(0,0);
 else if($('task').getBoundingClientRect().bottom>innerHeight)$('task').scrollIntoView({block:'nearest'});
 sound()
}
$('back').onclick=()=>pos<0?location.assign('../lesson-11/'):move(pos-1);
$('next').onclick=()=>pos===25?location.assign('../lesson-13/'):move(pos+1);
['Он играет.','Он не играет.','Он играет?'].forEach((ru,i)=>$('samples').append(button('▷ '+examples[i]+' — '+ru,()=>speak(25+i))));
document.querySelectorAll('#terms [data-word]').forEach((b,i)=>{b.onclick=()=>speak(words.indexOf(b.dataset.word))});
render()
})();
