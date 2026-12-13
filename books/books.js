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
 const bookmark="english-logic:reading-page:"+id;
 let part=0;try{part=Math.min(Math.max(0,parseInt(localStorage.getItem(bookmark),10)||0),book.parts.length-1)}catch(_){}
 const jump=n=>{part=n;try{localStorage.setItem(bookmark,String(part))}catch(_){}render();window.scrollTo(0,0)};
 function render(){
  reader.replaceChildren();
  const chapter=book.parts[part];
  const title=node("h1",book.title);title.lang="en";
  node("p","Страница "+(part+1)+" из "+book.parts.length,"tag");
  const story=node("div","","story");story.lang="en";
  if(chapter.scenes?.length===chapter.text.length){
   story.classList.add("illustrated-lines");
   chapter.text.forEach((line,i)=>{
    const card=node("figure","","line-card",story);
    node("figcaption",line,"",card);
    const img=node("img","","line-art",card);
    img.src="art/"+chapter.art.replace(/\.webp$/,"")+"-line-"+(i+1)+".webp";
    img.alt=chapter.scenes[i];img.width=480;img.height=480;img.loading=i===0?"eager":"lazy";img.decoding="async";
   });
  }else{
   const img=node("img","","story-art",story);img.src="art/"+chapter.art;img.alt=chapter.alt;img.width=560;img.height=560;
   for(const line of chapter.text)node("p",line,"",story);
  }
  const pager=node("div","","pager");if(part>0)node("button","Назад","read secondary",pager).onclick=()=>jump(part-1);
  if(part+1<book.parts.length)node("button","Следующая страница","read",pager).onclick=()=>jump(part+1);
  else link("К другим книгам","./",pager);
 }
 render();
})();
