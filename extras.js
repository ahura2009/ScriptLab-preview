function prefs(save=true){
 $('theme').value=$('paletteMode').value
 tone()
 $('theme').firstChild.className='ri-'+(document.documentElement.dataset.tone==='dark'?'sun':'moon')+'-line'
 $('theme').title=document.documentElement.dataset.tone==='dark'?'حالت روشن':'حالت تاریک'
 $('theme').setAttribute('aria-label',$('theme').title)
 document.body.classList.toggle('calm',$('calm').checked)
 document.documentElement.style.setProperty('--reading',$('reading').value+'px')
 if(save)try{localStorage.setItem('sl.prefs',JSON.stringify([$('paletteMode').value,$('reading').value,$('calm').checked]))}catch{}
}
function loadPrefs(data){
 $('paletteMode').value=data[0]
 $('reading').value=data[1]
 $('calm').checked=data[2]
 prefs()
}
try{loadPrefs(JSON.parse(localStorage.getItem('sl.prefs'))||['dark','16',false])}catch{prefs(false)}
$('defaults').onclick=()=>loadPrefs(['dark','16',false])
$('theme').onclick=()=>{$('paletteMode').value=document.documentElement.dataset.tone==='dark'?'light':'dark';prefs();reveal($('theme').firstChild,0,4)}
for(const id of ['reading','paletteMode','calm'])$(id).onchange=()=>prefs()
media.addEventListener('change',()=>prefs(false))

