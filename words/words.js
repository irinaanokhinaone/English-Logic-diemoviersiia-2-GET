(() => {
 const data=window.englishLogicWords;
 const by=id=>document.getElementById(id);
 if(!data){by('count').textContent='Не удалось загрузить список. Обнови страницу.';return;}
 const source=by('source'), search=by('search'), only=by('only'), results=by('results');
 const params=new URLSearchParams(location.search);
 let kind=params.get('from')==='books'?'books':'lessons';
 const picks={lessons:0,books:0};
 if(params.has('lesson')&&/^\d+$/.test(params.get('lesson'))){const i=data.lessons.findIndex(x=>x.href==='../lesson-'+Number(params.get('lesson'))+'/');if(i>=0)picks.lessons=i;}
 if(kind==='books'&&params.has('book')){
  const index=data.books.findIndex(x=>new URL(x.href,location.href).searchParams.get('book')===params.get('book'));
  if(index>=0)picks.books=index;
 }
 const canSpeak='speechSynthesis' in window && typeof SpeechSynthesisUtterance==='function';
 function node(tag,value,cls,parent){
  const n=document.createElement(tag); n.textContent=value;
  if(cls)n.className=cls;parent.append(n);return n;
 }
 function voice(word){
  const utterance=new SpeechSynthesisUtterance(word);utterance.lang='en-US';utterance.rate=.86;
  window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
 }
 function selectKind(next){
  kind=next;
  for(const key of ['lessons','books'])by(key).setAttribute('aria-pressed',String(kind===key));
  by('only-wrap').hidden=kind==='books';
  by('source-label').textContent=kind==='books'?'Книга':'Урок';
  source.replaceChildren();
  data[kind].forEach((group,i)=>{const option=node('option',group.title,'',source);option.value=i;});
  source.value=picks[kind]; render();
 }
 function render(){
  const item=data[kind][picks[kind]], query=search.value.toLowerCase().trim().replace(/ё/g,'е').replace(/’/g,"'");
  const rows=item.cards.filter(([word,ru,fresh])=>(kind==='books'||!only.checked||fresh)&&(!query||[word,ru].some(s=>s.toLowerCase().replace(/ё/g,'е').includes(query))));
  by('count').textContent=rows.length?'В списке: '+rows.length+(item.status?' · '+item.status:''):'Ничего не найдено';
  const open=by('open-source');open.href=item.href;open.textContent=(kind==='books'?'Открыть книгу':'Открыть урок')+' →';
  results.replaceChildren();
  for(const [word,ru,fresh] of rows){
   const li=node('li','','',results), text=node('div','','',li);
   const term=node('span',word==='i'?'I':word.replace(/\bi\b/g,'I'),'word',text);term.lang='en';
   if(kind==='lessons'&&fresh)node('span','Новое','mark',text);
   node('div',ru||'Перевод пока не добавлен','translation',text);
   if(canSpeak){
    const button=node('button','🔊','speak',li);button.type='button';
    button.setAttribute('aria-label','Прослушать: '+word);button.onclick=()=>voice(term.textContent);
   }
  }
 }
 for(const key of ['lessons','books'])by(key).onclick=()=>selectKind(key);
 source.onchange=()=>{picks[kind]=Number(source.value);render();};
 search.oninput=only.onchange=render;
 selectKind(kind);
})();
