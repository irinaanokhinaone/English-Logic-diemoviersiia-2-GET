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
const frames=scenes.map(([id])=>{const img=new Image();img.src=id+'.webp';return img});
let index=-1, solved=false, first=0, missed=false, previous=-1;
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
 window.elTrack?.(ok);
 el('status').className=ok?'':'error';
 if(!ok){
  missed=true;button.className='wrong';button.disabled=true;
  el('status').textContent='Неверно.';return;
 }
 solved=true;if(!missed)first++;
 button.className='correct';
 for(const item of el('choices').children)item.disabled=true;
 el('line').textContent=q[1].replace('_',value);
 el('status').textContent=value.endsWith('ing')?'Сейчас · Present Continuous':'Регулярно · Present Simple';
 score(index+1);
 el('listen').hidden=el('next').hidden=false;
 speak();
}
function advance(){
 if(index>=0 && !solved)return;
 stop();index++;solved=missed=false;
 el('moon').classList.toggle('answering',index<questions.length);
 el('rule').open=el('words').open=false;
 if(index===questions.length){
  el('quiz').hidden=el('next').hidden=el('rule').hidden=true;
  document.querySelector('#moon h1').textContent='Ты молодец! С первой попытки — '+first+' из 12.';
  el('home').hidden=false;
  window.scrollTo(0,0);return;
 }
 const scene=Math.floor(index/2),q=questions[index];
 el('quiz').hidden=false;
 el('next').hidden=el('listen').hidden=true;
 el('next').textContent=index===11?'Завершить урок':'Далее →';
 el('status').textContent='';
 el('ru').textContent=q[0];el('line').textContent=q[1].replace('_','___');
 const choices=el('choices');choices.replaceChildren();
 const options=q.slice(3);
 if(Math.random()<.5)options.reverse();
 previous=previous<0?Math.floor(Math.random()*3):(previous+1+Math.floor(Math.random()*2))%3;
 options.splice(previous,0,q[2]);
 for(const value of options){
  const button=document.createElement('button');button.textContent=value;
  button.onclick=()=>choose(button,value);choices.append(button);
 }
 if(index%2===0){
  el('picture').src=frames[scene].src;
  el('caption').textContent=el('picture').alt=scenes[scene][1];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   el('picture').animate([{opacity:.4},{opacity:1}],350);
 }
 window.scrollTo(0,0);
}
el('listen').onclick=speak;
el('next').onclick=advance;
window.addEventListener('pagehide',stop);
