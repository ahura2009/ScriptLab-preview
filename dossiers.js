// Fictional character notes are separate from immutable analysis snapshots.
const bios=[
 [
 '۳۶|زن|موها را پشت گوش می‌زند و ساعت مچی را رو به داخل می‌بندد.|سال‌ها دستیار مهین بوده و حالا مسئول آخرین اجرای زنده است.|پخش شش قدم پیش از پایان برنامه|فراموش شدن سهم همکارانش|اگر اسم کسی خوانده نشود، کارش هم گم می‌شود.|وفادار و سخت‌گیر، حاضر است سهم خودش را ببخشد.|وقتی مضطرب است با انگشت ضرب می‌گیرد.|پرسش کوتاه می‌پرسد و منتظر جواب نمی‌ماند.|کاوه ضامن پخش است و مهین دلیل شخصی این پیگیری.|از اصرار بر خواندن نام‌ها به اعتماد به صدای قدم‌ها می‌رسد.|پخش خودکار را قطع می‌کند و خطر سکوت را می‌پذیرد.',
 '۵۸|زن|شال تیره و کفش‌های نرم برای حرکت بی‌صدا|بازیگر قدیمی گروه و هم‌بازی فرهاد|بازآفرینی صدای دختر|تبدیل اجرا به مراسم خداحافظی|بازی از شنیدن شروع می‌شود.|صبور و دقیق، از تحمیل نظر به گروه پرهیز می‌کند.|قبل از ورود به نقش وزنش را روی پاشنه می‌اندازد.|کم‌حرف با مکث‌های طولانی|به یونس برای ساختن قدم‌ها اعتماد دارد.|از خواندن متن به اجرای بی‌کلام می‌رسد.|کفش را از دستش بیرون می‌آورد تا صدا شکل دیگری بگیرد.',
 '۴۳|مرد|هدفون دور گردن و ماژیک در جیب پیراهن|سال‌ها پخش زنده را بدون وقفه روی آنتن نگه داشته است.|تمام کردن برنامه بدون خطای فنی|قطع شدن آنتن در آخرین اجرا|سکوتی که کنترل نشود خطر است.|مسئولیت‌پذیر و محتاط، قانون را جدی می‌گیرد.|سیم‌ها را جمع می‌کند و روی شیشه زمان را علامت می‌زند.|جمله‌های خبری کوتاه با واژه‌های فنی|رها همکار نزدیک اوست و از او ریسک می‌خواهد.|به جای متوقف کردن رها، فرصت تصمیم را به او می‌دهد.|مرز زمانی سکوت را به رها نشان می‌دهد.',
 '۶۹|زن|حضور صوتی، صدایی آرام همراه با نفس‌های شنیدنی|صداساز بازنشسته و سازنده صدای قدم‌های دختر|شنیدن سرانجام دختر نمایش|تمام شدن نمایش قبل از رسیدن دختر|شنونده می‌تواند اجرا را کامل کند.|فروتن و پیگیر، شهرت برایش اولویت ندارد.|با قاشق روی لیوان ضرب می‌زند.|سؤال‌هایی ساده با فاصله‌های بلند|استاد پیشین رها و همکار قدیمی سیمین|از شنونده دور به بخشی از اجرای زنده تبدیل می‌شود.|با ضربه‌های قاشق به سکوت جواب می‌دهد.',
 '۵۴|مرد|سرآستین‌های بالا زده و کف دست‌های شنی|سال‌ها قدم سربازها و باران را در استودیو ساخته است.|ساختن قدم ششم|تقلید بی‌جان کار مهین|هر کفشی صاحب خودش را دارد.|فروتن و وفادار به کار گروهی|قبل از اجرا سطح شن را صاف می‌کند.|با مثال‌های ملموس حرف می‌زند.|پروین ریتم را از او می‌گیرد.|از تلاش برای ساختن همه صداها به جا گذاشتن یک سکوت می‌رسد.|پاهایش را از شن بیرون می‌کشد.',
 '۶۲|زن|عینک بنددار و دفترچه‌ای زیر بغل|منشی بازنشسته و نگهدارنده برگه‌های قدیمی|رساندن نسخه اصلی به رها|دور ریختن نشانه‌های گروه|کاغذ همیشه همه حقیقت را ثبت نمی‌کند.|امانت‌دار و شوخ‌طبع|با کلید چسب قاب‌ها را پاک می‌کند.|خاطره را با جزئیات کوچک تعریف می‌کند.|محرم مهین و راهنمای رها|از جمع کردن گذشته به مشارکت در آخرین اجرا می‌رسد.|کاربن را از دفتر بیرون می‌کشد.',
 '۴۸|مرد|آستین‌های گشاد و کفش‌های سنگین|بازیگر نمایش‌های زنده و همکار پروین|هماهنگ نگه داشتن گروه|جلو افتادن از علامت رها|اجرای خوب به هماهنگی بدن‌ها بستگی دارد.|منظم و همراه|طول قدم‌هایش را با صدا تنظیم می‌کند.|شمرده و دارای فراز و فرود نمایشی|با پروین و یونس یک گروه اجرایی می‌سازد.|از تولید رعد تا سکوت کامل پیش می‌رود.|در انتهای سینی می‌ایستد.',
 '۲۷|مرد|جلیقه کار و گوشی به دست|مسئول جابه‌جایی تجهیزات استودیو|تحویل همه کارتن‌ها پیش از حرکت وانت|گم شدن وسیله‌ای در انتقال|هر چیزی باید برچسب داشته باشد.|دقیق و اهل همکاری|از برچسب هر کارتن عکس می‌گیرد.|سرراست و اجرایی|رها برای پیدا کردن کفش‌ها به او نیاز دارد.|از ثبت وسایل تا بستن آخرین بار، پایان کار را ملموس می‌کند.|کارتن آخر را پشت وانت می‌گذارد.'
 ],[
 '۳۲|زن|لباس کار و ضبط کوچک کنار ابزار|پس از سال‌ها به ساختمان مادرش برگشته است.|شنیدن ادامه پیام آسانسور|از دست رفتن آخرین صدای مادر|اگر دستگاه را درست کنم گذشته برمی‌گردد.|پیگیر و مستقل، درخواست کمک برایش سخت است.|هنگام گوش دادن انگشتش را روی کلید نگه می‌دارد.|سؤال‌های مستقیم و کم‌کلمه|نادر گذشته خانواده را به یاد دارد.|از جست‌وجوی صدای مادر به شناخت صدای کودکی خودش می‌رسد.|صدای دو فنجان را ضبط می‌کند.',
 '۶۱|مرد|کیسه پلاک‌ها و ساعت قدیمی|سال‌ها مراقب ساختمان و همسایه مادر لیلا بوده است.|تحویل ساختمان پیش از قطع برق|گیر افتادن لیلا در ساختمان|برای خاطره باید وقت گذاشت.|ملاحظه‌کار و عمل‌گرا|هم‌زمان با کار کردن حرف می‌زند.|با شوخی از گذشته می‌گوید.|برای لیلا شاهد گذشته است.|از یادآوری مهلت به شریک شدن در خاطره می‌رسد.|با دو فنجان چای پشت شیشه می‌ماند.',
 '۴۰ هنگام ضبط|زن|صدای گرم و سرفه‌ای کوتاه|اعلام طبقات را در خانه ضبط کرده است.|رساندن یک پیام شخصی به لیلا|تنها ماندن دختر پشت در|بهتر است خودم به استقبالش بروم.|حمایتگر و حواس‌پرت|وسط جمله رسمی، دخترش را خطاب می‌کند.|لحن رسمی ناگهان خودمانی می‌شود.|مادر لیلا و همسایه قدیمی نادر|صدای عمومی ساختمان به خاطره خصوصی تبدیل می‌شود.|ادامه ضبط، خنده کودکی لیلا را حفظ کرده است.'
 ]]
