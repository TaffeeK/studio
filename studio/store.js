// Общие папки в закрытом хранилище GitHub. Ключ приходит в закрытой ссылке (#team=…) и остаётся в этом браузере.
const viaStore=(()=>{
const cfg={api:'https://api.github.com',owner:location.hostname.split('.')[0],repo:'viagames-studio-data',...(window.viaConfig||{})}
const base=`${cfg.api}/repos/${cfg.owner}/${cfg.repo}/contents/`
const types={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const cache=new Map()
let key='',queue=Promise.resolve()
async function call(path,{method='GET',body,raw}={}){
 let res
 try{res=await fetch(base+path,{method,cache:'no-store',body:body&&JSON.stringify(body),headers:{Authorization:'Bearer '+key,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}})}
 catch{throw Error('Нет связи с хранилищем. Проверьте интернет и нажмите ↻.')}
 if(res.status===401)throw Error('Ключ не подошёл или истёк. Откройте новую закрытую ссылку.')
 if(res.status===403||res.status===429)throw Error('Хранилище не пускает: у ключа нет прав или исчерпан лимит запросов.')
 return res
}
const text64=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)))
const to64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]||'');r.onerror=()=>no(Error('Файл не прочитан'));r.readAsDataURL(blob)})
async function read(path){
 const res=await call(path)
 if(res.status===404)return{data:{}}
 if(!res.ok)throw Error('Ошибка хранилища '+res.status)
 const f=await res.json()
 let body=f.content
 if(!body&&f.size){const r=await call(path,{raw:true});if(!r.ok)throw Error('Ошибка хранилища '+r.status);return{sha:f.sha,data:JSON.parse(await r.text())}}
 return{sha:f.sha,data:JSON.parse(text64(body))}
}
// GitHub принимает запись, только если файл не изменился после чтения; иначе перечитываем и повторяем.
async function change(path,message,fn){
 for(let i=0;i<7;i++){
  const {sha,data}=await read(path)
  fn(data)
  const content=await to64(new Blob([JSON.stringify(data,null,1)]))
  const res=await call(path,{method:'PUT',body:{message,content,...(sha?{sha}:{})}})
  if(res.ok)return data
  if(res.status!==409&&res.status!==422)throw Error('Ошибка хранилища '+res.status)
  await wait(300*(i+1)+Math.random()*400)
 }
 throw Error('Хранилище занято, повторите ещё раз')
}
async function putFile(path,blob){
 const content=await to64(blob)
 for(let i=0;i<7;i++){
  const res=await call(path,{method:'PUT',body:{message:'Карточка',content}})
  if(res.ok)return
  if(res.status!==409)throw Error('Файл не сохранён, код '+res.status)
  await wait(300*(i+1)+Math.random()*400)
 }
 throw Error('Хранилище занято, повторите ещё раз')
}
async function image(path){
 if(cache.has(path))return cache.get(path)
 const res=await call(path,{raw:true})
 if(!res.ok)throw Error('Файл не найден')
 const blob=new Blob([await res.arrayBuffer()],{type:types[path.split('.').pop()]})
 cache.set(path,blob);if(cache.size>40)cache.delete(cache.keys().next().value)
 return blob
}
async function kind(blob){
 const b=new Uint8Array(await blob.slice(0,12).arrayBuffer()),s=String.fromCharCode(...b)
 return s.startsWith('\x89PNG')?'png':b[0]===255&&b[1]===216&&b[2]===255?'jpg':s.startsWith('RIFF')&&s.slice(8)==='WEBP'?'webp':''
}
const newest=o=>Object.entries(o).map(([id,v])=>({id,...v})).sort((a,b)=>b.created.localeCompare(a.created))
const now=()=>new Date().toISOString()
async function route(path,body){
 const [p,q]=path.split('?'),arg=new URLSearchParams(q),[folder,file]=p.split('/'),post=body!==undefined
 if(folder==='thumbnail')return{}
 if(folder==='settings')return(await read('settings.json')).data
 if(folder==='folders'){
  if(!post)return newest((await read('folders.json')).data)
  const id=crypto.randomUUID(),name=(arg.get('name')||'').trim().slice(0,70)
  if(!name)throw Error('Введите название папки')
  await change('folders.json','Папка',d=>{d[id]={name,created:now()}})
  return{id,name}
 }
 if(folder==='selected'){
  if(!post)return(await read('selected.json')).data
  const region=arg.get('region'),ref=arg.get('ref'),before=arg.get('before')||''
  await change('selected.json','Выбор варианта',d=>{
   if((d[region]||'')!==before&&(d[region]||'')!==ref)throw Error('Выбор уже изменил кто-то другой. Нажмите ↻.')
   if(ref)d[region]=ref;else delete d[region]
  })
  return{}
 }
 if(folder==='suggestions'){
  const f=((await suggestions())[arg.get('region')]||{})[file]
  if(!f)throw Error('Вариант не перенесён')
  return image(f)
 }
 if(!/^[a-z0-9-]+$/.test(folder))throw Error('Нет такой папки')
 const index=`index/${folder}.json`
 if(file){
  const item=(await read(index)).data[file]
  if(!item)throw Error('Файл не найден')
  return image(`cards/${folder}/${file}.${item.ext}`)
 }
 if(!post)return newest((await read(index)).data)
 if(body.size>20*1024*1024)throw Error('Файл больше 20 МБ')
 const ext=await kind(body)
 if(!ext)throw Error('Нужен PNG, JPEG или WebP')
 const id=crypto.randomUUID()
 await putFile(`cards/${folder}/${id}.${ext}`,body)
 await change(index,'Список карточек',d=>{d[id]={name:(arg.get('name')||'').slice(0,240),region:arg.get('region')||'',size:body.size,ext,created:now()}})
 return{id}
}
let ai
const suggestions=()=>ai||=read('suggestions.json').then(r=>r.data).catch(e=>{ai=null;throw e})
return{
 use:k=>{key=k},
 // Записи идут по одной: параллельные GitHub отклоняет.
 api(path,body){
  if(body===undefined)return route(path)
  const r=queue.then(()=>route(path,body));queue=r.catch(()=>{});return r
 },
 connect(){
  const b=document.createElement('button');b.id='connectTeam';b.textContent='Подключить папки'
  document.querySelector('header .row').prepend(b)
  const d=document.createElement('dialog');d.id='connect'
  d.innerHTML='<form method="dialog"><h2>Общие папки</h2><p>Откройте закрытую ссылку команды или вставьте её сюда.</p><input type="password" autocomplete="off" aria-label="Закрытая ссылка или ключ" style="width:100%"><p class="row"><button value="ok" class="primary">Подключить</button><button value="">Отмена</button></p></form>'
  document.body.append(d);b.onclick=()=>d.showModal()
  d.onclose=()=>{const i=d.querySelector('input'),v=i.value.trim().replace(/^.*#team=/,'');i.value='';if(d.returnValue==='ok'&&v){localStorage.setItem('via-team',v);location.reload()}}
 }
}
})()
