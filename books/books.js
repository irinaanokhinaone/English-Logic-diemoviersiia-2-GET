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
 }};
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
