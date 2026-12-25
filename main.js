const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{if(nav.classList.contains('open'))menu.click()};
document.querySelectorAll('.gallery').forEach(g=>{
 const img=g.querySelector('img'),images=g.dataset.images.split(','),alt=img.alt;
 g.dataset.labels.split(',').forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===0);
 b.onclick=()=>{img.src=images[i];img.alt=alt.replace(' baseline','').split(' at ')[0]+' — '+label;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
 g.querySelector('div').append(b)
 });
});
const body=document.body, motion=document.querySelector('#motion'),media=matchMedia('(prefers-reduced-motion: reduce)')
let stopped=false
try{stopped=localStorage.rnMotion==='off'}catch{}
const aliases=['projects','about','contact','career','tryp','myant']
if(body.classList.contains('index')&&aliases.includes(location.hash.slice(1))) location.replace(location.hash.slice(1)+'.html')
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'})
function tick(){document.querySelector('time').textContent=clock.format(Date.now())}
tick();setInterval(tick,1000)
const copy=document.querySelector('#copy')
if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(document.querySelector('.email').textContent);copy.textContent='Copied!'}catch{copy.textContent='Select the address to copy'}setTimeout(()=>copy.textContent='Copy email',2200)}
try{if(sessionStorage.rnTransition===location.pathname)body.classList.add('entering');sessionStorage.removeItem('rnTransition')}catch{}
window.addEventListener('pageshow',e=>{if(e.persisted)body.classList.remove('leaving','entering')})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))menu.click()})
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link||link.origin!==location.origin||!link.pathname.endsWith('.html')||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||body.classList.contains('paused'))return
 e.preventDefault()
 if(body.classList.contains('leaving'))return
 body.classList.remove('entering');body.classList.add('leaving')
 try{sessionStorage.rnTransition=link.pathname}catch{}
 setTimeout(()=>location.assign(link.href),565)
})
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let w,h,t=0,frame,last=0,pos=0,aim=0,side=0,mx=0
const stars=Array.from({length:250},()=>[Math.random(),Math.random(),Math.random()])
const sky=document.createElement('canvas'),s=sky.getContext('2d')
const {sin,cos,PI}=Math
let moon,horizon
function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
// One minute per cycle. Keep the same light when navigating between pages.
let lightTime=0
try {lightTime=Number(sessionStorage.rnLight)||0}catch{}
addEventListener('pagehide',()=>{try{sessionStorage.rnLight=lightTime}catch{}})
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function clouds(seed){
 const layer=document.createElement('canvas'),c=layer.getContext('2d')
 layer.width=600;layer.height=180
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let j=0;j<100;j++){
  const f=rand()*2-1,bulge=(1-Math.abs(f))*(.7+.3*cos(f*10))
  const x=300+f*230,y=120-bulge*rand()*64,r=18+rand()*30+bulge*24
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffffff60');g.addColorStop(.65,'#f3f9ff36');g.addColorStop(1,'#bdd9ff00')
  disk(c,x,y,r,g)
 }
 return layer
}
const mist=[clouds(79),clouds(17),clouds(385)]
function atmosphere(){
 const phase=lightTime/60
 const rise=smooth((phase-.07)/.34),fall=smooth((phase-.55)/.4)
 const sun=rise-fall,dusk=4*sun*(1-sun),night=1-smooth(sun*2.4)
 const day=smooth((sun-.43)/.57)
 function tone(a,b,c){
  return 'rgb('+a.map((v,i)=>Math.round(v*night+b[i]*(1-night-day)+c[i]*day)).join(',')+')'
 }
 const skyColor=ctx.createLinearGradient(0,0,0,horizon)
 skyColor.addColorStop(0,tone([2,6,25],[26,26,80],[12,76,153]))
 skyColor.addColorStop(.54,tone([9,22,66],[139,72,133],[58,157,217]))
 skyColor.addColorStop(.82,tone([20,49,103],[243,122,95],[117,197,235]))
 skyColor.addColorStop(1,tone([81,142,194],[255,203,121],[201,234,253]))
 ctx.fillStyle=skyColor;ctx.fillRect(0,0,w,horizon+2)
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,horizon);ctx.clip()
 const moonlight=1-smooth(sun*4.3)
 if(moonlight>0){ctx.globalAlpha=moonlight;ctx.drawImage(sky,0,h*.14*(1-moonlight),w,h)}
 const radius=Math.min(w*.052,h*.058),y=horizon+radius*1.4-(h*.405+radius*1.4)*sun
 if(sun>0){
  ctx.globalAlpha=smooth(sun*4)
  const glow=ctx.createRadialGradient(moon,y,radius*.6,moon,y,radius*6)
  glow.addColorStop(0,'#ffffdf');glow.addColorStop(.19,'#ffdd8e80');glow.addColorStop(1,'#ffc27b00')
  disk(ctx,moon,y,radius*6,glow);disk(ctx,moon,y,radius,tone([255,171,113],[255,220,138],[255,253,226]))
 }
 for(let j=0;j<6;j++){
  const width=Math.min(w*.52,510)*(.56+.42*(j%3)/2)
  const x=((t*(6+j*1.4)+(w+width)*[.17,.48,.86,.66,.04,.95][j])%(w+width))-width
  ctx.globalAlpha=(.095+.38*day+.19*dusk)*(.76+.23*sin(t*.39+j))
  ctx.drawImage(mist[j%3],x,h*[.19,.05,.31,.42,.37,.13][j]+5*sin(t*.29+j),width,width*.24)
 }
 ctx.restore()
 return {tone,night}
}