const fields=['شغل','سن','جنسیت','ظاهر و نشانه‌ها','گذشته','خواسته','ترس','باور درونی','اخلاق و ارزش‌ها','عادت و رفتار','لحن گفتار','روابط','مسیر تغییر','کنش تعیین‌کننده','یادداشت نویسنده']
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const edits=new Map()
function readBio(k,i){
 const key='scriptlab.sample.cast.1.'+k+'.'+i
 if(edits.has(key))return edits.get(key)
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved)&&saved.length===fields.length&&saved.every(x=>typeof x==='string'))return saved
 }catch{}
 return [works[k].cast[i][2],...bios[k][i].split('|'),'']
}
function bookButtons(){
 return '<div class="books">'+works.map((w,k)=>`<button onclick="showPerson(${k},0)"><i class="ri-group-line"></i><span>${w.title}<small>${num(w.cast.length)} شخصیت · ${w.genre}</small></span><i class="ri-arrow-left-s-line"></i></button>`).join('')+'</div>'
}
function castList(){
 $('cast').innerHTML='<h1>شخصیت‌ها</h1><p class="intro">برای دیدن و ویرایش پرونده شخصیت‌ها، فیلمنامه را انتخاب کن.</p>'+bookButtons()
}
function showPerson(k,i){
 const w=works[k], [name,role,,ids]=w.cast[i],data=readBio(k,i)
 const scenes=[...ids].map(n=>parseInt(n,16))
 const group=(title,start,end)=>'<section><h3>'+title+'</h3><dl>'+fields.slice(start,end).map((field,j)=>'<dt>'+field+'</dt><dd>'+escapeText(data[start+j]||'—')+'</dd>').join('')+'</dl></section>'
 $('dossier').innerHTML=`<div class="row spread"><h1>${w.title}</h1><button class="text" onclick="navigate('cast')">تغییر فیلمنامه<i class="ri-arrow-down-s-line"></i></button></div>
 <div class="folder"><div class="roster"><input type="search" aria-label="جستجوی نام" placeholder="جستجوی نام" oninput="searchCast(this)"><div>${w.cast.map(([n,r],j)=>`<button aria-pressed="${i===j}" onclick="showPerson(${k},${j})">${n}<small>${r}</small></button>`).join('')}</div><small hidden>نامی پیدا نشد</small></div>
 <article><div class="row spread"><h2>${name} <small> · ${role}</small></h2><div class="row"><button id="editBio" class="tonal" onclick="editBio(${k},${i})"><i class="ri-pencil-line"></i>ویرایش</button><button id="exportBio" class="border" onclick="exportBio(${k},${i})"><i class="ri-download-line"></i>خروجی TXT</button></div></div>
 <small id="saveStatus" role="status"></small>
 ${group('مشخصات فردی',0,5)}${group('انگیزه و جهان درونی',5,9)}${group('رفتار و ارتباط',9,12)}${group('نقش در داستان',12,15)}
 <section><h3>حضور در صحنه‌ها</h3><p>${scenes.map(n=>num(n)+(k?'':' · '+film[n-1].title)).join('، ')}</p></section>
 </article></div>`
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
  const key='scriptlab.sample.cast.1.'+k+'.'+i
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
