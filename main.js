const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{if(nav.classList.contains('open'))menu.click()};
document.querySelectorAll('[data-open]').forEach(btn=>{
 const modal=document.getElementById(btn.dataset.open);
 btn.onclick=()=>{modal.showModal();modal.scrollTop=0};
 modal.querySelector('.close').onclick=()=>modal.close();
 modal.setAttribute('closedby','any');
});
document.querySelectorAll('.gallery').forEach(g=>{
 const img=g.querySelector('img'),images=g.dataset.images.split(','),alt=img.alt;
 g.dataset.labels.split(',').forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===0);
 b.onclick=()=>{img.src=images[i];img.alt=alt.replace(' baseline','').split(' at ')[0]+' — '+label;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
 g.querySelector('div').append(b)
 });
});
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let w,h,phase=0,frame;
function draw(){
 ctx.clearRect(0,0,w,h);
 const mobile=innerWidth<=800,cols=mobile?120:186,rows=mobile?59:96;
 for(let j=0;j<rows;j++){
 const v=j/rows;
 ctx.fillStyle='hsl('+(217+13*v)+' 96% '+(45+25*v)+'%)';
 ctx.beginPath();
 for(let i=0;i<=cols;i++){
 const u=i/cols, x=u+.085*Math.sin(v*4+u*5+phase)*Math.sin(u*Math.PI);
 const y=.50+.18*Math.sin(6.9*u-2.9*v+.1+phase)+.125*Math.cos(8*u+v*3.8+phase)+.36*(v-.5);
 const r=Math.min(1,u*4)*(.62+1.13*(.5+.5*Math.cos(7*u-4*v)))*(mobile?.74:1.03);
 const px=x*w,py=y*h;
 ctx.moveTo(px+r,py);ctx.arc(px,py,r,0,Math.PI*2);
 }
 ctx.globalAlpha=.78-.39*v;ctx.fill()
 }
}
new ResizeObserver(()=>{w=canvas.clientWidth;h=canvas.clientHeight;let d=Math.min(2,devicePixelRatio);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()}).observe(canvas);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let onscreen=false,lastTime=null,offset=0,target=0;
function animate(now){
 frame=requestAnimationFrame(animate);
 if(!w||!h)return;
 if(lastTime===null)lastTime=now;
 const dt=now-lastTime;
 if(dt<32)return;
 lastTime=now;
 offset-=Math.min(dt,100)*.0004;
 phase=offset+target+(phase-offset-target)*Math.exp(-dt/180);
 draw();
}
function syncMotion(){
 cancelAnimationFrame(frame);
 lastTime=null;
 if(onscreen&&!document.hidden&&!reducedMotion.matches)frame=requestAnimationFrame(animate);
}
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;syncMotion()}).observe(canvas);
document.addEventListener('visibilitychange',syncMotion);
reducedMotion.addEventListener('change',syncMotion);
canvas.onpointermove=e=>{if(e.pointerType==='mouse'&&h)target=.24*(e.offsetY/h-.5)};
canvas.onpointerleave=()=>{target=0};
