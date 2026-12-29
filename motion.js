const reduced=matchMedia('(prefers-reduced-motion: reduce)')
reduced.addEventListener('change',()=>{
 if(document.body.classList.contains("calm")||reduced.matches)document.getAnimations().filter(a=>['reveal','trace','resize'].includes(a.id)).forEach(a=>a.cancel())
})
const ease='cubic-bezier(.22,.75,.22,1)'
function reveal(node,x=0,y=0,duration=280,delay=0){
 if(!node||document.body.classList.contains("calm")||reduced.matches||!node.getClientRects().length)return
 node.getAnimations().filter(a=>a.id==='reveal').forEach(a=>a.cancel())
 node.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'none'}],
 {duration,delay,easing:ease,fill:'backwards',id:'reveal'})
}
function indicator(container){
 const el=container.querySelector('[aria-pressed=true]')
 if(!el||!el.offsetWidth)return
 container.style.setProperty('--pos',el.offsetLeft+'px')
 container.style.setProperty('--span',el.offsetWidth+'px')
}
function alignTabs(){document.querySelectorAll('.tabs').forEach(indicator)}
document.fonts.ready.then(alignTabs)
window.addEventListener('resize',alignTabs)
function contentMotion(previous){
 const el=document.getElementById('evidence')
 if(document.body.classList.contains("calm")||reduced.matches||!el.offsetWidth)return
 if(previous!==current){
  Array.from(el.children).slice(0,5).forEach((item,i)=>reveal(item,previous<current?-14:14,3,300,i*28))
 }else{
  reveal(el.querySelector('.plot'),0,6,240)
 }
 const rail=el.querySelector('.rail')
 if(rail)rail.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{id:'trace',duration:680,easing:ease})
 el.querySelectorAll('meter').forEach((m,i)=>m.animate([{scale:'0 1'},{scale:'1 1'}],{id:'trace',duration:500,delay:i*40,fill:'backwards',easing:ease}))
 const path=el.querySelector('.plot path[stroke-linejoin]')
 if(path){
  const length=path.getTotalLength()
  path.animate([{strokeDasharray:length,strokeDashoffset:length},{strokeDasharray:length,strokeDashoffset:0}],{id:"trace",duration:previous===current?320:640,easing:ease})
  el.querySelector('.plot')?.querySelectorAll('circle').forEach((c,i)=>reveal(c,0,0,180,Math.min(i*38,440)* (previous===current ? 0.5:1)))
 }
}
function resizeEntry(el,update){
 const from=el.getBoundingClientRect().height
 el.getAnimations().filter(a=>a.id==='resize').forEach(a=>a.cancel())
 update()
 const to=el.offsetHeight
 if(!from||!to||Math.abs(from-to)<2||reduced.matches||document.body.classList.contains('calm'))return
 el.animate([{height:from+'px'},{height:to+'px'}],{id:'resize',duration:290,easing:ease})
}
function animateDialog(dialog){
 reveal(dialog,0,14,290)
 const content=dialog.querySelector('#reportData')
 if(content)Array.from(content.children).slice(0,7).forEach((el,i)=>reveal(el,0,7,230,30+i*28))
}


