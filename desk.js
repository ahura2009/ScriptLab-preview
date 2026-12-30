// Browser-only workspace, independent from signed accounts.
const planPrefix='sl.plan.v1.'
function planPrefixKey(id){return planPrefix+id}
const studioWindow=()=>document.querySelector('#projects iframe').contentWindow
const plan=document.createElement('section')
plan.id='planDesk'
plan.hidden=true
$('projects').after(plan)
// Each observation is tied to a scene where this person appears.
const journeys=[
 [
  {points:[[2,'شنیدن صدای نامعلوم','ایوی هنوز مطمئن نیست چه شنیده. تبلت را خاموش می‌کند تا دوباره گوش بدهد.'],[7,'درخواست کمک','حالا خطر را جدی می‌گیرد. از پشت در مادرش را صدا می‌زند تا تنها نماند.'],[10,'تردید','مادر از کمد برمی‌گردد اما او را آرام نمی‌کند. ایوی دوباره می‌پرسد «مامان؟»؛ این بار انگار می‌خواهد مطمئن شود که او واقعاً مادرش است.']],links:[[1,'فرزند','از مادر انتظار محافظت دارد. سکوت آخر این اطمینان را از بین می‌برد.']]},
  {points:[[7,'نگرانی','با شنیدن فریاد دخترش می‌دود.'],[2,'ناباوری','با شوخی سراغ کمد می‌رود. بعد از بازگشت، احساسش روشن نیست.']],links:[[0,'مادر','برای آرام کردن ایوی وارد اتاق می‌شود اما هنگام خروج پاسخ او را نمی‌دهد.']]}
 ],[
  {points:[[3,'جست‌وجو','لیلا به ساختمان کودکی‌اش برمی‌گردد. فکر می‌کند تعمیر آسانسور راهی برای شنیدن دوبارهٔ صدای مادرش است.'],[6,'شتاب','وقتی متوجه می‌شود برق به‌زودی قطع خواهد شد، تصمیم می‌گیرد ضبط را همان‌جا بررسی کند.'],[8,'شناخت','صدای کودکی خودش را در ضبط می‌شنود.'],[2,'پذیرش','به جای تعمیر گذشته صدای تازه‌ای ضبط می‌کند.']],links:[[1,'همسایهٔ قدیمی','نادر شاهد گذشتهٔ خانواده است.'],[2,'دختر','می‌خواهد صدای مادرش را حفظ کند.']]},
  {points:[[6,'احتیاط','نگران پایان مهلت تحویل ساختمان است.'],[2,'همراهی','با دو فنجان چای پشت شیشه می‌ماند.']],links:[[0,'سرایدار','از یادآوری مهلت به همراهی با لیلا می‌رسد.'],[2,'همسایه','خانواده را از گذشته می‌شناسد.']]},
  {points:[[null,'صدای رسمی','شمارهٔ طبقه را اعلام می‌کند.'],[null,'خطاب شخصی','میان ضبط، دخترش را خطاب می‌کند.']],links:[[0,'مادر','خطاب شخصی، معنای صدای ضبط‌شده را تغییر می‌دهد.'],[1,'همسایه','در ساختمان محل کار نادر زندگی می‌کرده است.']]}
 ]]
