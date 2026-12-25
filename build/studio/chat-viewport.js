(()=>{'use strict';
/* CSS-pixel geometry, shared by both chat modes. Kept pure for regression tests. */
function chatViewport({innerHeight,viewportHeight,offsetTop=0,baseline=0,width=390,mobile=false,ios=false,focused=false,recentlyFocused=false,scale=1}){
 const sane=(x,fallback)=>Number.isFinite(x)&&x>0?x:fallback;
 const layout=sane(innerHeight,600),visual=sane(viewportHeight,layout);
 const measured=Math.min(layout,visual);
 const full=Math.max(measured,sane(baseline,layout));
 const shrink=full-measured;
 const reported=mobile&&scale<=1.05&&shrink>Math.max(72,full*.16)&&(focused||recentlyFocused);
 // Some iOS webviews do not notify visualViewport while the keyboard is open.
 // Use a conservative portrait/landscape space until a real measurement arrives.
 const fallback=mobile&&focused&&scale<=1.05&&!reported&&full>=280;
 const keyboard=reported||fallback;
 const available=fallback?Math.min(measured,Math.round(full*(width>full? .44:.49))):measured;
 // The iOS keyboard accessory bar can sit above the reported keyboard boundary.
 const reserve=keyboard?(ios?(fallback?24:Math.min(50,Math.round(available*.16))):8):0;
 return {top:Math.max(0,Number(offsetTop)||0),height:Math.max(0,Math.floor(available-reserve)),keyboard,reported,fallback};
}
if(typeof module==='object'&&module.exports)module.exports=chatViewport;
if(typeof window==='undefined'||typeof document==='undefined')return;
const root=document.documentElement,field=document.getElementById('message'),chat=document.getElementById('chat'),content=document.getElementById('conversation-scroll'),feedback=document.getElementById('feedback'),form=document.getElementById('form');
if(!field||!content||!form)return;
const vv=window.visualViewport;
const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1);
const mobile=ios||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let baseline=Math.max(window.innerHeight,vv?.height||0),lastWidth=window.innerWidth,focused=document.activeElement===field,lastBlur=-Infinity,frame=0,timers=[],follow=!root.matches('[data-think=true]');
function atEnd(){return content.scrollHeight-content.clientHeight-content.scrollTop<=80}
function scrollEnd(){content.scrollTop=Math.max(0,content.scrollHeight-content.clientHeight)}
function sizeInput(height,keyboard){
 const max=keyboard?Math.max(40,Math.min(82,Math.floor(height*.23))):116;
 field.style.maxHeight=max+'px';field.style.height='auto';
 field.style.height=Math.min(max,Math.max(40,field.scrollHeight))+'px';
}
function update(){
 const h=vv?.height||window.innerHeight,w=vv?.width||window.innerWidth,scale=vv?.scale||1;
 const active=document.activeElement===field;focused=active;
 const now=performance.now(),recentlyFocused=now-lastBlur<900;
 const widthChanged=Math.abs(window.innerWidth-lastWidth)>70;
 if(widthChanged){baseline=Math.max(window.innerHeight,h);lastWidth=window.innerWidth}
 if(!active&&!recentlyFocused&&scale<=1.05)baseline=Math.max(window.innerHeight,h);
 else baseline=Math.max(baseline,h);
 const v=chatViewport({innerHeight:window.innerHeight,viewportHeight:h,offsetTop:vv?.offsetTop||0,baseline,width:w,mobile,ios,focused:active,recentlyFocused,scale});
 const keep=follow||(!root.matches('[data-think=true]')&&atEnd());follow=false;
 root.style.setProperty('--chat-height',v.height+'px');
 root.style.setProperty('--chat-top',v.top+'px');
 root.style.setProperty('--chat-left',Math.max(0,vv?.offsetLeft||0)+'px');
 root.style.setProperty('--chat-width',Math.max(1,w)+'px');
 root.classList.toggle('keyboard-open',v.keyboard);
 root.classList.toggle('chat-compact',v.height<520);
 root.classList.toggle('chat-tiny',v.height<250);
 sizeInput(v.height,v.keyboard);
 if(keep)scrollEnd();
}
function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
function settle(){timers.forEach(clearTimeout);timers=[50,150,300,550,850,1200].map(t=>setTimeout(request,t));request()}
field.addEventListener('focus',()=>{focused=true;baseline=Math.max(baseline,window.innerHeight,vv?.height||0);follow=!root.matches('[data-think=true]')||!!feedback?.children.length;settle()});
field.addEventListener('blur',()=>{focused=false;lastBlur=performance.now();settle()});
field.addEventListener('input',()=>{follow=!root.matches('[data-think=true]')&&atEnd();request()});
field.addEventListener('change',request);
// Keep typing focus on taps of Send/help; the microphone can dismiss the keyboard.
form.querySelector('[type=submit]')?.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()});
document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('pointerdown',e=>{if(document.activeElement===field)e.preventDefault()}));
vv?.addEventListener('resize',request);vv?.addEventListener('scroll',request);
window.addEventListener('resize',request);window.addEventListener('orientationchange',settle);
window.addEventListener('pageshow',settle);window.addEventListener('chat:input-update',request);
const observer=new MutationObserver(records=>{
 if(records.some(r=>r.target===chat||chat?.contains(r.target)))follow=true;
 if(records.some(r=>r.target===feedback||feedback?.contains(r.target))&&root.matches('[data-think=true]')){if(feedback?.children.length)follow=true;else content.scrollTop=0}
 request();
});
if(chat)observer.observe(chat,{childList:true,subtree:true});
if(feedback)observer.observe(feedback,{childList:true,subtree:true});
const status=document.getElementById('status');if(status)observer.observe(status,{childList:true,subtree:true});
window.addEventListener('pagehide',()=>{timers.forEach(clearTimeout);cancelAnimationFrame(frame)});
update();
})();
