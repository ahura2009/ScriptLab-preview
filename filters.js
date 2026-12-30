const ranges=[
 ['صحنه',v=>v.scenes],['شخصیت',v=>works[v.k].cast.length],['تعداد نسخه‌ها',v=>works[v.k].versions.length],['امتیاز',v=>v.score]
]
const sorting=['جدیدترین','قدیمی‌ترین','بالاترین امتیاز','بیشترین نسخه','بیشترین صحنه','بیشترین دیالوگ']
function reportTools(){
 return `<details class="tool"><summary title="فیلتر" aria-label="فیلتر"><i class="ri-filter-3-line"></i></summary><div class="fly">
 <div class="row spread"><h3>فیلتر گزارش‌ها</h3><button class="text" onclick="clearRanges()">پاک کردن</button></div>
 <select aria-label="ژانر" id="genre" onchange="filterReports()"><option value="">همه ژانرها</option>${[...new Set(works.map(w=>w.genre))].map(g=>'<option>'+g+'</option>').join('')}</select>
 ${ranges.map(([name,get],i)=>{
 const max=i===3?10:Math.max(...historyRows.map(get)),step=i===3?.1:1
 return `<div class="rangeSet"><div class="row spread">${name}<output></output></div><div class="row">${['حداقل','حداکثر'].map((label,j)=>`<label>${label}<input type="range" aria-label="${label} ${name}" min="0" max="${max}" step="${step}" value="${j?max:0}" oninput="filterReports(this)"></label>`).join('')}</div></div>`
 }).join('')}
 <button class="solid" onclick="this.closest('details').open=false" id="showCount"></button></div></details>
 <details class="tool"><summary title="مرتب‌سازی" aria-label="مرتب‌سازی"><i class="ri-sort-desc"></i></summary><div class="fly sortList">${sorting.map((s,i)=>`<button aria-pressed="${!i}" onclick="setSort(this)">${s}</button>`).join('')}</div></details>`
}
function setSort(btn){
 document.querySelectorAll('.sortList button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 btn.closest('details').open=false
 filterReports()
}
function clearRanges(){
 $('genre').value=''
 document.querySelectorAll('.rangeSet input').forEach(e=>e.value=e.defaultValue)
 filterReports()
}
function filterReports(changed){
 const q=normalize($('findReport').value),key=$('bookFilter').value
 let matches=historyRows.filter(v=>(key===''||v.k===+key)&&(!$('genre').value||works[v.k].genre===$('genre').value)&&normalize(v.title+works[v.k].genre+versionLabel(v)+v.date).includes(q))
 let active=!!$('genre').value
 document.querySelectorAll('.rangeSet').forEach((el,i)=>{
 const [lo,hi]=el.querySelectorAll('input'),get=ranges[i][1]
 if(+lo.value>+hi.value){if(changed===hi)lo.value=hi.value;else hi.value=lo.value}
 el.querySelector('output').textContent=num(+lo.value)+' تا '+num(+hi.value)
 active||=lo.value!==lo.defaultValue||hi.value!==hi.defaultValue
 matches=matches.filter(v=>get(v)>=+lo.value&&get(v)<=+hi.value)
 })
 document.querySelector('.tool').classList.toggle('filtered',active)
 const order=[...document.querySelectorAll('.sortList button')].findIndex(b=>b.ariaPressed==='true')
 const priority=v=>[v.day,-v.day,v.score,works[v.k].versions.length,v.scenes,v.talk][order]
 matches.sort((a,b)=>priority(b)-priority(a))
 $('showCount').textContent='نمایش '+num(matches.length)+' گزارش'
 sortedMotion($('results'),reportRows(matches)||'<div class="nothing">گزارشی پیدا نشد. <button class="text" onclick="reportList()">پاک کردن فیلترها</button></div>')
}
document.addEventListener('click',e=>document.querySelectorAll('.tool[open]').forEach(t=>{if(!t.contains(e.target))t.open=false}))
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.tool[open]').forEach(t=>t.open=false)})
