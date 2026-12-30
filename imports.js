async function readScreenplay(file){
 if(!file?.size||file.size>10*1024*1024)throw Error('فایل غیرخالی تا ۱۰ مگابایت انتخاب کن.')
 if(/\.(txt|fountain)$/i.test(file.name))return file.text()
 if(/\.docx$/i.test(file.name)){
  const {unzipSync}=await import('./fflate.mjs')
  const bytes=new Uint8Array(await file.arrayBuffer())
  const path='word/document.xml'
  const xml=unzipSync(bytes,{filter:f=>f.name===path&&f.originalSize<=6000000})[path]
  if(!xml)throw Error('متن فایل Word پیدا نشد.')
  const doc=new DOMParser().parseFromString(new TextDecoder().decode(xml),'application/xml')
  return Array.from(doc.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n')
 }
 if(/\.pdf$/i.test(file.name)){
  const pdf=await import('./pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',document.baseURI).href
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true})
  try{
   const doc=await task.promise
   if(doc.numPages>120)throw Error('حداکثر ۱۲۰ صفحه قابل خواندن است.')
   const pages=[]
   for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i)
    const data=await page.getTextContent()
    pages.push(data.items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join(''))
    page.cleanup()
   }
   return pages.join('\n')
  }finally{await task.destroy()}
 }
 throw Error('فرمت فایل پشتیبانی نمی‌شود.')
}

async function importText(file){
 const text=(await readScreenplay(file)).trim()
 if(!text||text.includes('\0')||text.length>50000)throw Error('متن خوانا تا ۵۰ هزار نویسه انتخاب کن.')
 return {body:text,title:file.name.replace(/\.[^.]+$/,'').trim().slice(0,90)||'بدون عنوان'}
}

// The public preview has no server. Persist plain text, never editor HTML.
function previewDB(operation,write=false){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('scriptlab-uploads',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('scripts',{keyPath:'scope'})
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result
   const tx=db.transaction('scripts',write?'readwrite':'readonly')
   const result=operation(tx.objectStore('scripts'))
   tx.oncomplete=()=>{db.close();resolve(result.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
async function previewScripts(){
 const rows=await previewDB(s=>s.getAll())
 return rows.filter(r=>/^file\.preview\.[0-9a-f]{64}$/.test(r.scope)&&typeof r.body==='string'&&typeof r.title==='string').sort((a,b)=>b.updated-a.updated)
}
async function scriptKey(body,scope){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body.trim()))
 return 'file.'+scope+'.'+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function savePreviewScript(data,notify=true){
 const scope=await scriptKey(data.body,'preview')
 const existing=await previewDB(s=>s.get(scope))
 const item={...existing,...data,scope,updated:Date.now()}
 await previewDB(s=>s.put(item),true)
 if(notify)document.querySelector('#projects iframe')?.contentWindow?.addStoredScript?.(item)
 return scope
}
async function deletePreviewScript(scope){
 await previewDB(s=>s.delete(scope),true)
 localStorage.removeItem('scriptlab.chats.v1.'+scope)
 if(chatKey===scope)chatKey=''
}
