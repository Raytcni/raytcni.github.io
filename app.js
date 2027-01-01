const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const chapters=[
 ['home','Carnegie Mellon University','Raymond <em>Ni</em>','MS in Materials Science &amp; MS in ETIM<span class="roles"><span>Product Development</span><span>Materials Science</span><span>Technical Program Management</span></span><span class="mission">I build and test wearable prototypes, from sweat sensors to a golf swing tracker I’m developing.</span><span class="seeking">Seeking Summer 2027 internships</span>'],
 ['tryp','Project 01 &nbsp; / &nbsp; Waterloo capstone','TrypSens','I led sensor development for a handheld reader. Our lab tests showed a visible reaction, but the gel didn’t trigger it reliably.','Click the model'],
 ['swing','Project 02 &nbsp; / &nbsp; Ongoing','Swing<em>Sense</em>','I’m building a sensor that clips onto my golf glove so I can compare the rhythm of one swing with the next.','Click the model'],
 ['myant','Project 03 &nbsp; / &nbsp; Myant X','Wearable <em>sweat sensor</em>','At Myant X, I tested gels that collect sweat without a pump. Our changes made the material 10% more durable.','Click the model'],
 ['stackatlas','Project 04 &nbsp; / &nbsp; Research software','Stack <em>Atlas</em>','I mapped 421 links between AI hardware suppliers and their customers. Each link takes you back to its source.','Click the model'],
 ['career','Industry & research','My <em>career</em>','','Click the DNA strand'],
 ['about','Canada &nbsp; / &nbsp; Pittsburgh','About <em>me</em>','Hi there! I’m Raymond, a Waterloo nanotech grad studying at Carnegie Mellon. Outside of engineering, you’ll find me on the golf course or cheering on Arsenal.','Open me'],
 ['contact','Pittsburgh, PA','Let’s <em>talk</em>','<span class="availability">I’m looking for Summer 2027 internships in Materials Science R&amp;D, product development and technical program management.</span><a href="mailto:raymondn@andrew.cmu.edu">raymondn@andrew.cmu.edu ↗</a>','']
]
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let paused=reduced.matches,current=0,progress=0
function callout(label){
 const touch=label.replace('Click','Tap')
 return `<span class="callout" aria-hidden="true">
  <svg viewBox="0 0 86 54" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
   <path d="M82 42C59 52 35 45 38 32C41 19 60 29 50 38C39 49 12 34 6 5M4 21Q4 12 6 5Q11 11 20 15"/>
  </svg><span class="cue-label">${label}</span>${touch===label?'':'<span class="cue-touch">'+touch+'</span>'}
 </span>`
}
$('main').innerHTML=chapters.map(([id,label,title,text,cue],i)=>{
 let action=''
 if(id==='home')action='<button id="explore" class="action">Explore projects &nbsp; ↗</button>'
 else if(id==='contact')action='<a class="action" href="https://www.linkedin.com/in/raymond-ni03/">LinkedIn ↗</a>'
 else if(id!=='about'){
  const name=id==='career'?'View experience':'Explore '+title.replace(/<[^>]+>/g,'')+' project'
  action=`<button class="model-target" type="button" aria-label="${name}">${callout(cue)}<span class="static-label">${name} ↗</span></button>`
 }
 return `<section id="${id}"><div class="copy"><small>${label}</small><h1>${title}<span class="period">.</span></h1>${text?'<p>'+text+'</p>':''}${action}</div></section>`
}).join('')
let boxes=[...all('.copy')]
const symbols=[
 'M2 9 12 4 22 9 12 14Z M6 11v6q6 5 12 0v-6M22 9v7',
 'M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10M11 12h.2M13 18h.2',
 'M5 21h14M9 21V3l11 4-11 4M19 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 'M12 2C10 6 4 11 5 15a7 7 0 0 0 14 0C20 11 14 6 12 2ZM8.5 15q0 3 3 3',
 'M2 7 12 2 22 7 12 12ZM2 12l10 5 10-5M2 17l10 5 10-5',
 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 4 20 0M12 13v3',
 'M2 19 10 5 15 13 18 9 23 19ZM7 10l3 2 2-2M19 4a1.5 1.5 0 1 0 0 .01',
 'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
]
const tones=['#b8daff','#ffcc9c','#c1f891','#98ecdd','#d6bbff','#88e6e1','#add4ff','#ffd2a6']
function decorate(el,i){
 el.style.setProperty('--accent',tones[i])
 el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+symbols[i]+'"/></svg>')
}
const segmenter=window.Intl?.Segmenter?new Intl.Segmenter('en',{granularity:'grapheme'}):null
boxes.forEach((b,i)=>{
 decorate(b.querySelector('small'),i)
 b.style.setProperty('--accent',tones[i])
})

