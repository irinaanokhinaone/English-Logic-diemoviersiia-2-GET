/* Browser-level regression test for the approved chat layout.
   A simulated visual viewport models OS keyboard transitions; this is not
   a claim to have controlled a real iPhone system keyboard. */
const {webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const root=path.resolve('site');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
(async()=>{
 const server=http.createServer(async(req,res)=>{
  try{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
   if(!file.startsWith(root+path.sep))throw Error('bad path');
   const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await webkit.launch();
  const base='http://127.0.0.1:'+server.address().port+'/studio/conversation.html';
  for(const [w,h] of [[393,852],[320,568]]){
   for(const think of [false,true])for(const theme of ['light','dark']){
    const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:w,height:h},screen:{width:w,height:h},colorScheme:theme});
    await page.addInitScript(()=>{
     const vv=new EventTarget();let data={};
     Object.defineProperties(vv,{width:{get:()=>data.width??innerWidth},height:{get:()=>data.height??innerHeight},offsetTop:{get:()=>data.top??0},offsetLeft:{get:()=>data.left??0},scale:{get:()=>1}});
     Object.defineProperty(window,'visualViewport',{value:vv,configurable:true});
     window.testViewport=(values={})=>{data=values;vv.dispatchEvent(new Event('resize'))};
    });
    await page.goto(base+(think?'?mode=think':''));
    await page.waitForFunction(()=>document.documentElement.classList.contains('chat-measured'));
    const rects=()=>page.evaluate(()=>{
     const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
     return {shell:r('main'),header:r('header'),footer:r('footer'),field:r('#message'),mic:r('#mic'),send:r('.send'),content:r('#conversation-scroll'),scene:r('#scene'),theme:document.documentElement.dataset.theme};
    });
    const check=async(bottom,top=0)=>{
     await page.waitForFunction(({bottom,top,w})=>{const r=document.querySelector('main').getBoundingClientRect();return Math.abs(r.bottom-bottom)<2&&Math.abs(r.top-top)<2&&Math.abs(r.width-w)<2},{bottom,top,w});
     const g=await rects();
     assert.equal(g.theme,theme);
     assert(Math.abs(g.shell.left)<2&&Math.abs(g.shell.right-w)<2,JSON.stringify(g));
     assert(Math.abs(g.footer.bottom-bottom)<2,JSON.stringify(g));
     assert(bottom-g.field.bottom>=0&&bottom-g.field.bottom<25,JSON.stringify(g));
     for(const box of [g.field,g.mic,g.send])assert(box.left>=0&&box.right<=w&&box.top>=top&&box.bottom<=bottom,JSON.stringify(g));
     assert(g.content.height>0,JSON.stringify(g));
     if(think)assert(g.scene.left>=0&&g.scene.right<=w,JSON.stringify(g));
     return g;
    };
    const closed=await check(h);
    await page.locator('#message').fill('I am fine.');
    await check(h); // focus alone never shrinks the viewport
    const keyboard=Math.round(h*.61);
    await page.evaluate(height=>window.testViewport({height}),keyboard);
    const opened=await check(keyboard);
    assert(Math.abs(opened.header.height-closed.header.height)<2,'header changed height');
    assert(Math.abs(opened.field.width-closed.field.width)<2,'composer changed width');
    assert(opened.content.height<closed.content.height);
    await page.locator('#message').fill('I see a cat.\nI am happy.');
    await check(keyboard);
    await page.locator('#message').blur();
    await check(h); // stale visual metrics must not leave the chat half-height
    await page.evaluate(()=>window.testViewport());
    await page.locator('#message').focus();
    await page.setViewportSize({width:w,height:keyboard});
    await check(keyboard); // native resize
    await page.locator('#message').blur();
    await page.setViewportSize({width:w,height:h});
    await check(h);
    // Reproduce the reported desktop-width embedded-layout regression.
    await page.setViewportSize({width:810,height:h});
    await page.evaluate(width=>window.testViewport({width}),w);
    await check(h);
    await page.locator('#message').focus();
    await page.evaluate(({width,height})=>window.testViewport({width,height}),{width:w,height:keyboard});
    await check(keyboard);
    await page.close();
    console.log('PASS',w,h,think?'think':'chat',theme);
   }
  }
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
})().catch(err=>{console.error(err);process.exitCode=1});
