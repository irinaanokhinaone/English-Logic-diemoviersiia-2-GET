(() => {
 const field=document.getElementById('retell-answer');
 if(!field)return;
 const key='el9-retell-ru';
 try{field.value=localStorage.getItem(key)??'';}catch{}
 field.addEventListener('input',()=>{
  try{localStorage.setItem(key,field.value);}catch{}
 });
})();
