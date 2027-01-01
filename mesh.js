import * as T from './three.js'

// A closed, twisted sleeve of silk and a transverse ripple share one field.
// UVs move with the fabric, keeping every strand attached as it folds.
const vertexShader=`
uniform float clock,flow,heat,flight,density,scalePx;
uniform vec3 sites[4];
uniform vec2 cursor;
uniform int selected;
attribute vec4 grain;
varying vec3 tint;
varying float alpha;
varying vec2 direction;
varying float rush;
const float tau=6.2831853;
void main(){
 float u=position.x,v=position.y;
 float t=flow*.31, glow=0., opacity=1.;
 vec3 p;
 if(position.z<.5){
  float y=v*2.-1.;
  float neck=y-.33-.105*sin(t*1.1);
  float bulb=exp(-8.*(y+.07)*(y+.07));
  float a=tau*u+1.72*y+.66*sin(4.1*y-t*.9)+t*.44;
  float flare=smoothstep(.48,1.,y)*.57;
  float r=.195+.34*bulb+.26*smoothstep(.55,.96,-y)+flare;
  r+=.048*sin(y*11.+t)+.035*cos(y*8.-2.*a-t);
  r*=1.+.21*sin(3.*a+4.*y+t)+.108*cos(5.*a-3.*y-t*.83)+.036*sin(9.*a+t);
  p.x=r*cos(a)+.175*sin(4.6*neck+t*.73)-.11*y;
  p.y=1.115*y+r*(.22*sin(a)+.16*sin(a*2.+y*4.-t*.73)+.054*cos(5.*a+2.*t));
  p.z=r*.8*sin(a)+.1*cos(y*5.+t*.6);
  float crest=sin(a*2.+5.7*y+t*.71);
  glow=.5+.5*cos(3.*a-y*6.+t);
  opacity=(.56+.44*smoothstep(-.25,.26,p.z))*(.6+.52*glow);
  opacity*=smoothstep(-1.,-.71,y)*(1.-smoothstep(.83,1.,y));
  opacity*=1.-.71*smoothstep(.1,.78,-y);
  opacity*=.55+.45*smoothstep(-1.,-.35,crest);
 }else{
  float x=2.*u-1.,z=v*2.-1.;
  float phase=x*4.4+t*.74+z*1.94;
  float ripple=sin(phase)*.18+.078*cos(x*7.8-z*3.6-t*.84);
  p.x=x*1.21+.105*sin(z*3.4+t+.88*x);
  p.y=.09*x-.125+.27*z+ripple+.076*sin(phase*1.6-z*4.);
  p.z=.53*z+.12*cos(phase);
  glow=.5+.5*sin(z*6.3+t+.86*x);
  opacity=(1.-smoothstep(.69,1.,abs(x)))*(1.-smoothstep(.77,1.,abs(z)))*(.59+.53*glow);
 }
 float surge=smoothstep(.04,.25,flight)*(1.-smoothstep(.26,.43,flight));
 rush=smoothstep(.235,.57,flight);
 float nearNode=1.;
 for(int i=0;i<4;i++){
  float d=length(p.xy-sites[i].xy);
  nearNode=min(nearNode,smoothstep(.03,.225,d));
 }
 float shade=smoothstep(-.6,.76,p.y+.15*sin(5.*p.x+t));
 tint=mix(vec3(.51,.59,1.),vec3(.83,.93,1.),shade);
 tint=mix(tint,vec3(.89,.82,1.),glow*.42);
 vec2 delta=p.xy-cursor;
 float nearby=heat*exp(-dot(delta,delta)*7.);
 p.xy+=delta*(.39*nearby);
 p.z+=.24*nearby;
 p.xy*=1.+.02*sin(clock*.69)+.034*heat;
 tint=mix(tint,vec3(1.),.27+.35*nearby+.32*surge);
 #ifdef THREAD
  alpha=opacity*(.21+.215*glow)*(1.+.5*nearby);
  if(position.z>.5)alpha*=.39;
  alpha*=1.-smoothstep(.09,.32,flight);
 #else
  float loose=grain.w*grain.w;
  float foam=pow(loose,3.);
  vec3 turbulence=vec3(sin(4.*p.y+t+grain.x),cos(6.*p.x-t+grain.y),sin(5.*p.y+t+grain.z));
  float spread=.00065+.006*loose+foam*(.079+.127*(1.-shade));
  p+=spread*(grain.xyz+.5*turbulence);
  p.xy+=foam*.097*vec2(sin(t*2.+6.*p.y),cos(t+5.*p.x));
  float sparkle=.5+.5*sin(grain.y*39.+grain.z*16.+clock*1.92);
  float glint=pow(sparkle,9.);
  float mass=1.+.51*glint+.43*loose;
  tint=mix(tint,vec3(.32,.83,1.),foam*.48*(1.-shade));
  alpha=opacity*(.36+.48*glint+.15*loose)*(1.+.54*nearby);
  if(selected>=0){
   vec3 dst=sites[selected];
   p=mix(p,dst+.065*grain.xyz,surge*smoothstep(.17,.95,grain.w)*.87);
  }
  p.xy+=normalize(p.xy+vec2(.0001))*rush*.53;
  p.z*=1.-.76*rush;
 #endif
 alpha*=mix(.42,1.,nearNode)*(1.-smoothstep(.26,.515,flight));
 vec4 eye=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eye;
 #ifndef THREAD
  direction=normalize(eye.xy+vec2(.0001));
  float zoom=clamp(scalePx/max(.04,-eye.z),.3,2.2);
  gl_PointSize=clamp(density*1.29*mass*zoom*(1.+rush*5.),1.,24.);
  if(grain.w<rush*.82)gl_Position=vec4(2.,2.,2.,1.);
 #endif
}`
const fragmentShader=`
varying vec3 tint;
varying float alpha,rush;
varying vec2 direction;
void main(){
 float a=alpha;
 #ifndef THREAD
  vec2 uv=gl_PointCoord*2.-1.;
  uv.y=-uv.y;
  float crossAxis=dot(uv,vec2(-direction.y,direction.x));
  float r=dot(uv,uv)+crossAxis*crossAxis*rush*16.;
  if(r>1.)discard;
  a*=exp(-4.*r)+.08*exp(-1.5*r);
 #endif
 gl_FragColor=vec4(tint,a);
}`

