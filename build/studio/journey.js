(()=>{
const doc=document.documentElement, n=Number(doc.dataset.lesson||doc.dataset.elLesson||document.querySelector('script[data-lesson]')?.dataset.lesson);
const $=s=>document.querySelector(s), names=['На рыбалке','На кухне','После ужина','На пикнике','У озера','На развилке','В парке','У кастрюли','Кот и мышонок','Фотоальбом Рейчел','Кот на яблоне','На стадионе','Одна луна на двоих','Незваный пассажир','Необитаемый остров'];
const paints=['185961','804529','775124','405937','315e55','495935','874424','745120','345631','734427','426034','225642','414773','26506b','075954'];
const root=new URL('.',document.currentScript.src);
function tint(i){
 doc.style.setProperty('--pine','#'+paints[i-1]);
 doc.dataset.journey=i;
}
function picture(i){
 const art=document.createElement('div');art.className='jlArt';art.setAttribute('aria-hidden','true');
 art.style.backgroundImage='url("'+window.elLessonPhoto(i)+'")';
 art.style.backgroundPosition='center '+[0,25,24,27,17,20,20,15,40,36,22,18,30,40,25,27][i]+'%';
 art.style.aspectRatio=i===7?'1.65':i===10?'1.4':i<8?'1.8':'1.5';
 return art;
}
// A new home URL alone does not refresh cached lesson HTML.
const revision=new URL(document.currentScript.src).searchParams.get('v');
function refreshLinks(){
 if(!revision)return;
 for(const link of document.querySelectorAll('a[href*="lesson-"]')){
  const url=new URL(link.href);
  if(url.origin!==location.origin||!(/\/lesson-\d+(?:-v\d+)?\/(?:index\.html)?$/).test(url.pathname))continue;
  if(url.searchParams.get('layout')===revision)continue;
  url.searchParams.set('layout',revision);link.href=url.href;
 }
}
function init(){
 refreshLinks();
 addEventListener('pageshow',refreshLinks);
 addEventListener('storage',refreshLinks);
 if(doc.dataset.elPage==='home'){
  const hero=$('.feature'),where=$('#where'),title=$('.resume h2'),more=document.createElement('a');
  more.href='#heading';more.className='jlBrowse';more.textContent='Все уроки ↓';
  $('.resume').append(more);
  const label=document.createElement('p');label.className='jlTopic';title.after(label);
  function refresh(){
   const i=Number($('#open').pathname.match(/lesson-(\d+)/)?.[1])||1;
   if(!names[i-1])return;
   tint(i);
   const practice=i<8?[1,2,4,5].map(x=>'lesson-10/photo-'+x+'.webp'):['lesson-6/story/art/fishing.webp','lesson-7/art/ride-basket.webp','lesson-8/cat-dinner.webp','lesson-9/cat-mouse-bike.webp'];
   document.querySelectorAll('.hub .modes img').forEach((img,k)=>{
    if(!practice[k])return;
    const url=new URL('../'+practice[k],root).href;
    if(img.src!==url)img.src=url;
   });
   const item=$('article[data-number="'+i+'"]');
   const art=hero.querySelector('.jlArt')||hero.querySelector('img');
   if(art)art.replaceWith(picture(i));
   where.textContent='Урок '+i;title.textContent=names[i-1];label.textContent=item.querySelector('strong').textContent;
  }
  refresh();addEventListener('pageshow',refresh);addEventListener('storage',refresh);
  return;
 }
 if(!names[n-1])return;
 tint(n);
 // Shared sRGB transfer from the approved daylight preview. Keep the SVG
 // available to WebKit even when a lesson replaces its own scene tree.
 const tones=document.createElementNS('http://www.w3.org/2000/svg','svg');
 tones.setAttribute('aria-hidden','true');
 tones.setAttribute('width','0');tones.setAttribute('height','0');
 tones.style.cssText='position:absolute;pointer-events:none;overflow:hidden';
 tones.innerHTML='<defs><filter id="jlDaylight" color-interpolation-filters="sRGB">'+
  '<feComponentTransfer><feFuncR type="linear" slope=".93" intercept=".056"/>'+
  '<feFuncG type="linear" slope=".95" intercept=".072"/>'+
  '<feFuncB type="linear" slope=".97" intercept=".099"/></feComponentTransfer></filter></defs>';
 document.body.append(tones);
 doc.style.setProperty('--story-photo','url("#jlDaylight") saturate(.98) brightness(1.13)');
 const bar=$('.elBar')||$('[data-el-global-header]');if(!bar)return;
 const head=document.createElement('div');head.className='jlHead';
 head.innerHTML='<div class="jlMeta"><span>Урок '+n+' · '+names[n-1]+'</span><span class="jlNum"></span></div><div class="jlSteps" aria-hidden="true"></div>';
 bar.after(head);
 // The cover is a fallback. Only count artwork on the active slide,
 // including revealed SVG illustrations and the speaking cat.
 let fallback;
 const media=[
  'main img[src]:not(.avatar)', '#app img[src]', 'main svg image[href]',
  'main .shop-visual','main .chat-cover','#cat canvas'
 ].join(',');
 function syncCover(){
  // Never infer an empty introduction from an image awaiting layout.
  const overview=n===1&&$('#overview:not(.hidden):not([hidden])');
  const illustrated=overview||Array.from(document.querySelectorAll(media)).some(el=>{
   if(el.closest('[hidden],.hidden,.chat-portrait,.album-button-swap,.el9-outgoing,.jlHead,.elReaction'))return false;
   if(el.tagName==='IMG'&&!el.getAttribute('src'))return false;
   if(el.getClientRects().length)return getComputedStyle(el).visibility!=='hidden';
   // An unloaded scene may have no box yet. Exclude inactive panels.
   for(let p=el;p&&p!==document.body;p=p.parentElement){
    if(getComputedStyle(p).display==='none'||(p.tagName==='DETAILS'&&!p.open))return false;
   }
   return getComputedStyle(el).visibility!=='hidden';
  });
  if(illustrated){fallback?.remove();return}
  if(!fallback)fallback=picture(n);
  if(!fallback.parentNode)head.append(fallback);
 }
 const steps=head.querySelector('.jlSteps'),num=head.querySelector('.jlNum');
 const paw=n<8?'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="4" cy="10" rx="2.4" ry="3.5" transform="rotate(-24 4 10)"/><ellipse cx="9" cy="6" rx="2.4" ry="3.6"/><ellipse cx="15" cy="6" rx="2.4" ry="3.6"/><ellipse cx="20" cy="10" rx="2.4" ry="3.5" transform="rotate(24 20 10)"/><path d="M5 18Q5 16 9 12Q12 9 15 12Q19 16 19 18Q19 22 15 21Q12 20 9 21Q5 22 5 18"/></svg>';
 // A slide is a screen, independent of the number of answers on it.
 const topics=['','I am / You are','He is / She is / It is','We are / They are','To be + not','Вопросы с to be','Where / What / Who / Why','Когда не нужны am / is / are','Вопросы с do / does','Don’t / Doesn’t','Фотоальбом · Повторение','Can / Can’t','Present continuous','Present simple или present continuous?'];
 let furthest=0;
 function pageState(){
  switch(n){
   case 1:return [$('#overview').classList.contains('hidden')?current+1:0,8,k=>{
    if(!k){$('#overview').classList.remove('hidden');$('#lessonWork').classList.remove('show');return}
    if(!$('#overview').classList.contains('hidden'))$('#start').click();
    current=k-1;render();
   },7];
   case 2:return [current,7,k=>show(k,true),6];
   case 3:return [[...document.querySelectorAll('article.panel')].findIndex(x=>!x.hidden),6,k=>location.hash='slide-'+(k+1),5];
   case 4:return [s,7,k=>go(k-s)];
   case 5:return [Math.min(s,6),7,k=>{stopQuestionVoice();s=k;render()}];
   case 6:if(!wordsReady)furthest=0;return [Math.max(0,idx+1),6,k=>moveSlide(()=>{idx=k-1})];
   case 14:case 15:return [$('#jump').selectedIndex,$('#jump').options.length];
   default:return window.elSlides?.();
  }
 }
 let select,fill;
 if(n<14){
  const block=document.createElement('div');block.className='jlTop';
  block.innerHTML='<div class="jlRow"><strong>Урок '+n+'</strong><select id="jlJump" aria-label="Выбрать слайд"></select></div><div class="jlTrack"><div></div></div><div class="jlEy">'+topics[n]+'</div>';
  head.append(block);
  select=block.querySelector('select');fill=block.querySelector('.jlTrack div');
  select.onchange=()=>{
   const [at,,jump]=pageState(),k=select.selectedIndex;
   if(k===at||k<0||select.options[k].disabled)return;
   jump(k);window.scrollTo(0,0);schedule();
  };
 }
 // Use a single title and picker, including the native controls in lessons 14–15.
 const row=n<14?head.querySelector('.jlRow'):$('.slideTop');
 const track=n<14?head.querySelector('.jlTrack'):$('#bar');
 if(row&&track){
  row.querySelector('strong').textContent='Урок '+n+' · '+names[n-1];
  head.prepend(row);
  steps.after(track);
  head.classList.add('jlCompact');
 }
 let previous='',queued=false;
 function sync(){
  queued=false;
  syncCover();
  const state=pageState();
  if(!state||state[0]<0)return;
  const [at,b,,available]=state,a=at+1;
  furthest=Math.max(furthest,at);
  const limit=available??furthest;
  if(select){
   if(select.options.length!==b){
    select.replaceChildren(...Array.from({length:b},(_,i)=>new Option((i+1)+' / '+b,i)));
   }
   for(const option of select.options)option.disabled=option.index>limit;
   select.selectedIndex=at;
  }
  const task=$('#work .chip')||$('#work small');
  const match=task?.textContent.match(/(\d+)\s*(?:из|\/)\s*(\d+)/);
  if(match&&n>=14&&!$('#work .jlSteps')){
   const strip=steps.cloneNode(false);
   strip.innerHTML=Array.from({length:Math.min(10,+match[2])},(_,i)=>'<span class="'+(i<Math.ceil(+match[1]*Math.min(10,+match[2])/+match[2])?'jlOn':'')+'">'+paw+'</span>').join('');
   (task.closest('.top')||task).after(strip);
  }
  const key=a+'/'+b;
  if(previous===key)return;previous=key;
  if(fill)fill.style.width=(100*a/b)+'%';
  num.textContent=b?a+' из '+b:'';
  const count=Math.min(10,b),filled=b?Math.ceil(a*count/b):0;
  steps.innerHTML=Array.from({length:count},(_,i)=>'<span class="'+(i<filled?'jlOn':'')+'">'+paw+'</span>').join('');
 }
 sync();
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 const changes=new MutationObserver(schedule);
 document.addEventListener('toggle',schedule,true);
 document.addEventListener('load',e=>{if(e.target.tagName==='IMG')schedule()},true);
 window.addEventListener('hashchange',schedule);
 window.addEventListener('pageshow',schedule);
 window.addEventListener('resize',schedule);
 changes.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','value','aria-current','class','src','style','open']});
 if(n>=14){
  document.addEventListener('click',e=>{
   const button=e.target.closest('#work .pair button:first-child');
   if(!button||button.disabled||!button.getAttribute('onclick')?.startsWith('pick('))return;
   const box=button.closest('.pair');
   requestAnimationFrame(()=>{
    if(!box.isConnected||!button.disabled||!$('#advance button')||!$('#msg')?.textContent.includes('Верно'))return;
    box.classList.add('jlRight');
    const line=$('#work .big');
    if(!line||line.children.length||!line.textContent.includes('___'))return;
    const [left,right]=line.textContent.split('___'),mark=document.createElement('mark');
    mark.textContent=button.textContent;line.replaceChildren(left,mark,right);
   });
  },true);
 }
}
if(document.readyState==='loading'||!$('.elLogo'))document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();