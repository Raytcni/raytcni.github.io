import * as T from './three.js'

const tau=Math.PI*2,{sin,cos}=Math
const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);parent.add(m);return m
}
function loop(parent,r,b,material,z=0,arc=tau){
 return mesh(parent,new T.TorusGeometry(r,b,b>.007?24:10,Math.max(16,Math.ceil(320*arc/tau)),arc),material,0,0,z)
}
// Combine rigid parts on each independently moving rotor by material.
// Keep interactive parts, transparent glass and instanced engravings separate.
function batch(group){
 const groups=new Map()
 for(const part of group.children){
  if(!part.isMesh||part.isInstancedMesh||part.material.transparent)continue
  const list=groups.get(part.material)||[]
  list.push(part);groups.set(part.material,list)
 }
 for(const [material,parts] of groups){
  if(parts.length<2)continue
  const count=parts.reduce((n,p)=>n+p.geometry.attributes.position.count,0)
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),indices=[]
  let start=0
  for(const part of parts){
   part.updateMatrix()
   const geo=part.geometry
   geo.applyMatrix4(part.matrix)
   pos.set(geo.attributes.position.array,start*3)
   norm.set(geo.attributes.normal.array,start*3)
   for(const idx of geo.index.array)indices.push(idx+start)
   start+=geo.attributes.position.count
   for(const child of [...part.children]){
    child.applyMatrix4(part.matrix);group.add(child)
   }
   group.remove(part);geo.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(norm,3))
  geo.setIndex(indices)
  mesh(group,geo,material)
 }
}
// Curved reflection strips keep the brass legible against black space.
const brass=new T.ShaderMaterial({
 vertexShader:`varying vec3 N,V,P,L;void main(){
 vec3 pos=position,norm=normal;
 #ifdef USE_INSTANCING
 pos=(instanceMatrix*vec4(pos,1.)).xyz;
 norm=mat3(instanceMatrix)*norm;
 #endif
 vec4 v=modelViewMatrix*vec4(pos,1.);P=pos;L=-(mat3(modelViewMatrix)*pos); V=-v.xyz;N=normalMatrix*norm;
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec3 N,V,P,L;void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 vec3 inward=normalize(L+vec3(.0001));
 float key=dot(n,normalize(vec3(-.53,.76,.34)));
 float a=r.y+.24*r.x+.16*sin(4.*r.z);
 float band=exp(-abs(a-.51)*10.)+.78*exp(-abs(a+.75)*21.);
 float streak=exp(-abs(r.x+.51)*35.)+.7*exp(-abs(r.x-.81)*55.);
 float grain=length(P.xy)*1950.+sin(P.z*630.);
 float polish=.042*sin(grain)/(1.+fwidth(grain));
 float edge=pow(max(0.,1.-abs(dot(n,v))),4.);
 float reflected=pow(max(dot(inward,r),0.),8.);
 vec3 c=vec3(.125,.073,.042)+vec3(.52,.355,.17)*(.12+.56*smoothstep(-.25,.92,key)+.29*sin(a*9.)+.26*a+polish);
 c+=vec3(1.,.82,.55)*(band+streak+.83*reflected+.31*max(0.,dot(n,inward)));
 c+=vec3(.64,.81,1.)*(edge*.69+.5*exp(-abs(a+.27)*28.));
 c+=vec3(1.,.96,.83)*pow(max(dot(r,normalize(vec3(-.64,.67,.37))),0.),35.);
 gl_FragColor=vec4(c,1.);}`
})
const pearl=basic(0xffe3a3),enamel=new T.MeshStandardMaterial({color:0x102433,metalness:.42,roughness:.24}),blue=basic(0x8feaff)
// Evaluate the halo in screen-facing coordinates, even at extreme magnification.
function glow(parent,color,size,strength){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{tint:{value:new T.Color(color)},strength:{value:strength}},
  vertexShader:`varying vec2 p;void main(){
   p=uv*2.-1.;
   vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
   v.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
   gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float strength;
  void main(){float r=dot(p,p);
   float alpha=(.62*exp(-38.*r)+.38*exp(-7.8*r))*(1.-smoothstep(.64,1.,r));
   gl_FragColor=vec4(sqrt(tint),strength*alpha);
  }`
 })
 const sprite=mesh(parent,new T.PlaneGeometry(),material)
 sprite.scale.setScalar(size);return sprite
}
function marks(group,r,count,material,scale){
 const ticks=new T.InstancedMesh(new T.BoxGeometry(),material,count)
 const unit=new T.Object3D()
 for(let n=0;n<count;n++){
  const a=n*tau/count,major=n%6===0
  unit.position.set(cos(a)*r,sin(a)*r,.016*scale)
  unit.rotation.z=a;unit.scale.set((major?.058:.024)*scale,(major?.009:.004)*scale,.008*scale)
  unit.updateMatrix();ticks.setMatrixAt(n,unit.matrix)
 }
 group.add(ticks)
}
function jewel(color){
 return new T.ShaderMaterial({
 uniforms:{tint:{value:new T.Color(color)},power:{value:0}},
 vertexShader:`varying vec3 norm,local;void main(){norm=normalMatrix*normal;local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 norm,local;uniform vec3 tint;uniform float power;
 void main(){vec3 n=normalize(norm);
 float edge=pow(1.-max(0.,n.z),1.7);
 float glint=pow(max(0.,dot(n,normalize(vec3(-.4,.51,.76)))),42.);
 float swirl=sin(9.*local.x+sin(local.z*13.))+sin(local.z*19.+local.y*12.);
 float band=sin(local.y*26.+swirl+sin(local.z*14.+local.x*7.))+.65*sin(local.y*71.+swirl*3.)+.38*sin(local.y*154.+swirl*5.);
 vec3 col=sqrt(tint)*(.11+.8*max(0.,dot(n,vec3(-.6,.72,.22)))+.054*band+.23*power+.48*edge)+vec3(.54,.75,.91)*edge+glint;
 gl_FragColor=vec4(col,1.);}`
 })
}