export function meshField(root,uniforms){
 const material=defines=>new T.ShaderMaterial({
  uniforms,defines,vertexShader,fragmentShader,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const geometry=coords=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  return geo
 }
 const add=obj=>{obj.frustumCulled=false;root.add(obj)}
 const mobile=innerWidth<610
 // Interleave both surfaces so adaptive point budgets preserve the silhouette.
 const count=mobile?46000:94000
 const pos=new Float32Array(count*3),grain=new Float32Array(count*4)
 let state=912
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<count;i++){
  // A coprime stride visits the lattice without repeated or clumped samples.
  const layer=i%3===2?1:0
  const cols=layer?224:320,rows=layer?144:200
  const sample=((layer?Math.floor(i/3):i-Math.floor(i/3))*7919)%(cols*rows)
  pos[3*i]=(sample%cols+.03*rand())/cols
  pos[3*i+1]=(Math.floor(sample/cols)+.03*rand())/rows
  pos[3*i+2]=layer
  for(let k=0;k<3;k++)grain[4*i+k]=(rand()+rand()+rand()-1.5)*2
  grain[4*i+3]=rand()
 }
 const geo=geometry(pos)
 geo.setAttribute('grain',new T.BufferAttribute(grain,4))
 add(new T.Points(geo,material({})))
 // Index the woven surface once. Both line directions reuse the same vertices.
 const grid=[],indices=[]
 function weave(cols,rows,layer){
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const n=grid.length/3
   grid.push(i/cols,j/rows,layer)
   if(i>0)indices.push(n-1,n)
   if(j>0&&i<cols&&i%(layer?5:2)===0)indices.push(n-cols-1,n)
  }
 }
 weave(mobile?96:160,mobile?86:132,0)
 weave(100,mobile?27:48,1)
 const threads=geometry(grid)
 threads.setIndex(indices)
 add(new T.LineSegments(threads,material({THREAD:1})))
 return {count,geo}
}
