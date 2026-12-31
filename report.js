let current=0,person=0,metric=0,trait=0,timer
const scores=[['داستان',8],['شخصیت‌پردازی',7.5],['ریتم',9],['دیالوگ',8.5],['روایت با تصویر و صدا',9.5],['پایان‌بندی',9]]
const grade=+(sum(scores.map(a=>a[1]))/scores.length).toFixed(1)
const link=(i,s)=>`<button class="text" onclick="report(${i})">${s}<i class="ri-arrow-left-line"></i></button>`
function counts(detail=false){
 const fields=[[film.length,'صحنه'],[people.length,'شخصیت'],[new Set(film.map(s=>s.place)).size,'فضای فیلم‌برداری'],[lines.length,'نوبت دیالوگ']]
 if(detail)fields.push([num(pages),'صفحه'],[total,'کل واژه‌ها'],[num(Math.round(spoken/total*100))+'٪','سهم دیالوگ از متن'],[film.filter(s=>!s.dialog.length).length,'صحنه بی‌دیالوگ'])
 return '<div class="facts">'+fields.map(([n,s])=>'<div><strong>'+num(n)+'</strong><small>'+s+'</small></div>').join('')+'</div>'
}
function overview(){
 return `<section class="grades"><div><small>امتیاز کلی</small><div class="grade"><i class="ri-star-fill"></i> ${num(grade)} <small>از ۱۰</small></div></div><div class="criteria">${scores.map(([k,n])=>`<div><div class="row spread">${k}<b>${num(n)}</b></div><meter min="0" max="10" value="${n}"></meter></div>`).join('')}</div></section>
 <section class="review"><h2>خلاصه تحلیل</h2>
 <p>در راهرو، ایوی یک بار مادرش را صدا می‌زند و فوراً جواب می‌گیرد. آخر فیلم همان کلمه را سه بار به شکل سؤال می‌شنویم. بار اول می‌خواهد بفهمد مادرش زنده است، بار دوم انگار می‌پرسد این زن واقعاً مادر اوست و بار سوم در تاریکی حتی کسی را نمی‌بینیم که بتواند جواب بدهد.</p>
 <p>عینک سرنخ ظریفی برای این تغییر است. مادر در راهرو آن‌قدر عجله دارد که به‌سختی عینکش را می‌زند. بعد از بیرون آمدن از کمد با خونسردی عینکش را مرتب می‌کند و از کنار دخترش می‌گذرد. حرکت آشناست، اما نگرانی مادر غایب است. همین تضاد از دیدن خود هیولا ترسناک‌تر است.</p>
 <p>تقریباً همه گفت‌وگو در صحنه آخر جا گرفته. «فکر نکنم حرف بزنه» لحظه‌ای خنده می‌گیرد و راه را برای «هیس» باز می‌کند. شاید مادر دارد به ایوی هشدار می‌دهد که ساکت بماند. شاید هم چیزی که از کمد بیرون آمده فقط همین‌قدر حرف زدن بلد است.</p>
 <p>ایده هیولای کمد آشناست و از رابطه این دو جز همین چند لحظه چیز زیادی نمی‌دانیم.</p></section>
 ${counts()}
 <div class="split"><section><div class="row spread"><h2>سیر جذابیت داستان</h2>${link(2,'نمودارها')}</div>${curve(series[0][1],false,false,false,0)}</section>
 <section><div class="row spread"><h2>شخصیت‌ها</h2>${link(3,'همه شخصیت‌ها')}</div>${people.slice(0,3).map(([name,role,job],i)=>`<button class="role" onclick="selectPerson(${i});report(3)"><b>${name[0]}</b><span>${name}<small>${job}</small></span><small>${role}</small><i class="ri-arrow-left-s-line"></i></button>`).join('')}</section></div>${castPreview()}`
}
function share(value,total){
 const percent=Math.round(value*100/total)
 return '<div class="share"><b>'+num(percent)+'٪</b><i><em style="width:'+percent+'%"></em></i></div>'
}
function stats(){
 return counts(true)+`<section class="timeline"><div class="row spread"><h2>خط زمانی صحنه‌ها</h2><small>زمان‌بندی تخمینی</small></div>
 <div class="ruler">${Array.from({length:5},(_,i)=>'<small>'+clock(elapsed*i/4)+'</small>').join('')}</div>
 <div class="rail">${film.map((s,i)=>`<button style="flex:${s.len};background:${colors[i]}" aria-label="صحنه ${num(i+1)}، ${s.title}، ${clock(s.start)} تا ${clock(s.start+s.len)}" onclick="pinScene(${i})"><span>صحنه ${num(i+1)} · ${s.title}<br><b dir="ltr">${clock(s.start)} – ${clock(s.start+s.len)}</b></span></button>`).join('')}</div>
 <div class="legend">${film.map((s,i)=>`<button onclick="pinScene(${i})"><i style="background:${colors[i]}"></i>${num(i+1)}. ${s.title}</button>`).join('')}</div></section>
 <section><h2>کنش و گفتار</h2><table><thead><tr><th>صحنه</th><th>فضا</th><th>کنش</th><th>دیالوگ</th><th>نوبت گفتار</th></tr></thead><tbody>${film.map((s,i)=>`<tr><td><button class="text" onclick="openScene(${i})"><i class="ri-line-chart-line"></i>${num(i+1)} · ${s.title}</button></td><td>${s.place}</td><td>${share(s.action,s.action+s.spoken)}</td><td>${share(s.spoken,s.action+s.spoken)}</td><td>${num(s.dialog.length)}</td></tr>`).join('')}</tbody></table></section>`
}
function pinScene(i){
 const buttons=document.querySelectorAll('.rail button')
 const selected=buttons[i].classList.contains('pinned')?-1:i
 buttons.forEach((b,j)=>{
  b.classList.toggle('pinned',selected===j)
  b.setAttribute('aria-pressed',String(selected===j))
  document.querySelectorAll('.legend button')[j].setAttribute('aria-pressed',String(selected===j))
  document.querySelectorAll('#evidence tbody tr')[j].classList.toggle('active',selected===j)
 })
}
const series=[
 ['جذابیت',[7,6,9]],
 ['تعلیق',[8,6,10]],
 ['ترس',[7,4,10]],
 ['غافلگیری',[6,2,9]],
 ['اضطراب',[7,8,9]],
 ['دیالوگ',film.map(s=>s.dialog.length)]]
