const cvNames=['کیفیت','بازار و مخاطب','تولید','فروش']
const cvExample={
 readiness:'آماده برای روخوانی و تست صدا',
 pitch:'دختری مادرش را صدا می‌زند تا ثابت کند در کمد هیولایی نیست. وقتی مادر از کمد بیرون می‌آید، دختر دیگر مطمئن نیست چه کسی را صدا می‌زند.',
 strengths:'جیرجیر دوم بعد از خاموش شدن تبلت شنیده می‌شود. حالا ایوی و تماشاگر هر دو می‌دانند که صدا از ویدئو نیامده است.',
 structure:'برش به سیاهی پیش از جیغ، دیدن خطر را عقب می‌اندازد. عبور کوتاه مادر از راهرو به تماشاگر فرصت نفس گرفتن می‌دهد و اولین پاسخ مادر را در گوش او می‌نشاند.',
 character:'ایوی ابتدا می‌خواهد حرفش را باور کنند. بعد از ناپدید شدن مادر، تنها چیزی که می‌خواهد شنیدن جواب اوست. از عادت‌های مشترک این دو نشانه کمی داریم.',
 dialogue:'«فکر نکنم حرف بزنه» جواب جدی کودک به شوخی بزرگسال است. این ناهمخوانی هم خنده می‌سازد و هم انتظار شنیدن صدای هیولا را.',
 continuity:'ایوی از دیدن چشم‌ها می‌گوید، اما تصویر پیش از آن قطع شده است. این محدودیت دید تعمدی به نظر می‌رسد. برای حفظ ابهام، در نمای بازگشت مادر هم داخل کمد را روشن نکن.',
 originality:'هیولای کمد آشناست. تازگی داستان در این است که بعد از باز شدن در، تماشاگر به چهره کسی شک می‌کند که قرار بود امنیت را برگرداند.',
 rewrite:'دو اجرای پایان را مقایسه کن. در یکی مادر بلافاصله برگردد و در دیگری به اندازه یک «ایوی؟» مکث کند. از بیننده بپرس از کجا به مادر شک کرد.',
 audience:'دوستداران وحشت خانگی و پایان‌های دوپهلو. صدای خرد شدن و ناپدید شدن مادر می‌تواند برای کودکان آزاردهنده باشد.',
 channels:'در سالن جهت جیرجیر را از محل تبلت جدا کن. روی بلندگوی گوشی بررسی کن که «هیس» حتی با صدای کم شنیده شود.',
 value:'دو نقش و یک خانه برای تولید کوچک جذاب‌اند. اجرای کودک، کنترل نور و ضبط دقیق صدا بیشترین اثر را بر باورپذیری پایان دارند.',
 complexity:'قطع جمله مادر باید با بسته شدن در هماهنگ شود. انعکاس نور راهرو در شیشه عینک هم می‌تواند نگاه آخر را بپوشاند.',
 savings:'با برش از خم شدن مادر به واکنش ایوی و صدای در، ناپدید شدن را خارج از قاب بساز. برای هیولا به طراحی چهره نیاز نیست.',
 buyers:'برای گروه‌های تولید فیلم کوتاه وحشت، طرح را با دو نقش، یک خانه و نمونه صوتی پایان معرفی کن.'
}
function coverage(index,r){
 const demo=!r,a=r?.analysis,d=demo?cvExample:{...a,...a?.coverage}
 const row=(title,key,scene)=>d[key]?`<div class="cvRow"><h3>${title}</h3><div><p>${escapeText(d[key])}</p>${demo&&scene?'<button class="text" onclick="openScene('+(scene-1)+')">خواندن صحنه '+num(scene)+' ←</button>':''}</div></div>`:''
 const lead=(title,body)=>'<div class="cvLead"><h2>'+title+'</h2><p>'+escapeText(body||'')+'</p></div>'
 let html=''
 if(index===0)html=lead(escapeText(d.readiness||'ارزیابی فیلمنامه'),d.pitch||d.summary)+
 row('نقطه قوت','strengths',1)+row('ساختار و ریتم','structure',2)+row('تحول شخصیت','character',3)+row('طبیعی بودن دیالوگ','dialogue',3)+row('پیوستگی روایت','continuity',3)+row('اصالت ایده','originality')+row('اولویت بازنویسی','rewrite',3)+'<small>ارزیابی اصالت بر اساس متن است. جست‌وجوی تشابه در آرشیو آثار انجام نشده است.</small>'
 if(index===1)html=lead('مخاطب پیشنهادی',d.audience||'برای این نسخه مخاطب مشخص نشده است.')+row('سینما و نمایش خانگی','channels')+row('عوامل مؤثر بر فروش','value')+
 (demo?row('تمایز در ژانر وحشت','originality'):'')+
 `<div class="cvNote">برای تقاضای فعلی ژانر و ارزش تجاری این اثر، داده معتبر فروش یا خرید در دسترس نیست.</div>`
 if(index===2)html=lead('برنامه تولید',demo?'پیشنهاد اولیه برای یک روز فیلم‌برداری در خانه‌ای با راهرو و اتاق مجاور':'برآورد بر اساس متن فیلمنامه')+
 '<div class="facts">'+[[demo?film.length:a.scenes.length,'صحنه تحلیل‌شده'],[demo?new Set(film.map(s=>s.place)).size:d.locations,'فضای داستانی'],[demo?people.length:a.cast.length,'نقش شناسایی‌شده'],[demo?elapsed/60:d.minutes,'دقیقه تخمینی']].map(([n,k])=>'<div><strong>'+ (Number.isFinite(n)?num(n):'—')+'</strong><small>'+k+'</small></div>').join('')+'</div>'+
 (demo?'<p>صحنه‌های ۱ و ۳ در اتاق ایوی · صحنه ۲ در راهرو</p><small>دو بازیگر کافی‌اند. هیولا در قاب دیده نمی‌شود.</small>':'')+
 row('پیچیدگی اجرا','complexity',3)+row('کاهش هزینه','savings')
 if(index===3)html=lead('مسیر ارائه به تهیه‌کننده',d.buyers||'سابقه تولید آثار مشابه را پیش از ارسال بررسی کن.')+
 `<div class="cvNote">خریدار فعال و قیمت قرارداد مشابه تأیید نشده‌اند. برای بررسی حمایت تولید، <a href="https://www.shorescripts.com/rules-faq/" target="_blank" rel="noopener">شرایط صندوق فیلم کوتاه Shore Scripts ↗</a> را ببین. مهلت، هزینه و امکان شرکت را پیش از اقدام بررسی کن.</div>`
 return '<section class="cv">'+html+'</section>'
}
function planTools(demo){
 const input=(key,label,value='',min=0)=>`<label>${label}<input type="number" step="any" min="${min}" data-cv="${key}" value="${value}"></label>`
 return `<section class="cv"><h3>بودجه تقریبی · میلیون تومان</h3><div class="cvGrid">${input('days','روز فیلم‌برداری',demo?1:'',1)}${input('rate','هزینه روزانه گروه و تجهیزات')}${input('fixed','هزینه‌های ثابت و پس‌تولید')}${input('buffer','ذخیره احتیاطی ٪',10)}<strong data-out="budget"></strong></div><h3>پیگیری ارسال‌ها</h3><div data-tracker></div><button class="tonal" data-add>＋ افزودن پیگیری</button><h3>بازخورد نمایش آزمایشی</h3><div class="cvGrid">
 ${input('viewers','تعداد مخاطبان')}${input('recommend','تعداد پیشنهاد به دیگران')}
 <strong data-out="interest"></strong></div><label>کجا توجه مخاطب افت کرد و پایان را چطور فهمید؟<textarea data-cv="feedback" maxlength="1600"></textarea></label></section>`
}
const cvState=new Map()
function bindCoverage(root,key,save=()=>{}){
 const el=root.querySelector('.cv')
 if(!el?.querySelector("[data-cv]"))return
 if(!cvState.has(key))cvState.set(key,{entries:[{}]})
 const state=cvState.get(key)
 function recalc(){
 const get=k=>Number(state[k]??el.querySelector('[data-cv="'+k+'"]')?.value)
 for(const out of el.querySelectorAll('[data-out]')){

 if(out.dataset.out==='interest'){
 const v=get('viewers'),n=get('recommend')
 out.textContent=!v||!state.recommend?'در انتظار بازخورد':n>v||n<0||!Number.isInteger(n)||!Number.isInteger(v)?'تعدادها را بررسی کن':num(Math.round(100*n/v))+'٪ پیشنهاد می‌کنند'
 }else{
 const days=get('days'),rate=get('rate'),fixed=get('fixed'),buffer=get('buffer')
 out.textContent=days>=1&&Number.isInteger(days)&&rate>0&&fixed>=0&&buffer>=0&&state.fixed!==''&&state.fixed!=null?'جمع با ذخیره · '+num(+((days*rate+fixed)*(1+buffer/100)).toFixed(2))+' میلیون تومان':'هزینه روزانه و ثابت را وارد کن'
 }
 }
 }
 for(const field of el.querySelectorAll('[data-cv]')){
 const k=field.dataset.cv
 if(state[k]!=null)field.value=state[k]
 field.oninput=()=>{state[k]=field.value;recalc();save(state)}
 }
 recalc()
 const tracker=el.querySelector('[data-tracker]')
 if(!tracker)return
 function paint(){
 tracker.replaceChildren()
 state.entries.forEach((entry,i)=>{
 const block=document.createElement('div')
 block.className='cvGrid cvEntry'
 block.innerHTML='<label>تهیه‌کننده یا فراخوان<input maxlength="120"></label><label>تاریخ ارسال<input type="date"></label><label>وضعیت<select><option>آماده ارسال</option><option>ارسال شده</option><option>در حال بررسی</option><option>مذاکره</option><option>پذیرفته شده</option><option>رد شده</option></select></label><label>مبلغ پیشنهادی · تومان<input type="number" min="0"></label><label>موعد پیگیری<input type="date"></label><label>پاسخ یا دلیل رد اعلام‌شده<textarea maxlength="1200"></textarea></label><button class="text">حذف</button>'
 block.querySelectorAll('input,select,textarea').forEach((f,j)=>{if(entry[j]!=null)f.value=entry[j];f.oninput=()=>{entry[j]=f.value;save(state)}})
 block.querySelector('button').onclick=()=>{if(confirm("این پیگیری حذف شود؟")){state.entries.splice(i,1);paint();save(state)}}
 tracker.append(block)
 })
 }
 el.querySelector('[data-add]').onclick=()=>{state.entries.push({});paint();save(state);tracker.lastChild.querySelector('input').focus()}
 paint()
}
