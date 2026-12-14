window.createAlbumCurl=(leaf)=>{
 let screen=null,top=null,shape=null,shade=null,w=0,h=0,mirror=false,target=null,current=0;
 let dragFrame=0,pending=0;
 const round=n=>Number(n.toFixed(2)), s=([x,y])=>round(x)+' '+round(y);
 function close(){cancelAnimationFrame(dragFrame);dragFrame=0;screen?.remove();screen=null;target=null;current=0;}
 function open(to,back,front,next){
  close();target=to;mirror=back;
  const r=leaf.getBoundingClientRect(), y=Math.max(0,r.top);
  w=r.width;h=Math.max(1,Math.min(window.innerHeight,window.visualViewport?.height||window.innerHeight)-y);
  screen=document.createElement('div');screen.className='album-curl';
  screen.style.cssText='left:'+r.left+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  screen.setAttribute('aria-hidden','true');
  top=document.createElement('div');top.className='curl-front';
  front.style.transform='translateY('+Math.min(0,r.top)+'px)';
  next.classList.add('curl-incoming');
  const restTop=Math.max(0,Math.min(100,r.top+window.scrollY)-y);
  if(restTop)next.style.transform='translate3d(0,'+restTop+'px,0)';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.classList.add('curl-svg');
  svg.innerHTML='<defs><linearGradient id="curl-paper" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#fffdf3"/><stop offset=".46" stop-color="#f8efda"/><stop offset=".84" stop-color="#e0cfab"/><stop offset="1" stop-color="#c5af88"/></linearGradient></defs><path class="curl-shadow" fill="#382919" opacity=".14" stroke="#382919" stroke-width="7" stroke-linejoin="round"/><path class="curl-back" fill="url(#curl-paper)" stroke="#d7c6a5" stroke-width="1"/>';
  shape=svg.querySelector('.curl-back');shade=svg.querySelector('.curl-shadow');
  top.append(front);screen.append(next,top,svg);document.body.append(screen);
  paint(0);
 }
 function paint(raw){
  if(!screen)return;
  current=Math.max(0,Math.min(1,raw));const p=current;
  if(!p){top.style.clipPath='none';top.style.webkitClipPath='none';shape.setAttribute('d','');shade.setAttribute('d','');return;}
  const f=(x,y)=>s([mirror?w-x:x,y]);
  const ax=w-Math.max(0,p-.67)*w*3.1, ay=h*(1-1.6*p);
  const bx=w*(1-1.1*p), by=h;
  const c1=[ax-w*.35*p,ay+h*.26*p],c2=[bx+w*.13*p,h-h*.24*p], t=[w*(1-1.01*p),h*(1-.89*p)];
  const fold='M '+f(ax,ay)+' C '+f(...c1)+' '+f(...c2)+' '+f(bx,by)+
   ' C '+f(bx+w*.15*p,h-h*.21*p)+' '+f(t[0]+w*.09*p,t[1]+h*.15*p)+' '+f(...t)+
   ' C '+f(t[0]+w*.22*p,t[1]+h*.05*p)+' '+f(ax-w*.07*p,ay+h*.18*p)+' '+f(ax,ay)+' Z';
  const face='M '+f(0,0)+' L '+f(w,0)+' L '+f(ax,ay)+' C '+f(...c1)+' '+f(...c2)+' '+f(bx,by)+' L '+f(0,h)+' Z';
  const clip='path("'+face+'")';
  top.style.clipPath=clip;top.style.webkitClipPath=clip;
  const fade=1-Math.max(0,p-.77)/.23;
  top.style.opacity=String(Math.max(0,fade));shape.style.opacity=top.style.opacity;
  shape.setAttribute('d',fold);shade.setAttribute('d',fold);shade.style.opacity=String(.14*Math.max(0,fade));
  shade.setAttribute('transform','translate('+(mirror?-10:10)+' 8)');
 }
 function drag(value){
  pending=value;
  if(!dragFrame)dragFrame=requestAnimationFrame(()=>{
   dragFrame=0;paint(pending);
  });
 }
 function glide(to){
  if(!screen)return Promise.resolve();
  if(dragFrame){cancelAnimationFrame(dragFrame);dragFrame=0;paint(pending);}
  const from=current,duration=to===0?150:Math.max(190,330*(1-from));
  return new Promise(resolve=>{
   let start;
   const step=now=>{
    if(!screen){resolve();return;}
    start??=now; const t=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-t,2);
    paint(from+(to-from)*ease);if(t<1)requestAnimationFrame(step);else resolve();
   };
   requestAnimationFrame(step);
  });
 }
 return {open,drag,glide,close,matches:to=>screen&&to===target,active:()=>!!screen};
};