function castPreview(){
 return `<section class="castPreview"><div class="row spread"><h2>حضور شخصیت‌ها در صحنه‌ها</h2>${link(3,'بررسی شخصیت‌ها')}</div>
 ${people.map(([name,,,ids],i)=>`<button class="castLine" onclick="trait=0;selectPerson(${i});report(3)">${name}<span>${film.map((s,j)=>`<b class="${ids.includes((j+1).toString(16))?'on':''}" title="صحنه ${num(j+1)} · ${s.title}"></b>`).join('')}</span><small>${num(ids.length)} صحنه <i class="ri-arrow-left-s-line"></i></small></button>`).join('')}</section>`
}
function charts(){
 const [name,vals]=series[metric]
 return `<section class="stack"><div class="row spread"><h2>کاوش نمودارها</h2>${link(3,'نمودار شخصیت‌ها')}</div>${choose(series.map(a=>a[0]),'metric',metric)}
 ${curve(vals,true,name==='دیالوگ')}<div class="row beatLinks">${film.map((s,i)=>`<button class="text" onclick="openScene(${i})"><i class="ri-line-chart-line"></i>صحنه ${num(i+1)} · ${s.title}</button>`).join('')}</div></section>${castPreview()}`
}
function selectPerson(i){person=i;draw(true,3);document.querySelector('#personToggle').focus({preventScroll:true})}
function profile(){
 const [name,role,job,ids,...marks]=people[person]
 const names=['دیالوگ','حضور','ترس','شادی','تحرک']
 // شدت حرکت در صحنه‌های حضور، فقط برای این نمونه
 const movement=['318','98']
 const dialogs=film.map(s=>s.dialog.filter(d=>d.name===name))
 const vals=film.map((s,i)=>{
 const j=ids.indexOf((i+1).toString(16))
 if(trait===1)return j<0?0:1
 if(j<0)return null
 if(trait===0)return dialogs[i].length
 return trait===4?+movement[person][j]:+marks[trait-2][j]
 })
 return `<section class="stack"><div class="row spread"><details class="picker"><summary id="personToggle">${name} · ${job}<i class="ri-arrow-down-s-line"></i></summary>
 <div><input type="search" aria-label="جستجوی شخصیت" placeholder="نام یا نقش را جستجو کن" oninput="filterPeople(this)"><div class="options">${people.map(([n,r,j],i)=>`<button class="${i===person?'tonal':''}" onclick="selectPerson(${i})">${n}<small>${r} · ${j}</small></button>`).join('')}</div><small hidden>شخصیتی پیدا نشد</small></div></details>
 <button class="text" onclick="showPerson(0,person)">پرونده کامل ${name}<i class="ri-arrow-left-line"></i></button></div>
 ${scorePanel(sampleMarks(0,person))}<h2>مسیر ${name} در داستان</h2>${choose(names,'trait',trait)}
 ${curve(vals,true,trait===0,trait===1,3)}</section>
 <section><h2>دیالوگ‌های ${name}</h2>${dialogs.map((arr,i)=>arr.length?'<div class="speech"><small>'+num(i+1)+' · '+film[i].title+'</small><div>'+arr.map(d=>'<p>'+d.line+'</p>').join('')+'</div></div>':'').join('')}</section>`
}
function filterPeople(input){
 const list=[...document.querySelectorAll('.options button')]
 list.forEach(b=>b.hidden=!b.textContent.includes(input.value.trim()))
 input.parentElement.lastElementChild.hidden=list.some(b=>!b.hidden)
}
document.addEventListener('click',e=>{const el=document.querySelector('.picker[open]');if(el&&!el.contains(e.target))el.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const el=document.querySelector('.picker[open]');if(el){el.open=false;el.firstChild.focus()}}})
// continuous
function start(){
 go('progress')
 let stage=0
 const labels=['آماده‌سازی گزارش','مرتب‌سازی صحنه‌ها','ترسیم نمودارها']
 $('status').textContent=labels[0];$('bar').value=1
 reveal($('progress').querySelector('.loader'),0,8,250)
 timer=setInterval(()=>{
 stage++
 if(stage===labels.length){go('report');return}
 $('bar').value=stage+1;reveal($('status'),0,7,260);$('status').textContent=labels[stage]
 },760)
}