function manageProject(id,title){
 const k=Number(id.match(/^work\.(\d+)$/)?.[1])-1
 const book=works[k]
 const reports=book?versions(k):[]
 plan.innerHTML=`<div class="row spread"><h1>${escapeText(title)}</h1><button class="border" disabled id="toWrite">ادامه نگارش</button></div>
 <div class="row spread blockTitle"><h2>نسخه‌های گزارش</h2>
 ${reports.length>1?'<button class="tonal" id="compareReports"><i class="ri-arrow-left-right-line"></i>مقایسه نسخه‌ها</button>':''}</div>
 ${reports.length?reportRows(reports):'<p>هنوز گزارشی برای این پروژه ثبت نشده.</p>'}
 <div class="row blockTitle">${book?'<button class="tonal" id="toCast">بررسی شخصیت‌ها</button>':''}
 ${book||id.startsWith('file.')?'<button class="text" id="toChat">گفتگو درباره متن</button>':''}</div>`
 if($('compareReports'))$('compareReports').onclick=()=>compareView(k,reports[0].i)
 if($('toCast'))$('toCast').onclick=()=>openSample(k,'cast')
 if($('toChat'))$('toChat').onclick=()=>book?openSample(k,'assistant'):discuss(id)
 go('planDesk')
}
let compactBeforeChat=false
function deskLayout(id,from){
 if(id==='assistant'&&from!=='assistant'){
  compactBeforeChat=document.body.classList.contains('compact')
  if(!compactBeforeChat)$('collapse').click()
 }else if(from==='assistant'&&id!=='assistant'&&document.body.classList.contains('compact')!==compactBeforeChat)$('collapse').click()
}
function deskHome(){
 const latest=works.map((w,k)=>versions(k)[0]).sort((a,b)=>b.day-a.day)
 const prior=historyRows.find(v=>v.i>0)
 $('dashboard').innerHTML=`<div class="row spread"><h1>${myPrefs.name?escapeText(myPrefs.name)+'، خوش اومدی':'میز کار'}</h1><small>${new Date().toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'})}</small></div>
 <div class="dashStart"><div><h2>تحلیل فیلمنامهٔ جدید</h2><p>ریتم داستان، مسیر شخصیت‌ها و کیفیت دیالوگ‌ها رو بررسی کن.</p>
 <div class="row"><button class="solid" id="startAnalysis" onclick="navigate('home')"><i class="ri-sparkling-2-line"></i>شروع تحلیل جدید</button>
 <button class="text" onclick="navigate('home');source(1)">ورود متن<i class="ri-arrow-left-line"></i></button></div></div>
 <svg viewBox="0 0 360 200" aria-hidden="true"><defs><pattern id="dotGrid" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1" fill="#569bff" opacity=".38"/></pattern></defs>
 <rect width="360" height="200" fill="url(#dotGrid)"/><g transform="translate(104 14) rotate(-8 76 86)"><rect x="14" y="6" width="142" height="162" rx="10" fill="#0b336b" stroke="#226bca"/><rect width="142" height="162" rx="10" fill="#0a2148" stroke="#529fff"/>
 ${[54,98,90,44,106,65,58].map((w,j)=>'<rect x="'+(122-w)+'" y="'+(22+j*18)+'" width="'+w+'" height="5" rx="2.5" fill="'+(j?'#386198':'#91cdff')+'"/>').join('')}</g>
 <path d="M22 151 Q72 150 105 109 T176 105 T257 72 T331 34" fill="none" stroke="#54d6ff" stroke-width="3"/>${[[105,109],[176,105],[257,72],[331,34]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="6" stroke="#a9efff" fill="#006afa" stroke-width="3"/>').join('')}</svg></div>
 <div class="row spread"><h2>آخرین تحلیل‌ها</h2><button class="text" onclick="navigate('reports')">همه گزارش‌ها<i class="ri-arrow-left-line"></i></button></div>
 <div class="recentAnalysis">${latest.map(v=>`<button onclick="openVersion(${v.k},${v.i})"><div class="row spread"><small>${v.date}</small>${scoreText(v.score)}</div><h3>${v.title}</h3><div class="row spread"><small>${versionLabel(v)}　 ·　 ${num(v.scenes)} صحنه　 ·　 ${num(works[v.k].cast.length)} شخصیت</small><i class="ri-arrow-left-line"></i></div></button>`).join('')}</div>
 ${prior?`<button class="revision" onclick="compareView(${prior.k},${prior.i})"><i class="ri-git-compare-line"></i><span>تغییرات «${prior.title}»<small>از ${versionLabel(versions(prior.k)[1])} تا ${versionLabel(prior)}</small></span><b>${num(+(prior.score-versions(prior.k)[1].score).toFixed(1))} امتیاز رشد</b><span>مقایسه نسخه‌ها <i class="ri-arrow-left-line"></i></span></button>`:''}`
}
const myPrefs={name:'',enter:true,hints:true}
try{Object.assign(myPrefs,JSON.parse(localStorage.getItem('sl.ui.v1')))}catch{}
const settings=$('settings')
const prefGroup=(icon,title,items)=>{
 const group=document.createElement('section')
 group.className='settingGroup'
 group.innerHTML='<h2><i class="ri-'+icon+'-line"></i>'+title+'</h2>'
 group.append(...items)
 $('defaults').before(group)
}
prefGroup('contrast-2','خواندن و نمایش',[...settings.querySelectorAll('.preference')])
$('defaults').insertAdjacentHTML('beforebegin','<label class="preference">ارسال با Enter<input type="checkbox" id="sendEnter"></label><label class="preference">نمایش پرسش‌های پیشنهادی<input type="checkbox" id="showPrompts"></label><small id="prefMessage" role="status"></small>')
prefGroup('chat-3','گفتگو',[$('sendEnter').parentNode,$('showPrompts').parentNode])
$('sendEnter').checked=myPrefs.enter
$('showPrompts').checked=myPrefs.hints
function saveUi(){
 myPrefs.enter=$('sendEnter').checked
 myPrefs.hints=$('showPrompts').checked
 try{localStorage.setItem('sl.ui.v1',JSON.stringify(myPrefs))}catch{$('prefMessage').textContent='ذخیره تنظیمات انجام نشد'}
}
for(const id of ['sendEnter','showPrompts'])$(id).oninput=saveUi
$('defaults').addEventListener('click',()=>{$('sendEnter').checked=$('showPrompts').checked=true;saveUi()})

