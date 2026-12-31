const rubric=[['وضوح خواسته',30],['اثر تصمیم‌ها',30],['مسیر تغییر',25],['لحن متمایز',15]]
const sampleRatings=[
 [[9,8,9,9],[8,9,7,8]],
 [[9,9,9,7],[8,7,7,8],[7,6,7,9]]
]
const sampleEvidence=[
 [
 ['با خاموش کردن تبلت دنبال مدرک می‌گردد تا مادر صدا را باور کند.','صدا زدن مادر او را به اتاق می‌کشاند. تصمیم باز کردن کمد با مادر است.','«مامان؟» از درخواست کمک به تردید در هویت مادر می‌رسد.','«فکر نکنم حرف بزنه» منطق کودکانه‌اش را حتی وسط ترس حفظ می‌کند.'],
 ['برای آرام کردن ایوی وارد اتاق می‌شود. انگیزهٔ رفتارش بعد از بازگشت مبهم است.','با باز کردن کمد، مسیر داستان از انکار خطر به مواجهه با آن عوض می‌شود.','تغییر از شوخی به سکوت روشن است، اما فقط نتیجهٔ تغییر را می‌بینیم.','شوخی دربارهٔ حرف زدن هیولا با «هیس» آخر تضاد دارد.']
 ],[
 ['برای شنیدن ادامهٔ پیام، تعمیر دستگاه را حتی نزدیک قطع برق ادامه می‌دهد.','ضبط صدای فنجان‌ها تصمیم خود اوست و پایان را می‌سازد.','از بازگرداندن صدای گذشته به ساختن خاطره‌ای تازه می‌رسد.','پرسش‌های کوتاهش با کارش جور است، اما کمتر از نادر نشانهٔ کلامی دارد.'],
 ['مهلت قطع برق دلیل روشنی برای عجله‌اش می‌دهد.','هشدار او جست‌وجو را محدود می‌کند، ولی کشف نوار به لیلا وابسته است.','آوردن چای تغییر رفتارش را نشان می‌دهد. لحظهٔ تصمیم را نمی‌بینیم.','شوخی‌هایش هنگام کار لحن او را از جواب‌های کوتاه لیلا جدا می‌کند.'],
 ['وسط اعلام طبقه، لیلا را خطاب می‌کند. دلیل ضبط پیام کامل روشن نیست.','پیام جست‌وجو را راه می‌اندازد، اما صدای ضبط‌شده به انتخاب لیلا واکنشی ندارد.','از صدای عمومی ساختمان به خاطره‌ای شخصی می‌رسد. تغییر در برداشت شنونده است.','شکستن لحن رسمی و شنیده شدن خنده، هویت صدا را آشکار می‌کند.']
 ]]