function draw(animate=true,index){
 const root=$('evidence')
 const render=i=>i<4?[overview,stats,charts,profile][i]():coverage(i-4)
 if(index!=null){
  const section=root.children[index],controls='button,select,summary',idx=[...section.querySelectorAll(controls)].indexOf(document.activeElement)
  section.innerHTML=render(index)
  if(idx>=0)section.querySelectorAll(controls)[idx]?.focus({preventScroll:true})
  return
 }
 for(const i of [2,3])Object.assign(plots[i],{zoom:0,offset:0})
 root.innerHTML=[...$('topics').children].map((b,i)=>`<section class="chapter stack" aria-label="${b.textContent}">${render(i)}</section>`).join('')
}
function report(i){
 current=i
 tabs('topics',i)
 $('evidence').children[i].scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
}
function activeChapter(root,bar,container){
 const bottom=container?container.scrollTop+container.clientHeight>=container.scrollHeight-2:scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const threshold=bar.getBoundingClientRect().bottom+30
 return bottom?root.children.length-1:Math.max(0,[...root.children].findLastIndex(el=>el.getBoundingClientRect().top<=threshold))
}
window.addEventListener('scroll',()=>{
 if($('report').hidden||!$('evidence').children.length)return
 const i=activeChapter($('evidence'),$('topics'))
 if(current!==i)tabs('topics',current=i)
},{passive:true})
