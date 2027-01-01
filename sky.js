(()=>{
const sky=$('#sky'),ctx=sky.getContext('2d'),rand=Math.random,tau=2*Math.PI
let w,h,stars=[],last=0,mouse=0,offset=0,time=0

// Bake the disk and diffraction glints once, then rotate the disk in its own plane.
function sprite(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n
 const g=c.getContext('2d');g.translate(n/2,n/2);paint(g);return c
}
function glow(g,r,stops){
 const v=g.createRadialGradient(0,0,0,0,0,r)
 stops.forEach(([p,c])=>v.addColorStop(p,c))
 g.fillStyle=v;g.fillRect(-r,-r,2*r,2*r)
}
// The two luminous maps are generated offline. Black is transparent in additive light.
const disk=new Image(),nebula=new Image()
// Select once per visit so rotating a phone won't reload the sky.
const skySize = Math.min(innerWidth, innerHeight) <= 600 ? '-small' : ''
disk.src='spiral'+skySize+'.webp'
nebula.src='nebula'+skySize+'.webp'
const glint=sprite(96,g=>{
 glow(g,48,[[0,'white'],[.1,'#e5f6ff'],[.25,'#a0c4ff63'],[1,'#547cff00']])
 g.fillStyle='#ecf9ff'
 for(let i=0;i<4;i++){
 g.beginPath();g.moveTo(-2,0);g.lineTo(0,i%2?28:45);g.lineTo(2,0);g.fill();g.rotate(tau/4)
 }
})
// Pre-render the gas bands, clouds, penumbra and ring shadows together.
// Each map is sized relative to the solid radius, including transparent atmosphere.
const worlds=[['pelagic',344],['saturn',238],['icegiant',172]].map(([name,radius])=>{
 const image=new Image()
 image.src=name+'.webp'
 return {image,radius}
})
// Project a second layer of moving cloud detail onto the lit hemisphere.
const cloudField=nebula
let stillFrame=null
for(const texture of [disk,nebula,...worlds.map(world=>world.image)]){
 texture.addEventListener('load',()=>{stillFrame=null})
}
const clouds=document.createElement('canvas'),air=clouds.getContext('2d')
clouds.width=clouds.height=224
const rim=air.createLinearGradient(18,18,158,158)
rim.addColorStop(0,'#fff');rim.addColorStop(.7,'#ffffff88');rim.addColorStop(1,'#ffffff00')
let cloudTick=-1
function atmosphere(t){
 if(cloudTick===Math.floor(t*15)||!cloudField.naturalWidth)return
 cloudTick=Math.floor(t*15)
 air.globalCompositeOperation='source-over'
 air.clearRect(0,0,224,224)
 const n=cloudField.naturalWidth,m=cloudField.naturalHeight
 for(let row=0;row<224;row+=2){
  const y=(row-111)/112,half=112*Math.sqrt(1-y*y)
  const phase=(t*.007+1+.045*Math.sin(y*9))%1
  const split=2*half*(1-phase)
  air.drawImage(cloudField,phase*n,row*m/224,n*(1-phase),m/112,112-half,row,split,2)
  if(phase>0)air.drawImage(cloudField,0,row*m/224,n*phase,m/112,112-half+split,row,half*2-split,2)
 }
 air.globalCompositeOperation='destination-in';air.fillStyle=rim;air.fillRect(0,0,224,224)
}
function orbit(x,y,r,id,angle,t){
 const moonPhase=t*.116+1.6,mx=1.57*r*Math.cos(moonPhase),my=r*.46*Math.sin(moonPhase)-mx*.24
 function moon(){
  const size=r*.086
  const shade=ctx.createRadialGradient(mx-size*.6,my-size*.5,0,mx,my,size)
  shade.addColorStop(0,'#e1dcd3');shade.addColorStop(.56,'#797f8d');shade.addColorStop(1,'#0c1020')
  ctx.fillStyle=shade;ctx.beginPath();ctx.arc(mx,my,size,0,tau);ctx.fill()
 }
 const {image,radius}=worlds[id]
 if(!image.naturalWidth)return
 const width=r*image.naturalWidth/radius
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 if(id===0&&Math.sin(moonPhase)<0)moon()
 ctx.drawImage(image,-width/2,-width/2,width,width)
 if(id===0){
  atmosphere(t)
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.44
  ctx.drawImage(clouds,-r,-r,2*r,2*r);ctx.restore()
  if(Math.sin(moonPhase)>=0)moon()
 }
 const twilight=ctx.createLinearGradient(-r,-r,r,r)
 twilight.addColorStop(0,'#ffefcf15');twilight.addColorStop(.43+.12*Math.cos(angle*6),'#070e2000');twilight.addColorStop(.86,'#0104117a')
 ctx.fillStyle=twilight;ctx.beginPath();ctx.arc(0,0,r*.996,0,tau);ctx.fill()
 ctx.restore()
}
// One complete orbit from Home through Contact. Keep each body's identity
// and position continuous, including when the visitor reverses direction.
function scenery(t,view){
 const d=Math.min(w,h),mobile=w<=h
 const turn=tau*view/(chapters.length-1)
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 // Distant objects follow the same camera orbit. Keep the cores near the margins.
 function distant(map,phase,rx,ry,r,angle,tilt,opacity,speed){
  if(!map.naturalWidth)return
  const a=phase+turn,c=Math.cos(a),s=Math.sin(a)
  const n=Math.pow(c**6+s**6,-1/6)
  const x=w*(.5+rx*c*n)+offset*8,y=h*(.5+ry*s*n)
  const size=d*r*(1+.15*Math.sin(a+.58))
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle+.31*Math.sin(a+1.1))
  ctx.scale(1,tilt+.065*Math.sin(a))
  ctx.rotate(t*speed+.48*Math.sin(a))
  ctx.globalAlpha=opacity
  ctx.drawImage(map,-size,-size,size*2,size*2)
  ctx.restore()
 }
 distant(nebula,2.16,.49,.47,mobile?.91:.85,-.21,.68,.37,.001)
 distant(nebula,-.55,.54,.49,.72,-.61,.64,.23,-.0016)
 distant(disk,mobile?3.97:4.68,.415,mobile?.342:.303,mobile?.29:.315,-.21,.55,.85,.024)
 distant(disk,.31,.451,.362,.115,-.7,.32,.54,-.033)
 distant(disk,2.48,.43,.37,.075,.15,.72,.52,.019)
 ctx.restore()
 window.planetDiscs=[]
 function body(phase,id,radius,rx,ry){
  const a=phase+turn
  const x=Math.cos(a),y=Math.sin(a)
  const norm=Math.pow(x**6+y**6,-1/6)
  const depth=1+.29*Math.sin(a+.21)
  const screenX=w*(.5+rx*x*norm)+offset*radius*90
  const screenY=h*(.5+ry*y*norm)
  window.planetDiscs.push([screenX,screenY,d*radius*depth])
  orbit(screenX,screenY,d*radius*depth,id,-.42+.18*Math.sin(a)+(id===1?0:.09*Math.sin(.08*t+id)),t)
 }
 body(-1.33,2,.021,.43,.375)
 body(-.74,1,mobile?.046:.044,mobile?.476:.43,mobile?.42:.367)
 body(.735,0,mobile?.084:.092,mobile?.49:.52,mobile?.457:.468)
}
function size(){
 stillFrame=null
 const d=Math.min(2,devicePixelRatio)
 w=innerWidth;h=innerHeight;sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 stars=Array.from({length:Math.min(2050,w*h/630)},()=>[rand()*w,rand()*h,rand()**2,rand()*tau])
}
size();addEventListener('resize',size)
addEventListener('pointermove',e=>mouse=e.clientX/w-.5)
// Sample the past orbit at the emission time of each parcel of gas and dust.
const filaments=Array.from({length:62},(_,i)=>({
 ion:i<22,seed:rand()*tau,spread:rand()+rand()-1,length:.61+.39*rand(),thick:.001+rand()**2*.024
}))
const grains=Array.from({length:510},()=>[rand(),rand()+rand()-1,.1+rand()*.28,rand()*tau])
const coma=sprite(256,g=>{
 glow(g,128,[[0,'#fff'],[.075,'#deffff'],[.18,'#76faffc9'],[.43,'#29ddff4a'],[1,'#347aff00']])
})
let nextComet=1+rand()*5,pass
function comet(t){
 if(t>=nextComet){
  const duration=3.8+rand()*2.4
  pass={start:t,duration,x:.18+.64*rand(),y:.16+.68*rand(),angle:rand()*tau,
    bend:(rand()-.5)*.56,scale:.7+.3*rand()}
  nextComet=t+duration+4+rand()*12
 }
 if(!pass)return
 const v=(t-pass.start)/pass.duration
 if(v>=1){pass=null;return}
 const length=Math.min(630,w*.59,h*.78)*pass.scale
 const alpha=Math.min(1,v*6,(1-v)*3.4)
 // Aim through a visible midpoint and turn the tail with the flight tangent.
 const dx=Math.cos(pass.angle),dy=Math.sin(pass.angle),u=v-.5
 const travel=.94/Math.max(Math.abs(dx)/w,Math.abs(dy)/h)
 const curve=pass.bend*u*u
 ctx.save()
 ctx.translate(w*pass.x+travel*(dx*u-dy*curve),h*pass.y+travel*(dy*u+dx*curve))
 ctx.rotate(pass.angle+Math.PI+Math.atan(2*pass.bend*u))
 ctx.scale(length,length)
 ctx.globalCompositeOperation='lighter'
 const ion=ctx.createLinearGradient(0,0,1,0),dust=ctx.createLinearGradient(0,0,.91,0)
 for(const [g,c] of [[ion,'114,185,255'],[dust,'210,205,255']]){
  for(const [d,a] of [[0,.094],[.12,.055],[.36,.027],[.68,.01],[1,0]])g.addColorStop(d,'rgba('+c+','+a+')')
 }
 ctx.lineCap='round'
 const wave=(x,s)=>x*(.021*Math.sin(13*x-t*3+s)+.009*Math.sin(27*x-t*6.1+s*.6))
 for(const f of filaments){
  const s=f.seed,L=f.length*(f.ion?1:.91)
  ctx.beginPath();ctx.moveTo(0,0)
  for(let i=1;i<=26;i++){
   const x=L*i/26,age=t-x*(f.ion?1.9:3.7)
   const spread=f.spread*(f.ion?.042:.126)*Math.pow(x,.78)
   const bend=(f.ion?-.043:.105)*x*x
   const y=spread+bend+wave(x,s*.36)+.025*x*Math.sin(age*2.4+s)
   ctx.lineTo(x,y)
  }
  ctx.strokeStyle=f.ion?ion:dust
  ctx.lineWidth=f.thick*(f.ion?.55:1.18)
  ctx.globalAlpha=alpha*(.73+.26*Math.sin(t*3.4+s))
  ctx.stroke()
 }
 ctx.fillStyle='#ceeeff'
 for(const [q,d,s,p] of grains){
  const x=(q+t*s)%1,y=x*(d*.145+.08*x)+wave(x,p)
  ctx.globalAlpha=alpha*(1-x)**2*(.51+.35*Math.sin(p+t*5))
  ctx.fillRect(x,y,.0018+s*.005,.0019)
 }
 ctx.globalAlpha=alpha
 const b=.195+.01*Math.sin(t*6)
 ctx.drawImage(coma,-b/2,-b/2,b,b)
 ctx.fillStyle='#f4ffff';ctx.beginPath();ctx.ellipse(.007,0,.019,.012,0,0,tau);ctx.fill()
 ctx.restore()
}
function draw(now){
 requestAnimationFrame(draw)
 if(document.hidden)return
 const dt=Math.min(.06,(now-last)*.001);last=now
 if($('dialog').open)return
 if(paused&&stillFrame===progress)return
 stillFrame=paused?progress:null
 if(!paused){time+=dt;offset+=(mouse-offset)*(1-Math.exp(-dt*3.1))}
 const t=time
 ctx.clearRect(0,0,w,h)
 const view=window.orbitView??progress
 const angle=tau*view/(chapters.length-1),bank=.42*Math.sin(angle),cs=Math.cos(bank),sn=Math.sin(bank)
 const zoom=1+.32*Math.sin(view*Math.PI)**2
 const field=Math.hypot(w,h)*1.04
 for(let [x,y,r,a] of stars){
  const v=.57+.4*Math.sin(t*(.54+r)+a)
  ctx.globalAlpha=v*.86
  const u=((x/w+Math.sin(angle)*(.12+.23*r))%1-.5)*field*zoom
  const b=((y/h+(1-Math.cos(angle))*(.11+.19*r))%1-.5)*field*zoom
  x=w*.5+u*cs-b*sn+offset*r*12;y=h*.5+u*sn+b*cs
  if(x<0||y<0||x>w||y>h)continue
  if(r>.962){
   const d=(9+13*v)*r
   ctx.drawImage(glint,x-d/2,y-d/2,d,d)
  }else{
   ctx.fillStyle=a<1?'#ffe4c2':'#d7e8ff'
   ctx.fillRect(x,y,.52+r,.52+r)
  }
 }
 ctx.globalAlpha=1
 scenery(t,view)
 if(paused)return
 comet(t)
}
requestAnimationFrame(draw)
})()