const interests=[
 ['Golf','I picked up golf last summer. Trying to repeat a good swing inspired SwingSense.','#a8e8b9','<path d="M8 30h24M16 30V6l15 5-15 6"/><circle cx="26" cy="27" r="3" fill="currentColor"/>'],
 ['Arsenal','On Premier League weekends, I’m cheering for Arsenal.','#ff9797','<path d="M18 32V10h17v22M3 32h35M23 10v22m6-22v22M18 17h17M18 24h17"/><circle cx="9" cy="27" r="4" fill="currentColor"/>'],
 ['Fitness','I like making time for a workout between classes and projects.','#a8cfff','<path d="M4 15v10m4-14v18m4-15v12m16-12v12m4-15v18m4-14v10M12 20h16" stroke-width="3.2"/>'],
 ['Singing','I sang in my high school choir and still love to sing.','#d6b7ff','<rect x="14" y="4" width="12" height="20" rx="6"/><path d="M9 18a11 11 0 0 0 22 0M20 29v6m-6 0h12M14 12h5m-5 5h5"/><path class="wave" d="M3 11v10M7 8v6m26-6v6m4-3v10"/>']
]
function addInterests(){
 const p=$('.journal-hobbies')
 const area=document.createElement('div')
 area.className='interests'
 area.innerHTML=interests.map(([label,description,color,art],i)=>'<button style="--ink:'+color+'" aria-pressed="'+(i===0)+'"><svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+art+'</svg>'+label+'</button>').join('')+'<div aria-live="polite">'+interests[0][1]+'</div>'
 p.replaceWith(area)
 const buttons=area.querySelectorAll('button'),caption=area.querySelector('div')
 buttons.forEach((b,i)=>b.onpointerenter=e=>{if(e.pointerType==="mouse")animateInterest(b,i)})
 buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
 caption.textContent=interests[i][1]
 if(!paused){
 animateInterest(b,i);reveal(caption)

 }
 })
}
function careerMarks(){
 const logos=['myant-logo.webp','kpm.png','waterloo.png','waterloo.png','uwnrg.png','waterloo.png']
 all('#details article').forEach((el,i)=>{
 const mark=document.createElement('img')
 mark.className='careerLogo';mark.src=logos[i];mark.alt=''
 el.prepend(mark)
 })
}

