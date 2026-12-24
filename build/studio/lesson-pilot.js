(()=>{'use strict';
const doc=document.documentElement;
if(!document.querySelector('#lessonWork'))return;
doc.dataset.elPilot='1';
const key='english-logic.theme.v1',media=matchMedia('(prefers-color-scheme: dark)');
let mode='system';
try{mode=localStorage.getItem(key)||'system'}catch{}
if(!['system','light','dark','graphite','blue'].includes(mode))mode='system';
function applyTheme(){try{mode=localStorage.getItem(key)||'system'}catch{}if(!['system','light','dark','graphite','blue'].includes(mode))mode='system';const night=['dark','graphite','blue'].includes(mode)||(mode==='system'&&media.matches);const value=night?'night':'day';doc.dataset.theme=night?(mode==='system'?'dark':mode):'light';if(doc.dataset.elTheme!==value)doc.dataset.elTheme=value;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=night?'#000000':'#fffbf2';}
applyTheme();media.addEventListener('change',applyTheme);
new MutationObserver(applyTheme).observe(doc,{attributes:true,attributeFilter:['data-el-theme']});
window.addEventListener('pageshow',applyTheme);
window.addEventListener('click',e=>{if(!e.target.closest('#elTheme'))return;e.preventDefault();e.stopImmediatePropagation();mode={system:'dark',dark:'light',graphite:'light',blue:'light',light:'system'}[mode];try{localStorage.setItem(key,mode)}catch{}applyTheme();const b=document.getElementById('elTheme');if(b)b.title='Тема: '+({system:'системная',dark:'тёмная',light:'светлая'}[mode]);},true);
const work=document.querySelector('#lessonWork'),next=document.querySelector('#next'),groups=[...work.querySelectorAll('[data-step]')].filter(s=>s.querySelector('.choice[data-answer]'));
const status=document.createElement('p');status.id='el-pilot-status';status.setAttribute('role','status');work.before(status);
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
let serial=0,active=null;
function stop(){serial++;window.speechSynthesis?.cancel();if(active)active.setAttribute('aria-pressed','false');active=null;}
function say(text,button){stop();const id=serial;status.textContent='';if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){status.textContent='Английская озвучка недоступна в этом браузере.';return}const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.84;u.volume=1;active=button||null;active?.setAttribute('aria-pressed','true');u.onend=()=>{if(serial===id){active?.setAttribute('aria-pressed','false');active=null}};u.onerror=()=>{if(serial===id){active?.setAttribute('aria-pressed','false');active=null;status.textContent='Не удалось воспроизвести английскую фразу.'}};try{speechSynthesis.speak(u)}catch{u.onerror()}}
function listen(text){const b=document.createElement('button');b.type='button';b.className='el-pilot-say';b.dataset.pilotSay=text;b.setAttribute('aria-label','Прослушать '+text);b.setAttribute('aria-pressed','false');b.innerHTML=icon;return b;}
function textOf(el){return [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||el.textContent.trim()}
function english(t){return /^[A-Za-z][A-Za-z ’'.,!?-]*$/.test(t)}
for(const el of document.querySelectorAll('#overview .en,#overview .example>b,#lessonWork .example>b')){const t=textOf(el);if(!english(t))continue;const row=document.createElement('span');row.className='el-pilot-audio-row';el.before(row);row.append(el,listen(t));}
for(const g of groups){const options=[...g.querySelectorAll('.choice[data-answer]')];for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}const feedback=g.querySelector('.feedback');for(const b of options)feedback.before(b);}
function visibleStep(){return work.querySelector('[data-step].active')}
function update(){const s=visibleStep();if(!s)return;next.disabled=groups.includes(s)&&!s.querySelector('[data-answer=good].correct');}
new MutationObserver(update).observe(work,{subtree:true,attributes:true,attributeFilter:['class']});update();
window.addEventListener('click',e=>{const el=e.target.closest('button,a,[role=button]');if(!el)return;const voice=e.target.closest('.el-pilot-say,.el-audio');if(voice&&voice.closest('main')){e.preventDefault();e.stopImmediatePropagation();say(voice.dataset.pilotSay||voice.dataset.word,voice);return}
const choice=el.closest('.choice[data-answer]');if(choice&&work.contains(choice)){const g=choice.closest('[data-step]');if(g.querySelector('[data-answer=good].correct')){e.preventDefault();e.stopImmediatePropagation();return}
if(choice.dataset.answer==='bad'){e.preventDefault();e.stopImmediatePropagation();g.querySelectorAll('.choice').forEach(b=>{b.classList.remove('wrong');delete b.dataset.elVerdict});choice.classList.add('wrong');choice.dataset.elVerdict='wrong';g.querySelector('.feedback').textContent='Неверно.';window.elTrack?.(false);update();return}
g.querySelectorAll('.choice').forEach(b=>{b.classList.remove('wrong');delete b.dataset.elVerdict});const phrase=g.dataset.step==='3'?'You are happy.':g.dataset.step==='4'?'I am happy.':null;if(phrase)say(phrase);queueMicrotask(update);return}
if(el===next){if(el.disabled){e.preventDefault();e.stopImmediatePropagation();return}if(visibleStep()?.dataset.step==='6'){const missing=groups.find(g=>!g.querySelector('[data-answer=good].correct'));if(missing){e.preventDefault();e.stopImmediatePropagation();status.textContent='Сначала выполни все задания.';const n=Number(missing.dataset.step);if(typeof current==='number'&&typeof render==='function'){current=n;render();update()}return}}}
if(el===next&&visibleStep()?.dataset.step==='6'&&groups.every(g=>g.querySelector('[data-answer=good].correct'))){try{const key='english-logic.completed-level.v1';localStorage.setItem(key,JSON.stringify(Math.max(1,Number(JSON.parse(localStorage.getItem(key)||'0'))||0)))}catch{}}
if(el===next||el.id==='prev'||el.id==='start'||el.matches('[data-tab]')||el.closest('nav,header,.jlHead'))stop();
},true);
window.addEventListener('keydown',e=>{const voice=e.target.closest?.('.el-audio');if(voice&&voice.closest('main')&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();say(voice.dataset.word,voice)}},true);
window.addEventListener('pagehide',stop);
})();