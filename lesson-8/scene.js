(() => {
 const by=id=>document.getElementById(id);
 const panel=by("question"),scene=by("scene");
 let busy=false;
 const solved=new Set();
 function giveCredit(group,index){solved.add(group+"-"+index);refreshScore();}
 function show(next,old,focus){
  if(busy)return;
  next.hidden=false;window.scrollTo(0,0);
  const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const settle=()=>{old.hidden=true;old.inert=false;busy=false;focus?.focus({preventScroll:true});};
  if(reduce||typeof next.animate!=="function"){settle();return;}
  busy=true;old.inert=true;
  const opts={duration:280,easing:"ease-in-out"};
  const a=old.animate([{opacity:1},{opacity:0}],{...opts,fill:"forwards"});
  const b=next.animate([{opacity:.2},{opacity:1}],opts);
  Promise.allSettled([a.finished,b.finished]).then(()=>{settle();a.cancel();});
 }
 by("start").onclick=()=>show(panel,scene,by("question-title"));
 by("back").onclick=()=>{if(busy)return;stopSpeech();show(scene,panel,by("start"));};
 const cards=[
  ["He likes meat.","Он любит мясо.","Он любит мясо?",["like","meat","he","Does"],[3,2,0,1],"Does в начале, а like без -s."],
  ["You like meat.","Ты любишь мясо.","Ты любишь мясо?",["meat","you","Do","like"],[2,1,3,0],"С you ставим Do."],
  ["He wants food.","Он хочет есть.","Он хочет есть?",["Does","food","want","he"],[0,3,2,1],"После Does пишем want без -s."],
  ["They like fish.","Они любят рыбу.","Они любят рыбу?",["they","fish","like","Do"],[3,0,2,1],"С they ставим Do."]
 ];
 function add(parent,tag,text="",className=""){
  const el=document.createElement(tag);el.className=className;el.textContent=text;parent.append(el);return el;
 }
 cards.forEach(([en,ru,question,words,correct,hint],index)=>{
  const card=add(by("question-cards"),"article","","question-card"),picks=[];
  add(card,"p","Вопрос "+(index+1)+" из "+cards.length,"step");
  const sample=add(card,"div","","sample");add(sample,"b",en).lang="en";audioButton(sample,"say-"+index,en);add(sample,"div",ru);
  add(card,"h3","Собери вопрос: «"+question+"»");
  const line=add(card,"p","","built");line.lang="en";line.setAttribute("aria-live","polite");
  const choices=add(card,"div","","choices");choices.setAttribute("aria-label","Слова для вопроса "+(index+1));
  const feedback=add(card,"p","","feedback");feedback.setAttribute("role","status");
  const reset=add(card,"button","Сбросить");reset.type="button";reset.disabled=true;
  const questionAudio=index<2?(index===0?"rachel-does":"rachel-do"):"ask-"+index;
  const full=correct.map(i=>words[i]).join(" ")+"?";
  const replay=audioButton(card,questionAudio,full);replay.hidden=true;
  const buttons=words.map((word,i)=>{
   const b=add(choices,"button",word);b.type="button";b.lang="en";
   b.onclick=()=>{
    if(picks.includes(i))return;
    picks.push(i);b.disabled=true;reset.disabled=false;
    line.textContent=picks.map(n=>words[n]).join(" ");
    if(picks.length===words.length){
     const ok=picks.every((n,j)=>n===correct[j]);
     feedback.dataset.ok=String(ok);
     if(ok){giveCredit("build",index);line.textContent=full;replay.hidden=false;speak(questionAudio,full);}
     feedback.textContent=ok?"Правильно! "+hint:"Неверно. Сбрось ответ и попробуй ещё раз.";
    }
   };return b;
  });
  reset.onclick=()=>{replay.hidden=true;picks.length=0;line.textContent="";feedback.textContent="";feedback.dataset.ok="false";reset.disabled=true;buttons.forEach(b=>b.disabled=false);};
 });

 const interview=by("interview"),reaction=by("cat-reaction");
 let talking=null,turn=0;
 function stopSpeech(){
  turn++;
  if(talking){talking.pause();talking=null;}
  window.speechSynthesis?.cancel();
 }
 function speak(id,line){
  stopSpeech(); const token=turn;
  const fallback=()=>{if(token!==turn||!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;
   const utterance=new SpeechSynthesisUtterance(line);utterance.lang="en-US";utterance.rate=.88;window.speechSynthesis.speak(utterance);
  };
  if(typeof Audio!=="function"){fallback();return;}
  talking=new Audio("audio/"+id+".mp3");talking.play().catch(fallback);
 }
 by("to-interview").onclick=()=>{if(busy)return;stopSpeech();show(interview,panel,by("interview-title"));};
 by("interview-back").onclick=()=>{if(busy)return;stopSpeech();show(panel,interview,by("to-interview"));};
 by("hear-rachel").onclick=()=>speak("rachel-do","Do you like meat?");
 function audioButton(parent,id,line){
  const button=add(parent,"button","🔊","listen-mini");button.type="button";
  button.setAttribute("aria-label","Слушать: "+line);button.onclick=()=>speak(id,line);return button;
 }
 document.querySelectorAll("[data-audio]").forEach(b=>b.onclick=()=>speak(b.dataset.audio,b.getAttribute("aria-label").replace("Слушать: ","")));
 const answerButtons=[by("cat-yes"),by("cat-no")];
 const answerImages=[by("cat-yes-picture"),by("cat-no-picture")];
 let chosen=0;
 answerButtons.forEach((button,index)=>{
  button.setAttribute("aria-pressed","false");
  button.onclick=()=>{
   const selection=++chosen,img=answerImages[index];
   const draw=()=>{if(selection!==chosen)return;answerImages.forEach((frame,i)=>frame.dataset.active=String(index===i));};
   if(typeof img.decode==="function"){img.decode().then(draw,()=>{});}else draw();
   answerButtons.forEach((item,i)=>item.setAttribute("aria-pressed",String(index===i)));
   reaction.textContent=index===0?"Кот так и не сводит глаз с мяса.":"Кот смотрит на Рейчел, а лапа всё равно тянется к мясу!";
   by("short-practice").hidden=false;
   speak(index===0?"cat-yes":"cat-no",index===0?"Yes, I do.":"No, I don’t.");
  };
 });

 const shortQuestions=[
  ["Про Рейчел","Does she see the meat?","Она видит мясо?",["Yes, she does.","No, she doesn’t."],0,"Рейчел видит мясо. Про неё: she does."],
  ["Тебе","Do you see the pot?","Ты видишь кастрюлю?",["No, I don’t.","Yes, I do."],1,"Кастрюля на столе. За себя: I do."],
  ["Коту","Do you want food?","Ты хочешь есть?",["No, I don’t.","Yes, I do."],1,"Кот отвечает за себя: I do."],
  ["Лео про кота","Does he see fish?","Он видит рыбу?",["No, he doesn’t.","Yes, he does."],0,"В кастрюле мясо, а не рыба. Про кота: he doesn’t."],
  ["Про Рейчел и Лео","Do they see the cat?","Они видят кота?",["Yes, they do.","No, they don’t."],0,"Оба видят кота. Про них: they do."]
 ];
 shortQuestions.forEach(([who,en,ru,answers,correct,hint],index)=>{
  const card=add(by("short-cards"),"article","","question-card");
  add(card,"p",who,"step");const prompt=add(card,"h4",en);prompt.lang="en";audioButton(prompt,"short-"+index,en);add(card,"p",ru);
  const choices=add(card,"div","","choices");choices.setAttribute("aria-label","Ответы к вопросу "+(index+1));
  const result=add(card,"p","","feedback");result.setAttribute("role","status");
  const buttons=answers.map((answer,i)=>{
   const group=add(choices,"div","","answer-option");
   const button=add(group,"button",answer);button.type="button";button.lang="en";
   const answerId={"Yes, I do.":"cat-yes","No, I don’t.":"cat-no","Yes, he does.":"leo-yes","No, he doesn’t.":"answer-he-no","Yes, she does.":"answer-she-yes","No, she doesn’t.":"answer-she-no","Yes, they do.":"answer-they-yes","No, they don’t.":"answer-they-no"}[answer];
   audioButton(group,answerId,answer);
   button.onclick=()=>{
    speak(answerId,answer);
    if(i!==correct){result.dataset.ok="false";result.textContent="Не подходит к сцене. Попробуй ещё раз.";return;}
    giveCredit("short",index);result.dataset.ok="true";result.textContent="Правильно! "+hint;
    buttons.forEach(b=>b.disabled=true);
   };
   return button;
  });
 });

 const reading=by("reading");
 by("to-reading").onclick=()=>{if(busy)return;stopSpeech();show(reading,interview,by("reading-title"));};
 by("reading-back").onclick=()=>{if(busy)return;stopSpeech();show(interview,reading,by("to-reading"));};
 [1,2].forEach(i=>by("hear-part-"+i).onclick=()=>speak("reading-"+i,by("reading-part-"+i).textContent));
 const written=[
  ["Кто заметил кота в парке?","Rachel sees a cat.",["Rachel","Rachel does","Rachel sees the cat","Rachel sees a cat in the park","Rachel sees the cat in the park","Rachel saw a cat","Rachel saw the cat","Rachel spotted the cat"]],
  ["Кто устал в парке?","Leo is tired.",["Leo","Leo is","Leo is tired in the park","Leo was tired","Leo was tired in the park"]],
  ["Кто забрал кота домой?","Rachel and Leo take him home.",["Rachel and Leo","Leo and Rachel","Rachel and Leo do","Leo and Rachel do","Leo and Rachel take him home","Rachel and Leo take the cat home","Leo and Rachel take the cat home","Rachel and Leo took him home","Leo and Rachel took him home","Rachel and Leo took the cat home","Leo and Rachel took the cat home"]],
  ["Где сидел кот по дороге домой?","He sits in a basket on Leo’s bike.",["In a basket","In the basket","A basket","The basket","In Leo’s basket","On Leo’s bike","In a basket on Leo’s bike","In the basket on Leo’s bike","He sits in a basket","He sits in the basket","The cat sits in a basket","The cat sits in a basket on Leo’s bike","He sat in a basket","He sat in a basket on Leo’s bike","The cat sat in a basket","The cat sat in a basket on Leo’s bike"]],
  ["Что кот увидел в кастрюле?","He sees meat in a pot.",["Meat","The meat","Some meat","Meat in the pot","He sees meat","He sees meat in the pot","The cat sees meat","The cat sees meat in a pot","The cat sees meat in the pot","He saw meat","The cat saw meat","He saw meat in the pot"]]
 ];
 function normalizeAnswer(text){
  return text.toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/g,"").trim().replace(/\s+/g," ");
 }
 written.forEach(([question,model,variants],index)=>{
  const card=add(by("reading-cards"),"form","","question-card written-question"),id="written-"+index;
  const label=add(card,"label",(index+1)+". "+question);label.htmlFor=id;
  const input=add(card,"input");input.id=id;input.type="text";input.lang="en";input.autocomplete="off";input.spellcheck=false;input.maxLength=180;input.placeholder="Ответ по-английски";
  const actions=add(card,"div","","choices");
  const check=add(actions,"button","Проверить");check.type="submit";
  const example=add(actions,"button","Показать пример");example.type="button";example.hidden=true;
  const status=add(card,"p","","feedback");status.setAttribute("role","status");
  const answer=add(card,"div","","model-answer");answer.hidden=true;
  add(answer,"span",model).lang="en";audioButton(answer,"written-"+index,model);
  const known=new Set([model,...variants].map(normalizeAnswer));
  function clear(){status.textContent="";status.dataset.ok="false";answer.hidden=true;example.hidden=true;example.textContent="Показать пример";}
  input.addEventListener("input",clear);
  card.addEventListener("submit",event=>{
   event.preventDefault();
   const text=normalizeAnswer(input.value);
   if(!text){status.textContent="Сначала напиши ответ.";input.focus();return;}
   const correct=known.has(text);if(correct)giveCredit("reading",index);status.dataset.ok=String(correct);
   status.textContent=correct?"Правильно!":"Сверь ответ с текстом. Если ты написала другими словами, сравни с примером.";
   answer.hidden=!correct;example.hidden=correct;example.textContent="Показать пример";
  });
  example.onclick=()=>{answer.hidden=!answer.hidden;example.textContent=answer.hidden?"Показать пример":"Скрыть пример";};
 });
 const shop=by("petshop");
 by("to-shop").onclick=()=>{if(busy)return;stopSpeech();show(shop,reading,by("shop-title"));};
 by("shop-back").onclick=()=>{if(busy)return;stopSpeech();show(reading,shop,by("to-shop"));};
 const shopVocabulary=[
  ["bowl","миска","0% 0%"],
  ["bed","лежанка","50% 0%"],
  ["chicken","курица","100% 0%"],
  ["turkey","индейка","0% 100%"],
  ["beef","говядина","50% 100%"],
  ["cute","милый","100% 100%"]
 ];
 shopVocabulary.forEach(([en,ru,position])=>{
  const card=add(by("shop-vocab"),"div","","shop-word");
  const art=add(card,"span","","shop-visual");art.style.backgroundPosition=position;art.setAttribute("aria-hidden","true");
  const name=add(card,"p");add(name,"b",en).lang="en";audioButton(name,"shop-word-"+en,en);
  add(card,"p",ru);
 });
 const yesDo=["yes i do"],noDo=["no i don't","no i do not"];
 function preference(verb,object,extra=[]){
  return [...yesDo,...noDo,...[verb,"don't "+verb,"do not "+verb].flatMap(v=>["i "+v+" "+object,...extra.map(x=>"i "+v+" "+x)])];
 }
 const shopPrompts=[
  ["Are you hungry?","Ты голоден?","Yes, I am.","shop-yes-am",
   ["yes i am","no i'm not","no i am not","i am hungry","i'm hungry","i'm not hungry","i am not hungry"],"В вопросе Are you…? В ответе про себя используй I am или I’m not."],
  ["Do you like meat?","Ты любишь мясо?","Yes, I do.","cat-yes",["yes i do","i like meat","yes i like meat","i do like meat"],"Вспомни историю: кот любит мясо. От его лица ответ начинается с Yes, I…"],
  ["Do you like fish, too?","А рыбу тоже любишь?","No, I don’t.","cat-no",preference("like","fish",["fish too"]),"На Do you…? можно ответить Yes, I do или No, I don’t."],
  ["Do you want a bowl?","Хочешь миску?","Yes, I do.","cat-yes",preference("want","a bowl",["the bowl","this bowl"]),"На Do you…? можно ответить Yes, I do или No, I don’t."],
  ["Do you like this bed?","Тебе нравится эта лежанка?","Yes, I do.","cat-yes",preference("like","this bed",["the bed","it"]),"На Do you…? можно ответить Yes, I do или No, I don’t."],
  ["What kind of meat do you want?","Какое мясо ты хочешь?","I want chicken.","shop-want-chicken",["chicken","turkey","beef","i want chicken","i want turkey","i want beef","i want some chicken","i want some turkey","i want some beef"],"Здесь нужен не ответ «да» или «нет», а название мяса: chicken, turkey или beef."],
  ["Do you like turkey?","Ты любишь индейку?","No, I don’t.","cat-no",preference("like","turkey"),"На Do you…? можно ответить Yes, I do или No, I don’t."],
  ["Do you want chicken or beef?","Ты хочешь курицу или говядину?","I want beef.","shop-want-beef",["chicken","beef","i want chicken","i want beef","i want some chicken","i want some beef"],"Назови один из двух вариантов: chicken или beef."]
 ];
 const normalizeShop=text=>normalizeAnswer(text).replace(/,/g,"").replace(/\s+/g," ").trim();
 shopPrompts.forEach(([en,ru,model,modelAudio,accepted,hint],index)=>{
  const card=add(by("shop-cards"),"form","","question-card written-question shop-question"),id="shop-answer-"+index;
  const title=add(card,"h4");add(title,"span",(index+1)+". "+en).lang="en";audioButton(title,"shop-q-"+index,en);
  add(card,"p",ru,"shop-question-ru");
  const label=add(card,"label","Ответ кота");label.htmlFor=id;
  const input=add(card,"input");input.id=id;input.type="text";input.lang="en";input.autocomplete="off";input.spellcheck=false;input.maxLength=180;input.placeholder="Напиши по-английски";
  const actions=add(card,"div","","choices");
  const check=add(actions,"button","Проверить");check.type="submit";
  const example=add(actions,"button","Показать пример");example.type="button";example.hidden=true;
  const status=add(card,"p","","feedback");status.setAttribute("role","status");
  const answer=add(card,"div","","model-answer");answer.hidden=true;
  add(answer,"span",model).lang="en";audioButton(answer,modelAudio,model);
  const known=new Set([model,...accepted].map(normalizeShop));
  input.addEventListener("input",()=>{status.textContent="";status.dataset.ok="false";answer.hidden=true;example.hidden=true;});
  card.addEventListener("submit",event=>{
   event.preventDefault();
   const text=normalizeShop(input.value),correct=known.has(text);
   if(!text){status.textContent="Сначала напиши ответ.";input.focus();return;}
   if(correct)giveCredit("shop",index);status.dataset.ok=String(correct);status.textContent=correct?"Подходит!":hint+" Если ответила своими словами, сравни с примером.";
   answer.hidden=true;example.hidden=false;example.textContent="Показать пример";
  });
  example.onclick=()=>{answer.hidden=!answer.hidden;example.textContent=answer.hidden?"Показать пример":"Скрыть пример";};
 });
 const negatives=by("negatives");
 by("to-negatives").onclick=()=>{if(busy)return;stopSpeech();show(negatives,shop,by("negatives-title"));};
 by("negatives-back").onclick=()=>{if(busy)return;stopSpeech();show(shop,negatives,by("to-negatives"));};
 const negativesPrompts=[
  ["Do you want more food?","Хочешь ещё еды?","want more food","do","I don’t want more food."],
  ["Are you lost?","Ты потерялся?","lost","are","I’m not lost."],
  ["Do you want a bike ride?","Хочешь покататься на велосипеде?","want a bike ride","do","I don’t want a bike ride."],
  ["Are you hungry?","Ты голоден?","hungry","are","I’m not hungry."]
 ];
 negativesPrompts.forEach(([en,ru,rest,kind,full],index)=>{
  const card=add(by("negative-cards"),"form","","question-card written-question shop-question"),id="negative-answer-"+index;
  const title=add(card,"h4");add(title,"span",(index+1)+". "+en).lang="en";audioButton(title,"neg-q-"+index,en);
  add(card,"p",ru,"shop-question-ru");
  const label=add(card,"label","Ответ кота");label.htmlFor=id;
  const input=add(card,"input");input.id=id;input.type="text";input.lang="en";input.autocomplete="off";input.spellcheck=false;input.maxLength=180;input.placeholder="Напиши по-английски";
  const actions=add(card,"div","","choices");
  const check=add(actions,"button","Проверить");check.type="submit";
  const example=add(actions,"button","Показать пример");example.type="button";example.hidden=true;
  const status=add(card,"p","","feedback");status.setAttribute("role","status");
  const answer=add(card,"div","","model-answer");answer.hidden=true;
  const yesNo=kind==="do"?"No, I don’t.":"No, I’m not.";
  add(answer,"span",yesNo).lang="en";audioButton(answer,kind==="do"?"cat-no":"neg-short-not",yesNo);
  add(answer,"span",full).lang="en";audioButton(answer,"neg-full-"+index,full);
  const forms=(kind==="do"?["i don't","i do not"]:["i'm not","i am not"]);
  const known=new Set(forms.flatMap(f=>["no "+f,f+" "+rest,"no "+f+" "+rest]));
  input.addEventListener("input",()=>{status.textContent="";status.dataset.ok="false";answer.hidden=true;example.hidden=true;});
  card.addEventListener("submit",event=>{
   event.preventDefault();
   const text=normalizeShop(input.value),correct=known.has(text);
   if(!text){status.textContent="Сначала напиши ответ.";input.focus();return;}
   if(correct)giveCredit("negative",index);status.dataset.ok=String(correct);status.textContent=correct?"Правильно!":kind==="do"?"Лео начал с Do you…? Ответь про себя с I don’t.":"Лео начал с Are you…? Ответь про себя с I’m not.";
   answer.hidden=true;example.hidden=false;example.textContent="Показать пример";
  });
  example.onclick=()=>{answer.hidden=!answer.hidden;example.textContent=answer.hidden?"Показать пример":"Скрыть пример";};
 });
 const dinner=by("dinner");
 by("to-dinner").onclick=()=>{if(busy)return;stopSpeech();show(dinner,negatives,by("dinner-title"));};
 by("dinner-back").onclick=()=>{if(busy)return;stopSpeech();show(negatives,dinner,by("to-dinner"));};
 const dinnerPrompts=[
  {ru:"Спроси Лео про кота: «Он любит курицу?»",model:"Does he like chicken?",accept:["Does the cat like chicken?"],hint:"Ты спрашиваешь про него. Начни с Does he, затем напиши like без -s.",audio:"dinner-answer-0"},
  {ru:"Спроси самого кота: «Ты любишь говядину?»",model:"Do you like beef?",accept:[],hint:"Ты спрашиваешь самого кота. Начни с Do you.",audio:"dinner-answer-1"},
  {"ru":"Спроси Лео про кота: «Он хочет есть?»","model":"Does he want food?","accept":["Does the cat want food?","Does he want to eat?","Does the cat want to eat?"],"hint":"С «он» начни с Does he. После Does пиши want без -s.","audio":"dinner-more-want"},
  {"ru":"Спроси самого кота: «Ты любишь курицу?»","model":"Do you like chicken?","accept":[],"hint":"Ты спрашиваешь кота напрямую. Начни с Do you.","audio":"dinner-more-chicken"},
  {"ru":"Спроси Лео про кота: «Он голоден?»","model":"Is he hungry?","accept":["Is the cat hungry?"],"hint":"В He is hungry слово is уже есть. Переставь его в начало, не добавляя Do или Does.","audio":"dinner-more-hungry"},
  {"ru":"Спроси Лео про кота: «Он видит миску?»","model":"Does he see the bowl?","accept":["Does the cat see the bowl?","Does he see a bowl?","Does the cat see a bowl?","Does he see this bowl?"],"hint":"Начни с Does he. После Does пиши see без -s.","audio":"dinner-more-see"},
  {"ru":"Спроси самого кота: «Ты хочешь курицу или говядину?»","model":"Do you want chicken or beef?","accept":[],"hint":"Начни с Do you want. Слово «или» по-английски or.","audio":"dinner-more-choice"},
  {ru:"Ответь за кота: «Ты любишь говядину?»",en:"Do you like beef?",model:"Yes, I do.",accept:["I like beef.","Yes, I like beef.","I do like beef.","Yes, I do like beef."],hint:"В записке кот любит говядину. Короткий ответ начинается с Yes, I…",audio:"cat-yes"},
  {ru:"Ответь за кота: «Ты устал?»",en:"Are you tired?",model:"No, I’m not.",accept:["No, I am not.","I’m not tired.","I am not tired.","No, I’m not tired.","No, I am not tired."],hint:"В записке кот не устал. Ответь про себя с I’m not или I am not.",audio:"neg-short-not"}
 ];
 function refreshScore(){
  if(!scoreStarts)return;
  const total=cards.length+shortQuestions.length+written.length+shopPrompts.length+negativesPrompts.length+dinnerPrompts.length;
  const count=solved.size;
  by("lesson-meter").max=total;by("lesson-meter").value=count;
  by("lesson-score-text").textContent=count+" из "+total+" · "+Math.round(count*100/total)+"%";
  by("dinner-result").hidden=false;
 }
 let scoreStarts=false;
 dinnerPrompts.forEach(({ru,en,model,accept,hint,audio},index)=>{
  const card=add(by("dinner-cards"),"form","","question-card written-question"),id="dinner-answer-"+index;
  const label=add(card,"label",(index+1)+". "+ru);label.htmlFor=id;
  if(en){
   const q=add(card,"p","", "dinner-question");add(q,"span",en).lang="en";
   audioButton(q,en==="Do you like beef?"?"dinner-answer-1":"neg-example-tired",en);
  }
  const input=add(card,"input");input.id=id;input.type="text";input.lang="en";input.autocomplete="off";input.spellcheck=false;input.maxLength=180;input.placeholder="Напиши по-английски";
  const actions=add(card,"div","","choices");
  add(actions,"button","Проверить").type="submit";
  const example=add(actions,"button","Показать пример");example.type="button";example.hidden=true;
  const status=add(card,"p","","feedback");status.setAttribute("role","status");
  const answer=add(card,"div","","model-answer");answer.hidden=true;
  add(answer,"span",model).lang="en";
  audioButton(answer,audio,model);
  const known=new Set([model,...accept].map(normalizeShop));
  input.addEventListener("input",()=>{status.textContent="";status.dataset.ok="false";answer.hidden=true;example.hidden=true;});
  example.onclick=()=>{answer.hidden=!answer.hidden;example.textContent=answer.hidden?"Показать пример":"Скрыть пример";};
  card.addEventListener("submit",event=>{
   event.preventDefault();
   const value=normalizeShop(input.value);
   if(!value){status.textContent="Сначала напиши ответ.";input.focus();return;}
   const correct=known.has(value);status.dataset.ok=String(correct);
   status.textContent=correct?"Правильно!":hint;
   answer.hidden=!correct;example.hidden=correct;example.textContent="Показать пример";
   if(correct){
    solved.add("dinner-"+index);
    if(dinnerPrompts.every((_,j)=>solved.has("dinner-"+j)))scoreStarts=true;
    refreshScore();
   }
  });
 });
})();
