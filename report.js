let current=0,person=0,metric=0,trait=0,timer
const scores=[['داستان',9],['شخصیت‌پردازی',8],['ریتم',7.5],['دیالوگ',8.5],['روایت با تصویر و صدا',9.5],['پایان‌بندی',8.5]]
const grade=sum(scores.map(a=>a[1]))/scores.length
const link=(i,s)=>`<button class="text" onclick="report(${i})">${s}<i class="ri-arrow-left-line"></i></button>`
function counts(detail=false){
 const fields=[[film.length,'صحنه'],[people.length,'شخصیت'],[new Set(film.map(s=>s.place)).size,'فضای فیلم‌برداری'],[lines.length,'نوبت دیالوگ']]
 if(detail)fields.push(['حدود '+num(pages),'صفحه A4'],[total,'کل واژه‌ها'],[num(Math.round(spoken/total*100))+'٪','سهم دیالوگ از متن'],[film.filter(s=>!s.dialog.length).length,'صحنه بی‌دیالوگ'])
 return '<div class="facts">'+fields.map(([n,s])=>'<div><strong>'+num(n)+'</strong><small>'+s+'</small></div>').join('')+'</div>'
}
function overview(){
 return `<section class="grades"><div><small>امتیاز کلی</small><div class="grade"><i class="ri-star-fill"></i> ${num(grade)} <small>از ۱۰</small></div></div><div class="criteria">${scores.map(([k,n])=>`<div><div class="row spread">${k}<b>${num(n)}</b></div><meter min="0" max="10" value="${n}"></meter></div>`).join('')}</div></section>
 <section class="review"><h2>خلاصه تحلیل</h2>
 <p>«یک دقیقه سکوت» وقتی بیشترین اثر را دارد که تماشاگر خودش جای یک صدا را خالی حس می‌کند. پنج ضرب به‌جای شش ضرب، خیلی زود یک معمای شنیداری می‌سازد. پایان هم با همان الگو جواب می‌دهد. برای همین روایت با تصویر و صدا بالاترین نمره را گرفته.</p>
 <p>افت اصلی ریتم بین صحنه‌های پنجم و ششم است. بعد از کشف کفش، دو گفت‌وگوی پیاپی دوباره به حذف اسم مهین برمی‌گردند. تماس تلفنی در صحنه هفتم تعلیق را برمی‌گرداند، چون سؤال کوتاه «دختره رسید؟» سرنوشت شخصیت را مهم‌تر از عنوان شغلی او می‌کند.</p>
 <p>رها و کاوه دو نگاه متفاوت به مسئولیت پخش دارند. هزینه تصمیم رها وقتی ملموس می‌شود که نام خودش را هم کنار می‌گذارد. تغییر نظر کاوه کمتر در متن دیده می‌شود و همین، امتیاز شخصیت‌پردازی را پایین آورده. در مقابل، پروین بدون توضیح اضافه و فقط با یک جفت کفش، پایان نمایش را عوض می‌کند.</p>
 <p>در صحنه یازدهم، جذابیت به اوج می‌رسد و تعداد دیالوگ‌ها به صفر می‌رسد. ضربه‌های قاشق برای فهمیدن اینکه مهین تا آخر گوش داده کافی‌اند. سؤال آخر رها بخشی از این کشف را زودتر از مخاطب به زبان می‌آورد.</p></section>
 ${counts()}
 <div class="split"><section><div class="row spread"><h2>سیر جذابیت داستان</h2>${link(2,'نمودارها')}</div>${curve(series[0][1],false)}</section>
 <section><div class="row spread"><h2>شخصیت‌ها</h2>${link(3,'همه شخصیت‌ها')}</div>${people.slice(0,3).map(([name,role,job],i)=>`<button class="role" onclick="person=${i};report(3)"><b>${name[0]}</b><span>${name}<small>${job}</small></span><small>${role}</small><i class="ri-arrow-left-s-line"></i></button>`).join('')}</section></div>${castPreview()}<section class="cvLinks">${['کیفیت فیلمنامه','بازار و مخاطب','برآورد تولید','فروش و پیگیری'].map((n,i)=>link(i+4,n)).join('')}</section>`
}
function share(value,total){
 const percent=Math.round(value*100/total)
 return '<div class="share"><b>'+num(percent)+'٪</b><i><em style="width:'+percent+'%"></em></i></div>'
}
function stats(){
 return counts(true)+`<section class="timeline"><div class="row spread"><h2>خط زمانی صحنه‌ها</h2><small>زمان‌بندی پیشنهادی</small></div>
 <div class="ruler">${Array.from({length:5},(_,i)=>'<small>'+clock(elapsed*i/4)+'</small>').join('')}</div>
 <div class="rail">${film.map((s,i)=>`<button style="flex:${s.len};background:${colors[i]}" aria-label="صحنه ${num(i+1)}، ${s.title}، ${clock(s.start)} تا ${clock(s.start+s.len)}" onclick="pinScene(${i})"><span>صحنه ${num(i+1)} · ${s.title}<br><b dir="ltr">${clock(s.start)} – ${clock(s.start+s.len)}</b></span></button>`).join('')}</div>
 <div class="legend">${film.map((s,i)=>`<button onclick="pinScene(${i})"><i style="background:${colors[i]}"></i>${num(i+1)}. ${s.title}</button>`).join('')}</div></section>
 <section><h2>کنش و گفتار</h2><table><thead><tr><th>صحنه</th><th>فضا</th><th>کنش</th><th>دیالوگ</th><th>نوبت گفتار</th></tr></thead><tbody>${film.map((s,i)=>`<tr><td>${num(i+1)} · ${s.title}</td><td>${s.place}</td><td>${share(s.action,s.action+s.spoken)}</td><td>${share(s.spoken,s.action+s.spoken)}</td><td>${num(s.dialog.length)}</td></tr>`).join('')}</tbody></table></section>`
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
 ['جذابیت',[7,6,7,8,7,5,9,7,8,9,10,8]],
 ['تعلیق',[6,5,6,8,6,6,9,7,8,9,10,3]],
 ['هیجان',[5,4,5,7,6,4,8,7,7,9,10,5]],
 ['فشار زمان',[3,5,4,4,5,7,8,8,9,10,10,1]],
 ['شدت عاطفی',[4,3,5,4,7,5,8,5,6,8,10,9]],
 ['دیالوگ',film.map(s=>s.dialog.length)]]
