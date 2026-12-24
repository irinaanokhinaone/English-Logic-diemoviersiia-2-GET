(function(root){
const norm=s=>String(s||'').toLowerCase().trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ').replace(/’/g,"'");
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const examples=[
[1,"Hello!","Привет!"],[1,"I am happy.","Я рад."],[1,"I am ready.","Я готов."],[1,"What's your name?","Как тебя зовут?"],[1,"I am a fisherman.","Я рыбак."],
[2,"He is happy.","Он рад."],[2,"She is ready.","Она готова."],[3,"We are happy.","Мы рады."],[3,"They are ready.","Они готовы."],
[4,"I am not ready.","Я не готов."],[5,"Are you ready?","Ты готов?"],[5,"Are you happy?","Ты рад?"],[16,"The cat was hungry.","Кот был голоден."],[16,"They were together.","Они были вместе."],[16,"I was here.","Я был здесь."],[16,"You were ready.","Ты был готов."],[16,"She was tired.","Она была уставшей."],[16,"We were near the sea.","Мы были у моря."]
];
function correct(text,level){
let out=text.trim(), reason='';
if(level>=1)out=out.replace(/^what\s+your\s+name\s*[?.!]?$/i,()=>{reason='What + is + your name?';return 'What is your name?';});
if(level>=1) out=out.replace(/\b(i|you)\s+(is|am|are)\b/gi,(m,p,v)=>{const expected=p.toLowerCase()==='i'?'am':'are';if(v.toLowerCase()===expected)return m;reason='I am / you are.';return (p.toLowerCase()==='i'?'I':p)+' '+expected;});
if(level>=2)out=out.replace(/\b(he|she|it)\s+(am|are)\b/gi,(m,p)=>{reason='He / she / it + is.';return p+' is';});
if(level>=3)out=out.replace(/\b(we|they)\s+(am|is)\b/gi,(m,p)=>{reason='We / they + are.';return p+' are';});
if(level>=16)out=out.replace(/\b(i|he|she|it|you|we|they)\s+(was|were)\b/gi,(m,p,v)=>{let expected=/^(you|we|they)$/i.test(p)?'were':'was';if(v.toLowerCase()===expected)return m;reason='I / he / she / it + was; you / we / they + were.';return p+' '+expected;});
if(reason){out=cap(out);if(!/[.!?]$/.test(out))out+='.';}
return {correction:reason?out:'',explanation:reason};
}
root.EL_LAPISH_LOCAL=function(payload,catalog){
const level=Math.max(1,Math.min(16,Number(payload.level)||1)), mode=payload.mode, value=String(payload.text||'').trim(), n=norm(value), pairs=examples.filter(x=>x[0]<=level), cards=(catalog?.lessons||[]).slice(0,level).flatMap(x=>x.cards||[]);
const result=(reply,spoken='',translation='',extra={})=>({reply,spoken,translation,local:true,...extra});
if(['chat','think'].includes(mode)&&(/[\u0400-\u04ff]/.test(value)||!/[a-z]/i.test(value)))return {rejected:true,local:true};
if(mode==='say'||mode==='ask'){
let p=pairs.find(x=>norm(x[2])===n && (mode!=='ask'||x[1].endsWith('?')));
if(!p && mode==='say'){const c=cards.find(x=>norm(x[1])===n||x[1].split(';').some(s=>norm(s)===n));if(c)p=[level,cap(c[0]),c[1]];}
if(p)return result(p[1],p[1],p[2]);
return result('Такой фразы пока нет в бесплатном словаре изученных уроков. Попробуй «Я готов» или «Как тебя зовут?».');
}
if(mode==='grammar'){
let rule=n.match(/was|were|был|были/)&&level>=16?'I / he / she / it + was. You / we / they + were.':level>=3?'I am. You / we / they are. He / she / it is.':level>=2?'I am. You are. He / she / it is.':'I am. You are.';
return result(rule,rule,'Правило из пройденных уроков.');
}
const c=correct(value,level);
if(mode==='think')return c.correction?result('',c.correction,'',c):result('В этой фразе бесплатная проверка не нашла известных ей ошибок. Это не гарантирует, что фраза полностью правильная.');
if(c.correction)return result('',c.correction,'',c);
let possible=pairs.filter(x=>x[1].endsWith('?'));let prev=(payload.history||[]).filter(x=>x.role==='assistant').at(-1)?.text;
let p;
if(/^(hi|hello|hey)/.test(n))p=pairs[0];
else if(n.includes('your name'))return result('I am Lapish.','I am Lapish.','Я Лапиш.');
else if(/\b(ready|happy)\b/.test(n))p=possible.find(x=>x[1]!==prev&&x[1].includes('ready'))||pairs[2];
else if(level>=16&&/\b(was|were|yesterday)\b/.test(n))p=pairs.find(x=>x[1]==='I was here.');
else if(/^(yes|no|i am|i'm)\b/.test(n))p=possible.find(x=>x[1]!==prev);
if(p)return result(p[1],p[1],p[2]);
return result('Try this question: '+(possible[0]?.[1]||''),possible[0]?.[1]||'',possible[0]?.[2]||'');
};
})(typeof window==='undefined'?globalThis:window);
