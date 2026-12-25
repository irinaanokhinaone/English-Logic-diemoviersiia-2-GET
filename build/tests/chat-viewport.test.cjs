const test=require('node:test');
const assert=require('node:assert/strict');
const geometry=require('../studio/chat-viewport.js');
const ios=(overrides={})=>geometry({innerHeight:852,viewportHeight:852,baseline:852,width:393,mobile:true,ios:true,focused:true,...overrides});
test('iPhone measured keyboard and accessory bar leave composer above keyboard',()=>{
 const v=ios({viewportHeight:435,offsetTop:54});assert.equal(v.keyboard,true);assert.equal(v.reported,true);assert.equal(v.fallback,false);assert.equal(v.top,54);assert(v.height<=435-44);assert(v.height>300);
});
test('iOS embedded browser without resize conservatively reserves keyboard area',()=>{
 const v=ios();assert.equal(v.fallback,true);assert(v.height<852*.49);assert(v.height>300);
});
test('iPhone SE, smaller screen without visualViewport notification',()=>{
 const v=ios({innerHeight:568,viewportHeight:568,baseline:568,width:320});assert(v.height>=220&&v.height<280);
});
test('landscape keyboard reserves space and never exceeds measured viewport',()=>{
 const v=ios({innerHeight:393,viewportHeight:177,baseline:393,width:852,offsetTop:23});assert.equal(v.reported,true);assert(v.height>120&&v.height<177);
});
test('Android resizing layout viewport uses current height',()=>{
 const v=geometry({innerHeight:420,viewportHeight:420,baseline:800,width:360,mobile:true,focused:true});assert.equal(v.height,412);assert(v.reported);
});
test('desktop textarea focus does not change screen height',()=>{
 const v=geometry({innerHeight:850,viewportHeight:850,baseline:850,width:1280,focused:true});assert.deepEqual(v,{top:0,height:850,keyboard:false,reported:false,fallback:false});
});
test('keyboard closing temporarily respects reduced visual viewport',()=>{
 const v=ios({focused:false,recentlyFocused:true,viewportHeight:430});assert(v.keyboard);assert(v.height<430);
 const restored=ios({focused:false,recentlyFocused:false});assert.equal(restored.height,852);assert.equal(restored.keyboard,false);
});
test('pinch zoom is not confused with keyboard',()=>{
 const v=ios({viewportHeight:426,scale:2});assert.equal(v.keyboard,false);assert.equal(v.height,426);
});
test('fallback when visualViewport is unavailable',()=>{
 const v=ios({viewportHeight:undefined,innerHeight:780,baseline:780,width:375});assert(v.fallback&&v.height>300&&v.height<390);
});
