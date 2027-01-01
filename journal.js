// A leaf carries the current entry on its front and the next photo on its back.
const entries=[
 {
  title:'Hi, I’m <em>Raymond.</em>',tag:'Canada to Pittsburgh',
  image:'raymond.webp',alt:'Raymond wearing a black beanie',caption:'Pittsburgh, PA',
  text:`<p>I’m from Canada. I studied nanotechnology engineering at Waterloo, where I got hooked on the idea that a tiny change in a material could change how a whole product works.</p>
  <p>That curiosity brought me to Carnegie Mellon. I’m pursuing two master’s degrees here, in Materials Science and Engineering and in Engineering &amp; Technology Innovation Management.</p>`
 },
 {
  title:'One good <em>swing.</em>',tag:'How SwingSense began',
  image:'photo1.webp',alt:'Raymond on the golf course',caption:'On the fairway',
  text:`<p>I picked up golf last summer. Every so often I’d hit a shot that felt just right. Then I’d try to repeat it and have no idea what I’d done differently.</p>
  <p>That’s how SwingSense started. I’m building a little glove-mounted sensor to compare my timing from swing to swing. It’s also what draws me to product management. I like starting with a problem someone actually has.</p>
  <a href="#swing">See SwingSense <span>↗</span></a>`
 },
 {
  title:'Away from <em>the lab.</em>',tag:'A few favourites',
  image:'photo2.webp',alt:'Raymond overlooking a mountain valley',caption:'Above the valley',
  text:`<p>I like finding ways to let AI take care of repetitive tasks. That leaves a little more time for the things I love.</p>
  <div class="journal-hobbies"></div><a href="#contact">Get in touch <span>↗</span></a>`
 }
]
// Use the same jacket on the floating folder and the opening leaf.
const jacket=`<span class="jacket" aria-hidden="true">
 <img src="journal-cover.webp" decoding="sync" width="1800" height="2360" alt="">
 <span class="imprint"><strong>Journal 01</strong>Raymond Ni<br>Canada / Pittsburgh</span>
 <span class="imprint bottom">Personal notes</span>
 ${$('header svg').outerHTML}
</span>`
const folder=document.createElement('button')
folder.className='floating-folder'
folder.setAttribute('aria-label','Open Raymond’s journal')
folder.innerHTML=jacket+callout(chapters.find(ch=>ch[0]==='about')[4])+'<span class="static-label">Open me ↗</span>'
folder.onclick=openJournal
$('#about .copy').append(folder)
folder.onpointermove=e=>{
 if(paused||e.pointerType==='touch')return
 const box=folder.getBoundingClientRect()
 folder.style.setProperty('--tiltX',((.5-(e.clientY-box.top)/box.height)*15)+'deg')
 folder.style.setProperty('--tiltY',(((e.clientX-box.left)/box.width-.5)*20)+'deg')
}
function openJournal(){
 const dialog=$('dialog'),details=$('#details')
 if(dialog.open)return
 dialog.release?.()
 dialog.dataset.story='about'
 dialog.style.transformOrigin='center'
 // Capture the floating pose before the modal hides the original jacket.
 const from=folder.getBoundingClientRect()
 const sleeve=folder.querySelector('.jacket')
 const jacketStyle=getComputedStyle(sleeve)
 const tilt=jacketStyle.transform,hasCover=jacketStyle.display!=='none'&&sleeve.querySelector('img').naturalWidth>0
 const pose=getComputedStyle(folder).transform
 const matrix=pose==='none'?new DOMMatrix():new DOMMatrix(pose)
 const roll=Math.atan2(matrix.b,matrix.a)
 const cover='<div class="leaf-front cover" aria-hidden="true"></div>'
 const plate=e=>`<div class="leaf-back">
 <figure><button class="print" aria-label="Enlarge photo · ${e.alt}"><img src="${e.image}" alt="${e.alt}"></button><figcaption>${e.caption}</figcaption></figure>
 <div class="paperclip" aria-hidden="true"></div></div>`
 const entry=(e,i)=>`<div class="leaf-front paper">
 <div class="entry-tag">0${i+1} &nbsp; / &nbsp; ${e.tag}</div>
 <button class="print pocket-photo" aria-label="Enlarge photo · ${e.alt}"><img alt="${e.alt}" src="${e.image}"></button>
 <h2>${e.title}</h2>${e.text}
 <div class="folio" aria-hidden="true">✦</div></div>`
 details.innerHTML=`<h1 id="detailTitle">Raymond’s <em>space journal</em></h1>
 <div class="binding"><div class="book">${[...entries,null].map((e,i)=>`<div class="leaf">${i?entry(entries[i-1],i-1):cover}${e?plate(e):''}</div>`).join('')}</div></div>
 <div class="turns"><button aria-label="Previous entry">← <span>Previous</span></button>
 <div aria-live="polite" aria-atomic="true"></div>
 <button aria-label="Next entry"><span>Next</span> →</button></div>`
 addInterests()
 // Show the original, uncropped photograph outside the transformed leaves.
 const viewer=document.createElement('dialog')
 viewer.className='photo-viewer'
 viewer.innerHTML='<button aria-label="Close photo">×</button><img alt="">'
 details.append(viewer)
 viewer.onclick=()=>viewer.close()
 for(const print of details.querySelectorAll('.print')){
  print.onclick=()=>{
   const image=print.querySelector('img')
   viewer.querySelector('img').src=image.src
   viewer.querySelector('img').alt=image.alt
   viewer.setAttribute('aria-label',image.alt)
   viewer.showModal()
  }
 }
 const book=$('.book'),leaves=[...all('.leaf')], [prev,next]=all('.turns button')
 const status=$('.turns div')
 let index=-1
 const motions=new Set()
 function play(el,frames,options){
  const motion=el.animate(frames,options)
  motions.add(motion)
  motion.onfinish=()=>motions.delete(motion)
  return motion
 }
 function stopMotion(){
  for(const motion of motions){
   motion.onfinish=null
   motion.cancel()
  }
  motions.clear()
  dialog.classList.remove('unfolding')
  leaves[0].classList.remove('opening')
  if(!folder.contains(sleeve)){
   sleeve.style.removeProperty('width')
   folder.prepend(sleeve)
  }
 }
 function openCover(single){
  const lid=leaves[0]
  // Carry the painted cover into the dialog instead of loading a second copy.
  lid.querySelector('.cover').append(sleeve)
  dialog.classList.add('unfolding')
  lid.classList.add('opening')
  const page=leaves[1].getBoundingClientRect()
  // The sleeve is always the same aspect ratio, even when the reading
  // page is much taller or wider. Its left edge sits on the hinge.
  const width=Math.min(page.width*1.06,page.height*450/590*1.045)
  sleeve.style.width=width+'px'
  const scale=folder.offsetWidth/width
  // Align the spine with the 2.2% inset on the SVG cover.
  const dx=from.left+from.width/2-page.left-folder.offsetWidth*(.5-.022)
  const dy=from.top+from.height/2-page.top-page.height/2
  const x=single?Math.max(0,(page.width-width)/2):0
  const lift=single?260:300, swing=single?410:640
  const easing='cubic-bezier(.22,.68,.28,1)'
  // Translate only the cover, in one direction. The pages stay anchored.
  play(sleeve,[
   {transform:`rotate(${roll}rad) perspective(1050px) ${tilt==='none'?'rotateY(0deg)':tilt}`},
   {transform:'none'}
  ],{duration:lift,easing})
  const start=`translate(${dx}px,${dy}px) scale(${scale}) rotateY(0deg)`
  const raised=`translateX(${x}px) scale(1) rotateY(0deg)`
  const end=`translateX(${x}px) scale(1) rotateY(${single?-96:-180}deg)`
  const lidMotion=play(lid,[
   {transform:start,easing},
   {transform:raised,offset:lift/(lift+swing),easing:'cubic-bezier(.42,.06,.25,1)'},
   {transform:end}
  ],{duration:lift+swing,fill:'forwards'})
  lidMotion.onfinish=stopMotion
  // Reveal just the first sheet as the sleeve swings away. Never fade the
  // 3D leaf itself, since opacity would flatten its front and photo back.
  play(leaves[1].querySelector('.paper'),[
   {opacity:0,transform:'scale(.96)',clipPath:single?'inset(15% 0 round 12px)':'none'},
   {opacity:1,transform:'scale(1)',clipPath:single?'inset(0 round 6px)':'none'}
  ],{delay:lift+30,duration:single?320:345,fill:'backwards',easing:'ease-out'})
  for(const control of [$('#detailTitle'),$('.turns')]){
   play(control,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
    {delay:lift+110,duration:260,fill:'backwards',easing:'ease-out'})
  }
 }
 function turn(to){
  if(to===index||to<0||to>=entries.length)return
  const opening=index<0,moving=leaves[Math.max(index,to)]
  stopMotion()
  const single=layout.matches
  const forward=to>index
  index=to
  leaves.forEach((leaf,n)=>{
   leaf.classList.toggle('current-entry',n===index+1)
   leaf.classList.toggle('turned',n<=index)
   leaf.style.zIndex=leaf===moving?10:n<=index?n+1:leaves.length-n
   for(const [side,face] of [...leaf.children].entries()){
    face.inert=n!==(side?index:index+1)
    face.setAttribute('aria-hidden',String(face.inert))
   }
  })
  const page=leaves[index+1]
  page.querySelector('.paper').scrollTop=0
  if(opening){
   if(!paused&&folder.offsetWidth&&hasCover)openCover(single)
  }else if(single&&!paused){
   play(page,[
    {transform:`translateX(${forward?6:-6}%) rotate(${forward?1:-1}deg)`,opacity:.68},
    {transform:'none',opacity:1}
   ],{duration:280,easing:'cubic-bezier(.2,.74,.26,1)'})
  }else if(!paused){
   const rotations=['rotateY(0deg)','rotateY(-180deg)']
   if(!forward)rotations.reverse()
   play(moving,{transform:rotations},{duration:770,easing:'cubic-bezier(.55,.04,.19,1)'})
  }
  if(index===0&&document.activeElement===prev)next.focus({preventScroll:true})
  if(index===entries.length-1&&document.activeElement===next)prev.focus({preventScroll:true})
  prev.disabled=index===0;next.disabled=index===entries.length-1
  status.textContent='Entry 0'+(index+1)+' / 0'+entries.length
  dialog.scrollTop=0
 }
 prev.onclick=()=>turn(index-1)
 next.onclick=()=>turn(index+1)
 function keys(e){
  if(viewer.open||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  turn(index+(e.key==='ArrowRight'?1:-1))
 }
 viewer.addEventListener('cancel',e=>e.stopPropagation())
 dialog.addEventListener('keydown',keys)
 const layout=matchMedia('(max-width:720px), (max-width:1024px) and (max-height:520px)')
 layout.addEventListener('change',stopMotion)
 dialog.release=()=>{
  stopMotion()
  layout.removeEventListener('change',stopMotion)
  dialog.removeEventListener('keydown',keys)
  dialog.release=null
 }
 let start
 book.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&!e.target.closest('button:not(.print),a')?e.touches[0]:null
 },{passive:true})
 book.addEventListener('touchcancel',()=>start=null)
 book.addEventListener('touchend',e=>{
  if(!start)return
  const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5){
   // Don't let the same swipe activate a photo or link on the next page.
   if(e.cancelable)e.preventDefault()
   turn(index+(x<0?1:-1))
  }
 },{passive:false})
 book.querySelectorAll('a').forEach(a=>a.onclick=e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)dialog.close()
 })
 dialog.showModal()
 $('#close').focus({preventScroll:true})
 turn(0)
}
