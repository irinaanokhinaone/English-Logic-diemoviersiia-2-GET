(() => {
 const by=id=>document.getElementById(id);
 const device=by('chat-device'),thread=by('chat-thread');
 const composer=by('chat-compose'),answer=by('chat-answer'),feedback=by('chat-feedback');
 const prompts=[
  {en:'Is he lost?',translation:'Он потерялся?',prompt:'Я не знаю.',accept:["i don't know","i do not know"],hint:'Начни с I don’t.',q:'s4-q1',a:'s3-brad-know',model:'I don’t know.'},
  {en:'Does he see you?',translation:'Он вас видит?',prompt:'Он нас не видит.',accept:["he doesn't see us","he does not see us","the cat doesn't see us","the cat does not see us"],hint:'С he используй doesn’t, затем see без -s.',q:'s4-q2',a:'s3-brad-see',model:'He doesn’t see us.'},
  {en:'Do you see his face?',translation:'Вы видите его мордочку?',prompt:'Мы не видим его мордочку.',accept:["we don't see his face","we do not see his face","we don't see the cat's face","we do not see the cat's face"],hint:'С we используй don’t. His face — его мордочка.',q:'s4-q3',a:'s4-a3',model:'We don’t see his face.'},
  {en:'Do you want to go home?',translation:'Вы хотите пойти домой?',prompt:'Мы не хотим идти домой.',accept:["we don't want to go home","we do not want to go home"],hint:'С we используй don’t, а «идти домой» — go home.',q:'s4-q4',a:'s4-a4',model:'We don’t want to go home.'}
 ];
 const normalize=value=>value.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 let step=0,media=null,mediaButton=null;
 function stop(){
  media?.pause();media=null;
  mediaButton?.setAttribute('aria-pressed','false');mediaButton=null;
  if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel();
 }
 function scrollLog(){thread.scrollTop=thread.scrollHeight;}
 // iOS can resize and pan the visual viewport without resizing the page.
 // While typing with the keyboard up, give the chat its own visible frame.
 const viewport=window.visualViewport;
 let restHeight=viewport?.height??window.innerHeight,frame=0;
 function syncComposer(){
  frame=0;
  if(!viewport)return;
  const typing=document.activeElement===answer&&!by('slide-four').hidden&&!composer.hidden;
  if(!typing&&!device.classList.contains('chat-keyboard'))restHeight=viewport.height;
  const keyboard=typing&&viewport.scale<1.05&&Math.max(restHeight,window.innerHeight)-viewport.height>100;
  const changed=device.classList.contains('chat-keyboard')!==keyboard;
  if(keyboard){
   device.style.setProperty('--chat-keyboard-top',viewport.offsetTop+'px');
   device.style.setProperty('--chat-keyboard-height',viewport.height+'px');
   if(changed)device.parentElement.style.minHeight=device.offsetHeight+'px';
  }
  device.classList.toggle('chat-keyboard',keyboard);
  if(!keyboard)device.parentElement.style.removeProperty('min-height');
  if(keyboard||changed)scrollLog();
 }
 function trackComposer(){if(!frame)frame=requestAnimationFrame(syncComposer);}
 viewport?.addEventListener('resize',trackComposer);
 viewport?.addEventListener('scroll',trackComposer);
 answer.addEventListener('focus',trackComposer);
 answer.addEventListener('blur',trackComposer);
 document.addEventListener('el9:scene',e=>{
  if(e.detail.old==='slide-four'){answer.blur();stop();trackComposer();}
 });
 window.addEventListener('pagehide',stop);
 function voice(button,text,id){
  if(button===mediaButton){stop();return;}
  stop();mediaButton=button;button.setAttribute('aria-pressed','true');
  if(id){
   const clip=new Audio('audio/'+id+'.mp3');media=clip;
   const finish=()=>{if(media===clip)stop();};
   clip.addEventListener('ended',finish,{once:true});clip.addEventListener('error',finish,{once:true});
   clip.play().catch(finish);
  }else if('speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function'){
   const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=.88;
   utterance.onend=utterance.onerror=()=>{if(mediaButton===button)stop();};
   speechSynthesis.speak(utterance);
  }else stop();
 }
 function bubble(en,incoming,id,translation){
  const b=document.createElement('article');b.className='chat-bubble '+(incoming?'chat-in':'chat-out');
  const p=document.createElement('p');p.lang='en';p.textContent=en;
  b.setAttribute('aria-label',(incoming?'Рейчел: ':'Твой ответ: ')+en);
  b.append(p);const meta=document.createElement('div');meta.className='chat-meta';
  const sound=by('chat-leaf').content.firstElementChild.cloneNode(true);
  sound.className='chat-audio';const decorative=sound.querySelector('.leaf-base');decorative?.remove();
  sound.setAttribute('aria-label','Слушать: '+en);
  sound.addEventListener('click',()=>voice(sound,en,id));meta.append(sound);
  if(translation){
   const r=document.createElement('p');r.className='chat-translation';r.textContent=translation;r.hidden=true;
   const toggle=document.createElement('button');toggle.type='button';toggle.className='chat-translate';
   toggle.textContent='Перевод';toggle.setAttribute('aria-expanded','false');
   toggle.addEventListener('click',()=>{r.hidden=!r.hidden;toggle.setAttribute('aria-expanded',String(!r.hidden));scrollLog();});
   b.append(r);meta.append(toggle);
  }
  const time=document.createElement('span');time.textContent='16:'+String(21+step).padStart(2,'0')+(incoming?'':' · ✓✓');meta.append(time);
  b.append(meta);thread.append(b);scrollLog();
 }
 function next(){
  if(step===prompts.length){
   by('chat-count').textContent='4 из 4';answer.blur();composer.hidden=true;by('chat-finish').hidden=false;
   bubble('OK!',true,'s4-ok','Хорошо!');by('chat-retry').focus({preventScroll:true});return;
  }
  const p=prompts[step];
  by('chat-count').textContent='Ответ '+(step+1)+' из '+prompts.length;
  by('chat-prompt').textContent='«'+p.prompt+'»';bubble(p.en,true,p.q,p.translation);
 }
 function resetChat(){
  stop();step=0;thread.replaceChildren();const date=document.createElement('span');date.className='chat-date';date.textContent='Сегодня';thread.append(date);
  composer.hidden=false;by('chat-finish').hidden=true;answer.value='';feedback.textContent='';next();
 }
 by('chat-retry').addEventListener('click',()=>{resetChat();answer.focus({preventScroll:true});});
 answer.addEventListener('input',()=>{feedback.textContent='';});
 composer.addEventListener('submit',e=>{
  e.preventDefault();const p=prompts[step];if(!p)return;
  const raw=answer.value.trim(),v=normalize(raw);
  if(!p.accept.includes(v)){feedback.textContent=raw?p.hint:'Напиши ответ по-английски.';answer.focus({preventScroll:true});trackComposer();return;}
  stop();feedback.textContent='';
  document.dispatchEvent(new CustomEvent('el9:correct',{detail:'chat-'+(step+1)}));
  bubble(raw,false,v===normalize(p.model)?p.a:null);step++;answer.value='';next();trackComposer();
 });
 resetChat();
})();
