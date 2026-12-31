const plots=[{}, {}, {offset:0,zoom:0},{offset:0,zoom:0}]
function choose(labels,key,value){
 const index=key==='metric'?2:3,{zoom,offset:chartOffset}=plots[index]
 const icons=key==='metric'?['line-chart','pulse','flashlight','timer','heart-pulse','chat-quote']:['chat-quote','eye','emotion-unhappy','emotion-happy','footprint']
 const arrow=(direction,caption,disabled)=>`<button ${disabled?'disabled':''} title="${caption}" aria-label="${caption}" onclick="pan(${index},${direction})"><i class="ri-arrow-${direction===1?'right':'left'}-s-line"></i></button>`
 return `<div class="graphTools">
 <label class="chartField"><span>معیار نمودار</span><div><i class="ri-${icons[value]}-line"></i>
 <select aria-label="معیار نمودار" onchange="${key}=+this.value;draw(true,${index})">${labels.map((s,i)=>'<option class="metricChoice" value="'+i+'" '+(i===value?'selected':'')+'>'+s+'</option>').join('')}</select></div></label>
 <div class="rangeNav"><label class="chartField"><span>بازه نمایش</span><div><i class="ri-focus-3-line"></i>
 <select aria-label="مقیاس نمودار" onchange="plots[${index}].zoom=+this.value;plots[${index}].offset=0;draw(true,${index})">${(film.length<=5?[0,2]:[0,10,5]).map(n=>'<option value="'+n+'" '+(zoom===n?'selected':'')+'>'+(n?num(n)+' صحنه':'همه صحنه‌ها')+'</option>').join('')}</select></div></label>
 <div class="panPair" ${!zoom||zoom>=film.length?'hidden':''}>${arrow(-1,'صحنه‌های قبلی',!chartOffset)}${arrow(1,'صحنه‌های بعدی',chartOffset+zoom>=film.length)}</div></div></div>`
}
function curve(values,detail=true,talk=false,presence=false,index=2){
 const {zoom,offset:chartOffset}=plots[index]
 const size=detail&&zoom?Math.min(zoom,values.length):values.length
 const start=detail?Math.min(chartOffset,values.length-size):0
 Object.assign(plots[index],{index,values,size,start,talk,presence,detail})
 return '<div class="chartBox" data-plot="'+index+'">'+chartSVG(plots[index])+'</div>'
}
function chartSVG(plotState){
 const {values,size,start,talk,presence,detail}=plotState
 const span=726/Math.max(1,size-1),max=presence?1:talk?Math.max(1,...values):10,min=talk||presence?0:1
 let path='',dots='',previous=null
 const step=Math.ceil(size/14)
 values.slice(start,start+size).forEach((value,i)=>{
 const x=34+i*span,y=230-(value-min)*198/(max-min),index=start+i
 if(value!=null){
 path+=previous==null?'M'+x+' '+y:' C'+(x-span/2)+' '+previous+' '+(x-span/2)+' '+y+' '+x+' '+y
 dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(size>22?2:5)+'"/>'
 if(detail&&size<=16)dots+='<text x="'+x+'" y="'+(y-14)+'">'+(presence?(value?'حاضر':'غایب'):num(value))+'</text>'
 }
 previous=value==null?null:y
 if(i%step===0&&i<size-step||i===size-1)dots+='<text x="'+x+'" y="263">'+num(index+1)+'</text>'
 dots+='<rect tabindex="0" role="button" aria-label="صحنه '+num(index+1)+'، '+film[index].title+'" data-scene="'+index+'" x="'+(x-Math.min(32,span/2))+'" width="'+Math.min(64,span)+'" height="245" fill="transparent"/>'
 })
 return `<svg class="plot" viewBox="0 0 794 280" dir="ltr" aria-label="نمودار به ترتیب صحنه">
 ${[32,98,164,230].map(y=>'<path stroke="var(--line)" stroke-dasharray="4 6" d="M34 '+y+'H760"/>').join('')}
 ${detail&&size>1&&values.slice(start,start+size).every(v=>v!=null)?`<defs><linearGradient id="plotTint${plotState.index}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--electric)" stop-opacity=".2"/><stop offset="1" stop-color="var(--electric)" stop-opacity="0"/></linearGradient></defs><path class="areaTint" fill="url(#plotTint${plotState.index})" d="${path} L760 230 H34 Z"/>`:''}
 <path stroke="var(--electric)" stroke-linejoin="round" fill="none" d="${path}"/>${dots}</svg>
 <div class="sceneTip" hidden></div><small class="axis">شماره صحنه${size<values.length?' · '+num(start+1)+' تا '+num(start+size)+' از '+num(values.length):''}</small>
 ${size<values.length?'<input class="scrub" aria-label="شروع بازه صحنه‌ها" dir="ltr" type="range" min="0" max="'+(values.length-size)+'" value="'+start+'" oninput="movePlot('+plotState.index+',+this.value)">':''}`
}
function movePlot(index,n){
 const plotState=plots[index],box=document.querySelector('[data-plot="'+index+'"]')
 if(!box)return
 const {values,size}=plotState
 const chartOffset=plotState.offset=plotState.start=Math.max(0,Math.min(n,values.length-size))
 const controls=box.parentElement.querySelectorAll('.graphTools button')
 if(controls.length){controls[0].disabled=!chartOffset;controls[1].disabled=chartOffset+size>=values.length}
 const tmp=document.createElement('div')
 tmp.innerHTML=chartSVG(plotState)
 box.querySelector('.plot').innerHTML=tmp.querySelector('svg').innerHTML
 box.querySelector('.axis').textContent=tmp.querySelector('.axis').textContent
 box.querySelector('.sceneTip').hidden=true
 if(box.querySelector('.scrub'))box.querySelector('.scrub').value=chartOffset
}
function pan(index,d){movePlot(index,plots[index].start+d*plots[index].size)}
let dragPlot
document.addEventListener('pointerdown',e=>{
 const svg=e.target.closest('.chartBox svg')
 const plotState=plots[svg?.parentElement.dataset.plot]
 if(!plotState?.detail||plotState.size===plotState.values.length)return
 dragPlot={svg,plotState,x:e.clientX,from:plotState.start,moved:false}
})
document.addEventListener('pointermove',e=>{
 if(dragPlot){
 const {svg,x,from,plotState}=dragPlot
 if(Math.abs(x-e.clientX)>5){
 dragPlot.moved=true
 movePlot(plotState.index,from+Math.round((x-e.clientX)*plotState.size/svg.getBoundingClientRect().width))
 }
 return
 }
 if(e.target.matches('[data-scene]'))sceneHint(e.target)
})
document.addEventListener('pointerup',e=>{
 if(dragPlot?.moved){
 const suppress=event=>{event.preventDefault();event.stopPropagation()}
 document.addEventListener('click',suppress,{once:true,capture:true})
 setTimeout(()=>document.removeEventListener('click',suppress,true),50)
 }
 dragPlot=null
})
document.addEventListener('pointercancel',()=>dragPlot=null)
function sceneHint(target){
 const plotState=plots[target.closest(".chartBox").dataset.plot]
 const i=+target.dataset.scene,s=film[i],v=plotState.values[i]
 const box=target.closest('.chartBox'),tip=box.querySelector('.sceneTip')
 tip.hidden=false
 tip.style.top=Math.max(0,document.querySelector('#topics').getBoundingClientRect().bottom+6-box.getBoundingClientRect().top)+'px'
 const label=box.parentElement.querySelector('.graphTools select')?.selectedOptions[0].textContent||'جذابیت'
 tip.innerHTML='<b>'+num(i+1)+' · '+s.title+'</b><br>'+s.place+' · '+num(s.dialog.length)+' نوبت گفتار<br><bdi>'+clock(s.start)+' – '+clock(s.start+s.len)+'</bdi><br>'+label+' · '+(v==null?'غایب':plotState.presence?(v?'حاضر':'غایب'):num(v))
 const rect=target.getBoundingClientRect()
 tip.style.left=Math.max(0,Math.min(box.clientWidth-tip.offsetWidth,rect.left-box.getBoundingClientRect().left+(rect.left>box.getBoundingClientRect().left+box.clientWidth/2?-tip.offsetWidth-8:rect.width+8)))+'px'
}
document.addEventListener('focusin',e=>{if(e.target.matches('[data-scene]'))sceneHint(e.target)})
for(const event of ['pointerout','focusout'])document.addEventListener(event,e=>{if(e.target.matches('[data-scene]'))e.target.closest('.chartBox').querySelector('.sceneTip').hidden=true})
// Screenplay line, beat, interest, suspense, fear, surprise, anxiety.
// The dialogue series is counted from speaker cues, not scored.
const sampleBeats=[
 [[2,'نور ستاره‌ها',4,2,1,1,1],[4,'تماشای ویدئو',5,2,1,1,1],[6,'اولین جیرجیر',7,6,4,6,5],[8,'گوش دادن',7,8,6,3,7],[9,'تکرار صدا',8,9,8,5,8],[11,'تاریکی و جیغ',9,10,9,9,9]],
 [[2,'ورود مادر به راهرو',6,7,5,4,8],[3,'صدای ایوی از پشت در',7,8,6,4,9],[6,'پاسخ مادر',6,6,4,2,7]],
 [[2,'ورود مادر',6,5,4,3,6],[5,'پناه گرفتن ایوی',7,7,7,4,8],[9,'تردید مادر',6,5,4,2,5],[17,'باز کردن کمد',8,8,6,4,7],[27,'خم شدن در تاریکی',9,10,8,3,9],[30,'ناپدید شدن مادر',10,10,10,10,10],[34,'سکوت',9,9,9,4,10],[37,'بازگشت مادر',9,8,7,9,8],[40,'هیس',10,10,10,8,10],[46,'آخرین صدا',9,9,9,5,9]]
]
function beatChart(root,points,label,selectPoint,counts=false,initial=0){
 const max=counts?Math.max(1,...points.map(p=>p.value)):10
 const x=i=>6+88*i/(points.length-1)
 const y=i=>83-64*(points[i].value-(counts?0:1))/(max-(counts?0:1))
 let path='M6 '+y(0)
 for(let i=1;i<points.length;i++){
  const mid=(x(i-1)+x(i))/2
  path+=' C'+mid+' '+y(i-1)+' '+mid+' '+y(i)+' '+x(i)+' '+y(i)
 }
 root.innerHTML=`<div class="beatGrid" dir="ltr" role="group" aria-label="${escapeText(label)}">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 ${[19,51,83].map(v=>'<path d="M6 '+v+'H94" stroke="var(--line)" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>').join('')}
 <path d="${path} V83 H6 Z" fill="var(--electric)" opacity=".08"/>
 <path d="${path}" fill="none" stroke="var(--electric)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
 ${points.map((p,i)=>`<button style="left:${x(i)}%;top:${y(i)}%"><b>${num(p.value)}</b></button>`).join('')}
 <small>آغاز</small><small>پایان</small></div><output></output>`
 const buttons=[...root.querySelectorAll('button')]
 let hovered=-1
 function pick(i,scroll){
  hovered=i
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  root.querySelector('output').textContent=points[i].label+' · '+label+' '+num(points[i].value)
  selectPoint?.(i,scroll)
 }
 buttons.forEach((b,i)=>{
  b.setAttribute('aria-label',points[i].label+'، '+num(points[i].value))
  b.onfocus=b.onclick=()=>pick(i,true)
 })
 const grid=root.querySelector('.beatGrid')
 grid.onpointerleave=()=>{hovered=-1}
 grid.onpointermove=event=>{
  if(event.pointerType==='touch')return
  const rect=grid.getBoundingClientRect()
  const fraction=((event.clientX-rect.left)/rect.width-.06)/.88
  const index=Math.round(Math.max(0,Math.min(1,fraction))*(points.length-1))
  if(hovered!==index)pick(index,true)
 }
 pick(initial,false)
 hovered=-1
}
function openScene(i){
 const s=film[i],rows=sampleText.split('\n# ')[i+1].trim().split('\n')
 $('sceneTitle').textContent='صحنه '+num(i+1)+' · '+s.title
 const dialog=$('sceneDialog'),text=$('sceneText'),selector=$('beatMetric')
 const beats=sampleBeats[i]
 const blocks=beats.map(([line],j)=>rows.slice(line,beats[j+1]?.[0]))
 text.innerHTML='<strong>'+escapeText(rows[1])+'</strong>'+blocks.map((block,j)=>{
  // Prefer the cue for the named line when a beat contains several speakers.
  const exact=block.findIndex((line,k)=>line.startsWith('@')&&block[k+1]?.includes(beats[j][1]))
  const cue=exact>=0?exact:block.findIndex(line=>line.startsWith('@'))
  return '<p>'+block.map((line,k)=>{
   const value=escapeText(line.replace(/^[@>] ?/,''))
   if(k===cue)return '<span class="cue">'+value
   return cue>=0&&k===cue+1?value+'</span>':value
  }).join('\n')+'</p>'
 }).join('')
 const paragraphs=[...text.querySelectorAll('p')]
 $('sceneJump').replaceChildren(...film.map((scene,j)=>new Option(num(j+1)+' · '+scene.title,j,false,i===j)))
 if(!dialog.open){
  selector.replaceChildren(...series.map(([label],j)=>new Option(label,j,false,j===(current===2?metric:current===0?0:1))))
 }
 let selectedBeat=0
 text.scrollTop=0
 function plot(){
  const m=+selector.value,counts=series[m][0]==='دیالوگ'
  const points=beats.map((beat,j)=>({label:beat[1],value:counts?blocks[j].filter(line=>line.startsWith('@')).length:beat[m+2]}))
  beatChart($('beatPlot'),points,counts?'نوبت گفتار':series[m][0],(index,scroll)=>{
   paragraphs.forEach((p,j)=>p.classList.toggle('selected',j===index))
   if(scroll){
    selectedBeat=index
    const paragraph=paragraphs[index]
    const target=paragraph.querySelector('.cue')||paragraph
    const top=target.getBoundingClientRect().top-text.getBoundingClientRect().top+text.scrollTop
    const center=Math.min(target.offsetHeight,text.clientHeight*.65)/2
    const instant=reduced.matches||document.body.classList.contains('calm')
    text.scrollTo({top:top+center-text.clientHeight*.45,behavior:instant?'instant':'smooth'})
   }
  },counts,selectedBeat)
 }
 selector.onchange=()=>{plot();reveal($('beatPlot'),0,3,200)}
 plot()
 const nav=dialog.querySelector('footer')
 nav.innerHTML=['قبلی','بعدی'].map((label,j)=>{
  const next=i+(j?1:-1)
  return film[next]?'<button class="text" onclick="openScene('+next+')">صحنه '+label+'</button>':'<span></span>'
 }).join('')
 if(!dialog.open){dialog.showModal();animateDialog(dialog)}
 else{reveal(text,0,5,220);reveal($('beatPlot'),0,3,230)}
 $('sceneDialog').scrollTop=0
}
document.addEventListener('click',e=>{if(e.target.matches('[data-scene]'))openScene(+e.target.dataset.scene)})
document.addEventListener('keydown',e=>{if(e.target.matches('[data-scene]')&&['Enter',' '].includes(e.key)){e.preventDefault();openScene(+e.target.dataset.scene)}})