function sampleMarks(k,i){
 return sampleRatings[k][i].map((score,j)=>({score,reason:sampleEvidence[k][i][j]}))
}
function characterScore(marks){
 return Math.round(marks.reduce((total,m,i)=>total+m.score*rubric[i][1],0)/10)
}
function scorePanel(marks){
 if(!marks)return '<p>این گزارش قدیمی برای شخصیت‌ها نمره جداگانه ندارد.</p>'
 return `<section class="breakdown"><div class="row spread"><h2>امتیاز شخصیت</h2><strong>${num(characterScore(marks))} از ۱۰۰</strong></div>
 <div>${marks.map(({score,reason},j)=>`<article><small>${rubric[j][0]} · وزن ${num(rubric[j][1])}٪</small><b>${num(score)} از ۱۰</b><p>${escapeText(reason)}</p></article>`).join('')}</div></section>`
}
const sampleEdits=[
 [
 ['مکث پیش از «هیس»','صحنه ۳','پاسخ سریع مادر فرصت تردید را کوتاه می‌کند.','بعد از دومین «مامان؟» به اندازهٔ پاسخ راهرو سکوت بگذار. در روخوانی بررسی کن چه لحظه‌ای شنونده به هویت مادر شک می‌کند.'],
 ['نشانه مشترک مادر و دختر','صحنه‌های ۲ و ۳','رابطه را بیشتر از ترس ایوی می‌شناسیم.','در راهرو مادر را با یک خطاب صمیمی معرفی کن. بعد از بازگشت از کمد، همان خطاب را حذف کن تا تغییر رفتارش شنیده شود.'],
 ['منبع جیرجیر','صحنه ۱','هم‌پوشانی صداها ممکن است جیرجیر دوم را هم جزئی از ویدئو جلوه دهد.','خاموش شدن تبلت و تکرار صدا را در دو خط کنش جدا بنویس و میانشان یک ضرب سکوت بگذار.']
 ],
 [['فرصت کشف برای لیلا','صحنه ۲','توضیح نادر می‌تواند راز نوار را زود آشکار کند.','پیش از توضیح نادر، بگذار لیلا ضبط را عقب ببرد و صدای خنده را خودش تشخیص بدهد.']]
]
function revisionList(rows){
 return '<section class="revisionList"><h2>پیشنهادهای ویرایش</h2>'+rows.map(([title,where,why,action],i)=>`<article><strong>${num(i+1)}</strong><div><h3>${escapeText(title)}</h3><small>${escapeText(where)}</small><p>${escapeText(why)}</p><p><b>تغییر پیشنهادی</b> ${escapeText(action)}</p></div></article>`).join('')+'</section>'
}
function dashboardPanels(root,cast,priorities){
 const top=cast.filter(c=>c.marks).sort((a,b)=>characterScore(b.marks)-characterScore(a.marks)).slice(0,3)
 const rows=(list,empty)=>list.map(c=>`<button><span>${escapeText(c.name)}<small>${escapeText(c.title)}</small></span>${c.marks?'<strong>'+num(characterScore(c.marks))+'</strong>':'<i class="ri-arrow-left-s-line"></i>'}</button>`).join('')||'<p>'+empty+'</p>'
 root.insertAdjacentHTML('beforeend',`<div class="dashPair"><section><div class="row spread"><h2>برترین شخصیت‌ها</h2><small>نمره از ۱۰۰</small></div>${rows(top,'هنوز شخصیتی نمره نگرفته است.')}</section><section><h2>اولویت‌های ویرایش</h2>${rows(priorities,'بعد از تحلیل، پیشنهادهای ویرایش اینجا می‌آیند.')}</section></div>`)
 root.querySelectorAll('.dashPair button').forEach((b,j)=>b.onclick=[...top,...priorities][j].open)
}
const analysisCTA=`<button class="solid" id="startAnalysis" onclick="navigate('home')"><i class="ri-sparkling-2-line"></i>شروع تحلیل جدید</button>`
function sampleDashboard(name){
 const root=$('dashboard')
 root.innerHTML=`<div class="row spread"><h1>${name?escapeText(name)+'، خوش اومدی':'میز کار'}</h1><small>${new Date().toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long'})}</small></div>
 <div class="dashTop">${analysisCTA}<div><div class="row spread"><h2>گزارش‌های اخیر</h2><button class="text" onclick="navigate('reports')">همه گزارش‌ها <i class="ri-arrow-left-line"></i></button></div>
 <div class="recentAnalysis">${works.map((w,k)=>versions(k)[0]).map(v=>`<button onclick="openVersion(${v.k},${v.i})"><div class="row spread"><small>${v.date}</small>${scoreText(v.score)}</div><h3>${v.title}</h3><small>${versionLabel(v)} · ${num(v.scenes)} صحنه</small></button>`).join('')}</div></div></div>`
 dashboardPanels(root,works.flatMap((w,k)=>w.cast.map(([name],i)=>({name,title:w.title,marks:sampleMarks(k,i),open:()=>showPerson(k,i)}))),
 [0,1,0].map((k,j)=>({name:sampleEdits[k][j===2?1:0][0],title:works[k].title,open(){
 openVersion(k,versions(k)[0].i)
 if(!k){
  report(6)
  if(j===2)$('report').querySelectorAll('.revisionList article')[1].scrollIntoView({block:'center'})
 }
 else $('archive').querySelector('.revisionList').scrollIntoView()
 }})))
}
const sampleKey=(k,i)=>'sample-'+k+'-'+i
const photoButton=()=>'<button class="photoBtn"><i class="ri-camera-line"></i> افزودن عکس</button>'
function avatar(key){
 let src
 try{src=localStorage.getItem('sl.photo.'+key)}catch{}
 const valid=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src)
 return `<span class="initial portrait" data-photo="${key}">${valid?'<img alt="" src="'+src+'">':'<i class="ri-user-3-fill"></i>'}</span>`
}
function bindPhoto(root,key,{k,i,id}){
 const trigger=root.querySelector('.photoBtn')
 if(root.querySelector('.portrait img'))trigger.lastChild.textContent=' تغییر عکس'
 trigger.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.className='photoDialog'
  dialog.innerHTML=`<div class="row spread"><h2>افزودن عکس</h2><button aria-label="بستن"><i class="ri-close-line"></i></button></div>
  <input type="file" hidden accept="image/jpeg,image/png,image/webp">
  <button class="tonal"><i class="ri-upload-line"></i>آپلود عکس</button>
  <button class="solid"><i class="ri-sparkling-2-line"></i>ساختن با AI</button>
  <small>${id?'ساخت تصویر با توصیف شخصیت روی سرور محلی انجام می‌شود.':'در نسخه نمایشی، پرتره از قبل با AI ساخته شده است.'} عکس فقط در همین مرورگر ذخیره می‌شود.</small><output role="status"></output>`
  document.body.append(dialog)
  const [close,upload,generate]=dialog.querySelectorAll('button'),file=dialog.querySelector('input'),status=dialog.querySelector('output')
  close.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  async function apply(source){
   upload.disabled=generate.disabled=true
   status.textContent='در حال آماده‌سازی تصویر…'
   try{
    const img=new Image()
    img.src=await source()
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=320
    const sheet=img.src.endsWith('/cast.png'),index=k?2+i:i
    const w=img.width/(sheet?3:1),h=img.height/(sheet?2:1),size=Math.min(w,h)
    canvas.getContext('2d').drawImage(img,(sheet?index%3*w:0)+(w-size)/2,(sheet?Math.floor(index/3)*h:0)+(h-size)/2,size,size,0,0,320,320)
    if(!dialog.open)return
    localStorage.setItem('sl.photo.'+key,canvas.toDataURL('image/jpeg',.88))
    document.querySelectorAll('[data-photo="'+key+'"]').forEach(el=>el.outerHTML=avatar(key))
    trigger.lastChild.textContent=' تغییر عکس'
    dialog.close()
   }catch{status.textContent=id&&source===ai?'ساخت تصویر انجام نشد. اتصال مدل محلی را بررسی کن.':'ذخیره انجام نشد. فایل و فضای مرورگر را بررسی کن.'}
   finally{upload.disabled=generate.disabled=false}
  }
  const ai=async()=>id?(await window.signedWorkspace.chat('portrait',{id,index:i})).image:'cast.png'
  generate.onclick=()=>apply(ai)
  upload.onclick=()=>file.click()
  file.onchange=async()=>{
   const f=file.files[0]
   if(!f)return
   if(f.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){status.textContent='PNG، JPG یا WebP تا ۵ مگابایت انتخاب کن.';return}
   await apply(()=>new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(f)
   }))
  }
  dialog.showModal()
 }
}
function privatePerson(r,i){
 const c=r.analysis.cast[i],key='report-'+r.id+'-'+i
 const dialog=document.createElement('dialog')
 dialog.className='personalCast'
 dialog.innerHTML=`<div class="row spread"><div class="row">${avatar(key)}<h2>${escapeText(c.name)}</h2>${photoButton()}</div><button class="dismiss" aria-label="بستن"><i class="ri-close-line"></i></button></div><p>${escapeText(c.arc)}</p>${scorePanel(c.marks)}`
 document.body.append(dialog)
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 bindPhoto(dialog,key,{id:r.id,i})
 dialog.showModal()
}
