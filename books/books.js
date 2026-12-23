(function(){
 const books={
  ball:{title:"Cheburashka and the Red Ball",min:1,parts:[
   {art:"cheburashka-1.webp",alt:"Cheburashka and Gena stand by a wooden chair.",text:[
    "Cheburashka is little.",
    "Gena is a green crocodile.",
    "They are friends.",
    "They are at home.",
    "“Where is my red ball?” asks Cheburashka.",
    "“Is it on the chair?”"
   ],scenes:[
    "Little Cheburashka stands beside a tall chair.",
    "Gena the crocodile by the window.",
    "Cheburashka and Gena greet each other.",
    "The friends relax at home.",
    "Cheburashka looks for his ball.",
    "Cheburashka looks at the chair seat."
   ]},
   {art:"cheburashka-2.webp",alt:"Cheburashka finds the red ball under the chair while Gena smiles.",text:[
    "“No, it is not,” says Gena.",
    "“Look under the chair.”",
    "“Oh, there it is!” says Cheburashka.",
    "The ball is under the chair.",
    "Cheburashka and Gena are happy."
   ],scenes:[
    "Gena shows Cheburashka the empty chair.",
    "Gena points under the chair.",
    "Cheburashka spots his red ball.",
    "The red ball is on the floor under the chair.",
    "The friends smile after finding the ball."
   ]}
  ]},
  light:{title:"A Little Light in Prostokvashino",min:1,parts:[
   {art:"prostokvashino-1.webp",alt:"Uncle Fyodor holds a lantern while Matroskin and Sharik look at the bridge.",text:[
    "It is dark.",
    "“Where are we?” asks Sharik.",
    "“We are near the bridge,” says Matroskin.",
    "“Are you ready?” asks Uncle Fyodor.",
    "“Yes, we are!”"
   ],scenes:[
    "The friends carry a lantern in the dark.",
    "Sharik looks around.",
    "Matroskin points to the bridge.",
    "Uncle Fyodor turns to his friends.",
    "The friends are ready to cross."
   ]},
   {art:"prostokvashino-2.webp",alt:"Uncle Fyodor, Matroskin and Sharik stand at the door of their cottage.",text:[
    "“What is that?” asks Sharik.",
    "“It is our house!” says Uncle Fyodor.",
    "The light is warm.",
    "They are at home.",
    "They are happy."
   ],scenes:[
    "Sharik sees a glow through the trees.",
    "Uncle Fyodor points at their house.",
    "The lantern lights up their faces.",
    "The friends are inside the house.",
    "The friends smile together."
   ]}
  ]},
  boat:{title:"The Little Red Boat",min:1,parts:[
   {art:"boat-hd.webp",text:[
    "Two cats sit by the pond.",
    "They see a little red boat.",
    "“Help! I can’t swim!” says a little mouse.",
    "“I can’t reach you!” says the gray cat.",
    "“Can you help him?” she asks the orange cat.",
    "“Yes, I can!” He finds a long stick.",
    "“Can you hold on?” he asks.",
    "“Yes, I can!” The mouse holds on. The cat pulls the boat in.",
    "“Thank you!” says the mouse. Now the two cats have a little friend."
   ],scenes:[
    "Two cats sit together under an apple tree by a pond.",
    "A red paper boat floats between water lilies.",
    "A mouse waves for help from the boat.",
    "The gray cat stretches out a paw, but the boat is too far away.",
    "The gray cat turns to the orange cat.",
    "The orange cat picks up a stick in the grass.",
    "The orange cat reaches out to the mouse with the stick.",
    "The mouse holds the stick with both paws.",
    "The mouse snuggles between the two cats on the grass."
   ]}
  ]
 },
 toy:{title:"The Toy Shop",min:1,parts:[
  {art:"toy-1.webp",alt:"В витрине",text:["Look at the little toy shop.\nA bear is at the window.\nIt is cold out there."]},
  {art:"toy-2.webp",alt:"Первая встреча",text:["A little girl comes in.\n“Hello, Bear!”\n“Can I take you home?”"]},
  {art:"toy-3.webp",alt:"Две монетки",text:["Three coins for the bear.\n“One, two…”\n“Oh, no! I have only two.”\n“I can’t buy you.”"]},
  {art:"toy-4.webp",alt:"За стеклом",text:["The girl walks home.\nA tear on her cheek.\nThe bear is sad, too.\nHe sees her go into the house with the red door."]},
  {art:"toy-5.webp",alt:"В полночь",text:["It is night.\nThe toys wake up.\n“Why are you sad?” asks the cat."]},
  {art:"toy-6.webp",alt:"Решение мишки",text:["“She can’t buy me,” says the bear.\n“But I can go to her!”\n“We can help!” say the cat and the soldier."]},
  {art:"toy-7.webp",alt:"Побег",text:["The soldier opens the window.\nThe cat jumps out.\n“Jump, Bear! I can help!”"]},
  {art:"toy-8.webp",alt:"По следам",text:["The three friends walk across the bridge.\n“Look! Little footprints!”\n“Are they the girl’s footprints?”"]},
  {art:"toy-9.webp",alt:"Кто там?",text:["“What is that?”\n“A big dog!”\n“Run! Under the bench!”"]},
  {art:"toy-10.webp",alt:"Нос к носу",text:["The dog looks under the bench.\n“Can I play, too?”\n“Oh! You want to play!”\n“Yes! Can you run?”"]},
  {art:"toy-11.webp",alt:"Красная дверь",text:["“There it is!”\n“The house with the red door!”\n“Look! A light in the window!”"]},
  {art:"toy-12.webp",alt:"Стук в окно",text:["Tap, tap, tap!\nThe girl looks out.\n“Bear? Is that you?”"]},
  {art:"toy-13.webp",alt:"На пороге",text:["The girl opens the door.\n“You are here!”\n“Yes! I can see your red door from the shop!”"]},
  {art:"toy-14.webp",alt:"Самый важный вопрос",text:["“But I have only two coins.”\n“Can you give me a hug?”\n“I can give you two!”"]},
  {art:"toy-15.webp",alt:"Дома",text:["One hug. Two hugs.\n“And my friends?”\n“A hug for you and a hug for you!”\nNow they all have a home."]}
 ]}};
 const translationRows=[["Посмотри на маленький магазин игрушек.","У окна сидит мишка.","На улице холодно."],["Входит маленькая девочка.","«Привет, Мишка!»","«Можно я заберу тебя домой?»"],["За мишку нужно отдать три монетки.","«Одна, две…»","«Ой! У меня только две».","«Я не могу тебя купить»."],["Девочка идёт домой.","На её щеке слезинка.","Мишке тоже грустно.","Он видит, как она заходит в дом с красной дверью."],["Сейчас ночь.","Игрушки просыпаются.","«Почему ты грустишь?» — спрашивает котёнок."],["«Она не может меня купить», — говорит мишка.","«Но я сам могу пойти к ней!»","«Мы можем помочь!» — говорят котёнок и солдатик."],["Солдатик открывает окно.","Котёнок выпрыгивает на улицу.","«Прыгай, Мишка! Я помогу!»"],["Трое друзей переходят мост.","«Смотрите! Маленькие следы!»","«Это следы девочки?»"],["«Что это?»","«Большая собака!»","«Бегите! Под скамейку!»"],["Пёс заглядывает под скамейку.","«Можно мне тоже поиграть?»","«А! Ты хочешь поиграть!»","«Да! Вы умеете бегать?»"],["«Вот он!»","«Дом с красной дверью!»","«Смотрите! В окне свет!»"],["Тук-тук-тук!","Девочка выглядывает на улицу.","«Мишка? Это ты?»"],["Девочка открывает дверь.","«Ты здесь!»","«Да! Из магазина видно твою красную дверь!»"],["«Но у меня только две монетки».","«А ты можешь меня обнять?»","«Я могу обнять тебя два раза!»"],["Одно объятие. Два объятия.","«А мои друзья?»","«Обнимаю тебя и тебя!»","Теперь у них у всех есть дом."]];
 const hints=["toy shop — магазин игрушек · bear — мишка · window — окно","girl — девочка · comes in — входит · take you home — забрать тебя домой","coins — монетки · only — только · buy — купить","walks home — идёт домой · a tear on her cheek — слезинка на её щеке · sad — грустный · go into — войти в","toys — игрушки · wake up — просыпаться","soldier — солдатик · go to her — пойти к ней","jumps out — выпрыгивает","footprints — следы · the girl’s footprints — следы девочки","dog — собака · under the bench — под скамейкой","play — играть · run — бегать","there it is — вот он · light — свет","tap — тук · looks out — выглядывает","opens — открывает · from the shop — из магазина","give me a hug — обнять меня · two — два","a hug — объятие · two hugs — два объятия · home — дом"];
 const level=window.englishLogicBooks?.level()??1;
 const reader=document.querySelector("#reader");if(!reader)return;
 const id=new URLSearchParams(location.search).get("book");
 const book=Object.prototype.hasOwnProperty.call(books,id)?books[id]:null;
 const node=(type,value,style,parent=reader)=>{const e=document.createElement(type);e.textContent=value;if(style)e.className=style;parent.append(e);return e};
 const link=(title,href,parent=reader)=>{const a=node("a",title,"read",parent);a.href=href;return a};
 if(!book){node("h1","Книга не найдена");link("Вернуться к книгам","./");return}
 if(level<book.min){node("h1","Сказка пока закрыта");node("p","Открой урок 5 хотя бы один раз в этом браузере.");link("Открыть урок 5","../lesson-5/");return}
 document.title=book.title+" · English Logic";
 const pages=book.parts.flatMap(chapter=>chapter.text.map((line,i)=>({
  line, image:chapter.scenes?.[i]?chapter.art.replace(/\.webp$/,"")+"-line-"+(i+1)+".webp":chapter.art,
  alt:chapter.scenes?.[i]??chapter.alt
 })));
 const bookmark="english-logic:reading-leaf:"+id;
 let current=0;try{
  const saved=localStorage.getItem(bookmark);
  if(saved!=null)current=Math.max(0,Math.min(pages.length-1,Number.parseInt(saved,10)||0));
 }catch(_){}
 const title=node("h1",book.title);title.lang="en";title.className="book-title";
 const hint=node("p","Листай свайпом или стрелками","leaf-hint");
 let glossary,terms;
 if(id==="toy"){
  reader.classList.add("toy-reader");
  hint.textContent="Листай свайпом. Нажми на фразу для перевода.";
  glossary=node("details","","toy-glossary");
  node("summary","Слова на странице","",glossary);
  terms=node("div","","",glossary);
 }
 const sheet=node("div","","leaf-frame");
 const leaf=node("figure","","book-leaf",sheet);leaf.lang="en";
 const pic=node("img","","leaf-art",leaf);pic.width=480;pic.height=480;pic.draggable=false;
 const text=node("figcaption","","leaf-text",leaf);
 const nav=node("nav","","leaf-controls");nav.setAttribute("aria-label","Страницы сказки");
 const prev=node("button","←","read leaf-button",nav);
 const status=node("p","","leaf-number",nav);status.setAttribute("role","status");
 const next=node("button","→","read leaf-button",nav);
 prev.type=next.type="button";prev.setAttribute("aria-label","Предыдущая страница");next.setAttribute("aria-label","Следующая страница");
 const end=link("К списку книг","./");end.classList.add("leaf-end");
 const words=link("Слова этой сказки","../words/?from=books&book="+encodeURIComponent(id));
 words.classList.add("leaf-end");
 
 const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 let turn;
 function render(dir=0){
  const page=pages[current];pic.src="art/"+page.image;pic.alt=page.alt;text.textContent=page.line;
  if(id==="toy"){
   terms.replaceChildren();
   hints[current].split(" · ").forEach(t=>node("div",t,"",terms));
   text.replaceChildren();
   for(const [k,en] of page.line.split("\n").entries()){
    const ru=translationRows[current][k];
    const btn=node("button",en,"toy-line",text);
    btn.type="button";btn.setAttribute("aria-expanded","false");
    const translation=node("span",ru,"toy-ru",btn);translation.lang="ru";translation.hidden=true;
    btn.onclick=()=>{translation.hidden=!translation.hidden;btn.setAttribute("aria-expanded",String(!translation.hidden))};
   }
  }
  status.textContent="Страница "+(current+1)+" из "+pages.length;
  prev.disabled=current===0;next.disabled=current===pages.length-1;end.hidden=!next.disabled;
  if(turn)turn.cancel();
  if(dir&&!reduce()&&typeof leaf.animate==="function"){
   turn=leaf.animate([{transform:"perspective(1000px) rotateY("+(dir*8)+"deg) translateX("+(dir*11)+"px)",opacity:.70},{transform:"none",opacity:1}],{duration:270,easing:"ease-out"});
  }
  const adjacent=pages[current+1]||pages[current-1];
  if(adjacent&&typeof Image==="function"){const preload=new Image();preload.src="art/"+adjacent.image;}
 }
 function move(dir){
  if(current+dir<0||current+dir>=pages.length)return;
  current+=dir;try{localStorage.setItem(bookmark,String(current))}catch(_){}
  render(dir);
 }
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 document.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target?.closest?.("input,textarea,select,[contenteditable=true]"))return;
  if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
   event.preventDefault();move(event.key==="ArrowLeft"?-1:1);
  }
 });
 let touch=null;
 sheet.addEventListener("touchstart",event=>{
  const finger=event.touches[0];touch=event.touches.length===1?{id:finger.identifier,x:finger.clientX,y:finger.clientY}:null;
 },{passive:true});
 sheet.addEventListener("touchcancel",()=>{touch=null},{passive:true});
 sheet.addEventListener("touchend",event=>{
  if(!touch)return;
  const finger=Array.from(event.changedTouches).find(x=>x.identifier===touch.id);
  if(finger){
   const dx=finger.clientX-touch.x, dy=finger.clientY-touch.y;
   if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.45)move(dx<0?1:-1);
  }
  touch=null;
 },{passive:true});
 render();
})();