const profileFields=[['name','نام و نام خانوادگی'],['phone','شماره موبایل'],['job','شغل'],['about','درباره من'],['writing','سابقه نویسندگی'],['coding','سابقه برنامه‌نویسی']]
document.body.insertAdjacentHTML('beforeend',`<dialog id="profileSheet" aria-labelledby="profileTitle"><form id="profileForm">
 <div class="row spread"><h2 id="profileTitle">پروفایل</h2><button type="button" aria-label="بستن" onclick="this.closest('dialog').close()"><i class="ri-close-line"></i></button></div>
 <div class="row portrait"><span id="avatar"></span><input type="file" id="photoFile" accept="image/png,image/jpeg,image/webp" hidden><button type="button" class="tonal" onclick="document.getElementById('photoFile').click()">افزودن عکس</button><button type="button" id="dropPhoto">حذف عکس</button></div>
 <div class="profileFields">${profileFields.map(([key,label],i)=>'<label>'+label+(i<3?'<input name="'+key+'" maxlength="60" '+(key==='phone'?'dir="ltr" type="tel" inputmode="tel"':'')+'>':'<textarea rows="2" name="'+key+'" maxlength="650"></textarea>')+'</label>').join('')}</div>
 <small id="profileStatus" role="status">اطلاعات فقط در این مرورگر ذخیره می‌شود.</small>
 <div class="row spread"><a href="./" id="exitPreview"><i class="ri-logout-box-r-line"></i> خروج از حساب</a><button type="submit" class="solid">ذخیره تغییرات</button></div></form></dialog>`)
