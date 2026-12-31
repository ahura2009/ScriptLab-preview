const cvNames=['ارزیابی کیفی','بازار و مخاطب','پیشنهادهای ویرایش']
const cvExample={
 structure:'جیرجیر دوم پس از خاموش شدن تبلت، منشأ صدا را به خود اتاق منتقل می‌کند. ایدهٔ هیولای کمد آشناست و تا بازگشت مادر مسیر قابل پیش‌بینی می‌ماند.',
 pacing:'راهرو بین جیغ و باز شدن در یک مکث مؤثر می‌سازد. در پایان، فاصلهٔ کوتاه بین صدا زدن ایوی و «هیس» فرصت شک را محدود می‌کند.',
 character:'ایوی اول می‌خواهد حرفش را باور کنند و در پایان فقط منتظر شنیدن جواب مادر است. از رابطهٔ روزمرهٔ این دو نشانهٔ کمی داریم.',
 dialogue:'«فکر نکنم حرف بزنه» شوخی مادر را با منطق کودک جواب می‌دهد. تکرار «مامان؟» بدون تفاوت در مکث‌ها ممکن است یک‌نواخت شنیده شود.',
 visual:'تغییر سرعت مرتب کردن عینک، تغییر مادر را بی‌کلام نشان می‌دهد. جیرجیر اول با صدای تبلت هم‌پوشانی دارد و ممکن است گم شود.',
 ending:'سکوت مادر به جای نمایش هیولا، هویت او را زیر سؤال می‌برد. اگر نگاه آخر پشت برق عینک پنهان بماند، این تغییر کمتر دیده می‌شود.',
 audience:'دوستداران وحشت خانگی و پایان‌های دوپهلو. صدای خرد شدن و ناپدید شدن مادر می‌تواند برای کودکان آزاردهنده باشد.',
 channels:'در سالن، جهت جیرجیر و سکوت پایان قابل تشخیص‌تر است. روی گوشی، صدای آرام «هیس» ممکن است در صدای محیط گم شود.',
 originality:'تهدید اصلی از داخل کمد به چهرهٔ آشنای مادر منتقل می‌شود. همین جابه‌جایی اثر را از داستان‌های رایج هیولای کمد جدا می‌کند.'
}
function editsFor(a){
 return a.edits?.length?a.edits.map(e=>[e.title,e.where,e.why,e.action]):[['بازنویسی پیشنهادی','','',a.rewrite]]
}
function coverage(index,r){
 const a=r?.analysis,d=a?a.coverage||{}:cvExample
 if(index===2)return revisionList(a?editsFor(a):sampleEdits[0])
 if(index===1)return '<section class="market"><h2>بازار و مخاطب</h2>'+[['مخاطب اصلی','audience'],['تجربهٔ تماشا','channels'],['تمایز اثر','originality']].map(([label,key])=>'<article><h3>'+label+'</h3><p>'+escapeText(d[key]||'در این گزارش بررسی نشده است.')+'</p></article>').join('')+'<small>این برداشت بر اساس متن است و به داده‌های فروش تکیه ندارد.</small></section>'
 return '<section class="cv"><h2>ارزیابی کیفی</h2>'+['structure','character','pacing','dialogue','visual','ending'].map((key,j)=>{
 const scene=[1,3,2,3,1,3][j]
 return '<div class="cvRow"><div><h3>'+scores[j][0]+'</h3><strong>'+num(a?a.scores[j]:scores[j][1])+' از ۱۰</strong></div><div><p>'+escapeText(d[key]||'در این نسخه توضیح جداگانه ثبت نشده است.')+'</p>'+(!a?'<button class="text" onclick="openScene('+(scene-1)+')">خواندن صحنه '+num(scene)+' ←</button>':'')+'</div></div>'
 }).join('')+'</section>'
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
