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
 const player=audio[index];
 if(player){player.pause();player.currentTime=0}
 window.speechSynthesis?.cancel();
}
function speak(){
 stop();
 const n=index,q=questions[n];
 audio[n].play().catch(()=>{
  if(index!==n || !window.speechSynthesis || document.hidden)return;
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
 el('line').textContent=q[1].replace('_',value);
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
function show(n){
 const changedScene=Math.floor(index/2)!==Math.floor(n/2);
 stop();index=n;solved=answers.has(n);missed=false;
 const end=n===questions.length, intro=n<0;
 el('moon').classList.toggle('answering',!intro&&!end);
 el('rule').open=intro;el('rule').hidden=end;
 el('words').open=false;el('words').hidden=intro||end;
 el('intro').hidden=!intro;el('resume').hidden=!answers.size;
 el('resume').textContent=answers.size===12?'К последнему заданию':'Продолжить · '+(answers.size+1);el('art').hidden=intro;
 el('result').hidden=el('home').hidden=!end;
 el('quiz').hidden=intro||end;
 el('next').hidden=end;
 el('back').textContent=intro?'← Урок 12':end?'Сначала':'← Назад';
 el('listen').hidden=intro||end||!solved;
 el('next').disabled=!intro&&!solved;
 el('next').textContent=intro?(answers.size?'Начать заново':'Начать урок →'):n===11?'Завершить':n%2?'Далее →':'Задание 2 →';
 score(answers.size);
 if(changedScene)window.scrollTo(0,0);
 if(intro)return;
 if(end){
  el('result').textContent='Ты молодец! С первой попытки — '+[...answers.values()].filter(Boolean).length+' из 12.';
  return;
 }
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
 el('ru').textContent=q[0];el('line').textContent=q[1].replace('_',solved?q[2]:'___');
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
 if(index<0){answers.clear();save();show(0)}
 else if(solved)show(index+1);
};
el('back').onclick=()=>{
 if(index<0)return location.assign('../lesson-12/');
 if(index===12){answers.clear();save();show(-1);return}
 show(index-1);
};
{
 const resume=document.createElement('button');
 resume.id='resume';
 resume.onclick=()=>show(Math.min(answers.size,11));
 el('intro').append(resume);
}
show(-1);
window.addEventListener('pagehide',stop);
})();
