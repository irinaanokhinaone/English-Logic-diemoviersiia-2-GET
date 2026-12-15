(() => {
 const data=window.albumPages, number=data.length;
 const by=id=>document.getElementById(id);
 const book=by('album-leaves'), leaf=by('album-page'), form=by('album-exercise'), input=by('album-answer');
 const title=by('album-title'), source=by('album-source'), folio=by('album-folio'), position=by('album-position');
 const photo=by('album-photo'), prompt=by('album-prompt'), feedback=by('album-feedback');
 const model=by('album-model'), modelText=by('album-model-text'), replay=by('album-listen');
 const previous=[...document.querySelectorAll('[data-prev]')], forward=[...document.querySelectorAll('[data-next]')];
 const cover=by('album-cover'), coverTitle=by('cover-title'), interior=by('album-interior');
 const dock=by('album-dock'),footNext=by('album-dock-next');
 function updateDock(){
  const vv=window.visualViewport;
  const editing=document.activeElement===input;
  const keyboard=editing&&vv&&vv.scale<1.1&&document.documentElement.clientHeight-vv.height>110;
  document.body.toggleAttribute('data-album-keyboard',!!keyboard);
 }
 window.visualViewport?.addEventListener('resize',updateDock,{passive:true});
 input.addEventListener('focus',updateDock);
 input.addEventListener('blur',()=>requestAnimationFrame(updateDock));
 const result=document.createElement('section');
 result.className='scores';result.hidden=true;form.after(result);
 const audio=new Audio();
 const storageKey='english-logic-album-10-v1';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const warm=new Map();
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(storageKey))||{};}catch{}
 const drafts=saved.drafts&&typeof saved.drafts==='object'?saved.drafts:{};
 let index=-1,turning=false,gesture=null;
 const fix={
  "i'm":"i am","you're":"you are","he's":"he is","she's":"she is","it's":"it is","we're":"we are","they're":"they are",
  "isn't":"is not","aren't":"are not","don't":"do not","doesn't":"does not"
 };
 function normalize(s){
  return s.toLowerCase().replace(/[’‘]/g,"'").replace(/[a-z]+('[a-z]+)?/g,match=>fix[match]||match)
   .replace(/[.,!?;:…“”«»"()]/g,' ').replace(/\s+/g,' ').trim();
 }
 function check(answer,groups){
  const words=normalize(answer).split(' ').filter(Boolean);
  function matchGroup(k,at){
   if(k===groups.length)return at===words.length;
   return groups[k].some(s=>{
    const term=normalize(s).split(' ');
    return term.every((w,j)=>words[at+j]===w)&&matchGroup(k+1,at+term.length);
   });
  }
  return matchGroup(0,0);
 }
 const earned=new Set(Array.from({length:number},(_,i)=>i).filter(i=>typeof drafts[i]==='string'&&check(drafts[i],data[i].groups)));
 const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify({drafts}));}catch{}};
 const getHash=()=>{const h=location.hash;if(h==='#result')return number;const m=/^#page-([1-9])$/.exec(h);return m?Number(m[1])-1:-1;};
 const photoUrl=i=>i===-1?'rachel-album-cover.webp':i===0?'photo-1.webp?v=2':i===5?'photo-6.webp?v=2':'photo-'+(i+1)+'.webp';
 function stopVoice(){audio.pause();replay.setAttribute('aria-pressed','false');}
 audio.addEventListener('ended',()=>replay.setAttribute('aria-pressed','false'));
 audio.addEventListener('error',()=>replay.setAttribute('aria-pressed','false'));
 replay.addEventListener('click',()=>{
  if(!audio.paused){stopVoice();return;}
  if(index<0||index>=number||!earned.has(index))return;
  audio.src='audio/answer-'+(index+1)+'.mp3'+(data[index].voiceVersion?'?v='+data[index].voiceVersion:'');
  audio.play().then(()=>{if(!audio.paused)replay.setAttribute('aria-pressed','true');}).catch(stopVoice);
 });
 function preload(i){
  if(i< -1||i>=number)return Promise.resolve();
  if(!warm.has(i)){
   const image=new Image();image.src=photoUrl(i);
   const p=typeof image.decode==='function'?image.decode().catch(()=>{}):new Promise(resolve=>{
    if(image.complete){resolve();return;}
    image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true});
   });
   warm.set(i,p);
  }
  return warm.get(i);
 }
 function warmNeighbors(){preload(index+1);preload(index-1);}
 function renderResult(){
  const pct=Math.round(earned.size*100/number);
  result.replaceChildren();
  const summary=document.createElement('p');summary.textContent='Подписано верно: '+earned.size+' из '+number+' · '+pct+'%';
  const meter=document.createElement('progress');meter.value=earned.size;meter.max=number;meter.setAttribute('aria-label','Правильно подписанные страницы');
  result.append(summary,meter);
  const items=document.createElement('ol');
  data.forEach((card,i)=>{
   const li=document.createElement('li'),jump=document.createElement('button'),status=document.createElement('span');
   jump.type='button';jump.dataset.jump=String(i);jump.textContent=(i+1)+'. '+card.title;
   status.textContent=earned.has(i)?'Готово':'К повторению';
   li.append(jump,status);items.append(li);
  });
  const nextLesson=document.createElement('a');
  nextLesson.href='../lesson-11/';nextLesson.textContent='Урок 11 · Кот на яблоне →';
  nextLesson.style.cssText='display:block;color:#264936;font-weight:700;padding:10px 0';
  result.append(nextLesson,items);
 }
 function showAnswer(correct){
  feedback.dataset.ok=String(correct);
  feedback.textContent=correct?'Правильно!':'';
  model.hidden=!correct;modelText.textContent=correct?data[index].model:'';
 }
 function showRule(details,rule,{close=true}={}){
  if(close)details.open=false;
  details.querySelector('.album-rule-name').textContent=rule.name;
  details.querySelector('.album-rule-intro').textContent=rule.intro;
  details.querySelector('.album-rule-note').textContent=rule.note;
  const rows=details.querySelector('.album-rule-rows');
  rows.replaceChildren(...rule.rows.map(text=>{
   const li=document.createElement('li');
   li.textContent=text;return li;
  }));
 }
 function render(){
  const end=index===number, start=index===-1;
  document.body.dataset.albumView=start?'cover':'page';
  leaf.classList.toggle('is-cover',start);
  cover.hidden=!start;interior.hidden=start;dock.hidden=start;updateDock();
  position.textContent=start?'Обложка':end?'Итог альбома':'Страница '+(index+1)+' из '+number;
  previous.forEach(b=>b.disabled=start);forward.forEach(b=>b.disabled=end);
  if(start){forward[0].setAttribute('aria-label','Открыть альбом');return;}
  form.hidden=end;result.hidden=!end;photo.parentElement.hidden=end;
  footNext.textContent=index===number-1?'Итог ›':'Далее ›';
  forward[0].setAttribute('aria-label',index===number-1?'Открыть итог альбома':'Следующий снимок');
  source.textContent=end?'Результат':'Урок '+(index+1)+' · '+data[index].topic;
  folio.textContent=end?'9 кадров':String(index+1).padStart(2,'0')+' / '+String(number).padStart(2,'0');
  title.textContent=end?(earned.size===number?'Ты молодец!':'Мой альбом'):data[index].title;
  if(end){renderResult();return;}
  photo.src=photoUrl(index);photo.alt=data[index].alt;prompt.textContent=data[index].prompt;
  showRule(by('album-rule'),data[index].rule);
  input.value=drafts[index]||'';showAnswer(earned.has(index));
 }
 input.addEventListener('input',()=>{
  drafts[index]=input.value;
  if(earned.delete(index)||!model.hidden)showAnswer(false);
  else if(feedback.textContent)feedback.textContent='';
  persist();
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(index<0||index===number||turning)return;
  if(!input.value.trim()){feedback.dataset.ok='false';feedback.textContent='Сначала напиши ответ.';return;}
  drafts[index]=input.value;
  const correct=check(input.value,data[index].groups);
  showAnswer(correct);
  if(correct)earned.add(index);
  else{earned.delete(index);feedback.textContent=data[index].hint;}
  persist();
 });
 const curl=window.createAlbumCurl(leaf);
 function snapshot(i){
  const copy=leaf.cloneNode(true), q=id=>copy.querySelector('#'+id), end=i===number, start=i===-1;
  copy.classList.toggle('is-cover',start);
  q('album-cover').hidden=!start;
  q('album-interior').hidden=start;
  if(!start){
   q('album-title').textContent=end?'Мой альбом':data[i].title;
   q('album-source').textContent=end?'Результат':'Урок '+(i+1)+' · '+data[i].topic;
   q('album-folio').textContent=end?'9 кадров':String(i+1).padStart(2,'0')+' / '+String(number).padStart(2,'0');
   copy.querySelector('.scores').hidden=true;
   q('album-photo').parentElement.hidden=end;
   q('album-exercise').hidden=end;
   if(!end){
    q('album-photo').src=photoUrl(i);q('album-photo').alt=data[i].alt;
    q('album-prompt').textContent=data[i].prompt;
    showRule(q('album-rule'),data[i].rule,{close:i!==index});
    q('album-answer').value=drafts[i]||'';
    q('album-feedback').textContent=earned.has(i)?'Правильно!':'';
    q('album-model').hidden=!earned.has(i);
    q('album-model-text').textContent=earned.has(i)?data[i].model:'';
   }
  }
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(x=>{x.classList.add('cloned-'+x.id);x.removeAttribute('id');});
  copy.inert=true;
  return copy;
 }
 // The buttons cross-fade a stationary copy of the visible screen. The
 // reset to the top happens behind that copy, not on the screen being seen.
 function holdViewport(){
  const view=document.createElement('div'), content=document.createElement('div');
  view.className='album-button-swap';view.inert=true;view.setAttribute('aria-hidden','true');
  content.className='album-button-old';
  content.style.transform='translate3d(0,'+(-window.scrollY)+'px,0)';
  document.querySelectorAll('body > header, body > main, body > footer').forEach(el=>{
   const copy=el.cloneNode(true);
   copy.querySelectorAll('textarea').forEach((area,i)=>{const src=el.querySelectorAll('textarea')[i];area.value=src.value;area.scrollTop=src.scrollTop;});
   copy.querySelectorAll('[id]').forEach(x=>{x.classList.add('cloned-'+x.id);x.removeAttribute('id');});
   content.append(copy);
  });
  view.append(content);document.body.append(view);return view;
 }
 async function go(to,{hash=true,moveFocus=false,button=false}={}){
  if(turning||to< -1||to>number||to===index)return;
  turning=true;
  stopVoice();
  let deadline,overlay=null;
  const jumpTop=()=>{document.scrollingElement.scrollTop=0;window.scrollTo({top:0,left:0,behavior:'instant'});};
  const commit=()=>{
   index=to;render();
   if(hash)history.replaceState(null,'',index<0?'#cover':index===number?'#result':'#page-'+(index+1));
   jumpTop();
  };
  try{
   if(button&&!reduced.matches&&typeof Element.prototype.animate==='function')overlay=holdViewport();
   if(document.activeElement instanceof HTMLElement&&document.activeElement!==document.body)document.activeElement.blur();
   await Promise.race([preload(to),new Promise(resolve=>{deadline=setTimeout(resolve,320);})]);
   if(button){
    commit();
    if(overlay){
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     await overlay.animate([{opacity:1},{opacity:0}],{duration:245,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{});
    }
   }else{
    if(!reduced.matches){
    if(!curl.matches(to))curl.open(to,to<index,snapshot(index),snapshot(to));
    await curl.glide(1);
   }
    commit();
   }
   await new Promise(resolve=>requestAnimationFrame(()=>{jumpTop();resolve();}));
  }finally{
   clearTimeout(deadline);overlay?.remove();curl.close();turning=false;
   if(moveFocus)(index<0?coverTitle:title).focus({preventScroll:true});
   warmNeighbors();
  }
 }
 by('open-album').addEventListener('click',e=>go(0,{button:true,moveFocus:e.detail===0}));
 previous.forEach(b=>b.addEventListener('click',e=>go(index-1,{button:true,moveFocus:e.detail===0})));
 forward.forEach(b=>b.addEventListener('click',e=>go(index+1,{button:true,moveFocus:e.detail===0})));
 result.addEventListener('click',e=>{const b=e.target.closest('button[data-jump]');if(b)go(Number(b.dataset.jump),{button:true,moveFocus:e.detail===0});});
 window.addEventListener('hashchange',()=>go(getHash(),{hash:false}));
 document.addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,select,summary,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1),{moveFocus:true});}
 });
 book.addEventListener('pointerdown',e=>{
  if(turning||e.pointerType!=='touch'||!e.isPrimary||e.target.closest('textarea,input,button,a,summary,.album-rule-body'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,to:null};
 });
 book.addEventListener('pointermove',e=>{
  const g=gesture;
  if(turning||reduced.matches||!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(g.to===null&&(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.32))return;
  const to=index+(dx<0?1:-1);
  if(to< -1||to>number){if(g.to!==null)curl.drag(0);return;}
  if(g.to!==to){
   g.to=to;curl.open(to,to<index,snapshot(index),snapshot(to));
   try{book.setPointerCapture(e.pointerId);}catch{}
  }
  curl.drag(Math.min(.83,Math.abs(dx)/Math.max(145,book.clientWidth*.66)));
 });
 function cancelTurn(){
  gesture=null;
  if(!turning&&curl.active()){
   turning=true;curl.glide(0).finally(()=>{curl.close();turning=false;});
  }
 }
 book.addEventListener('pointercancel',cancelTurn);
 book.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
  const to=index+(dx<0?1:-1);
  if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.32&&to>=-1&&to<=number)go(to);
  else cancelTurn();
 });
 index=getHash();render();warmNeighbors();
})();