function resize(){
 const d=Math.min(devicePixelRatio,1.65)
 w=innerWidth;h=innerHeight
 sky.width=canvas.width=w*d;sky.height=canvas.height=h*d
 for(const c of [ctx,s])c.setTransform(d,0,0,d,0,0)
 const narrow=w<720
 moon=w*(narrow?.82:.80);horizon=h*.64
 const y=narrow?Math.max(106,h*.18):h*.24,r=Math.min(w*.052,h*.058)
 function glow(radius,color){
 const g=s.createRadialGradient(moon,y,0,moon,y,radius)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');disk(s,moon,y,radius,g)
 }
 glow(h*.78,'#467fff88');glow(r*4,'#8dcaff88');glow(r*1.65,'#ddfcff')
 disk(s,moon,y,r,'#f5feff')
 s.save();s.clip()
 let seed=5
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let n=0;n<460;n++){
 const a=rand()*2*PI,b=rand()*r
 disk(s,moon+b*cos(a),y+b*sin(a),rand()**3*r*.25,'#649bd010')
 }
 s.restore();draw()
}
function draw(){
 const {tone,night}=atmosphere()
 for(const [x,y,k] of stars){
 ctx.globalAlpha=night*(.55+.35*sin(t*2+100*k))*(1-y*.7)
 disk(ctx,w*x,y*horizon,k*1.1+.18,'#eefaff')
 }
 const cycle=Math.floor((t+5)/7),p=((t+5)%7)/1.14
 if(p<1){
 const x=w*(.38+.48*(.5+.5*cos(cycle*13.8))-.29*p),y=h*(.07+.065*sin(cycle*7)+.19*p)
 const dx=w*.116,dy=-h*.076,g=ctx.createLinearGradient(x,y,x+dx,y+dy)
 g.addColorStop(0,'white');g.addColorStop(1,'#80ddff00')
 ctx.globalAlpha=night*sin(PI*p);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y-1.2);ctx.lineTo(x+dx,y+dy);ctx.lineTo(x,y+1.2);ctx.fill()
 disk(ctx,x,y,1.7,'white')
 }
 ctx.globalAlpha=1
 const glint=tone([229,251,255],[255,203,124],[255,255,220])
 const ridge=ctx.createLinearGradient(0,0,w,0)
 for(const [u,c] of [[0,'#488edf'],[.5,'#4777c5'],[.86,'#71bfff'],[1,'#ecfdff']]){
 const z=moon/w
 const tint=u===1?glint:c;ridge.addColorStop(z*u,tint);if(z*(2-u)<=1)ridge.addColorStop(z*(2-u),tint)
 }
 ridge.addColorStop(1,'#559bdf')
 const deep=tone([2,14,44],[23,24,63],[4,53,95])
 const surface=tone([13,64,128],[139,76,122],[20,137,178])
 const sea=ctx.createLinearGradient(0,horizon,0,h)
 sea.addColorStop(0,surface);sea.addColorStop(1,deep)
 const count=90,step=Math.max(4,w/260)
 for(let i=0;i<count;i++){
 const v=i/count,z=v*v,base=horizon+h*.46*z,amp=h*(.001+z*.055),phase=12*v-t*1.4
 function height(x){
 const a=x/(Math.max(540,w))*(18-7*v)+side*.23
 return base+amp*(sin(a+phase)+.43*sin(2.2*a-phase*.8+t*.5)+.19*cos(a*5+phase*3)+.08*sin(13*a+phase*7))
 }
 if(i===39&&body.classList.contains("index"))breach(base)
 ctx.beginPath();ctx.moveTo(0,height(0))
 for(let x=step;x<w+step;x+=step)ctx.lineTo(x,height(x))
 ctx.lineTo(w,h+200);ctx.lineTo(0,h+200);ctx.closePath()
 ctx.fillStyle=sea;ctx.fill()
 ctx.globalAlpha=.14+.18*(1+sin(i*1.8+t))*(1-v*.6)
 ctx.strokeStyle=ridge;ctx.lineWidth=.7+v*.75;ctx.stroke()
 for(let j=0;j<9;j++){
 const k=i*71+j*113,q=sin(k*19.47+t*.47)
 const x=moon+q*q*q*(.065+.23*v)*w+sin(phase*2)*v*25
 ctx.globalAlpha=(.5+.5*sin(k*7+t*3))*(1-Math.abs(q)**2)*(.9-.58*v)
 ctx.fillStyle=glint;ctx.fillRect(x,height(x),1+(1+cos(k+t))*w*(.003+.012*z),.8+z*1.4)
 }
 ctx.globalAlpha=1
 }
 if(body.classList.contains("index"))shoals()
}
function animate(now){
 if(now-last>32){const dt=Math.min(now-last,65)/1000;lightTime=(lightTime+dt)%60;t+=dt*.66;last=now;pos+=(aim-pos)*.065;side+=(mx-side)*.065;draw()}
 frame=requestAnimationFrame(animate)
}
function sync(){
 cancelAnimationFrame(frame)
 const pause=media.matches||stopped
 body.classList.toggle('paused',pause)
 motion.hidden=media.matches;motion.style.display=media.matches?'none':'grid'
 motion.setAttribute('aria-label',motion.title=pause?'Play motion':'Pause motion')
 if(!pause&&!document.hidden)frame=requestAnimationFrame(animate)
}
motion.onclick=()=>{stopped=!stopped;try{localStorage.rnMotion=stopped?'off':'on'}catch{}sync()}
addEventListener('pointermove',e=>{aim=e.clientY/h-.5;mx=e.clientX/w-.5})
addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync)
resize();sync()

