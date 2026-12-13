(() => {
 "use strict";
 const by=id=>document.getElementById(id);
 const speech={
  seeCat:["Рейчел","I see a cat.","Я вижу кота."],
  lostCat:["Лео","He is lost.","Он потерялся."],
  take:["Рейчел","Let’s take him home.","Давай заберём его домой."]
 };
 const images={
  park:["У развилки","Четверо друзей остановились с велосипедами у развилки в осеннем парке."],
  cat:["Кто-то вышел из леса","Рыжий кот выходит из леса на тропинку."],
  meet:["Знакомство","Лео и Рейчел присели рядом с рыжим котом."]
 };
 const spots=by("spots"),stage=by("stage");
 let audio=null,last=null,lastAfter=null,scene="park",serial=0,decisionMade=false;
 function stopSpeech(){
  serial++;
  if(audio){audio.pause();audio=null;}
  if("speechSynthesis" in window)speechSynthesis.cancel();
 }
 function voice(id,sentence,done){
  stopSpeech();
  const ticket=serial,player=new Audio("audio/"+id+".mp3");audio=player;
  let completed=false,triedFallback=false;
  const finish=()=>{if(serial===ticket&&!completed){completed=true;if(done)done();}};
  const fallback=()=>{
   if(serial!==ticket||triedFallback||completed)return;triedFallback=true;
   if(!("speechSynthesis" in window)){finish();return;}
   const u=new SpeechSynthesisUtterance(sentence);
   u.lang="en-US";u.rate=.88;u.onend=finish;u.onerror=finish;speechSynthesis.speak(u);
  };
  player.addEventListener("ended",finish,{once:true});player.addEventListener("error",fallback,{once:true});
  player.play().catch(fallback);
 }
 function makeButton(text,fn,cls){
  const button=document.createElement("button");button.type="button";button.textContent=text;button.onclick=fn;
  if(cls)button.className=cls;return button;
 }
 function say(key,after){
  last=key;lastAfter=after;const [name,en,ru]=speech[key];
  by("dialogue").hidden=false;by("speaker").textContent=name;
  by("phrase").textContent=en;
  const translation=by("ru");
  translation.hidden=true;translation.textContent="";
  voice(key,en,()=>{translation.hidden=false;translation.textContent=ru;if(after)after();});
 }
 const motionOK=()=>!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 let visibleArt=stage.querySelector(".art"),pictureTicket=0;
 function picture(next){
  scene=next;
  const ticket=++pictureTicket;
  if(visibleArt.getAttribute("data-art")===next){stage.dataset.scene=next;return;}
  const fresh=document.createElement("img");fresh.className="art";
  fresh.alt=images[next][1];fresh.setAttribute("data-art",next);
  fresh.src="art/"+next+(next==="park"?"":"-face")+".webp";
  function show(){
   if(ticket!==pictureTicket)return;
   stage.insertBefore(fresh,spots);visibleArt=fresh;stage.dataset.scene=next;
   const tidy=()=>{
    if(visibleArt!==fresh)return;
    for(const frame of stage.querySelectorAll(".art"))if(frame!==fresh)frame.remove();
   };
   if(motionOK()&&typeof fresh.animate==="function"){
    const animation=fresh.animate([{opacity:0},{opacity:1}],{duration:380,easing:"ease-in-out"});
    animation.finished.then(tidy,tidy);
   }else tidy();
  }
  if(typeof fresh.decode==="function"){
   fresh.decode().then(show,()=>{if(fresh.complete&&fresh.naturalWidth)show();});
  }else if(fresh.complete&&fresh.naturalWidth)show();
  else fresh.addEventListener("load",show,{once:true});
 }
 function spot(label,x,y,fn,hot=false){
  const b=makeButton(label,fn,hot?"spot hot":"spot");
  b.style.left=x+"%";b.style.top=y+"%";spots.append(b);
 }
 function park(){
  picture("park");spots.replaceChildren();
  by("guide").textContent="Нажми на Рейчел, чтобы начать.";
  spot("Рейчел",18,51,notice,true);
 }
 function notice(){
  picture("cat");spots.replaceChildren();say("seeCat");
  by("guide").textContent="Рыжий кот вышел из леса. Нажми на него, чтобы подойти ближе.";
  spot("Кот",73,81,meet,true);
 }
 function meet(){
  picture("meet");spots.replaceChildren();say("lostCat",()=>{
   if(scene!=="meet"||spots.children.length||decisionMade)return;
   spot("Рейчел",23,68,decision,true);
   by("guide").textContent="Лео и Рейчел понимают, что кот потерялся. Нажми на Рейчел.";
  });
  by("guide").textContent="Лео и Рейчел присели рядом с котом.";
 }
 function decision(){
  spots.replaceChildren();
  decisionMade=true;say("take");
  by("guide").textContent="Рейчел и Лео решают оставить кота у себя.";
 }
 by("listen").onclick=()=>{if(last)say(last,lastAfter);};
 for(const key of ["cat","meet"]){
  const preload=new Image();preload.src="art/"+key+"-face.webp";
 }
 const tasks=[
  {id:"q1",a:"I ",b:" a cat.",ru:"Я вижу кота.",words:["am","see","is"],right:"see",alt:"Рейчел замечает рыжего кота."},
  {id:"q2",a:"He ",b:" lost.",ru:"Он потерялся.",words:["is","are","am"],right:"is",alt:"Рыжий кот оглядывается на развилке."},
  {id:"q3",a:"She ",b:" ready.",ru:"Она готова.",words:["am","are","is"],right:"is",alt:"Рейчел готова ехать."},
  {id:"q4",a:"She ",b:" music.",ru:"Она любит музыку.",words:["is","likes","like"],right:"likes",alt:"Рейчел слушает музыку в наушниках."},
  {id:"q5",a:"They ",b:" here.",ru:"Они здесь.",words:["is","am","are"],right:"are",alt:"Лео и Рейчел стоят с велосипедами у развилки."}
 ];
 const rideLines=[
  ["r1","Рейчел","Is he OK?","С ним всё хорошо?"],
  ["r2","Лео","Yes, he is.","Да, всё хорошо."],
  ["r3","Рейчел","He likes the basket.","Ему нравится корзина."],
  ["r4","Лео","We are near home.","Мы уже рядом с домом."]
 ];
 const node=(tag,text,parent,cls)=>{
  const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el;
 };
 function revealBySpeckles(art,image){if(typeof window==="undefined"||!(window.requestAnimationFrame)||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
 const canvas=document.createElement("canvas"),ctx=canvas.getContext?.("2d");
 if(!ctx)return;
 canvas.setAttribute("aria-hidden","true");canvas.className="speckle-layer";
 image.classList.add("waiting-for-speckles");art.hidden=true;
 let started=false;
 const finish=()=>{image.classList.remove("waiting-for-speckles");canvas.remove();art.hidden=false};
 const start=()=>{
  if(started)return;started=true;
  if(!image.naturalWidth||!image.naturalHeight){finish();return}
  canvas.width=480;canvas.height=Math.round(480*image.naturalHeight/image.naturalWidth);
  art.append(canvas);
  const step=9,slots=[];
  for(let y=0;y<canvas.height;y+=step)for(let x=0;x<canvas.width;x+=step){
   const scatter=Math.random();slots.push([x,y,scatter<.035?0:.08+scatter*.72,Math.random()*1.5-.75,Math.random()*1.5-.75])
  }
  let t0=null;
  function paint(now){
   if(!art.isConnected){finish();return}
   if(t0===null)t0=now;
   const t=Math.min((now-t0)/2750,1);
   if(t>=1){finish();return}
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.beginPath();
   for(const [x,y,delay,jx,jy] of slots){
    const l=(t+.012-delay)/.20;
    if(l<=0)continue;
    if(l>=1){ctx.rect(x,y,step+.35,step+.35);continue}
    const r=.55+l*6.4;
    ctx.moveTo(x+step/2+jx+r,y+step/2+jy);ctx.arc(x+step/2+jx,y+step/2+jy,r,0,2*Math.PI)
   }
   ctx.clip();ctx.drawImage(image,0,0,canvas.width,canvas.height);ctx.restore();
   art.hidden=false;
   window.requestAnimationFrame(paint)
  }
  window.requestAnimationFrame(paint)
 };
 image.addEventListener("load",start,{once:true});image.addEventListener("error",finish,{once:true});
 if(image.complete)start()
}
 const solved=new Set();
 function buildPractice(){
  const target=by("exercises");target.replaceChildren();solved.clear();by("practice-progress").textContent="0 из "+tasks.length;by("to-ride").disabled=true;
  for(const [index,t] of tasks.entries()){
   const article=node("article","",target,"exercise");
   node("p","Задание "+(index+1),article,"exercise-index");
   const phrase=node("p",t.a+"___"+t.b,article,"exercise-phrase");phrase.lang="en";
   node("p",t.ru,article,"exercise-ru");
   const options=node("div","",article,"exercise-options"),note=node("p","",article,"exercise-note");
   note.setAttribute("role","status");
   // Load each small WebP before a learner chooses, but keep it out of the layout.
   const art=node("figure","",article,"exercise-art");art.hidden=true;
   const img=node("img","",art,"exercise-artwork");img.width=510;img.height=510;img.alt=t.alt;img.src="art/"+t.id+".webp";
   const complete=t.a+t.right+t.b;
   const replay=makeButton("🔊 Повторить",()=>voice(t.id,complete),"small exercise-replay");replay.hidden=true;article.append(replay);
   for(const option of t.words){
    const button=makeButton(option,()=>{
     if(solved.has(t.id))return;
     if(option!==t.right){note.textContent="Неверно.";return;}
     solved.add(t.id);phrase.textContent=complete;art.hidden=false;revealBySpeckles(art,img);replay.hidden=false;note.textContent="";
     button.classList.add("correct");for(const b of options.children)b.disabled=true;
     voice(t.id,complete);by("practice-progress").textContent=solved.size+" из "+tasks.length;
     by("to-ride").disabled=solved.size!==tasks.length;
    },"exercise-choice");button.lang="en";options.append(button);
   }
  }
 }
 let rideIndex=0,rideRows=[];
 function rideSay(i){
  if(i>=rideLines.length)return;
  const [id,speaker,en,ru]=rideLines[i];let row=rideRows[i];
  if(!row){
   const el=node("article","",by("ride-lines"),"ride-line");
   node("p",speaker,el,"ride-speaker");const phrase=node("p",en,el,"ride-phrase");phrase.lang="en";
   const translation=node("p","",el,"inline-translation");translation.hidden=true;
   const replay=makeButton("🔊 Повторить",()=>rideSay(i),"small");el.append(replay);
   row={translation,replay};rideRows[i]=row;
  }
  by("ride-next").hidden=true;by("basket").disabled=true;rideRows.forEach(row=>row.replay.disabled=true);
  voice(id,en,()=>{
   row.translation.textContent=ru;row.translation.hidden=false;by("basket").disabled=false;rideRows.forEach(row=>row.replay.disabled=false);
   by("ride-next").hidden=rideIndex>=rideLines.length-1;
  });
 }
 by("ride-next").onclick=()=>{if(rideIndex<rideLines.length-1){rideIndex++;rideSay(rideIndex);}};
 by("basket").onclick=()=>voice("basket","Basket.",()=>{by("ride-next").hidden=rideIndex>=rideLines.length-1;});
 by("to-practice").onclick=()=>{if(transitioning)return;stopSpeech();buildPractice();nextPanel("practice","practice-title");};
 by("to-ride").onclick=()=>{if(solved.size!==tasks.length||transitioning)return;stopSpeech();rideIndex=0;rideRows=[];by("ride-lines").replaceChildren();nextPanel("ride","ride-title");rideSay(0);};
 const describePrompts=[
  {ru:"Кот на кухне.",words:["in","the cat","the kitchen","is"],order:[1,3,0,2]},
  {ru:"Он на табурете.",words:["is","on","he","a stool"],order:[2,0,1,3]},
  {ru:"Он видит кастрюлю.",words:["a pot","he","sees"],order:[1,2,0]},
  {ru:"Он хочет есть.",words:["he","food","wants"],order:[0,2,1]}
 ];
 function updateLessonScore(descriptionCount){
  const total=tasks.length+describePrompts.length,correct=solved.size+descriptionCount;
  const bar=by("lesson-score-bar");bar.max=total;bar.value=correct;
  by("lesson-score-percent").textContent=Math.round(100*correct/total)+"%";
  by("lesson-score-count").textContent=correct+" из "+total;
 }
 function buildDescription(){
  const target=by("describe-tasks"),result=by("describe-complete"),completed=new Set();
  target.replaceChildren();result.hidden=true;updateLessonScore(0);
  const sentence=(words)=>words[0].charAt(0).toUpperCase()+words[0].slice(1)+words.slice(1).map(w=>" "+w).join("")+".";
  for(const [index,prompt] of describePrompts.entries()){
   const card=node("article","",target,"exercise"),picked=[];
   node("p",prompt.ru,card,"exercise-phrase");
   const line=node("p","",card,"describe-built");
   line.lang="en";line.setAttribute("aria-live","polite");line.setAttribute("aria-label","Твоё предложение");
   const choices=node("div","",card,"exercise-options"),note=node("p","",card,"describe-feedback");
   note.setAttribute("role","status");
   const update=()=>{line.textContent=picked.map(i=>prompt.words[i]).join(" ");};
   const undo=makeButton("Убрать последнее слово",()=>{
    if(!picked.length||completed.has(index))return;
    buttons[picked.pop()].disabled=false;note.textContent="";undo.disabled=!picked.length;update();
   },"small describe-reset");undo.disabled=true;
   const buttons=prompt.words.map((word,i)=>{
    const b=makeButton(word,()=>{
     if(picked.includes(i)||completed.has(index))return;
     picked.push(i);b.disabled=true;undo.disabled=false;note.textContent="";update();
     if(picked.length!==prompt.order.length)return;
     if(!picked.every((v,n)=>v===prompt.order[n])){note.textContent="Неверно. Убери слово и попробуй ещё раз.";return;}
     completed.add(index);updateLessonScore(completed.size);undo.disabled=true;line.textContent=sentence(picked.map(v=>prompt.words[v]));
     note.dataset.correct="true";note.textContent="Правильно!";
     if(completed.size===describePrompts.length){
      by("describe-text").textContent=describePrompts.map(p=>sentence(p.order.map(v=>p.words[v]))).join(" ");
      result.hidden=false;
     }
    },"exercise-choice describe-word");b.lang="en";choices.append(b);return b;
   });
   card.append(undo);
  }
 }
 by("to-kitchen").onclick=()=>{if(transitioning)return;stopSpeech();buildDescription();nextPanel("kitchen","kitchen-title");};
 let currentPanel=by("rule-one"),transitioning=false;
 function nextPanel(id,titleId){
  const next=by(id),old=currentPanel;if(next===old||transitioning)return;
  currentPanel=next;window.scrollTo(0,0);
  next.hidden=false;
  const settle=()=>{
   old.hidden=true;old.classList.remove("leaving-panel");old.inert=false;
   if(id==="game")by("rules").hidden=true;
   transitioning=false;
  };
  if(motionOK()&&typeof next.animate==="function"&&typeof old.animate==="function"){
   transitioning=true;old.classList.add("leaving-panel");old.inert=true;
   const duration=300,easing="ease-in-out";
   const leaving=old.animate([{opacity:1},{opacity:0}],{duration,easing,fill:"forwards"});
   const entering=next.animate([{opacity:.18},{opacity:1}],{duration,easing});
   Promise.allSettled([leaving.finished,entering.finished]).then(()=>{settle();leaving.cancel();});
  }else settle();
  by(titleId).focus({preventScroll:true});
 }
 by("rule-next").onclick=()=>nextPanel("rule-two","rule-title-two");
 by("rule-back").onclick=()=>nextPanel("rule-one","rule-title-one");
 by("rule-start").onclick=()=>nextPanel("game","scene-title");
 park();
})();
