(() => {
 let current=null,currentButton=null;
 const live=document.getElementById('sound-status');
 const reset=()=>{
   currentButton?.setAttribute('aria-pressed','false');
   current?.pause();
   current=null;currentButton=null;
 };
 const play=async button=>{
   if(button===currentButton){reset();return;}
   reset();
   live.textContent='';
   const audio=new Audio('audio/'+button.dataset.audio+'.mp3');
   current=audio;currentButton=button;
   button.setAttribute('aria-pressed','true');
   audio.addEventListener('ended',()=>{if(current===audio)reset();},{once:true});
   const fail=()=>{if(current===audio){reset();live.textContent='Не удалось включить звук. Попробуй ещё раз.';}};
   audio.addEventListener('error',fail,{once:true});
   try{await audio.play();}catch(e){if(e.name!=='AbortError')fail();}
 };
 document.querySelectorAll('button[data-audio]').forEach(button=>button.addEventListener('click',()=>play(button)));
 window.addEventListener('pagehide',reset);
 const normalize=value=>value.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 const items={
  mouse:{correct:['mouse','a mouse'],hint:'Подсказка: слово начинается с m.'},
  catch:{correct:['catch you','to catch you'],hint:'Подсказка: «ловить» начинается с c, а «тебя» здесь — you.'},
  "brad-know":{correct:["i don't know","i do not know"],hint:"Брэд говорит про себя: начни с I don’t."},
  "cat-sees-us":{correct:["the cat doesn't see us","the cat does not see us","he doesn't see us","he does not see us"],hint:"Кот — he. Используй doesn’t, а после него пиши see без -s."},
  meaning:{correct:["he doesn't want to catch me","he does not want to catch me","the cat doesn't want to catch me","the cat does not want to catch me"],hint:"Подсказка: начни с He doesn’t want…"}
 };
 document.querySelectorAll('form[data-check]').forEach(form=>{
  const item=items[form.dataset.check];
  const input=form.querySelector('input'),status=form.querySelector('[role=status]'),answer=form.querySelector('.answer');
  input.addEventListener('input',()=>{status.textContent='';status.dataset.ok='false';answer.hidden=true;});
  form.addEventListener('submit',e=>{
   e.preventDefault();
   const value=normalize(input.value);
   if(!value){status.textContent='Сначала напиши ответ.';input.focus();return;}
   const ok=item.correct.includes(value);
   status.dataset.ok=String(ok);
   status.textContent=ok?'Правильно!':item.hint;
   if(ok)document.dispatchEvent(new CustomEvent('el9:correct',{detail:form.dataset.check}));
   answer.hidden=!ok;
  });
 });
 const slides=[...document.querySelectorAll('.story[data-theme]')];
 let active=slides.find(v=>location.hash==='#'+v.id)||slides[0],turning=false;
 const setTheme=slide=>{document.body.dataset.scene=slide.dataset.theme;};
 setTheme(active);slides.forEach(slide=>{slide.hidden=slide!==active;});
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const warmCache=new Map();
 function decode(img){
  if(typeof img.decode==='function')return img.decode().catch(()=>{});
  if(img.complete)return Promise.resolve();
  return new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});});
 }
 function warm(slide){
  if(!slide)return Promise.resolve();
  if(!warmCache.has(slide)){
   const image=[...slide.querySelectorAll('img')];
   if(slide.id==='slide-four'){const backdrop=new Image();backdrop.src='scene-three.webp';image.push(backdrop);}
   warmCache.set(slide,Promise.allSettled(image.map(decode)));
  }
  return warmCache.get(slide);
 }
 function warmNeighbors(){
  const index=slides.indexOf(active);
  const run=()=>{warm(slides[index-1]);warm(slides[index+1]);};
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:850});
  else setTimeout(run,120);
 }
 warmNeighbors();
 async function visit(id){
  const next=slides.find(s=>s.id===id);
  if(!next||next===active||turning)return;
  turning=true;
  const old=active;
  reset();live.textContent='';
  const title=next.querySelector('.scene-title h1,.scene-title h2,h2[tabindex]');
  let cover=null,anchor=null,swapped=false;
  const swap=()=>{
   if(swapped)return;
   swapped=true;
   active=next;
   if(!cover)old.hidden=true;
   next.hidden=false;
   setTheme(next);
   document.dispatchEvent(new CustomEvent('el9:scene',{detail:{old:old.id,next:next.id}}));
   history.replaceState(null,'','#'+next.id);
   window.scrollTo(0,0);
  };
  try{
   // Leave the current slide opaque while the destination image is decoded.
   let timer;
   try{await Promise.race([warm(next),new Promise(resolve=>{timer=setTimeout(resolve,1400);})]);}
   finally{clearTimeout(timer);}
   if(motion.matches){swap();}
   else if(typeof document.startViewTransition==='function'){
    // The entire previous viewport stays opaque underneath the fading new one.
    try{
     const transition=document.startViewTransition(swap);
     transition.ready.catch(()=>{});
     await transition.finished;
    }catch{swap();}
   }else if(typeof old.animate==='function'){
    // Fallback: keep the previous DOM at its exact scrolled position while
    // the fully rendered destination takes its place underneath it.
    const rect=old.getBoundingClientRect();
    const slot=document.createElement('div');
    slot.style.cssText='position:absolute;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px';
    cover=document.createElement('div');cover.className='el9-outgoing';
    cover.style.backgroundColor=getComputedStyle(document.body).backgroundColor;
    cover.setAttribute('aria-hidden','true');cover.inert=true;cover.append(slot);
    anchor=document.createComment('outgoing slide position');old.before(anchor);
    document.body.append(cover);slot.append(old);
    swap();
    await cover.animate([{opacity:1},{opacity:0}],{duration:270,easing:'ease-in-out',fill:'forwards'}).finished;
   }else{swap();}
  }catch{swap();}
  finally{
   old.hidden=true;
   if(cover){anchor.replaceWith(old);cover.remove();}
   turning=false;title?.focus({preventScroll:true});warmNeighbors();
  }
 }
 document.querySelectorAll('button[data-go]').forEach(button=>button.addEventListener('click',()=>visit(button.dataset.go)));
})();
