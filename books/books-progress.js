(function(){
 const key="english-logic:last-unlocked-book-lesson:v1";
 const page=document.currentScript;
 const enough=value=>Math.max(1,parseInt(value,10)||1);
 function get(){try{return enough(localStorage.getItem(key))}catch(_){return 1}}
 function save(level){try{localStorage.setItem(key,String(Math.max(get(),enough(level))))}catch(_){}}
 if(page?.dataset.lesson) save(page.dataset.lesson);
 window.englishLogicBooks={level:get};
})();
