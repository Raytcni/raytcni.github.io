const work=[
 {img:'90',type:'Biosensing',summary:'A handheld reader that makes an enzyme reaction visible.',role:'I led sensor development and designed the channels that carry liquid through the reader.',facts:[['5 µm','Fabrication accuracy'],['40 min','Observation window']],lesson:'Testing the reader and the gel separately showed us where to focus next. The optics responded to the released chemical, but the gel needed to release it more reliably.'},
 {img:'swingsense-concept',type:'Sports hardware · Ongoing',summary:'A glove-mounted sensor for comparing golf swing tempo.',role:'I designed the mount, selected the electronics and built the firmware and replay dashboard.',facts:[['US$100','Budget limit'],['Next','Glove testing']],lesson:'Mounting the sensor on my glove lets me switch clubs without moving the device. The trade-off is that it measures my hand, so I need to compare its timing with video before I can trust the readings.'},
 {img:'IMG_0855',type:'Wearable materials',summary:'A gel that collects sweat without a powered pump.',role:'I compared gel recipes and organized test results for the engineering team at Myant X.',facts:[['10%','Durability gain'],['200+','Samples catalogued']],lesson:'A gel can collect more fluid and still fail if it tears as it expands. I compared how much each gel swelled with how well it held together.'},
 {img:'atlas-poster',type:'Research software',summary:'An interactive map of the companies behind AI hardware.',role:'I built a map for researchers who need to follow a supply chain and check the source behind each connection.',facts:[['421','Connections'],['328','Companies'],['237','Sources']],lesson:'I kept the date and original source on each link. A researcher can follow several suppliers in one view and still check whether a purchase was announced or the hardware was already in use.'}
]
const dView=$('dialog')
function showCollection(origin){
 dView.release?.()
 dView.dataset.story='collection'
 dView.style.setProperty('--accent',tones[0])
 $('#details').innerHTML='<div class="eyebrow">Engineering portfolio</div><h1 id="detailTitle">Selected <em>projects</em><span>.</span></h1><div class="tiles">'+work.map((item,i)=>`<button data-case="${i}" style="--accent:${tones[i+1]}"><img src="card-${item.img}.jpg" alt=""><span><small>${item.type}</small><strong>${projectTitles[i]} ↗</strong>${item.summary}</span></button>`).join('')+'</div>'
 if(!dView.open)dView.showModal()
 dView.scrollTop=0
 $('#close').focus({preventScroll:true})
 reveal($('.tiles'))
}
$('#explore').onclick=e=>showCollection(e.currentTarget)
// Visitors arriving via the old projects.html bookmark get the full collection.
if(location.hash==='#projects'){
 history.replaceState(history.state,'','#home')
 showCollection($('#explore'))
}
$('#details').onclick=e=>{
 const b=e.target.closest('[data-case]')
 if(!b)return
 if(b.dataset.case==='all')return showCollection(b)
 const index=Number(b.dataset.case)+1
 openStory(chapters[index][0],b)
}
function metrics(pairs){
 return '<div class="numbers">'+pairs.map(([v,label])=>`<div><strong>${v}</strong>${label}</div>`).join('')+'</div>'
}
function enrich(id){
 const reading=$('.reading'),i=chapters.findIndex(c=>c[0]===id)-1
 if(id==='career'){
  $('.intro h1').insertAdjacentHTML('afterend','<p class="lead">How do you know when a design is ready to scale? I’ve tackled that question with materials tests in the lab and equipment trials at a pilot plant.</p>')
  const tags=['Polymer testing · Experimental design','Pilot operations · Process improvement','IT support · Operating systems','Membranes · Particle analysis','Nanoparticles · Ink formulation','Battery packs · Test planning']
  all('.reading article').forEach((a,n)=>{
   const detail=document.createElement('details'),head=document.createElement('summary')
   head.append(...a.querySelectorAll('img,small,h3,b'))
   detail.append(head,...a.childNodes)
   detail.open=n<2
   a.append(detail)
   if(n===0)detail.insertAdjacentHTML('beforeend',metrics(work[2].facts)+'<button class="inline" data-case="2">Explore the sweat sensor ↗</button>')
   if(n===1)detail.insertAdjacentHTML('beforeend',metrics([['20 h','Less downtime per month'],['40%','Improvement in project completion']]))
   detail.insertAdjacentHTML('beforeend','<div class="skills">'+tags[n]+'</div>')
  })
  return
 }
 const item=work[i]
 reading.insertAdjacentHTML('afterbegin',`<div class="snapshot"><small>My contribution</small><p>${item.role}</p>${metrics(item.facts)}</div>`)
 if(id==='swing'){
  $('.snapshot').insertAdjacentHTML('beforeend','<ol class="progression"><li>Concept</li><li>Design</li><li>Firmware</li><li aria-current="step">Prototype</li><li>Validation</li></ol>')

 }
 if(id==='tryp'){
  $('.stage:nth-of-type(3)').insertAdjacentHTML('afterend','<ol class="steps"><li>Sample enters the channel</li><li>Trypsin breaks down gelatin</li><li>The gel should release a chemical</li><li>Liquid crystals turn darker under polarized light</li></ol>')
  const gallery=$('.gallery.dark')
  gallery.classList.add('timeSeries')
  gallery.querySelector('div').insertAdjacentHTML('beforebegin','<label class="scrub">Microscope time series <output>0 min</output><input type="range" min="0" max="4" step="1" value="0" aria-label="Observation time" aria-valuetext="0 minutes"></label>')
  const input=$('.scrub input'),buttons=gallery.querySelectorAll('button')
  for(const src of gallery.dataset.images.split(',')){const image=new Image();image.src=src}
  buttons.forEach((b,k)=>{
   const select=b.onclick
   b.onclick=()=>{
    select()
    input.value=k
    input.setAttribute('aria-valuetext',b.textContent)
    $('.scrub output').textContent=b.textContent
   }
  })
  input.oninput=()=>buttons[input.valueAsNumber].onclick()
  const comparison=document.createElement('details')
  comparison.className='comparison'
  comparison.innerHTML='<summary>Compare the first and last frames</summary><div></div>'
  const images=gallery.dataset.images.split(',')
  for(const index of [0,images.length-1]){
   const time=buttons[index].textContent
   comparison.querySelector('div').insertAdjacentHTML('beforeend',`<figure><a target="_blank" rel="noopener" href="${images[index]}"><img loading="lazy" src="${images[index]}" alt="Liquid crystal well under the microscope at ${time}"></a><figcaption>${time}</figcaption></figure>`)
  }
  gallery.after(comparison)
 }
 if(id==='myant'){
  $('.stage:nth-of-type(3)').insertAdjacentHTML('afterend',`<div class="gelDemo" role="img" aria-label="Illustration of water droplets entering a hydrogel as it expands"><small>How the gel absorbs fluid</small>
  <div class="sample"><i></i><b></b><b></b><b></b></div>
  <span>Dry gel <span>Swollen gel</span></span><div class="gelTrack"></div></div>`)
 }
 reading.insertAdjacentHTML('beforeend',`<aside class="lesson"><small>${id==='swing'?'Design trade-off':'What I learned'}</small><p>${item.lesson}</p></aside><nav class="siblings" aria-label="Browse projects"><button data-case="${(i+3)%4}">← ${projectTitles[(i+3)%4]}</button><button data-case="all">All projects</button><button data-case="${(i+1)%4}">${projectTitles[(i+1)%4]} →</button></nav>`)
 all('.pair img,.gallery:not(.cad) img').forEach(img=>{
  const link=document.createElement('a')
  link.target='_blank';link.rel='noopener';link.href=img.src;link.title='Open full-size photo'
  img.replaceWith(link);link.append(img)
  img.onload=()=>link.href=img.src
 })

}
function animateInterest(button,index){
 if(paused)return
 const part=button.querySelector(['circle','circle','svg','.wave'][index])
 const transforms=[['','translate(-6px,-17px)','translate(-11px,0)'],['','translate(20px,-4px)','translate(20px,0)'],['','translateY(-7px)',''],['scaleY(.35)','scaleY(1.25)','scaleY(.5)','scaleY(1)']][index]
 part.style.transformOrigin='center'
 part.animate(transforms.map(t=>({transform:t||'none'})),{duration:680,easing:'ease-in-out'})
}
