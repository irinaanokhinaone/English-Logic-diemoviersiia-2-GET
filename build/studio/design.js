(() => {
 const home=new URL('../',document.currentScript.src || new URL('studio/design.js',document.baseURI));
 const paths={
 book:'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
 practice:'m13 2-10 12h8l-1 8 11-13h-9z',
 chart:'M4 20V12M12 20V4M20 20V9',
 shelf:'M3 4v16M8 4v16M13 8v12M17 4l4 15',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 more:'M3 7h18M3 12h18M3 17h18',
 cross:'M5 5l14 14M5 19 19 5',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',
 music:'M9 17V6l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 back:'M20 12H4m7-7-7 7 7 7',
 expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4',
 flame:'M11 2c5 4 2 8 5 9 1-1 2-3 2-4 7 12-4 17-10 14C0 17 6 9 7 8c0 3 2 4 2 4 3-3 3-7 2-10Z',
 star:'m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z'
 };
 function icon(name){
  return '<svg class="elGlyph" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const $=(s,el=document)=>el.querySelector(s);
 const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
 const motion=(el,frames,duration=360,delay=0)=>{
  if(!el||reduced.matches||!el.animate)return;
  return el.animate(frames,{duration,delay,easing:'cubic-bezier(.18,.8,.25,1)',fill:'backwards'});
 };
 function arrive(el,delay=0){motion(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],460,delay)}
 function make(text,name,cls){
  const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',text);b.title=text;
  b.innerHTML=icon(name);return b;
 }
 function burst(el){
  if(reduced.matches||!el?.animate)return;
  const r=el.getBoundingClientRect();
  if(!r.width)return;
  const parent=el.closest('dialog')||document.body;
  const pr=parent===document.body?{top:0,left:0}:parent.getBoundingClientRect();
  for(let i=0;i<12;i++){
   const dot=document.createElement('i'),a=i*Math.PI/6,dist=38+Math.random()*45;
   dot.className='elSpark';
   dot.style.cssText='top:'+(r.y+r.height/2-pr.top)+'px;left:'+(r.x+r.width/2-pr.left)+'px;background:'+['#e3a343','#4ea688','#f48363'][i%3];
   parent.append(dot);
   const anim=motion(dot,[{opacity:1,transform:'scale(.3)'},{opacity:1,offset:.3},{opacity:0,transform:'translate('+Math.cos(a)*dist+'px,'+(Math.sin(a)*dist+12)+'px) rotate(200deg)'}],700);
   if(anim)anim.onfinish=()=>dot.remove();else dot.remove();
  }
 }
 function watch(element,callback){
  if(element)new MutationObserver(callback).observe(element,{childList:true,subtree:true});
 }
 function start(){
  const html=document.documentElement;
  const role=html.dataset.elPage;
  const header=$('[data-el-global-header]'), bar=$('.elBar'), box=$('#elBox');
  html.classList.add('polished');
  if(header){
   const brand=$('strong',header), top=$('div',header), nav=$('nav',header);
   const logo=document.createElement('a');
   logo.className='elLogo';logo.href=home.href;
   logo.setAttribute('aria-label','English Logic — главное меню');
   if(role==='home')logo.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
    e.preventDefault();
    if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'instant'});
   });
   logo.innerHTML=icon('book')+'English Logic';brand.replaceWith(logo);
   const music=$('span button',top);
   if(music){music.innerHTML=icon('music');music.classList.add('elTool')}
   const stats=$('#elStats');
   if(stats){stats.classList.add('elCount');stats.title='Серия дней и верные ответы'}
   const group=document.createElement('div');group.className='elTools';
   const oldTheme=$('#elTheme');
   const theme=make('Сменить тему','moon','elTool');
   if(oldTheme){
    oldTheme.hidden=true;
    theme.onclick=()=>oldTheme.click();
    const update=()=>{
     const night=html.dataset.elTheme==='night';
     theme.innerHTML=icon(night?'sun':'moon');
     theme.title=night?'Светлая тема':'Тёмная тема';
     theme.setAttribute('aria-label',theme.title);
    };
    new MutationObserver(update).observe(html,{attributes:true,attributeFilter:['data-el-theme']});
    update();group.append(theme);
   }
   const extra=make('Ещё разделы','more','elTool elMore');
   function toggle(open){
    extra.setAttribute('aria-expanded',String(open));header.classList.toggle('moreOpen',open);
    extra.innerHTML=icon(open?'cross':'more');
    if(open)all('a',nav).forEach((el,i)=>arrive(el,i*35));
   }
   toggle(false);extra.onclick=()=>toggle(!header.classList.contains('moreOpen'));
   group.append(extra);
   top.append(group);
   if(music)group.prepend(music);
   document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
   document.addEventListener('click',e=>{if(!extra.contains(e.target)&&header.classList.contains('moreOpen'))toggle(false)},true);
   all('button',nav).slice(0,4).forEach((b,i)=>b.insertAdjacentHTML('afterbegin',icon(['book','practice','chart','shelf'][i])));
   if(bar){
    const focus=make('Режим чтения','expand','elFocus');
    focus.setAttribute('aria-pressed','false');
    focus.onclick=()=>{
     const active=html.classList.toggle('focusMode');
     focus.setAttribute('aria-pressed',String(active));focus.title=active?'Вернуть меню':'Режим чтения';
     focus.setAttribute('aria-label',focus.title);focus.innerHTML=icon(active?'cross':'expand');
     arrive($('main'));
    };
    bar.append(focus);
    $('a',bar).innerHTML=icon('back')+'Курс';
    const pulse=$('#elPulse');
    watch(pulse,()=>{if(pulse.dataset.good==='true')burst(pulse)});
   }
  }
  if(role==='home'){
   const hero=$('.feature'),title=$('.dayHead h2');
   const today=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'long'});
   title.insertAdjacentHTML('afterend','<span class="elDate">'+today+'</span>');
   $('.goal i').innerHTML=icon('arrow');
   const ring=$('#goalRing');
   let last=0;
   function ringUpdate(){
    const n=parseInt(ring.textContent)||0;
    if(n===last)return;
    motion(ring,[{transform:'scale(.89)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],500);
    if(n===5&&last>0)burst(ring);
    last=n;
   }
   watch(ring,ringUpdate);ringUpdate();
   const list=all('.modes button');
   list.forEach((b,i)=>{
    b.insertAdjacentHTML('beforeend',icon('arrow'));arrive(b,80+i*55);
   });
   all('article[data-number]').forEach((el,i)=>{
    el.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="elIndex">'+String(+el.dataset.number).padStart(2,'0')+'</span>');
    const b=$('button',el);
    b.addEventListener('click',()=>motion($('svg',b),[{transform:'scale(1)'},{transform:'scale(1.4) rotate(-12deg)'},{transform:'scale(1)'}]));
   });
   if(matchMedia('(pointer:fine)').matches){
    hero.addEventListener('pointermove',e=>{
     if(reduced.matches)return;
     const r=hero.getBoundingClientRect();
     hero.style.transform='perspective(1200px) rotateX('+(0.5-(e.clientY-r.y)/r.height)*4+'deg) rotateY('+((e.clientX-r.x)/r.width-.5)*5+'deg)';
    });
    hero.onpointerleave=()=>hero.style.transform='';
   }
  }
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
    entries.forEach((e,i)=>{if(e.isIntersecting){observer.unobserve(e.target);arrive(e.target,Math.min(i*45,150))}});
   },{threshold:.05});
   // Lesson tiles must stay visible during fast scrolling.
   all('.book-card,.step-card,.rule-examples>div,.memo,.exercise-card').forEach(el=>observer.observe(el));
  }
  let previous='';
  watch(box,()=>{
   const title=$('h2',box),text=title?.textContent;
   if(text!==previous){arrive(title);arrive($('.elArt',box),45);previous=text}
   const ok=$('.win:not([data-spark])',box);
   if(ok){ok.dataset.spark='1';burst(ok);motion(ok,[{transform:'translateX(-6px)',opacity:0},{transform:'none',opacity:1}])}
   const bad=$('.bad:not([data-shake])',box);
   if(bad){bad.dataset.shake='1';motion(bad,[0,-5,4,-3,0].map(x=>({transform:'translateX('+x+'px)'})),270)}
   all('.week i:not([data-grown])',box).forEach((el,i)=>{el.dataset.grown='1';motion(el,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],440,i*45)});
  });
  document.addEventListener('el:action',e=>{
   const b=e.detail;
   if(b.dataset.act?.startsWith('token:')){
    const from=b.getBoundingClientRect(),to=$('#answerLine').getBoundingClientRect();
    const word=document.createElement('span');word.textContent=b.textContent;word.className='elFlying';
    if(reduced.matches||!word.animate)return;
    const rect=box.parentElement.getBoundingClientRect();
    word.style.left=from.left-rect.left+'px';word.style.top=from.top-rect.top+'px';
    box.parentElement.append(word);
    const flight=motion(word,[{opacity:1},{opacity:0,transform:'translate('+(to.x+to.width/2-from.x)+'px,'+(to.y-from.y)+'px) scale(.8)'}],350);
    if(flight)flight.onfinish=()=>word.remove();
   }
   if(b.dataset.act==='speakLine')all('.soundwave i').forEach((el,i)=>motion(el,[.4,1,.6,1,.35,1].map(s=>({transform:'scaleY('+s+')'})),840,i*12));
  });
  document.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b)return;
   if(role==='lesson'&&!b.closest('header,dialog,.elBar,nav')&&/далее|назад|следующ|вперёд|продолжить/i.test(b.textContent)){
    requestAnimationFrame(()=>arrive($('main')||$('#app')));
   }
  },true);
  if(!reduced.matches)arrive($('.intro'));
 }
 document.addEventListener('DOMContentLoaded',start);
})();