function castPreview(){
 return `<section class="castPreview"><div class="row spread"><h2>حضور شخصیت‌ها در صحنه‌ها</h2>${link(3,'بررسی شخصیت‌ها')}</div>
 ${people.map(([name,,,ids],i)=>`<button class="castLine" onclick="person=${i};trait=0;report(3)">${name}<span>${film.map((s,j)=>`<b class="${ids.includes((j+1).toString(16))?'on':''}" title="صحنه ${num(j+1)} · ${s.title}"></b>`).join('')}</span><small>${num(ids.length)} صحنه <i class="ri-arrow-left-s-line"></i></small></button>`).join('')}</section>`
}
function charts(){
 const [name,vals]=series[metric]
 return `<section class="stack"><div class="row spread"><h2>کاوش نمودارها</h2>${link(3,'نمودار شخصیت‌ها')}</div>${choose(series.map(a=>a[0]),'metric',metric)}
 ${curve(vals,true,name==='دیالوگ')}</section>${castPreview()}`
}
function selectPerson(i){person=i;draw();document.querySelector('#personToggle').focus({preventScroll:true})}
function profile(){
 const [name,role,job,ids,...marks]=people[person]
 const names=['دیالوگ','حضور','غم','شادی','تحرک']
 // شدت حرکت در صحنه‌های حضور، فقط برای این نمونه
 const movement=['425744268644','4654','423343','111','5745','482','4654','56']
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
 <h2>مسیر ${name} در داستان</h2>${choose(names,'trait',trait)}
 ${curve(vals,true,trait===0,trait===1)}</section>
 <section><h2>دیالوگ‌های ${name}</h2>${dialogs.map((arr,i)=>arr.length?'<div class="speech"><small>'+num(i+1)+' · '+film[i].title+'</small><div>'+arr.map(d=>'<p>'+d.line+'</p>').join('')+'</div></div>':'').join('')}</section>`
}
function filterPeople(input){
 const list=[...document.querySelectorAll('.options button')]
 list.forEach(b=>b.hidden=!b.textContent.includes(input.value.trim()))
 input.parentElement.lastElementChild.hidden=list.some(b=>!b.hidden)
}
document.addEventListener('click',e=>{const el=document.querySelector('.picker[open]');if(el&&!el.contains(e.target))el.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const el=document.querySelector('.picker[open]');if(el){el.open=false;el.firstChild.focus()}}})
function draw(animate=true){
 const focus=document.activeElement,idx=[...$('evidence').querySelectorAll('button,select')].indexOf(focus)
 $('evidence').innerHTML=current<4?[overview,stats,charts,profile][current]():coverage(current-4)
 if(current>=4)bindCoverage($('evidence'),'demo-silence-v3')
 if(animate)contentMotion(current)
 if(idx>=0)$('evidence').querySelectorAll('button,select')[idx]?.focus({preventScroll:true})
}
function report(i){
 if(i===current)return
 chartOffset=0
 const previous=current
 current=i;tabs('topics',i);draw(false);contentMotion(previous)
 if(scrollY>0)scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
}
function start(){
 go('progress')
 let stage=0
 const labels=['آماده‌سازی گزارش نمونه','مرتب‌سازی صحنه‌ها','ترسیم نمودارها']
 $('status').textContent=labels[0];$('bar').value=1
 reveal($('progress').querySelector('.loader'),0,8,250)
 timer=setInterval(()=>{
 stage++
 if(stage===labels.length){go('report');return}
 $('bar').value=stage+1;reveal($('status'),0,7,260);$('status').textContent=labels[stage]
 },760)
}

