(function(){
 const books={
  ball:{title:"Cheburashka and the Red Ball",min:1,parts:[
   {art:"cheburashka-1.webp",alt:"Cheburashka and Gena stand by a wooden chair.",text:[
    "Cheburashka is little. Gena is a green crocodile.",
    "They are friends. They are at home.",
    "“Where is my red ball?” asks Cheburashka. “Is it on the chair?”"
   ]},
   {art:"cheburashka-2.webp",alt:"Cheburashka finds the red ball under the chair while Gena smiles.",text:[
    "“No, it is not,” says Gena. “Look under the chair.”",
    "“Oh, there it is!” says Cheburashka.",
    "The ball is under the chair. Cheburashka and Gena are happy."
   ]}
  ]},
  light:{title:"A Little Light in Prostokvashino",min:5,parts:[
   {art:"prostokvashino-1.webp",alt:"Uncle Fyodor holds a lantern while Matroskin and Sharik look at the bridge.",text:[
    "Uncle Fyodor, Matroskin and Sharik are on a path in the forest. The sun is low, and the path is dark.",
    "“Where are we?” asks Sharik. “We are near the stream,” says Matroskin.",
    "“Why are you afraid?” asks Uncle Fyodor. “Because I cannot see the bridge,” says Sharik. Uncle Fyodor holds up his little lantern."
   ]},
   {art:"prostokvashino-2.webp",alt:"Uncle Fyodor, Matroskin and Sharik stand at the door of their cottage.",text:[
    "In the warm light, they can see a wooden bridge. “Are you ready?” asks Matroskin. “Yes, I am,” says Sharik.",
    "They walk across together. The water is quiet below them. On the other side, they see their little house.",
    "“What is that?” asks Sharik. “It is our house,” says Uncle Fyodor. “We are home!”"
   ]}
  ]
 }};
 const level=window.englishLogicBooks?.level()??1;
 const light=document.querySelector("#light-link");
 if(light&&level>=books.light.min){
  light.href="read.html?book=light";light.textContent="Читать сказку";document.querySelector("#light-note").hidden=true;
 }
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
  const img=node("img","","story-art");img.src="art/"+chapter.art;img.alt=chapter.alt;img.width=560;img.height=560;
  const story=node("div","","story");story.lang="en";for(const line of chapter.text)node("p",line,"",story);
  const pager=node("div","","pager");if(part>0)node("button","Назад","read secondary",pager).onclick=()=>jump(part-1);
  if(part+1<book.parts.length)node("button","Следующая страница","read",pager).onclick=()=>jump(part+1);
  else link("К другим книгам","./",pager);
 }
 render();
})();
