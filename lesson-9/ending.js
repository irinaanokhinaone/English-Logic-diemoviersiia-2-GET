(() => {
 const by=id=>document.getElementById(id);
 const known=new Set(['mouse','catch','meaning','brad-know','cat-sees-us','chat-1','chat-2','chat-3','chat-4','road','final-1','final-2','final-3']);
 const key='el9-progression-v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(key))??{};}catch{return {};}};
 const saved=read();
 const earned=new Set(Array.isArray(saved.correct)?saved.correct.filter(id=>known.has(id)):[]);
 const responses=saved.responses&&typeof saved.responses==='object'&&!Array.isArray(saved.responses)?saved.responses:{};
 const normalize=value=>value.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 const reward=by('el9-reward');
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({correct:[...earned],responses}));}catch{}};
 const showScore=()=>{
  reward.hidden=![1,2,3].every(n=>earned.has('final-'+n)&&responses['final-'+n]);
  by('el9-meter').max=known.size;
  by('el9-meter').value=earned.size;
  by('el9-percent').textContent=Math.round(earned.size*100/known.size)+'%';
  by('el9-total').textContent='Верно выполнено: '+earned.size+' из '+known.size;
 };
 document.addEventListener('el9:correct',({detail})=>{
  if(!known.has(detail))return;
  earned.add(detail);save();showScore();
 });
 function accept(key,input){
  responses[key]=input.value.trim();
  document.dispatchEvent(new CustomEvent('el9:correct',{detail:key}));
 }
 const road=by('s6-write'), roadInput=by('s6-answer'),roadNote=by('s6-feedback');
 const roadOK=(raw)=>{
  const rawText=raw.trim().toLowerCase().replace(/[’‘]/g,"'");
  const clauses=rawText.split(/\s*[.!?,;]+\s*|[\r\n]+|\s+(?:but|and)\s+(?=he |the cat )/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
  if(clauses[0]==='angelina'||clauses[0]==='angelina understands the cat')clauses.shift();
  if(clauses.length!==2)return false;
  const no=/^(he|the cat) (doesn't|does not) want to go home$/;
  const yes=/^(he|the cat) wants to help the (mouse|little mouse)$/;
  return (no.test(clauses[0])&&yes.test(clauses[1]))||(yes.test(clauses[0])&&no.test(clauses[1]));
 };
 const roadMark=()=>{
  roadInput.readOnly=true;
  road.querySelector('button').disabled=true;
  roadNote.dataset.ok='true';roadNote.textContent='Правильно!';
 };
 if(typeof responses.road==='string'&&roadOK(responses.road)){roadInput.value=responses.road;roadMark();}
 road.addEventListener('submit',e=>{
  e.preventDefault();
  if(roadInput.readOnly)return;
  if(!roadOK(roadInput.value)){
   roadNote.dataset.ok='false';
   roadNote.textContent=roadInput.value.trim()?'Напиши две фразы про кота: чего он не хочет и чего хочет.':'Сначала напиши ответ по-английски.';
   return;
  }
  accept('road',roadInput);roadMark();
 });
 const patterns={
  1:/^is (he|the cat) tired$/,
  2:/^does (he|the cat) want (some )?meat$/,
  3:/^does (he|the cat) want to help the (mouse|little mouse)$/
 };
 const hints={1:'Начни с Is, потом напиши, про кого спрашиваешь.',2:'Начни с Does. После he пиши want без -s.',3:'Начни с Does. «Помочь мышонку» — help the mouse.'};
 for(const form of document.querySelectorAll('form[data-final]')){
  const n=Number(form.dataset.final), id='final-'+n;
  const input=form.querySelector('input'), note=form.querySelector('.close-feedback'), check=form.querySelector('button[type=submit]'), exchange=form.querySelector('.final-exchange');
  function mark(){
   input.readOnly=true;check.textContent='Готово';check.disabled=true;form.dataset.ok='true';note.textContent='';exchange.hidden=false;
  }
  if(earned.has(id)&&typeof responses[id]==='string'&&patterns[n].test(normalize(responses[id]))){input.value=responses[id];mark();}
  input.addEventListener('input',()=>{note.textContent='';});
  form.addEventListener('submit',e=>{
   e.preventDefault();
   if(input.readOnly)return;
   if(!patterns[n].test(normalize(input.value))){
    note.textContent=input.value.trim()?hints[n]:'Сначала напиши вопрос по-английски.';return;
   }
   input.blur();mark();accept(id,input);
   exchange.querySelector('[data-auto-reply]').click();
  });
 }
 showScore();
})();
