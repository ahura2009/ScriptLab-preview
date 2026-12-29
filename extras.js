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

const chatDrafts=new Map()
let privateText='',chatKey='',chatGeneration=0
let pendingQuestion='',chatFileName='',chatReports=null,fileId=''
function discuss(key,q=''){
 chatKey=key;pendingQuestion=q
 navigate('assistant')
}
function chatBookmark(key,value){
 try{
  if(value!==undefined)sessionStorage.setItem('sl.chat.'+key,value)
  return sessionStorage.getItem('sl.chat.'+key)
 }catch{return null}
}
function browserThreads(scope,fileName){
 const key='scriptlab.chats.v1.'+scope
 function read(){
  const rows=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(rows)||rows.some(t=>!t?.id||!Array.isArray(t.turns)||!t.turns.length||
    t.turns.some(pair=>typeof pair?.question!=='string'||typeof pair.answer!=='string')))throw Error('تاریخچه این مرورگر خوانده نشد.')
  return rows
 }
 function change(thread,turn){
  const rows=read()
  const old=rows.find(t=>t.id===thread?.id)
  if(thread&&old?.revision!==thread.revision)throw Error('گفتگو در پنجره دیگری تغییر کرده. تاریخچه را دوباره باز کن.')
  const rest=rows.filter(t=>t!==old)
  const updated=turn?{fileName,id:old?.id||crypto.randomUUID(),updatedAt:new Date().toISOString(),
    revision:(old?.revision||0)+1,turns:[...(old?.turns||[]),turn]}:null
  if(updated)rest.unshift(updated)
  if(rest.length)localStorage.setItem(key,JSON.stringify(rest))
  else localStorage.removeItem(key)
  return updated
 }
 return {list:read,append:change,remove:t=>change(t)}
}
function accountThreads(id){
 const api=window.signedWorkspace.chat
 return {
  list:async()=>(await api('chatList',{id})).threads,
  append:(t,turn)=>api('chatAppend',{id,threadId:t?.id,revision:t?.revision,...turn}),
  remove:t=>api('chatDelete',{id,threadId:t.id,revision:t.revision})
 }
}
async function chatView(reports=chatReports){
 chatReports=reports
 const gen=++chatGeneration
 const books=reports?reports.filter(r=>r.analysis).map(r=>({key:r.id,title:r.title,version:'نسخه '+num(r.revision),r,scope:'report.'+r.id})):
 historyRows.map((v,j)=>({key:String(j),title:v.title,version:versionLabel(v),v,scope:'sample.'+(v.k?'fourth':'evie')+'.'+v.i}))
 const question=pendingQuestion
 pendingQuestion=''
 const scope=reports?(await window.signedWorkspace.chat('chatScope').catch(()=>null))?.scope:'preview'
 if(gen!==chatGeneration)return
 const prefix='file.'+scope+'.'
 if(privateText&&fileId.startsWith(prefix))books.push({key:'local',title:chatFileName,version:'متن محلی',scope:fileId})
 if(scope)try{
  const start='scriptlab.chats.v1.'
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(start+prefix))continue
   const ref=key.slice(start.length)
   if(ref===fileId)continue
   const title=JSON.parse(localStorage.getItem(key))?.[0]?.fileName
   if(typeof title==='string')books.push({key:ref,title,version:'فایل محلی',scope:ref,detached:true})
  }
 }catch{}
 const last=chatBookmark(reports?'account':'sample')
 const choice=books.find(b=>b.key===chatKey)||books.find(b=>b.scope===last)||books[0]
 chatKey=choice?.key||''
 const local=chatKey==='local',v=choice?.v,analysis=choice?.r?.analysis
 const detached=choice?.detached
 $('assistant').innerHTML=`<div class="row spread"><h1>دستیار نویسنده</h1>
 <div class="row" id="chatActions" hidden>
 <button class="tonal" id="newChat"><i class="ri-add-line"></i>گفتگوی تازه</button>
 <button class="text" id="pastChats" popovertarget="oldThreads"><i class="ri-history-line"></i>تاریخچه</button>
 <button class="text" id="clearChat" aria-label="پاک کردن گفتگو" title="پاک کردن گفتگو"><i class="ri-delete-bin-line"></i></button>
 <div popover id="oldThreads"><div class="row spread"><h3>تاریخچه گفتگو</h3><button popovertarget="oldThreads" popovertargetaction="hide" aria-label="بستن تاریخچه"><i class="ri-close-line"></i></button></div>
 <small id="historyTitle"></small><input type="search" id="chatSearch" placeholder="جستجو در پرسش‌ها و پاسخ‌ها" aria-label="جستجوی گفتگو"><div id="threadList"></div></div></div></div>
 <div class="row chatContext"><select id="chatBook" aria-label="گزارش مبنا"></select>
 <input id="chatFile" type="file" accept=".txt,.fountain" hidden><button class="border" id="attachChat"><i class="ri-attachment-2"></i>افزودن فایل</button></div>
 <div class="row spread chatStatus"><small id="chatInfo"></small><small id="saveChat" role="status"></small></div>
 <div id="thread" role="log"></div>
 <div id="prompts" class="row"></div>
 <form id="chatForm" class="row" hidden><textarea rows="2" maxlength="4000" aria-label="پرسش" placeholder="درباره فیلمنامه بپرس…"></textarea><button class="solid" aria-label="ارسال"><i class="ri-send-plane-line"></i></button></form>`
 for(const book of books)$('chatBook').add(new Option(book.title+' · '+book.version,book.key))
 $('chatBook').value=chatKey
 $('chatBook').onchange=e=>{chatKey=e.target.value;chatView()}
 $('demo').textContent=local?'متن محلی':'گفتگوی نمونه'
 if(detached){
  $('chatInfo').textContent='برای ادامه، فایل همین فیلمنامه را دوباره انتخاب کن.'
  $('attachChat').textContent='اتصال دوباره فایل'
 }else $('chatInfo').textContent=local?'گفتگو و نقل‌قول‌ها در مرورگر می‌مانند. فایل ذخیره نمی‌شود.':(reports?'ذخیره در حساب شما':'ذخیره در این مرورگر')+' · TXT یا Fountain تا ۱٫۵ مگابایت'
 $('attachChat').onclick=()=>$('chatFile').click()
 const status=$('saveChat')
 $('chatFile').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  if(!/\.(txt|fountain)$/i.test(file.name)||file.size>1500000||!file.size){status.textContent='فایل متنی غیرخالی تا ۱٫۵ مگابایت انتخاب کن.';return}
  try{
   const text=(await file.text()).trim()
   if(!text||text.includes('\0'))throw Error()
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
   if(!scope)throw Error()
   if(gen!==chatGeneration)return
   const next=prefix+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
   if(detached&&next!==choice.scope){status.textContent='محتوای فایل با این گفتگو فرق دارد.';return}
   fileId=next
   chatFileName=file.name;privateText=text;chatKey='local';chatView()
  }catch{status.textContent='فایل خوانده نشد. یک فایل متنی UTF-8 انتخاب کن.'}
 }
 if(!choice){
  $('chatBook').hidden=true
  $('thread').innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>از کدام متن شروع کنیم؟</h2><p>یک فایل متنی اضافه کن یا اولین گزارش تحلیلت را بساز.</p>'+newAnalysis+'</div>'
  return
 }
 const store=analysis?accountThreads(choice.key):browserThreads(choice.scope,local||detached?choice.title:undefined)
 const mark='last.'+choice.scope
 const draftKey=()=>choice.scope+'.'+(active?.id||'new')
 chatBookmark(reports?'account':'sample',choice.scope)
 const input=$('chatForm').querySelector('textarea'),log=$('thread'),panel=$('oldThreads'),list=$('threadList')
 let rows=[],active=null,busy=false
 function lock(value){
  busy=value
  for(const id of ['chatBook','attachChat','newChat','pastChats','clearChat'])$(id).disabled=value
  $('newChat').disabled=$('clearChat').disabled=value||!active
  input.disabled=value
  $('chatForm').querySelector('button').disabled=value
  $('prompts').querySelectorAll('button').forEach(b=>b.disabled=value)
 }
 function add(text,user=false){
  const p=document.createElement('p')
  p.className=user?'asked':'answered';p.textContent=text
  log.append(p)
 }
 function historyList(){
  const term=normalize($('chatSearch').value)
  list.replaceChildren()
  for(const row of rows){
   if(!row.turns.some(t=>normalize(t.question+' '+t.answer).includes(term)))continue
   const button=document.createElement('button')
   button.setAttribute('aria-current',String(active?.id===row.id))
   const label=document.createElement('span'),meta=document.createElement('small')
   label.textContent=row.turns[0].question
   meta.textContent=(active?.id===row.id?'باز · ':'')+num(row.turns.length)+' پرسش · '+new Date(row.updatedAt).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'})
   button.append(label,meta)
   button.onclick=()=>{panel.hidePopover();open(row);input.focus()}
   list.append(button)
  }
  if(!list.children.length)list.textContent=term?'گفتگویی پیدا نشد.':'اولین پرسشت را بنویس تا گفتگو اینجا ذخیره شود.'
 }
 function open(thread){
  active=thread||null
  chatBookmark(mark,active?.id||'')
  log.replaceChildren()
  input.value=chatDrafts.get(draftKey())||''
  if(active){
   for(const t of active.turns){add(t.question,true);add(t.answer)}
   status.textContent=num(active.turns.length)+' پرسش · ذخیره شده'
  }else{
   status.textContent='گفتگوی تازه'
   log.innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>'+escapeText(choice.title)+'</h2><p>'+(local?'یک عبارت را در متن پیدا کن یا آمار نوشته را ببین.':'از کجای داستان شروع کنیم؟')+'</p></div>'
  }
  log.scrollTop=log.scrollHeight
  lock(false)
 }

 try{
  status.textContent='در حال دریافت گفتگوها…'
  rows=await store.list()
  if(gen!==chatGeneration)return
  $('chatActions').hidden=$('chatForm').hidden=false
  const lastId=chatBookmark(mark)
  open(lastId===''&&!detached?null:rows.find(t=>t.id===lastId)||rows[0])
  if(detached){
   $('chatForm').hidden=$('newChat').hidden=true
  }
 }catch{
  if(gen!==chatGeneration)return
  status.textContent='تاریخچه باز نشد.'
  const retry=document.createElement('button')
  retry.textContent='تلاش دوباره';retry.className='tonal';retry.onclick=()=>chatView();log.append(retry)
  return
 }
 $('historyTitle').textContent=choice.title+' · '+choice.version
 $('chatSearch').oninput=historyList
 panel.onbeforetoggle=e=>{
  if(e.newState!=='open')return
  $('chatSearch').value=''
  historyList()
 }
 panel.ontoggle=e=>{if(e.newState==='open')$('chatSearch').focus()}
 $('newChat').onclick=()=>{open(null);input.focus()}
 $('clearChat').onclick=async()=>{
  if(!active||!confirm('این گفتگو از تاریخچه حذف شود؟'))return
  lock(true)
  try{
   await store.remove(active)
   chatDrafts.delete(draftKey())
   if(gen!==chatGeneration)return
   rows=rows.filter(t=>t.id!==active.id)
   if(detached&&!rows.length){chatKey='';chatView();return}
   open(rows[0])
  }catch{status.textContent='حذف انجام نشد. دوباره تلاش کن.';lock(false)}
 }
 if(detached)return
 const prompts=local?['خلاصه آماری']:analysis?['نقاط قوت','شخصیت‌ها','پیشنهاد بازنویسی','تعلیق صحنه‌ها']:['ریتم چطوره؟','شخصیت‌ها','پیشنهاد بازنویسی',v.k?'مقایسه نسخه‌ها':'پایان چه معنایی داره؟']
 for(const prompt of prompts){
  const b=document.createElement('button');b.textContent=prompt;b.onclick=()=>{input.value=prompt;$('chatForm').requestSubmit()};$('prompts').append(b)
 }
 input.oninput=()=>chatDrafts.set(draftKey(),input.value)
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit()}}
 $('chatForm').onsubmit=async e=>{
  e.preventDefault()
  const q=input.value.trim()
  if(!q||busy)return
  lock(true)
  log.querySelector('.chatWelcome')?.remove()
  input.value=''
  add(q,true)
  const pending=log.lastChild
  log.scrollTop=log.scrollHeight
  status.textContent='در حال پاسخ…'
  try{
   const messages=(active?.turns||[]).slice(-3).flatMap(t=>[[t.question,true],[t.answer,false]])
   messages.push([q,true])
   const answer=local?await localReply(q,messages):analysis?fromAnalysis(analysis,q):reportReply(v,q)
   status.textContent='در حال ذخیره…'
   const updated=await store.append(active,{question:q,answer})
   chatDrafts.delete(draftKey())
   chatBookmark(mark,updated.id)
   if(gen!==chatGeneration)return
   rows=[updated,...rows.filter(t=>t.id!==updated.id)]
   active=updated
   add(answer)
   status.textContent=num(updated.turns.length)+' پرسش · ذخیره شده'
   log.scrollTop=log.scrollHeight
  }catch(error){
   pending.remove()
   input.value=q
   chatDrafts.set(draftKey(),q)
   status.textContent=error.message?.includes('تغییر کرده')?'گفتگو تغییر کرده. صفحه را بازخوانی کن.':'ذخیره نشد. پرسشت را دوباره بفرست.'
  }finally{
   if(gen===chatGeneration){lock(false);input.focus()}
  }
 }
 if(question){input.value=question;$('chatForm').requestSubmit()}
}
function fromAnalysis(a,q){
 const person=a.cast.find(c=>normalize(q).includes(normalize(c.name)))
 if(person)return person.name+' · '+person.arc
 if(/شخصیت|کاراکتر/.test(q))return a.cast.map(c=>c.name+' · '+c.arc).join('\n')||'شخصیتی در این گزارش ثبت نشده.'
 if(/تعلیق|صحنه/.test(q))return a.scenes.map((s,i)=>num(i+1)+' · '+s.title+' · '+num(s.tension)+' از ۱۰\n'+s.note).join('\n')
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
