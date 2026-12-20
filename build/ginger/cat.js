(()=>{
const canvas=document.querySelector('canvas'),img=document.createElement('canvas'),sin=Math.sin,clamp=x=>Math.min(1,Math.max(0,x))
let start=performance.now(),last=0,nextBlink=2.2,blinkStart=-2,turnAt=1,gaze=0,gazeGoal=0,openness=0,wide=0,smile=0,listen=0,care=0,voice=0
let lookDown=0,follow=0,duration=.46,earAt=1.6,earStart=-1,earSide=1
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function expression(time){
 const t=(time-start)*.001,dt=Math.min(.09,(time-last)/1000);last=time
 const mix=(x,y,k)=>x+(y-x)*(1-Math.exp(-dt*k))
 const f=playing?Math.max(0,player.currentTime*40+.7):0
 const idx=f|0,arr=speech[line],a=playing?arr[idx]:null,b=arr[idx+1]||a
 const sample=i=>a?(a[i]+(b[i]-a[i])*(f-idx))/100:0
 openness=mix(openness,sample(0),29);wide=mix(wide,sample(1),15)
 smile=mix(smile,mood==='happy'?1:0,6);care=mix(care,mood==='help'?1:0,6)
 listen=mix(listen,mode==='live'?1:0,6);voice=mix(voice,playing?1:0,8)
 const typing=document.activeElement===input&&mode==='ask'
 if(t>turnAt){
  gazeGoal=Math.random()<.54?0:(Math.random()-.5)*10
  turnAt=t+(gazeGoal?.48:2.1)+Math.random()*1.6
 }
 gaze=mix(gaze,mode==='live'||playing||typing?0:gazeGoal,22)
 lookDown=mix(lookDown,typing?1:0,10)
 follow=mix(follow,gaze,4)
 if(t>nextBlink){
  blinkStart=t;duration=(!playing&&Math.random()<.34 ? .68 : .46)+Math.random()*.065
  nextBlink=t+2.9+Math.random()*4.6
 }
 const d=(t-blinkStart)/duration,u=clamp(Math.min(d/.40,(1-d)/.53)),blink=u*u*(3-2*u)
 if(t>earAt){earSide=Math.random()>.5?1:-1;earStart=t;earAt=t+3+Math.random()*5}
 const ear=side=>side===earSide?Math.exp(-8*(t-earStart))*sin(26*(t-earStart)):0
 const motion=reduced?0:1
 const breath=sin(t*2.15+.28*sin(.81*t))-.16*sin(4.3*t)
 const focus=listen*.95+lookDown*.5
 const pitch=.008*breath+voice*.012*sin(t*4.1)-listen*.024+.062*lookDown+.004*blink
 const roll=.009*sin(t*1.41)+.043*listen-.045*care+.009*voice*sin(t*3.4)
 const out=[openness,wide,smile,blink,listen,care,motion*roll,motion*(.016*sin(.95*t)+follow*.008),motion*pitch,motion*breath,gaze*motion,ear(1)*motion,ear(-1)*motion,motion*(sin(.97*t+.56*sin(t*.71))+.2*sin(t*2.1)),motion*sin(t*3.1),voice]
 out.attention=[motion*(lookDown*5.2+.45*sin(t*1.3)),motion*(.055*focus+.025*sin(t*1.2)),0,0]
 return out
}
const vertex=`
attribute vec2 point;
varying vec2 uv;
uniform vec4 face,pose,body,extra,fur,attention;
float hill(vec2 v){float k=max(0.,1.-dot(v,v));return k*k*(3.-2.*k);}
void main(){
 uv=point;
 vec2 p=point,q=p-vec2(316.,224.);
 vec2 down=vec2(-.45,.893),right=vec2(.893,.45);
 vec2 f=vec2(dot(q,right),dot(q,down));
 float head=hill(f/vec2(210.,213.));
 float left=hill((p-vec2(274.,75.))/vec2(66.,108.));
 float ear=hill((p-vec2(467.,153.))/vec2(96.,70.));
 float weight=max(1.-smoothstep(.48,1.23,length(f/vec2(204.,183.))),max(left,ear));
 float z=110.*sqrt(max(0.,1.-dot(f,f)/44000.))+32.*hill((p-vec2(294.,264.))/vec2(65.,51.));
 float roll=pose.z*weight*(1.-.33*smoothstep(115.,207.,length(q)));
 vec2 torso=(p-vec2(289.,329.))/vec2(261.,157.);
 float chest=hill(torso);
 float sway=extra.y*14.;
 vec2 delta=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q-q;
 delta+=weight*vec2(z*pose.w,z*body.x-2.4*body.y-4.*pose.x);
 delta+=vec2(sway,-3.*pose.x)*max(weight,chest);
 delta+=q*weight*(.032*pose.x+.012*extra.w);
 delta+=vec2(-1.*q.x*pose.w*pose.w,-q.y*body.x*body.x)*weight*.5;
 delta+=left*vec2(-9.*body.w-3.*pose.x,4.*abs(body.w));
 delta+=ear*vec2(4.*extra.x,-10.*extra.x-4.*pose.x);
 float flatten=clamp(min(extra.x,body.w),0.,1.);
 delta+=flatten*(left*vec2(-10.,14.)+ear*vec2(13.,19.));
 float bib=hill((p-vec2(285.,379.))/vec2(170.,119.));
 float ripple=sin(.125*p.x+.049*p.y+fur.x*3.1);
 delta+=bib*vec2((p.x-285.)*.023*body.y+fur.w*3.,-4.*body.y+fur.y*2.+fur.z*ripple);
 float chin=hill((p-vec2(270.,310.))/vec2(90.,74.));
 delta+=down*chin*face.x*10.*smoothstep(3.,33.,dot(p-vec2(280.,290.),down));
 vec2 lip=p-vec2(279.,293.);
 float cheek=hill((vec2(abs(dot(lip,right)),dot(lip,down))-vec2(47.,-19.))/vec2(63.,42.));
 delta+=cheek*(down*(-3.*face.z-2.*face.x+fur.z*ripple)+right*(fur.w*4.+2.8*face.x*clamp(dot(lip,right)/38.,-1.,1.)));
 // The tucked paw bears weight. The longer foreleg hangs over the sofa.
 float tucked=hill((p-vec2(174.,477.))/vec2(67.,79.));
 float hanging=hill((p-vec2(366.,552.))/vec2(71.,123.));
 float elbow=hill((p-vec2(401.,443.))/vec2(79.,84.));
 delta+=tucked*vec2(-6.,-15.)*attention.z;
 delta+=hill((p-vec2(147.,386.))/vec2(91.,99.))*vec2(-6.,-11.)*attention.z;
 delta+=hanging*vec2(14.*attention.w+3.*extra.y,-18.*attention.w);
 delta+=elbow*vec2(6.,-10.)*attention.w;
 float edge=smoothstep(0.,31.,min(min(p.x,p.y),min(627.-p.x,627.-p.y)));
 gl_Position=vec4(((p+delta*edge)/627.*2.-1.)*vec2(1.,-1.),0.,1.);
}`
const fragment=`
precision highp float;
varying vec2 uv;
uniform sampler2D atlas;
uniform vec4 face,pose,body,extra,fur,attention;
vec3 coat(vec2 p){return texture2D(atlas,p*2./vec2(1254.,1370.)).rgb;}
void main(){
 vec2 p=uv;
 vec3 col=coat(p);
 vec2 right=vec2(.893,.45),down=vec2(-.45,.893);
 bool second=p.x>322.;
 vec2 center=second?vec2(371.,236.):vec2(273.,184.);
 vec2 e=p-center;
 vec2 local=vec2(dot(e,right),dot(e,down));
 float r=length(local/vec2(35.,34.));
 if(r<1.){
  float gaze=1.-smoothstep(.26,.59,r);
  col=coat(p-gaze*(vec2(body.z,attention.x)*.39+(.06+attention.y*.65)*e));
  float lid=clamp(face.w,0.,1.);
  float x=local.x*(second?-1.:1.);
  float y=local.y;
  // Keep the eye globe intact. The upper lid sweeps over the cornea.
  float u=clamp((x+1.)/25.,-1.,1.);
  float span=sqrt(max(0.,1.-u*u));
  float axis=10.4*u;
  float top=axis-(second?19.9:19.4)*span;
  float bottom=axis+18.6*span;
  float seam=axis+span*(11.7-2.7*u*u);
  float upper=mix(top,seam,lid);
  float lower=mix(bottom,seam,lid*lid);
  float sideMask=(1.-smoothstep(22.5,27.,abs(x+1.)))*(1.-smoothstep(.88,1.,r));
  float fade=sideMask*smoothstep(0.,.16,lid);
  float gap=min(y-upper,lower-y);
  float cover=1.-smoothstep(-.85,.85,gap-1.1*smoothstep(.94,1.,lid));
  vec2 base=center+right*local.x;
  float below=smoothstep(seam-.9,seam+.9,y);
  float arc=1.-u*u;
  float src=min(top-3.,-22.+4.*u)+.37*(y-upper);
  float bot=max(bottom+3.,22.+4.*u)+.72*(y-lower);
  vec3 skin=coat(base+down*src);
  vec3 soft=coat(base-right*6.*arc+down*(src-1.6));
  skin=mix(skin,soft,.38*arc);
  vec3 low=coat(base+down*bot);
  float margin=1.-smoothstep(0.,14.,max(top-y,y-bottom));
  skin=mix(skin,low,below);
  float border=exp(-abs(gap)*.38);
  skin*=1.-.23*border-.17*arc*exp(-abs(y-upper+10.)*.21)+.045*arc;
  col=mix(col,skin,cover*fade*margin);
  float band=1.-smoothstep(20.,25.,abs(x+1.));
  col*=1.-fade*band*.25*exp(-abs(y-upper)*.25);
  float rim=max(exp(-.70*pow(abs(y-upper),2.)),.36*exp(-.82*pow(abs(y-lower),2.)));
  col=mix(col,vec3(.11,.046,.026),rim*.86*fade*band);
 }
 vec2 d=p-vec2(280.,290.);
 vec2 m=vec2(dot(d,right),dot(d,down));
 if(abs(m.x)<64.&&abs(m.y)<45.&&face.x>.035){
  float jaw=clamp((face.x-.035)*1.04,0.,1.);
  float sx=.54+.069*face.y+.082*jaw;
  float sy=.078+.306*jaw;
  vec2 texel=vec2(m.x/sx,(m.y-.6)/sy);
  float mask=(1.-smoothstep(47.,72.,abs(texel.x)))*smoothstep(-13.,3.,texel.y)*(1.-smoothstep(65.,94.,texel.y));
  vec3 detail=texture2D(atlas,(vec2(80.,1270.)+clamp(texel,vec2(-76.,-15.),vec2(76.,98.)))/vec2(1254.,1370.)).rgb;
  detail=detail*vec3(.95,.99,1.04)+vec3(.013,.012,.024);
  col=mix(col,detail,mask*smoothstep(0.,.39,jaw)*.94);
 }
 gl_FragColor=vec4(col,1.);
}`
function build(){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return fallback()
 const prog=gl.createProgram()
 for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
 const sh=gl.createShader(kind);gl.shaderSource(sh,text);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(prog,sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const points=[],indices=[],n=112
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
 points.push(x*627/n,y*627/n)
 const j=y*(n+1)+x;if(x<n&&y<n)indices.push(j,j+1,j+n+1,j+1,j+n+2,j+n+1)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(prog,'point');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 const uniforms=['face','pose','body','extra','fur','attention'].map(x=>gl.getUniformLocation(prog,x))
 let inertia=0,turn=0
 return a=>{inertia+=(a[0]-inertia)*.29;turn+=(a[6]-turn)*.25
 a.push((last-start)*.001,inertia,(reduced?0:.21+inertia*.8),Math.min(.8,Math.max(-.8,(a[6]-turn)*9)))
 a.push(...a.attention)
 uniforms.forEach((v,i)=>gl.uniform4fv(v,a.slice(i*4,i*4+4)));gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}
}
function fallback(){
 const g=canvas.getContext('2d')
 if(!g)return ()=>{}
 return a=>{
  g.setTransform(880/627,0,0,880/627,0,0)
  g.drawImage(img,0,0,1254,1254,0,0,627,627)
  if(a[0]>.035){
   const jaw=clamp((a[0]-.035)*1.04)
   g.save();g.translate(280,290.6);g.rotate(.467)
   g.scale(.54+.069*a[1]+.082*jaw,.078+.306*jaw)
   g.globalAlpha=clamp(jaw/.39)*.94
   g.drawImage(patch,-80,-16);g.restore()
  }
 }
}
let paint,phase=0,prior='',touchTime=-5000,touchSide=1
const channels=[0,0,0,0,0,0],speeds=channels.slice()
canvas.addEventListener('pointerdown',event=>{
 const rect=canvas.getBoundingClientRect()
 touchTime=performance.now()
 touchSide=(event.clientX-rect.left)/rect.width<.5?-1:1
})
function move(a,t,dt){
 if(reduced)return
 const key=mode+line+feeling
 if(prior!==key){phase=t;prior=key}
 const age=(t-phase)*.001,sec=(t-start)*.001
 const bell=(u,c,r)=>Math.exp(-(((u-c)/r)**2))
 const tap=bell((t-touchTime)*.001,.37,.31)
 const swing=sin(sec*1.14+.7*sin(.51*sec))
 const quiet=mode==='ask'||mode==='end'
 const glance=quiet?bell(age%7.7,3.8,.86)-.78*bell(age%7.7,6.45,.64):0
 const greet=quiet?bell(age,.57,.35):0
 const ear=mode==='live'?1:0
 const talking=playing?1:0
 const speechTime=playing?player.currentTime:0
 const nod=talking*(bell(speechTime,.28,.13)+.58*bell(speechTime,1.08,.19))
 const stress=talking*(.58*bell(speechTime,.48,.32)+.44*bell(speechTime,1.53,.39)+.26*a[0])
 const side=line%2?1:-1
 const goals=[
  .051*swing-.137*ear-.112*greet+.071*glance-.085*stress-.12*tap,
  .044*swing+.105*glance+side*.063*stress+.115*tap*touchSide,
  .076*nod-.046*ear-.039*greet-.058*tap+.012*sin(sec*2.15),
  greet+.55*ear+stress*(side<0?1:.32)+.42*Math.max(0,glance)+tap,
  .24*greet+.24*ear+stress*(side>0?1.13:.46)+.57*Math.max(0,-glance)+tap*.62,
  .12*swing+.6*glance+.46*stress*side+.53*tap*touchSide
 ]
 // A quick double take, a head shake, then a soft nod and paw lift.
 const alert=feeling==='wonder'?1:0,stern=feeling==='stern'?1:0,joy=feeling==='joy'?1:0
 const jolt=bell(age,.26,.23),sway=sin(12*age)*bell(age,.66,.55)
 goals[0]+=alert*(.15*jolt-.18*bell(age,1,.6))+stern*.18*sway+joy*.08*bell(age,.38,.26)
 goals[1]+=stern*.21*sway
 goals[2]-=alert*.12*jolt+joy*.09*bell(age,.29,.2)
 goals[2]+=joy*.10*bell(age,.6,.18)+stern*.08*jolt
 goals[3]+=joy*1.15*bell(age,.7,.33)+stern*.65*jolt
 goals[4]+=alert*.8*jolt+joy*.88*bell(age,1.3,.28)
 const fold=stern*bell(age,.85,.77)
 a[3]=Math.max(a[3],.29*fold,.23*joy*bell(age,.56,.27))
 a[11]+=.98*fold-.56*alert*jolt
 a[12]+=.98*fold-.56*alert*jolt
 a.attention[1]+=.14*alert*jolt
 const count=Math.ceil(dt/.009)||1
 for(let j=0;j<count;j++)for(let i=0;i<6;i++){
  const k=[9,8,17,11,8,6][i],step=dt/count
  speeds[i]+=((goals[i]-channels[i])*k*k-1.72*k*speeds[i])*step
  channels[i]+=speeds[i]*step
 }
 const [roll,yaw,pitch,l,r,shift]=channels
 a[6]+=roll;a[7]+=yaw;a[8]+=pitch
 a[10]+=glance*3+tap*touchSide*4
 a[11]+=.65*tap;a[12]-=.65*greet
 a[13]=shift
 a.attention[2]=l;a.attention[3]=r
}
function loop(t){
 if(!document.hidden&&t-last>=((playing||(t-start)*.001<blinkStart+duration+.05)?15:31)){
  const dt=Math.min(.09,(t-last)*.001),a=expression(t)
  move(a,t,dt)
  meter(t);paint(a)
 }
 requestAnimationFrame(loop)
}
canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
canvas.addEventListener('webglcontextrestored',()=>{paint=build()})
const photo=new Image(),mouth=new Image(),patch=document.createElement('canvas')
photo.src='sofa.webp';mouth.src='phoneme.png'
Promise.all([photo.decode(),mouth.decode()]).then(()=>{
 img.width=1254;img.height=1370
 const c=img.getContext('2d')
 c.drawImage(photo,0,0);c.drawImage(mouth,0,1254)
 patch.width=160;patch.height=116
 const pad=patch.getContext('2d')
 pad.drawImage(mouth,0,0)
 pad.globalCompositeOperation='destination-in'
 for(const [x,y] of [[160,0],[0,116]]){
  const grad=pad.createLinearGradient(0,0,x,y)
  grad.addColorStop(0,'transparent');grad.addColorStop(.21,'black')
  grad.addColorStop(.7,'black');grad.addColorStop(1,'transparent')
  pad.fillStyle=grad;pad.fillRect(0,0,160,116)
 }
 paint=build();requestAnimationFrame(loop)
}).catch(()=>{canvas.style.backgroundImage='url(sofa.webp)'})
})()
