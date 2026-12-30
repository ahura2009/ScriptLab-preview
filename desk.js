// Browser-only workspace, independent from signed accounts.
const planPrefix='sl.plan.v1.'
function planPrefixKey(id){return planPrefix+id}
const studioWindow=()=>document.querySelector('#projects iframe').contentWindow
const plan=document.createElement('section')
plan.id='planDesk'
plan.hidden=true
$('projects').after(plan)
function manageProject(id,title,write){
 const key=planPrefix+id
 const k=id==='work.1'?0:id==='work.2'?1:-1
 const book=works[k]
 const reports=book?versions(k):[]
 plan.innerHTML=`<div class="row spread"><h1>${escapeText(title)}</h1><button class="solid" id="toWrite">ادامه نگارش</button></div>
 <div class="row"><button id="toChat" class="tonal">گفتگو درباره متن</button>${book?'<button class="text" onclick="openSample('+k+',\'cast\')">شخصیت‌ها</button>':''}<small id="planStatus" role="status"></small></div>
 ${book?'<h3>گزارش‌ها</h3>'+reports.map(v=>'<button class="deskRow" onclick="openVersion('+k+','+v.i+')">'+versionLabel(v)+'<small>'+v.date+'</small><i class="ri-arrow-left-line"></i></button>').join(''):''}
 ${planTools(k===0)}`
 $('toWrite').onclick=()=>{navigate('projects');write()}
 $('toChat').hidden=!book&&!id.startsWith('file.')
 $('toChat').onclick=()=>book?openSample(k,'assistant'):discuss(id)
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&Array.isArray(saved.entries))cvState.set(key,saved)
 }catch{}
 if(!cvState.has(key))cvState.set(key,{entries:[]})
 bindCoverage(plan,key,state=>{
  try{localStorage.setItem(key,JSON.stringify(state));$('planStatus').textContent='ذخیره شد'}
  catch{$('planStatus').textContent='ذخیره در مرورگر انجام نشد'}
 })
 go('planDesk')
}
function deskHome(){
 const last=historyRows[0]
 const jobs=[]
 try{
 for(const key of Object.keys(localStorage).filter(key=>key.startsWith(planPrefix))){
 const id=key.slice(planPrefix.length)
 if(!id.startsWith('work.')&&!id.startsWith('file.')&&!studioWindow().bookName?.(id))continue
 for(const item of JSON.parse(localStorage.getItem(key)).entries){
 if(item[0]?.trim()&&!['پذیرفته شده','رد شده'].includes(item[2]))jobs.push({id,title:item[0],date:item[4],status:item[2]||'آماده ارسال'})
 }
 }
 }catch{}
 jobs.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'))
 $('dashboard').innerHTML=`<div class="row spread"><h1>${myPrefs.name?escapeText(myPrefs.name)+'، خوش اومدی':'داشبورد'}</h1>${newAnalysis}</div>
 <div class="deskLinks"><button onclick="navigate('projects')"><i class="ri-folder-3-line"></i>پروژه‌ها</button><button onclick="navigate('cast')"><i class="ri-team-line"></i>شخصیت‌ها</button><button onclick="navigate('assistant')"><i class="ri-chat-3-line"></i>ادامه گفتگو</button></div>
 <div class="deskGrid"><div><div class="row spread"><h2>پیگیری‌های باز</h2><small>${num(jobs.length)}</small></div><div id="pendingJobs"></div></div>
 <div><h2>آخرین تحلیل</h2><button class="deskRow" onclick="openVersion(0,0)">${last.title}<i class="ri-arrow-left-line"></i></button>
 <h2>آخرین گفتگو</h2><button class="deskRow" id="lastThread" onclick="navigate('assistant')">شروع گفتگو<i class="ri-add-line"></i></button></div></div>`
 const list=$('pendingJobs')
 if(!jobs.length)list.innerHTML='<p>پیگیری ثبت نشده.</p><button class="tonal" onclick="studioWindow().manageBookById(\'work.1\')">مدیریت آخرین پروژه</button>'
 for(const job of jobs.slice(0,5)){
  const btn=document.createElement('button')
  btn.className='deskRow'
  btn.innerHTML='<span>'+escapeText(job.title)+'<small></small></span><small>'+escapeText(job.status)+'</small>'
  btn.querySelector('small').textContent=[studioWindow().bookName?.(job.id),job.date?new Date(job.date+'T12:00').toLocaleDateString('fa-IR'):null].filter(Boolean).join(' · ')
  btn.onclick=()=>studioWindow().manageBookById(job.id)
  list.append(btn)
 }
 try{
 const newest=Object.keys(localStorage).filter(k=>/^scriptlab\.chats\.v1\.(sample\.|file\.preview\.)/.test(k)).map(k=>({scope:k.slice('scriptlab.chats.v1.'.length),t:JSON.parse(localStorage.getItem(k))[0]})).filter(x=>x.t).sort((a,b)=>b.t.updatedAt.localeCompare(a.t.updatedAt))[0]
 if(newest){
 const btn=$('lastThread')
 btn.firstChild.textContent=newest.t.turns[0].question.slice(0,65)
 btn.lastChild.className='ri-arrow-left-line'
 btn.onclick=()=>{chatBookmark('sample',newest.scope);chatBookmark('last.'+newest.scope,newest.t.id);discuss('')}
 }
 }catch{}
}
const myPrefs={name:'',enter:true,hints:true}
try{Object.assign(myPrefs,JSON.parse(localStorage.getItem('sl.ui.v1')))}catch{}
const settings=$('settings')
settings.querySelector('h1').insertAdjacentHTML('afterend','<div class="prefBlock"><h2>پروفایل</h2><label class="preference">نام نمایشی<input id="displayName" maxlength="36" placeholder="نام شما"></label></div><h2>خواندن و نمایش</h2>')
$('defaults').insertAdjacentHTML('beforebegin','<h2>گفتگو</h2><label class="preference">ارسال با Enter<input type="checkbox" id="sendEnter"></label><label class="preference">نمایش پرسش‌های پیشنهادی<input type="checkbox" id="showPrompts"></label><small id="prefMessage" role="status"></small>')
function syncUi(){
 $('displayName').value=myPrefs.name
 $('myName').textContent=myPrefs.name||'پروفایل'
 $('sendEnter').checked=myPrefs.enter
 $('showPrompts').checked=myPrefs.hints
}
function saveUi(){
 myPrefs.name=$('displayName').value.trim()
 myPrefs.enter=$('sendEnter').checked
 myPrefs.hints=$('showPrompts').checked
 $('myName').textContent=myPrefs.name||'پروفایل'
 try{localStorage.setItem('sl.ui.v1',JSON.stringify(myPrefs))}catch{$('prefMessage').textContent='ذخیره تنظیمات انجام نشد'}
}
syncUi()
for(const id of ['displayName','sendEnter','showPrompts'])$(id).oninput=saveUi
$('defaults').addEventListener('click',()=>{$('sendEnter').checked=$('showPrompts').checked=true;saveUi()})

