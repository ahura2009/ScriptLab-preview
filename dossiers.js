// Fictional character notes are separate from immutable analysis snapshots.
const bios=[
 [
 '۱۰|دختر|ملحفه را دور خودش می‌پیچد.|ذکر نشده|مادر حرفش را باور کند.|چشم‌هایی که در کمد دیده|به آنچه دیده اعتماد دارد.|با وجود تردید مادر روی حرفش می‌ایستد.|تبلت را خاموش می‌کند تا بهتر بشنود.|کوتاه و مستقیم|مادر را برای کمک صدا می‌زند.|از اطمینان به حضور مادر به تردید درباره او می‌رسد.|پیش از خروج مادر دوباره صدایش می‌زند.',
 'دههٔ سی یا چهل زندگی|زن|عینکی|ذکر نشده|آرام کردن ایوی|در ابتدا نگران دخترش است.|در کمد چیزی نیست.|نگران است اما ترس کودک را جدی نمی‌گیرد.|دو بار عینکش را مرتب می‌کند.|از نگرانی به شوخی و سپس سکوت|مادر ایوی|پس از بازگشت از کمد رفتار او تغییر می‌کند. هویتش قطعی نیست.|انگشتش را روی لب می‌گذارد.'
 ],[
 '۳۲|زن|لباس کار و ضبط کوچک کنار ابزار|پس از سال‌ها به ساختمان مادرش برگشته است.|شنیدن ادامه پیام آسانسور|از دست رفتن آخرین صدای مادر|اگر دستگاه را درست کنم گذشته برمی‌گردد.|پیگیر و مستقل، درخواست کمک برایش سخت است.|هنگام گوش دادن انگشتش را روی کلید نگه می‌دارد.|سؤال‌های مستقیم و کم‌کلمه|نادر گذشته خانواده را به یاد دارد.|از جست‌وجوی صدای مادر به شناخت صدای کودکی خودش می‌رسد.|صدای دو فنجان را ضبط می‌کند.',
 '۶۱|مرد|کیسه پلاک‌ها و ساعت قدیمی|سال‌ها مراقب ساختمان و همسایه مادر لیلا بوده است.|تحویل ساختمان پیش از قطع برق|گیر افتادن لیلا در ساختمان|برای خاطره باید وقت گذاشت.|ملاحظه‌کار و عمل‌گرا|هم‌زمان با کار کردن حرف می‌زند.|با شوخی از گذشته می‌گوید.|برای لیلا شاهد گذشته است.|از یادآوری مهلت به شریک شدن در خاطره می‌رسد.|با دو فنجان چای پشت شیشه می‌ماند.',
 '۴۰ هنگام ضبط|زن|صدای گرم و سرفه‌ای کوتاه|اعلام طبقات را در خانه ضبط کرده است.|رساندن یک پیام شخصی به لیلا|تنها ماندن دختر پشت در|بهتر است خودم به استقبالش بروم.|حمایتگر و حواس‌پرت|وسط جمله رسمی، دخترش را خطاب می‌کند.|لحن رسمی ناگهان خودمانی می‌شود.|مادر لیلا و همسایه قدیمی نادر|صدای عمومی ساختمان به خاطره خصوصی تبدیل می‌شود.|ادامه ضبط، خنده کودکی لیلا را حفظ کرده است.'
 ]]