let avatarDraft=''
function portrait(target,src){
 target.innerHTML='<i class="ri-user-3-line"></i>'
 if(src?.startsWith('data:image/jpeg;base64,')){
  const img=new Image()
  img.src=src;img.alt=''
  target.replaceChildren(img)
 }
}
function previewAvatar(src){
 avatarDraft=src
 portrait($('avatar'),src)
 $('dropPhoto').hidden=!src
}
portrait($('myProfile'),myPrefs.photo)
$('myProfile').onclick=()=>{
 for(const [key] of profileFields)$('profileForm').elements.namedItem(key).value=myPrefs[key]??(key==='phone'?'09000000001':'')
 previewAvatar(myPrefs.photo||'')
 $('profileStatus').textContent='اطلاعات فقط در این مرورگر ذخیره می‌شود.'
 $('profileSheet').showModal()
}
$('dropPhoto').onclick=()=>previewAvatar('')
$('photoFile').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 const save=$('profileForm').querySelector('[type=submit]')
 save.disabled=true
 try{
  if(file.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
  const src=await createImageBitmap(file)
  const canvas=document.createElement('canvas'),side=Math.min(src.width,src.height)
  canvas.width=canvas.height=256
  canvas.getContext('2d').drawImage(src,(src.width-side)/2,(src.height-side)/2,side,side,0,0,256,256)
  src.close()
  previewAvatar(canvas.toDataURL('image/jpeg',.88))
  $('profileStatus').textContent='برای ثبت عکس، تغییرات را ذخیره کن.'
 }catch{$('profileStatus').textContent='عکس JPG، PNG یا WebP تا ۵ مگابایت انتخاب کن.'}
 finally{save.disabled=false}
}
$('profileForm').onsubmit=e=>{
 e.preventDefault()
 const values={...myPrefs,photo:avatarDraft}
 for(const [key] of profileFields)values[key]=e.target.elements.namedItem(key).value.trim()
 if(values.phone&&!/^\+?[\d۰-۹٠-٩ ()-]{7,20}$/.test(values.phone)){$('profileStatus').textContent='شماره موبایل را بررسی کن.';return}
 try{localStorage.setItem('sl.ui.v1',JSON.stringify(values))}catch{$('profileStatus').textContent='ذخیره انجام نشد.';return}
 Object.assign(myPrefs,values)
 portrait($('myProfile'),myPrefs.photo)
 $('profileSheet').close()
 if(!$('dashboard').hidden)deskHome()
}
function castShelf(){
 const root=$('cast')
 root.innerHTML=`<h1>شخصیت‌ها</h1><div class="castBar row">
 <select id="castBook" aria-label="انتخاب فیلمنامه"><option value="">همه فیلمنامه‌ها</option>${works.map((w,k)=>'<option value="'+k+'">'+w.title+'</option>').join('')}</select>
 <button popovertarget="roleFilter" aria-label="فیلتر شخصیت‌ها" title="فیلتر" id="filterCast"><i class="ri-filter-3-line"></i></button>
 <div popover id="roleFilter"><label>نقش<select id="roleMode"><option value="">همه نقش‌ها</option><option value="lead">اصلی</option><option value="other">مکمل و سایر نقش‌ها</option></select></label></div>
 <button popovertarget="castOrder" id="sortCast" aria-label="مرتب‌سازی شخصیت‌ها" title="مرتب‌سازی"><i class="ri-sort-desc"></i></button>
 <div popover id="castOrder"><label>مرتب‌سازی<select id="sortMode"><option value="">ترتیب فیلمنامه</option><option value="name">نام</option><option value="many">بیشترین حضور</option><option value="few">کمترین حضور</option></select></label></div>
 <input id="castFind" type="search" placeholder="نام شخصیت یا نقش" aria-label="جستجوی شخصیت" hidden>
 <button id="findCast" aria-label="جستجوی شخصیت" aria-expanded="false"><i class="ri-search-line"></i></button></div>
 <small id="castTotal"></small><div class="castCards"></div>`
 $('castBook').value=castKey
 const grid=root.querySelector('.castCards')
 function paint(){
  castKey=$('castBook').value
  const term=normalize($('castFind').value),sort=$('sortMode').value,filter=$('roleMode').value
  $('filterCast').classList.toggle('picked',!!filter)
  $('sortCast').classList.toggle('picked',!!sort)
  const entries=works.flatMap((w,k)=>w.cast.map(([name,role,,ids],i)=>({k,i,name,role,total:ids.length})))
   .filter(c=>(!castKey||c.k===+castKey)&&(!filter||(filter==='lead')===c.role.includes('اصلی'))&&normalize(c.name+c.role).includes(term))
  if(sort)entries.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'fa'):(b.total-a.total)*(sort==='many'?1:-1))
  $('castTotal').textContent=entries.length?num(entries.length)+' شخصیت':'شخصیتی پیدا نشد'
  sortedMotion(grid,entries.map(c=>`<article data-motion-key="${c.k}-${c.i}"><div class="row"><b class="initial">${c.name[0]}</b><div><h3>${c.name}</h3><small>${c.role} · ${num(c.total)} صحنه</small></div></div><div class="row spread"><small>${castKey?'':works[c.k].title}</small><button class="text" onclick="showPerson(${c.k},${c.i})">بررسی <i class="ri-arrow-left-line"></i></button></div></article>`).join(''))
 }
 $('findCast').onclick=()=>{
  const f=$('castFind')
  f.hidden=!f.hidden;$('findCast').setAttribute('aria-expanded',String(!f.hidden))
  if(f.hidden){f.value='';paint()}else f.focus()
 }
 $('castFind').oninput=paint
 $('castFind').onkeydown=e=>{if(e.key==='Escape')$('findCast').click()}
 for(const id of ['castBook','roleMode','sortMode'])$(id).onchange=e=>{e.target.closest('[popover]')?.hidePopover();paint()}
 paint()
}
const emotionalTraces=[
 [{bond:[5,9,10],hope:[8,7,2],care:[4,8,10],progress:[1,6,2]},{bond:[9,4],hope:[9,5],care:[8,4],progress:[5,2]}],
 [{bond:[6,7,10,9],hope:[4,6,7,9],care:[4,7,9,3],progress:[2,4,7,9]},{hope:[5,8],care:[8,3],progress:[3,8]},{}]
]
function soloPerson(k,i){
 const [name,role,,ids]=works[k].cast[i],data=readBio(k,i),{points,links}=journeys[k][i]
 const root=$('dossier'),n=versions(k)[0].scenes
 const stages=points.map(([,stage,action],j)=>`<li><small>صحنه ${num(+ids[j])}</small><h3>${stage}</h3><p>${action}</p></li>`).join('')
 const traits=[['اطلاعات فردی',[1,2,0,3,4]],['انگیزه و باورها',[5,6,7,8]],['رفتار و گفتار',[9,10,13,12,11,14]]]
 const traces=emotionalTraces[k][i]
 const metrics=[['ترس',points.map(p=>p[0])],['نگرانی',traces.care],['امید',traces.hope],['دلبستگی',traces.bond],['نزدیکی به هدف',traces.progress],['حضور در صحنه',Array.from({length:n},(_,j)=>Number(ids.includes(String(j+1))))]].filter(([,v])=>v?.[0]!=null)
 root.innerHTML=`<div class="row spread"><div class="row"><b class="initial">${name[0]}</b><h1>${name}</h1><small>${role}</small></div>
 <div class="row"><button class="text" onclick="editBio(${k},${i})">ویرایش</button><button class="tonal" onclick="exportBio(${k},${i})"><i class="ri-download-line"></i>خروجی</button></div></div>
 <small id="saveStatus" role="status"></small><h2>سیر فکری ${name}</h2><ol class="journey">${stages}</ol>
 <section class="traceBlock"><div class="row spread"><h2>مسیر ${name} در داستان</h2><select id="pathMetric" aria-label="معیار مسیر شخصیت">${metrics.map(([label],j)=>'<option value="'+j+'">'+label+'</option>').join('')}</select></div>
 <div id="tracePlot"></div><output id="traceDetail"></output></section>
 <h2>روابط ${name}</h2><table><colgroup><col style="width:20%"><col style="width:20%"><col></colgroup><thead><tr><th>شخصیت</th><th>نسبت ${name}</th><th>رابطه در داستان</th></tr></thead><tbody>${links.map(([index,r,note])=>'<tr><td>'+works[k].cast[index][0]+'</td><td>'+r+'</td><td>'+note+'</td></tr>').join('')}</tbody></table>
 <div class="tree"><b>${name}</b><ul>${links.map(([index,r])=>'<li><span><small>'+(journeys[k][index].links.find(([target])=>target===i)?.[1]||r)+' '+name+'</small>'+works[k].cast[index][0]+'</span></li>').join('')}</ul></div>
 <h2>مشخصات و رفتار</h2><table class="traits"><colgroup><col style="width:25%"><col></colgroup><tbody>${traits.map(([label,keys])=>'<tr><th colspan="2">'+label+'</th></tr>'+keys.map(j=>'<tr><td>'+fields[j]+'</td><td>'+escapeText(data[j]||'—')+'</td></tr>').join('')).join('')}</tbody></table>`
 function chart(){
  const [label,vals]=metrics[+$('pathMetric').value]
  const presence=label==='حضور در صحنه'
  const cells=Array.from({length:n},(_,j)=>{
   const at=ids.indexOf(String(j+1)),value=vals[presence?j:at]
   return {x:738-676*j/Math.max(1,n-1),y:166-(value||0)*(presence?130:13),value,at,display:presence?(value?'حاضر':'غایب'):value==null?'غایب':num(value)}
  })
  let last
  const path=cells.map(({x,y,value})=>{
   const prev=last
   if(value==null){last=null;return ''}
   last={x,y}
   if(!prev)return 'M'+x+' '+y
   const m=(x+prev.x)/2
   return presence?'H'+m+'V'+y+'H'+x:'C'+m+' '+prev.y+' '+m+' '+y+' '+x+' '+y
  }).join(' ')
  $('tracePlot').innerHTML=`<svg viewBox="0 0 800 210" role="img" aria-label="${label}"><path d="M40 36H760 M40 101H760 M40 166H760" stroke="var(--line)" stroke-dasharray="4 5"/><path d="${path}" fill="none" stroke="var(--primary)" stroke-width="3"/>${cells.map(({x,y,display,value},j)=>'<g><circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(value==null?'var(--muted)':'var(--primary)')+'"/><text x="'+x+'" y="'+(y-14)+'">'+display+'</text><text x="'+x+'" y="198">صحنه '+num(j+1)+'</text></g>').join('')}</svg>`+cells.map((c,j)=>'<button aria-label="صحنه '+num(j+1)+'، '+c.display+'" style="left:'+c.x/8+'%;width:'+84/n+'%"></button>').join('')
  const buttons=[...$('tracePlot').querySelectorAll('button')]
  function inspect(j){
   const c=cells[j]
   buttons.forEach((b,l)=>b.setAttribute('aria-pressed',String(l===j)))
   $('traceDetail').textContent='صحنه '+num(j+1)+'　·　'+label+' '+c.display+(!presence&&c.at>=0?' از ۱۰':'')+'　'+(points[c.at]?.[2]||name+' در این صحنه حضور ندارد.')
  }
  buttons.forEach((b,j)=>b.onfocus=b.onmouseenter=b.onclick=()=>inspect(j))
  inspect(+ids[0]-1)
 }
 $('pathMetric').onchange=chart
 chart()
 if(root.hidden)go('dossier')
}
