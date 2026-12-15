'use strict';
(()=>{
const tasks=[
 [0,'Рейчел закрывает фотоальбом и слышит шорох в саду. Рыжий прыгнул на яблоню!','Кот умеет прыгать.','The cat can jump.','is do up tree can’t he','Начни с The cat. «Умеет» — can, «прыгать» — jump.'],
 [1,'Сверху сад выглядит совсем иначе. Кот прижал уши и жалобно мяукнул.','Он не может спуститься.','He can’t get down.','can does gets trees up is','«Не может» — can’t. «Спуститься» — get down.'],
 [4,'Рейчел тянется к ветке. А на заборе серая кошка прикрывает лапкой улыбку. Кажется, ей очень смешно!','Я не могу до него дотянуться.','I can’t reach him.','can reaches he me am to','«Дотянуться до него» — reach him.'],
 [1,'На дорожке показался Лео. Рейчел зовёт его к яблоне.','Ты можешь мне помочь?','Can you help me?','do I helps him to are','В вопросе поставь Can перед you.'],
 [2,'Лео принёс лестницу. Рейчел придерживает её, а он протягивает руку к коту.','Да, я могу.','Yes, I can.','no can’t am do he help you','В коротком ответе повтори can. Начни с Yes.'],
 [2,'Ещё немного — и рыжий сам придвигается поближе к Лео.','Лео может до него дотянуться.','Leo can reach him.','does he reaches can’t to her','После Leo can ставь reach, без окончания -s.']
];
const alt=['Рыжий кот лезет на яблоню','Рейчел тянется к коту на ветке','Лео на лестнице протягивает руку к коту','Рейчел и Лео с котом на скамейке','Серая кошка на заборе посмеивается над рыжим котом на яблоне'];
const $=id=>document.getElementById(id);
const key='english-logic.garden.1';
let done=0,i=0,choice=[],audio=null;
try{const saved=Number(localStorage.getItem(key));if(Number.isInteger(saved)&&saved>=0&&saved<=tasks.length)done=i=saved}catch{}
function save(){try{localStorage.setItem(key,done)}catch{}}
function stop(){if(audio){audio.pause();audio=null}}
function play(text){
 stop();$('audioStatus').textContent='';
 const file=text.toLowerCase().replace(/[’',.?!]/g,'').replaceAll(' ','-');
 const clip=audio=new Audio('../studio/voice/'+file+'.mp3');
 clip.play().catch(()=>{if(clip===audio)$('audioStatus').textContent='Звук не загрузился. Нажми ещё раз.'})
}
window.addEventListener('pagehide',stop);document.addEventListener('el:practice',stop);
function button(text,label,action){
 const el=document.createElement('button');el.type='button';el.textContent=text;
 el.setAttribute('aria-label',label);el.onclick=action;return el
}
function speaker(text){
 const b=button('','Послушать '+text,()=>play(text));b.className='listen11';
 b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" stroke-width="2" fill="none"/></svg>';return b
}
function shuffle(words){
 const all=words.concat(tasks[i][4].split(' '));
 do{for(let k=all.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[all[k],all[j]]=[all[j],all[k]]}}
 while([all,all.filter((_,k)=>k%2===0).concat(all.filter((_,k)=>k%2===1))].some(row=>{
  const positions=words.map(w=>row.indexOf(w));
  return positions.every((v,k)=>!k||v>positions[k-1])||positions.every((v,k)=>!k||v<positions[k-1])
 }));
 return all
}
function update(){
 const model=tasks[i][3],words=model.slice(0,-1).replace(',','').split(' ');
 const text=choice.map(b=>b.textContent).join(' ');
 if(i===done&&choice.length===words.length){
  const ok=text===words.join(' ');window.elTrack?.(ok);
  if(ok){done++;save();play(model)}
 }
 const solved=i<done;
 $('answer').textContent=solved?model:text||'Собери фразу';
 $('answer').classList.toggle('empty',!solved&&!text);
 $('bank').hidden=solved;
 $('feedback').textContent=solved?'✓ Верно!':choice.length===words.length?'Неверно. '+tasks[i][5]:'';
 $('feedback').classList.toggle('bad',!solved);
 $('clear').hidden=solved||!text;
 $('undo').hidden=solved;$('undo').disabled=!text;
 $('next').disabled=!solved;
 $('line').querySelector('.listen11')?.remove();
 if(solved)$('line').append(speaker(model));
 $('marks').children[i].classList.toggle('ok',solved);
 for(const b of $('bank').querySelectorAll('button.pick'))b.disabled=choice.includes(b)||choice.length===words.length
}
const frames=[...$('film').querySelectorAll('button')];
function showFrame(id){
 const current=i===tasks.length?3:tasks[i][0];
 for(const button of frames){
  const active=Number(button.dataset.scene)===id;
  button.setAttribute('aria-pressed',String(active));
  if(active){
   $('scene').src=button.querySelector('img').src;
   $('scene').alt=alt[id];
  }
 }
 $('story').textContent=id!==current?alt[id]+'.':i===tasks.length?
  'Рыжий свернулся на коленях у Рейчел. В альбоме теперь будет ещё одна фотография.':tasks[i][1];
}
for(const button of frames){
 const id=Number(button.dataset.scene);
 button.setAttribute('aria-label',alt[id]);
 button.onclick=()=>showFrame(id);
}
function render(){
 stop();choice=[];const end=i===tasks.length;
 $('title').textContent=end?'Снова вместе':'Кот на яблоне';
 $('counter').textContent=end?'Финал':'Фраза '+(i+1)+' из 6';
 $('marks').replaceChildren(...tasks.map((_,j)=>{const e=document.createElement('i');e.className=j<done?'ok':j===i?'now':'';return e}));
 showFrame(end?3:tasks[i][0]);
 $('exercise').hidden=end;$('finish').hidden=!end;$('again').hidden=!end;
 $('back').textContent=i?'← Назад':'← Альбом';
 $('next').textContent=end?'К урокам →':i===5?'К финалу →':'Далее →';
 $('next').disabled=false;
 $('rule').open=i===0&&done===0;$('vocab').open=false;
 $('audioStatus').textContent='';
 if(end)return;
 $('task').textContent=tasks[i][2];$('who').textContent=['РАССКАЖИ О КОТЕ','РАССКАЖИ О КОТЕ','РЕЙЧЕЛ','РЕЙЧЕЛ','ЛЕО','РАССКАЖИ О ЛЕО'][i];
 const words=tasks[i][3].slice(0,-1).replace(',','').split(' ');
 $('bank').replaceChildren(...shuffle(words).map(word=>{
  const pair=document.createElement('div'),b=button(word,'Добавить '+word,()=>{choice.push(b);update()});
  b.className='pick';pair.append(b,speaker(word));return pair
 }));
 update()
}
function move(j){i=j;render();window.scrollTo(0,0);$('title').focus({preventScroll:true})}
$('undo').onclick=()=>{choice.pop();update()};
$('clear').onclick=()=>{choice=[];update()};
$('back').onclick=()=>i?move(i-1):location.assign('../lesson-10/#result');
$('next').onclick=()=>{if(i===tasks.length)location.assign('../');else if(i<done)move(i+1)};
$('again').onclick=e=>{e.preventDefault();done=0;save();move(0)};
for(const [, ,ru,en] of tasks){const b=button(en,'Послушать '+en,()=>play(en));const hint=document.createElement('small');hint.textContent=ru;b.append(hint);$('review').append(b)}
for(const el of $('terms').children){const {word,ru}=el.dataset;el.append(speaker(word),document.createTextNode(word+' — '+ru))}
render()
})();