function openStory(id,origin){
 if(id==='about')return openJournal()
 const d=$('dialog'),switching=d.open
 const box=!switching&&(origin||$('#'+id+' button')).getBoundingClientRect()
 d.release?.()
 $('#details').innerHTML=pages[id]
 $('.back')?.remove()

 if(id==='career')careerMarks()
 d.dataset.story=id
 const chapter=chapters.findIndex(ch=>ch[0]===id)
 decorate($('.eyebrow'),chapter)
 d.style.setProperty('--accent',tones[chapter])
 $('#details h1').id='detailTitle'
 const story=$('.story')
 if(story||id==='career'){
 const wrap=story||$('#details')
 const intro=document.createElement('div'),body=document.createElement('div')
 intro.className='intro';body.className='reading'
 intro.append(wrap.querySelector('.eyebrow'),wrap.querySelector('h1'))
 if(story){
 intro.append($('.lead'))
 if(id==='swing'){
 intro.append($('.cad'))
 intro.insertAdjacentHTML('beforeend','<a class="fullCad" target="_blank" rel="noopener" href="swingsense-concept.png">Open full-size concept render ↗</a>')
 }else for(let item of all('.pair,video,.tour,.story>.gallery:not(.dark)'))intro.append(item)
 const labels=['The challenge','My role','How it worked','What we learned']
 if(id!=='swing')all('.stage').forEach((h,i)=>h.lastChild.textContent=labels[i])
 }else{
 intro.insertAdjacentHTML('beforeend','<nav><button data-go="article">Industry & research ↓</button><button data-go=".community">Student design teams ↓</button></nav>')
 intro.querySelectorAll('button').forEach(b=>b.onclick=()=>$(b.dataset.go).scrollIntoView({behavior:paused?'instant':'smooth'}))
 }
 body.append(...wrap.children);wrap.append(intro,body)
 }
 if(!switching)d.showModal()
 $('#close').focus({preventScroll:true})
 d.scrollTop=0
 if(id==='swing'){
 const preview=$('.dashboardPreview')
 const observer=new ResizeObserver(()=>preview.style.setProperty('--previewScale',preview.clientWidth/1200))
 observer.observe(preview);d.release=()=>{observer.disconnect();d.release=null}

 }
 if(switching){
  d.style.transformOrigin='center'
  reveal($('#details'))
 }else if(!paused){
 const rect=d.getBoundingClientRect()
 d.style.transformOrigin=(box.left+box.width/2-rect.left)+'px '+(box.top+box.height/2-rect.top)+'px'
 d.animate([{opacity:0,transform:'scale(.38)',borderRadius:'80px'},{opacity:1,transform:'scale(1)'}],{duration:540,easing:'cubic-bezier(.16,1,.3,1)'})
 ;[...all('.intro>*,.reading>*')].forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:480,delay:90+Math.min(i,7)*42,fill:'backwards',easing:'ease-out'}))
 }
 all('.gallery').forEach(g=>g.dataset.labels.split(',').forEach((label,n)=>{
 let b=document.createElement('button');b.textContent=label;g.querySelector('div').append(b)
 b.onclick=()=>{let img=g.querySelector('img')
 if(!g.classList.contains('dark'))reveal(img)
 img.src=g.dataset.images.split(',')[n]
 img.alt=g.classList.contains('dark')?g.previousElementSibling.textContent+' · '+label:label
 if(img.closest('a'))img.closest('a').href=img.src
 if(g.classList.contains('cad')){
  const names=['concept render','glove model','drawing']
  img.alt=['Exploded concept render showing the sensor, clip, pad and glove','Sensor and strap on the back of the glove','Assembly drawing with a list of parts'][n]
  g.querySelector('a').href=img.src
  g.querySelector('a').setAttribute('aria-label','Open full-size '+names[n])
  $('.fullCad').href=img.src
  $('.fullCad').textContent='Open full-size '+names[n]+' ↗'
 }
 g.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn==b))}
 b.setAttribute('aria-pressed',!n)
 }))
 all('.gallery').forEach(addSwipes)
 enrich(id)
 readingProgress()
}
all('.model-target').forEach(b=>b.onclick=()=>openStory(b.closest('section').id,b))
function reveal(img){
 if(!paused)img.animate([{opacity:.2,transform:'translateY(8px) scale(.97)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'})
}
async function dismiss(){
 const d=$('dialog')
 if(!paused)await d.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.86)'}],{duration:230,easing:'ease-in'}).finished
 d.close()
}
$('#close').onclick=dismiss
$('dialog').oncancel=e=>{e.preventDefault();dismiss()}
$('dialog').onclick=e=>{
 if(e.target!==e.currentTarget||!e.detail)return
 const r=e.currentTarget.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
}
reduced.onchange=()=>paused=reduced.matches
$('dialog').onclose=()=>{
 const d=$('dialog')
 if(d.open)return
 d.release?.()
 $('#details').replaceChildren()
}
const clamp=x=>Math.max(0,Math.min(x,1))
let target=0,raf=0
function update(){
 let raw=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))* (chapters.length-1)
 let k=Math.floor(raw),u=clamp((raw-k-.15)/.70)
 target=reduced.matches?Math.round(raw):k+u*u*(3-2*u)
 if(!raf)paint()
}
let lastPaint=0
function paint(now=performance.now()){
 const elapsed=raf?Math.min(48,now-lastPaint):1000/60
 lastPaint=now
 let diff=target-progress
 progress+=reduced.matches||Math.abs(diff)<.001?diff:diff*(1-Math.exp(-elapsed*.014))
 raf=progress===target?0:requestAnimationFrame(paint)
 current=Math.round(progress)
 boxes.forEach((el,i)=>{
 let a=progress-i,alpha=clamp(1-2.3*Math.abs(a))
 el.style.opacity=alpha
 // Also trigger the visibility rule on phones without native inert support.
 el.toggleAttribute('inert',alpha<.25)
 el.style.transform='translate3d('+((i%2?1:-1)*a*24)+'vw,'+(-a*18)+'vh,0)'
 })

 positionTimeline()
 $('#down').href='#'+chapters[(current+1)%chapters.length][0]
 const hint=current==chapters.length-1?'↑   Back to top':current?'↓   Continue':'↓   Scroll to explore'
 if($('#down').textContent!==hint)$('#down').textContent=hint
}