document.querySelectorAll('.thumbs button').forEach(btn=>btn.onclick=()=>{
 const pic=document.querySelector('.album figure img'),thumb=btn.querySelector('img')
 pic.src=thumb.src;pic.alt=thumb.alt
 document.querySelector('figcaption').textContent=btn.dataset.caption
 document.querySelectorAll('.thumbs button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 if(!media.matches&&!stopped)pic.animate([{opacity:.4,transform:'scale(.96)'}, {opacity:1,transform:'none'}],{duration:320})
})

const current=nav.querySelector('[aria-current]')||nav.firstElementChild
function highlight(el=current){
 nav.style.setProperty('--left',el.offsetLeft+'px')
 nav.style.setProperty('--size',el.offsetWidth+'px')
}
for(const el of nav.children){
 el.onpointerenter=el.onfocus=()=>highlight(el)
}
nav.onpointerleave=nav.onfocusout=()=>highlight()
new ResizeObserver(()=>highlight()).observe(nav)
document.fonts.ready.then(()=>highlight())
highlight()
menu.addEventListener('click',()=>menu.textContent=nav.classList.contains('open')?'×':'☰')
if(body.matches('.index,.contact'))addEventListener('pointerdown',e=>{
 if(media.matches||stopped||e.target.closest('button,a,nav'))return
 const sea=e.clientY>horizon
 for(let i=0;i<3;i++){
 const spark=document.createElement('div')
 spark.setAttribute('aria-hidden','true')
 spark.style.cssText='position:fixed;pointer-events:none;z-index:1;color:#e0f6ff;text-shadow:0 0 9px #80ceff;left:'+e.clientX+'px;top:'+e.clientY+'px;'+(sea?'border:1px solid #bdeaff;width:60px;height:12px;border-radius:50%':'font-size:14px')
 if(!sea)spark.textContent='✦'
 body.append(spark)
 const dest=sea?'translate(-50%,-50%) scale(3.5)':'translate('+(i-1)*30+'px,'+(-35-i*8)+'px) rotate(90deg)'
 spark.animate([{transform:'translate(-50%,-50%) scale(.15)',opacity:.85},{transform:dest,opacity:0}],{duration:1000,delay:i*110,fill:'both',easing:'ease-out'}).onfinish=()=>spark.remove()
 }
})

// Draw between wave layers so the surface masks each dive.
function breach(y){
 const cycle=Math.floor(t/7.7),u=(t%7.7-1.15)/1.13
 if(u<-.2||u>1.65)return
 const dir=cycle%2?-1:1,mid=w*(dir===1?.145:.855)
 const span=Math.min(w*.19,260),rise=Math.min(span*.49,h*.125),size=Math.min(1.12,span/180)
 ctx.save();ctx.translate(mid,y);ctx.scale(dir,1)
 for(const end of [0,1]){
  const age=(u-end+.06)/.68
  if(age<0||age>1)continue
  const x=(end-.5)*span
  ctx.strokeStyle='rgba(180,231,255,'+(.8*(1-age))+')'
  ctx.beginPath();ctx.ellipse(x,-3,span*(.03+.24*age),1+age*5,0,0,2*PI);ctx.stroke()
  for(let j=1;j<=25;j++){
   const a=j*12.78,dy=age*(age-.72-.3*sin(j*9))*120
   disk(ctx,x+size*age*75*cos(a),-3+size*dy,size*(1.9-age)*(1+.45*cos(j)),'rgba(199,242,255,'+(.9-age*.8)+')')
  }
 }
 if(u>-.18&&u<1.22){
  ctx.translate(span*(u-.5),-4*rise*u*(1-u))
  ctx.rotate(Math.atan((8*u-4)*rise/span));ctx.scale(size,size)
  const grad=ctx.createLinearGradient(0,-16,0,10)
  grad.addColorStop(0,'#a8ddff');grad.addColorStop(.35,'#407ac1');grad.addColorStop(.68,'#1b4d87');grad.addColorStop(1,'#9bd4f7')
  ctx.fillStyle=grad;ctx.strokeStyle='#9ccff2';ctx.lineWidth=.85
  const shape=new Path2D('M-43 12 Q-33 -5 -12 -12 Q-11 -19 -19 -24 Q-7 -24 1 -14 C21 -16 31 -10 34 -4 L45 -1 Q48 2 41 3 L33 3 Q23 12 4 7 Q-22 0 -40 16 Q-42 24 -55 26 L-48 16 Q-55 16 -62 8 Q-50 7 -43 12Z')
  ctx.fill(shape);ctx.stroke(shape)
  ctx.fillStyle='#bbdfff';ctx.fill(new Path2D('M-32 8 Q-6 -3 12 3 Q24 7 35 2 Q24 12 3 7 Q-15 3 -32 8'))
  ctx.fillStyle='#173967';ctx.fill(new Path2D('M10 2 Q6 14 -12 17 Q-3 9 -2 3Z'))
  disk(ctx,26,-3,1.6,'#081b35')
 }
 ctx.restore()
}
function shoals(){
 const scale=Math.min(1.12,w/840+.22,h/720)
 for(let k=0;k<4;k++){
  const dir=k%2?-1:1,n=[8,3,5,2][k],speed=[51,32,64,41][k]
  const lead=(t*speed+[.2,.32,.9,.82][k]*(w+220*scale))%(w+220*scale)-35*scale
  for(let j=0;j<n;j++){
   const a=t*3+j*7+k*32,x=lead-scale*(Math.ceil(j/2)*39+8*sin(a*.3))
   const y=h*(.799+.023*k)+scale*(sin(a*.58)*7+cos(j*9)*Math.sqrt(j)*6)
   ctx.save();ctx.translate(dir>0?x:w-x,y);ctx.scale(dir*scale,scale);ctx.rotate(.1*cos(a*.58))
   ctx.globalAlpha=.36+.1*sin(a*.6)
   ctx.fillStyle=['#8ee1ff','#f9cca2','#66d3db','#9ebffc'][k]
   ctx.scale([.62,.88,.86,1.25][k],[.42,1.45,.78,.9][k])
   ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-19+3*sin(a*3),-7);ctx.lineTo(-16+3*sin(a*3),0);ctx.lineTo(-19+3*sin(a*3),7);ctx.fill()
   if(k)ctx.fill(new Path2D(k===1?'M-8 -2L-7 -12L6 -3L5 3L-7 13L-8 3Z':'M-6 -3L-5 -10L4 -4L1 5L-5 8Z'))
   ctx.beginPath();ctx.ellipse(1,0,12,k===1?7:5,0,0,2*PI);ctx.fill()
   if(k===1||k===2){ctx.fillStyle='#0b2954';for(let b=-5;b<6;b+=5)ctx.fillRect(b,-5,2,9)}
   disk(ctx,8,-1,1.25,'#031734');ctx.restore()
  }
 }
}
