// Independent sample snapshots. No file names or editor text are stored here.
const works=[
 {title:'یک دقیقه سکوت',genre:'درام اجتماعی',cast:people,versions:[
  [2,[8,7,6,7,8,6],15,71,'سکوت پایانی در گفت‌وگوی رها و کاوه از پیش توضیح داده می‌شود. در نتیجه شنیدن ضربه‌های قاشق اطلاعات تازه‌ای به تماشاگر نمی‌دهد.'],
  [5,[8,8,7,8,9,8],13,62,'حذف دو صحنه از راهرو، تماس مهین را به کشف کفش‌ها نزدیک‌تر کرده. هنوز چند جمله از رها همان چیزی را تکرار می‌کند که از صدای قدم‌ها شنیده‌ایم.'],
  [8,scores.map(x=>x[1]),film.length,lines.length,'پایان با صدا کامل می‌شود. سکوت صحنه یازدهم به شنونده فرصت می‌دهد که پاسخ مهین را خودش کشف کند.']
 ]},
 {title:'صدای طبقه چهارم',genre:'درام معمایی',cast:[['لیلا','نقش اصلی','تعمیرکار آسانسور','1234'],['نادر','مکمل مرد','سرایدار','24'],['صدای زن','مادر لیلا','گوینده آسانسور','13']],versions:[
  [1,[7,6,7,7,8,7],6,19,'در دو رفت‌وبرگشت میان طبقات، نادر راز صدای ضبط‌شده را زود تعریف می‌کند. فرصت کشف برای لیلا کوتاه است.'],
  [6,[8,7,8,7,9,9],4,11,'نوار ناتمام مادر یک معمای شخصی می‌سازد. قطع برق زمان جست‌وجو را محدود می‌کند و ضبط صدای دو فنجان، تصمیم لیلا برای ساختن خاطره‌ای تازه را نشان می‌دهد.']
 ]}
]
const historyRows=works.flatMap((w,k)=>w.versions.map(([day,points,scenes,talk,note],i)=>({
 k,i,day,date:num(day)+' دی ۱۴۰۵',points,scenes,talk,note,score:+(sum(points)/points.length).toFixed(1),title:w.title
}))).sort((a,b)=>b.day-a.day)
const versions=k=>historyRows.filter(v=>v.k===k)
const versionLabel=v=>'نسخه '+num(v.i+1)
const normalize=s=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
const scoreText=n=>'<strong class="stars"><i class="ri-star-fill"></i>'+num(n)+'</strong>'
const newAnalysis='<button class="solid" onclick="navigate(\'home\')"><i class="ri-add-line"></i>تحلیل جدید</button>'
function reportRows(rows){
 return rows.map(v=>`<div class="historyRow">
 <button class="openReport ${v===historyRows[0]?'saved':''}" onclick="openVersion(${v.k},${v.i})"><i class="ri-file-chart-line"></i><span>${v.title}<small>${works[v.k].genre}</small></span></button>
 <span>${versionLabel(v)}</span><small>${v.date}</small>${scoreText(v.score)}
 <button class="text" onclick="compareView(${v.k},${v.i})"><i class="ri-arrow-left-right-line"></i>مقایسه</button></div>`).join('')
}
function dashboardView(){
 const last=historyRows[0]
 $('dashboard').innerHTML=`<div class="row spread"><h1>داشبورد</h1>${newAnalysis}</div>
 <div class="dashHero"><div><small>آخرین تحلیل · ${last.date}</small><h2>${last.title}</h2>
 <button class="text" onclick="openVersion(0,2)">مشاهده گزارش<i class="ri-arrow-left-line"></i></button></div>
 <div class="trend"><small>امتیاز در بازنویسی‌ها</small>${versions(0).reverse().map(v=>`<button onclick="openVersion(0,${v.i})">${versionLabel(v)}<meter max="10" value="${v.score}"></meter>${num(v.score)}</button>`).join('')}</div></div>
 <div class="row spread"><h2>گزارش‌های اخیر</h2><button class="text" onclick="navigate('reports')">همه گزارش‌ها<i class="ri-arrow-left-line"></i></button></div>
 ${reportRows(historyRows.slice(0,3))}
 <h2 class="space">پرونده شخصیت‌ها</h2>${bookButtons()}`
}
function reportList(){
 $('reports').innerHTML=`<div class="row spread"><h1>گزارش‌ها</h1>${newAnalysis}</div>
 <div class="tools row"><label><i class="ri-search-line"></i><input id="findReport" type="search" placeholder="جست‌وجوی عنوان، ژانر یا نسخه" aria-label="جستجوی گزارش" oninput="filterReports()"></label>
 <select id="bookFilter" aria-label="انتخاب فیلمنامه" onchange="filterReports()"><option value="">انتخاب فیلمنامه</option>${works.map((w,k)=>'<option value="'+k+'">'+w.title+'</option>').join('')}</select>
 ${reportTools()}</div>
 <div class="historyRow labels"><span>فیلمنامه</span><span>نسخه</span><span>تاریخ تحلیل</span><span>امتیاز</span><span></span></div>
 <div id="results" aria-live="polite"></div>`
 filterReports()
}
function openVersion(k,i){
 const v=versions(k).find(v=>v.i===i)
 if(v===historyRows[0])return go('report')
 $('archive').innerHTML=`<div class="row spread"><h1>${v.title}</h1><button class="tonal" onclick="compareView(${k},${i})">مقایسه نسخه‌ها</button></div>
 <p class="intro">${versionLabel(v)} · ${v.date}</p>
 <section class="grades"><div><small>امتیاز کلی</small><div class="grade">${scoreText(v.score)}</div></div>
 <div class="criteria">${scores.map(([name],j)=>`<div><div class="row spread">${name}<b>${num(v.points[j])}</b></div><meter max="10" value="${v.points[j]}"></meter></div>`).join('')}</div></section>
 <h2 class="space">خلاصه تحلیل</h2><p class="archiveText">${v.note}</p>
 <div class="facts"><div>${num(v.scenes)} صحنه</div><div>${num(v.talk)} نوبت دیالوگ</div></div>`
 go('archive')
}
function compareView(k,i){
 const choices=versions(k).reverse()
 const other=i===0?1:i-1
 const options=choices.map(v=>'<option value="'+v.i+'">'+versionLabel(v)+' · '+v.date+'</option>').join('')
 $('compare').innerHTML=`<h1>مقایسه نسخه‌ها</h1><p class="intro">${works[k].title}</p>
 <div class="pair"><label>نسخه مبنا<select id="base">${options}</select></label><button aria-label="جابجایی نسخه‌ها" id="swap"><i class="ri-arrow-left-right-line"></i></button><label>نسخه مقایسه<select id="next">${options}</select></label></div>
 <div id="diff" aria-live="polite"></div>`
 const a=$('base'),b=$('next')
 a.value=Math.min(i,other);b.value=Math.max(i,other)
 function refresh(){
  for(const s of [a,b])for(const opt of s.options)opt.disabled=opt.value===(s===a?b:a).value
  const x=choices[a.value],y=choices[b.value]
  const rows=[['امتیاز کلی',x.score,y.score],...scores.map(([n],j)=>[n,x.points[j],y.points[j]]),['صحنه',x.scenes,y.scenes],['نوبت دیالوگ',x.talk,y.talk]]
  $('diff').innerHTML=`<table><thead><tr><th>معیار</th><th>${versionLabel(x)}</th><th>${versionLabel(y)}</th><th>تغییر</th></tr></thead><tbody>${rows.map(([n,u,v],j)=>{
   const d=+(v-u).toFixed(1)
   return `<tr><td>${n}</td><td>${num(u)}</td><td>${num(v)}</td><td class="${j<7&&d?(d>0?'up':'down'):''}">${d?'<bdi dir="ltr">'+(d>0?'+':'−')+num(Math.abs(d))+'</bdi>':'بدون تغییر'}</td></tr>`
  }).join('')}</tbody></table><div class="notes">${[x,y].map(v=>'<div><h3>'+versionLabel(v)+'</h3><p>'+v.note+'</p></div>').join('')}</div>`
  reveal($('diff'),0,5,220)
 }
 a.onchange=b.onchange=refresh
 $('swap').onclick=()=>{const old=a.value;a.value=b.value;b.value=old;refresh()}
 refresh();go('compare')
}
