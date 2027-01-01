import * as T from './three.js'

// A shared deformation keeps the luminous rails, rungs and drifting dust in phase.
const deform=`
uniform float time;
varying float power,depth,level;
vec3 projectHelix(vec3 p){
 float u=p.y/4.08+.5;
 float sweep=time*.94;
 float front=.5-.5*cos(sweep);
 float wake=.5-.5*cos(sweep-.27);
 float echo=.5-.5*cos(sweep-.51);
 float d=u-front;
 float peak=exp(-d*d*155.);
 float swell=peak-.19*exp(-pow(abs(u-wake)*9.,2.))+.18*exp(-pow(abs(u-echo)*10.,2.));
 power=peak+.28*exp(-pow(abs(u-wake)*14.,2.));
 float angle=12.35*u+.32*swell+.075*sin(u*8.-time*1.14);
 p.xz*=1.+.29*swell;
 p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
 p.x+=.105*sin(u*6.28+time*.92)+.088*swell;
 vec3 v=(modelViewMatrix*vec4(p,1.)).xyz;
 depth=clamp(.55+.65*(v.z-modelViewMatrix[3].z),.12,1.);
 level=u;
 return v;
}`
const shade=`
varying float power,depth,level;
uniform float time;
vec3 hue(float strand){
 vec3 base=mix(vec3(.21,.68,1.),vec3(.49,.32,1.),strand);
 return mix(base,vec3(.52,1.,.98),min(1.,.78*power+.12*depth));
}`
export function hologram(root){
 const clock={value:0}
 const options={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
 // Two continuous glass ribbons with defined edges and a soft falloff.
 const strips=[],attributes=[],indices=[]
 function strip(n,sample){
  const start=strips.length/3
  for(let i=0;i<=n;i++){
   for(const sign of [-1,1]){
    const [x,y,z,half,color,kind]=sample(i/n)
    strips.push(x,y,z);attributes.push(sign,half,color,kind)
   }
   const a=start+i*2
   if(i<n)indices.push(a,a+1,a+2,a+2,a+1,a+3)
  }
 }
 for(const side of [-1,1]){
  strip(340,u=>[side*.69,(u-.5)*4.08,0,.161,side<0?0:1,0])
  strip(340,u=>[side*.791,(u-.5)*4.08,0,.029,side<0?0:1,2])
 }
 for(let k=0;k<=32;k++)strip(14,u=>[(2*u-1)*.69,(k/32-.5)*4.08,0,.043,u,1])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(strips,3))
 geo.setAttribute('info',new T.Float32BufferAttribute(attributes,4))
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({...options,side:T.DoubleSide,uniforms:{time:clock},
 vertexShader:deform+`
 attribute vec4 info;
 varying vec3 band;
 void main(){
  band=info.xzw;
  vec3 p=projectHelix(position);
  vec2 normal=vec2(1.,0.);
  if(info.w==1.)normal=vec2(0.,1.);
  else{
   float a=level*12.35;
   vec3 tangent=mat3(modelViewMatrix)*vec3(-position.x*3.*sin(a),1.,position.x*3.*cos(a));
   normal=normalize(vec2(tangent.y,-tangent.x));
  }
  p.xy+=normal*info.x*info.y*(1.+.38*power)*length(modelViewMatrix[0].xyz);
  gl_Position=projectionMatrix*vec4(p,1.);
 }`,
 fragmentShader:shade+`
 varying vec3 band;
 void main(){
  float d=abs(band.x);
  float scan=.88+.12*sin(1370.*level-3.*time);
  float core=exp(-d*d*94.);
  float light=.17*exp(-d*d*3.8)+.46*exp(-d*d*21.)+.32*core;
  if(band.z==1.)light=.52*exp(-d*d*8.)+.06*(1.-d);
  if(band.z==2.)light=.6*exp(-d*d*11.);
  vec3 c=hue(band.y)+vec3(.37*core);
  gl_FragColor=vec4(c,light*scan*(.34+.64*depth+1.06*power));
 }`}))
 mesh.frustumCulled=false;root.add(mesh)
 const dust=[],random=[]
 for(let i=0;i<7800;i++){
  const r=Math.random(),side=i%2?1:-1
  dust.push(side*(.69+(Math.random()-.5)*(.11+.57*r*r)),(Math.random()-.5)*4.08,(Math.random()-.5)*.24)
  random.push(Math.random(),r)
 }
 const field=new T.BufferGeometry()
 field.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 field.setAttribute('grain',new T.Float32BufferAttribute(random,2))
 const dustMat=new T.ShaderMaterial({...options,uniforms:{time:clock,scale:{value:1}},
 vertexShader:deform+`
 attribute vec2 grain;
 uniform float scale;
 varying float sparkle;
 void main(){
  vec3 p=position;
  p.y+=.034*sin(6.28*grain.x+time*1.4);
  vec3 view=projectHelix(p);
  sparkle=.33+.67*grain.x;
  gl_PointSize=clamp(scale*(.75+sparkle+power)*length(modelViewMatrix[0].xyz)/max(.1,-view.z),1.,8.);
  gl_Position=projectionMatrix*vec4(view,1.);
 }`,
 fragmentShader:shade+`
 varying float sparkle;
 void main(){
  vec2 p=gl_PointCoord-.5;
  float alpha=exp(-dot(p,p)*15.)*sparkle*(.28+.4*depth+power);
  gl_FragColor=vec4(hue(.36),alpha);
 }`})
 const points=new T.Points(field,dustMat)
 points.frustumCulled=false;root.add(points)
 return (t,pixels)=>{clock.value=t;dustMat.uniforms.scale.value=pixels*.013}
}
