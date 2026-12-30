const editor=document.querySelector('#source textarea')
let writing=false,validFile=false
function confirmInput(){
 const ready=writing?!!editor.value.trim():validFile
 $('confirm').hidden=!ready
 $('confirm').querySelector('.solid').disabled=!ready
}
function source(i){
 writing=i===1
 tabs('sources',i)
 $('upload').hidden=writing
 editor.hidden=!writing
 confirmInput()
 reveal($('source'),writing?-12:12,0,290)
 if(writing)editor.focus({preventScroll:true})
}
let importJob=0,savedInput=''
async function openImport(){
 const btn=$('confirm').querySelector('.solid')
 btn.disabled=true
 try{
  const key=writing?await savePreviewScript({body:editor.value.trim(),title:editor.value.trim().split('\n')[0].slice(0,90)}):savedInput
  if(!key)return
  resetInput();discuss(key)
 }catch{$('filename').textContent='ذخیره متن انجام نشد.'}
 finally{confirmInput()}
}
async function pick(file){
 const job=++importJob
 savedInput=''
 validFile=!!file&&/\.(txt|fountain|pdf|docx)$/i.test(file.name)&&file.size>0
 const error=file&&!validFile
 $('filename').textContent=error?(file.size?'فایل PDF، DOCX یا TXT انتخاب کن':'این فایل خالی است'):file?.name||'فایل فیلمنامه را اینجا رها کن'
 $('filename').style.color=error?'var(--error)':''
 $('drop').firstElementChild.className=error?'ri-error-warning-line':file?'ri-file-check-line':'ri-file-upload-line'
 $('browse').textContent=file?'انتخاب فایل دیگر':'انتخاب فایل'
 if(!validFile){confirmInput();return}
 validFile=false;confirmInput()
 $('filename').textContent='در حال ذخیره در پروژه‌ها…'
 try{
  const key=await savePreviewScript(await importText(file))
  if(job!==importJob)return
  savedInput=key;validFile=true
  $('filename').textContent=file.name+' · ذخیره شد'
 }catch{
  if(job!==importJob)return
  $('filename').textContent='متن فایل خوانده یا ذخیره نشد.'
 }
 confirmInput()
}
function resetInput(){
 if(writing){editor.value='';editor.focus();confirmInput()}
 else{$('file').value='';pick(null)}
}
editor.oninput=confirmInput
$('drop').onclick=()=>$('file').click()
$('file').onchange=()=>pick($('file').files[0])
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')}
$('drop').ondragleave=()=>$('drop').classList.remove('over')
$('drop').ondrop=e=>{
 e.preventDefault()
 $('drop').classList.remove('over')
 $('file').value=''
 pick(e.dataTransfer.files[0])
}
$('collapse').onclick=()=>{
 const narrow=document.body.classList.toggle('compact')
 const b=$('collapse')
 b.title=narrow?'باز کردن منو':'جمع کردن منو'
 b.setAttribute('aria-label',b.title)
 b.setAttribute('aria-expanded',String(!narrow))
 alignTabs()
}
new ResizeObserver(alignTabs).observe(document.querySelector('main'))
const trail=[]
function navigate(id){
 trail.length=0
 go(id)
}
$('back').onclick=()=>{
 const previous=trail.pop()
 go(previous?.id||(window.signedWorkspace||typeof deskHome==='function'?'dashboard':'home'),!!previous)
 if(previous)scrollTo(0,previous.y)
}
function go(id,restore=false){
 if(window.signedWorkspace&&!window.signedWorkspace.enter(id))return
 const from=document.querySelector('main>section:not([hidden])')?.id
 if(id==='assistant'||location.hash==='#assistant'){
  history.replaceState(null,'',location.href.split('#')[0]+(id==='assistant'?'#assistant':''))
 }
 if(!restore&&['compare','archive','report','dossier','planDesk'].includes(id)&&from&&from!=='progress'&&from!==id){
  trail.push({id:from,y:scrollY})
 }
 if(id==='home'||id==='progress')trail.length=0
 clearInterval(timer)
 if(id==="report"&&!restore)metric=person=trait=current=0
 const page=$(id)||$('empty')
 const active=({planDesk:"projects",report:trail.at(-1)?.id==='reports'?'reports':'home',progress:'home',compare:'reports',archive:'reports',dossier:'cast'})[id]||id
 for(const el of document.querySelectorAll('main>section'))el.hidden=el!==page
 for(const el of document.querySelectorAll('[data-page]')){
  if(el.dataset.page===active){
   el.setAttribute('aria-current','page')
   $('crumb').textContent=active==='home'||id==='report'?'تحلیل هوش مصنوعی':el.textContent
   $('empty').firstChild.textContent=el.textContent
  }else el.removeAttribute('aria-current')
 }
 const personal=window.signedWorkspace&&!window.signedWorkspace.preview
 if(id==='assistant'&&!personal)chatView()
 else if(id!=='assistant')chatGeneration++
 if(typeof deskHome==='function'){
  deskLayout(id,from)
  if(id==='dashboard')deskHome()
  if(id==='assistant')$('crumb').textContent=''
  if(id==='planDesk')$('crumb').textContent='مدیریت پروژه'
 }
 if(id==='system')$('crumb').textContent='سیستم طراحی'
 $('back').hidden=(window.signedWorkspace||typeof deskHome==='function'?['dashboard','progress']:['home','progress']).includes(id)
 $('demo').hidden=!['report','progress','dashboard','reports','archive','compare','cast','dossier','assistant'].includes(id)
 $('demo').textContent=['report','progress'].includes(id)?'گزارش نمونه':'داده نمونه'
 if(personal&&['dashboard','reports','cast','assistant'].includes(id)){
  $('demo').hidden=true
  window.signedWorkspace.load(id)
 }else if(!restore)({dashboard:typeof deskHome==="function"?null:dashboardView,reports:reportList,cast:typeof castShelf==="function"?castShelf:castList})[id]?.()
 if(id==='progress'||id==='report'){
  editor.value=''
  if($('file')){$('file').value='';pick(null)}
 }
 if(id==='home'){
  if(window.signedWorkspace&&!window.signedWorkspace.preview)window.signedWorkspace.analysis()
  else source(writing?1:0)
 }
 if(id==='report'&&!restore){tabs('topics',0);draw(false)}
 scrollTo(0,0)
 alignTabs()
 if(id==='report'&&from==='progress'){
  reveal(page.querySelector('h1'),0,8,280)
  reveal($('topics'),0,6,260,40)
 }else reveal(page,0,12,320)
 if(id==='report'&&!restore)contentMotion(-1)
}