// Each observation is tied to a scene where this person appears.
const journeys=[
 [
  {points:[[2,'کنجکاوی','با صدای جیرجیر، تبلت را خاموش می‌کند.'],[7,'درخواست کمک','از پشت در مادر را صدا می‌زند.'],[10,'تردید','بعد از «هیس» هم هنوز مادرش را صدا می‌زند.']],links:[[1,'فرزند','از مادر انتظار محافظت دارد. سکوت آخر این اطمینان را از بین می‌برد.']]},
  {points:[[7,'نگرانی','با شنیدن فریاد دخترش می‌دود.'],[2,'ناباوری','با شوخی سراغ کمد می‌رود. بعد از بازگشت، احساسش روشن نیست.']],links:[[0,'مادر','برای آرام کردن ایوی وارد اتاق می‌شود اما هنگام خروج پاسخ او را نمی‌دهد.']]}
 ],[
  {points:[[3,'جست‌وجو','به ساختمان کودکی برمی‌گردد.'],[6,'شتاب','مهلت قطع برق را می‌فهمد.'],[8,'شناخت','صدای کودکی خودش را در ضبط می‌شنود.'],[2,'پذیرش','به جای تعمیر گذشته صدای تازه‌ای ضبط می‌کند.']],links:[[1,'همسایهٔ قدیمی','نادر شاهد گذشتهٔ خانواده است.'],[2,'دختر','می‌خواهد صدای مادرش را حفظ کند.']]},
  {points:[[6,'احتیاط','نگران پایان مهلت تحویل ساختمان است.'],[2,'همراهی','با دو فنجان چای پشت شیشه می‌ماند.']],links:[[0,'سرایدار','از یادآوری مهلت به همراهی با لیلا می‌رسد.'],[2,'همسایه','خانواده را از گذشته می‌شناسد.']]},
  {points:[[null,'صدای رسمی','شمارهٔ طبقه را اعلام می‌کند.'],[null,'خطاب شخصی','میان ضبط، دخترش را خطاب می‌کند.']],links:[[0,'مادر','خطاب شخصی، معنای صدای ضبط‌شده را تغییر می‌دهد.'],[1,'همسایه','در ساختمان محل کار نادر زندگی می‌کرده است.']]}
 ]]
