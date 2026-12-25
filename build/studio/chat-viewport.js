(()=>{'use strict';
/* Both axes are measured independently. A native resize is never subtracted
 * twice. A focus event alone is not evidence that a keyboard is showing. */
function chatViewport({layoutHeight,layoutWidth=390,viewportHeight,viewportWidth,innerWidth,screenWidth,offsetTop=0,offsetLeft=0,baseline=0,mobile=false,focused=false,scale=1}){
 const sane=(x,fallback)=>Number.isFinite(x)&&x>0?x:fallback;
 const layout=sane(layoutHeight,600),visual=sane(viewportHeight,layout);
 const lw=sane(layoutWidth,390),vw=sane(viewportWidth,lw);
 const normalScale=scale>.95&&scale<1.05;
 // Embedded iOS viewers may expose a desktop-sized layout viewport even
 // when the web view itself is phone-sized. Never center in that wider box.
 const visibleWidth=Math.min(lw,vw,sane(innerWidth,lw),mobile&&normalScale?sane(screenWidth,lw):lw);
 const width=Math.min(680,visibleWidth);
 const left=Math.max(0,Number(offsetLeft)||0)+(visibleWidth-width)/2;
 const full=Math.max(layout,sane(baseline,layout));
 const nativeResize=mobile&&focused&&normalScale&&full-layout>Math.max(60,full*.12);
 const overlay=mobile&&focused&&normalScale&&layout-visual>Math.max(45,layout*.08);
 const top=overlay?Math.max(0,Math.min(layout,Number(offsetTop)||0)):0;
 const height=overlay?Math.max(1,Math.min(visual,layout-top)):layout;
 return {left,width,top,height,bottom:overlay?Math.max(0,layout-top-height):0,override:overlay,keyboard:overlay||nativeResize};
}
if(typeof module==='object'&&module.exports)module.exports=chatViewport;
if(typeof window==='undefined'||typeof document==='undefined')return;
const root=document.documentElement,field=document.getElementById('message'),chat=document.getElementById('chat'),content=document.getElementById('conversation-scroll'),feedback=document.getElementById('feedback'),form=document.getElementById('form'),probe=document.getElementById('viewport-probe');
if(!field||!content||!form||!probe)return;
const vv=window.visualViewport;
const mobile=/iPad|iPhone|iPod|Android/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const layout=()=>probe.getBoundingClientRect();
const think=()=>root.dataset.think==='true';
let baseline=layout().height||window.innerHeight,lastWidth=window.innerWidth,frame=0,timers=[],follow=!think();
function atEnd(){return content.scrollHeight-content.clientHeight-content.scrollTop<=48}
function scrollEnd(){content.scrollTop=Math.max(0,content.scrollHeight-content.clientHeight)}
function sizeInput(height){
 const max=Math.max(40,Math.min(116,Math.floor(height*.23)));
 field.style.maxHeight=max+'px';field.style.height='auto';
 field.style.height=Math.min(max,Math.max(40,field.scrollHeight))+'px';
}
function update(){
 const rect=layout(),h=rect.height||window.innerHeight,w=rect.width||document.documentElement.clientWidth||window.innerWidth,active=document.activeElement===field;
 const scale=vv?.scale||1;
 if(Math.abs(window.innerWidth-lastWidth)>70){baseline=h;lastWidth=window.innerWidth}
 if(!active)baseline=h;else baseline=Math.max(baseline,h);
 // screen.width is a useful cap only in the matching orientation. Some iOS
 // versions keep physical screen dimensions in portrait during rotation.
 let sw=window.screen?.width,sh=window.screen?.height;
 if(sw&&sh&&sw<sh&&(Math.abs(Number(window.orientation))===90||String(window.screen?.orientation?.type||'').startsWith('landscape')))sw=sh;
 const v=chatViewport({layoutHeight:h,layoutWidth:w,viewportHeight:vv?.height,viewportWidth:vv?.width,innerWidth:window.innerWidth,screenWidth:sw,offsetTop:vv?.offsetTop,offsetLeft:vv?.offsetLeft,baseline,mobile,focused:active,scale});
 const keep=follow||(!think()&&atEnd());follow=false;
 root.style.setProperty('--chat-width',v.width+'px');
 root.style.setProperty('--chat-left',v.left+'px');
 root.classList.add('chat-measured');
 if(v.override){root.style.setProperty('--chat-visible-height',v.height+'px');root.style.setProperty('--chat-top',v.top+'px');root.style.setProperty('--chat-bottom',v.bottom+'px')}
 else{root.style.removeProperty('--chat-visible-height');root.style.removeProperty('--chat-top');root.style.removeProperty('--chat-bottom')}
 root.classList.toggle('keyboard-open',v.keyboard);
 root.classList.toggle('viewport-panned',v.top>0);
 root.classList.toggle('chat-tiny',v.height<255);
 sizeInput(v.height);
 if(keep)scrollEnd();
}
function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
function settle(){timers.forEach(clearTimeout);timers=[50,150,300,550,850,1200].map(t=>setTimeout(request,t));request()}
field.addEventListener('focus',()=>{document.getElementById('settings')?.removeAttribute('open');follow=!think()||!!feedback?.children.length;settle()});
field.addEventListener('blur',settle);
field.addEventListener('input',()=>{follow=!think()&&atEnd();request()});
field.addEventListener('change',request);
form.querySelector('[type=submit]')?.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()});
document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()}));
vv?.addEventListener('resize',request);vv?.addEventListener('scroll',request);
window.addEventListener('resize',request);window.addEventListener('orientationchange',settle);
window.addEventListener('pageshow',settle);window.addEventListener('chat:input-update',request);
if(window.ResizeObserver)new ResizeObserver(request).observe(probe);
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