const timeline=$('#timeline')
const names=['Home','TrypSens','SwingSense','Sweat sensor','Stack Atlas','My career','About me','Get in touch']
// The timeline groups all four project chapters under one disclosure.
const projectTitles=['TrypSens','SwingSense','Wearable sweat sensor','Stack Atlas']
const navIndex=i=>i<1?0:i<=4?1:i-3
const sectionLink=(i,label)=>'<a class="stop" href="#'+chapters[i][0]+'" style="--glow:'+tones[i]+'"><span>'+label+'</span></a>'
timeline.innerHTML='<div class="stops"><div class="rail"><i></i></div>'+
 sectionLink(0,'Home')+
 '<button class="stop" type="button" aria-expanded="false" aria-controls="project-list" id="projects-toggle"><span>Projects</span></button>'+
 '<div id="project-list" hidden>'+projectTitles.map((title,j)=>
 '<a href="#'+chapters[j+1][0]+'" style="--glow:'+tones[j+1]+'"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[j+1]+'"/></svg><span>'+title+'</span></a>').join('')+'</div>'+
 sectionLink(5,'Career')+sectionLink(6,'About')+sectionLink(7,'Contact')+'</div>'
const stops=[...timeline.querySelectorAll('a')]
const highlights=[...timeline.querySelectorAll('.stop')]
const projectToggle=$('#projects-toggle'),projectList=$('#project-list')
const overview=document.createElement('button')
overview.textContent='View all projects ↗'
projectList.append(overview)
overview.onclick=()=>{closeProjects(true);showCollection(projectToggle)}
const projectLinks=[...projectList.children]
let projectOrigin=null,projectAction=null
function closeProjects(restore=false){
 if(projectList.hidden)return
 projectList.hidden=true
 projectToggle.setAttribute('aria-expanded','false')
 projectOrigin.setAttribute('aria-expanded','false')
 if(restore)projectOrigin.focus({preventScroll:true})
 projectOrigin=null;projectAction=null
}
function openProjects(origin,action=null,focus=false){
 const same=projectOrigin===origin
 closeProjects()
 if(same)return
 projectOrigin=origin;projectAction=action
 projectList.hidden=false
 origin.setAttribute('aria-expanded','true')
 projectToggle.setAttribute('aria-expanded','true')
 if(focus)projectLinks[current>=1&&current<=4?current-1:0].focus({preventScroll:true})
}
projectToggle.onclick=e=>openProjects(projectToggle,null,e.detail===0)
projectList.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const action=projectAction
 closeProjects(true)
 if(action){e.preventDefault();action(stops.indexOf(link))}
})
document.addEventListener('pointerdown',e=>{
 if(!projectList.contains(e.target)&&!projectOrigin?.contains(e.target)&&!projectToggle.contains(e.target))closeProjects()
})
document.addEventListener('focusin',e=>{
 if(!projectList.contains(e.target)&&e.target!==projectOrigin&&e.target!==projectToggle)closeProjects()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!projectList.hidden){e.preventDefault();closeProjects(true);return}
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 if(e.target!==projectToggle&&!projectList.contains(e.target))return
 e.preventDefault()
 if(projectList.hidden)openProjects(projectToggle)
 const dir=e.key==='ArrowDown'?1:-1
 const i=projectLinks.indexOf(e.target)
 projectLinks[i<0?(dir>0?0:4):(i+dir+5)%5].focus({preventScroll:true})
})
let active=-1
function positionTimeline(){
 const k=Math.floor(progress),p=progress-k
 const shown=navIndex(k)*(1-p)+navIndex(k+1)*p
 timeline.querySelector('i').style.transform='scaleX('+shown/4+')'
 if(active===current)return
 active=current
 closeProjects()
 projectToggle.style.setProperty('--glow',tones[navIndex(current)===1?current:1])
 highlights.forEach((a,i)=>{
  a.classList.toggle('passed',i<navIndex(current))
  if(i===navIndex(current))a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
 projectLinks.forEach((link,i)=>{
  if(i<4&&i+1===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
}
addEventListener('scroll',update,{passive:true})
// A browser can finish an in-flight smooth scroll using the old viewport height.
let viewWidth=innerWidth,resizeTimer,requestedStop=null,realign=null
// Keep the shareable URL in sync without creating a history entry per swipe.
let hashTimer
function syncSection(){
 clearTimeout(hashTimer)
 if(realign!==null || Math.abs(target-Math.round(target))>.02)return
 const hash='#'+chapters[Math.round(target)][0]
 if(location.hash!==hash)history.replaceState(history.state,'',hash)
 requestedStop=null
}
addEventListener('scroll',()=>{
 clearTimeout(hashTimer)
 hashTimer=setTimeout(syncSection,240)
},{passive:true})
function jumpToSection(index,animate){
 clearTimeout(hashTimer)
 if(raf)cancelAnimationFrame(raf)
 raf=0
 window.scrollTo({top:boxes[index].parentElement.offsetTop,behavior:'instant'})
 progress=target=index
 paint()
 if(animate&&!paused){
  for(const el of [boxes[index],$('canvas')]){
   el.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],
    {duration:420,easing:'cubic-bezier(.22,.7,.28,1)'})
  }
 }
}
function restoreSection(){
 const index=chapters.findIndex(c=>'#'+c[0]===location.hash)
 if(index>=0)jumpToSection(index,false)
}
// Restore the section by hash rather than replaying a pre-rotation scroll offset.
if('scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('popstate',restoreSection)
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]')
 if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const section=chapters.findIndex(c=>'#'+c[0]===link.hash)
 if(section<0)return
 requestedStop=section
 // Skip intervening chapters on long jumps. Adjacent links keep the camera arc.
 if(Math.abs(section-current)>1||paused){
  event.preventDefault()
  if(location.hash!==link.hash)history.pushState(null,'',link.hash)
  jumpToSection(section,true)
 }
})
for(const event of ['wheel','touchstart','pointerdown','keydown']){
 addEventListener(event,()=>{requestedStop=null;realign=null;clearTimeout(resizeTimer)},{passive:true})
}
function settleResize(){
 if(realign===null)return
 clearTimeout(resizeTimer)
 resizeTimer=setTimeout(()=>{
  const top=document.getElementById(chapters[realign][0]).offsetTop
  realign=null
  window.scrollTo({top,behavior:'instant'})
  update()
 },160)
}
addEventListener('scroll',settleResize,{passive:true})
addEventListener('resize',()=>{
 if(viewWidth!==innerWidth){
  viewWidth=innerWidth
  realign=requestedStop??realign??current
  settleResize()
 }
 update()
})
if(location.hash)restoreSection()
update()
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||$('dialog').open)return
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 const n=e.key==='Home'?0:e.key==='End'?stops.length-1:current+(e.key==='ArrowRight'?1:-1)
 if(stops[n]){
 closeProjects()
 if(timeline.contains(e.target))highlights[navIndex(n)].focus({preventScroll:true})
 stops[n].click()
 }
})
function readingProgress(){
 const d=$('dialog')
 const total=d.scrollHeight-d.clientHeight
 $('#readProgress').style.transform='scaleX('+(total>1?clamp(d.scrollTop/total):0)+')'
}
$('dialog').addEventListener('scroll',readingProgress,{passive:true})
new ResizeObserver(readingProgress).observe($('#details'))
function addSwipes(g){
 let start
 const surface=g.querySelector('figure')||g
 surface.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('input,label,button')?e.touches[0]:null},{passive:true})
 surface.addEventListener('touchcancel',()=>{start=null},{passive:true})
 surface.addEventListener('touchend',e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.6)return
 const options=[...g.querySelectorAll('button[aria-pressed]')]
 const i=options.findIndex(b=>b.getAttribute('aria-pressed')==='true')
 options[(i+(dx<0?1:-1)+options.length)%options.length].click()
 },{passive:true})
}

