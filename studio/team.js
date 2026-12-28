(()=>{
const hash=new URLSearchParams(location.hash.slice(1))
const token=hash.get('team')
if(token){
 history.replaceState(null,'',location.pathname)
 localStorage.setItem('via-team',token)
}
const key=localStorage.getItem('via-team')
if(!key)return viaStore.connect()
viaStore.use(key);viaSheet.use(key)
const button=document.createElement('button')
button.textContent='Общие папки'
document.querySelector('header .row').prepend(button)
const dlg=document.createElement('dialog')
dlg.id='team'
dlg.innerHTML=`<div class="bar"><h2>Общие папки</h2><button id="closeTeam">Закрыть</button></div>
<div class="row"><select id="folder" aria-label="Общая папка"></select><button id="newFolder">＋ Папка</button><button id="refresh">Обновить</button></div>
<form id="createFolder" hidden><input placeholder="Название папки" maxlength="70" required><button>Создать</button></form>
<div class=row><label class="add">Загрузить файлы<input type=file multiple id="uploads" accept="image/png,image/jpeg,image/webp" hidden></label><button class="primary" id="toFolder">Сохранить карточку сюда</button></div>
<small>В папке «Дизайнер» новые файлы привязываются к выбранному региону. Загружайте PNG, JPEG или WebP до 20 МБ. Каждая версия сохраняется отдельным файлом. Доступ есть у всех с закрытой ссылкой.</small>
<p id="teamInfo" role=status></p><div id="items"></div>`
document.body.append(dlg)
const folder=$('folder'),items=$('items'),say=t=>$('teamInfo').textContent=t
let urls=[],seq=0
const api=viaStore.api
function run(fn){return async()=>{try{await fn()}catch(e){say(e.message)}}}
async function refresh(){
 const f=folder.value,n=++seq
 say('Открываем папку…');items.replaceChildren();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 const list=await api(f)
 if(seq!==n)return
 say(list.length?'Файлов в папке — '+list.length:'Папка пока пуста')
 const watcher=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 watcher.unobserve(target)
 run(async()=>{const blob=await api(f+'/'+target.dataset.file,undefined,true)
 if(n!==seq)return
 const url=URL.createObjectURL(blob);urls.push(url);target.src=url;target.parentNode.querySelector('a').href=url})()
 }),{root:dlg,rootMargin:'180px'})
 for(const entry of list){
 const box=document.createElement('div'),img=new Image(),title=document.createElement('strong'),a=document.createElement('a'),open=document.createElement('button'),time=document.createElement('small')
 img.dataset.file=entry.id;title.textContent=entry.name;time.textContent=new Date(entry.created).toLocaleString('ru-RU')
 a.download=entry.name;a.textContent='Скачать';open.textContent='В редактор'
 open.onclick=run(async()=>{
 const blob=await api(f+'/'+entry.id,undefined,true)
 const url=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})
 if(entry.region&&choices.has(entry.region)&&entry.region!==activeKey){
 brand.value=choices.get(entry.region).brand;regions(entry.region);choose()
 }
 await addFiles([{name:entry.name,url}]);view(0);dlg.close()
 })
 box.append(img,title,time,open,a);items.append(box);watcher.observe(img)
 }
}
async function init(target){
 dlg.showModal();say('Подключение…')
 const folders=[{id:'designer',name:'Дизайнер'},{id:'taffee',name:'Taffee'},{id:'review',name:'На согласовании'},...await api('folders')]
 const old=target||folder.value
 folder.replaceChildren(...folders.map(f=>new Option(f.name,f.id)))
 if(folders.some(f=>f.id===old))folder.value=old
 await refresh()
}
button.onclick=run(()=>init());$('closeTeam').onclick=()=>dlg.close()
folder.onchange=run(refresh);$('refresh').onclick=run(()=>init())
$('newFolder').onclick=()=>{$('createFolder').hidden=!$('createFolder').hidden}
$('createFolder').onsubmit=e=>{e.preventDefault();run(async()=>{
 const input=e.target.querySelector('input')
 const r=await api('folders?name='+encodeURIComponent(input.value),'')
 input.value='';e.target.hidden=true;await init(r.id)
})()}
async function send(file,name,f,region=''){
 if(file.size>20*1024*1024)throw Error('Файл больше 20 МБ')
 await api(f+'?'+new URLSearchParams({name,region}),file)
}
$('uploads').onchange=run(async()=>{
 const f=folder.value,scope=f==='designer'?activeKey:'',files=Array.from($('uploads').files);$('uploads').value=''
 for(const [i,file] of files.entries()){say('Загрузка '+(i+1)+' из '+files.length);await send(file,file.name,f,scope)}
 if(scope===activeKey)designs()
 await refresh()
})
$('toFolder').onclick=run(async()=>{
 if(!ready||mode===2)return say('Сначала откройте карточку в редакторе')
 const f=folder.value,k=activeKey
 say('Сохранение…');await draw()
 const blob=await new Promise(ok=>card.toBlob(ok,'image/png'))
 await send(blob,k.replaceAll('|','_')+'_'+Date.now()+'.png',f,k);if(f==='designer')designs();await refresh()
})
const review=document.createElement('section')
review.id='reviewBox'
review.innerHTML=`<div class="heading">На согласование<button id="syncReview" title="Обновить статусы" aria-label="Обновить статусы">↻</button></div>
<label><input type="checkbox" id="reviewCheck" disabled> <span id="reviewLabel">Выбрать вариант</span></label>
<div id="reviewImage"></div><button id="replaceChoice" hidden>Заменить текущей</button>
<small id="reviewHint" role="status"></small><small id="sheetNote" role="status"></small><a hidden target="_blank" rel="noreferrer" id="sheetLink">Таблица ↗</a>`
$('picker').after(review)
const tick=$('reviewCheck'),replace=$('replaceChoice'),hint=$('reviewHint'),preview=$('reviewImage')
let picks={},done=new Set(Object.keys(catalog.approved)),syncId=0,writing=false,loaded=false,offline=false
function marks(){
 for(const opt of region.options){
  const row=choices.get(opt.value)
  opt.textContent=(done.has(opt.value)?'✓ ':picks[opt.value]?'☑ ':'')+row.region+' · '+row.currency
 }
 for(const opt of brand.options){
  const keys=catalog.rows.filter(r=>r.brand===opt.value).map(rowKey)
  const n=keys.filter(k=>picks[k]&&!done.has(k)).length
  opt.textContent=opt.value+(n?' · ☑ '+n:'')
 }
}
function updateCheck(){
 tick.disabled=writing||!loaded||(!picks[activeKey]&&(!ready||mode===2))
 replace.disabled=writing||!ready||mode===2||!loaded
}
new MutationObserver(updateCheck).observe($('export'),{attributes:true,attributeFilter:['disabled']})
async function refreshChoice(){
 const rev=++syncId,scope=activeKey
 marks();preview.replaceChildren()
 const ref=picks[scope]
 tick.checked=!!ref;replace.hidden=!ref;updateCheck()
 $('reviewLabel').textContent=ref?'Вариант выбран':'Выбрать текущую'
 hint.textContent=(done.has(scope)?'✓ Готово в таблице. ':'')+(offline?'Нет обновления из Google Sheets. ':'')+(ref?'Снимите галочку, чтобы отменить выбор.':'Откройте нужную карточку и поставьте галочку.')
 if(!ref)return
 try{
  const blob=await api('review/'+ref,undefined,true)
  const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})
  if(rev!==syncId)return
  const img=new Image(),btn=document.createElement('button')
  img.src=data;img.alt='Выбранный вариант';btn.append(img,'Открыть')
  const k='На согласование '+ref
  btn.dataset.id=k;btn.onclick=()=>load(k);sources[k]=data;preview.append(btn);assets()
 }catch{if(rev===syncId)hint.textContent='Не удалось открыть файл. Нажмите ↻.'}
}
let attempt=0
async function syncChoices(){
 const n=++attempt
 try{
  const [a,b]=await Promise.all([api('selected'),Promise.resolve(null)])
  if(n!==attempt||writing)return
  picks=a;loaded=true;syncSheet(a)
  if(b)done=new Set(b)
  refreshChoice()
 }catch{if(n===attempt){loaded=false;updateCheck();hint.textContent='Не удалось обновить выбор. Нажмите ↻.'}}
}
const syncSheet=p=>viaSheet.sync(p,s=>{$('sheetNote').textContent=s})
async function chooseReview(remove){
 const scope=activeKey,before=picks[scope]||''
 tick.checked=!!before
 if(writing||!loaded||(!remove&&(!ready||mode===2)))return
 if(before&&!confirm(remove?'Снять выбор для всей команды? Файл останется в общей папке.':'Заменить выбранный вариант для всей команды?'))return
 writing=true;attempt++;updateCheck();hint.textContent='Сохранение…'
 try{
  let ref=''
  if(!remove){
   clearTimeout(delay)
   const old=mode
   if(old===1&&originalScene.getAttribute('aria-pressed')==='true')throw Error('Сначала отключите показ оригинала.')
   draw()
   const thumb=document.createElement('canvas'),scale=Math.min(1,320/card.width,420/card.height)
   thumb.width=Math.max(1,Math.round(card.width*scale));thumb.height=Math.max(1,Math.round(card.height*scale))
   const tc=thumb.getContext('2d');tc.imageSmoothingQuality='high';tc.drawImage(card,0,0,thumb.width,thumb.height)
   const blob=await new Promise(ok=>card.toBlob(ok,'image/png'))
   if(!blob||blob.size>20*1024*1024)throw Error('Для согласования нужен PNG до 20 МБ.')
   const name=scope.replaceAll('|','_')+'_'+Date.now()+'.png'
   ref=(await api('review?'+new URLSearchParams({name,region:scope}),blob)).id
   const jpg=await new Promise(ok=>thumb.toBlob(ok,'image/jpeg',.88))
   if(!jpg)throw Error('Не удалось создать миниатюру')
   await api('thumbnail?ref='+ref,jpg)
  }
  await api('selected?'+new URLSearchParams({region:scope,ref,before}),'')
  if(ref)picks[scope]=ref;else delete picks[scope]
  syncSheet(picks)
  refreshChoice()
 }catch(e){if(scope===activeKey)hint.textContent=e.message}
 finally{writing=false;updateCheck()}
}
tick.onchange=()=>chooseReview(!tick.checked)
replace.onclick=()=>chooseReview(false)
$('syncReview').onclick=syncChoices
api('settings').then(s=>{if(/^https:\/\/docs\.google\.com\//.test(s.sheet||'')){$('sheetLink').href=s.sheet;$('sheetLink').hidden=false}}).catch(()=>{})
document.addEventListener('via-region',refreshChoice)
window.addEventListener('focus',()=>{if(!writing)syncChoices()})
syncChoices()
const panel=document.createElement('section')
panel.id='designerPanel'
panel.innerHTML=`<div class="heading">Предложенные дизайнером <label class="add" title="Загрузить варианты для команды">＋<input type=file multiple hidden id="designFiles" accept="image/png,image/jpeg,image/webp"></label></div>
<small id="designScope"></small><div id="designGrid"></div><small id="designStatus" role="status"></small><button id="designRefresh">Обновить</button>`
$('suggest').before(panel)
let version=0,uploading=false
const grid=$('designGrid'),status=$('designStatus'),input=$('designFiles')
async function designs(){
 const rev=++version,region=activeKey
 $('designScope').textContent=region.split('|').join(' · ')
 grid.replaceChildren();status.textContent='Загрузка…'
 try{
  const list=(await api('designer?'+new URLSearchParams({region}))).filter(x=>x.region===region)
  if(rev!==version)return
  status.textContent=list.length?'Вариантов — '+list.length:'Пока пусто. Нажмите ＋, чтобы добавить файлы для команды.'
  for(const item of list){
   const wrap=document.createElement('div'),b=document.createElement('button'),copy=document.createElement('button')
   wrap.className='proposal-file'
   const k='Дизайн '+item.id
   b.dataset.id=k;b.title=item.name;b.textContent='Загрузка…';b.disabled=true
   copy.textContent='＋ В карточки';copy.disabled=true
   wrap.append(b,copy);grid.append(wrap)
   try{
    const blob=await api('designer/'+item.id,undefined,true)
    const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})
    if(rev!==version)return
    const img=new Image();img.src=url;img.alt=item.name
    sources[k]=url;localNames.set(k,item.name)
    b.replaceChildren(img,item.name);b.disabled=copy.disabled=false
    b.classList.toggle('chosen',ready&&id===k)
    b.onclick=()=>load(k)
    copy.onclick=async()=>{copy.disabled=true;try{await addFiles([{name:item.name,url}])}finally{copy.disabled=false}}
   }catch{b.textContent='Ошибка загрузки'}
  }
 }catch(e){if(rev===version)status.textContent=e.message}
}
input.onchange=async()=>{
 const files=[...input.files],region=activeKey,failed=[]
 input.value=''
 if(!files.length||uploading)return
 uploading=input.disabled=true
 try{
  for(const [i,file] of files.entries()){
   if(region===activeKey)status.textContent='Загрузка '+(i+1)+' из '+files.length
   try{
    if(file.size>20*1024*1024)throw Error('больше 20 МБ')
    const im=await createImageBitmap(file),{width,height}=im;im.close()
    if(width*height>16000000||Math.max(width,height)>8192)throw Error('до 16 Мп и 8192 пикселей по стороне')
    await send(file,file.name,'designer',region)
   }catch(e){failed.push(file.name+' — '+e.message)}
  }
  if(region===activeKey)await designs()
  const result=region.split('|').join(' · ')+' — загружено '+(files.length-failed.length)+' из '+files.length+' '+failed.join(', ')
  note(result)
  if(region===activeKey&&failed.length)status.textContent=result
 }finally{uploading=input.disabled=false}
}
$('designRefresh').onclick=designs
document.addEventListener('via-region',designs)
designs()
let generation=0
async function populate(){
 const rev=++generation,regionKey=activeKey,host=$('suggestions')
 $('suggest').hidden=false
 host.textContent='Загружаем варианты…'
 const before=ticket
 try{
  const item=1+catalog.rows.indexOf(activeRow)
  const variants=({"Roblox, в валюте|Австралия|AUD":[107,"10 AUD"],"Valorant, в валюте|Австралия|AUD":[152,"5 AUD"],"Valorant, в VP|Россия|VP":[158,"475 VP"],"Blizzard|Великобритания|GBP":[161,"15 GBP"],"Mobile Legends, в Diamonds|РФ-СНГ-мир|Diamonds":[165,"11 Diamonds","55 Diamonds"],"PUBG Mobile, в UC|РФ-СНГ-мир|UC":[166,"10 UC"],"PUBG, в G-Coin|РФ-СНГ-мир|G-Coin":[167,"100 G-Coin"],"PUBG New State, в NC|РФ-СНГ-мир|NC":[168,"300 NC"],"Steam|Бразилия|BRL":[1,"10 BRL"],"Roblox, в Robux|РФ-СНГ-мир|Robux":[121,"100 ROBUX"],"Apple|Австралия|AUD":[23,"2 AUD"],"Apple|Бразилия|BRL":[26,"1 000 BRL","10 000 BRL"],"PlayStation|Гонконг|HKD":[58,"80 HKD"],"Amazon|Австралия|AUD":[90,"10 AUD · Аметист","10 AUD · Мята"],"Nintendo|Австрия|EUR":[122,"15 EUR · Бирюза","15 EUR · Янтарь"],"Netflix|Австралия|AUD":[141,"30 AUD · Золото","30 AUD · Лёд"]})[regionKey]
  const labels=variants?{F:variants[1],G:variants[2]}:{}
  if(variants&&[107,121,152,158,161,165,166,23].includes(variants[0])){labels.H=labels.F+' · 2';labels.I=labels.F+' · Мягкий свет'}
  const make=async letter=>{
   const blob=await api('suggestions/'+letter+'?'+new URLSearchParams({region:regionKey}),undefined,true)
   const data=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)
   })
   const img=new Image();img.src=data;await img.decode()
   const k=['K','J','I','H','F','G','E','D','C'].includes(letter)?'ИИ '+letter+' '+item:'ИИ '+letter
   const btn=document.createElement('button')
   btn.dataset.id=k
   const label=labels[letter]|| (letter==='K'?'По эталону · '+activeRow.values.split(';')[0]+' '+activeRow.currency:letter==='E'?'Новая серия':letter==='D'?'Серия D':letter==='C'?'Серия C':letter==='A'?'Тёмный':'Светлый')
   img.alt=k+' · '+activeRow.region
   btn.title=labels[letter]||letter==='K'&&label||label+' · '+activeRow.values.split(';')[0]+' '+activeRow.currency
   btn.append(img,label)
   btn.onclick=()=>{if(activeKey===regionKey)load(k)}
   const wrap=document.createElement('div'),plus=document.createElement('button')
   wrap.className='proposal-file';plus.textContent='＋ В карточки'
   plus.onclick=async()=>{if(activeKey!==regionKey)return;plus.disabled=true
    try{await addFiles([{name:label,url:data}])}finally{plus.disabled=false}}
   wrap.append(btn,plus)
   return {btn:wrap,k,data}
  }
  const visible=await Promise.all((variants?(labels.G?['F','G']:['F']):['K']).map(make))
  if(variants&&[166,167,168].includes(variants[0]))labels.J=labels.F+' · Правки'
  if(variants&&[58,152,158,161,165,166,167,168].includes(variants[0]))labels.K=labels.F+' · По замечаниям'
  if(labels.H||labels.J||labels.K){
   const latest=await Promise.allSettled(['K','J','I','H'].filter(l=>labels[l]).map(make))
   visible.unshift(...latest.filter(v=>v.status==='fulfilled').map(v=>v.value))
  }
  const primary=visible[0]
  if(rev!==generation||activeKey!==regionKey)return
  for(const v of visible)sources[v.k]=v.data
  const older=document.createElement('details'),title=document.createElement('summary'),grid=document.createElement('div')
  title.textContent='Предыдущие варианты'
  grid.className='old-grid'
  older.append(title,grid)
  let busy=false
  async function previous(){
   if(busy||grid.querySelector('img'))return
   busy=true;grid.textContent='Загрузка…'
   try{
    const old=await Promise.all(['E','D','C','A','B'].map(make))
    if(rev!==generation)return
    for(const v of old)sources[v.k]=v.data
    grid.replaceChildren(...old.map(v=>v.btn));assets()
   }catch{grid.textContent='Закройте и откройте для повтора'}
   finally{busy=false}
  }
  older.ontoggle=()=>{if(older.open)previous()}
  const fresh=document.createElement('div')
  fresh.className='old-grid'
  fresh.append(...visible.map(v=>v.btn))
  host.replaceChildren(variants?fresh:primary.btn,older)
  if(ready&&(id.startsWith('ИИ E ')||id.startsWith('ИИ D ')||id.startsWith('ИИ C ')||id==='ИИ A'||id==='ИИ B'))older.open=true
  assets()
  if(!baseImage&&!ready&&before===ticket&&!currentPins().length&&!drafts.has(activeKey))await load(primary.k)
 }catch{
  if(rev!==generation)return
  const retry=document.createElement('button')
  retry.textContent='Загрузить ещё раз';retry.onclick=populate
  host.replaceChildren(retry)
 }
}
document.addEventListener('via-region',populate)
populate()

})()
