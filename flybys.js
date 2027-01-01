import * as T from './three.js'
const {sin,cos,PI}=Math
const alloy=(color,metalness=.58,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness})
const silver=alloy(0x939ca6),graphite=alloy(0x303846),gold=alloy(0x78634c),windowGlass=alloy(0x0e2131,.65,.19)
const lamp=color=>new T.MeshBasicMaterial({color})
const ice=lamp(0xb2d7ee),mint=lamp(0x6696a9)
function part(parent,geo,mat,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
}
const ball=new T.SphereGeometry(1,24,16)
function oval(p,m,x,y,z,a,b,c){
 const o=part(p,ball,m,x,y,z);o.scale.set(a,b,c);return o
}
function lathe(p,m,profile){
 return part(p,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48),m)
}
function rocket(){
 const craft=new T.Group(),body=new T.Group()
 craft.add(body);body.rotation.z=-PI/2
 // Tapered hull, recessed thermal bands and twin engine pods.
 lathe(body,silver,[[0,-.7],[.124,-.7],[.153,-.54],[.158,.25],[.117,.55],[.065,.83],[0,1.08]])
 lathe(body,graphite,[[.12,-.88],[.143,-.88],[.1,-.75],[.131,-.7],[.157,-.61]])
 lathe(body,windowGlass,[[.133,.46],[.087,.74],[.046,.91]])
 for(const y of [-.57,-.45,-.41,.03,.22]){
  part(body,new T.TorusGeometry(.155,.009,6,24),y<-.5?gold:graphite,0,y).rotation.x=PI/2
 }
 for(const side of [-1,1]){
  const wing=new T.Shape()
  wing.moveTo(.105,.38);wing.lineTo(.58,-.59);wing.lineTo(.54,-.69);wing.lineTo(.1,-.55);wing.closePath()
  const fin=part(body,new T.ExtrudeGeometry(wing,{depth:.024,bevelThickness:.008,bevelSize:.009,bevelSegments:2}),silver,0,0,-.012)
  fin.scale.x=side
  oval(body,graphite,side*.33,-.36,0,.071,.38,.07)
  oval(body,ice,side*.33,-.73,0,.043,.023,.042)
  oval(body,windowGlass,0,.26,side*.143,.087,.217,.043)
 }
 const flame=new T.Group();flame.position.y=-.86;body.add(flame)
 for(const [radius,length,color,opacity] of [[.127,.92,0x7ca3d7,.13],[.076,.62,0x91caff,.37],[.05,.3,0xe4f6ff,.8]]){
  const jet=part(flame,new T.ConeGeometry(radius,length,24),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),0,-length/2)
  jet.rotation.z=PI
 }
 craft.userData.jet=flame
 return craft
}
function saucer(){
 const o=new T.Group()
 lathe(o,silver,[[0,-.29],[.32,-.26],[.76,-.14],[.93,-.044],[.94,.005],[.77,.097],[.38,.17],[0,.18]])
 lathe(o,graphite,[[.92,-.066],[.957,-.036],[.953,.02],[.90,.049]])
 oval(o,windowGlass,0,.144,0,.395,.176,.395)
 for(const r of [.49,.54,.69,.73,.81]){
  part(o,new T.TorusGeometry(r,.009,6,64),graphite,0,.17-(r-.38)*.2).rotation.x=PI/2
 }
 oval(o,mint,0,-.253,0,.195,.037,.195)
 for(const [y,r,m] of [[.163,.4,gold],[-.07,.891,mint],[.04,.908,silver],[-.21,.47,graphite]]){
  part(o,new T.TorusGeometry(r,.011,10,72),m,0,y).rotation.x=PI/2
 }
 for(let j=0;j<12;j++)oval(o,j%3?mint:ice,.953*cos(j*PI/6),-.01,.953*sin(j*PI/6),.026,.015,.026)
 return o
}
export function flybys(renderer){
 const space=new T.Scene(),camera=new T.PerspectiveCamera(40,1,1,6000)
 space.add(new T.HemisphereLight(0xe1f6ff,0x566584,.65))
 for(const [x,y,z,c] of [[-4,5,1,0xffedda],[2,-1,-4,0x8cbfff]]){
  const light=new T.DirectionalLight(c,3.2);light.position.set(x,y,z);space.add(light)
 }
 const satellite=new T.Group()
 part(satellite,new T.BoxGeometry(.46,.55,.44),gold)
 for(const sign of [-1,1]){
  part(satellite,new T.BoxGeometry(.95,.53,.05),alloy(0x254373),sign*.75)
  for(let n=0;n<=4;n++)part(satellite,new T.BoxGeometry(.024,.53,.07),silver,sign*(.28+.235*n))
 }
 const fleet=[rocket(),saucer(),rocket(),saucer(),satellite]
 for(const o of fleet){space.add(o);o.visible=false}
 const rand=Math.random
 let time=0
 const next=[2+rand()*9,4+rand()*12]
 function launch(kind){
  const o=kind===0&&!satellite.visible&&rand()<.14?satellite:fleet.find((craft,i)=>i<4&&i%2===kind&&!craft.visible)
  if(!o)return
  // Cross opposite edges. Keep each route fixed for the entire pass.
  const vertical=rand()<.4,dir=rand()<.5?-1:1
  const startLane=.06+.88*rand(),endLane=.06+.88*rand()
  const distance=Math.hypot(vertical?innerHeight:innerWidth,
    (endLane-startLane)*(vertical?innerWidth:innerHeight))
  const span=(kind?9:7.5)*(.82+.36*rand())*Math.max(.65,distance/Math.max(innerWidth,innerHeight))
  Object.assign(o.userData,{start:time,dir,vertical,startLane,endLane,phase:rand()*2*PI,span})
  o.userData.dash=kind===1&&rand()<.22
  if(o===satellite)o.userData.span*=1.65
  o.visible=true
  if(o.userData.jet&&rand()<.13){
   const wing=fleet.find(c=>c.userData.jet&&!c.visible)
   if(wing){
    const shift=startLane>.5?-.055:.055
    Object.assign(wing.userData,{...o.userData,jet:wing.userData.jet,start:time+.33,startLane:startLane+shift,endLane:endLane+shift})
    wing.visible=true
   }
  }
 }
 addEventListener('click',e=>{
  if(!paused&&!e.target.closest('button,a,dialog,nav,header,footer'))launch(rand()<.5?0:1)
 })
 return function draw(t,travel){
  if(paused)return
  time=t
  if(!travel)for(let kind=0;kind<2;kind++){
   if(t<next[kind])continue
   launch(kind)
   next[kind]=t+17+rand()*21
   next[1-kind]=Math.max(next[1-kind],t+5)
  }
  const w=innerWidth,h=innerHeight,dist=h/(2*Math.tan(PI/9))
  let count=0
  for(const o of fleet){
   if(!o.visible)continue
   const {start,span,phase,dir,vertical,startLane,endLane,jet,dash}=o.userData,age=(t-start)/span
   if(age<0){o.scale.setScalar(0);continue}
   const u=age+(dash?Math.max(0,age-.53)**2*6:0)
   if(u>=1){o.visible=false;continue}
   count++
   const a=phase+u*2*PI,z=.21*sin(PI*u)-.39
   const along=((vertical?h:w)+160)*dir,across=vertical?w:h
   const lane=startLane+(endLane-startLane)*u+.026*sin(a)
   const drift=across*(endLane-startLane+.052*PI*cos(a))
   const x=vertical?across*(lane-.5):(u-.5)*along
   const y=vertical?(u-.5)*along:across*(.5-lane)
   const occluded=window.planetDiscs?.some(([cx,cy,r])=>Math.hypot(w/2+x-cx,h/2-y-cy)<r)
   if(occluded){o.scale.setScalar(0);continue}
   o.position.set(x*(1-z),y*(1-z),dist*z)
   o.scale.setScalar(Math.min(23,w*.042)*(1-.95*sin(PI*travel)**2))
   if(jet){
    o.rotation.set(.42*sin(a*1.3)+.43,.39*cos(PI*u),Math.atan2(vertical?along:-drift,vertical?drift:along),'ZYX')
    jet.scale.y=.94+.08*sin(t*31)+.055*sin(t*19)
   }else if(o===satellite)o.rotation.set(.3,t*.28,a*.38)
   else o.rotation.set(.23+.17*cos(a),t*.63,.13*sin(2*a),'ZXY')
  }
  if(!count)return false
  camera.position.z=dist;camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.render(space,camera);renderer.clearDepth()
  return true
 }
}