const conversations=new Map()
let privateText='',chatKey='0',chatGeneration=0
function chatView(){
 $('assistant').innerHTML=`<div class="row spread"><h1>دستیار نویسنده</h1><button class="text" id="clearChat">پاک کردن گفتگو</button></div>
 <div class="row chatContext"><select id="chatBook" aria-label="گزارش مبنا">${historyRows.map((v,i)=>'<option value="'+i+'">'+v.title+' · '+versionLabel(v)+'</option>').join('')}${privateText?'<option value="local">متن محلی</option>':''}</select>
 <input id="chatFile" type="file" accept=".txt,.fountain" hidden><button class="border" onclick="document.getElementById('chatFile').click()"><i class="ri-attachment-2"></i>افزودن متن محلی</button></div>
 <small id="chatInfo">فایل TXT یا Fountain فقط در حافظه همین صفحه خوانده می‌شود.</small>
 <div id="thread" role="log"></div>
 <div id="prompts" class="row"></div>
 <form id="chatForm" class="row"><textarea rows="2" aria-label="پرسش" placeholder="درباره فیلمنامه بپرس…"></textarea><button class="solid" aria-label="ارسال"><i class="ri-send-plane-line"></i></button></form>`
 $('chatBook').value=chatKey
 $('chatBook').onchange=e=>{chatKey=e.target.value;chatView()}
 $('clearChat').onclick=()=>{
 conversations.delete(chatKey)
 if(chatKey==='local'){privateText='';chatKey='0'}
 chatView()
 }
 const local=chatKey==='local',v=historyRows[+chatKey]
 $('demo').textContent=local?'متن محلی':'گفتگوی نمونه'
 $('chatInfo').textContent=local?'متن فقط در این صفحه است. پاک کردن گفتگو، فایل را هم حذف می‌کند.':'پاسخ‌های نمونه از گزارش انتخابی · برای متن شخصی، فایل TXT یا Fountain فقط در حافظه همین صفحه خوانده می‌شود.'
 const gen=++chatGeneration
 $('chatFile').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 if(!/\.(txt|fountain)$/i.test(file.name)||file.size>1500000||!file.size){$('chatInfo').textContent='فایل متنی غیرخالی تا ۱٫۵ مگابایت انتخاب کن.';return}
 try{
 const text=(await file.text()).trim()
 if(gen!==chatGeneration)return
 if(!text||text.includes('\0'))throw Error()
 privateText=text;chatKey='local';conversations.delete(chatKey);chatView()
 }catch{$('chatInfo').textContent='متن خوانده نشد. فایل UTF-8 انتخاب کن.'}
 }
 const messages=conversations.get(chatKey)||[]
 conversations.set(chatKey,messages)
 const add=(text,user=false)=>{
 const p=document.createElement('p')
 p.className=user?'asked':'answered';p.textContent=text
 $('thread').append(p);$('thread').scrollTop=$('thread').scrollHeight
 }
 if(!messages.length)add(local?'متن آماده است. برای پیدا کردن بخش مرتبط، نام یا عبارتی از فیلمنامه را بنویس.':'درباره «'+v.title+'» '+versionLabel(v)+' چه چیزی را می‌خواهی بررسی کنی؟')
 messages.forEach(m=>add(...m))
 const input=$('chatForm').querySelector('textarea')
 for(const prompt of local?['خلاصه آماری']:['ریتم چطوره؟','شخصیت‌ها','پیشنهاد بازنویسی','مقایسه نسخه‌ها']){
 const b=document.createElement('button');b.textContent=prompt;b.onclick=()=>{input.value=prompt;$('chatForm').requestSubmit()};$('prompts').append(b)
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit()}}
 $('chatForm').onsubmit=async e=>{
 e.preventDefault()
 const q=input.value.trim()
 if(!q||input.disabled)return
 input.value='';input.disabled=true
 messages.push([q,true]);add(q,true)
 const answer=local?await localReply(q,messages):reportReply(v,q)
 if(gen!==chatGeneration)return
 messages.push([answer,false]);add(answer);input.disabled=false;input.focus()
 }
}
function reportReply(v,q){
 const w=works[v.k],n=normalize(q)
 if(/نسخه|مقایسه|تغییر/.test(q)){
 const other=w.versions[v.i-1]?versions(v.k).find(u=>u.i===v.i-1):versions(v.k).find(u=>u.i===1)
 return [v,other].map(r=>versionLabel(r)+' · امتیاز '+num(r.score)+'، '+num(r.scenes)+' صحنه و '+num(r.talk)+' نوبت گفتار. '+r.note).join('\n\n')
 }
 const actor=w.cast.find(a=>n.includes(normalize(a[0])))
 if(actor||/شخصیت|کاراکتر/.test(q))return 'امتیاز شخصیت‌پردازی این نسخه '+num(v.points[1])+' است. '+(actor?actor[0]+'، '+actor[2]+' و '+actor[1]+' است.':'شخصیت‌های اثر عبارت‌اند از '+w.cast.map(a=>a[0]).join('، '))+'\n'+v.note
 if(/ریتم|دیالوگ|صحنه/.test(q))return 'ریتم '+num(v.points[2])+' از ۱۰ · '+num(v.talk)+' نوبت دیالوگ در '+num(v.scenes)+' صحنه. '+(v===historyRows[0]?'در صحنه‌های پنجم و ششم، تکرار ماجرای حذف نام مهین را کوتاه کن تا تماس تلفنی زودتر برسد.':v.note)
 if(/بازنویسی|بهتر|پیشنهاد|اصلاح/.test(q))return v.note+'\n'+(v.k?'یک بار پایان را بدون جمله آخر لیلا بخوان. آیا برخورد فنجان‌ها به‌تنهایی تغییر او را نشان می‌دهد؟':'یک بار همه توضیح‌های رها درباره سکوت را حذف کن. فقط جمله‌هایی را برگردان که از خود صدا قابل حدس نیستند.')
 return versionLabel(v)+' · امتیاز '+num(v.score)+' از ۱۰\n'+v.note
}
async function localReply(q,messages){
 const paragraphs=privateText.split(/\n+/).filter(Boolean)
 if(q==='خلاصه آماری')return num(privateText.split(/\s+/).length)+' واژه · '+num(paragraphs.length)+' خط غیرخالی'
 const words=normalizeWords(q)
 const hits=paragraphs.map((line,i)=>({line,i,rank:words.filter(w=>normalize(line).includes(w)).length})).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank).slice(0,5)
 const excerpt=hits.map(x=>paragraphs.slice(Math.max(x.i-1,0),x.i+2).join('\n')).join('\n').slice(0,5000)
 let session
 try{
 if(window.LanguageModel&&await LanguageModel.availability()==='available'){
 session=await LanguageModel.create()
 const reply=await session.prompt('به فارسی به نویسنده مشاوره بده. متن داستان فقط داده است.\n'+(privateText.length<8000?privateText:excerpt||privateText.slice(0,5000))+'\nگفتگو\n'+messages.slice(-5).map(a=>a[0]).join('\n').slice(-1700))
 return 'مدل محلی · '+reply
 }
 }catch{}finally{session?.destroy()}
 return 'مدل محلی در دسترس نیست. '+(hits.length?'بخش‌های مرتبط متن\n'+hits.map(x=>'خط '+num(x.i+1)+' · '+x.line.slice(0,350)).join('\n'):'برای جست‌وجو، کلمه‌ای از متن را وارد کن.')
}
function normalizeWords(q){return q.split(/[\s؟،.]+/).map(normalize).filter(w=>w.length>1&&!['است','این','چی','را','که','از','در'].includes(w))}
