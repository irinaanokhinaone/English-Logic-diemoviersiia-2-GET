(()=>{'use strict';
/* All geometry is in document CSS pixels until normalized into the shell's
 * design pixels. This also handles a webview reporting scale .5 at rest and
 * jumping to 1 with a large pageTop when a real input receives focus. */
function visibleChat({layoutWidth=390,layoutHeight=800,innerWidth,innerHeight,viewportWidth,viewportHeight,scale=1,pageTop,pageLeft,offsetTop=0,offsetLeft=0,scrollY=0,scrollX=0,screenWidth,mobile=false,focused=false,baseline=0}={}){
 const positive=(n,f)=>Number.isFinite(n)&&n>0?n:f;
 const nonneg=n=>Number.isFinite(n)?Math.max(0,n):0;
 const lw=positive(layoutWidth,390),lh=positive(layoutHeight,800);
 const vw=positive(viewportWidth,positive(innerWidth,lw)),vh=positive(viewportHeight,positive(innerHeight,lh));
 const sw=positive(screenWidth,vw);
 // Counteract an abnormally zoomed-out mobile *page* (not user zoom-in).
 // A viewport physically twice as wide as the screen needs design units
 // scaled back up. On a normal viewport the factor is exactly 1.
 const ratio=mobile?vw/sw:1;
 const zoomOut=mobile&&scale>0&&scale<.9?1/scale:1;
 const magnify=Math.max(ratio,zoomOut);
 const factor=magnify>1.15?Math.min(3,magnify):1;
 const designWidth=Math.min(680,vw/factor);
 const designHeight=vh/factor;
 const absolute=(page,scroll,offset)=>Number.isFinite(page)&&(page>0||scroll+offset<=1)?nonneg(page):nonneg(scroll+offset);
 const x=absolute(pageLeft,scrollX,offsetLeft);
 const y=absolute(pageTop,scrollY,offsetTop);
 const left=x+Math.max(0,(vw-designWidth*factor)/2);
 const keyboard=mobile&&focused&&(designHeight<positive(baseline,designHeight)*.85||designHeight<lh/factor-45);
 return {left,top:y,width:designWidth,height:designHeight,factor,keyboard,visualWidth:vw,visualHeight:vh};
}
if(typeof module==='object'&&module.exports)module.exports=visibleChat;
if(typeof window==='undefined'||typeof document==='undefined')return;
const root=document.documentElement,field=document.getElementById('message'),chat=document.getElementById('chat'),content=document.getElementById('conversation-scroll'),feedback=document.getElementById('feedback'),form=document.getElementById('form'),debug=document.getElementById('viewport-debug');
if(!field||!content||!form)return;
const vv=window.visualViewport;
const mobile=/iPad|iPhone|iPod|Android/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const think=()=>root.dataset.think==='true';
const debugMode=new URLSearchParams(location.search).get('debug')==='1';
if(debugMode){debug.hidden=false;root.classList.add('debug-view')}
let baseline=0,frame=0,timers=[],follow=!think(),lastWidth=window.innerWidth;
function screenWidth(){
 let sw=window.screen?.width,sh=window.screen?.height;
 if(sw&&sh&&sw<sh&&(Math.abs(Number(window.orientation))===90||String(window.screen?.orientation?.type||'').startsWith('landscape')))sw=sh;
 return sw;
}
function atEnd(){return content.scrollHeight-content.clientHeight-content.scrollTop<=48}
function scrollEnd(){content.scrollTop=Math.max(0,content.scrollHeight-content.clientHeight)}
function sizeInput(height){
 const max=Math.max(40,Math.min(116,Math.floor(height*.23)));
 field.style.maxHeight=max+'px';field.style.height='auto';
 field.style.height=Math.min(max,Math.max(40,field.scrollHeight))+'px';
}
function update(){
 const active=document.activeElement===field;
 const raw={layoutWidth:root.clientWidth,layoutHeight:root.clientHeight,innerWidth:window.innerWidth,innerHeight:window.innerHeight,viewportWidth:vv?.width,viewportHeight:vv?.height,scale:vv?.scale||1,pageTop:vv?.pageTop,pageLeft:vv?.pageLeft,offsetTop:vv?.offsetTop||0,offsetLeft:vv?.offsetLeft||0,scrollY:window.scrollY||0,scrollX:window.scrollX||0,screenWidth:screenWidth(),mobile,focused:active,baseline};
 const v=visibleChat(raw);
 if(Math.abs(window.innerWidth-lastWidth)>70&&!active){baseline=0;lastWidth=window.innerWidth}
 if(!active)baseline=Math.max(baseline,v.height);else if(!baseline)baseline=v.height;
 const keep=follow||(!think()&&atEnd());follow=false;
 root.style.setProperty('--chat-width',v.width+'px');
 root.style.setProperty('--chat-left',v.left+'px');
 root.style.setProperty('--chat-top',v.top+'px');
 root.style.setProperty('--chat-height',v.height+'px');
 root.style.setProperty('--chat-visible-height',v.height+'px');
 root.style.setProperty('--chat-transform',v.factor===1?'none':'scale('+v.factor+')');
 root.classList.add('chat-measured');
 root.classList.toggle('keyboard-open',v.keyboard);
 root.classList.toggle('viewport-panned',v.top>1);
 root.classList.toggle('chat-tiny',v.height<255);
 sizeInput(v.height);
 if(keep)scrollEnd();
 if(debugMode){
  const n=x=>Math.round((x||0)*100)/100;
  debug.textContent='preview · '+(active?'focus':'idle')+' · viewport '+n(raw.viewportWidth)+'×'+n(raw.viewportHeight)+' · scale '+n(raw.scale)+' · screen '+n(raw.screenWidth)+'\npage '+n(raw.pageLeft)+','+n(raw.pageTop)+' · scroll '+n(raw.scrollX)+','+n(raw.scrollY)+' · shell '+n(v.width)+'×'+n(v.height)+' ×'+n(v.factor);
 }
}
function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
function settle(){timers.forEach(clearTimeout);timers=[16,50,100,150,300,550,850,1200,1800].map(t=>setTimeout(request,t));request()}
field.addEventListener('focus',()=>{document.getElementById('settings')?.removeAttribute('open');follow=!think()||!!feedback?.children.length;settle()});
field.addEventListener('blur',()=>{settle();setTimeout(()=>{if(document.activeElement!==field&&window.scrollY)window.scrollTo(0,0)},250)});
field.addEventListener('input',()=>{follow=!think()&&atEnd();request()});
field.addEventListener('change',request);
form.querySelector('[type=submit]')?.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()});
document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()}));
vv?.addEventListener('resize',request);vv?.addEventListener('scroll',request);vv?.addEventListener('scrollend',request);
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);window.addEventListener('orientationchange',settle);
window.addEventListener('pageshow',settle);window.addEventListener('chat:input-update',request);
const observer=new MutationObserver(records=>{
 if(records.some(r=>r.target===chat||chat?.contains(r.target)))follow=true;
 if(records.some(r=>r.target===feedback||feedback?.contains(r.target))&&think()){if(feedback?.children.length)follow=true;else content.scrollTop=0}
 request();
});
if(chat)observer.observe(chat,{childList:true,subtree:true});
if(feedback)observer.observe(feedback,{childList:true,subtree:true});
const status=document.getElementById('status');if(status)observer.observe(status,{childList:true,subtree:true});
window.addEventListener('pagehide',()=>{timers.forEach(clearTimeout);cancelAnimationFrame(frame)});
update();
})();