export function createOrrery(camera,labels,colors,onSelect){
 const root=new T.Group(),bands=[],nodes=[],proxies=[]
 const overlay=document.createElement('div')
 overlay.className='orbit-controls'
 overlay.setAttribute('role','group');overlay.setAttribute('aria-label','Explore projects in orbit')
 document.querySelector('header').after(overlay)
 const pointer=new T.Vector2(9,9),ray=new T.Raycaster(),point=new T.Vector3()
 let engaged=null,focus=-1
 addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||e.target.closest('header,footer,.copy,dialog'))pointer.set(9,9)
  else pointer.set(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight)
 })
 document.addEventListener('pointerleave',()=>pointer.set(9,9))
 function band(radius,x,y,z,speed,width,kind){
  const axis=new T.Group(),rotor=new T.Group()
  root.add(axis);axis.add(rotor)
  const light=basic(kind%2?0x65d9ff:0xffda8b)
  const crystal=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{heat:{value:0}},
   vertexShader:`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 n,v;uniform float heat;void main(){
    vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
    float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);
    float shine=exp(-abs(R.y+.27*R.x-.36)*22.);
    vec3 c=mix(vec3(.06,.55,.74),vec3(.73,.95,1.),rim+shine*.55+heat*.45);
    gl_FragColor=vec4(c,.08+.46*rim+.4*shine+.23*heat);
   }`
  })
  const track={axis,rotor,x,y,z,speed,light,crystal,rest:light.color.clone(),heat:0,turn:0,kind}
  bands.push(track)
  const b=.016*width
  // Revolve a stepped race with bevelled lips around the dial.
  const profile=[[-1.72,-.67],[-1.59,-1.06],[-1.32,-1.2],[-1.07,-.84],[1.07,-.84],[1.32,-1.2],[1.59,-1.06],[1.72,-.67],[1.72,.67],[1.59,1.06],[1.32,1.2],[1.07,.84],[-1.07,.84],[-1.32,1.2],[-1.59,1.06],[-1.72,.67],[-1.72,-.67]]
  const casing=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(radius+x*b,y*b)),320)
  casing.rotateX(Math.PI/2)
  mesh(rotor,casing,brass)
  loop(rotor,radius,b*1.2,enamel)
  if(kind<3){
   for(const sign of [-1,1])loop(rotor,radius+sign*.84*b,b*.095,blue,b*1.03)
   const studs=new T.InstancedMesh(new T.SphereGeometry(b*.29,8,6),brass,72)
   for(let j=0;j<72;j++){
    const a=tau*(j+.5)/72
    studs.setMatrixAt(j,new T.Matrix4().makeTranslation(radius*cos(a),radius*sin(a),1.24*b))
   }
   rotor.add(studs)
  }
  for(const side of [-1,1]){
   loop(rotor,radius+side*b*1.57,b*.5,brass)
   loop(rotor,radius+side*b*1.97,b*.09,pearl)
  }
  loop(rotor,radius,b*.155,light,b*1.29)
  loop(rotor,radius,b*.155,light,-b*1.29)
  loop(rotor,radius,b*1.92,crystal)
  marks(rotor,radius,kind===0?240:120,brass,width*1.1)
  for(let i=0;i<6;i++){
   const a=i*tau/6
   const collar=mesh(rotor,new T.CylinderGeometry(b*1.62,b*2.14,b*3.5,32),brass,radius*cos(a),radius*sin(a))
   collar.rotation.x=Math.PI/2;collar.rotation.y=a
   const pin=mesh(rotor,new T.SphereGeometry(b*.73,24,16),light,collar.position.x,collar.position.y,b*1.85)
   if(i%2===0)glow(pin,light.color,b*12,1.05)
   loop(rotor,radius,b*.38,light,b*1.35,.27).rotation.z=a+.062
  }
  batch(rotor)
  // Enlarged invisible interaction track follows the same transforms as the visible ring.
  const hit=mesh(axis,new T.TorusGeometry(radius,Math.max(.044,b*2.6),6,80),basic(0))
  hit.visible=false;hit.userData.track=track;proxies.push(hit)
  return track
 }
 const base=band(1.04,1.02,0,.04,.086,1.4,0)
 band(.88,.89,.26,.2,-.24,1,1)
 band(.736,.23,.6,-.32,.36,1.18,2)
 band(.595,1.38,-.22,.6,-.5,.88,3)
 band(.423,.55,-.68,.12,.68,.82,4)
 band(.29,1.1,.35,.14,-.86,.55,5)
 const thin=basic(0xffdc96,.6)
 for(let i=0;i<3;i++){
  const path=loop(base.axis,1.12+i*.035,.0016,thin)
  path.rotation.x=i*.043
 }
 // Outer dial and four radial mounting arms.
 for(let j=0;j<4;j++){
  const arm=new T.Group();base.axis.add(arm);arm.rotation.z=j*Math.PI/2
  mesh(arm,new T.BoxGeometry(.32,.022,.017),brass,1.115,0,0)
  mesh(arm,new T.BoxGeometry(.31,.004,.005),blue,1.115,0,.011)
  const bearing=mesh(arm,new T.CylinderGeometry(.067,.075,.056,48),enamel,1.04)
  bearing.rotation.x=Math.PI/2
  for(const side of [-1,1]){
   mesh(arm,new T.BoxGeometry(.195,.009,.014),brass,1.168,side*.018)
   loop(arm,.052,.004,brass,side*.031).position.x=1.04
  }
  for(let tooth=0;tooth<24;tooth++){
   const a=tau*tooth/24
   const toothMesh=mesh(arm,new T.BoxGeometry(.014,.006,.009),brass,1.04+.058*cos(a),.058*sin(a),.034)
   toothMesh.rotation.z=a
  }
  for(const r of [.066,.046,.028])loop(arm,r,.007,brass,.037).position.x=1.04
  mesh(arm,new T.SphereGeometry(.025,18,12),pearl,1.04,0,.041)
  const crescent=loop(arm,.18,.009,brass,0,.92)
  crescent.position.x=1.096;crescent.rotation.z=-.46
  const face=mesh(arm,new T.RingGeometry(.148,.177,32,1,-.46,.92),basic(0xffbd60,.68),1.096)
  face.rotation.x=.24
  batch(arm)
 }
 const heart=new T.Group();root.add(heart)
 const star=mesh(heart,new T.SphereGeometry(.089,48,32),basic(0xfff6ca))
 const halo=glow(heart,0xffa632,1.19,1.45)
 const flare=glow(heart,0xffdfac,1,.84)
 flare.scale.set(1.48,.062,1)
 const aura=glow(heart,0xffad56,2.1,.31)
 const dust=new Float32Array(540)
 for(let i=0;i<180;i++){
  const angle=i*2.39996,r=.13+.97*((i*71)%317)/317
  dust.set([r*cos(angle),.27*sin(i*33.7),r*sin(angle)],3*i)
 }
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dust,3)),new T.PointsMaterial({color:0xffe9bc,size:1.14,sizeAttenuation:false,transparent:true,opacity:.49,depthWrite:false,blending:T.AdditiveBlending}))
 root.add(motes)
 glow(heart,0xffe7ac,.48,2)
 const filaments=[]
 for(let i=0;i<5;i++){
  const orbit=loop(heart,.16+i*.021,.0026,i%2?blue:pearl)
  filaments.push(orbit)
 }
 loop(root,1,.0015,basic(0xbdeaff,.31),.18).scale.set(1.19,1.01,1)
 const sphere=new T.SphereGeometry(1,72,48)
 for(let i=0;i<4;i++){
  const destination=i+1,color=colors[destination]
  const pivot=new T.Group();root.add(pivot)
  const orb=mesh(pivot,sphere,jewel(color));orb.scale.setScalar(.069)
  const rim=loop(pivot,.082,.003,basic(color))
  const light=glow(pivot,color,.38,.75)
  const button=document.createElement('button')
  button.type='button';button.className='orbit-node';button.style.setProperty('--orb',color)
  button.setAttribute('aria-label','Fly to '+labels[destination])
  button.onfocus=button.onpointerenter=()=>focus=i
  button.onblur=button.onpointerleave=()=>focus=-1
  button.onclick=()=>onSelect(destination,pivot.getWorldPosition(new T.Vector3()))
  overlay.append(button)
  nodes.push({pivot,orb,button,light,rim})
 }
 const hotColor=new T.Color(0xd4fbff)
 function tick(time,dt,active,boost,still,travel){
  const f=Math.min(1,Math.max(0,(travel-.25)/.21))
  heart.scale.setScalar(1-f*f*(3-2*f));heart.visible=f<1
  motes.material.opacity=.49*(1-f)
  overlay.hidden=!active
  if(!active)focus=-1
  if(active){
   camera.updateMatrixWorld()
   root.updateMatrixWorld(true)
   engaged=null
   if(Math.abs(pointer.x)<=1&&Math.abs(pointer.y)<=1){
    ray.setFromCamera(pointer,camera)
    engaged=ray.intersectObjects(proxies,false)[0]?.object.userData.track
   }
  }else engaged=null
  for(const b of bands){
   const k=b.kind
   const goal=b===engaged||focus>=0&&k===0?1:boost
   b.heat+=(goal-b.heat)*(1-Math.exp(-dt*(goal?9:3)))
   if(!still)b.turn+=dt*b.speed*(1+5.5*b.heat)
   b.axis.rotation.set(b.x+.07*sin(.4*time+k),b.y+.12*cos(.26*time+k),b.z+.06*sin(time*.22))
   if(k>=2){
    b.axis.rotation.y+=k===2?.62*sin(b.turn):b.turn*.68
    b.axis.rotation.x+=.37*sin(b.turn)
    if(k===3)b.axis.rotation.z+=.42*sin(.55*b.turn)
   }
   if(boost){
    // Lock the alignment direction during flight so crossing ±π cannot flip the ring.
    if(b.alignStart===undefined)b.alignStart=Math.round(b.axis.rotation.y/tau)*tau
    b.axis.rotation.x*=1-boost*.98
    b.axis.rotation.y=(b.axis.rotation.y-b.alignStart)*(1-boost*.98)
   }else b.alignStart=undefined
   b.rotor.rotation.z=b.turn
   b.light.color.copy(b.rest).lerp(hotColor,b.heat)
   b.crystal.uniforms.heat.value=b.heat
  }
  motes.rotation.set(.49,time*.08,-.21)
  aura.material.uniforms.strength.value=.25+.06*sin(time*1.3)
  halo.scale.setScalar(1.07+.12*sin(time*2.4)+boost*.1)
  star.scale.setScalar(1+.07*sin(time*2))
  filaments.forEach((f,k)=>f.rotation.set(time*.45+k,k*.59+time*.27,k*1.7))
  nodes.forEach(({pivot,orb,button,light,rim},i)=>{
   const a=[2.44,.69,-2.46,-.7][i]+.067*sin(time*.31+i)
   const hover=focus===i
   pivot.position.set(1.19*cos(a),1.01*sin(a)+.034*sin(time*.87+i),.18+.11*sin(a+time*.26))
   orb.rotation.y=time*.32
   const power=orb.material.uniforms.power
   power.value+=((hover?1:0)-power.value)*(still?1:1-Math.exp(-dt*12))
   light.material.uniforms.strength.value=.5+.18*sin(time*2+i)+power.value
   rim.scale.setScalar(1+.24*power.value)
   if(!active)return
   pivot.getWorldPosition(point).project(camera)
   const x=(point.x+1)*innerWidth*.5,y=(1-point.y)*innerHeight*.5
   button.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
  })
 }
 return {root,tick,overlay}
}
