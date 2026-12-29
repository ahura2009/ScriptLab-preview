const cvNames=['کیفیت','بازار و مخاطب','تولید','فروش']
const cvExample={
 readiness:'پیش از ارائه، یک دور بازنویسی',
 pitch:'در آخرین اجرای زنده رادیو، رها باید میان خواندن نام عوامل و شنیده شدن قدم‌های دختری که از نمایش حذف شده انتخاب کند.',
 strengths:'جای خالی ضرب ششم در شروع، شنونده را درگیر می‌کند. در صحنه ۱۱، صدای قاشق همان پرسش را بدون یک کلمه دیالوگ پاسخ می‌دهد.',
 structure:'کشف کفش در صحنه ۴ مسیر جست‌وجو را تغییر می‌دهد. در صحنه‌های ۵ و ۶ بحث حذف نام مهین تکرار می‌شود. در تمرین فقط ناکامی یونس را نگه دار و زودتر به تماس برس.',
 character:'تا زدن برگه روی نام خودش، هزینه انتخاب رها را نشان می‌دهد. کاوه از هشدار درباره قطع پخش به همراهی می‌رسد. پیش از سکوت یک کنش کوچک برای این تغییر بگذار، مثلاً دستش را از روی کلید موسیقی بردارد.',
 dialogue:'«دختره رسید؟» کوتاه است و نگرانی مهین را منتقل می‌کند. سؤال پایانی رها درباره شنیدن نمایش، پاسخ ضربه‌ها را توضیح می‌دهد. یک بار صحنه را بدون این سؤال بخوان.',
 continuity:'از صحنه ۷ تا ۱۱ خط تلفن باید باز بماند. معلوم نیست صدای قاشق فقط در اتاق فرمان شنیده می‌شود یا به آنتن هم می‌رسد. مسیر صدا را با یک نمای نشانگر پخش روشن کن.',
 originality:'روایت با تماس تلفنی و زمان محدود آشناست. تبدیل یک وسیله روزمره به صدای شخصیت حذف‌شده، وجه متمایز این نسخه است.',
 rewrite:'دو نسخه از صحنه ۱۲ ضبط کن. در نسخه دوم، بعد از «می‌دونم» مستقیم به شش ضربه برس. از شنونده بپرس چه کسی به چه چیزی پاسخ داد.',
 audience:'برای مخاطب درام‌های انسانی کم‌حادثه، علاقه‌مندان رادیو و کسانی که با کار گروهی و دیده نشدن سهم یک همکار ارتباط دارند.',
 channels:'در سالن، تفاوت صدای شن و فلز را با صدای محیط بسنج. برای نمایش خانگی، همین بخش را با بلندگوی معمولی تلویزیون پخش کن. اگر قدم ششم گم شود، پایان مبهم می‌ماند.',
 value:'یک ساختمان و زمان فشرده، معرفی پروژه را ساده می‌کنند. هزینه صدابرداری و وابستگی پایان به میکس، دو ریسک اصلی‌اند. یک نمونه صوتی کوتاه کنار متن ارائه کن.',
 complexity:'صحنه ۱۱ به هماهنگی کفش، سینی، شن و تلفن نیاز دارد. صحنه ۱۲ به نور شب، صدای محیط و تداوم حرکت وانت وابسته است.',
 savings:'اتاق فرمان و استودیو را در یک ساختمان بگیر. تمرین ضرب‌ها و ضبط صدای قاشق را پیش از روز اصلی انجام بده. باران صحنه ۸ با ابزار صدا ساخته می‌شود و به باران مصنوعی نیاز ندارد.',
 buyers:'تهیه‌کننده فیلم کوتاه داستانی با سابقه درام‌های کم‌لوکیشن و همکاری با طراح صدا. در معرفی اولیه، تصمیم رها و نمونه صوتی ضرب ششم را برجسته کن.'
}
function coverage(index,r){
 const demo=!r,a=r?.analysis,d=demo?cvExample:{...a,...a?.coverage}
 const row=(title,key,scene)=>d[key]?`<div class="cvRow"><h3>${title}</h3><div><p>${escapeText(d[key])}</p>${demo&&scene?'<button class="text" onclick="openScene('+(scene-1)+')">خواندن صحنه '+num(scene)+' ←</button>':''}</div></div>`:''
 const lead=(title,body)=>'<div class="cvLead"><h2>'+title+'</h2><p>'+escapeText(body||'')+'</p></div>'
 const input=(key,label,value='',min=0)=>`<label>${label}<input type="number" step="any" min="${min}" data-cv="${key}" value="${value}"></label>`
 let html=''
 if(index===0)html=lead(escapeText(d.readiness||'ارزیابی فیلمنامه'),d.pitch||d.summary)+
 row('نقطه قوت','strengths',11)+row('ساختار و ریتم','structure',5)+row('تحول شخصیت','character',10)+row('طبیعی بودن دیالوگ','dialogue',12)+row('پیوستگی روایت','continuity',7)+row('اصالت ایده','originality')+row('اولویت بازنویسی','rewrite',12)+'<small>ارزیابی اصالت بر اساس متن است. جست‌وجوی تشابه در آرشیو آثار انجام نشده است.</small>'
 if(index===1)html=lead('مخاطب پیشنهادی',d.audience||'برای این نسخه مخاطب مشخص نشده است.')+row('سینما و نمایش خانگی','channels')+row('عوامل مؤثر بر فروش','value')+
 (demo?`<h3>مقایسه شیوه روایت</h3><table><thead><tr><th>فیلم</th><th>وجه مشترک</th><th>فروش افتتاحیه داخلی آمریکا و کانادا</th></tr></thead><tbody>
 <tr><td>گناهکار · ۲۰۱۸</td><td>اتاق بسته و بحران پشت تلفن</td><td><a href="https://www.the-numbers.com/movie/Skyldige-Den-%28Denmark%29-%282018%29" target="_blank" rel="noopener">۶۰٬۰۵۰ دلار ↗</a></td></tr>
 <tr><td>لاک · ۲۰۱۴</td><td>پیشروی درام با تماس‌های تلفنی</td><td><a href="https://www.the-numbers.com/movie/Locke-%282014%29" target="_blank" rel="noopener">۸۱٬۰۰۶ دلار ↗</a></td></tr></tbody></table>
 <small>هر دو فیلم بلندند. فروش افتتاحیه آن‌ها مبنای قیمت‌گذاری فیلم کوتاه نیست. منبع The Numbers</small>`:'')+
 `<div class="cvNote">برای تقاضای فعلی ژانر و ارزش تجاری این اثر، داده معتبر فروش یا خرید در دسترس نیست.</div>
 <h3>بازخورد نمایش آزمایشی</h3><div class="cvGrid">
 ${input('viewers','تعداد مخاطبان')}${input('recommend','تعداد پیشنهاد به دیگران')}
 <strong data-out="interest"></strong></div><label>کجا توجه مخاطب افت کرد و پایان را چطور فهمید؟<textarea data-cv="feedback" maxlength="1600"></textarea></label>`
 if(index===2)html=lead('برنامه تولید',demo?'پیشنهاد اولیه برای ۳ روز فیلم‌برداری با فرض دسترسی به یک مجموعه رادیویی':'تعداد روز و هزینه‌ها را با برنامه گروه تولید وارد کن.')+
 '<div class="facts">'+[[demo?film.length:a.scenes.length,'صحنه تحلیل‌شده'],[demo?new Set(film.map(s=>s.place)).size:d.locations,'فضای داستانی'],[demo?people.length:a.cast.length,'نقش شناسایی‌شده'],[demo?elapsed/60:d.minutes,'دقیقه تخمینی']].map(([n,k])=>'<div><strong>'+ (Number.isFinite(n)?num(n):'—')+'</strong><small>'+k+'</small></div>').join('')+'</div>'+
 (demo?'<p>روز اول · استودیو، صحنه‌های ۱، ۵، ۸ و ۱۱<br>روز دوم · اتاق فرمان، صحنه‌های ۲، ۶، ۷ و ۱۰<br>روز سوم · راهرو، انبار و حیاط، صحنه‌های ۳، ۴، ۹ و ۱۲</p><small>پنج فضا می‌توانند در یک محل باشند. نقش مهین فقط صداست. تعداد سیاهی‌لشکر جداگانه بررسی شود.</small>':'')+
 row('پیچیدگی اجرا','complexity',11)+row('کاهش هزینه','savings')+
 `<h3>بودجه تقریبی · میلیون تومان</h3><div class="cvGrid">${input('days','روز فیلم‌برداری',demo?3:'',1)}${input('rate','هزینه روزانه گروه و تجهیزات')}${input('fixed','هزینه‌های ثابت و پس‌تولید')}${input('buffer','ذخیره احتیاطی ٪',10)}<strong data-out="budget"></strong></div>`
 if(index===3)html=lead('مسیر ارائه به تهیه‌کننده',d.buyers||'سابقه تولید آثار مشابه را پیش از ارسال بررسی کن.')+
 `<div class="cvNote">خریدار فعال و قیمت قرارداد مشابه تأیید نشده‌اند. برای بررسی حمایت تولید، <a href="https://www.shorescripts.com/rules-faq/" target="_blank" rel="noopener">شرایط صندوق فیلم کوتاه Shore Scripts ↗</a> را ببین. مهلت، هزینه و امکان شرکت را پیش از اقدام بررسی کن.</div>
 <h3>پیگیری ارسال‌ها</h3><div data-tracker></div><button class="tonal" data-add>＋ افزودن پیگیری</button>
 <small>ثبت دستی است. اثری ارسال نمی‌شود و وضعیت از طرف تهیه‌کننده به‌روز نمی‌شود.</small>`
 return '<section class="cv">'+html+(index?'<small class="saveHint">یادداشت‌ها و اعداد فقط تا بستن یا بازخوانی صفحه می‌مانند.</small>':'')+'</section>'
}
const cvState=new Map()
function bindCoverage(root,key){
 const el=root.querySelector('.cv')
 if(!el)return
 if(!cvState.has(key))cvState.set(key,{entries:[{}]})
 const state=cvState.get(key)
 function recalc(){
 const get=k=>Number(state[k]??el.querySelector('[data-cv="'+k+'"]')?.value)
 const out=el.querySelector('[data-out]')
 if(!out)return
 if(out.dataset.out==='interest'){
 const v=get('viewers'),n=get('recommend')
 out.textContent=!v||!state.recommend?'در انتظار بازخورد':n>v||n<0||!Number.isInteger(n)||!Number.isInteger(v)?'تعدادها را بررسی کن':num(Math.round(100*n/v))+'٪ پیشنهاد می‌کنند'
 }else{
 const days=get('days'),rate=get('rate'),fixed=get('fixed'),buffer=get('buffer')
 out.textContent=days>=1&&Number.isInteger(days)&&rate>0&&fixed>=0&&buffer>=0&&state.fixed!==''&&state.fixed!=null?'جمع با ذخیره · '+num(+((days*rate+fixed)*(1+buffer/100)).toFixed(2))+' میلیون تومان':'هزینه روزانه و ثابت را وارد کن'
 }
 }
 for(const field of el.querySelectorAll('[data-cv]')){
 const k=field.dataset.cv
 if(state[k]!=null)field.value=state[k]
 field.oninput=()=>{state[k]=field.value;recalc()}
 }
 recalc()
 const tracker=el.querySelector('[data-tracker]')
 if(!tracker)return
 function paint(){
 tracker.replaceChildren()
 state.entries.forEach((entry,i)=>{
 const block=document.createElement('div')
 block.className='cvGrid cvEntry'
 block.innerHTML='<label>تهیه‌کننده یا فراخوان<input maxlength="120"></label><label>تاریخ ارسال<input type="date"></label><label>وضعیت<select><option>آماده ارسال</option><option>ارسال شده</option><option>در حال بررسی</option><option>مذاکره</option><option>پذیرفته شده</option><option>رد شده</option></select></label><label>مبلغ پیشنهادی · تومان<input type="number" min="0"></label><label>پاسخ یا دلیل رد اعلام‌شده<textarea maxlength="1200"></textarea></label><button class="text">حذف</button>'
 block.querySelectorAll('input,select,textarea').forEach((f,j)=>{if(entry[j]!=null)f.value=entry[j];f.oninput=()=>entry[j]=f.value})
 block.querySelector('button').onclick=()=>{state.entries.splice(i,1);paint()}
 tracker.append(block)
 })
 }
 el.querySelector('[data-add]').onclick=()=>{state.entries.push({});paint();tracker.lastChild.querySelector('input').focus()}
 paint()
}
