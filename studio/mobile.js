(()=>{
const phone=matchMedia('(max-width:780px)'),body=document.body,dock=document.createElement('div')
dock.id='dock';dock.setAttribute('role','navigation');dock.setAttribute('aria-label','Инструменты')
const catalogPane=document.querySelector('main>aside'),editor=$('editor')
const title=document.createElement('button');title.id='scope';document.querySelector('article').prepend(title)
function scope(){title.textContent=activeKey.split('|').join(' · ')+'  ▾'}
scope();document.addEventListener('via-region',scope)
const menus=[
 ['catalog','Макеты','M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z'],
 ['view','Просмотр','M2 12Q12 -4 22 12Q12 28 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
 ['colors','Палитры','M12 3a9 9 0 1 0 0 18c5 0-1-6 5-6 7 0 5-12-5-12Z M7 11h.5 M10 7h.5 M15 8h.5 M18 11h.5'],
 ['layers','Слои','M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5']]
for(const [key,label,path] of menus){
 const b=document.createElement('button');b.dataset.tab=key
 b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+path+'"/></svg>'+label
 b.onclick=()=>show(body.dataset.pane===key?'view':key);dock.append(b)
}
body.append(dock)
function show(key){
 if(!phone.matches){delete body.dataset.pane;return}
 body.dataset.pane=key
 for(const b of dock.children)b.setAttribute('aria-pressed',String(b.dataset.tab===key))
 if(key!=='view'&&key!=='catalog'&&mode===2)view(0)
 if(key==='catalog')catalogPane.scrollTop=0
 else if(key!=='view'){editor.scrollTop=0;window.scrollTo(0,0)}
 else window.scrollTo(0,0)
}
title.onclick=()=>show('catalog')
for(const panel of [catalogPane,editor]){
 const bar=document.createElement('div');bar.className='sheetTop'
 const label=document.createElement('strong'),close=document.createElement('button')
 label.textContent=panel===catalogPane?'Выбор макета':'Настройки'
 close.textContent='Готово';close.onclick=()=>show('view');bar.append(label,close);panel.prepend(bar)
}
catalogPane.addEventListener('click',e=>{
 if(e.target.closest('#assets button:first-child,button[data-id],.proposal-file button'))show('view')
})
$('file').addEventListener('change',()=>show('view'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))show('view')})
phone.addEventListener('change',()=>show('view'));show('view')
})()
