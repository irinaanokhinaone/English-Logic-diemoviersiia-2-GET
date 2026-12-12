(function(){
 const books={
  ball:{title:"Nox and the Red Ball",min:1,parts:[
   {art:"ball-1.webp",alt:"A little fox and a white rabbit outside a woodland home.",text:[
    "Nox is a little fox. Pip is a white rabbit.",
    "They are friends. They are at home.",
    "The ball is red. “Where is the ball?” asks Pip."
   ]},
   {art:"ball-2.webp",alt:"The friends find a red ball under a chair.",text:[
    "“Is it here?” asks Nox. “No, it is not.”",
    "“What is that?” asks Pip. “It is the ball!”",
    "The ball is under the chair. Nox and Pip are happy."
   ]}
  ]},
  light:{title:"Nox and the Little Light",min:5,parts:[
   {art:"light-1.webp",alt:"Nox holds a lantern while Pip waits beside a stream.",text:[
    "The sun is low. Nox and Pip are on a path in the forest. The trees are tall, and the path is dark.",
    "“Where are we?” asks Pip. “We are near the stream,” says Nox.",
    "“Why are you afraid?” Nox asks. “Because I cannot see the bridge,” says Pip. Nox holds up his little lantern. Its light is warm."
   ]},
   {art:"light-2.webp",alt:"The two friends cross a wooden bridge with a lantern.",text:[
    "In the light, they can see a wooden bridge. “Are you ready?” Nox asks. “Yes, I am,” says Pip.",
    "They walk across together. The water is quiet below them. On the other side, they see a small house.",
    "“Who is at the door?” asks Pip. It is Pip’s mother. “You are home,” she says. The friends smile. They are not afraid now."
   ]}
  ]}
 };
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
