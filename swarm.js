import * as T from './three.js'

// Each seed stays on a continuous ribbon. Turbulence travels along the arc,
// independently of its slow precession and the faster motion of individual grains.
const vertex=`
uniform float clock,flow,heat,flight,density,scalePx;
uniform vec3 silk;
uniform vec3 sites[4];
uniform int selected;
attribute vec4 seed;
varying vec3 tint;
varying float energy,stretch,blur;
varying vec2 axis;
const float tau=6.2831853;
vec3 stream(float a,float lane,float r,float t){
 float h=lane*2.39996;
 float curve=a*3.+h+t*.26;
 float radius=r*(1.+.16*sin(curve)+.09*cos(5.*a-h-t*.22));
 float az=a+.24*sin(curve+t*.14)+.1*cos(2.*a+h);
 float y=sin(az)*(.48+.18*sin(h))+.19*sin(2.*a+h+t*.28)+.085*cos(a*4.+h);
 vec3 p=vec3(cos(az)*1.14,y,.41*sin(az+h)+.13*cos(curve))*radius;
 p.y+=.26*p.x;
 return p;
}
void main(){
 float lane=floor(seed.x*15.),h=lane*2.39996;
 float t=clock, q=seed.y, phase=seed.z*tau;
 int id=int(mod(lane,4.));
 vec3 site=sites[id];
 float speed=.13+.035*cos(h)+.016*seed.w;
 float a=tau*q+flow*speed+h;
 float r=.76+.205*cos(h*1.79)+.08*sin(2.*a+h+t*.3);
 // Blend adjacent orbits and let a few grains drift in and out of the cloud.
 float scatter=seed.w*seed.w;
 float wander=pow(max(0.,sin(phase+t*.42)),4.)*smoothstep(.93,1.,seed.w);
 vec3 p=stream(a,lane+position.x*(.038+.16*scatter),r+.045*position.y,t);
 if(lane<5.){
  // A logarithmic spiral with a feathered return into the core.
  float u=fract(q+flow*.032);
  float theta=lane*1.256637+log(.065+u)*2.63+flow*.13;
  float rad=.025+.79*pow(u,.88)+.045*position.x;
  p=vec3(cos(theta),.64*sin(theta)+.19*cos(theta),.17*sin(2.*theta+h))*rad;
  p+=.07*u*vec3(sin(theta*4.+t*.31),sin(theta*3.+h+t*.31),cos(theta));
  energy=.74*(1.-smoothstep(.52,1.,u));
 }else energy=1.08;
 float spray=.019+.053*scatter+.085*wander+.01*(.5+.5*sin(5.*a+h));
 // A narrow luminous spine and two fainter threads share each orbit.
 float thread=floor(seed.z*3.)-1.;
 p.y+=thread*.013*sin(a*3.+h);
 p.z+=thread*.016*cos(a*2.+h);
 p+=spray*(position+.48*vec3(sin(a*13.+h+flow),cos(11.*a+h-flow),sin(9.*a+t)));
 p+=.012*vec3(sin(10.*p.y+t*.51),cos(9.*p.x-t*.4),sin(12.*p.y+t*.42));
 p*=1.+.026*sin(t*.89)+heat*.115;
 p.z+=heat*.12*sin(a*2.+h);
 float gold=step(.42,fract(lane*.617+.1*seed.z));
 tint=mix(vec3(.14,.79,1.),silk,gold);
 tint=mix(tint,vec3(.98,.975,1.),.28*seed.z);
 float pull=smoothstep(.015,.235,flight)*(1.-smoothstep(.25,.415,flight));
 float focused=id==selected?1.:0.;
 float gather=pull*smoothstep(.26,.8,seed.w);
 p=mix(p,site+.029*position,gather);
 if(seed.w<.073){
  float u=fract(q+flow*.062);
  float pulse=exp(-pow(abs(u-(flight-.12)*3.85)*12.,2.));
  p=site*(1.-u)+.021*position+vec3(.063*sin(u*6.28+h),.064*cos(u*6.28+h),0.)*sin(3.14159*u);
  energy=(.05+pull*.56+pulse*(1.7+focused))*smoothstep(.025,.11,u)*(1.-smoothstep(.87,1.,u));
  tint=mix(silk,vec3(1.),.21);
 }
 float rush=smoothstep(.26,.6,flight);
 
 p.xy+=normalize(p.xy+vec2(.0001))*rush*.24;
 p.z=mix(p.z,p.z*.16,rush);
 vec4 eye=modelViewMatrix*vec4(p,1.);
 vec4 proj=projectionMatrix*eye;
 gl_Position=proj;
 float nearScale=clamp(scalePx/max(.03,-eye.z),.16,2.45);
 blur=.32*smoothstep(.13,.58,abs(p.z))+smoothstep(1.7,5.,nearScale)*rush;
 vec2 dir=normalize(eye.xy+vec2(.0001));
 axis=normalize(mix(vec2(-dir.y,dir.x),dir,rush));
 stretch=1.+heat*.34+5.*rush*rush;
 float bright=pow(seed.z,9.);
 if(seed.z<rush*.89){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
 gl_PointSize=min(28.,density*(1.24+bright*1.19+blur*2.1)*nearScale*stretch);
 energy*= (.21+.57*bright+.069*sin(phase+t*1.8))*(1.+heat*.07+gather*(.54+focused*.5));
 energy*=mix(1.,.8,gold);
 for(int i=0;i<4;i++)energy*=mix(.28,1.,smoothstep(.045,.18,distance(p.xy,sites[i].xy)));
 energy*=(1.-.54*smoothstep(.22,.405,flight))*(1.-smoothstep(.45,.63,flight));
}`
const fragment=`
varying vec3 tint;
varying float energy,stretch,blur;
varying vec2 axis;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;uv.y=-uv.y;
 vec2 q=vec2(dot(uv,axis),dot(uv,vec2(-axis.y,axis.x))*stretch);
 float d=dot(q,q);
 if(d>1.)discard;
 float alpha=(exp(-4.1*d)+.18*exp(-1.7*d))*energy/(1.+blur*2.7);
 gl_FragColor=vec4(tint,alpha);
}`
function beacon(root,color,radius){
 const group=new T.Group()
 root.add(group)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{color:{value:new T.Color(color)},gain:{value:1}},
  vertexShader:`varying vec2 p;void main(){
   p=uv*2.-1.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
   v.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p;uniform vec3 color;uniform float gain;void main(){
    float d=length(p);
    float flare=exp(-abs(p.y)*136.-abs(p.x)*6.)+.51*exp(-abs(p.x)*169.-abs(p.y)*7.);
    float a=.58*exp(-d*d*16.)+.94*exp(-d*d*148.)+flare;
    gl_FragColor=vec4(mix(sqrt(color),vec3(1.),exp(-d*14.)),a*gain*(1.-smoothstep(.42,1.,d)));}`
 })
 const star=new T.Mesh(new T.PlaneGeometry(radius,radius),mat)
 group.add(star);group.hue=mat.uniforms.color.value;group.gain=mat.uniforms.gain
 return group
}
function spiralField(root,uniforms){
 const count=innerWidth<600?52000:94000
 const pos=new Float32Array(count*3),seed=new Float32Array(count*4)
 let state=29
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<pos.length;i++)pos[i]=(rand()+rand()+rand()-1.5)*2
 for(let i=0;i<seed.length;i++)seed[i]=rand()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('seed',new T.BufferAttribute(seed,4))
 const stars=new T.Points(geo,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 stars.frustumCulled=false;root.add(stars)
 return {count,geo}
}
export function createSwarm(camera,labels,colors,select,ending=false,alternative=null){
 const field=alternative||spiralField
 const root=new T.Group(),overlay=document.createElement('div')
 overlay.className='orbit-controls vortex';overlay.hidden=true
 if(alternative)overlay.classList.add('mesh')
 overlay.setAttribute('role','group');overlay.setAttribute('aria-label',alternative?'Mesh destinations':'Vortex destinations')
 document.querySelector('header').after(overlay)
 const anchors=alternative?[[-.79,.47],[.78,.52],[.74,-.51],[-.69,-.51]]:[[-.74,.32],[.72,.35],[.57,-.49],[-.45,-.48]]
 const sites=anchors.map(([x,y])=>new T.Vector3(x,y,.03))
 const targets=[1,5,6,ending?0:7],titles=['Projects','Career','About',ending?'Home':'Contact']
 const violet=0xc4a1ff,blue=0x57caff
 const uniforms={silk:{value:new T.Color(violet).convertLinearToSRGB()},sites:{value:sites},clock:{value:0},flow:{value:0},heat:{value:0},flight:{value:0},density:{value:1},scalePx:{value:1},selected:{value:-1}}
 if(alternative)uniforms.cursor={value:new T.Vector2()}
 const {count,geo}=field(root,uniforms)
 const core=beacon(root,violet,.84),sun=beacon(root,0xffaf40,1.12)
 if(alternative)core.visible=sun.visible=false
 sun.position.set(-1.03,.62,-.29)
 sun.add(new T.Mesh(new T.SphereGeometry(.071,48,32),new T.MeshBasicMaterial({color:0xffefb3})))
 let focused=-1,over=false
 const pointer=new T.Vector2(-5,-5),projected=new T.Vector3()
 addEventListener('pointermove',e=>{
  pointer.set(e.clientX/innerWidth,e.clientY/innerHeight)
  if(e.pointerType==='touch'||e.target.closest('header,footer,.copy,dialog'))pointer.set(-5,-5)
 })
 document.addEventListener('pointerleave',()=>pointer.set(-5,-5))
 const nodes=targets.map((index,i)=>{
  const hue=i%2?blue:violet
  const star=beacon(root,hue,.45)
  const button=document.createElement('button')
  button.type='button';button.className='orbit-node'
  button.style.setProperty('--orb','#'+hue.toString(16))
  button.setAttribute('aria-label',titles[i])
  if(i===0){
   button.setAttribute('aria-controls','project-list')
   button.setAttribute('aria-expanded','false')
  }
  const tag=document.createElement('span');tag.textContent=titles[i];button.append(tag)
  button.onfocus=button.onpointerenter=()=>focused=i
  button.onblur=button.onpointerleave=()=>focused=-1
  const fly=destination=>{uniforms.selected.value=i;select(destination,star.getWorldPosition(new T.Vector3()))}
  button.onclick=()=>i===0?openProjects(button,fly,true):fly(index)
  overlay.append(button)
  return {star,button}
 })
 let budget=count,frameCost=.016
 function tick(time,dt,active,boost,still,travel){
  if(active&&!still&&dt>0){
   frameCost+=(dt-frameCost)*.035
   const desired=frameCost>.034?count*.66:frameCost<.022?count:budget
   budget+=(desired-budget)*.045
   geo.setDrawRange(0,Math.round(budget))
  }
  overlay.hidden=!active
  if(!active)focused=-1
  if(active){
   root.getWorldPosition(projected).project(camera)
   const x=(pointer.x-(1+projected.x)*.5)*innerWidth,y=(pointer.y-(1-projected.y)*.5)*innerHeight
   const r=innerHeight*root.parent.scale.x/(2*Math.tan(Math.PI/9)*camera.position.distanceTo(root.parent.position))
   over=Math.hypot(x,y*(alternative ? .95 : 1.44))<r*1.23
   if(alternative&&over&&!still){
    const cursor=uniforms.cursor.value
    const k=1-Math.exp(-dt*7)
    cursor.x+=(x/r-cursor.x)*k
    cursor.y+=(-y/r-cursor.y)*k
   }
  }else over=false
  const heat=uniforms.heat
  heat.value+=((over||focused>=0||travel>0?1:0)-heat.value)*(1-Math.exp(-dt*4.8))
  if(!still)uniforms.flow.value+=dt*(1+heat.value*(alternative ? .53 : 1.38)+boost*2.9)
  uniforms.clock.value=time;uniforms.flight.value=travel
  const referenceRadius=innerHeight*(innerWidth<=innerHeight?.134:Math.min(.31,innerWidth/innerHeight*.165))
  const countScale=Math.sqrt(94000/budget)
  uniforms.density.value=canvas.width/innerWidth*Math.max(.62,Math.min(1.66,referenceRadius*countScale/212))
  uniforms.scalePx.value=root.parent.scale.x/(Math.tan(Math.PI/9)*(innerWidth<=innerHeight?.268:Math.min(.62,innerWidth/innerHeight*.33)))
  const pulse=Math.exp(-(((travel-.264)*12)**2)),fade=1-Math.min(1,Math.max(0,(travel-.29)/.15))
  core.gain.value=(1.01+.1*Math.sin(time*1.5)+pulse*.95)*fade
  core.scale.setScalar(1+.48*pulse)
  sun.gain.value=1.1*fade
  sun.scale.setScalar(Math.max(.001,fade)*(1+.035*Math.sin(time)))
  nodes.forEach(({star,button},i)=>{
   star.position.copy(sites[i]);star.position.z+=.044*Math.sin(time*.48+i)
   star.gain.value=((i===0?2.15:1.56)+.18*Math.sin(time*1.7+i)+(focused===i?1.5:0)+pulse*2)*fade
   if(!active)return
   star.getWorldPosition(projected).project(camera)
   button.style.transform='translate3d('+((projected.x+1)*innerWidth/2)+'px,'+((1-projected.y)*innerHeight/2)+'px,0) translate(-50%,-50%)'
  })
 }
 const canvas=document.querySelector('canvas')
 return {root,overlay,tick,get awake(){return uniforms.heat.value}}
}
