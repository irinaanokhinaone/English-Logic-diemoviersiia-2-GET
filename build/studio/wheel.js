(()=>{
'use strict';
const n=Number(document.currentScript.dataset.lesson);
const $=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const make=(tag,cls,label)=>{
 const e=document.createElement(tag);e.className=cls;
 if(label)e.textContent=label;
 return e;
};
let serial=0;
function wheel(entries,title){
 const frame=make('div','elReel'), list=make('div','elDrum'), sound=make('button','elHear');
 const id='elTerm'+(++serial)+'-';
 list.tabIndex=0;
 list.setAttribute('role','listbox');list.setAttribute('aria-label',title);
 sound.type='button';
 sound.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path fill="currentColor" stroke="none" d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
 if(entries.length<5)frame.classList.add("elShort");
 const rows=entries.map(([en,ru,play,art],i)=>{
  const row=make('div','elTerm'),line=make('div','elPair'),word=make('span','elEN',en);
  row.id=id+i;row.setAttribute('role','option');word.lang='en';
  if(art){const pic=art.cloneNode(true);pic.className='shop-visual elPicture';line.append(pic)}
  line.append(word,make('span','elRU',ru));row.append(line);list.append(row);
  return row;
 });
 frame.append(list,sound);
 let value=-1,height=50,raf=0;
 const clamp=i=>Math.max(0,Math.min(rows.length-1,i));
 function paint(){
  raf=0;
  const pos=list.scrollTop/height,k=clamp(Math.round(pos));
  if(value!==k){
   rows[value]?.setAttribute('aria-selected','false');
   value=k;rows[k].setAttribute('aria-selected','true');
   list.setAttribute('aria-activedescendant',rows[k].id);
   sound.setAttribute('aria-label','Послушать: '+entries[k][0]);
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=Math.max(0,k-3);i<=Math.min(rows.length-1,k+3);i++){
   const d=i-pos;
   rows[i].firstChild.style.transform='perspective(420px) rotateX('+(-d*19)+'deg) scale('+(1-Math.min(3,Math.abs(d))*.055)+')';
  }
 }
 function fit(){
  if(!list.clientWidth)return;
  const next=Math.max(50,...rows.map(row=>row.firstChild.offsetHeight+6));
  frame.classList.toggle('elShort',rows.length<5||next>60);
  if(height!==next){
   height=next;frame.style.setProperty('--pitch',height+'px');
   list.scrollTop=Math.max(0,value)*height;
  }
  paint();
 }
 const observer=new ResizeObserver(fit);observer.observe(list);
 list.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
 function choose(i){
  list.scrollTo({top:clamp(i)*height,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 function play(i){
  const entry=entries[i];if(!entry)return;
  const [word,,button]=entry;
  if(window.EL_WORD_VOICE?.play(word,sound))return;
  if(button)button.click();else window.elReadTerm(word);
 }
 sound.addEventListener('click',()=>{paint();play(value)});
 list.addEventListener('click',e=>{
  const i=rows.indexOf(e.target.closest('.elTerm'));if(i<0)return;
  choose(i);play(i);
 });
 list.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();play(value);return}
  const map={ArrowUp:value-1,ArrowDown:value+1,Home:0,End:rows.length-1,PageUp:value-4,PageDown:value+4};
  if(Object.prototype.hasOwnProperty.call(map,e.key)){e.preventDefault();list.scrollTop=clamp(map[e.key])*height;paint()}
 });
 paint();return frame;
}
// Keep the lesson's own listeners, recordings and per-slide vocabulary.
function replaceRows(box,rows,parse){
 if(!box||box.dataset.reel||rows.length<2)return;
 const entries=rows.map(parse);
 if(entries.some(a=>!a[0]||!a[1]))return;
 const label=$('summary',box.closest('details')||box)?.textContent||'Слова урока';
 const reel=wheel(entries,label);
 box.dataset.reel='yes';
 rows[0].before(reel);
 for(const row of rows)row.classList.add('elReelSource');
}
function dataRow(row){
 const d=row.matches('[data-word]')?row:$('[data-word]',row);
 return [d?.dataset.word,d?.dataset.ru,row.matches('button')?row:$('button',row)];
}
// Standalone vocabulary blocks need their own disclosure, not a second visible reel.
function fold(box){
 if(box.closest('details'))return;
 const prev=box.previousElementSibling;
 const heading=prev?.matches('h3,h4')&&/слова/i.test(prev.textContent);
 const title=heading?prev.textContent:box.getAttribute('aria-label')||'Слова с озвучкой';
 const panel=make('details','elVocabulary');
 panel.append(make('summary','',title));
 box.before(panel);panel.append(box);
 if(heading)prev.remove();
}
function scan(){
 if(n===15){
  const panel=all('#app details').find(d=>/слова/i.test($('summary',d)?.textContent));
  if(panel&&!panel.dataset.reel){
   const seen=new Set(all('button[data-say]',panel).map(b=>b.dataset.say));
   for(const extra of all('#app > .highlight')){
    const rows=[...extra.children];
    if(!rows.length||!rows.every(b=>b.matches('button.play[data-say]')&&$('small',b)))continue;
    for(const b of rows)if(!seen.has(b.dataset.say)){seen.add(b.dataset.say);panel.append(b)}
    extra.remove();
   }
  }
 }
 if(n<=9)for(const box of all('.transfer-vocab,.picture-vocab,.twig-grid,.reverse-vocab,#shop-vocab'))fold(box);
 if(n===13)for(const box of all('#moon .vbox:not([data-reel]):has(> .vrow)')){
  const rows=all(':scope > .vrow',box);
  const group=make('div','elReview');
  rows[0].before(group);group.append(...rows); // These four words are the exercise itself.
  replaceRows(group,rows,r=>[r.firstChild.textContent.replace(/^▷\s*/,''),r.lastChild.textContent,r]);
 }
 if(n===3)for(const box of all('.transfer-vocab:not([data-reel])'))replaceRows(box,[...box.children],r=>[$('b',r)?.textContent,$('small',r)?.textContent]);
 if(n===7||n===9)for(const box of all('.picture-vocab,.twig-grid,.reverse-vocab'))replaceRows(box,[...box.children],dataRow);
 if(n===8)replaceRows($('#shop-vocab'),all('#shop-vocab .shop-word'),r=>[$('b',r)?.textContent,$('p:last-child',r)?.textContent,$('button',r),$('.shop-visual',r)]);
 if(n===11||n===12)replaceRows($('#terms'),all('#terms > [data-word]'),dataRow);
 if(n===13)for(const box of all('#words')){
  replaceRows(box,all(':scope > .vrow',box),r=>[r.firstChild.textContent.replace(/^▷\s*/,''),r.lastChild.textContent,r]);
 }
 if(n>=14){
  for(const box of all('#app details:not([data-reel])')){
   if(!/слова/i.test($('summary',box)?.textContent))continue;
   replaceRows(box,all(':scope > button[data-say]',box),r=>[r.dataset.say,$('small',r)?.textContent||r.textContent.split(' — ').slice(1).join(' — '),r]);
  }
 }
}
function init(){
 const head=$('.jlHead');if(!head)return;
 if(n<=10){
  const lessons=window.englishLogicWords?.lessons||[];
  let cards=lessons[n-1]?.cards||[];
  if(n===10){
   const text=(window.albumPages||[]).map(p=>p.model.toLowerCase().replaceAll('’',"'").replace(/[^a-z']/g,' ')).join(' ');
   const seen=new Set();
   cards=lessons.slice(0,9).flatMap(l=>l.cards).filter(([w,ru])=>{
    if(!ru||seen.has(w)||!(' '+text+' ').includes(' '+w+' '))return false;
    seen.add(w);return true;
   });
  }
  const pairs=cards.filter(([en,ru])=>en&&ru).map(([en,ru])=>[en.replace(/^i\b/,'I'),ru]);
  if(pairs.length){
   const box=make('details','elVocabulary'),label='Слова урока';
   box.append(make('summary','',label),wheel(pairs,label));head.after(box);
  }
 }
 scan();
 // The same glossary can persist across multiple slides. Reset only on navigation.
 function reset(){
  for(const d of all('details[open]'))if($('.elReel',d)||/^(Слова|Вспомнить слова)/i.test($('summary',d)?.textContent.trim()))d.open=false;
 }
 reset();
 const counter=$('.jlNum');
 if(counter)new MutationObserver(reset).observe(counter,{childList:true});
 window.addEventListener('pageshow',e=>{if(e.persisted)reset()});
 if(n>=13){
  const root=n===13?$('#moon'):$('#app');
  if(root)new MutationObserver(scan).observe(root,{childList:true,subtree:true});
 }
}
if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

