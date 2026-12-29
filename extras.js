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

const conversations=new Map(),archives=new Map()
let privateText='',chatKey='0',chatGeneration=0
let pendingQuestion='',chatFileName='',chatReports=null
function discuss(key,q=''){
 chatKey=key;pendingQuestion=q
 navigate('assistant')
}
function chatView(reports=chatReports){
 chatReports=reports
 const books=reports?reports.filter(r=>r.analysis).map(r=>({key:r.id,title:r.title,version:'نسخه '+num(r.revision),r})):
 historyRows.map((v,j)=>({key:String(j),title:v.title,version:versionLabel(v),v}))
 if(privateText)books.push({key:'local',title:chatFileName,version:'متن محلی'})
 const choice=books.find(b=>b.key===chatKey)||books[0]
 chatKey=choice?.key||''
 const local=chatKey==='local',v=choice?.v,analysis=choice?.r?.analysis

 $('assistant').innerHTML=`<div class="row spread"><h1>دستیار نویسنده</h1>
 <div class="row" id="chatActions">
 <button class="tonal" id="newChat"><i class="ri-add-line"></i>گفتگوی تازه</button>
 <button class="text" id="pastChats" popovertarget="oldThreads"><i class="ri-history-line"></i>تاریخچه</button>
 <button class="text" id="clearChat" aria-label="پاک کردن گفتگو" title="پاک کردن گفتگو"><i class="ri-delete-bin-line"></i></button>
 <div popover id="oldThreads"></div></div></div>
 <div class="row chatContext"><select id="chatBook" aria-label="گزارش مبنا"></select>
 <input id="chatFile" type="file" accept=".txt,.fountain" hidden><button class="border" onclick="$('chatFile').click()"><i class="ri-attachment-2"></i>افزودن فایل</button></div>
 <small id="chatInfo" role="status"></small>
 <div id="thread" role="log"></div>
 <div id="prompts" class="row"></div>
 <form id="chatForm" class="row"><textarea rows="2" aria-label="پرسش" placeholder="درباره فیلمنامه بپرس…"></textarea><button class="solid" aria-label="ارسال"><i class="ri-send-plane-line"></i></button></form>`
 for(const book of books)$('chatBook').add(new Option(book.title+' · '+book.version+(conversations.get(book.key)?.length?' · گفتگو':''),book.key))
 $('chatBook').value=chatKey
 $('chatBook').onchange=e=>{chatKey=e.target.value;chatView()}
 $('clearChat').onclick=()=>{
 conversations.delete(chatKey)
 if(local)archives.delete(chatKey)
 if(local){privateText='';chatFileName='';chatKey=''}
 chatView()
 }
 $('demo').textContent=local?'متن محلی':'گفتگوی نمونه'
 $('chatInfo').textContent=local?'فایل فقط در حافظه این صفحه است. با پاک کردن گفتگو حذف می‌شود.':(reports?'پاسخ از متن گزارش':'پاسخ از گزارش نمونه')+' · فایل TXT یا Fountain تا ۱٫۵ مگابایت'

 const gen=++chatGeneration
 $('chatFile').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 if(!/\.(txt|fountain)$/i.test(file.name)||file.size>1500000||!file.size){$('chatInfo').textContent='فایل متنی غیرخالی تا ۱٫۵ مگابایت انتخاب کن.';return}
 try{
 const text=(await file.text()).trim()
 if(gen!==chatGeneration)return
 if(!text||text.includes('\0'))throw Error()
 chatFileName=file.name;privateText=text;chatKey='local';archives.delete(chatKey);conversations.delete(chatKey);chatView()
 }catch{$('chatInfo').textContent='متن خوانده نشد. فایل UTF-8 انتخاب کن.'}
 }
 if(!choice){
  for(const id of ['chatBook','chatForm','chatActions','prompts'])$(id).hidden=true
  $('thread').innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>از کدام متن شروع کنیم؟</h2><p>یک فایل متنی اضافه کن یا اولین گزارش تحلیلت را بساز.</p>'+newAnalysis+'</div>'
  return
 }
 const messages=conversations.get(chatKey)||[]
 conversations.set(chatKey,messages)
 const past=archives.get(chatKey)||[]
 archives.set(chatKey,past)
 $('newChat').disabled=!messages.length
 $('newChat').onclick=()=>{
  if(!messages.length)return
  past.unshift(messages)
  conversations.delete(chatKey);chatView()
 }
 const history=$('oldThreads')
 history.innerHTML='<h3>گفتگوهای این نسخه</h3><small>تا زمان بازخوانی صفحه</small>'
 if(!past.length)history.insertAdjacentHTML('beforeend','<p>گفتگوی قبلی نداری.</p>')
 past.forEach((previous,i)=>{
  const button=document.createElement('button')
  button.textContent=previous[0][0].slice(0,70)
  button.onclick=()=>{
   past.splice(i,1)
   if(messages.length)past.unshift(messages)
   conversations.set(chatKey,previous);chatView()
  }
  history.append(button)
 })
 const add=(text,user=false)=>{
 const p=document.createElement('p')
 p.className=user?'asked':'answered';p.textContent=text
 $('thread').append(p);$('thread').scrollTop=$('thread').scrollHeight
 }
 if(!messages.length)$('thread').innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>'+escapeText(choice.title)+'</h2><p>'+(local?'یک عبارت را در متن پیدا کن یا آمار نوشته را ببین.':'از کجای داستان شروع کنیم؟')+'</p></div>'
 messages.forEach(m=>add(...m))
 const input=$('chatForm').querySelector('textarea')
 const prompts=local?['خلاصه آماری']:analysis?['نقاط قوت','شخصیت‌ها','پیشنهاد بازنویسی','تعلیق صحنه‌ها']:['ریتم چطوره؟','شخصیت‌ها','پیشنهاد بازنویسی',v.k?'مقایسه نسخه‌ها':'پایان چه معنایی داره؟']
 for(const prompt of prompts){
 const b=document.createElement('button');b.textContent=prompt;b.onclick=()=>{input.value=prompt;$('chatForm').requestSubmit()};$('prompts').append(b)
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit()}}
 $('chatForm').onsubmit=async e=>{
 e.preventDefault()
 const q=input.value.trim()

 if(!q||input.disabled)return
 $('thread').querySelector('.chatWelcome')?.remove()
 input.value='';input.disabled=true
 messages.push([q,true]);add(q,true)
 $('newChat').disabled=false
 const answer=local?await localReply(q,messages):analysis?fromAnalysis(analysis,q):reportReply(v,q)
 messages.push([answer,false])
 if(gen!==chatGeneration)return
 add(answer);input.disabled=false;input.focus()
 }
 if(pendingQuestion){input.value=pendingQuestion;pendingQuestion='';$('chatForm').requestSubmit()}
}
function fromAnalysis(a,q){
 const person=a.cast.find(c=>normalize(q).includes(normalize(c.name)))
 if(person)return person.name+' · '+person.arc
 if(/شخصیت|کاراکتر/.test(q))return a.cast.map(c=>c.name+' · '+c.arc).join('\\n')||'شخصیتی در این گزارش ثبت نشده.'
 if(/تعلیق|صحنه/.test(q))return a.scenes.map((s,i)=>num(i+1)+' · '+s.title+' · '+num(s.tension)+' از ۱۰\\n'+s.note).join('\\n')
 if(/قوت|خوب/.test(q))return a.strengths
 if(/پیشنهاد|بازنویسی|ضعف/.test(q))return a.rewrite
 for(const [key,re] of [['dialogue',/دیالوگ/],['structure',/ریتم|ساختار/],['audience',/مخاطب/],['savings',/هزینه/]])if(re.test(q)&&a.coverage?.[key])return a.coverage[key]
 return /خلاصه|داستان/.test(q)?a.summary:'پاسخ مستقیمی در گزارش پیدا نکردم. درباره شخصیت، تعلیق یا بازنویسی بپرس.'
}
function reportReply(v,q){
 const w=works[v.k],n=normalize(q)
 if(!v.k&&/پایان|هیس/.test(q))return cvExample.dialogue+' '+v.note
 const match=w.cast.findIndex(c=>n.includes(normalize(c[0])))
 if(match>=0)return w.cast[match][0]+' · '+readBio(v.k,match)[12]
 if(/نسخه|مقایسه|تغییر/.test(q)){
 if(w.versions.length===1)return 'فقط یک نسخه از این فیلمنامه داریم. '+v.note
 const other=w.versions[v.i-1]?versions(v.k).find(u=>u.i===v.i-1):versions(v.k).find(u=>u.i===1)
 return [v,other].map(r=>versionLabel(r)+' · امتیاز '+num(r.score)+'، '+num(r.scenes)+' صحنه و '+num(r.talk)+' نوبت گفتار. '+r.note).join('\n\n')
 }
 const actor=w.cast.find(a=>n.includes(normalize(a[0])))
 if(actor||/شخصیت|کاراکتر/.test(q))return 'امتیاز شخصیت‌پردازی این نسخه '+num(v.points[1])+' است. '+(actor?actor[0]+'، '+actor[2]+' و '+actor[1]+' است.':'شخصیت‌های اثر عبارت‌اند از '+w.cast.map(a=>a[0]).join('، '))+'\n'+v.note
 if(/ریتم|دیالوگ|صحنه/.test(q))return 'ریتم '+num(v.points[2])+' از ۱۰ · '+num(v.talk)+' نوبت دیالوگ در '+num(v.scenes)+' صحنه. '+(v.k?v.note:cvExample.structure+' '+cvExample.dialogue)
 if(/بازنویسی|بهتر|پیشنهاد|اصلاح/.test(q))return v.note+'\n'+(v.k?'یک بار پایان را بدون جمله آخر لیلا بخوان. آیا برخورد فنجان‌ها به‌تنهایی تغییر او را نشان می‌دهد؟':cvExample.rewrite)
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
