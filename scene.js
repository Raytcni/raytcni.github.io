import {hologram} from './hologram.js?v=22'
import {flybys} from './flybys.js?v=20'
import * as T from './three.js'
import {createOrrery} from './orrery.js?v=6'
import {createSwarm} from './swarm.js?v=32'
const view=new URLSearchParams(location.search).get('view') || 'mesh'
const vortex=view!=='clockwork'
const meshView=view==='mesh' ? (await import('./mesh.js?v=32')).meshField : null
const canvas=document.querySelector('canvas')
const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
if(!context)document.body.classList.add('static-view')
else startScene()
function startScene(){
const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
canvas.addEventListener('webglcontextlost',()=>document.body.classList.add('static-view'))
canvas.addEventListener('webglcontextrestored',()=>document.body.classList.remove('static-view'))
const drawShips=flybys(renderer)
const world=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.035,85)
const {PI,sin,cos}=Math,TAU=PI*2
const metal=new T.ShaderMaterial({
 vertexShader:`varying vec3 N,P;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;P=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 N,P;
 void main(){
 vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
 float f=pow(1.-abs(dot(n,v)),3.);
 float a=r.y+.36*r.x+.12*sin(r.z*5.);
 float strip=exp(-abs(a-.54)*8.)+ .6*exp(-abs(a+.78)*15.);
 float b=exp(-abs(r.x+.83)*22.)+.6*exp(-abs(r.x-.92)*24.);
 vec3 col=vec3(.042,.059,.095)+vec3(.22,.26,.32)*smoothstep(.05,.6,a)+vec3(.96,1.,1.)*strip+vec3(.58,.74,1.)*b;
 col+=vec3(.54,.72,1.)*(f+.78*exp(-abs(a-.32)*90.));
 gl_FragColor=vec4(col,1.);}`})
