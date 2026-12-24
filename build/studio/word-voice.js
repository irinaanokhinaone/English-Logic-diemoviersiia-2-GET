/* Vocabulary pronunciation: same engine and parameters as lesson 16.
   No recorded audio is modified. Whole dialogue/listening activities retain their own players. */
(function(root){
'use strict';
const doc=root.document;
const config=Object.freeze({lang:'en-US',rate:.84,volume:1});
let active=null,serial=0;
const normalise=value=>String(value??'').replace(/^\s*[▷▶🔊]+\s*/u,'').replace(/\u00a0/g,' ').trim();
const english=value=>{let t=normalise(value);return t&&/[a-z]/i.test(t)&&!/[\u0400-\u04ff]/.test(t)&&t.length<=180?t:''};
const wordLike=t=>!!english(t)&&!/[.!?;:]/.test(t)&&t.split(/\s+/).length<=6;
function status(text){
 if(!doc?.body)return;
 let node=doc.getElementById('el-word-voice-status');
 if(!node&&!text)return;
 if(!node){node=doc.createElement('div');node.id='el-word-voice-status';node.setAttribute('role','status');node.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483640;padding:10px 14px;background:#253d3a;color:white;border-radius:12px;font:14px system-ui;';doc.body.append(node)}
 node.textContent=text;node.hidden=!text;
 if(text)setTimeout(()=>{if(node.textContent===text)node.hidden=true},3500)
}
function stop(){serial++;if(active?.control)active.control.removeAttribute('data-word-speaking');active=null;root.speechSynthesis?.cancel()}
function play(text,control=null,done=null){
 const t=english(text),synth=root.speechSynthesis;
 if(!t||!synth||typeof root.SpeechSynthesisUtterance!=='function')return false;
 stop();status('');const id=serial,u=new root.SpeechSynthesisUtterance(t);
 Object.assign(u,config);active={u,control};
 const finish=(error=false)=>{if(id!==serial)return;if(control)control.removeAttribute('data-word-speaking');active=null;
  if(error)status('Звук недоступен. Проверь английский голос в браузере.');
  if(done)done(!error)};
 u.onstart=()=>{if(id===serial&&control)control.setAttribute('data-word-speaking','true')};
 u.onend=()=>finish();u.onerror=()=>finish(true);
 try{synth.speak(u);return true}catch{finish(true);return true}
}
root.EL_WORD_VOICE=Object.freeze({play,stop,config,isWord:wordLike,isSpeaking:()=>!!active});
if(!doc)return;
const lesson=Number(root.location.pathname.match(/\/lesson-(\d+)(?:\/|$)/)?.[1]||0);
if(lesson===16)return; // The reference lesson keeps its native controller.
const explicit='.el-audio,.el-pilot-say,.c16-audio,.listen11,.listen-mini,button[data-word][data-ru],button[data-say],button[aria-label^="Прослушать"],button[aria-label^="Послушать"],button[aria-label^="Слушать"],button[aria-label^="Озвучить"],button.listen';
function controlText(b){
 const d=b.dataset;
 if(d.pilotSay)return english(d.pilotSay);
 if(d.word)return english(d.word);
 const pair=b.closest('.c16-pair,.pair,.answer-option,.choice');
 const split=b.matches('.c16-audio,.el-audio,.listen11,.listen-mini,.el-pilot-say,.audio');
 if(split&&pair){const first=pair.querySelector('button:not(.c16-audio,.el-audio,.listen11,.listen-mini,.el-pilot-say,.audio)');if(first&&first!==b){const t=english(first.textContent);if(t)return t}}
 if(b.matches('.elHear'))return '';
 if(b.matches('.word-heading .listen'))return english(b.closest('.word-heading').querySelector('h1')?.textContent.split(' — ')[0]);
 if(b.matches('button[data-word][data-ru]'))return english(d.word);
 const aria=(b.getAttribute('aria-label')||'').replace(/^(?:Прослушать|Послушать|Слушать|Озвучить)(?:\s+слово)?\s*:?\s*/i,'');
 // Explicit option/word buttons may speak one complete selectable phrase. No story dialogue takeover.
 if(d.say&&!b.closest('.script,.track,.dialogue')&&!b.matches('.phrase')&&(split||b.querySelector('small')||wordLike(d.say)))return english(d.say);
 if(split&&wordLike(aria))return english(aria);
 if(b.closest('.elVocabulary,.elReel,#terms,#words,.shop-vocab,.picture-vocab,.transfer-vocab,.twig-grid,.reverse-vocab,.word-heading')&&english(aria))return english(aria);
 if(wordLike(aria)&&/^(?:Прослушать|Послушать|Слушать|Озвучить)/i.test(b.getAttribute('aria-label')||''))return english(aria);
 return '';
}
function event(e){
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 const b=e.target?.closest?.(explicit);if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
 // Native buttons produce click for keyboard activation; avoid double utterances.
 if(e.type==='keydown'&&b.tagName==='BUTTON')return;
 const text=controlText(b);if(!text)return;
 if(play(text,b)){e.preventDefault();e.stopImmediatePropagation()}
}
root.addEventListener('click',event,true);root.addEventListener('keydown',event,true);
function install(){const old=root.elReadTerm;root.elReadTerm=(text,...args)=>{if(!play(text))return old?.(text,...args)}}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',install,{once:true});else install();
root.addEventListener('pagehide',stop);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop()});
doc.addEventListener('el:practice',stop);
})(typeof window==='undefined'?globalThis:window);
