/* Public activation shell. No business logic, reference data or embedded activation key.
   The AES key is imported non-extractable and saved locally when the browser supports it.
   This is a distribution barrier, not a DRM system or encryption of business localStorage. */
(()=>{
 'use strict';
 const VERSION='0.98',PAYLOAD='app-098.enc',aad=new TextEncoder().encode('Zanbilak release '+VERSION);
 const $=id=>document.getElementById(id),form=$('activation-form'),status=$('activation-status'),error=$('activation-error'),field=$('activation-key'),submit=$('activate-submit'),pick=$('activation-pick'),file=$('activation-file');
 const dbName='zanbilak.release.activation.v1',slot='activation-key',scope=new URL('./',location.href).pathname;
 let bytes=null,busy=false;
 const setBusy=v=>{busy=v;submit.disabled=v;pick.disabled=v;field.disabled=v};
 function openDB(){return new Promise((resolve,reject)=>{const rq=indexedDB.open(dbName,1);rq.onupgradeneeded=()=>{if(!rq.result.objectStoreNames.contains('keys'))rq.result.createObjectStore('keys')};rq.onsuccess=()=>resolve(rq.result);rq.onerror=()=>reject(rq.error);rq.onblocked=()=>reject(Error('blocked'))})}
 async function getKey(){const db=await openDB();try{return await new Promise((resolve,reject)=>{const rq=db.transaction('keys').objectStore('keys').get(scope+slot);rq.onsuccess=()=>resolve(rq.result||null);rq.onerror=()=>reject(rq.error)})}finally{db.close()}}
 async function setKey(key){const db=await openDB();try{await new Promise((resolve,reject)=>{const tx=db.transaction('keys','readwrite');tx.objectStore('keys').put(key,scope+slot);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
 async function decode(key){
  if(!bytes){let response;try{response=await fetch(PAYLOAD,{cache:'no-store'})}catch{throw Error('payload')}if(!response.ok)throw Error('payload');const b=await response.arrayBuffer();if(b.byteLength<29||b.byteLength>16*1024*1024)throw Error('size');bytes=b}
  const iv=new Uint8Array(bytes,0,12),cipher=new Uint8Array(bytes,12);
  return new TextDecoder('utf-8',{fatal:true}).decode(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},key,cipher))
 }
 function openApp(html){field.value='';bytes=null;document.open();document.write(html);document.close()}
 function show(msg='کلید فعال‌سازی را فقط از مدیر نرم‌افزار دریافت کنید.'){ $('activation-title').textContent='فعال‌سازی زنبیلک';status.textContent=msg;form.hidden=false;setBusy(false)}
 function parseKey(raw){
  const v=raw.trim();if(!/^ZB1-[A-Za-z0-9_-]{43}$/.test(v))throw Error('format');
  const b=atob(v.slice(4).replace(/-/g,'+').replace(/_/g,'/')+'=');
  if(b.length!==32)throw Error('format');return Uint8Array.from(b,c=>c.charCodeAt(0))
 }
 async function start(){
  if(!crypto?.subtle||!window.isSecureContext){$('activation-title').textContent='اتصال امن لازم است';status.textContent='نرم‌افزار را از آدرس HTTPS رسمی باز کنید.';return}
  if(navigator.serviceWorker)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update().catch(()=>{})).catch(()=>{});
  let key;try{key=await getKey()}catch{}
  if(key){try{openApp(await decode(key));return}catch{bytes=null;show('کلید ذخیره‌شده برای این نسخه قابل استفاده نیست. کلید را دوباره بررسی کنید.');return}}
  show()
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;setBusy(true);error.textContent='';field.removeAttribute('aria-invalid');
  let key,html,raw;
  try{raw=parseKey(field.value);key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);raw.fill(0);html=await decode(key)}
  catch(e){if(raw)raw.fill(0);field.setAttribute('aria-invalid','true');error.textContent=e.message==='payload'||e.message==='size'?'فایل برنامه در دسترس نیست یا ناقص است. اتصال را بررسی کنید.':'کلید نامعتبر است یا فایل برنامه قابل اعتبارسنجی نیست.';setBusy(false);return}
  try{await setKey(key);const saved=await getKey();if(!saved)throw Error('save');await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(bytes,0,12),additionalData:aad,tagLength:128},saved,new Uint8Array(bytes,12))}
  catch{if(!confirm('مرورگر اجازه ذخیره کلید را نمی‌دهد. در این حالت باید پس از هر بار باز کردن، کلید را وارد کنید. ادامه می‌دهید؟')){setBusy(false);return}}
  openApp(html)
 });
 pick.onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;if(f.size>200){error.textContent='فایل کلید معتبر نیست.';return}try{field.value=(await f.text()).trim();form.requestSubmit()}catch{error.textContent='فایل کلید قابل خواندن نیست.'}};
 start()
})();
