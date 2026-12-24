(()=>{'use strict';
const root=document.documentElement;root.dataset.course16='1';
const svg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
const groups='.choices,.opts,.options,.exercise-options,#choices,#bank,.bank,#pool,.answers,.full-choices,.picture-choices,.scene-choices,.exercise-choices,#task .grid,#work .grid,#keys,.word-actions,.answer-options,.word-bank,.builder,.wrap';
const audio='[data-say],.audio,.el-audio,.listen-mini,.listen11,.speak,.speaker,.word-audio,[aria-label^="Прослушать"],[aria-label^="Послушать"]';
const notOption='[data-say],.audio,.el-audio,.listen-mini,.listen11,.speak,.speaker,.word-audio,.elSave,.verify,.primary,.next,.back,.undo,.reset,.scene-button,.play,[type=submit],[aria-label^="Послушать"],[aria-label^="Прослушать"]';
const explicit='button.choice,button.exercise-choice,button.word-btn,button.word-chip,button.chip,button.pick,button.describe-word,button.scene-choice,button.reflection-option,button.el-word-audio';
function label(b){return [...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||b.textContent.trim()}
function audioIcon(b){if(b.dataset.c16Audio)return;b.dataset.c16Audio='1';b.classList.add('c16-audio');if(!b.getAttribute('aria-label'))b.setAttribute('aria-label','Прослушать слово');b.innerHTML=svg}
function fix(){
 const main=document.querySelector('main')||document.body;if(!main)return;
 main.querySelectorAll(groups).forEach(g=>{
  const direct=[...g.children].filter(b=>b.matches('button')&&!b.matches(notOption));
  const pairs=[...g.children].filter(p=>p.matches('.choice,.pair,.answer-option')||p.querySelector(':scope > button.pick'));
  if(direct.length||pairs.length)g.classList.add('c16-group');
  direct.forEach(b=>{if(!b.querySelector('img,canvas')&&!b.matches('.elTool'))b.classList.add('c16-option')});
  pairs.forEach(p=>{
   const children=[...p.children].filter(b=>b.matches('button'));if(children.length!==2)return;
   const [first,second]=children;if(!second.matches(audio)&&!(second.textContent.trim()==='🔊'||second.querySelector('svg')))return;
   p.classList.add('c16-pair');p.classList.toggle('c16-long',label(first).length>20||g.classList.contains('full'));first.classList.add('c16-option');audioIcon(second);
  });
 });
 main.querySelectorAll(explicit).forEach(b=>{if(!b.matches(notOption)&&!b.querySelector('img,canvas'))b.classList.add('c16-option')});
 main.querySelectorAll('.el-word-audio > .el-audio').forEach(audioIcon);
 main.querySelectorAll('input:not([type=hidden],[type=range],[type=checkbox],[type=radio],[type=button],[type=submit],[type=file],[type=color],[type=date]),textarea').forEach(el=>{el.classList.add('c16-field');if(!el.hasAttribute('autocomplete'))el.autocomplete='off'});
}
let pending=false;const queue=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;fix()})}};
function start(){fix();new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
/* Keep ordinary lesson answer forms inside the real visible viewport, above iOS accessory bar. */
let active=null,baseline=0,frame=0,timers=[];
const vp=window.visualViewport,mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const clear=()=>{timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(frame)};
function place(){
 if(!mobile||!active||document.activeElement!==active||!active.isConnected)return;
 const h=vp?.height||innerHeight,top=vp?.offsetTop||0;
 const effective=h>baseline*.9&&innerWidth<600&&baseline>450?Math.round(baseline*.53):h;
 const lower=top+effective-Math.min(88,Math.round(effective*.22)),upper=top+Math.min(64,effective*.12);
 root.style.setProperty('--c16-keyboard-room',Math.max(0,baseline-effective)+90+'px');
 let row=active.closest('form,.row,.answer-row,.input-row')||active;
 if(row.getBoundingClientRect().height>effective*.55)row=active;
 const r=row.getBoundingClientRect();const delta=r.bottom>lower?r.bottom-lower:r.top<upper?r.top-upper:0;
 if(Math.abs(delta)>3)window.scrollBy({top:delta,behavior:'instant'});
}
function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(place)}
function end(){clear();active=null;root.style.removeProperty('--c16-keyboard-room');root.classList.remove('c16-keyboard-open')}
document.addEventListener('focusin',e=>{if(!e.target.matches('.c16-field'))return;clear();active=e.target;baseline=Math.max(root.clientHeight,innerHeight,vp?.height||0);root.classList.add('c16-keyboard-open');[120,300,620].forEach(t=>timers.push(setTimeout(schedule,t)))});
document.addEventListener('focusout',e=>{if(e.target===active)setTimeout(()=>{if(document.activeElement!==active&&!document.activeElement?.matches('.c16-field'))end()},100)});
vp?.addEventListener('resize',schedule);vp?.addEventListener('scroll',schedule);window.addEventListener('resize',schedule);window.addEventListener('pagehide',end);
})();
