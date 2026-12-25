const test=require('node:test');
const assert=require('node:assert/strict');
const geometry=require('../studio/chat-viewport.js');
const ios=(overrides={})=>geometry({layoutHeight:852,viewportHeight:852,baseline:852,mobile:true,focused:true,...overrides});
test('unfocused: CSS full height wins even if visual viewport is stale',()=>{
 assert.deepEqual(ios({focused:false,viewportHeight:390}),{top:0,height:852,override:false,keyboard:false});
});
test('focus before keyboard is visible does not halve screen',()=>{
 assert.deepEqual(ios(),{top:0,height:852,override:false,keyboard:false});
});
test('overlay keyboard uses observed visual area without extra padding',()=>{
 assert.deepEqual(ios({viewportHeight:435}),{top:0,height:435,override:true,keyboard:true});
});
test('panned viewport accounts for offset once',()=>{
 assert.deepEqual(ios({viewportHeight:435,offsetTop:54}),{top:54,height:435,override:true,keyboard:true});
});
test('native resizing already accounts for keyboard',()=>{
 assert.deepEqual(ios({layoutHeight:430,viewportHeight:430}),{top:0,height:430,override:false,keyboard:true});
});
test('closing keyboard restores full CSS height immediately after blur',()=>{
 assert.equal(ios({focused:false,viewportHeight:430,offsetTop:54}).override,false);
 assert.equal(ios({focused:false,viewportHeight:852}).height,852);
});
test('small phone has no arbitrary half-height on focus',()=>{
 assert.equal(ios({layoutHeight:568,viewportHeight:568,baseline:568}).height,568);
});
test('landscape actual keyboard area remains usable',()=>{
 assert.equal(ios({layoutHeight:393,baseline:393,viewportHeight:177}).height,177);
});
test('pinch zoom does not mimic keyboard',()=>{
 assert.equal(ios({scale:2,viewportHeight:426}).override,false);
});
test('unreported viewport uses native CSS instead of invented keyboard height',()=>{
 assert.equal(ios({viewportHeight:undefined}).override,false);
});
test('desktop focus never shrinks the viewport',()=>{
 assert.equal(ios({mobile:false,viewportHeight:420}).height,852);
});
