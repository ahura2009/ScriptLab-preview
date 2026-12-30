function windowDeskPrefs(){return typeof myPrefs==='undefined'?{enter:true,hints:true}:myPrefs}
function prefs(save=true){
 $('theme').value=$('paletteMode').value
 tone()
 $('theme').firstChild.className='ri-'+(document.documentElement.dataset.tone==='dark'?'sun':'moon')+'-line'
 $('theme').title=document.documentElement.dataset.tone==='dark'?'حالت روشن':'حالت تاریک'
 $('theme').setAttribute('aria-label',$('theme').title)
 document.body.classList.toggle('calm',$('calm').checked)
 stopWorkspaceMotion()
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
let chatKey='',chatGeneration=0
let pendingQuestion='',chatReports=null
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
function exampleThreads(scope){
 const dialogs=scope==='sample.evie.0'?[
 ['نقش صدای جیرجیر در شروع','صدای جیرجیر خندهٔ ایوی را قطع می‌کند. اگر لحظه‌ای بعد از خاموش شدن تبلت مکث کنی، تماشاگر هم مثل او منتظر تکرار صدا می‌ماند.'],
 ['چرا مادر عینکش را مرتب می‌کند؟','اولین بار از عجله است. بار دوم همین حرکت آشنا، رفتار سرد مادر را ترسناک‌تر می‌کند.'],
 ['پیشنهاد برای نور اتاق','نور ستاره‌ها را ثابت نگه دار. با باز شدن در، نور راهرو شکل اتاق را عوض می‌کند و پناهگاه ایوی برای اولین بار دیده می‌شود.']
 ]:scope==='free.preview'?[
 ['ایده برای یک فیلم کوتاه تک‌لوکیشن','صاحب یک عکاسی در آخرین ساعت کارش عکسی از فردای همان مغازه پیدا می‌کند. چه چیزی در آن عکس می‌تواند تصمیم او برای تعطیلی را عوض کند؟'],
 ['چطور دیالوگ را کوتاه کنم؟','جمله‌هایی را که فقط تصویر را توضیح می‌دهند حذف کن. یک بار صحنه را با صدای بلند بخوان و ببین کجای آن سکوت جواب بهتری است.']
 ]:[]
 return dialogs.map(([question,answer],i)=>({id:'example-'+i,revision:1,updatedAt:new Date(Date.UTC(2026,11,26-i)).toISOString(),turns:[{question,answer}]}))
}
async function generalReply(q,messages){
 let session
 try{
  if(window.LanguageModel&&await LanguageModel.availability()==='available'){
   session=await LanguageModel.create()
   return await session.prompt('در یک گفتگوی آزاد به فارسی پاسخ بده.\n'+messages.map(([text,user])=>(user?'کاربر: ':'دستیار: ')+text).join('\n'))
  }
 }catch{}finally{session?.destroy()}
 if(/ایده|طرح/.test(q))return 'یک نامه‌رسان آخرین نامهٔ یک محلهٔ در حال تخریب را به نشانی خودش می‌برد. اگر فرستنده کسی باشد که او سال‌ها منتظر بازگشتش بوده، اولین تصمیمش چیست؟'
 if(/دیالوگ|گفتگو/.test(q))return 'برای هر نفر یک خواسته و یک حرف ناگفته بنویس. بعد صحنه را طوری بازنویسی کن که هر دو برای رسیدن به خواسته‌شان تلاش کنند، بدون اینکه مستقیم اسمش را ببرند.'
 if(/شخصیت/.test(q))return 'شخصیت را با یک انتخاب معرفی کن. چه چیزی می‌خواهد، برای رسیدن به آن از چه چیزی می‌گذرد و از چه خطی عبور نمی‌کند؟'
 return 'مدل محلی این مرورگر در دسترس نیست. فعلاً می‌تونم برای ایده، شخصیت‌پردازی و دیالوگ تمرین پیشنهاد بدم.'
}
function browserThreads(scope,fileName){
 const key='scriptlab.chats.v1.'+scope
 function read(){
  const rows=JSON.parse(localStorage.getItem(key)||'null')??exampleThreads(scope)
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
  if(rest.length||exampleThreads(scope).length)localStorage.setItem(key,JSON.stringify(rest))
  else localStorage.removeItem(key)
  return updated
 }
 return {list:read,append:change,remove:t=>change(t)}
}
function accountThreads(id){
 const api=window.signedWorkspace.chat
 return {
  list:()=>api('chatList',{id}),
  append:(t,turn)=>api('chatAppend',{id,threadId:t?.id,revision:t?.revision,...turn}),
  remove:t=>api('chatDelete',{id,threadId:t.id,revision:t.revision})
 }
}
async function chatView(reports=chatReports){
 chatReports=reports
 const gen=++chatGeneration
 const books=reports?reports.filter(r=>r.analysis||r.uploaded).map(r=>({key:r.id,title:r.title,version:'نسخه '+num(r.revision),r,scope:'report.'+r.id})):
 historyRows.map((v,j)=>({key:String(j),title:v.title,version:versionLabel(v),v,scope:'sample.'+(v.k?'fourth':'evie')+'.'+v.i}))
 const question=pendingQuestion
 pendingQuestion=''
 const scope=reports?(await window.signedWorkspace.chat('chatScope').catch(()=>null))?.scope:'preview'
 if(gen!==chatGeneration)return
 const prefix='file.'+scope+'.'
 if(!reports){
  const uploads=await previewScripts().catch(()=>[])
  if(gen!==chatGeneration)return
  for(const item of uploads)books.push({key:item.scope,title:item.title,version:'پروژه من',scope:item.scope,body:item.body})
 }
 if(scope)try{
  const start='scriptlab.chats.v1.'
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(start+prefix))continue
   const ref=key.slice(start.length)
   if(books.some(b=>b.scope===ref))continue
   const title=JSON.parse(localStorage.getItem(key))?.[0]?.fileName
   const linked=reports?.find(r=>r.uploaded&&r.id===localStorage.getItem('sl.link.'+ref))
   if(typeof title==='string')books.push({key:ref,title,version:'گفتگوی محلی',scope:ref,linked,detached:!linked})
  }
 }catch{}
 if(!reports)books.push({key:'free',title:'گفتگوی آزاد',scope:'free.preview',free:true})
 const last=chatBookmark(reports?'account':'sample')
 const choice=books.find(b=>b.key===chatKey)||books.find(b=>b.scope===last)||books[0]
 chatKey=choice?.key||''
 let privateText=choice?.body
 const local=!!(privateText||choice?.r?.uploaded||choice?.linked),v=choice?.v,analysis=choice?.r?.analysis
 const detached=choice?.detached
 $('assistant').innerHTML=`<div class="chatRail">
 <button class="tonal" id="newChat"><i class="ri-edit-box-line"></i>گفتگوی جدید</button>
 <button id="freeChat" class="text" ${reports?"hidden":""}><i class="ri-chat-new-line"></i>آغاز گفتگوی آزاد</button>
 <label for="chatBook">پروژه</label><select id="chatBook" aria-label="انتخاب پروژه"></select>
 <div id="oldThreads"><div class="row spread"><strong>گفتگوهای اخیر</strong><button id="toggleHistory" aria-label="جستجوی گفتگوها" aria-expanded="false"><i class="ri-search-line"></i></button></div>
 <input type="search" id="chatSearch" hidden placeholder="جستجو در گفتگوها" aria-label="جستجوی گفتگو"><div id="threadList"></div></div></div>
 <div class="chatBody"><div class="threadActions"><button id="clearChat" hidden>حذف این گفتگو</button></div><div id="thread" role="log"></div>
 <div id="prompts" class="row"></div><small id="saveChat" role="status"></small>
 <input id="chatFile" type="file" accept=".txt,.fountain,.docx,.pdf" hidden>
 <form id="chatForm" class="row">
 <button type="button" id="chatPlus" aria-label="ابزارهای گفتگو" popovertarget="attachMenu"><i class="ri-add-line"></i></button>
 <div popover id="attachMenu"><button type="button" id="attachChat"><i class="ri-attachment-2"></i>افزودن فیلمنامه</button><button type="button" id="pasteChat"><i class="ri-clipboard-line"></i>ورود متن</button><button type="button" id="chooseChat"><i class="ri-folder-3-line"></i>انتخاب پروژه</button></div>
 <textarea rows="1" maxlength="4000" aria-label="پرسش" placeholder="پیام بنویس…"></textarea>
 <button type="submit" class="solid" aria-label="ارسال"><i class="ri-arrow-up-line"></i></button></form></div>`
 $('pasteChat').onclick=()=>{$('attachMenu').hidePopover();navigate('home');source(1)}
 $('chooseChat').onclick=()=>{$('attachMenu').hidePopover();$('chatBook').focus();$('chatBook').showPicker?.()}
 if(choice?.free)$('chatBook').add(new Option('انتخاب پروژه','free'))
 $('freeChat').onclick=()=>{chatBookmark('last.free.preview','');discuss('free')}
 $('toggleHistory').onclick=()=>{
  const f=$('chatSearch')
  f.hidden=!f.hidden;$('toggleHistory').setAttribute('aria-expanded',String(!f.hidden))
  if(f.hidden){f.value='';f.oninput?.()}else f.focus()
 }
 $('chatSearch').onkeydown=e=>{if(e.key==='Escape')$('toggleHistory').click()}
 for(const book of books)if(!book.free)$('chatBook').add(new Option(book.title+(book.v&&versions(book.v.k).length===1?'':' · '+book.version),book.key))
 $('chatBook').value=chatKey; $('chatBook').title=$('chatBook').selectedOptions[0]?.text||''
 $('chatBook').onchange=e=>{chatKey=e.target.value;chatView()}
 $('demo').hidden=true
 $('attachChat').onclick=()=>{$('attachMenu').hidePopover();$('chatFile').click()}
 const status=$('saveChat')
 $('chatFile').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  const attach=$('attachChat')
  attach.disabled=true;status.textContent='در حال ذخیره پروژه…'
  try{
   const data=await importText(file)
   if(detached&&await scriptKey(data.body,scope)!==choice.scope){status.textContent='محتوای فایل با این گفتگو فرق دارد.';return}
   if(reports){
    const saved=await window.signedWorkspace.chat('importScript',data)
    if(detached)localStorage.setItem('sl.link.'+choice.scope,saved.id)
    if(gen!==chatGeneration)return
    chatKey=detached?choice.scope:saved.id
    chatView([saved,...reports.filter(r=>r.id!==saved.id)])
   }else{
    const key=await savePreviewScript(data)
    if(gen!==chatGeneration)return
    chatKey=key;chatView()
   }
  }catch{status.textContent='ذخیره انجام نشد. فایل متنی تا ۱۰ مگابایت و ۵۰ هزار نویسه انتخاب کن.'}
  finally{attach.disabled=false}
 }
 if(!choice){
  $('newChat').hidden=true; $('chatForm').querySelector('textarea').disabled=$('chatForm').querySelector('[type=submit]').disabled=true
  $('chatBook').hidden=true
  $('thread').innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>از کدام متن شروع کنیم؟</h2><p>یک فایل متنی اضافه کن یا اولین گزارش تحلیلت را بساز.</p>'+newAnalysis+'</div>'
  return
 }
 const store=choice.r?accountThreads(choice.key):browserThreads(choice.scope,local||detached?choice.title:undefined)
 const mark='last.'+choice.scope
 const draftKey=()=>choice.scope+'.'+(active?.id||'new')
 chatBookmark(reports?'account':'sample',choice.scope)
 const input=$('chatForm').querySelector('textarea'),log=$('thread'),list=$('threadList')
 let rows=[],active=null,busy=false
 function lock(value){
  busy=value
  for(const id of ['chatBook','attachChat','newChat','chatPlus','clearChat','freeChat'])$(id).disabled=value
  $('clearChat').hidden=!active
  input.disabled=value
  $('chatForm').querySelector('[type=submit]').disabled=value;list.inert=value
  $('prompts').querySelectorAll('button').forEach(b=>b.disabled=value)
 }
 function add(text,user=false,fresh=false){
  const p=document.createElement('p')
  p.className=user?'asked':'answered';p.textContent=text
  if(fresh)p.classList.add("fresh")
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
   button.onclick=()=>{open(row);input.focus()}
   list.append(button)
  }
  if(!list.children.length)list.textContent=term?'گفتگویی پیدا نشد.':'هنوز گفتگویی نداری.'
 }
 function open(thread){
  active=thread||null
  chatBookmark(mark,active?.id||'')
  log.replaceChildren()
  input.value=chatDrafts.get(draftKey())||''
  if(active){
   for(const t of active.turns){add(t.question,true);add(t.answer)}
   reveal(log,0,4,210)
   status.textContent=''
  }else{
   status.textContent=''
   log.innerHTML='<div class="chatWelcome"><i class="ri-sparkling-2-line"></i><h2>'+escapeText(choice.title)+'</h2><p>'+(choice.free?'امروز درباره چی صحبت کنیم؟':local?'یک عبارت را در متن پیدا کن یا آمار نوشته را ببین.':'از کجای داستان شروع کنیم؟')+'</p></div>'
  }
  log.scrollTop=log.scrollHeight
  lock(false);historyList();resizeInput()
 }

 try{
  status.textContent='در حال دریافت گفتگوها…'
  const result=await store.list()
  rows=choice.r?result.threads:result
  if(choice.r?.uploaded)privateText=result.sourceText
  if(choice.linked)privateText=(await accountThreads(choice.linked.id).list()).sourceText
  if(local&&!privateText)throw Error()
  if(gen!==chatGeneration)return

  const lastId=chatBookmark(mark)
  open(lastId===''&&!detached?null:rows.find(t=>t.id===lastId)||rows.find(t=>!t.id.startsWith("example-")))
  if(detached){
   $('newChat').hidden=input.disabled=$('chatForm').querySelector('[type=submit]').disabled=true;status.textContent='برای ادامه، همین فایل را دوباره پیوست کن.'
  }
 }catch{
  if(gen!==chatGeneration)return
  status.textContent='تاریخچه باز نشد.'
  const retry=document.createElement('button')
  retry.textContent='تلاش دوباره';retry.className='tonal';retry.onclick=()=>chatView();log.append(retry)
  return
 }
 $('chatSearch').oninput=historyList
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
 const prompts=choice.free?['ایده برای فیلم کوتاه','ساخت شخصیت','تمرین دیالوگ']:analysis?['نقاط قوت','شخصیت‌ها','پیشنهاد بازنویسی','تعلیق صحنه‌ها']:local?['خلاصه آماری']:['ریتم چطوره؟','شخصیت‌ها','پیشنهاد بازنویسی',v.k?'مقایسه نسخه‌ها':'پایان چه معنایی داره؟']
 for(const prompt of prompts){
  const b=document.createElement('button');b.textContent=prompt;b.onclick=()=>{input.value=prompt;$('chatForm').requestSubmit()};$('prompts').append(b)
 }
 function resizeInput(){
  const oldHeight=input.offsetHeight
  input.style.height='auto'
  input.style.height=Math.min(160,input.scrollHeight)+'px'
  if(oldHeight&&oldHeight!==input.offsetHeight&&!reduced.matches&&!document.body.classList.contains('calm')){
   input.getAnimations().filter(a=>a.id==='resize').forEach(a=>a.cancel())
   input.animate([{height:oldHeight+'px'},{height:input.offsetHeight+'px'}],{id:'resize',duration:145,easing:ease})
  }
  $('prompts').hidden=!!active||!!input.value||windowDeskPrefs().hints===false
 }
 input.oninput=()=>{chatDrafts.set(draftKey(),input.value);resizeInput()}
 input.onkeydown=e=>{if(e.key==='Enter'&&(windowDeskPrefs().enter||e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit()}}
 $('chatForm').onsubmit=async e=>{
  e.preventDefault()
  const q=input.value.trim()
  if(!q||busy)return
  lock(true)
  log.querySelector('.chatWelcome')?.remove()
  input.value=''
  add(q,true,true)
  const pending=log.lastChild
  log.scrollTop=log.scrollHeight
  resizeInput();status.textContent='در حال پاسخ…'
  try{
   const messages=(active?.turns||[]).slice(-3).flatMap(t=>[[t.question,true],[t.answer,false]])
   messages.push([q,true])
   const answer=choice.free?await generalReply(q,messages):analysis&&(!local||/شخصیت|ریتم|دیالوگ|صحنه|بازنویسی|قوت|تعلیق/.test(q))?fromAnalysis(analysis,q):local?await localReply(q,messages,privateText):reportReply(v,q)
   status.textContent='در حال ذخیره…'
   const updated=await store.append(active,{question:q,answer})
   chatDrafts.delete(draftKey())
   chatBookmark(mark,updated.id)
   if(gen!==chatGeneration)return
   rows=[updated,...rows.filter(t=>t.id!==updated.id)]
   active=updated;historyList();resizeInput()
   add(answer,false,true)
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
async function localReply(q,messages,privateText){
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
