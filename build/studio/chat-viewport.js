(()=>{'use strict';
const root=document.documentElement,field=document.getElementById('message'),chat=document.getElementById('chat'),content=document.getElementById('conversation-scroll');
if(!field||!content)return;
const vv=window.visualViewport,mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let baseline=Math.max(window.innerHeight,vv?.height||0),focused=false,frame=0,timers=[];
function nearEnd(){return content.scrollHeight-content.clientHeight-content.scrollTop<90}
function bottom(){content.scrollTop=content.scrollHeight}
function update(){const h=vv?.height||innerHeight,top=vv?.offsetTop||0;let visible=h;
 if(focused&&mobile&&innerWidth<600&&h>baseline*.88&&baseline>440)visible=Math.round(baseline*.53);
 const keyboard=focused&&mobile&&(visible<baseline*.88||h<baseline*.88);
 const reserve=keyboard?Math.min(54,Math.round(visible*.11)):0;
 root.style.setProperty('--chat-height',Math.max(170,visible-reserve)+'px');
 root.style.setProperty('--chat-top',Math.max(0,top)+'px');
 root.classList.toggle('keyboard-open',keyboard);
 if(nearEnd()||focused)bottom();
}
function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
function settle(){timers.forEach(clearTimeout);timers=[100,260,550,850].map(t=>setTimeout(request,t));request()}
field.addEventListener('focus',()=>{baseline=Math.max(baseline,innerHeight,vv?.height||0);focused=true;settle()});
field.addEventListener('blur',()=>{focused=false;settle()});
vv?.addEventListener('resize',request);vv?.addEventListener('scroll',request);window.addEventListener('resize',()=>{if(!focused)baseline=Math.max(innerHeight,vv?.height||0);request()});
window.addEventListener('orientationchange',()=>{focused=false;baseline=0;settle()});
const observer=new MutationObserver(()=>{bottom();request()});if(chat)observer.observe(chat,{childList:true,subtree:true});const feedback=document.getElementById('feedback');if(feedback)observer.observe(feedback,{childList:true,subtree:true});
window.addEventListener('pagehide',()=>{timers.forEach(clearTimeout);cancelAnimationFrame(frame)});
update();bottom();
})();
