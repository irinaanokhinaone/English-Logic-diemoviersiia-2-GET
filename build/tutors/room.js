'use strict';
// Add an entry only after the owner has checked the degree and confirmed
// the teacher's device code privately. Only public profile data belongs here.
// Format: {name, education, contact, key} where key is the public device code.
const teachers=[];
const topics=[
 ['На рыбалке','I am Leo. You are Brad.','Когда выбирать am, а когда are?'],
 ['На кухне','She is happy.','Как выбрать he, she или it?'],
 ['После ужина','We are full.','Как рассказать о нас и о них?'],
 ['На пикнике','I am not hungry.','Куда поставить not?'],
 ['У озера','Are we ready?','Как задать вопрос с to be?'],
 ['На развилке','Where are we?','Как задать вопрос со словом where?'],
 ['Рейчел и кот','Rachel sees the cat.','Почему в sees есть окончание -s?'],
 ['У кастрюли','Does he like meat?','Когда начинать вопрос с does?'],
 ['Кот и мышонок','He doesn’t see me.','В чём разница между don’t и doesn’t?'],
 ['Фотоальбом Рейчел','Who is in this photo?','Как описать фотографию по-английски?'],
 ['Кот на яблоне','Can you help me?','Как попросить о помощи с помощью can?'],
 ['Тайное свидание','Are they watching football?','Как рассказать о действии прямо сейчас?']
];
const $=id=>document.getElementById(id);
const show=(id,on=true)=>$(id).hidden=!on;
const say=(id,text)=>$(id).textContent=text;
const statusLine=text=>say('status',text);
const random=()=>crypto.randomUUID();
const bytes=t=>new TextEncoder().encode(t);
const algorithm={name:'ECDSA',namedCurve:'P-256'};
const signing={name:'ECDSA',hash:'SHA-256'};
const params=new URLSearchParams(location.hash.slice(1));
const target=params.get('room'),host=!target;
const secret=host?random():params.get('token');
let device,teacher,peer,channel,call,stream,ready=false,ended=false,timeout;
let nonce,proof,videoReady=false,starting=false,videoTimer;
const validId=s=>/^[a-f0-9-]{36}$/.test(s||'');
const reject=msg=>{say('notice',msg);$('notice').scrollIntoView({block:'nearest'})};
async function identity(create=false){
 const db=await new Promise((ok,no)=>{
  const op=indexedDB.open('english-logic-teacher',1);
  op.onupgradeneeded=()=>op.result.createObjectStore('keys');
  op.onsuccess=()=>ok(op.result);op.onerror=()=>no(op.error);
 });
 const get=()=>new Promise((ok,no)=>{
  const op=db.transaction('keys').objectStore('keys').get('teacher');
  op.onsuccess=()=>ok(op.result);op.onerror=()=>no(op.error);
 });
 try{
  let pair=await get();
  if(!pair&&create){
   pair=await crypto.subtle.generateKey(algorithm,false,['sign','verify']);
   await new Promise((ok,no)=>{
    const tx=db.transaction('keys','readwrite');
    tx.objectStore('keys').add(pair,'teacher');
    tx.oncomplete=ok;tx.onabort=no;
   });
  }
  if(!pair)return;
  const raw=await crypto.subtle.exportKey('raw',pair.publicKey);
  return {key:btoa(String.fromCharCode(...new Uint8Array(raw))),privateKey:pair.privateKey};
 }finally{db.close()}
}
$('register').onclick=async()=>{
 try{
  device=await identity(true);
  $('key').value=device.key;show('key');$('key').select();
  try{await navigator.clipboard.writeText(device.key);say('register','Код скопирован')}catch{say('register','Выделить код')}
 }catch{reject('Не удалось сохранить код. Проверьте доступ к хранилищу браузера.')}
};
if(!teachers.length)say('list','Пока нет преподавателей с проверенным дипломом. Здесь появятся их анкеты и контакты для записи.');
for(const t of teachers){
 const card=document.createElement('section');
 for(const text of [t.name,t.education,'Диплом проверен',t.contact]){
  const p=document.createElement('p');p.textContent=text;card.append(p)
 }
 $('list').append(card)
}
topics.forEach(([name],i)=>$('topic').add(new Option('Урок '+(i+1)+' · '+name,i+1)));
let n=Number(new URLSearchParams(location.search).get('lesson'));
if(!topics[n-1]){try{n=Number(localStorage.getItem('english-logic.home.v1.last'))}catch{}}
$('topic').value=topics[n-1]?n:9;
function topic(){
 const index=Number($('topic').value),[name,en,ru]=topics[index-1];
 say('phrase',en);say('question',ru);say('prompt',en);say('ask',ru);say('lesson','Урок '+index+' · '+name)
}
$('topic').onchange=topic;topic();
$('start').disabled=true;
async function init(){
 if(host){
  try{device=await identity()}catch{}
  teacher=teachers.find(t=>t.key===device?.key);
  if(teacher){
   say('setupTitle','Кабинет преподавателя');say('info',teacher.name+' · Диплом проверен');
   say('start','Начать занятие')
  }
 }else{
  if(!validId(target)||!validId(secret)){reject('Ссылка неполная. Попросите новое приглашение.');return}
  teacher=teachers.find(t=>t.key===params.get('teacher'));
  if(params.has('teacher')&&!teacher){reject('Преподаватель не найден в каталоге. Вход закрыт.');return}
  show('list',false);$('list').parentElement.hidden=true;show('topic',false);$('topic').labels[0].hidden=true;
  say('setupTitle',teacher?'Приглашение на урок':'Проверка связи');
  say('info',teacher?'Сверим код преподавателя при подключении.':'Это тестовый звонок. У собеседника нет подтверждённого статуса преподавателя.');
  say('start','Подключиться');
 }
 $('start').disabled=false
}
init();
function finish(reason){
 if(ended)return;
 ended=true;ready=false;clearTimeout(timeout);clearTimeout(videoTimer);
 stream?.getTracks().forEach(t=>t.stop());
 call?.close();channel?.close();peer?.destroy();
 for(const k of ['self','remote']){$(k).srcObject=null;show(k,false)}
 for(const k of ['invite','admit','mic','cam','sound'])show(k,false);
 show('waiting');say('waiting','Связь завершена');statusLine(reason);
 for(const k of ['ask','video','message','send'])$(k).disabled=true;
 say('exit','К разделу')
}
$('exit').onclick=()=>{finish('Занятие завершено');location.replace(location.pathname+location.search)};
window.addEventListener('pagehide',()=>finish('Страница закрыта'));
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('link').value);say('copy','Скопировано')}
 catch{$('link').select();statusLine('Скопируйте выделенную ссылку.')}
};
function connected(){
 ready=true;clearTimeout(timeout);show('invite',false);show('admit',false);
 statusLine(teacher?'Преподаватель · '+teacher.name+' · Диплом проверен':'Тестовая связь · Чат подключён');
 for(const id of ['video','message','ask','send'])$(id).disabled=false
}
function message(text,mine){
 const p=document.createElement('p');p.textContent=text;if(mine)p.className='mine';
 $('messages').append(p);$('messages').scrollTop=$('messages').scrollHeight
}
function send(text){
 if(!ready||!channel?.open||!text.trim())return;
 channel.send({type:'text',text});message(text,true)
}
$('compose').onsubmit=e=>{e.preventDefault();send($('message').value);$('message').value=''};
$('ask').onclick=()=>send($('ask').textContent);
function bind(c){
 channel=c;
 c.on('open',()=>{
  if(!host){nonce=random();c.send({type:'hello',nonce});statusLine('Назовите организатору код '+nonce.slice(0,6).toUpperCase()+'. Ожидаем подтверждения.')}
 });
 c.on('close',()=>{if(channel===c)finish('Соединение закрыто. Для нового звонка нужна новая ссылка.')});
 c.on('error',()=>{if(channel===c)finish('Связь прервалась. Попробуйте создать новую комнату.')});
 c.on('data',async data=>{
  if(ended||channel!==c||!data)return;
  if(!ready){
   if(host&&data.type==='hello'&&!nonce&&validId(data.nonce)){
    nonce=data.nonce;say('code',nonce.slice(0,6).toUpperCase());show('admit');show('invite',false);
   }else if(!host&&data.type==='accept'&&nonce){
    if(teacher){
     try{
      const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(teacher.key),ch=>ch.charCodeAt(0)),algorithm,false,['verify']);
      if(!await crypto.subtle.verify(signing,key,new Uint8Array(data.proof),bytes(target+nonce)))throw Error();
     }catch{return finish('Код преподавателя не подтверждён. Вход закрыт.')}
    }
    if(!ended)connected()
   }
   return
  }
  if(data.type==='text'&&typeof data.text==='string'&&data.text.length<=800)message(data.text,false);
  if(data.type==='video'){videoReady=true;dial()}
 })
}
$('deny').onclick=()=>{const old=channel;channel=null;nonce=null;old?.close();show('admit',false);show('invite')};
$('allow').onclick=async()=>{
 const c=channel;
 if(!nonce||!c?.open)return;
 try{
  if(teacher)proof=Array.from(new Uint8Array(await crypto.subtle.sign(signing,device.privateKey,bytes(peer.id+nonce))));
  if(channel!==c||ended)return;
  c.send({type:'accept',proof});connected()
 }catch{finish('Не удалось подтвердить код. Создайте комнату заново.')}
};
$('start').onclick=()=>{
 if(peer)return;
 show('lobby',false);show('room');window.scrollTo(0,0);
 say('roomName',teacher?'Видеоурок':'Проверка связи');statusLine('Подключение…');
 const unavailable=()=>finish('Нет соединения с PeerJS. Попробуйте другую сеть или новое приглашение.');
 timeout=setTimeout(unavailable,25000);
 try{peer=new Peer(random())}catch{return unavailable()}
 peer.on('error',()=>{if(!ready)unavailable();else say('mediaNote','Соединение нестабильно. Проверьте сеть.')});
 peer.on('open',id=>{
  if(ended||channel)return;
  clearTimeout(timeout);
  if(host){
   const url=new URL(location.href);url.search='?lesson='+$('topic').value;
   const hash=new URLSearchParams({room:id,token:secret});
   if(teacher)hash.set('teacher',teacher.key);
   url.hash=hash.toString();$('link').value=url.href;
   statusLine('Пригласите второго участника');show('invite')
  }else{
   timeout=setTimeout(()=>finish('Время ожидания истекло. Попросите новое приглашение.'),120000);
   bind(peer.connect(target,{reliable:true,metadata:{token:secret}}))
  }
 });
 peer.on('connection',c=>{
  if(!host||channel||c.metadata?.token!==secret||ended){c.on('open',()=>c.close());return}
  bind(c)
 });
 peer.on('call',incoming=>{
  if(host||!ready||!stream||incoming.peer!==channel.peer||call||incoming.metadata?.token!==secret){incoming.close();return}
  attach(incoming);incoming.answer(stream)
 })
};
function attach(c){
 call=c;
 c.on('stream',s=>{
  if(ended)return;
  clearTimeout(videoTimer);$('remote').srcObject=s;show('remote');show('waiting',false);say('mediaNote','');
  $('remote').play().catch(()=>show('sound'))
 });
 c.on('error',()=>finish('Не удалось установить видеосвязь. Попробуйте другую сеть.'));
 c.on('close',()=>finish('Звонок завершён.'))
}
$('sound').onclick=async()=>{try{await $('remote').play();show('sound',false)}catch{say('mediaNote','Браузер заблокировал звук.')}};
function dial(){
 if(!stream||!videoReady||!ready||call)return;
 clearTimeout(videoTimer);
 videoTimer=setTimeout(()=>say('mediaNote','Видео не подключилось. Чат доступен. Для повторного звонка выйдите и создайте новую комнату.'),25000);
 if(host)attach(peer.call(channel.peer,stream,{metadata:{token:secret}}))
}
$('video').onclick=async()=>{
 if(!ready||stream||starting)return;
 starting=true;
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640}},audio:{echoCancellation:true}});
 }catch{starting=false;say('mediaNote','Проверьте доступ к камере и микрофону в браузере. Можно продолжить в чате.');return}
 if(ended){stream.getTracks().forEach(t=>t.stop());return}
 $('self').srcObject=stream;show('self');show('video',false);show('mic');show('cam');
 say('mediaNote','Ждём включения видео собеседником…');
 channel.send({type:'video'});dial()
};
for(const [id,kind,name] of [['mic','audio','микрофон'],['cam','video','камеру']]){
 $(id).onclick=()=>{const t=stream.getTracks().find(x=>x.kind===kind);t.enabled=!t.enabled;say(id,(t.enabled?'Выключить ':'Включить ')+name)}
}