const fields=['شغل','سن','جنسیت','ظاهر و نشانه‌ها','گذشته','خواسته','ترس','باور درونی','اخلاق و ارزش‌ها','عادت و رفتار','لحن گفتار','روابط','مسیر تغییر','کنش تعیین‌کننده','یادداشت نویسنده']
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const edits=new Map()
function readBio(k,i){
 const key=(k?'scriptlab.sample.cast.1.':'scriptlab.sample.cast.evie.')+k+'.'+i
 if(edits.has(key))return edits.get(key)
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved)&&saved.length===fields.length&&saved.every(x=>typeof x==='string'))return saved
 }catch{}
 return [k?works[k].cast[i][2]:'ذکر نشده',...bios[k][i].split('|'),'']
}
function bookButtons(){
 return '<div class="books">'+works.map((w,k)=>`<button onclick="showPerson(${k},0)"><i class="ri-group-line"></i><span>${w.title}<small>${num(w.cast.length)} شخصیت · ${w.genre}</small></span><i class="ri-arrow-left-s-line"></i></button>`).join('')+'</div>'
}
let castKey=''
function castList(reports=null){
 const books=reports?reports.filter(r=>r.analysis?.cast?.length).map(r=>({
  key:r.id,title:r.title+' · نسخه '+num(r.revision),members:r.analysis.cast,report:r
 })):works.map((w,k)=>({key:String(k),title:w.title,members:w.cast.map(([name,role,,ids],i)=>({
  name,role,arc:readBio(k,i)[12],scenes:ids.length
 }))}))
 const root=$('cast')
 root.innerHTML='<div class="row spread"><h1>شخصیت‌ها</h1>'+newAnalysis+'</div>'
 if(!books.length){
  root.insertAdjacentHTML('beforeend','<div class="firstStory"><i class="ri-group-line"></i><h2>هنوز پرونده‌ای نداری</h2><p>بعد از تحلیل فیلمنامه، شخصیت‌ها و مسیر تغییرشان اینجا نمایش داده می‌شوند.</p></div>')
  return
 }
 root.insertAdjacentHTML('beforeend',`<div class="castControls">
 <div class="bookSelect"><small>فیلمنامه</small><select id="castBook" aria-label="انتخاب فیلمنامه"></select></div>
 <label>جستجو<input id="castFind" type="search" placeholder="نام شخصیت یا نقش"></label></div>
 <div class="row spread"><h2 id="castTotal"></h2></div>
 <div class="castCards"></div>`)
 const select=$('castBook'),search=$('castFind'),grid=root.querySelector('.castCards')
 for(const b of books)select.add(new Option(b.title,b.key))
 if(books.some(b=>b.key===castKey))select.value=castKey
 function paint(){
  castKey=select.value
  const b=books[select.selectedIndex]
  grid.replaceChildren()
  b.members.forEach((c,i)=>{
   if(!normalize(c.name+(c.role||'')).includes(normalize(search.value)))return
   const card=document.createElement('article')
   card.innerHTML='<div class="row">'+avatar(reports?'report-'+b.key+'-'+i:sampleKey(+b.key,i))+'<div><h3>'+escapeText(c.name)+'</h3><small>'+(reports?'نسخه '+num(b.report.revision):c.role+' · '+num(c.scenes)+' صحنه')+'</small></div></div><p>'+escapeText(c.arc)+'</p><div class="row spread"><button class="text">'+(reports?'خروجی TXT':'بررسی')+'<i class="ri-'+(reports?'download':'arrow-left')+'-line"></i></button></div>'
   card.querySelector('.text').onclick=()=>{
    if(!reports)return showPerson(+b.key,i)
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([b.title+'\\n'+c.name+'\\n'+c.arc],{type:'text/plain;charset=utf-8'}))
    a.download=c.name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
   if(reports){
    const check=document.createElement('button')
    check.className='tonal';check.textContent='بررسی شخصیت'
    check.onclick=()=>privatePerson(b.report,i)
    card.lastElementChild.prepend(check)
   }
   grid.append(card)
  })
  $('castTotal').textContent=grid.children.length?num(grid.children.length)+' شخصیت':'شخصیتی پیدا نشد'
 }
 select.onchange=()=>{search.value='';paint()}
 search.oninput=paint
 paint()
}
function showPerson(k,i){
 if(typeof soloPerson==='function')return soloPerson(k,i)
 const w=works[k], [name,role,,ids]=w.cast[i],data=readBio(k,i)
 const scenes=[...ids].map(n=>parseInt(n,16))
 const group=(title,start,end)=>'<section><h3>'+title+'</h3><dl>'+fields.slice(start,end).map((field,j)=>'<dt>'+field+'</dt><dd>'+escapeText(data[start+j]||'—')+'</dd>').join('')+'</dl></section>'
 $('dossier').innerHTML=`<div class="row spread"><h1>${w.title}</h1><button class="text" onclick="navigate('cast')">تغییر فیلمنامه<i class="ri-arrow-down-s-line"></i></button></div>
 <div class="folder"><div class="roster"><input type="search" aria-label="جستجوی نام" placeholder="جستجوی نام" oninput="searchCast(this)"><div>${w.cast.map(([n,r],j)=>`<button aria-pressed="${i===j}" onclick="showPerson(${k},${j})">${n}<small>${r}</small></button>`).join('')}</div><small hidden>نامی پیدا نشد</small></div>
 <article><div class="row spread">${avatar(sampleKey(k,i))}<h2>${name}</h2>${photoButton()}<div class="row"><button id="editBio" class="tonal" onclick="editBio(${k},${i})"><i class="ri-pencil-line"></i>ویرایش</button><button id="exportBio" class="border" onclick="exportBio(${k},${i})"><i class="ri-download-line"></i>خروجی TXT</button></div></div>
 <small id="saveStatus" role="status"></small>${scorePanel(sampleMarks(k,i))}
 ${group('مشخصات فردی',0,5)}${group('انگیزه و جهان درونی',5,9)}${group('رفتار و ارتباط',9,12)}${group('نقش در داستان',12,15)}
 <section><h3>حضور در صحنه‌ها</h3><div class="row beatLinks">${scenes.map(n=>k?num(n):'<button class="text" onclick="openScene('+(n-1)+')">'+num(n)+' · '+film[n-1].title+'</button>').join(' ')}</div></section>
 </article></div>`
 bindPhoto($('dossier'),sampleKey(k,i),{k,i})
 if($('dossier').hidden)go('dossier')
 else{scrollTo(0,0);reveal($('dossier').querySelector('article'),0,8)}
}
function searchCast(field){
 const list=[...document.querySelectorAll('.roster button')]
 list.forEach(b=>b.hidden=!normalize(b.textContent).includes(normalize(field.value)))
 field.parentNode.lastChild.hidden=list.some(b=>!b.hidden)
}
function editBio(k,i){
 const form=$('editForm'),data=readBio(k,i)
 form.innerHTML='<h2>ویرایش پرونده '+works[k].cast[i][0]+'</h2><small>تغییرات فقط در همین مرورگر ذخیره می‌شود.</small>'+fields.map((f,j)=>'<label>'+f+'<textarea rows="'+(j<3?1:2)+'">'+escapeText(data[j])+'</textarea></label>').join('')+'<div class="row"><button class="solid">ذخیره تغییرات</button><button type="button" onclick="document.getElementById(\'editSheet\').close()">انصراف</button></div>'
 form.onsubmit=e=>{
  e.preventDefault()
  const key=(k?'scriptlab.sample.cast.1.':'scriptlab.sample.cast.evie.')+k+'.'+i
  const values=[...form.querySelectorAll('textarea')].map(t=>t.value.trim())
  edits.set(key,values)
  let message='تغییرات در این مرورگر ذخیره شد.'
  try{localStorage.setItem(key,JSON.stringify(values))}catch{message='ذخیره مرورگر در دسترس نیست. تغییرات فقط تا بستن صفحه باقی می‌ماند.'}
  $('editSheet').close()
  form.replaceChildren()
  showPerson(k,i)
  $('saveStatus').textContent=message
 }
 $('editSheet').showModal()
 $('editSheet').scrollTop=0
}
function exportBio(k,i){
 const w=works[k], [name,role,,ids]=w.cast[i],data=readBio(k,i)
 const text=[w.title,name+' · '+role,...fields.map((f,j)=>f+' — '+(data[j]||'—')),'صحنه‌ها — '+[...ids].map(n=>num(parseInt(n,16))).join('، ')].join('\r\n\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
 a.download=w.title+' - '+name+'.txt'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
