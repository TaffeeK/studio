// Выбранные карточки для Google Таблицы. Таблица не читает закрытое хранилище, поэтому сайт кладёт
// в открытое studio-table только согласованное: карточку, четыре снимка выдачи и строку status.csv.
const viaSheet=(()=>{
const cfg={api:'https://api.github.com',owner:location.hostname.split('.')[0],table:'studio-table',...(window.viaConfig||{})}
const base=`${cfg.api}/repos/${cfg.owner}/${cfg.table}/contents/`
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
let key='',busy=null,again=false,last=''
async function call(path,body){
 const res=await fetch(base+path,{method:body?'PUT':'GET',cache:'no-store',body:body&&JSON.stringify(body),headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}})
 if([401,403].includes(res.status)||(body&&res.status===404))throw Error('у ключа нет доступа к studio-table')
 return res
}
const to64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]||'');r.onerror=no;r.readAsDataURL(blob)})
const jpeg=(canvas,q)=>new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('снимок не создан')),'image/jpeg',q))
async function status(){
 const res=await call('status.csv')
 if(res.status===404)return{text:''}
 if(!res.ok)throw Error('код '+res.status)
 const f=await res.json();return{sha:f.sha,text:atob(f.content.replace(/\s/g,'')).trim()}
}
async function put(path,message,blob){
 const content=await to64(blob)
 for(let i=0;i<7;i++){
  const res=await call(path,{message,content})
  if(res.ok||res.status===422)return   // 422: файл с таким именем уже лежит, а имя у каждой версии своё
  if(res.status!==409)throw Error('код '+res.status)
  await wait(300*(i+1)+Math.random()*400)
 }
 throw Error('хранилище занято')
}
const line=picks=>'V'+[...choices.keys()].sort().map(k=>(picks[k]||'').replaceAll('-','')||'0'.repeat(32)).join('')
async function publish(scope,ref){
 const id=ref.replaceAll('-',''),card=await createImageBitmap(await viaStore.api('review/'+ref,undefined,true)),c=document.createElement('canvas')
 try{
  c.width=card.width;c.height=card.height
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(card,0,0)
  await put(id+'.jpg','Карточка',await jpeg(c,.94))
  for(const tags of [false,true])for(const dark of [false,true]){
   await compose(c,card,queryFor(choices.get(scope)),1,dark,tags,2)
   await put(`${id}-${dark?'dark':'light'}${tags?'-tags':''}.jpg`,'Снимок выдачи',await jpeg(c,.9))
  }
 }finally{c.width=0;card.close()}
}
async function run(say){
 for(let i=0;i<7;i++){
  const picks=await viaStore.api('selected'),text=line(picks),now=await status()
  if(now.text===text){last=text;return}
  const fresh=Object.entries(picks).filter(([k,ref])=>choices.has(k)&&!now.text.includes(ref.replaceAll('-','')))
  for(const [n,[scope,ref]] of fresh.entries()){say(`Обновляем таблицу: ${n+1} из ${fresh.length}…`);await publish(scope,ref)}
  // Строка статуса пишется последней: таблица не увидит карточку раньше картинок. Выбор мог измениться, поэтому сверяем снова.
  if(line(await viaStore.api('selected'))!==text)continue
  const res=await call('status.csv',{message:'Согласования',content:btoa(text),...(now.sha?{sha:now.sha}:{})})
  if(res.ok){last=text;say('Таблица обновится в течение часа.');return}
  if(![409,422].includes(res.status))throw Error('код '+res.status)
  await wait(300*(i+1)+Math.random()*400)
 }
 throw Error('хранилище занято')
}
return{
 use:k=>{key=k},
 sync(picks,say){
  if(picks&&line(picks)===last)return busy
  if(busy){again=true;return busy}
  return busy=(async()=>{
   try{do{again=false;await run(say)}while(again)}
   catch(e){say('Таблица не обновлена: '+(e instanceof TypeError?'нет связи':e.message)+'. Согласование на сайте сохранено.')}
   finally{busy=null}
  })()
 }
}
})()
