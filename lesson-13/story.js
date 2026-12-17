(()=>{
const questions=[
 [
  "Рэйчел обычно берёт кота на руки по утрам.",
  "Rachel _ the cat every morning.",
  "holds",
  "is holding",
  "hold"
 ],
 [
  "Анджелина сейчас держит серую кошку.",
  "Angelina _ the gray cat now.",
  "is holding",
  "holds",
  "are holding"
 ],
 [
  "Смотри! Коты касаются друг друга лапками.",
  "Look! The cats _ paws.",
  "are touching",
  "touch",
  "is touching"
 ],
 [
  "Они играют вместе каждый день.",
  "They _ together every day.",
  "play",
  "are playing",
  "plays"
 ],
 [
  "Брэд обычно ездит на работу на машине.",
  "Brad usually _ to work.",
  "drives",
  "is driving",
  "drive"
 ],
 [
  "Сейчас они увозят кошку домой.",
  "They _ the cat home now.",
  "are taking",
  "take",
  "is taking"
 ],
 [
  "Смотри! Рыжий кот провожает машину взглядом.",
  "Look! The orange cat _ the car.",
  "is watching",
  "watches",
  "are watching"
 ],
 [
  "Рэйчел часто сидит здесь по вечерам.",
  "Rachel often _ here in the evening.",
  "sits",
  "is sitting",
  "sit"
 ],
 [
  "Кошка обычно спит в корзинке.",
  "The cat usually _ in a basket.",
  "sleeps",
  "is sleeping",
  "sleep"
 ],
 [
  "А сейчас она смотрит в окно.",
  "She _ out of the window now.",
  "is looking",
  "looks",
  "are looking"
 ],
 [
  "Коты часто смотрят на луну.",
  "The cats often _ at the moon.",
  "look",
  "are looking",
  "looks"
 ],
 [
  "Сейчас они смотрят на одну и ту же луну.",
  "They _ at the same moon now.",
  "are looking",
  "look",
  "is looking"
 ]
];
const scenes=[
 [4,'Брэд и Анджелина забирают серую кошку домой.'],
 [7,'Перед отъездом коты тянутся лапками друг к другу.'],
 [3,'Машина трогается. Серая кошка оглядывается.'],
 [2,'Рэйчел остаётся с рыжим котом у ворот.'],
 [6,'В новом доме кошку ждёт мягкая корзинка. Но она выбрала подоконник.'],
 [5,'Два дома, два окна и одна луна.']
];
const el=id=>document.getElementById(id);
const audio=questions.map((_,n)=>new Audio('q'+n+'.mp3'));
const frames=scenes.map(([id])=>{const img=new Image();img.src=id+'.webp';img.decode?.().catch(()=>{});return img});
const answers=new Map();
const savedKey='el.moon.progress.v1';
try{
 const progress=JSON.parse(localStorage.getItem(savedKey));
 if(Array.isArray(progress)&&progress.length<=12&&progress.every(x=>typeof x==='boolean'))
  progress.forEach((v,i)=>answers.set(i,v));
}catch{}
function save(){
 try{localStorage.setItem(savedKey,JSON.stringify([...answers.values()]))}catch{}
}
let index=-1, solved=false, missed=false, previous=-1;
function stop(){
 if(playing){playing.pause();playing=null}
 const player=audio[index];
 if(player){player.pause();player.currentTime=0}
 window.speechSynthesis?.cancel();
}
function speak(){
 stop();
 const n=index,q=questions[n];
 audio[n].play().catch(()=>{
  if(playing || !panel.hidden || index!==n || !window.speechSynthesis || document.hidden)return;
  const u=new SpeechSynthesisUtterance(q[1].replace('_',q[2]));
  u.lang='en-US';speechSynthesis.speak(u);
 });
}
function score(n){
 el('count').textContent=n+' / '+questions.length;
 document.querySelector('#moon progress').value=n;
}
function choose(button,value){
 if(solved)return;
 const q=questions[index],ok=value===q[2];
 try{window.elTrack?.(ok)}catch{}
 el('status').className=ok?'':'error';
 if(!ok){
  missed=true;button.className='wrong';button.disabled=true;
  el('status').textContent='Неверно.';return;
 }
 solved=true;answers.set(index,!missed);save();
 button.className='correct';
 for(const item of el('choices').children)item.disabled=true;
 renderLine(q[1].replace('_',value));
 el('status').textContent=value.endsWith('ing')?'Сейчас · Present Continuous':'Регулярно · Present Simple';
 score(answers.size);
 el('listen').hidden=false;
 el('next').disabled=false;
 requestAnimationFrame(()=>{
  if(solved && el('controls').getBoundingClientRect().bottom>innerHeight)
   el('controls').scrollIntoView({block:'nearest'});
 });
 speak();
}
const items=Array.from(document.querySelectorAll('#words [data-word]'),b=>[b.dataset.word,b.dataset.ru]);
const clips=items.map((_,i)=>new Audio('vocab/'+i+'.mp3'));
const panel=el('vstage');
const progressKey='el.moon.spelling.v1';
let checks=[],errors=[],queue=[],cursor=0,reviewing=false,playing=null;
try{
 const data=JSON.parse(localStorage.getItem(progressKey));
 if(data && Array.isArray(data.checks)&&data.checks.length<=items.length&&data.checks.every(v=>typeof v==='boolean')&&Array.isArray(data.errors)){
  checks=data.checks;errors=data.errors.filter(i=>Number.isInteger(i)&&items[i]);
 }
}catch{}
function persist(){try{localStorage.setItem(progressKey,JSON.stringify({checks,errors}))}catch{}}
function playWord(i){
 stop();
 playing=clips[i];
 playing.currentTime=0;
 playing.play().catch(()=>{
  if(playing!==clips[i]||!window.speechSynthesis||document.hidden)return;
  const u=new SpeechSynthesisUtterance(items[i][0]);u.lang='en-US';speechSynthesis.speak(u);
 });
}
function make(tag,text,cls){
 const node=document.createElement(tag);node.textContent=text;
 if(cls)node.className=cls;
 return node;
}
function action(text,fn,cls){
 const button=make('button',text,cls);button.type='button';button.onclick=fn;return button;
}
function stage(title,count){
 stop();window.scrollTo(0,0);
 el('scene').hidden=el('work').hidden=true;
 el('moon').classList.remove('answering');
 panel.hidden=false;panel.textContent='';
 const bar=make('div','','board');
 bar.append(make('b',title),make('output',count));panel.append(bar);
}
function wordRow(i){
 const [word,ru]=items[i],b=action('',()=>{
  playWord(i);
  for(const row of document.querySelectorAll('#moon .vrow'))row.classList.remove('current');
  b.classList.add('current');
 },'vrow');
 b.append(make('span','▷  '+word),make('span',ru));
 return b;
}
function learn(page){
 stage('Новые слова',(page+1)+' / 3');
 const box=make('div','','vbox');
 box.append(make('h2','Послушай и повтори'),make('p','Нажми на слово, чтобы услышать его.'));
 for(let i=page*4;i<page*4+4;i++)box.append(wordRow(i));
 const nav=make('div','','vnav');
 nav.append(action(page?'← Назад':'← Правило',()=>page?learn(page-1):show(-1)),action(page===2?'К заданиям →':'Далее →',()=>page===2?show(0):learn(page+1),'correct'));
 box.append(nav);panel.append(box);
}
function renderLine(text){
 const line=el('line');line.textContent='';el('hint').textContent='';
 const lookup={hold:0,holds:0,holding:0,touch:1,touching:1,paws:2,usually:3,often:4,drive:5,drives:5,driving:5,taking:6,home:6,watch:7,watching:7,basket:8,window:9,'the same':10,moon:11};
 for(const part of text.split(/(the same|[a-z]+)/ig)){
  const id=lookup[part.toLowerCase()];
  if(typeof id!=='number'){line.append(part);continue}
  const link=action(part,()=>{
   el('hint').textContent=items[id].join(' — ');playWord(id);
  },'vlink');
  link.title=items[id].join(' — ');line.append(link);
 }
}
function beginSpell(retry=false){
 reviewing=retry;
 queue=retry?errors.slice():items.map((_,i)=>i);
 if(!queue.length||(!retry&&checks.length===items.length))return results();
 cursor=retry?0:checks.length;spell();
}
function spell(){
 const id=queue[cursor], [word,ru]=items[id];
 const target=word.toUpperCase().replace(/ /g,'');
 stage(reviewing?'Повторение':'Собери слово',(cursor+1)+' / '+queue.length);
 const picture=make('img','');picture.src='vocab/'+id+'.webp';picture.alt=ru;
 picture.width=764;picture.height=508;
 const box=make('div','','vbox spelling');
 const slots=make('div','','slots'),keys=make('div','','keys'),message=make('div','','vnote');
 message.setAttribute('role','status');
 const used=[],cells=[],buttons=[];
 let done=false,miss=errors.includes(id);
 for(const ch of word){
  const cell=make('span','',ch===' '?'space':'slot');slots.append(cell);
  if(ch!==' ')cells.push(cell);
 }
 const letters=[...target];
 while(letters.length<Math.max(7,target.length+2)){
  const extra='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*26)];
  if(!letters.includes(extra))letters.push(extra);
 }
 for(let i=letters.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[letters[i],letters[j]]=[letters[j],letters[i]];
 }
 if(letters.join('').startsWith(target))letters.reverse();
 keys.dataset.size=letters.length;
 const nav=make('div','','vnav');
 const undo=action('Стереть букву',()=>{
  if(done||!used.length)return;
  used.pop().disabled=false;cells[used.length].textContent='';message.textContent='';
  undo.disabled=!used.length;
 });
 undo.disabled=true;
 const advance=action(cursor===queue.length-1?'К итогам':'Далее →',()=>{
  if(!done)return;
  if(++cursor===queue.length)results();else spell();
 },'correct');
 advance.disabled=true;
 function pick(b,ch){
  if(done||b.disabled)return;
  if(ch!==target[used.length]){
   message.className='vnote error';message.textContent='Неверно.';
   if(!miss){
    miss=true;errors.push(id);persist();window.elReviewWord?.(word,ru);
   }
   return;
  }
  message.textContent='';cells[used.length].textContent=ch;used.push(b);b.disabled=true;undo.disabled=false;
  if(used.length!==target.length)return;
  done=true;
  if(!reviewing)checks.push(!miss);
  else errors=errors.filter(i=>i!==id);
  persist();playWord(id);
  buttons.forEach(k=>k.disabled=true);advance.disabled=false;
  message.className='vnote';message.textContent='Верно!';
  undo.disabled=false;undo.textContent='▷ Ещё раз';undo.onclick=()=>playWord(id);
 }
 letters.forEach(ch=>{const b=action(ch,()=>pick(b,ch));buttons.push(b);keys.append(b)});
 nav.append(undo,advance);
 box.append(make('h2','Как по-английски «'+ru+'»?'),slots,keys,message,nav);
 panel.append(picture,box);
 if(cursor+1<queue.length){const img=new Image();img.src='vocab/'+queue[cursor+1]+'.webp'}
}
function results(){
 stage('Результаты','Урок 13');
 const box=make('div','','vbox');
 box.append(make('h1','Ты молодец!'),make('p','С первой попытки'));
 for(const [name,list] of [['Грамматика',[...answers.values()]],['Новые слова',checks]]){
  const right=list.filter(Boolean).length;
  const meter=make('progress','');meter.max=12;meter.value=right;
  box.append(make('h2',name+' · '+Math.round(right*100/12)+'%'),meter,make('p',right+' из 12'));
 }
 if(errors.length){
  box.append(make('h2','Повторение'));
  errors.forEach(i=>box.append(wordRow(i)));
  box.append(action('Повторить ошибки · '+errors.length,()=>beginSpell(true),'correct again'));
 }
 const nav=make('div','','vnav');
 nav.append(action('К началу',()=>show(-1)),action('К урокам',()=>location.assign('../'),'correct'));box.append(nav);panel.append(box);
}
document.querySelectorAll('#words [data-word]').forEach((row,i)=>row.replaceWith(wordRow(i)));

function show(n){
 if(n===questions.length){beginSpell();return}
 panel.hidden=true;panel.textContent='';el('scene').hidden=el('work').hidden=false;

 const changedScene=Math.floor(index/2)!==Math.floor(n/2);
 stop();index=n;solved=answers.has(n);missed=false;
 const intro=n<0;
 el('moon').classList.toggle('answering',!intro);
 el('rule').open=intro;el('rule').hidden=false;
 el('words').open=false;el('words').hidden=intro;
 el('intro').hidden=!intro;el('resume').hidden=!answers.size;
 el('resume').textContent=answers.size===12?(checks.length===12?'Посмотреть итоги':'Собери слово · '+(checks.length+1)):'Продолжить · '+(answers.size+1);el('art').hidden=intro;

 el('quiz').hidden=intro;

 el('back').textContent=intro?'← Урок 12':'← Назад';
 el('listen').hidden=intro||!solved;
 el('next').disabled=!intro&&!solved;
 el('next').textContent=intro?(answers.size?'Начать заново':'Новые слова →'):n===11?'К словам →':n%2?'Далее →':'Задание 2 →';
 score(answers.size);
 if(changedScene)window.scrollTo(0,0);
 if(intro)return;
 const q=questions[n];
 const scene=Math.floor(n/2);
 if(changedScene){
  el('picture').src=frames[scene].src;
  el('caption').textContent=el('picture').alt=scenes[scene][1];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   el('picture').animate?.([{opacity:.4},{opacity:1}],350);
 }
 el('pair').textContent='Сцена '+(scene+1)+' из 6 · Задание '+(n%2+1)+' из 2';
 el('status').className='';
 el('status').textContent=solved?(q[2].endsWith('ing')?'Сейчас · Present Continuous':'Регулярно · Present Simple'):'';
 el('ru').textContent=q[0];renderLine(q[1].replace('_',solved?q[2]:'___'));
 const choices=el('choices');choices.textContent='';
 const options=q.slice(3);
 if(Math.random()<.5)options.reverse();
 previous=previous<0?Math.floor(Math.random()*3):(previous+1+Math.floor(Math.random()*2))%3;
 options.splice(previous,0,q[2]);
 for(const value of options){
  const button=document.createElement('button');button.textContent=value;
  button.disabled=solved;if(solved&&value===q[2])button.className="correct";button.onclick=()=>choose(button,value);choices.append(button);
 }

}
el('listen').onclick=speak;
el('next').onclick=()=>{
 if(index<0){answers.clear();checks=[];errors=[];save();persist();learn(0)}
 else if(solved)show(index+1);
};
el('back').onclick=()=>{
 if(index<0)return location.assign('../lesson-12/');
 if(index===0)learn(2);else show(index-1);
};
{
 const resume=document.createElement('button');
 resume.id='resume';
 resume.onclick=()=>show(answers.size);
 el('intro').append(resume);
}
show(-1);
window.addEventListener('pagehide',stop);
})();