// Delegate to the active label so newly opened stories and journal pages work too.
// Measure the resting positions once per visit. Lift never feeds back into hit testing.
function trackLetters(){
 const selector='h1,h2,h3,.copy small,.copy p,.callout,.static-label,a,button:not(.model-target,.floating-folder,.print),.leaf-back figure,summary,dialog p'
 const runs=new WeakMap()
 let active=null,x=0,y=0,frame=0
 function prepare(host){
  const saved=runs.get(host)
  if(saved){clearTimeout(saved.timeout);return saved}
  const walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT)
  const nodes=[],segments=[],glyphs=[]
  while(walker.nextNode()){
   const node=walker.currentNode
   if(!node.data.trim()||node.parentElement.closest('svg,output,script,style,.jacket,input'))continue
   if(node.parentElement.closest(selector)===host)nodes.push(node)
  }
  for(const node of nodes){
   const wrap=document.createElement('wave-run')
   const chars=segmenter?Array.from(segmenter.segment(node.data),s=>s.segment):Array.from(node.data)
   for(const char of chars){
    if(!char.trim()){wrap.append(char);continue}
    const el=document.createElement('wave-char')
    el.textContent=char
    glyphs.push(el)
    wrap.append(el)
   }
   node.replaceWith(wrap)
   segments.push({wrap,node})
  }
  const box=host.getBoundingClientRect(),letters=[]
  const roleBox=host.querySelector('.roles')?.getBoundingClientRect()
  for(const el of glyphs){
   const r=el.getBoundingClientRect()
   const row=roleBox&&el.closest('.roles')?roleBox:r
   if(r.width)letters.push({el,x:r.left+r.width/2-box.left,y:row.top+row.height/2-box.top,h:r.height,w:0})
  }
  const steer=host.matches('.stop,header>a,.tiles button,.leaf-back figure,.interests button')
  const state={host,letters,segments,steer}
  runs.set(host,state)
  return state
 }
 function release(){
  if(!active)return
  const state=active
  active=null
  if(state.steer){
   state.host.style.removeProperty('--aim-x')
   state.host.style.removeProperty('--aim-y')
  }
  for(const letter of state.letters){
   letter.el.style.removeProperty('--wave')
   letter.w=0
  }
  state.timeout=setTimeout(()=>{
   for(const {wrap,node} of state.segments)wrap.replaceWith(node)
   runs.delete(state.host)
  },240)
 }
 function paintWave(){
  frame=0
  if(!active)return
  const box=active.host.getBoundingClientRect()
  if(active.steer&&box.width&&box.height){
   active.host.style.setProperty('--aim-x',2*(x-box.left)/box.width-1)
   active.host.style.setProperty('--aim-y',1-2*(y-box.top)/box.height)
  }
  for(const letter of active.letters){
   const dx=(x-box.left-letter.x)/Math.max(33,letter.h*1.38)
   const dy=(y-box.top-letter.y)/Math.max(21,letter.h*.92)
   const weight=Math.round(100*Math.max(0,1-dx*dx-dy*dy)**2)/100
   if(weight===letter.w)continue
   letter.w=weight
   letter.el.style.setProperty('--wave',weight)
  }
 }
 document.addEventListener('pointermove',e=>{
  if(paused||e.pointerType==='touch'||e.buttons)return release()
  const host=e.target.closest(selector)
  if(!host)return release()
  if(host!==active?.host){
   release()
   active=prepare(host)
  }
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(paintWave)
 },{passive:true})
 document.addEventListener('pointerout',e=>{
  if(active&&!active.host.contains(e.relatedTarget))release()
 })
 document.addEventListener('scroll',release,true)
 for(const event of ['blur','resize','pointercancel','pointerdown'])window.addEventListener(event,release)
 reduced.addEventListener('change',release)
}
trackLetters()