function soloPerson(k,i){
 const [name,role,,ids]=works[k].cast[i],data=readBio(k,i),{points,links}=journeys[k][i]
 const root=$('dossier')
 const pos=points.map(([v],j)=>[44+412*j/(points.length-1),145-v*12])
 const curve=pos.map(([x,y],j)=>{
 if(!j)return 'M'+x+' '+y
 const [px,py]=pos[j-1],m=(px+x)/2
 return 'C'+m+' '+py+' '+m+' '+y+' '+x+' '+y
 }).join(' ')
 root.innerHTML=`<div class="row spread"><div class="row"><b class="initial">${name[0]}</b><h1>${name}</h1><small>${role}</small></div>
 <div class="row"><button class="text" onclick="editBio(${k},${i})">ویرایش</button><button class="tonal" onclick="exportBio(${k},${i})"><i class="ri-download-line"></i>خروجی</button></div></div>
 <small id="saveStatus" role="status"></small><p class="arcIntro">${escapeText(data[12])}</p>
 <div class="deskGrid"><div><h2>سیر فکری</h2>${points.map(([,stage,action],j)=>'<div class="stage"><small>صحنه '+num(+ids[j])+'</small><b>'+stage+'</b><p>'+action+'</p></div>').join('')}</div>
 <div><h2>ترس و نگرانی</h2><p>${escapeText(data[6])}</p>
 ${points[0][0]==null?'<small>از صدای ضبط‌شده نمی‌توان شدت ترس را تشخیص داد.</small>':`<svg role="img" aria-label="برآورد شدت ترس از ده" viewBox="0 0 500 190"><path d="M40 25H460M40 85H460M40 145H460" stroke="var(--line)"/><path d="${curve}" stroke="var(--primary)" stroke-width="4" fill="none"/>${pos.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="6" fill="var(--primary)"/><text x="'+x+'" y="'+(y-12)+'">'+num(points[j][0])+'</text><text x="'+x+'" y="177">صحنه '+num(+ids[j])+'</text>').join('')}</svg>`}
 </div></div><h2>روابط ${name}</h2><table><thead><tr><th>شخصیت</th><th>نسبت ${name}</th><th>رابطه در داستان</th></tr></thead><tbody>${links.map(([index,r,note])=>'<tr><td>'+works[k].cast[index][0]+'</td><td>'+r+'</td><td>'+note+'</td></tr>').join('')}</tbody></table>
 <h2>مشخصات و رفتار</h2><div class="bioList">${fields.map((f,j)=>data[j]&&![6,12].includes(j)?'<div><small>'+f+'</small>'+escapeText(data[j])+'</div>':'').join('')}</div>`
 if(root.hidden)go('dossier')
}

