(()=>{
 const root=new URL('../',document.currentScript.src);
 const path={
  menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
  book:'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
  practice:'M14 2 3 14h8l-1 8 11-13h-9z',progress:'M4 20v-7m8 7V4m8 16V9',
  library:'M3 4v16M8 4v16M13 8v12M17 4l4 15',
  books:'M6 3h13v18H6a3 3 0 0 1 0-6h13M3 18V6a3 3 0 0 1 3-3m4 0v7l3-2 3 2V3',
  words:'M3 18 9 4l6 14M5 13h8m3-4q5-2 5 2v7m0-5q-7-1-5 4 2 2 5-1',
  tutors:'M3 5h12v14H3zM15 10l6-3v10l-6-3',
  subscription:'m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z',
  moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0'
 };
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path[k]+'"/></svg>';
 document.addEventListener('DOMContentLoaded',()=>{
  const html=document.documentElement;
  const old=document.querySelector('[data-el-global-header]')||document.querySelector('body>header');
  if(!old||document.getElementById('courseTop'))return;
  const role=html.dataset.elPage||'tutors';
  const top=document.createElement('div'),drawer=document.createElement('dialog');
  top.id='courseTop';top.setAttribute('role','banner');
  top.innerHTML='<a class="courseBrand" aria-label="English Logic — на главную"><img alt="" width="38" height="38">English Logic</a><div class="courseTools"><button type="button" aria-label="Открыть меню" aria-haspopup="dialog" aria-controls="courseDrawer" aria-expanded="false">'+svg('menu')+'</button></div>';
  const brand=top.querySelector('a'),tools=top.lastElementChild,open=tools.lastElementChild;
  brand.href=root.href;brand.firstChild.src=new URL('studio/cat-180.png',root);
  if(role==='home')brand.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();window.scrollTo(0,0)}};
  const theme=document.getElementById('elTheme');
  if(theme){
   const b=document.createElement('button');b.type='button';
   function paint(){
    const dark=html.dataset.elTheme==='night';
    b.setAttribute('aria-label',dark?'Светлая тема':'Тёмная тема');b.innerHTML=svg(dark?'sun':'moon');
   }
   b.onclick=()=>{theme.click();paint()};paint();tools.prepend(b);
   new MutationObserver(paint).observe(html,{attributes:true,attributeFilter:['data-el-theme']});
   theme.hidden=true;
  }
  const music=old.querySelector('button[aria-label*="музыку"]');
  if(music)tools.prepend(music);
  drawer.id='courseDrawer';drawer.setAttribute('aria-label','Меню English Logic');
  drawer.innerHTML='<div class="courseHead">English Logic<button type="button" aria-label="Закрыть меню" autofocus>'+svg('close')+'</button></div><div class="courseLinks" role="navigation" aria-label="Разделы курса"></div>';
  const links=drawer.lastElementChild;
  const rows=[['book','Уроки','./'],['practice','Практика','#practice'],['progress','Прогресс','#progress'],['library','Библиотека','#library'],['books','Книги','books/'],['words','Слова','words/'],['tutors','Репетиторы','tutors/'],['subscription','Подписка','subscription/']];
  function hide(){if(drawer.open)drawer.close();open.setAttribute('aria-expanded','false');html.classList.remove('courseLocked')}
  for(const [key,label,url] of rows){
   const original=[...old.querySelectorAll('nav a,nav button')].find(el=>el.textContent.trim()===label);
   const action=url.startsWith('#')&&original?.tagName==='BUTTON';
   const item=document.createElement(action?'button':'a');
   if(action)item.type='button';
   else item.href=original?.href||new URL(url,root).href;
   item.innerHTML=svg(key)+label;
   if(key===role||(key==='book'&&['home','lesson'].includes(role)))item.setAttribute('aria-current','page');
   item.onclick=()=>{hide();if(action)original.click()};
   links.append(item);
  }
  const stats=document.getElementById('elStats');
  if(stats){const note=document.createElement('div');note.className='courseStats';drawer.append(note);
   const refresh=()=>note.textContent=stats.textContent;refresh();new MutationObserver(refresh).observe(stats,{childList:true,subtree:true,characterData:true})}
  open.onclick=()=>{drawer.showModal();drawer.scrollTop=0;open.setAttribute('aria-expanded','true');html.classList.add('courseLocked')};
  drawer.querySelector('button').onclick=hide;
  drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)hide()};
  drawer.oncancel=e=>{e.preventDefault();hide()};
  drawer.onclose=()=>{if(!drawer.open)hide()};
  window.addEventListener('pagehide',hide);
  old.before(top);document.body.append(drawer);old.classList.add('courseLegacy');html.classList.add('courseReady');
 });
})();