const ink=new T.MeshStandardMaterial({color:0x263347,roughness:.36}),ice=new T.MeshBasicMaterial({color:0x99d6ff}),glass=new T.MeshPhysicalMaterial({color:0x7abfff,transparent:true,opacity:.48,roughness:.15,clearcoat:1,side:T.DoubleSide})
world.add(new T.HemisphereLight(0xe0efff,0x4062bc,2))
let lamp=new T.DirectionalLight(0xffffff,3);lamp.position.set(3,6,4);world.add(lamp)
function add(parent,geo,mat=metal,x=0,y=0,z=0){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
function ring(g,r,t,y,m){let o=add(g,new T.TorusGeometry(r,t,12,120),m,0,y);o.rotation.x=PI/2;return o}
function disc(g,r,h,y,m){return add(g,new T.CylinderGeometry(r,r,h,96),m,0,y)}
function plate(g,w,d,h,y,m){
 const s=new T.Shape(),x=w/2,z=d/2,b=.12
 s.moveTo(-x+b,-z);s.lineTo(x-b,-z);s.quadraticCurveTo(x,-z,x,-z+b);s.lineTo(x,z-b);s.quadraticCurveTo(x,z,x-b,z);s.lineTo(-x+b,z);s.quadraticCurveTo(-x,z,-x,z-b);s.lineTo(-x,-z+b);s.quadraticCurveTo(-x,-z,-x+b,-z)
 const geo=new T.ExtrudeGeometry(s,{depth:h,bevelThickness:.016,bevelSize:.02,bevelSegments:3});geo.center()
 let obj=add(g,geo,m,0,y);obj.rotation.x=-PI/2;return obj
}
const models=chapters.map((_,i)=>{let g=new T.Group();world.add(g);g.position.set(i%2?5:-5,sin(i*2)*3,-i*11);return g})
const [core,reader,swing,patch,chips,dna,album,end]=models
let flight=null
const incoming=new T.PerspectiveCamera(40,1,.035,85)
function navigateFrom(host,index,node){
 if(flight||$('dialog').open)return
 if(!host||Math.abs(progress-models.indexOf(host))>.005)return
 if(paused){arrive(index);return}
 const o=host.position.clone(),r=host.scale.x
 const side=node.clone().sub(o).normalize()
 flight={index,o,side,r,source:models.indexOf(host),origin:cam.position.clone(),start:performance.now(),landed:false,view:{...cam.view}}
 document.body.classList.add('flying')
}
const instrument=vortex?createSwarm(cam,names,tones,(i,n)=>navigateFrom(core,i,n),false,meshView):createOrrery(cam,names,tones,(i,n)=>navigateFrom(instrument.root.parent,i,n))
const farewell=vortex?createSwarm(cam,names,tones,(i,n)=>navigateFrom(end,i,n),true,meshView):null
if(vortex){
 core.add(instrument.root);end.add(farewell.root)
}
function arrive(index){
 const id=chapters[index][0]
 requestedStop=index
 history.pushState(null,'','#'+id)
 window.scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'})
 if(raf)cancelAnimationFrame(raf)
 raf=0;progress=target=index;paint()
 highlights[navIndex(index)].focus({preventScroll:true})
}
function resetFlight(){
 if(!flight)return
 flight=null
 document.body.classList.remove('flying','landing')
 window.orbitView=null
 cam.fov=40;cam.updateProjectionMatrix()
}
for(const type of ['wheel','touchmove','resize','keydown','pointerdown'])addEventListener(type,resetFlight,{passive:true})
const ease=x=>x*x*(3-2*x)
function transit(now){
 if(!flight)return 0
 const f=flight
 // Limit catch-up on a slow frame so shader compilation cannot skip the reveal.
 f.elapsed=(f.elapsed||0)+Math.min(70,Math.max(0,now-f.start))
 f.start=now
 const u=clamp(f.elapsed/(vortex?1710:1760))
 window.orbitView=f.source+(f.index-f.source)*ease(clamp((u-.12)/.81))
 if(u>=.74&&!f.landed){f.landed=true;arrive(f.index);document.body.classList.add("landing")}
 if(u>=1){resetFlight();return 0}
 return u
}
// The opening remains centred as the camera crosses the innermost ring.
function flyCamera(u){
 const f=flight
 if(!f||f.landed)return
 const v=clamp(u/.74),bank=Math.sin(Math.PI*ease(v))
 const dist=f.origin.z-f.o.z
 const z=dist*Math.pow(.055*f.r/dist,v*v)
 const sway=bank*.34*z/(z+f.r)
 cam.position.lerpVectors(f.origin,f.o,ease(v))
 cam.position.z=f.o.z+z
 cam.position.x+=f.side.x*f.r*sway
 cam.position.y+=f.side.y*f.r*sway
 cam.lookAt(f.o);cam.rotateZ(.27*bank*Math.sign(f.side.x))
 const centerView=1-ease(clamp(v*1.93))
 cam.setViewOffset(innerWidth,innerHeight,f.view.offsetX*centerView,f.view.offsetY*centerView,innerWidth,innerHeight)
 cam.fov=40+13*bank;cam.updateProjectionMatrix()
}
// Render the destination behind the open rings before changing the chapter.
function reveal(u,dist){
 const f=flight,model=models[f.index],direction=f.index%2?-1:1
 const grow=ease(clamp((u-.405)/.595)),slide=ease(clamp((u-.64)/.36))
 incoming.position.copy(model.position)
 incoming.position.z+=dist/Math.max(.006,grow)
 incoming.position.x+=px*.38;incoming.position.y+=py*.24
 incoming.far=dist/Math.max(.006,grow)+20;incoming.near=Math.max(.035,incoming.far-40);incoming.lookAt(model.position);incoming.rotateZ(-.24*(1-grow))
 incoming.setViewOffset(innerWidth,innerHeight,narrow?0:-innerWidth*.225*direction*slide,narrow?innerHeight*(model===core||model===end||model===dna?.207:.225)*slide:0,innerWidth,innerHeight)
 const clock=models[f.source]
 model.visible=true;clock.visible=false
 renderer.render(world,incoming)
 renderer.autoClear=false;renderer.clearDepth()
 model.visible=false;clock.visible=!f.landed
 renderer.render(world,cam)
 renderer.autoClear=true
 model.visible=f.landed
}
// Exploded display model of the StickS3, locating clip, foam pad and strap.
const graphite=new T.MeshStandardMaterial({color:0x202b3c,roughness:.42})
const green=new T.MeshBasicMaterial({color:0xbdfa76})
const housing=new T.Group(),clip=new T.Group(),band=new T.Group()
swing.add(housing,clip,band)
housing.position.y=.79;clip.position.y=.04;band.position.y=-.98
plate(housing,1.99,1.02,.46,0,graphite)
plate(housing,1.94,.99,.04,.236,metal)
plate(housing,1.88,.94,.03,.277,new T.MeshBasicMaterial({color:0x071321}))
const lcd=document.createElement('canvas');lcd.width=640;lcd.height=320
const pen=lcd.getContext('2d')
pen.fillStyle='#08131e';pen.fillRect(0,0,640,320)
pen.fillStyle='#bcfa79';pen.font='bold 46px sans-serif';pen.fillText('SwingSense',26,70)
pen.fillStyle='#ffffff';pen.font='bold 68px sans-serif';pen.fillText('READY',26,174)
pen.strokeStyle='#bcfa79';pen.lineWidth=8;pen.beginPath()
for(let x=0;x<630;x+=2)pen.lineTo(x,253-62*Math.sin(x*.044)*Math.exp(-((x-360)**2)/15000))
pen.stroke()
const display=new T.CanvasTexture(lcd);display.colorSpace=T.SRGBColorSpace
add(housing,new T.PlaneGeometry(1.44,.74),new T.MeshBasicMaterial({map:display}),-.13,.317,0).rotation.x=-PI/2
disc(housing,.091,.035,.315,green).position.x=.76
add(housing,new T.BoxGeometry(.32,.074,.04),green,-.38,0,.52)
plate(clip,1.97,1.07,.085,0,metal)
for(const x of [-.83,.83])for(const z of [-.39,.39]){
 const pin=disc(clip,.059,.24,.16,graphite);pin.position.set(x,.16,z)
}
plate(swing,1.94,1.05,.125,-.39,ink)
const weave=new T.MeshStandardMaterial({color:0x344865,roughness:.91,side:T.DoubleSide})
const strap=add(band,new T.CylinderGeometry(1,1,.56,96,1,true),weave)
strap.rotation.x=PI/2;strap.scale.set(1.31,1,.33)
for(let z of [-.28,.28]){
 const edge=add(band,new T.TorusGeometry(1,.012,8,96),ice,0,0,z)
 edge.scale.set(1.31,.33,1)
}

plate(reader,2.35,1.46,.22,-.84,ink);plate(reader,2.25,1.37,.035,-.67,ice)
plate(reader,2.27,1.38,.035,-.39,glass);plate(reader,1.94,1.16,.055,-.09,metal)
for(let x of [-.37,.37]){disc(reader,.26,.06,-.03,ink).position.x=x;ring(reader,.232,.017,.004,ice).position.x=x}
plate(reader,2.28,1.4,.04,.22,glass)
disc(reader,.54,.2,.53,metal);disc(reader,.43,.59,.86,ink)
for(let i=0;i<8;i++)ring(reader,.43,.018,.68+i*.064,metal)
disc(reader,.386,.04,1.17,glass);ring(reader,.4,.038,1.18,metal)
for(let i=0;i<5;i++){
 let y=(i-2)*.4;disc(patch,1.12,.105,y,[ink,glass,metal,glass,glass][i]);ring(patch,1.1,.025,y+.046,i%2?ice:metal)
}
for(let i=0;i<7;i++)ring(patch,.17+i*.117,.018,.25,ice)
for(let j=0;j<4;j++){
 let y=(j-1.5)*.54
 plate(chips,1.95,1.95,.14,y,j%2?ink:metal);plate(chips,1.2,1.2,.046,y+.1,glass)
 for(let k=0;k<13;k++)for(let a of [-1,1]){
 add(chips,new T.BoxGeometry(.042,.042,.24),ice,(k-6)*.13,y+.08,a*.86)
 add(chips,new T.BoxGeometry(.24,.042,.042),metal,a*.86,y+.08,(k-6)*.13)
 }
}
const pulseDNA=hologram(dna)
let stillFrame=null
function invalidate(){stillFrame=null}
world.add(cam)
for(let g of [reader,swing,patch,chips])for(let obj of g.children)obj.userData.y=obj.position.y
let narrow=false,aspect=1
function resize(){
 invalidate()
 aspect=innerWidth/innerHeight;narrow=aspect<=1
 dna.scale.setScalar(narrow?(innerHeight<700?.55:.61):innerHeight<500?.72:.78)
 const distance=narrow?Math.max(innerHeight<700?11:10,5.5/aspect):Math.max(6.55,9.6/aspect)
 const fraction=narrow?Math.min(.268,aspect*.65):Math.min(.62,aspect*.33)
 core.scale.setScalar(distance*Math.tan(20*PI/180)*fraction)
 end.scale.copy(core.scale)
 // Supersample standard displays and keep the antialiased buffer bounded on large screens.
 const density=Math.min(3,Math.max(1.75,devicePixelRatio*1.24),Math.sqrt(5100000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(Math.max(1,density));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=aspect;cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
let t=0,prev=0,px=0,py=0,dx=0,dy=0
addEventListener('pointermove',e=>{dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5})
// The transparent controls share the projected centers of the floating objects.
let hovered=null,heat=0,aimX=0,aimY=0,tiltX=0,tiltY=0
for(const button of all('.model-target')){
 const model=models[chapters.findIndex(ch=>ch[0]===button.closest('section').id)]
 button.addEventListener('pointermove',event=>{
  if(paused||event.pointerType==='touch')return
  const r=button.getBoundingClientRect()
  hovered=model
  aimX=clamp((event.clientX-r.left)/r.width)*2-1
  aimY=clamp((event.clientY-r.top)/r.height)*2-1
 })
 button.addEventListener('pointerleave',()=>{if(hovered===model)hovered=null})
}
const center=new T.Vector3()
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||$('dialog').open)return
 if(paused&&flight)resetFlight()
 if(paused&&stillFrame===progress)return
 stillFrame=paused?progress:null
 const dt=Math.min(.06,(now-prev)*.001);prev=now
 if(!paused){t+=dt;const follow=1-Math.exp(-dt*3.1);px+=(dx-px)*follow;py+=(dy-py)*follow}
 const follow=1-Math.exp(-dt*10)
 if(paused||models[current]!==hovered)hovered=null
 heat+=((hovered?1:0)-heat)*follow
 tiltX+=(aimX*heat-tiltX)*follow
 tiltY+=(aimY*heat-tiltY)*follow
 const travel=transit(now)
 let i=Math.floor(progress),p=progress-i,j=Math.min(models.length-1,i+1),s=sin(PI*p),sign=i%2?-1:1
 center.lerpVectors(models[i].position,models[j].position,p)
 let dist=narrow?Math.max(innerHeight<700?11:10,5.5/aspect):Math.max(6.55,9.6/aspect)
 // Arc close past the outgoing sculpture, then bank toward the next.
 cam.position.copy(center);cam.position.z+=dist*(1-.62*s)
 cam.position.x+=sign*2.7*s+px*.38;cam.position.y+=s*1.6+py*.24
 if(vortex&&!flight&&(progress<1||progress>models.length-2)){
  const drift=1-Math.min(progress,models.length-1-progress)
  cam.position.x+=drift*.065*sin(t*.32)
  cam.position.y+=drift*.045*cos(t*.47)
  cam.position.z+=drift*.26*(progress<1?instrument:farewell).awake
 }
 cam.lookAt(center);cam.rotateZ(sign*.32*s)
 cam.setViewOffset(innerWidth,innerHeight,narrow?0:-innerWidth*.225*sign*(1-2*p),narrow?innerHeight*(.225-.018*Math.max(0,1-Math.min(progress,models.length-1-progress,Math.abs(progress-5)))):0,innerWidth,innerHeight)
 const ambientSide=flight?Math.cos(Math.PI*flight.source)+(Math.cos(Math.PI*flight.index)-Math.cos(Math.PI*flight.source))*ease(travel):sign*(1-2*p)
 $('#ambient').style.setProperty('--x',narrow?'50%':(50+22*ambientSide)+'%')
 models.forEach((g,n)=>{
 let v=flight&&travel>.405&&flight.index===n?0:progress-n
 g.visible=Math.abs(v)<.999
 if(!g.visible)return
 let a=t*.19+v*2.18
 if(g===core||g===end){
 if(!vortex&&instrument.root.parent!==g)g.add(instrument.root)
 g.rotation.set(.035*sin(t*.36)+py*.14+v,.09*sin(t*.22)+px*.23+v*1.1,-.085+.05*sin(.27*t))

 }
 else if(g===album)return // The journal is a keyboard-accessible cover in the About section.
 else if(g===dna){
 g.rotation.set(.18+py*.3+tiltY*.13,a*1.55+px*.65+tiltX*.36,.47+.055*sin(t*.6)-tiltX*.05)
 pulseDNA(t,canvas.height)
 }
 else {
 if(g===swing)g.rotation.set(.77+.11*sin(t*.53)+v,.22+.39*sin(t*.39)+v*2.8,-.19)
 else g.rotation.set(.48+sin(t*.44)*.13+v,.58+sin(t*.4)*.49+v*2.8,-.24)
 g.rotation.x+=tiltY*.115
 g.rotation.y+=tiltX*.21
 for(let obj of g.children)obj.position.y=obj.userData.y*(1+v*1.1+.055*sin(t)+heat*.11)
 }
 })
 flyCamera(travel)
 const nearClock=progress<1||progress>models.length-2
 if(vortex){
  for(const [host,system] of [[core,instrument],[end,farewell]]){
   if(!host.visible){system.overlay.hidden=true;continue}
   const outgoing=flight&&models[flight.source]===host
   system.tick(t,dt,!flight&&Math.abs(progress-models.indexOf(host))<.005,outgoing?ease(clamp(travel/.48)):0,paused,outgoing?travel:0)
  }
 }else if(nearClock){
  instrument.tick(t,dt,!flight&&Math.min(progress,models.length-1-progress)<.005,flight?ease(clamp(travel/.48)):0,paused,travel)
 }else instrument.overlay.hidden=true
 const ships=drawShips(t,travel)
 if(ships)renderer.autoClear=false
 if(flight&&travel>.405)reveal(travel,dist)
 else renderer.render(world,cam)
 renderer.autoClear=true
}
requestAnimationFrame(frame)
}
