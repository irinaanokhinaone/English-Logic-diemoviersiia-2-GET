const {webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const root=path.resolve('site');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg'};
(async()=>{
 const server=http.createServer(async(req,res)=>{try{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep))throw Error('bad path');
 const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
 browser=await webkit.launch();
 const base='http://127.0.0.1:'+server.address().port+'/studio/conversation-preview.html';
 for(const think of [false,true])for(const theme of ['light','dark']){
 const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:786,height:1704},screen:{width:393,height:852},colorScheme:theme});
 await page.addInitScript(()=>{
 const mock=new EventTarget();let data={width:786,height:1704,scale:.5,pageTop:0,pageLeft:0,offsetTop:0,offsetLeft:0};
 for(const k of Object.keys(data))Object.defineProperty(mock,k,{get:()=>data[k]});
 Object.defineProperty(window,'visualViewport',{value:mock,configurable:true});
 window.setTestViewport=values=>{data={...data,...values};mock.dispatchEvent(new Event('resize'))};
 });
 await page.goto(base+(think?'?mode=think':''));
 await page.waitForFunction(()=>document.documentElement.classList.contains('chat-measured'));
 const verify=async({left=0,top=0,width,height,factor=1})=>{
 await page.waitForFunction(({left,top,width,height})=>{const r=document.querySelector('main').getBoundingClientRect();return Math.abs(r.left-left)<2&&Math.abs(r.top-top)<2&&Math.abs(r.width-width)<2&&Math.abs(r.height-height)<2},{left,top,width,height});
 const g=await page.evaluate(()=>{
 const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
 return {shell:r('main'),header:r('header'),footer:r('footer'),content:r('#conversation-scroll'),field:r('#message'),mic:r('#mic'),send:r('.send'),scene:r('#scene'),font:getComputedStyle(document.querySelector('#message')).fontSize,theme:document.documentElement.dataset.theme};
 });
 assert.equal(g.theme,theme);
 assert(Math.abs(g.footer.bottom-(top+height))<2,JSON.stringify(g));
 assert(g.header.top>=top&&g.header.bottom<top+height&&g.content.height>0,JSON.stringify(g));
 for(const b of [g.field,g.mic,g.send])assert(b.left>=left&&b.right<=left+width&&b.bottom<=top+height,JSON.stringify(g));
 assert.equal(g.font,'17px');
 if(think)assert(g.scene.left>=left&&g.scene.right<=left+width,JSON.stringify(g));
 return {header:g.header.height/factor,field:g.field.width/factor};
 };
 const idle=await verify({width:786,height:1704,factor:2});
 await page.setViewportSize({width:393,height:852});
 await page.evaluate(()=>window.setTestViewport({width:393,height:852,scale:1}));
 await verify({width:393,height:852});
 await page.locator('#message').fill('I am fine.');
 await page.evaluate(()=>window.setTestViewport({width:393,height:410,scale:1,pageTop:390,offsetTop:390}));
 const focused=await verify({top:390,width:393,height:410});
 assert(Math.abs(idle.header-focused.header)<2,'header changed physical size on focus');
 assert(Math.abs(idle.field-focused.field)<2,'input changed physical width on focus');
 await page.locator('#message').blur();
 await page.evaluate(()=>window.setTestViewport({width:393,height:852,scale:1,pageTop:0,offsetTop:0}));
 await verify({width:393,height:852});
 await page.close();
 console.log('PASS scale .5 → 1 + pageTop 390 + blur',think?'think':'chat',theme);
 }
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
})().catch(err=>{console.error(err);process.exitCode=1});
