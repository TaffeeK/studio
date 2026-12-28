const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const palettes=[
['Аметист','e693ff','71eaff','9144ff'],['Янтарь','ffdf60','ff882d','9746ff'],['Шампань','fff7ad','ffc75f','6938ba'],['Бразилия','ffeb76','ffa52d','00c9a6'],
['Ледник','75feff','8b9cff','426eff'],['Арбуз','ff9995','ff487c','27c1af'],['Малина','ff93dd','fa2862','8927cb'],['Лагуна','88ffe8','14d7ff','008cc4'],
['Персик','fff3ca','ff957d','bd5a99'],['Лайм','eeff8c','99ea48','138d86'],['Кобальт','fff080','ff9e45','234fe8'],['Серебро','ffffff','bdc8df','6079a2'],
['Север','7fffcd','b692ff','525cee'],['Закат','ffdd75','ff6186','9b3082'],['Медь','ffe1ba','dd7649','268194'],['Сирень','eac5ff','bf75fa','6744c9']
].map(([name,...c])=>[name,...c.map(x=>'#'+x)])
let sources={O10:'./00_input/O10.png'}
for(let k of 'BEFAC')sources[k]='./04_creative/concepts/STEAM_BRL_10_concept_'+k+'_v01.png'
for(let i=1;i<=9;i++)sources['O'+i]='./00_input/O'+i+'.jpg'
const card=$('card'),ctx=card.getContext('2d',{willReadFrequently:true}),scene=$('scene'),power=$('power'),theme=$('theme'),pos=$('position')
let id='O10',baseImage,mode=0,colors=palettes[0].slice(1),ticket=0,delay,pins=[],upload='',ready=false
const db=new Promise((resolve,reject)=>{let req=indexedDB.open('via-palette',1);req.onupgradeneeded=()=>req.result.createObjectStore('library');req.onsuccess=()=>resolve(req.result);req.onerror=reject})
async function persist(){try{let t=(await db).transaction('library','readwrite');t.onabort=()=>note('Недостаточно места в браузере');t.objectStore('library').put(pins,'pins')}catch{note('Сохранение доступно только до закрытия вкладки')}}
const note=t=>$('msg').textContent=t
function sw(c){return '<span class=sw>'+c.map(x=>'<i style="background:'+x+'"></i>').join('')+'</span>'}
function assets(){
 $('assets').replaceChildren()
 for(const btn of all('#suggestions button[data-id],#designGrid button[data-id],#reviewImage button[data-id]'))btn.classList.toggle('chosen',ready&&btn.dataset.id===id)
 for(let [key,url] of Object.entries(sources)){
 if(suggested(key))continue
 let b=document.createElement('button');b.className=key===id?'chosen':''
 let img=new Image();img.src=url;img.loading='lazy';b.append(img,localNames.get(key)||(key==='upload'?'Свой':key));b.onclick=()=>load(key)
 if(custom(key)){
  const wrap=document.createElement('div'),x=document.createElement('button')
  wrap.className='local-file';b.title=localNames.get(key)||'Заготовка'
  x.textContent='×';x.title='Убрать '+b.title;x.onclick=()=>removeFile(key)
  wrap.append(b,x);$('assets').append(wrap)
 }else $('assets').append(b)
 }}
const series16={"1":{"color":"#67e7f7","box":[49,215,201,324],"bolt":[235,278,260,312]},"2":{"color":"#ffc362","box":[84,215,167,324],"bolt":[201,278,225,312]},"3":{"color":"#67e3ff","box":[24,223,245,316],"bolt":[270,278,294,312]},"4":{"color":"#ffc26b","box":[49,215,201,324],"bolt":[235,278,260,312]},"5":{"color":"#f4d062","box":[93,215,157,324],"bolt":[191,278,216,312]},"6":{"color":"#f4d062","box":[39,215,212,324],"bolt":[246,278,270,312]},"7":{"color":"#6ce7f1","box":[24,223,245,316],"bolt":[270,278,294,312]},"8":{"color":"#ffc26a","box":[82,215,169,324],"bolt":[203,278,227,312]},"9":{"color":"#75d9ff","box":[24,223,245,316],"bolt":[270,278,294,312]},"10":{"color":"#f1cf70","box":[24,223,245,316],"bolt":[270,278,294,312]},"11":{"color":"#f5d062","box":[93,215,157,324],"bolt":[191,278,216,312]},"12":{"color":"#ffc26a","box":[82,215,169,324],"bolt":[203,278,227,312]},"13":{"color":"#ffc26c","box":[41,215,209,324],"bolt":[243,278,268,312]},"14":{"color":"#ffc270","box":[82,215,169,324],"bolt":[203,278,227,312]},"15":{"color":"#ffc267","box":[41,215,209,324],"bolt":[243,278,268,312]},"16":{"color":"#75d9f8","box":[82,215,169,324],"bolt":[203,278,227,312]},"17":{"color":"#ffc266","box":[93,215,157,324],"bolt":[191,278,216,312]},"18":{"color":"#f1d06b","box":[39,215,212,324],"bolt":[246,278,270,312]},"19":{"color":"#67e7f4","box":[39,215,211,324],"bolt":[245,278,270,312]},"20":{"color":"#6be7f1","box":[39,215,212,324],"bolt":[246,278,270,312]},"21":{"color":"#f7d062","box":[41,215,210,324],"bolt":[244,278,268,312]},"22":{"color":"#f1d065","box":[93,215,157,324],"bolt":[191,278,216,312]},"23":{"color":"#4ff3b7","box":[84,215,167,324],"bolt":[201,278,225,312]},"24":{"color":"#ff8cdf","box":[84,215,167,324],"bolt":[201,278,225,312]},"25":{"color":"#f19ae1","box":[82,215,169,324],"bolt":[203,278,227,312]},"26":{"color":"#49ffa9","box":[41,215,209,324],"bolt":[243,278,268,312]},"27":{"color":"#f68ee3","box":[84,215,167,324],"bolt":[201,278,225,312]},"28":{"color":"#f49ad5","box":[84,215,167,324],"bolt":[201,278,225,312]},"29":{"color":"#f88ee3","box":[41,215,209,324],"bolt":[243,278,268,312]},"30":{"color":"#4af7b7","box":[17,215,234,324],"bolt":[268,278,293,312]},"31":{"color":"#56f1b0","box":[84,215,167,324],"bolt":[201,278,225,312]},"32":{"color":"#f19ade","box":[84,215,167,324],"bolt":[201,278,225,312]},"33":{"color":"#4cffa9","box":[84,215,167,324],"bolt":[201,278,225,312]},"34":{"color":"#f59ad5","box":[49,215,201,324],"bolt":[235,278,260,312]},"35":{"color":"#f79ad5","box":[48,215,203,324],"bolt":[237,278,261,312]},"36":{"color":"#48ffaa","box":[39,215,212,324],"bolt":[246,278,270,312]},"37":{"color":"#f198e3","box":[84,215,167,324],"bolt":[201,278,225,312]},"38":{"color":"#f49ad5","box":[41,215,209,324],"bolt":[243,278,268,312]},"39":{"color":"#f98ee3","box":[39,215,212,324],"bolt":[246,278,270,312]},"40":{"color":"#f19ade","box":[41,215,209,324],"bolt":[243,278,268,312]},"41":{"color":"#ff8cdd","box":[84,215,167,324],"bolt":[201,278,225,312]},"42":{"color":"#56f1b0","box":[39,215,212,324],"bolt":[246,278,270,312]},"43":{"color":"#f79ad5","box":[84,215,167,324],"bolt":[201,278,225,312]},"44":{"color":"#ff99d5","box":[49,215,201,324],"bolt":[235,278,260,312]},"45":{"color":"#ff8cdd","box":[84,215,167,324],"bolt":[201,278,225,312]},"46":{"color":"#f19add","box":[84,215,167,324],"bolt":[201,278,225,312]},"47":{"color":"#f19ad6","box":[84,215,167,324],"bolt":[201,278,225,312]},"48":{"color":"#ff8cde","box":[41,215,209,324],"bolt":[243,278,268,312]},"49":{"color":"#4effa9","box":[17,215,234,324],"bolt":[268,278,293,312]},"50":{"color":"#dbadf8","box":[49,215,201,324],"bolt":[235,278,260,312]},"51":{"color":"#e99ff6","box":[82,215,169,324],"bolt":[203,278,227,312]},"52":{"color":"#dbadf4","box":[49,215,201,324],"bolt":[235,278,260,312]},"53":{"color":"#e99ff8","box":[49,215,201,324],"bolt":[235,278,260,312]},"54":{"color":"#ddadf1","box":[49,215,201,324],"bolt":[235,278,260,312]},"55":{"color":"#e99ff9","box":[49,215,201,324],"bolt":[235,278,260,312]},"56":{"color":"#dfadf1","box":[24,223,245,316],"bolt":[270,278,294,312]},"57":{"color":"#dbadf5","box":[82,215,169,324],"bolt":[203,278,227,312]},"58":{"color":"#e99ff4","box":[41,215,209,324],"bolt":[243,278,268,312]},"59":{"color":"#dbadfa","box":[17,215,234,324],"bolt":[268,278,293,312]},"60":{"color":"#e6a2ff","box":[24,223,245,316],"bolt":[270,278,294,312]},"61":{"color":"#dbadf1","box":[49,215,201,324],"bolt":[235,278,260,312]},"62":{"color":"#e99ffa","box":[49,215,201,324],"bolt":[235,278,260,312]},"63":{"color":"#dbadf8","box":[49,215,201,324],"bolt":[235,278,260,312]},"64":{"color":"#dbadf8","box":[49,215,201,324],"bolt":[235,278,260,312]},"65":{"color":"#e9a0f1","box":[82,215,169,324],"bolt":[203,278,227,312]},"66":{"color":"#dbadf4","box":[82,215,169,324],"bolt":[203,278,227,312]},"67":{"color":"#e99ff9","box":[49,215,201,324],"bolt":[235,278,260,312]},"68":{"color":"#deadf1","box":[49,215,201,324],"bolt":[235,278,260,312]},"69":{"color":"#e99ffe","box":[39,215,211,324],"bolt":[245,278,270,312]},"70":{"color":"#dbadfa","box":[49,215,201,324],"bolt":[235,278,260,312]},"71":{"color":"#dbadf5","box":[48,215,203,324],"bolt":[237,278,261,312]},"72":{"color":"#dbadfc","box":[17,215,234,324],"bolt":[268,278,293,312]},"73":{"color":"#dbadf6","box":[82,215,169,324],"bolt":[203,278,227,312]},"74":{"color":"#e99ffc","box":[82,215,169,324],"bolt":[203,278,227,312]},"75":{"color":"#e99fff","box":[39,215,212,324],"bolt":[246,278,270,312]},"76":{"color":"#e99ff7","box":[39,215,212,324],"bolt":[246,278,270,312]},"77":{"color":"#e99ff9","box":[49,215,201,324],"bolt":[235,278,260,312]},"78":{"color":"#dbadf7","box":[48,215,203,324],"bolt":[237,278,261,312]},"79":{"color":"#e99ff7","box":[49,215,201,324],"bolt":[235,278,260,312]},"80":{"color":"#dbadf9","box":[93,215,157,324],"bolt":[191,278,216,312]},"81":{"color":"#e89fff","box":[17,215,234,324],"bolt":[268,278,293,312]},"82":{"color":"#deadf1","box":[17,215,234,324],"bolt":[268,278,293,312]},"83":{"color":"#e99ff8","box":[49,215,201,324],"bolt":[235,278,260,312]},"84":{"color":"#dbadfa","box":[82,215,169,324],"bolt":[203,278,227,312]},"85":{"color":"#dbadf4","box":[49,215,201,324],"bolt":[235,278,260,312]},"86":{"color":"#e6adf1","box":[17,215,234,324],"bolt":[268,278,293,312]},"87":{"color":"#e1adf1","box":[49,215,201,324],"bolt":[235,278,260,312]},"88":{"color":"#e5a2ff","box":[17,215,234,324],"bolt":[268,278,293,312]},"89":{"color":"#dcadf1","box":[24,223,245,316],"bolt":[270,278,294,312]},"90":{"color":"#ffa53a","box":[49,215,201,324],"bolt":[235,278,260,312]},"91":{"color":"#f1b33f","box":[93,215,157,324],"bolt":[191,278,216,312]},"92":{"color":"#f1b041","box":[93,215,157,324],"bolt":[191,278,216,312]},"93":{"color":"#f1ab41","box":[49,215,201,324],"bolt":[235,278,260,312]},"94":{"color":"#f4b333","box":[49,215,201,324],"bolt":[235,278,260,312]},"95":{"color":"#f1b33c","box":[93,215,157,324],"bolt":[191,278,216,312]},"96":{"color":"#f5b333","box":[93,215,157,324],"bolt":[191,278,216,312]},"97":{"color":"#f5b333","box":[39,215,212,324],"bolt":[246,278,270,312]},"98":{"color":"#f1b338","box":[93,215,157,324],"bolt":[191,278,216,312]},"99":{"color":"#f1b33a","box":[49,215,201,324],"bolt":[235,278,260,312]},"100":{"color":"#f5b333","box":[82,215,169,324],"bolt":[203,278,227,312]},"101":{"color":"#ffa53d","box":[49,215,201,324],"bolt":[235,278,260,312]},"102":{"color":"#f1b33b","box":[93,215,157,324],"bolt":[191,278,216,312]},"103":{"color":"#f2b333","box":[93,215,157,324],"bolt":[191,278,216,312]},"104":{"color":"#ffa53a","box":[93,215,157,324],"bolt":[191,278,216,312]},"105":{"color":"#f1b33b","box":[49,215,201,324],"bolt":[235,278,260,312]},"106":{"color":"#f1b339","box":[17,215,234,324],"bolt":[268,278,293,312]},"107":{"color":"#6fddf8","box":[49,215,201,324],"bolt":[235,278,260,312]},"108":{"color":"#65ebf1","box":[41,215,210,324],"bolt":[244,278,268,312]},"109":{"color":"#61ebf6","box":[49,215,201,324],"bolt":[235,278,260,312]},"110":{"color":"#61ebf4","box":[49,215,201,324],"bolt":[235,278,260,312]},"111":{"color":"#6fddff","box":[49,215,201,324],"bolt":[235,278,260,312]},"112":{"color":"#6ddfff","box":[24,223,245,316],"bolt":[270,278,294,312]},"113":{"color":"#61ebf9","box":[48,215,203,324],"bolt":[237,278,261,312]},"114":{"color":"#66ebf1","box":[39,215,212,324],"bolt":[246,278,270,312]},"115":{"color":"#61ebf8","box":[41,215,209,324],"bolt":[243,278,268,312]},"116":{"color":"#61ebf8","box":[39,215,212,324],"bolt":[246,278,270,312]},"117":{"color":"#63ebf1","box":[41,215,209,324],"bolt":[243,278,268,312]},"118":{"color":"#69ebf1","box":[39,215,211,324],"bolt":[245,278,270,312]},"119":{"color":"#69dfff","box":[42,215,209,324],"bolt":[242,278,267,312]},"120":{"color":"#64ebf1","box":[49,215,201,324],"bolt":[235,278,260,312]},"121":{"color":"#61e5ff","box":[17,215,234,324],"bolt":[268,278,293,312]},"122":{"color":"#f18189","box":[48,215,203,324],"bolt":[237,278,261,312]},"123":{"color":"#f18483","box":[48,215,203,324],"bolt":[237,278,261,312]},"124":{"color":"#f1847c","box":[39,215,211,324],"bolt":[245,278,270,312]},"125":{"color":"#fe7689","box":[48,215,203,324],"bolt":[237,278,261,312]},"126":{"color":"#f8847b","box":[48,215,203,324],"bolt":[237,278,261,312]},"127":{"color":"#f18486","box":[17,215,234,324],"bolt":[268,278,293,312]},"128":{"color":"#fd7689","box":[48,215,203,324],"bolt":[237,278,261,312]},"129":{"color":"#f18489","box":[48,215,203,324],"bolt":[237,278,261,312]},"130":{"color":"#f18485","box":[31,223,238,316],"bolt":[263,278,287,312]},"131":{"color":"#f3847b","box":[48,215,203,324],"bolt":[237,278,261,312]},"132":{"color":"#fb7889","box":[49,215,201,324],"bolt":[235,278,260,312]},"133":{"color":"#f18485","box":[17,215,234,324],"bolt":[268,278,293,312]},"134":{"color":"#f1847f","box":[48,215,203,324],"bolt":[237,278,261,312]},"135":{"color":"#f17f89","box":[49,215,202,324],"bolt":[236,278,261,312]},"136":{"color":"#f18189","box":[48,215,203,324],"bolt":[237,278,261,312]},"137":{"color":"#f4847b","box":[82,215,169,324],"bolt":[203,278,227,312]},"138":{"color":"#f1847b","box":[31,223,238,316],"bolt":[263,278,287,312]},"139":{"color":"#f37c89","box":[41,215,209,324],"bolt":[243,278,268,312]},"140":{"color":"#f18482","box":[17,215,234,324],"bolt":[268,278,293,312]},"141":{"color":"#f16463","box":[39,215,211,324],"bolt":[245,278,270,312]},"142":{"color":"#f15b66","box":[39,215,212,324],"bolt":[246,278,270,312]},"143":{"color":"#f15d66","box":[41,215,210,324],"bolt":[244,278,268,312]},"144":{"color":"#f16462","box":[41,215,210,324],"bolt":[244,278,268,312]},"145":{"color":"#f16366","box":[24,223,245,316],"bolt":[270,278,294,312]},"146":{"color":"#ff5565","box":[17,215,234,324],"bolt":[268,278,293,312]},"147":{"color":"#f16166","box":[39,215,212,324],"bolt":[246,278,270,312]},"148":{"color":"#f1645f","box":[17,215,234,324],"bolt":[268,278,293,312]},"149":{"color":"#fb6458","box":[48,215,203,324],"bolt":[237,278,261,312]},"150":{"color":"#f16266","box":[47,215,204,324],"bolt":[238,278,262,312]},"151":{"color":"#f56458","box":[40,215,211,324],"bolt":[245,278,269,312]},"152":{"color":"#f1716a","box":[82,215,169,324],"bolt":[203,278,227,312]},"153":{"color":"#f76678","box":[49,215,202,324],"bolt":[236,278,260,312]},"154":{"color":"#f9716a","box":[82,215,169,324],"bolt":[203,278,227,312]},"155":{"color":"#f17170","box":[36,215,215,324],"bolt":[248,278,273,312]},"156":{"color":"#f17178","box":[82,215,169,324],"bolt":[203,278,227,312]},"157":{"color":"#f4716a","box":[17,215,234,324],"bolt":[268,278,293,312]},"158":{"color":"#f1716f","box":[17,215,234,324],"bolt":[268,278,293,312]},"159":{"color":"#f4716a","box":[47,215,204,324],"bolt":[238,278,262,312]},"160":{"color":"#ff6378","box":[17,215,234,324],"bolt":[268,278,293,312]},"161":{"color":"#75cdf6","box":[48,215,203,324],"bolt":[237,278,261,312]},"162":{"color":"#75cdf8","box":[41,215,209,324],"bolt":[243,278,268,312]},"163":{"color":"#75d0f1","box":[17,215,234,324],"bolt":[268,278,293,312]},"164":{"color":"#6ddbf1","box":[82,215,169,324],"bolt":[203,278,227,312]},"165":{"color":"#50ffe5","box":[61,215,190,324],"bolt":[224,278,248,312]},"166":{"color":"#f1bf4d","box":[49,215,201,324],"bolt":[235,278,260,312]},"167":{"color":"#ffc45b","box":[17,215,234,324],"bolt":[268,278,293,312]},"168":{"color":"#6ff1c0","box":[17,215,234,324],"bolt":[268,278,293,312]}}
const series15={"1":{"color":"#67e7f7","box":[19,208,152,303]},"2":{"color":"#ffc362","box":[19,208,94,303]},"3":{"color":"#67e3ff","box":[19,213,307,299]},"4":{"color":"#ffc26b","box":[19,208,152,303]},"5":{"color":"#f4d062","box":[19,208,78,303]},"6":{"color":"#f4d062","box":[19,208,171,303]},"7":{"color":"#6ce7f1","box":[19,213,307,299]},"8":{"color":"#ffc26a","box":[19,208,97,303]},"9":{"color":"#75d9ff","box":[19,213,307,299]},"10":{"color":"#f1cf70","box":[19,213,293,299]},"11":{"color":"#f5d062","box":[19,208,78,303]},"12":{"color":"#ffc26a","box":[19,208,97,303]},"13":{"color":"#ffc26c","box":[19,208,166,303]},"14":{"color":"#ffc270","box":[19,208,97,303]},"15":{"color":"#ffc267","box":[19,208,166,303]},"16":{"color":"#75d9f8","box":[19,208,97,303]},"17":{"color":"#ffc266","box":[19,208,78,303]},"18":{"color":"#f1d06b","box":[19,208,171,303]},"19":{"color":"#67e7f4","box":[19,208,170,303]},"20":{"color":"#6be7f1","box":[19,208,171,303]},"21":{"color":"#f7d062","box":[19,208,167,303]},"22":{"color":"#f1d065","box":[19,208,78,303]},"23":{"color":"#4ff3b7","box":[19,208,94,303]},"24":{"color":"#ff8cdf","box":[19,208,94,303]},"25":{"color":"#f19ae1","box":[19,208,97,303]},"26":{"color":"#49ffa9","box":[19,208,166,303]},"27":{"color":"#f68ee3","box":[19,208,94,303]},"28":{"color":"#f49ad5","box":[19,208,94,303]},"29":{"color":"#f88ee3","box":[19,208,166,303]},"30":{"color":"#4af7b7","box":[19,208,227,303]},"31":{"color":"#56f1b0","box":[19,208,94,303]},"32":{"color":"#f19ade","box":[19,208,94,303]},"33":{"color":"#4cffa9","box":[19,208,94,303]},"34":{"color":"#f59ad5","box":[19,208,152,303]},"35":{"color":"#f79ad5","box":[19,208,155,303]},"36":{"color":"#48ffaa","box":[19,208,171,303]},"37":{"color":"#f198e3","box":[19,208,94,303]},"38":{"color":"#f49ad5","box":[19,208,166,303]},"39":{"color":"#f98ee3","box":[19,208,171,303]},"40":{"color":"#f19ade","box":[19,208,166,303]},"41":{"color":"#ff8cdd","box":[19,208,94,303]},"42":{"color":"#56f1b0","box":[19,208,171,303]},"43":{"color":"#f79ad5","box":[19,208,94,303]},"44":{"color":"#ff99d5","box":[19,208,152,303]},"45":{"color":"#ff8cdd","box":[19,208,94,303]},"46":{"color":"#f19add","box":[19,208,94,303]},"47":{"color":"#f19ad6","box":[19,208,94,303]},"48":{"color":"#ff8cde","box":[19,208,166,303]},"49":{"color":"#4effa9","box":[19,208,246,303]},"50":{"color":"#dbadf8","box":[19,208,152,303]},"51":{"color":"#e99ff6","box":[19,208,97,303]},"52":{"color":"#dbadf4","box":[19,208,152,303]},"53":{"color":"#e99ff8","box":[19,208,152,303]},"54":{"color":"#ddadf1","box":[19,208,152,303]},"55":{"color":"#e99ff9","box":[19,208,152,303]},"56":{"color":"#dfadf1","box":[19,213,307,299]},"57":{"color":"#dbadf5","box":[19,208,97,303]},"58":{"color":"#e99ff4","box":[19,208,166,303]},"59":{"color":"#dbadfa","box":[19,208,227,303]},"60":{"color":"#e6a2ff","box":[19,213,307,299]},"61":{"color":"#dbadf1","box":[19,208,152,303]},"62":{"color":"#e99ffa","box":[19,208,152,303]},"63":{"color":"#dbadf8","box":[19,208,152,303]},"64":{"color":"#dbadf8","box":[19,208,152,303]},"65":{"color":"#e9a0f1","box":[19,208,97,303]},"66":{"color":"#dbadf4","box":[19,208,97,303]},"67":{"color":"#e99ff9","box":[19,208,152,303]},"68":{"color":"#deadf1","box":[19,208,152,303]},"69":{"color":"#e99ffe","box":[19,208,170,303]},"70":{"color":"#dbadfa","box":[19,208,152,303]},"71":{"color":"#dbadf5","box":[19,208,155,303]},"72":{"color":"#dbadfc","box":[19,208,227,303]},"73":{"color":"#dbadf6","box":[19,208,97,303]},"74":{"color":"#e99ffc","box":[19,208,97,303]},"75":{"color":"#e99fff","box":[19,208,171,303]},"76":{"color":"#e99ff7","box":[19,208,171,303]},"77":{"color":"#e99ff9","box":[19,208,152,303]},"78":{"color":"#dbadf7","box":[19,208,155,303]},"79":{"color":"#e99ff7","box":[19,208,152,303]},"80":{"color":"#dbadf9","box":[19,208,78,303]},"81":{"color":"#e89fff","box":[19,208,245,303]},"82":{"color":"#deadf1","box":[19,208,241,303]},"83":{"color":"#e99ff8","box":[19,208,152,303]},"84":{"color":"#dbadfa","box":[19,208,97,303]},"85":{"color":"#dbadf4","box":[19,208,152,303]},"86":{"color":"#e6adf1","box":[19,208,241,303]},"87":{"color":"#e1adf1","box":[19,208,152,303]},"88":{"color":"#e5a2ff","box":[19,208,223,303]},"89":{"color":"#dcadf1","box":[19,213,274,299]},"90":{"color":"#ffa53a","box":[19,208,152,303]},"91":{"color":"#f1b33f","box":[19,208,78,303]},"92":{"color":"#f1b041","box":[19,208,78,303]},"93":{"color":"#f1ab41","box":[19,208,152,303]},"94":{"color":"#f4b333","box":[19,208,152,303]},"95":{"color":"#f1b33c","box":[19,208,78,303]},"96":{"color":"#f5b333","box":[19,208,78,303]},"97":{"color":"#f5b333","box":[19,208,171,303]},"98":{"color":"#f1b338","box":[19,208,78,303]},"99":{"color":"#f1b33a","box":[19,208,152,303]},"100":{"color":"#f5b333","box":[19,208,97,303]},"101":{"color":"#ffa53d","box":[19,208,152,303]},"102":{"color":"#f1b33b","box":[19,208,78,303]},"103":{"color":"#f2b333","box":[19,208,78,303]},"104":{"color":"#ffa53a","box":[19,208,78,303]},"105":{"color":"#f1b33b","box":[19,208,152,303]},"106":{"color":"#f1b339","box":[19,208,227,303]},"107":{"color":"#6fddf8","box":[19,208,152,303]},"108":{"color":"#65ebf1","box":[19,208,167,303]},"109":{"color":"#61ebf6","box":[19,208,152,303]},"110":{"color":"#61ebf4","box":[19,208,152,303]},"111":{"color":"#6fddff","box":[19,208,152,303]},"112":{"color":"#6ddfff","box":[19,213,307,299]},"113":{"color":"#61ebf9","box":[19,208,155,303]},"114":{"color":"#66ebf1","box":[19,208,171,303]},"115":{"color":"#61ebf8","box":[19,208,166,303]},"116":{"color":"#61ebf8","box":[19,208,171,303]},"117":{"color":"#63ebf1","box":[19,208,166,303]},"118":{"color":"#69ebf1","box":[19,208,170,303]},"119":{"color":"#69dfff","box":[19,208,165,303]},"120":{"color":"#64ebf1","box":[19,208,152,303]},"121":{"color":"#61e5ff","box":[19,208,227,303]},"122":{"color":"#f18189","box":[19,208,155,303]},"123":{"color":"#f18483","box":[19,208,155,303]},"124":{"color":"#f1847c","box":[19,208,170,303]},"125":{"color":"#fe7689","box":[19,208,155,303]},"126":{"color":"#f8847b","box":[19,208,155,303]},"127":{"color":"#f18486","box":[19,208,227,303]},"128":{"color":"#fd7689","box":[19,208,155,303]},"129":{"color":"#f18489","box":[19,208,155,303]},"130":{"color":"#f18485","box":[19,213,209,299]},"131":{"color":"#f3847b","box":[19,208,155,303]},"132":{"color":"#fb7889","box":[19,208,152,303]},"133":{"color":"#f18485","box":[19,208,227,303]},"134":{"color":"#f1847f","box":[19,208,155,303]},"135":{"color":"#f17f89","box":[19,208,154,303]},"136":{"color":"#f18189","box":[19,208,155,303]},"137":{"color":"#f4847b","box":[19,208,97,303]},"138":{"color":"#f1847b","box":[19,213,209,299]},"139":{"color":"#f37c89","box":[19,208,166,303]},"140":{"color":"#f18482","box":[19,208,246,303]},"141":{"color":"#f16463","box":[19,208,170,303]},"142":{"color":"#f15b66","box":[19,208,170,303]},"143":{"color":"#f15d66","box":[19,208,167,303]},"144":{"color":"#f16462","box":[19,208,167,303]},"145":{"color":"#f16366","box":[19,213,307,299]},"146":{"color":"#ff5565","box":[19,208,227,303]},"147":{"color":"#f16166","box":[19,208,171,303]},"148":{"color":"#f1645f","box":[19,208,227,303]},"149":{"color":"#fb6458","box":[19,208,155,303]},"150":{"color":"#f16266","box":[19,208,157,303]},"151":{"color":"#f56458","box":[19,208,169,303]},"152":{"color":"#f1716a","box":[19,208,97,303]},"153":{"color":"#f76678","box":[19,208,153,303]},"154":{"color":"#f9716a","box":[19,208,97,303]},"155":{"color":"#f17170","box":[19,208,175,303]},"156":{"color":"#f17178","box":[19,208,97,303]},"157":{"color":"#f4716a","box":[19,208,223,303]},"158":{"color":"#f1716f","box":[19,208,226,303]},"159":{"color":"#f4716a","box":[19,208,157,303]},"160":{"color":"#ff6378","box":[19,208,224,303]},"161":{"color":"#75cdf6","box":[19,208,155,303]},"162":{"color":"#75cdf8","box":[19,208,166,303]},"163":{"color":"#75d0f1","box":[19,208,227,303]},"164":{"color":"#6ddbf1","box":[19,208,97,303]},"165":{"color":"#50ffe5","box":[19,208,133,303]},"166":{"color":"#f1bf4d","box":[19,208,152,303]},"167":{"color":"#ffc45b","box":[19,208,227,303]},"168":{"color":"#6ff1c0","box":[19,208,245,303]}}
const series8={"1":{"color":"#eca346","box":[19,192,186,300]},"2":{"color":"#ff913d","box":[19,192,102,300]},"3":{"color":"#ec9d51","box":[19,202,307,289]},"4":{"color":"#ff9049","box":[19,192,186,300]},"5":{"color":"#f0a33d","box":[19,192,86,300]},"6":{"color":"#f0a33d","box":[19,192,201,300]},"7":{"color":"#f3a33d","box":[19,202,307,289]},"8":{"color":"#ff9047","box":[19,192,103,300]},"9":{"color":"#ff9051","box":[19,202,307,289]},"10":{"color":"#eca251","box":[19,202,307,289]},"11":{"color":"#f2a33d","box":[19,192,86,300]},"12":{"color":"#ff9048","box":[19,192,103,300]},"13":{"color":"#ff904b","box":[19,192,204,300]},"14":{"color":"#ff904f","box":[19,192,103,300]},"15":{"color":"#ff9044","box":[19,192,204,300]},"16":{"color":"#ff9047","box":[19,192,103,300]},"17":{"color":"#ff9042","box":[19,192,86,300]},"18":{"color":"#eca349","box":[19,192,201,300]},"19":{"color":"#eca342","box":[19,192,201,300]},"20":{"color":"#f1a33d","box":[19,192,201,300]},"21":{"color":"#f4a33d","box":[19,192,198,300]},"22":{"color":"#eca341","box":[19,192,86,300]},"23":{"color":"#f690d3","box":[19,188,97,283]},"24":{"color":"#ff8cce","box":[19,188,97,283]},"25":{"color":"#eca0d0","box":[19,188,93,283]},"26":{"color":"#eda0c0","box":[19,188,181,283]},"27":{"color":"#f390d3","box":[19,188,97,283]},"28":{"color":"#f0a0c0","box":[19,188,97,283]},"29":{"color":"#f590d3","box":[19,188,181,283]},"30":{"color":"#ef94d3","box":[19,188,245,283]},"31":{"color":"#ff8cca","box":[19,188,97,283]},"32":{"color":"#eca0cb","box":[19,188,97,283]},"33":{"color":"#f2a0c0","box":[19,188,97,283]},"34":{"color":"#f1a0c0","box":[19,188,165,283]},"35":{"color":"#f4a0c0","box":[19,188,160,283]},"36":{"color":"#eca0c1","box":[19,188,178,283]},"37":{"color":"#ec9dd3","box":[19,188,97,283]},"38":{"color":"#f0a0c0","box":[19,188,181,283]},"39":{"color":"#f790d3","box":[19,188,178,283]},"40":{"color":"#eca0cc","box":[19,188,181,283]},"41":{"color":"#ff8cca","box":[19,188,97,283]},"42":{"color":"#ff8cca","box":[19,188,178,283]},"43":{"color":"#f4a0c0","box":[19,188,97,283]},"44":{"color":"#ff9fc0","box":[19,188,165,283]},"45":{"color":"#ff8ccb","box":[19,188,97,283]},"46":{"color":"#eca0cb","box":[19,188,97,283]},"47":{"color":"#eca0c1","box":[19,188,97,283]},"48":{"color":"#ff8ccb","box":[19,188,181,283]},"49":{"color":"#f5a0c0","box":[19,188,258,283]},"50":{"color":"#cfff38","box":[19,192,186,300]},"51":{"color":"#e3ec35","box":[19,192,103,300]},"52":{"color":"#cfff33","box":[19,192,186,300]},"53":{"color":"#e3ec38","box":[19,192,186,300]},"54":{"color":"#d2ff2e","box":[19,192,186,300]},"55":{"color":"#e3ec39","box":[19,192,186,300]},"56":{"color":"#d5ff2e","box":[19,202,307,289]},"57":{"color":"#cfff34","box":[19,192,103,300]},"58":{"color":"#e3ec32","box":[19,192,204,300]},"59":{"color":"#cfff3b","box":[19,192,278,300]},"60":{"color":"#dfef41","box":[19,202,307,289]},"61":{"color":"#cfff2e","box":[19,192,186,300]},"62":{"color":"#e3ec3a","box":[19,192,186,300]},"63":{"color":"#cfff37","box":[19,192,186,300]},"64":{"color":"#cfff37","box":[19,192,186,300]},"65":{"color":"#e3ed2e","box":[19,192,103,300]},"66":{"color":"#cfff32","box":[19,192,103,300]},"67":{"color":"#e3ec39","box":[19,192,186,300]},"68":{"color":"#d3ff2e","box":[19,192,186,300]},"69":{"color":"#e3ec40","box":[19,192,201,300]},"70":{"color":"#cfff3b","box":[19,192,186,300]},"71":{"color":"#cfff33","box":[19,192,180,300]},"72":{"color":"#cfff3d","box":[19,192,278,300]},"73":{"color":"#cfff35","box":[19,192,103,300]},"74":{"color":"#e3ec3d","box":[19,192,103,300]},"75":{"color":"#e2ec41","box":[19,192,201,300]},"76":{"color":"#e3ec36","box":[19,192,201,300]},"77":{"color":"#e3ec39","box":[19,192,186,300]},"78":{"color":"#cfff37","box":[19,192,180,300]},"79":{"color":"#e3ec37","box":[19,192,186,300]},"80":{"color":"#cfff39","box":[19,192,86,300]},"81":{"color":"#e1ec41","box":[19,192,283,300]},"82":{"color":"#d4ff2e","box":[19,192,283,300]},"83":{"color":"#e3ec37","box":[19,192,186,300]},"84":{"color":"#cfff3a","box":[19,192,103,300]},"85":{"color":"#cfff33","box":[19,192,186,300]},"86":{"color":"#deff2e","box":[19,192,283,300]},"87":{"color":"#d7ff2e","box":[19,192,186,300]},"88":{"color":"#deef41","box":[19,192,278,300]},"89":{"color":"#d0ff2e","box":[19,202,307,289]},"90":{"color":"#ffa23d","box":[19,188,165,283]},"91":{"color":"#ecb544","box":[19,188,79,283]},"92":{"color":"#ecb248","box":[19,188,79,283]},"93":{"color":"#ecab48","box":[19,188,165,283]},"94":{"color":"#f0b534","box":[19,188,165,283]},"95":{"color":"#ecb540","box":[19,188,79,283]},"96":{"color":"#f1b534","box":[19,188,79,283]},"97":{"color":"#f1b534","box":[19,188,178,283]},"98":{"color":"#ecb53b","box":[19,188,79,283]},"99":{"color":"#ecb53d","box":[19,188,165,283]},"100":{"color":"#f1b534","box":[19,188,93,283]},"101":{"color":"#ffa242","box":[19,188,165,283]},"102":{"color":"#ecb53f","box":[19,188,79,283]},"103":{"color":"#edb534","box":[19,188,79,283]},"104":{"color":"#ffa23e","box":[19,188,79,283]},"105":{"color":"#ecb53e","box":[19,188,165,283]},"106":{"color":"#ecb53c","box":[19,188,245,283]},"107":{"color":"#74d8f6","box":[19,188,165,283]},"108":{"color":"#66ebec","box":[19,188,176,283]},"109":{"color":"#61ebf2","box":[19,188,165,283]},"110":{"color":"#61ebef","box":[19,188,165,283]},"111":{"color":"#73d8ff","box":[19,188,165,283]},"112":{"color":"#71dbff","box":[19,191,307,278]},"113":{"color":"#61ebf6","box":[19,188,160,283]},"114":{"color":"#67ebec","box":[19,188,178,283]},"115":{"color":"#61ebf6","box":[19,188,181,283]},"116":{"color":"#61ebf6","box":[19,188,178,283]},"117":{"color":"#63ebec","box":[19,188,181,283]},"118":{"color":"#6bebec","box":[19,188,178,283]},"119":{"color":"#6cdbff","box":[19,188,181,283]},"120":{"color":"#64ebec","box":[19,188,165,283]},"121":{"color":"#61e3ff","box":[19,188,243,283]},"122":{"color":"#61e9ff","box":[19,188,160,283]},"123":{"color":"#61edf6","box":[19,188,160,283]},"124":{"color":"#61eded","box":[19,188,178,283]},"125":{"color":"#72daff","box":[19,188,160,283]},"126":{"color":"#6aedec","box":[19,188,160,283]},"127":{"color":"#61edfa","box":[19,188,245,283]},"128":{"color":"#72daff","box":[19,188,160,283]},"129":{"color":"#61edff","box":[19,188,160,283]},"130":{"color":"#61edfa","box":[19,191,245,278]},"131":{"color":"#64edec","box":[19,188,160,283]},"132":{"color":"#6fddff","box":[19,188,165,283]},"133":{"color":"#61edf9","box":[19,188,245,283]},"134":{"color":"#61edf1","box":[19,188,160,283]},"135":{"color":"#61e7ff","box":[19,188,180,283]},"136":{"color":"#61eaff","box":[19,188,160,283]},"137":{"color":"#65edec","box":[19,188,93,283]},"138":{"color":"#61edec","box":[19,191,245,278]},"139":{"color":"#64e3ff","box":[19,188,181,283]},"140":{"color":"#61edf5","box":[19,188,258,283]},"141":{"color":"#ec6966","box":[19,188,178,283]},"142":{"color":"#ec5d6b","box":[19,188,173,283]},"143":{"color":"#ec606b","box":[19,188,176,283]},"144":{"color":"#ec6965","box":[19,188,176,283]},"145":{"color":"#ec686b","box":[19,191,307,278]},"146":{"color":"#ff556a","box":[19,188,245,283]},"147":{"color":"#ec666b","box":[19,188,180,283]},"148":{"color":"#ec6962","box":[19,188,245,283]},"149":{"color":"#fa6958","box":[19,188,160,283]},"150":{"color":"#ec666b","box":[19,188,178,283]},"151":{"color":"#f16958","box":[19,188,186,283]},"152":{"color":"#ec7669","box":[19,192,103,300]},"153":{"color":"#f4667c","box":[19,192,186,300]},"154":{"color":"#f67669","box":[19,192,103,300]},"155":{"color":"#ec7672","box":[19,192,220,300]},"156":{"color":"#ec757c","box":[19,192,103,300]},"157":{"color":"#ef7669","box":[19,192,278,300]},"158":{"color":"#ec7671","box":[19,192,283,300]},"159":{"color":"#f07669","box":[19,192,200,300]},"160":{"color":"#ff637c","box":[19,192,283,300]},"161":{"color":"#7ac9f3","box":[19,192,180,300]},"162":{"color":"#7ac9f6","box":[19,192,204,300]},"163":{"color":"#7acdec","box":[19,192,278,300]},"164":{"color":"#6edcec","box":[19,192,103,300]},"165":{"color":"#50ffe2","box":[19,192,162,300]},"166":{"color":"#ecc150","box":[19,192,186,300]},"167":{"color":"#ffc05d","box":[19,192,278,300]},"168":{"color":"#73ecbe","box":[19,192,283,300]}}
const suggested=k=>k?.startsWith('На согласование ')||k?.startsWith('Дизайн ')||k==='ИИ A'||k==='ИИ B'||k?.startsWith('ИИ C ')||k?.startsWith('ИИ D ')||k?.startsWith('ИИ E ')||/^ИИ [FGHIJK] /.test(k)
const tags=$('marketTags')
const tagsEnabled=()=>tags.getAttribute('aria-pressed')==='true'
tags.onclick=()=>{tags.setAttribute('aria-pressed',String(!tagsEnabled()));draw()}
const originalScene=$('originalScene')
const queryFor=r=>r.brand.split(',')[0]+' '+r.currency
function slotIds(t){
 if(t==='archive')return [1,3,4,8,12]
 if(t==='live')return [1,2,3,5,8]
 return (marketScenes[t]?.boxes||[]).map((_,i)=>i+1)
}
let marketDark=localStorage.getItem('via-market-theme')==='dark'
function appearance(){
 const archive=theme.value==='archive'
 tags.hidden=archive; $('appearance').hidden=archive
 $('darkMarket').setAttribute('aria-pressed',String(marketDark))
 $('lightMarket').setAttribute('aria-pressed',String(!marketDark))
 $('workspace').classList.toggle('darkMarket',archive||marketDark)
}
function switchMarket(dark){
 marketDark=dark;localStorage.setItem('via-market-theme',dark?'dark':'light')
 appearance();draw()
}
$('lightMarket').onclick=()=>switchMarket(false)
$('darkMarket').onclick=()=>switchMarket(true)
function slots(){
 appearance()
 const t=theme.value,entry=marketScenes[t]
 pos.replaceChildren(...slotIds(t).map(n=>new Option('Позиция '+n,n)))
 pos.value='1'
 $('contextNote').textContent=entry?entry.status+' · '+entry.note:'Архивный снимок Steam BRL'
}
function setTheme(t,n){
 theme.value=t
 if(!theme.value)theme.selectedIndex=0
 slots()
 if(slotIds(theme.value).includes(+n))pos.value=n
}
function setupScene(){
 const q=queryFor(activeRow)
 theme.replaceChildren(new Option(q,q))
 if(q==='Amazon TRY')theme.add(new Option('Amazon TL','Amazon TL'))
 if(activeKey===defaultKey)theme.add(new Option('Архив · тёмная','archive'))
 originalScene.setAttribute('aria-pressed','false')
 slots()
}
const zoomView=document.createElement('dialog')
zoomView.id='marketZoom'
zoomView.setAttribute('aria-label','Выдача крупным планом')
zoomView.innerHTML='<div class="zoomBar"><button data-scale="0">Вписать</button><button data-scale="1">100%</button><button data-scale="2">200%</button><button data-scale="3">300%</button><button id="closeZoom" aria-label="Закрыть">✕</button></div><div class="zoomPane"><canvas></canvas></div>'
document.body.append(zoomView)
const zoomCanvas=zoomView.querySelector('canvas'),zoomPane=zoomView.querySelector('.zoomPane')
function zoomScale(n){
 const w=zoomCanvas.width/3,h=zoomCanvas.height/3
 const scale=n||Math.min(zoomPane.clientWidth/w,zoomPane.clientHeight/h)
 zoomCanvas.style.width=Math.floor(w*scale)+'px'
 const box=marketScenes[theme.value]?.boxes[+pos.value-1]
 zoomPane.scrollLeft=box?(box[0]+box[2]/2)*scale-zoomPane.clientWidth/2:0
 zoomPane.scrollTop=box?(box[1]+box[3]/2)*scale-zoomPane.clientHeight/2:0
 for(const b of zoomView.querySelectorAll('[data-scale]'))b.setAttribute('aria-pressed',String(+b.dataset.scale===n))
}
for(const b of zoomView.querySelectorAll('[data-scale]'))b.onclick=()=>zoomScale(+b.dataset.scale)
$('closeZoom').onclick=()=>zoomView.close()
zoomView.onclose=()=>{zoomCanvas.width=zoomCanvas.height=1}
$('openZoom').onclick=async()=>{
 await draw()
 if(mode!==1)return
 const original=!ready||originalScene.getAttribute('aria-pressed')==='true'
 await compose(zoomCanvas,card,theme.value,original?0:+pos.value,marketDark,tagsEnabled(),3)
 zoomView.showModal()
 zoomScale(0)
}
originalScene.onclick=()=>{originalScene.setAttribute('aria-pressed',String(originalScene.getAttribute('aria-pressed')!=='true'));draw()}
async function load(k,p,url){
 const n=++ticket;ready=false;let im=new Image();im.src=url||p?.upload||sources[k]
 try{await im.decode()}catch{if(n===ticket){ready=!!baseImage;note('Не удалось открыть изображение')}return}
 if(n!==ticket)return
 if(im.width*im.height>16000000||Math.max(im.width,im.height)>8192){ready=!!baseImage;return note('До 16 Мп и 8192 пикселей по стороне')}
 if(baseImage&&!p&&id!==k){
  perCard.set(activeKey+'|'+id,{...edits(),upload:id==='upload'?sources.upload:'',colors,power:power.value,theme:theme.value,pos:pos.value,mode})
 }
 if(!p&&!url){p=perCard.get(activeKey+'|'+k);if(p&&mode===1)p={...p,mode:1,theme:theme.value,pos:pos.value}}
 originalScene.setAttribute('aria-pressed','false');if(suggested(k))sources[k]=im.src
 if(url)perCard.delete(activeKey+'|upload')
 if(k==='upload'||custom(k))sources[k]=im.src
 id=k;baseImage=im;ready=true;controls()
 card.width=im.width;card.height=im.height;prepareSource()
 if(!p){resetParts();power.value=0;colors=palettes[0].slice(1)}
 if(p){if(p.mode===1&&typeof p.marketTags==='boolean')tags.setAttribute('aria-pressed',String(p.marketTags));if(p.mode===1&&typeof p.marketDark==='boolean'){marketDark=p.marketDark;localStorage.setItem('via-market-theme',marketDark?'dark':'light')}resetParts(p);colors=p.colors;power.value=p.power;setTheme(p.theme,p.pos);view(p.mode)}
 else if(mode===2)view(0)
 assets();sync();await draw()
}
function sync(){
 $('colors').innerHTML=colors.map((c,i)=>'<label><input type=color value="'+c+'">'+['Верх градиента','Низ градиента','Подсветка'][i]+'<input aria-label="HEX '+(i+1)+'" class=hex value="'+c.toUpperCase()+'"></label>').join('')
 all('#colors label').forEach((l,i)=>{let [a,b]=l.querySelectorAll('input');a.oninput=()=>{b.value=a.value.toUpperCase();change(i,a.value)};b.onchange=()=>{if(/^#?[a-f0-9]{6}$/i.test(b.value)){a.value='#'+b.value.replace('#','');change(i,a.value)}b.value=a.value.toUpperCase()}})
}
function change(i,c){colors=colors.slice();colors[i]=c;if(+power.value===0)power.value=90;schedule()}
function schedule(){clearTimeout(delay);$('pct').textContent=power.value+'%';delay=setTimeout(draw,40)}
function preset(p){colors=p.slice(1);power.value=90;sync();if(mode===2)view(0);draw()}
palettes.forEach(p=>{let b=document.createElement('button');b.innerHTML=sw(p.slice(1))+p[0];b.onclick=()=>engine.value==='steam'?preset(p):layerPalette(p);$('presets').append(b)})
$('random').onclick=()=>{
 const pool=palettes.filter(p=>p.slice(1).join()!==colors.join())
 preset(pool[Math.floor(Math.random()*pool.length)])
}
async function draw(){
 clearTimeout(delay)
 if(mode===1&&(!ready||originalScene.getAttribute('aria-pressed')==='true')){
  $('save').disabled=true
  await compose(scene,card,theme.value,0,marketDark)
  note('Оригинальная выдача · '+theme.value)
  return
 }
 if(!ready)return
 $('save').disabled=mode===2
 const free=engine.value==='layers',hasParts=Object.keys(parts).length>0
 if(free)renderLayers()
 else{
 ctx.putImageData(raw,0,0)
 if(+power.value||hasParts){
  const pixels=ctx.getImageData(0,0,card.width,card.height)
  const original=hasParts?new ImageData(pixels.data.slice(),card.width,card.height):null
  if(+power.value)tint(pixels,colors,power.value/100,id)
  if(hasParts)partsTint(pixels,original,parts,id)
  ctx.putImageData(pixels,0,0)
 }
 paint()
 }
 overlay()
 $('pct').textContent=power.value+'%'
 const applied=free?layers.find(l=>l.visible&&l.strength&&l.gradient&&l.ops.some(o=>o.tool==='auto'))?.gradient:colors
 let idx=palettes.findIndex(p=>p.slice(1).join()===applied?.join())
 all('#presets button').forEach((b,i)=>b.classList.toggle('chosen',(free||+power.value>0)&&i===idx))
 $('caption').textContent=(id.startsWith('На согласование ')?'На согласование':id.startsWith('Дизайн ')?'Вариант дизайнера':custom(id)?localNames.get(id)||'Заготовка':id==='upload'?'Свой':id.startsWith('ИИ K ')?'По эталону':id.startsWith('ИИ J ')?'PUBG · Правки':id.startsWith('ИИ I ')? 'Мягкий свет':id.startsWith('ИИ H ')?'Вариант 2':id.startsWith('ИИ E ')?'Новая серия':id.startsWith('ИИ D ')?'Серия D':id.startsWith('ИИ C ')?'Серия C':id)+' · '+(free?current().name:(+power.value?(palettes[idx]?.[0]||'Своя палитра'):hasParts||strokes.length?'Свои цвета':'Без коррекции'))
 if(mode===1)await compose(scene,card,theme.value,+pos.value,marketDark,tagsEnabled(),2)
 let el=mode===1?scene:card;$('size').textContent=el.width+' × '+el.height+' px'
 note(mode===1?'Тестовый монтаж. Цены и подписи относятся к исходной выдаче.':mode===2?'Нажмите вариант для восстановления его настроек.':free?'Выделение по исходным пикселям. Маска не попадёт в PNG.':'Настройки Steam рассчитаны на шаблон O10.')
}
function controls(){
 $('stage').hidden=$('previewTools').hidden=!ready||mode!==0
 $('empty').hidden=ready||mode!==0
 card.hidden=!ready||mode!==0
 scene.hidden=mode!==1;tags.disabled=!ready;originalScene.disabled=pos.disabled=!ready
 $('export').disabled=$('save').disabled=!ready||mode===2
 $('saveJson').disabled=!ready
 all('nav button')[1].disabled=false
 all('nav button')[1].title=queryFor(activeRow)
}
function view(m){if(m){painting=false;brushState()}mode=m;all('nav button').forEach((b,j)=>b.classList.toggle('active',j===m));card.hidden=m!==0;scene.hidden=m!==1;$('tools').hidden=m!==1;$('compare').hidden=m!==2;$('export').disabled=m===2;$('save').disabled=m===2;if(m===2)library();controls();draw()}
all('nav button').forEach((b,i)=>b.onclick=()=>view(i))
theme.onchange=()=>{slots();draw()};pos.onchange=draw;power.oninput=schedule
$('undo').onclick=()=>{resetParts();power.value=0;colors=palettes[0].slice(1);sync();if(mode===2)view(0);draw()}
const custom=k=>k?.startsWith('local-')
const localNames=new Map()
const localDB=new Promise((ok,no)=>{
 const r=indexedDB.open('via-card-files',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('files',{keyPath:'key'}).createIndex('region','region')
 r.onsuccess=()=>ok(r.result);r.onerror=no
})
async function fileStore(method,arg){
 const d=await localDB
 return new Promise((ok,no)=>{
  const t=d.transaction('files',method==='getAll'?'readonly':'readwrite'),store=t.objectStore('files')
  const req=method==='getAll'?store.index('region').getAll(arg):store[method](arg)
  t.oncomplete=()=>ok(req.result);t.onabort=()=>no(t.error)
 })
}
async function restoreFiles(region,target){
 try{
  const rows=await fileStore('getAll',region)
  if(target!==sources||!rows.length)return
  for(const r of rows.sort((a,b)=>a.time-b.time)){sources[r.key]=r.url;localNames.set(r.key,r.name)}
  assets()
  if(!baseImage&&!ready&&!drafts.has(region)&&!currentPins().length)load(rows[0].key)
 }catch{note('Не удалось открыть локальное хранилище')}
}
async function addFiles(files){
 const region=activeKey,valid=[],errors=[]
 for(const file of files){
  try{
   if(!file.url&&!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('формат')
   const url=file.url||await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})
   const im=new Image();im.src=url;await im.decode()
   if(im.width*im.height>16000000||Math.max(im.width,im.height)>8192)throw Error('размер')
   const key='local-'+crypto.randomUUID(),name=file.name.replace(/\.(png|jpe?g|webp)$/i,'')
   try{await fileStore('put',{key,region,name,url,time:Date.now()})}catch{throw Error('проверьте место в браузере')}
   valid.push(key)
   if(region===activeKey){sources[key]=url;localNames.set(key,name)}
  }catch(e){errors.push(file.name+' ('+(e.name==='Error'?e.message:'ошибка чтения')+')')}
 }
 if(region!==activeKey)return
 assets()
 if(valid.length){await load(valid[0]);$('assets').querySelector('.chosen')?.scrollIntoView({block:'nearest'})}
 note('Добавлено '+valid.length+' из '+files.length+(errors.length?' · '+errors.join(', '):''))
}
$('file').onchange=e=>{const files=[...e.target.files];e.target.value='';if(files.length)addFiles(files)}
async function removeFile(k){
 if(!confirm('Убрать «'+localNames.get(k)+'» из карточек этого региона?'))return
 const region=activeKey
 try{await fileStore('delete',k)}catch{return note('Не удалось убрать заготовку')}
 perCard.delete(region+'|'+k)
 if(drafts.get(region)?.id===k)drafts.delete(region)
 if(region!==activeKey)return
 delete sources[k];localNames.delete(k)
 if(id===k){ready=false;choose()}else assets()
}

function library(){
 for(let name of ['pins','compare']){
 let host=$(name);host.replaceChildren()
 if(!currentPins().length)host.textContent='Закрепите варианты для сравнения.'
 currentPins().forEach(p=>{
 let wrap=document.createElement('div'),b=document.createElement('button'),img=new Image();img.src=name==='compare'?p.large:p.thumb;b.append(img);b.insertAdjacentHTML('beforeend',sw(p.engine==='layers'?p.layers.map(l=>l.color):p.colors));b.append(p.title);b.onclick=()=>load(p.id,p);wrap.append(b)
 if(name==='pins'){let x=document.createElement('button');x.className='remove';x.textContent='×';x.title='Открепить';x.onclick=()=>{pins.splice(pins.indexOf(p),1);persist();library()};wrap.append(x)}
 host.append(wrap)
 })}$('count').textContent=currentPins().length
}
function preview(el,w){let c=document.createElement('canvas');c.width=w;c.height=Math.round(w*el.height/el.width);c.getContext('2d').drawImage(el,0,0,w,c.height);return c.toDataURL('image/jpeg',.93)}
$('save').onclick=async()=>{if(!ready)return;await draw();pins.unshift({...edits(),regionKey:activeKey,renderVersion:7,marketTags:tagsEnabled(),marketDark,id,colors,power:power.value,theme:theme.value,pos:pos.value,mode,upload:custom(id)||id==='upload'||suggested(id)?sources[id]:'',title:$('caption').textContent+' '+(engine.value==='layers'?current().strength:power.value)+'%'+(mode?' · '+theme.selectedOptions[0].text+' №'+pos.value+(marketDark&&theme.value!=='archive'?' · Тёмная':''):''),thumb:preview(card,160),large:preview(mode?scene:card,mode?1000:500)});library();persist();note('Закреплено в этом браузере')}
$('export').onclick=async()=>{if(!ready)return;await draw();(mode?scene:card).toBlob(blob=>{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=activeKey.replaceAll('|','_')+'_'+id+'_'+colors[0].slice(1)+(mode?'_test_'+theme.value+pos.value+(marketDark?'_dark':''):'')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})}
for(let el of [scene])el.onclick=()=>painting?null:document.fullscreenElement?document.exitFullscreen():el.requestFullscreen()
const catalog=JSON.parse($('catalog').textContent)
const steamCards=sources, defaultKey='Steam|Бразилия|BRL'
const rowKey=r=>[r.brand,r.region,r.currency].join('|')
const choices=new Map(catalog.rows.map(r=>[rowKey(r),r]))
const brand=$('brand'),region=$('region'),drafts=new Map()
let activeKey='',activeRow
for(const name of new Set(catalog.rows.map(r=>r.brand)))brand.add(new Option(name,name))
function regions(selected){
 region.replaceChildren()
 for(const row of catalog.rows.filter(r=>r.brand===brand.value))
  region.add(new Option(row.region+' · '+row.currency,rowKey(row)))
 if(selected)region.value=selected
}
function currentPins(){return pins.filter(p=>(p.regionKey||defaultKey)===activeKey)}
function choose(){
 const keepMarket=mode===1
 if(activeKey&&ready)drafts.set(activeKey,{...edits(),id,colors,power:power.value,upload:custom(id)||id==='upload'||suggested(id)?sources[id]:'',theme:theme.value,pos:pos.value,mode})
 activeKey=region.value;activeRow=choices.get(activeKey);setupScene()
 localStorage.setItem('via-region',activeKey)
 const {brand:name,region:area,currency,count,values}=activeRow
 $('stats').textContent=currency+' · Номиналы ('+count+')'
 $('denoms').textContent=values
 $('info').open=false
 const draft=drafts.get(activeKey)
 sources=activeKey===defaultKey?{...steamCards}:catalog.approved[activeKey]?{[currency==='HKD'?'80 HKD':'100 Robux']:catalog.approved[activeKey]}:{}
 restoreFiles(activeKey,sources)
 if(draft?.id==='upload')sources.upload=draft.upload
 else if(perCard.get(activeKey+'|upload')?.upload)sources.upload=perCard.get(activeKey+'|upload').upload
 ++ticket;ready=false;baseImage=null
 resetParts();power.value=0;colors=palettes[0].slice(1);sync();$('pct').textContent='0%'
 all('#presets button').forEach(b=>b.classList.remove('chosen'))
 const k=draft?.id||Object.keys(sources)[0]
 $('missing').textContent=name+' · '+area
 $('caption').textContent=name+' · '+area+' · '+currency
 $('size').textContent='';note('')
 card.width=scene.width=0
 assets();view(keepMarket?1:0);library();document.dispatchEvent(new Event('via-region'))
 if(k)load(k,draft&&keepMarket?{...draft,mode:1}:draft);else if(currentPins().length){const saved=currentPins()[0];load(saved.id,saved)}
}
brand.onchange=()=>{regions();choose()}
region.onchange=choose
const stored=localStorage.getItem('via-region')
const start=choices.has(stored)?stored:defaultKey
brand.value=choices.get(start).brand;regions(start)
const labels={sky:'Фон шапки',lightning:'Молнии вверху',steam:'Надпись STEAM',sub:'Код пополнения',outlines:'Обводки плашек',badges:'Фон плашек',via:'Текст VIA.GAMES',country:'Название региона',currency:'Валюта',beam:'Диагональные лучи',product:'Подарочная карта',emblem:'Объёмный знак Steam',floor:'Поверхность внизу',delivery:'Фон доставки',shipping:'Надпись доставки'}
let parts={},strokes=[],painting=false,stroke=null
const part=$('part'),tone=$('tone'),opacity=$('opacity')
for(const [key,label] of Object.entries(labels))part.add(new Option(label,key))
function edits(){return {...layerData(),parts:structuredClone(parts),strokes:structuredClone(strokes)}}
function resetParts(state){
 layerInit(state)
 parts=structuredClone(state?.parts||{});delete parts.logo;strokes=structuredClone(state?.strokes||[])
 painting=false;stroke=null;brushState();partSync()
}
function partSync(){
 const setting=parts[part.value]
 tone.value=setting?.color||'#6936dc';$('toneHex').value=tone.value.toUpperCase()
 opacity.value=setting?.amount||0;$('level').textContent=opacity.value+'%'
 for(const option of part.options)option.textContent=labels[option.value]+(parts[option.value]?' •':'')
}
function adjust(colorChange){
 if(colorChange&&!+opacity.value)opacity.value=85
 if(+opacity.value)parts[part.value]={color:tone.value,amount:+opacity.value}
 else delete parts[part.value]
 partSync();schedule()
}
part.onchange=partSync;tone.oninput=()=>adjust(true);opacity.oninput=()=>adjust(false)
$('toneHex').onchange=e=>{if(/^#?[a-f0-9]{6}$/i.test(e.target.value)){tone.value='#'+e.target.value.replace('#','');adjust(true)}else partSync()}
$('clearPart').onclick=()=>{delete parts[part.value];partSync();draw()}
function brushState(){
 $('brush').classList.toggle('active',painting);card.classList.toggle('painting',painting)
 $('brush').textContent=painting?'Закончить':'Кисть'
 $('backStroke').disabled=!strokes.length
}
$('brush').onclick=()=>{if(!ready)return;view(0);painting=!painting;brushState()}
$('backStroke').onclick=()=>{strokes.pop();brushState();draw()}
function pathLine(c,s){
 c.lineCap='round';c.lineJoin='round';c.lineWidth=s.size*c.canvas.width/300
 c.strokeStyle=s.color;c.beginPath()
 for(let i=0;i<s.pts.length;i+=2)c.lineTo(s.pts[i]*c.canvas.width,s.pts[i+1]*c.canvas.height)
 c.stroke()
}
function paint(){
 if(!strokes.length)return
 ctx.save();ctx.globalCompositeOperation='color'
 for(const s of strokes){ctx.globalAlpha=s.amount/100;pathLine(ctx,s)}
 ctx.restore()
}
function point(e){
 const box=card.getBoundingClientRect()
 stroke.pts.push(...[(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height].map(n=>Math.round(n*10000)/10000))
}
card.onpointerdown=e=>{
 if(!painting||stroke||!ready)return
 card.setPointerCapture(e.pointerId)
 stroke={color:$('ink').value,size:+$('radius').value,amount:100,pts:[]};point(e);point(e);stroke.pts[2]+=.0001;pathLine(ctx,stroke)
}
card.onpointermove=e=>{if(!stroke)return;point(e);pathLine(ctx,{...stroke,pts:stroke.pts.slice(-4)})}
card.onlostpointercapture=()=>{if(stroke){strokes.push(stroke);stroke=null;brushState();draw()}}
function validEdits(v){
 const valid=x=>x&&/^#[a-f0-9]{6}$/i.test(x.color)&&Number.isFinite(x.amount)&&x.amount>=0&&x.amount<=100
 return Object.entries(v.parts||{}).every(([key,x])=>(key==='logo'||Object.hasOwn(labels,key))&&valid(x))&&Array.isArray(v.strokes||[])&&(v.strokes||[]).every(x=>valid(x)&&Number.isFinite(x.size)&&x.size>=1&&x.size<=80&&Array.isArray(x.pts)&&x.pts.length%2===0&&x.pts.every(Number.isFinite))
}

// The stored recipe contains normalized samples and strokes. Raster masks live only in memory.
const engine=$('engine'),method=$('method'),range=$('range'),maskView=$('maskView')
let layers=[],selected=0,raw=null,gesture=null,historyBack=[],historyNext=[],serial=0
const isBrand=l=>l.ops.some(o=>o.tool==='brand')
const regionCards={"2":["#23f03c",[85,206,191,346],[209,285,235,330]],"3":["#23f03c",[33,215,420,312],[170,319,190,349]],"4":["#23f03c",[69,213,242,339],[258,283,280,317]],"5":["#23f03c",[104,210,171,346],[192,284,216,322]],"6":["#23f03c",[42,213,242,339],[258,283,280,317]],"7":["#23f03c",[62,215,391,312],[158,319,178,349]],"8":["#23f03c",[85,208,190,346],[211,284,235,322]],"9":["#23f03c",[30,214,423,311],[169,318,189,348]],"10":["#23f03c",[73,215,380,312],[174,319,194,349]],"11":["#23f03c",[102,210,168,346],[189,284,214,322]],"12":["#23f03c",[85,208,190,346],[211,284,235,322]],"13":["#23f03c",[42,213,242,339],[258,283,280,317]],"14":["#23f03c",[85,208,190,346],[211,284,235,322]],"15":["#23f03c",[42,213,242,339],[258,283,280,317]],"16":["#23f03c",[85,206,191,346],[209,285,235,330]],"17":["#23f03c",[104,210,171,346],[192,284,216,322]],"18":["#23f03c",[42,213,242,339],[258,283,280,317]],"19":["#23f03c",[42,213,242,339],[258,283,280,317]],"20":["#23f03c",[42,213,242,339],[258,283,280,317]],"21":["#23f03c",[54,213,241,339],[252,286,276,327]],"22":["#23f03c",[104,210,171,346],[192,284,216,322]],"24":["#00ee96",[86,208,189,346],[210,284,235,322]],"25":["#00ee96",[85,208,190,346],[211,284,235,322]],"27":["#00ee96",[86,208,189,346],[210,284,235,322]],"28":["#00ee96",[86,208,189,346],[210,284,235,322]],"29":["#00ee96",[46,213,246,339],[258,283,280,317]],"30":["#00ee96",[27,213,259,339],[271,283,293,317]],"31":["#00ee96",[86,208,189,346],[210,284,235,322]],"32":["#00ee96",[86,208,189,346],[210,284,235,322]],"33":["#00ee96",[86,208,189,346],[210,284,235,322]],"34":["#00ee96",[73,213,246,339],[258,283,280,317]],"35":["#00ee96",[89,213,246,337],[258,283,280,317]],"36":["#00ee96",[46,213,246,339],[258,283,280,317]],"37":["#00ee96",[86,208,189,346],[210,284,235,322]],"38":["#00ee96",[46,213,246,339],[258,283,280,317]],"39":["#00ee96",[46,213,246,339],[258,283,280,317]],"40":["#00ee96",[46,213,246,339],[258,283,280,317]],"41":["#00ee96",[86,208,189,346],[210,284,235,322]],"42":["#00ee96",[46,213,246,339],[258,283,280,317]],"43":["#00ee96",[86,208,189,346],[210,284,235,322]],"44":["#00ee96",[73,213,246,339],[258,283,280,317]],"45":["#00ee96",[86,208,189,346],[210,284,235,322]],"46":["#00ee96",[86,208,189,346],[210,284,235,322]],"47":["#00ee96",[86,208,189,346],[210,284,235,322]],"48":["#00ee96",[46,213,246,339],[258,283,280,317]],"49":["#00ee96",[14,216,297,335],[306,286,328,324]],"50":["#c0f000",[75,217,248,343],[258,283,280,317]],"51":["#c0f000",[85,212,190,350],[211,284,235,322]],"52":["#c0f000",[75,217,248,343],[258,283,280,317]],"53":["#c0f000",[75,217,248,343],[258,283,280,317]],"54":["#c0f000",[75,217,248,343],[258,283,280,317]],"55":["#c0f000",[75,217,248,343],[258,283,280,317]],"56":["#c0f000",[68,219,385,316],[169,323,188,353]],"57":["#c0f000",[85,212,190,350],[211,284,235,322]],"58":["#c0f000",[0,199,279,353],[258,283,278,317]],"59":["#c0f000",[29,217,261,343],[271,283,293,317]],"60":["#c0f000",[30,219,423,302],[161,309,180,339]],"61":["#c0f000",[75,217,248,343],[258,283,280,317]],"62":["#c0f000",[75,217,248,343],[258,283,280,317]],"63":["#c0f000",[75,217,248,343],[258,283,280,317]],"64":["#c0f000",[75,217,248,343],[258,283,280,317]],"65":["#c0f000",[85,212,190,350],[211,284,235,322]],"66":["#c0f000",[85,212,190,350],[211,284,235,322]],"67":["#c0f000",[75,217,248,343],[258,283,280,317]],"68":["#c0f000",[75,217,248,343],[258,283,280,317]],"69":["#c0f000",[48,217,248,343],[258,283,280,317]],"70":["#c0f000",[75,217,248,343],[258,283,280,317]],"71":["#c0f000",[68,217,228,343],[239,290,263,331]],"72":["#c0f000",[29,217,261,343],[271,283,293,317]],"73":["#c0f000",[85,212,190,350],[211,284,235,322]],"74":["#c0f000",[85,212,190,350],[211,284,235,322]],"75":["#c0f000",[48,217,248,343],[258,283,280,317]],"76":["#c0f000",[48,217,248,343],[258,283,280,317]],"77":["#c0f000",[61,217,234,343],[246,290,270,331]],"78":["#c0f000",[91,217,248,341],[258,283,280,317]],"79":["#c0f000",[75,217,248,343],[258,283,280,317]],"80":["#c0f000",[104,214,171,350],[192,284,216,322]],"81":["#c0f000",[14,220,297,339],[306,290,328,328]],"82":["#c0f000",[19,220,292,340],[300,290,322,328]],"83":["#c0f000",[75,217,248,343],[258,283,280,317]],"84":["#c0f000",[85,212,190,350],[211,284,235,322]],"85":["#c0f000",[75,217,248,343],[258,283,280,317]],"86":["#c0f000",[14,220,297,339],[306,290,328,328]],"87":["#c0f000",[75,217,248,343],[258,283,280,317]],"88":["#c0f000",[29,217,261,343],[271,283,293,317]],"89":["#c0f000",[89,219,364,316],[167,323,186,353]],"91":["#0a96ff",[104,219,171,355],[192,301,216,339]],"92":["#0a96ff",[104,219,171,355],[192,301,216,339]],"93":["#0a96ff",[67,222,240,348],[250,299,272,333]],"94":["#0a96ff",[67,222,240,348],[250,299,272,333]],"95":["#0a96ff",[104,219,171,355],[192,301,216,339]],"96":["#0a96ff",[104,219,171,355],[192,301,216,339]],"97":["#0a96ff",[40,222,240,348],[250,299,272,333]],"98":["#0a96ff",[104,219,171,355],[192,301,216,339]],"99":["#0a96ff",[67,222,240,348],[250,299,272,333]],"100":["#0a96ff",[85,217,190,355],[211,301,235,339]],"101":["#0a96ff",[61,222,234,348],[246,295,270,336]],"102":["#0a96ff",[104,219,171,355],[192,301,216,339]],"103":["#0a96ff",[104,219,171,355],[192,301,216,339]],"104":["#0a96ff",[104,219,171,355],[192,301,216,339]],"105":["#0a96ff",[67,222,240,348],[250,299,272,333]],"106":["#0a96ff",[21,222,253,348],[263,299,285,333]],"108":["#0a96ff",[50,210,236,336],[246,283,268,317]],"109":["#0a96ff",[61,210,234,336],[246,283,270,324]],"110":["#0a96ff",[63,210,236,336],[246,283,268,317]],"111":["#0a96ff",[63,210,236,336],[246,283,268,317]],"112":["#0a96ff",[30,212,423,305],[160,313,179,343]],"113":["#0a96ff",[79,210,236,334],[246,283,268,317]],"114":["#0a96ff",[36,210,236,336],[246,283,268,317]],"115":["#0a96ff",[36,210,236,336],[246,283,268,317]],"116":["#0a96ff",[36,210,236,336],[246,283,268,317]],"117":["#0a96ff",[46,210,249,336],[260,283,284,324]],"118":["#0a96ff",[36,210,236,336],[246,283,268,317]],"119":["#0a96ff",[51,214,236,350],[246,283,268,317]],"120":["#0a96ff",[63,210,236,336],[246,283,268,317]],"123":["#96eb00",[79,210,236,334],[246,283,268,317]],"124":["#96eb00",[47,210,249,336],[260,283,284,324]],"125":["#96eb00",[79,210,236,334],[246,283,268,317]],"126":["#96eb00",[79,210,236,334],[246,283,268,317]],"127":["#96eb00",[29,213,282,333],[290,283,313,321]],"128":["#96eb00",[79,210,236,334],[246,283,268,317]],"129":["#96eb00",[79,210,236,334],[246,283,268,317]],"130":["#96eb00",[22,218,289,349],[297,283,320,321]],"131":["#96eb00",[79,210,236,334],[246,283,268,317]],"132":["#96eb00",[63,210,236,336],[246,283,268,317]],"133":["#96eb00",[29,213,282,333],[290,283,313,321]],"134":["#96eb00",[79,210,236,334],[246,283,268,317]],"135":["#96eb00",[43,210,236,336],[246,283,268,317]],"136":["#96eb00",[79,210,236,334],[246,283,268,317]],"137":["#96eb00",[85,205,190,343],[211,285,235,323]],"138":["#96eb00",[22,218,289,349],[297,283,320,321]],"139":["#96eb00",[46,210,249,336],[260,283,284,324]],"140":["#96eb00",[14,213,297,332],[306,283,328,321]],"142":["#0a96ff",[56,244,242,368],[258,314,280,348]],"143":["#0a96ff",[56,244,242,370],[258,314,280,348]],"144":["#0a96ff",[56,244,242,370],[258,314,280,348]],"145":["#0a96ff",[30,246,423,339],[170,347,190,377]],"146":["#0a96ff",[23,244,255,370],[271,314,293,348]],"147":["#0a96ff",[42,244,242,370],[258,314,280,348]],"148":["#0a96ff",[29,247,282,367],[290,317,313,355]],"149":["#0a96ff",[85,244,242,368],[258,314,280,348]],"150":["#0a96ff",[64,244,242,368],[258,314,280,348]],"151":["#0a96ff",[42,244,242,370],[258,314,280,348]],"152":["#ac28fa",[86,200,279,359],[245,283,265,317]],"153":["#ac28fa",[66,210,229,336],[240,283,264,324]],"154":["#ac28fa",[85,203,191,343],[209,282,235,327]],"155":["#ac28fa",[42,215,253,353],[265,283,289,324]],"156":["#ac28fa",[85,203,191,343],[209,282,235,327]],"157":["#ac28fa",[35,213,276,333],[284,283,306,321]],"158":["#00e8cd",[23,213,287,333],[296,283,318,321]],"159":["#00e8cd",[57,210,238,336],[250,283,274,324]],"160":["#00e8cd",[27,213,284,333],[293,283,315,321]],"161":["#ffa000",[54,200,280,357],[245,283,265,317]],"162":["#ffa000",[46,210,249,336],[260,283,284,324]],"163":["#ffa000",[29,213,282,333],[290,283,313,321]],"164":["#ffa000",[85,203,191,343],[209,282,235,327]],"165":["#0a96ff",[42,210,171,336],[182,278,206,319]],"166":["#0a96ff",[61,210,234,336],[246,283,270,324]],"167":["#23f03c",[14,216,253,330],[260,279,284,321]],"168":["#c83cff",[26,218,285,327],[293,283,316,321]]}
function psnLayout(key){
 const own=/^ИИ K (\d+)$/.exec(key)
 if(own&&regionCards[own[1]]){const [color,box,bolt]=regionCards[own[1]];return {color,box,bolt}}
 const m=/^ИИ ([FGHIJ]) (\d+)$/.exec(key)
 if(!m)return null
 const i=+m[2],long=i===26
 return {color:({107:'#2441e5',152:'#8821da',158:'#00aa93',161:'#e28910',165:m[1]==='F'?'#e30091':'#7cc4ff',166:'#0367ec',167:'#0bbb54',168:'#8c23ef',1:'#55e900',26:'#00c780',23:'#3fe9a4',58:'#dfff05',90:m[1]==='F'?'#ad31fb':'#00bdba',121:'#00aeff',122:m[1]==='F'?'#08bdda':'#ff8141',141:m[1]==='F'?'#efa637':'#3096ff'})[i]||'#73eaff',box:m[1]==='J'?[10,202,238,345]:i===23?[60,204,158,342]:[107,152,158,161,165,166,167,168].includes(i)?[27,206,236,335]:long?[38,201,413,291]:[27,206,250,335],bolt:m[1]==='J'&&i!==166?[260,281,283,317]:i===23?(['H','I'].includes(m[1])?[193,277,223,324]:[176,300,198,332]):[107,152,158,161,165,166,167,168].includes(i)?[244,281,268,317]:long?[214,298,237,333]:[257,281,279,316]}
}
const designLayout=key=>psnLayout(key)||series16[key.split('ИИ E ')[1]]||series15[key.split('ИИ D ')[1]]||series8[key.split('ИИ C ')[1]]
function brandLayer(stack){
 const base=stack.find(l=>l.ops.some(o=>o.tool==='auto')&&l.gradient)
 return {name:'Логотип и бренд',color:base?.color||'#ced9ed',strength:base?.strength||0,gradient:base?.gradient?.slice(),blend:'tone',visible:true,ops:[{tool:'brand',range:1,pts:[0,0]}]}
}
const isAccent=l=>l.ops.some(o=>o.tool==='accent')
const maskCache=new WeakMap(), current=()=>layers[selected]
function layerNew(){return {name:'Слой '+(++serial),color:'#9660ff',strength:80,blend:'tone',visible:true,ops:[]}}
function layerData(){return {renderVersion:7,layers:structuredClone(layers),selected,engine:engine.value}}
function remember(){historyBack.push(layerData());if(historyBack.length>30)historyBack.shift();historyNext=[]}
function travel(from,to){if(!from.length)return;to.push(layerData());const v=from.pop();layers=v.layers;selected=v.selected;layerUI();draw()}
function layerInit(state){
 const saved=structuredClone(state?.layers||[]),focus=saved[state?.selected]
 const layout=designLayout(id)
 const compatible=activeKey===defaultKey&&Object.hasOwn(steamCards,id)
 const standard=(name,tool,color,visible=true)=>{
  const i=saved.findIndex(l=>l.role===tool||l.ops.some(o=>o.tool===tool))
  if(i>=0)return saved.splice(i,1)[0]
  return {name,color,role:tool,strength:0,blend:'tone',visible,ops:[{tool,range:1,pts:[0,0]}]}
 }
 const accent=layout?.color||(id==='80 HKD'?'#cdf704':id==='100 Robux'?'#66d8ef':'#c466ff')
 const base=standard('Основной цвет','auto',sourceHue)
 const linked=standard('VIA + номинал + ⚡','accent',accent)
 const brand=standard('Логотип и бренд','brand','#ced9ed',false)
 layers=[base,linked,brand,...saved]
 serial=layers.length;selected=focus?layers.indexOf(focus):1
 historyBack=[];historyNext=[];gesture=null
 engine.options[1].disabled=!compatible
 engine.value=compatible&&(state?.engine==='steam'||(state&&!state.engine))?'steam':'layers'
 $('seeMask').checked=false;layerUI()
}
function layerUI(){
 const free=engine.value==='layers'
 $('mixAll').textContent=free?'⤨ Перекрасить все слои':'⤨ Палитра и детали'
 $('layers').hidden=!free;$('steamPanel').hidden=free
 $('presets').classList.toggle('individual',free)
 card.classList.toggle('selecting',free)
 if(free){painting=false;brushState()}
 const l=current(),list=$('layerList');list.replaceChildren()
 layers.forEach((x,j)=>{
  const row=document.createElement('div'),b=document.createElement('button'),toggle=document.createElement('button')
  b.className=j===selected?'chosen':'';const i=document.createElement('i');i.style.background=x.color
  b.append(i,x.name||'Без имени');b.onclick=()=>{selected=j;layerUI();draw()}
  toggle.textContent=x.visible?'Вкл':'Выкл';toggle.onclick=()=>{remember();x.visible=!x.visible
   if(x.visible&&isBrand(x)&&!x.strength){
    const base=layers.find(l=>l.ops.some(o=>o.tool==='auto'))
    x.strength=100
    if(base?.gradient){x.gradient=base.gradient.slice();x.color=base.color}
   }
   layerUI();draw()}
  row.append(b,toggle);list.append(row)
 })
 $('layerName').value=l.name;$('layerColor').value=l.color;$('layerHex').value=l.color.toUpperCase()
 $('strength').value=l.strength;$('strengthVal').value=l.strength+'%';$('blend').value=l.blend
 $('stepBack').disabled=!historyBack.length;$('stepNext').disabled=!historyNext.length
 $('clearMask').disabled=!l.ops.length;$('removeLayer').disabled=layers.length===1
 $('tip').textContent=['Кликайте по карточке, чтобы добавить соседние пиксели похожего цвета.','Клик добавит похожий цвет по всей карточке.','Закрасьте нужную область на карточке.','Проведите по маске, чтобы убрать лишнее.'][method.selectedIndex]
 if(!l.ops.length)$('tip').textContent='Слой пуст. Выделите деталь на карточке, чтобы увидеть выбранный цвет.'
 if(l.ops.some(o=>o.tool==='auto'))$('tip').textContent='Основной оттенок выделен автоматически. Сочетание меняет тени, средние тона и свет. Для отдельной детали добавьте слой.'
 if(isBrand(l))$('tip').textContent='Цвет названия и знака бренда. Выберите «Сплошной цвет» для ровной заливки без градиента.'
 if(isAccent(l))$('tip').textContent='Знак VIA, цифры и молния доставки меняют цвет вместе. Для других деталей добавьте слой.'
 $('rangeTitle').textContent=method.selectedIndex<2?'Допуск':'Размер кисти'
 $('rangeVal').value=range.value
}
let sourceHue='#9660ff'
function prepareSource(){
 ctx.clearRect(0,0,card.width,card.height);ctx.drawImage(baseImage,0,0)
 raw=ctx.getImageData(0,0,card.width,card.height)
 const freq=new Map(),p=raw.data
 for(let i=0;i<p.length;i+=4*13){
 if(p[i+3]<128)continue
 let key=(p[i]>>5)*64+(p[i+1]>>5)*8+(p[i+2]>>5)
 let v=freq.get(key)||[0,0,0,0];for(let c=0;c<3;c++)v[c]+=p[i+c];v[3]++;freq.set(key,v)
 }
 const hue=[...freq.values()].find(v=>Math.max(...v.slice(0,3))-Math.min(...v.slice(0,3))>v[3]*48)
 sourceHue=hue?'#'+hue.slice(0,3).map(n=>Math.round(n/hue[3]).toString(16).padStart(2,'0')).join(''):'#9660ff'
 $('samples').replaceChildren()
 for(let v of [...freq.values()].sort((a,b)=>b[3]-a[3]).slice(0,8)){
 const color='#'+v.slice(0,3).map(n=>Math.round(n/v[3]).toString(16).padStart(2,'0')).join('')
 let b=document.createElement('button');b.style.background=color;b.title=color;b.onclick=()=>setLayerColor(color);$('samples').append(b)
 }
}
const flagMap={"xs":[471.28,444.46,457.5,464.82,496.23,499.22,449.29,510.75,471.05,507.61,501.57,444.46,454.35,512.99,462.81,444.46,473.86,478.13,465.05,444.46,444.46,486.89,459.33,483.37,462.72,471.28,444.46,470.94,500.31,499.22,465.33,455.09,472.88,495.56,445.56,454.35,444.46,470.72,512.99,462.81,450.3,444.46,505.04,494.2,445.23,476.84,453.3,481.88,467.79,459.33,483.37,460.42,486.43,462.72,444.46,485.24,470.94,464.82,500.31,449.29,465.33,455.09,472.88,492.85,510.75,501.57,484.51,445.56,444.46,444.46,444.46,470.72,512.99,497.08,462.81,474.78,444.46,473.86,444.46,505.04,478.13,494.2,445.23,476.84,470.51,488.15,453.3,481.88,467.79,459.33,444.46,470.94,482.12,499.22,455.09,472.88,454.35,444.46,512.99,462.81,444.46,505.04,494.2,476.84,481.88,467.79,459.33,471.28,444.46,470.94,496.23,449.29,492.85,444.46,512.99,462.81,444.46,473.86,505.04,476.84,444.46,483.37,462.72,471.28,444.46,470.94,464.82,496.23,465.33,455.09,472.88,492.85,454.35,444.46,462.81,450.3,505.04,476.84,453.3,467.79,459.33,471.28,444.46,496.23,471.05,512.99,462.81,444.46,505.04,494.2,453.3,459.33,471.28,444.46,496.23,505.04,494.2,479.23,444.46,494.2,444.46,496.23,462.81,505.04,444.46,444.46,444.46,444.46],"codes":["BR","GB","VN","HK","EU","IN","ID","QA","CO","KR","KW","MY","MX","AE","PL","SA","SG","TH","TW","PH","ZA","None","AU","AT","BE","BR","GB","DE","DK","IN","IE","ES","IT","CN","LU","MX","NL","NO","AE","PL","PT","SA","US","TR","FI","FR","CH","SE","JP","AU","AT","AR","BH","BE","GB","HU","DE","HK","DK","ID","IE","ES","IT","CA","QA","KW","LB","LU","MY","NL","NZ","NO","AE","OM","PL","RO","SA","SG","SK","US","TH","TR","FI","FR","HR","CZ","CH","SE","JP","AU","GB","DE","EG","IN","ES","IT","MX","NL","AE","PL","SA","US","TR","FR","SE","JP","AU","BR","GB","DE","EU","ID","CA","MY","AE","PL","SA","SG","US","FR","None","AT","BE","BR","GB","DE","HK","EU","IE","ES","IT","CA","MX","NL","PL","PT","US","FR","CH","JP","AU","BR","GB","EU","CO","AE","PL","SA","US","TR","CH","AU","BR","GB","EU","US","TR","RU","None","TR","GB","EU","PL","US","None","None","None","None"],"data":{"BR":[34,158,69,34,158,69,248,229,9,34,158,69,34,158,69,248,229,9,55,82,154,43,73,163,44,74,162,248,229,9,34,158,69,34,158,69,248,229,9,34,158,69,34,158,69],"GB":[200,16,46,1,33,105,200,16,46,2,34,106,255,255,255,200,16,46,200,16,46,200,16,46,200,16,46,200,16,46,255,254,254,1,33,105,200,16,46,1,33,105,200,16,46],"VN":[218,37,29,218,37,29,218,37,29,218,37,29,218,37,29,218,37,29,218,37,29,255,255,0,218,37,29,218,37,29,218,37,29,218,37,29,218,37,29,218,37,29,218,37,29],"HK":[236,27,46,236,27,46,236,27,46,236,27,46,236,27,46,236,27,46,251,205,209,240,74,90,236,27,46,236,27,46,236,27,46,236,27,46,236,27,46,236,27,46,236,27,46],"EU":[0,51,153,0,51,153,12,57,147,0,51,153,0,51,153,0,51,153,0,50,154,0,51,153,9,50,154,0,51,153,0,51,153,0,51,153,0,51,153,0,51,153,0,51,153],"IN":[255,153,51,255,153,51,255,153,51,255,153,51,255,153,51,255,255,255,255,255,255,4,4,136,255,255,255,255,255,255,18,136,7,18,136,7,18,136,7,18,136,7,18,136,7],"ID":[231,0,17,231,0,17,231,0,17,231,0,17,231,0,17,254,243,244,254,243,244,254,243,244,254,243,244,254,243,244,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255],"QA":[255,255,255,254,254,254,141,27,61,141,27,61,141,27,61,255,255,255,255,254,255,141,27,61,141,27,61,141,27,61,255,255,255,255,255,255,141,27,61,141,27,61,141,27,61],"CO":[255,232,0,255,232,0,255,232,0,255,232,0,255,232,0,12,29,136,12,29,136,12,29,136,12,29,136,12,29,136,218,0,16,218,0,16,218,0,16,218,0,16,218,0,16],"KR":[255,255,255,255,255,255,255,255,255,254,254,254,255,255,255,255,255,255,73,119,184,1,72,163,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255],"KW":[0,0,1,0,217,65,0,217,65,0,217,65,0,217,65,0,0,1,0,0,1,255,255,255,255,255,255,255,255,255,0,0,1,243,24,48,243,24,48,243,24,48,243,24,48],"MY":[85,69,71,3,2,101,195,2,3,203,2,2,203,2,2,0,0,102,0,0,102,242,234,239,253,243,243,253,243,243,231,132,132,231,132,132,231,132,132,231,132,132,231,132,132],"MX":[0,104,71,1,104,72,255,255,255,206,17,38,206,17,38,0,104,71,1,104,72,103,74,59,206,17,38,206,17,38,0,104,71,1,104,72,255,255,255,206,17,38,206,17,38],"AE":[255,0,0,255,0,0,0,115,47,0,115,47,0,115,47,255,0,0,255,0,0,255,255,255,255,255,255,255,255,255,255,0,0,255,0,0,0,0,1,0,0,1,0,0,1],"PL":[255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,221,30,68,221,30,68,221,30,68,221,30,68,221,30,68,220,20,60,220,20,60,220,20,60,220,20,60,220,20,60],"SA":[22,93,49,22,93,49,22,93,49,22,93,49,22,93,49,22,93,49,23,93,49,19,92,47,22,93,49,22,93,49,22,93,49,22,93,49,22,93,49,22,93,49,22,93,49],"SG":[255,255,255,223,0,0,223,0,0,223,0,0,223,0,0,253,243,243,253,243,243,253,243,243,253,243,243,253,243,243,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255],"TH":[163,22,45,163,22,45,163,22,45,163,22,45,163,22,45,45,42,74,45,42,74,45,42,74,45,42,74,45,42,74,165,26,50,165,26,50,165,26,50,165,26,50,165,26,50],"TW":[0,0,149,100,100,190,0,0,149,255,0,0,255,0,0,243,0,7,243,0,7,243,0,7,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0],"PH":[255,255,255,0,56,168,0,56,168,0,56,168,0,56,168,252,217,65,253,222,87,255,254,249,197,18,43,197,18,43,255,255,255,206,17,38,206,17,38,206,17,38,206,17,38],"ZA":[0,120,71,175,213,197,225,57,45,225,57,45,225,57,45,0,0,1,24,17,2,0,120,71,0,120,71,0,120,71,0,120,71,253,254,254,0,12,138,0,12,138,0,12,138],"AU":[255,13,13,255,98,98,0,0,139,0,0,139,0,0,139,0,0,139,4,4,141,1,0,138,0,0,139,0,0,139,0,0,139,1,1,140,0,0,139,0,0,139,0,0,139],"AT":[200,16,46,200,16,46,200,16,46,200,16,46,200,16,46,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,200,16,46,200,16,46,200,16,46,200,16,46,200,16,46],"BE":[0,0,1,2,1,1,255,217,12,243,24,48,243,24,48,0,0,1,2,1,1,255,217,12,243,24,48,243,24,48,0,0,1,2,1,1,255,217,12,243,24,48,243,24,48],"DE":[0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,204,0,255,204,0,255,204,0,255,204,0,255,204,0],"DK":[200,16,46,203,28,56,200,16,46,200,16,46,200,16,46,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,200,16,46,203,28,56,200,16,46,200,16,46,200,16,46],"IE":[0,154,73,2,154,74,255,255,255,255,121,0,255,121,0,0,154,73,2,154,74,255,255,255,255,121,0,255,121,0,0,154,73,2,154,74,255,255,255,255,121,0,255,121,0],"ES":[170,21,27,170,21,27,170,21,27,170,21,27,170,21,27,241,191,0,170,21,26,241,191,0,241,191,0,241,191,0,170,21,27,170,21,27,170,21,27,170,21,27,170,21,27],"IT":[0,146,70,2,147,71,255,255,255,206,43,55,206,43,55,0,146,70,2,147,71,255,255,255,206,43,55,206,43,55,0,146,70,2,147,71,255,255,255,206,43,55,206,43,55],"CN":[238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37],"LU":[237,41,57,237,41,57,237,41,57,237,41,57,237,41,57,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,0,161,222,0,161,222,0,161,222,0,161,222,0,161,222],"NL":[174,28,40,174,28,40,174,28,40,174,28,40,174,28,40,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,33,70,139,33,70,139,33,70,139,33,70,139,33,70,139],"NO":[237,41,57,254,254,254,237,41,57,237,41,57,237,41,57,0,38,100,0,38,100,0,38,100,0,38,100,0,38,100,237,41,57,254,254,254,237,41,57,237,41,57,237,41,57],"PT":[0,102,0,0,102,0,255,0,0,255,0,0,255,0,0,0,102,0,194,30,1,243,14,5,255,0,0,255,0,0,0,102,0,0,102,0,255,0,0,255,0,0,255,0,0],"US":[25,47,93,25,47,93,25,47,93,212,129,133,212,129,133,25,47,93,25,47,93,25,47,93,189,61,68,189,61,68,254,253,253,254,253,253,254,253,253,254,253,253,254,253,253],"TR":[227,10,23,227,10,23,227,10,23,227,10,23,227,10,23,227,10,23,255,255,255,227,10,23,255,255,255,227,10,23,227,10,23,227,10,23,227,10,23,227,10,23,227,10,23],"FI":[255,255,255,0,47,108,255,255,255,255,255,255,255,255,255,0,47,108,0,47,108,0,47,108,0,47,108,0,47,108,255,255,255,0,47,108,255,255,255,255,255,255,255,255,255],"FR":[0,0,145,2,2,146,255,255,255,225,0,15,225,0,15,0,0,145,2,2,146,255,255,255,225,0,15,225,0,15,0,0,145,2,2,146,255,255,255,225,0,15,225,0,15],"CH":[255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,255,255,255,255,255,255,255,255,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0,255,0,0],"SE":[0,82,147,254,203,0,0,82,147,0,82,147,0,82,147,254,203,0,254,203,0,254,203,0,254,203,0,254,203,0,0,82,147,254,203,0,0,82,147,0,82,147,0,82,147],"JP":[255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,188,0,45,188,0,45,188,0,45,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255],"AR":[116,172,223,116,172,223,116,172,223,116,172,223,116,172,223,255,255,255,255,255,255,230,161,13,255,255,255,255,255,255,116,172,223,116,172,223,116,172,223,116,172,223,116,172,223],"BH":[255,255,255,206,17,38,206,17,38,206,17,38,206,17,38,255,255,255,227,120,132,206,17,38,206,17,38,206,17,38,255,255,255,206,17,38,206,17,38,206,17,38,206,17,38],"HU":[212,53,22,212,53,22,212,53,22,212,53,22,212,53,22,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,56,141,0,56,141,0,56,141,0,56,141,0,56,141,0],"CA":[213,43,30,255,255,255,255,255,255,255,255,255,213,43,30,213,43,30,214,46,34,213,43,30,255,255,255,213,43,30,213,43,30,255,255,255,255,255,255,255,255,255,213,43,30],"LB":[238,22,31,238,22,31,238,22,31,238,22,31,238,22,31,255,255,255,255,255,255,68,190,124,254,255,255,255,255,255,238,22,31,238,22,31,238,22,31,238,22,31,238,22,31],"NZ":[202,23,52,219,102,119,0,36,124,0,36,125,0,36,125,0,36,124,4,39,126,0,35,124,0,36,125,0,36,125,0,36,125,0,36,125,0,36,125,0,36,125,0,36,125],"OM":[251,212,211,255,255,255,255,255,255,255,255,255,255,255,255,239,45,41,239,45,41,239,45,41,239,45,41,239,45,41,239,45,41,0,144,37,0,144,37,0,144,37,0,144,37],"RO":[0,49,156,2,50,155,255,222,0,222,33,16,222,33,16,0,49,156,2,50,155,255,222,0,222,33,16,222,33,16,0,49,156,2,50,155,255,222,0,222,33,16,222,33,16],"SK":[255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,11,78,162,238,28,37,238,30,40,11,78,162,11,78,162,238,28,37,238,28,37,238,28,37,238,28,37,238,28,37],"HR":[255,0,0,255,0,0,34,159,224,255,0,0,255,0,0,255,255,255,255,255,255,255,121,121,255,255,255,255,255,255,23,23,150,23,23,150,23,23,150,23,23,150,23,23,150],"CZ":[17,69,126,255,255,255,255,255,255,255,255,255,255,255,255,17,69,126,17,69,126,17,69,126,216,30,35,216,30,35,17,69,126,215,20,26,215,20,26,215,20,26,215,20,26],"EG":[206,17,38,206,17,38,206,17,38,206,17,38,206,17,38,255,255,255,255,255,255,253,251,245,255,255,255,255,255,255,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1],"RU":[255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,0,57,166,0,57,166,0,57,166,0,57,166,0,57,166,213,43,30,213,43,30,213,43,30,213,43,30,213,43,30]}}
const flagCache=new WeakMap()
function protectFlag(mask,source,design,regionKey){
 if(psnLayout(design)){
  const {width:w,height:h}=source
  for(let y=Math.floor(86*h/1200);y<128*h/1200;y++)mask.fill(0,y*w+Math.floor(436*w/900),y*w+Math.ceil(478*w/900))
  return
 }
 const {width:w,height:h,data}=source
 if(!flagCache.has(source)){
  const series=/^ИИ ([CDE]) (\d+)$/.exec(design)
  const index=series?Number(series[2])-1:catalog.rows.findIndex(r=>rowKey(r)===regionKey)
  const sample=flagMap.data[flagMap.codes[index]]
  const found=[]
  function score(x,y,width,height){
   let error=0,j=0
   for(const fy of [.15,.5,.85])for(const fx of [.12,.31,.5,.69,.88]){
    const k=4*(Math.floor((y+height*fy)*h/1448)*w+Math.floor((x+width*fx)*w/1086))
    for(let ch=0;ch<3;ch++)error+=Math.abs(data[k+ch]-sample[j++])
   }
   return error/45
  }
  const slots={C:[527,84,71,51],D:[432.62,136,60.84,46],E:[flagMap.xs[index],132,61.1,46]}
  const legacy=[444.46,131,61.1,46]
  if(series){
   const box=slots[series[1]]
   // Older pins can contain the earlier left-aligned version of series E.
   if(series[1]==='E'&&sample&&score(...legacy)+8<score(...box))found.push(legacy)
   else found.push(box)
  }else if(sample){
   for(const box of [...Object.values(slots),legacy])if(score(...box)<24){found.push(box);break}
   if(!found.length){
    // Match small regional flags on other artwork without locking a header rectangle.
    for(const [yMin,yMax] of [[62,210],[535,700]]){
     let best=25,match
     for(const width of [40,52,64,80,96]){
      const height=width*.72
      for(let y=yMin;y<=yMax;y+=4)for(let x=350;x<=970;x+=4){
       const cost=score(x,y,width,height)
       if(cost<best){best=cost;match=[x,y,width,height]}
      }
     }
     if(match)found.push(match)
    }
   }
  }
  flagCache.set(source,found)
 }
 for(const [x,y,width,height] of flagCache.get(source)){
  const left=Math.floor((x-2)*w/1086),right=Math.ceil((x+width+2)*w/1086)
  const bottom=Math.ceil((y+height+2)*h/1448)
  for(let row=Math.floor((y-2)*h/1448);row<bottom;row++)mask.fill(0,row*w+left,row*w+right)
 }
}
// Estimate text bands on flattened uploads using the contrast against the margins.
const bandsCache=new WeakMap()
function cardBands(source){
 if(bandsCache.has(source))return bandsCache.get(source)
 const {width:w,height:h,data:p}=source
 function pixel(x,y){
  const k=4*(Math.floor(y*h/600)*w+Math.floor(x*w/450))
  return Math.max(p[k],p[k+1],p[k+2])
 }
 const light=[14,80,160,210,290].filter(y=>pixel(9,y)>175).length>=3
 const ink=(x,y)=>light?pixel(x,y)<145:pixel(x,y)>145
 function run(start,end,count,min,fallback){
  let best=0,a=start,box=fallback
  for(let i=start;i<=end;i++){
   if(i<end&&count(i))continue
   if(i-a>=min&&i-a>best){best=i-a;box=[a,i]}
   a=i+1
  }
  return box
 }
 function density(y,left,right){
  let n=0
  for(let x=left;x<right;x+=3)if(ink(x,y))n++
  return n
 }
 const brand=run(63,183,y=>density(y,24,426)>19,22,[86,151])
 const [top,bottom]=run(Math.max(157,brand[1]+13),354,y=>density(y,25,217)>6,35,[199,332])
 let right=22,gap=0
 for(let x=22;x<324;x++){
  let count=0
  for(let y=top;y<bottom;y+=3)if(ink(x,y))count++
  if(count>(bottom-top)*.13){right=x;gap=0}
  else if(++gap>14&&right>100)break
 }
 const logoY=run(20,Math.min(82,brand[0]),y=>density(y,36,91)>2,6,[46,66])
 // Search for the small saturated delivery mark beside the amount or in the footer.
 let bolt=bottom<301?[246,264,274,317]:[151,533,185,575],best=0
 for(const [x0,y0,x1,y1] of [[Math.max(219,right+5),Math.max(245,bottom-57),318,Math.min(352,bottom+15)],[124,529,204,576]]){
  for(let y=y0;y<y1-16;y+=4)for(let x=x0;x<x1-10;x+=4){
   let hits=0,edge=0
   for(let j=-4;j<=24;j+=2)for(let i=-4;i<=16;i+=2){
    const k=4*(Math.floor((y+j)*h/600)*w+Math.floor((x+i)*w/450))
    const hi=Math.max(p[k],p[k+1],p[k+2]),lo=Math.min(p[k],p[k+1],p[k+2])
    if(hi>135&&hi-lo>55){if(i<0||i>12||j<0||j>20)edge++;else hits++}
   }
   const score=hits-edge*1.6
   if(score>Math.max(best,15)){best=score;bolt=[x-4,y-5,x+17,y+27]}
  }
 }
 const result={light,brand,logo:[32,logoY[0]-1,87,logoY[1]+1],
  box:[21,top-2,right>75?right+4:204,bottom+2],
  bolt}
 bandsCache.set(source,result)
 return result
}
function brandBounds(key,h,source){
 if(psnLayout(key))return [Math.floor(h*162/1200),Math.ceil(h*334/1200)]
 if(!designLayout(key))return cardBands(source).brand.map(y=>Math.round(y*h/600))
 const centered=key.startsWith('ИИ E ')
 return [Math.round((centered?248:175)*h/1448),Math.round((centered?442:374)*h/1448)]
}
function maskFor(l,source=raw,design=id,regionKey=activeKey){
 const cached=maskCache.get(l);if(cached?.src===source)return cached.mask
 const {width:w,height:h,data:p}=source,n=w*h
 let mask=new Uint8ClampedArray(n),canvas,c
 for(const op of l.ops){
 if(op.tool==='auto'){
  autoMask(p,mask);protectFlag(mask,source,design,regionKey)
  if(designLayout(design)){
   // Keep neutral type and isolated foreground graphics out of the background pass.
   const [top,bottom]=brandBounds(design,h,source)
   for(let y=top;y<bottom;y++)for(let i=y*w;i<(y+1)*w;i++){
    const k=i*4,lo=Math.min(p[k],p[k+1],p[k+2])
    mask[i]*=Math.max(0,Math.min(1,(115-lo)/60))
   }
  }
  continue
 }
 if(op.tool==='brand'){
  const light=!designLayout(design)&&cardBands(source).light
  const [top,bottom]=brandBounds(design,h,source),known=!!designLayout(design)
  for(let i=top*w;i<bottom*w;i++){
   const k=i*4,lo=Math.min(p[k],p[k+1],p[k+2])
   const value=known?lo:light?255-Math.max(p[k],p[k+1],p[k+2]):Math.max(p[k],p[k+1],p[k+2])
   const v=Math.max(0,Math.min(1,known?(value-45)/82:(value-55)/95))
   mask[i]=255*v*v*(3-2*v)
  }
  continue
 }
 if(op.tool==='accent'){
  // Boxes measured in the approved designs, normalized to a width of 450.
  const legacy=/^O[1-9]$/.test(design)
  const centered=psnLayout(design)||series16[design.split('ИИ E ')[1]]
  const fresh=centered||series15[design.split('ИИ D ')[1]]
  const layout=fresh||series8[design.split('ИИ C ')[1]]
   const [logo,number]=centered?[psnLayout(design)?[48,42,82,64]:[36,53,70,75],centered.box]:fresh?[[32,55,65,77],fresh.box]:layout?[[39,34,77,57],layout.box]:design==='80 HKD'?[[44,38,82,62],[22,204,255,369]]:
   design==='100 Robux'?[[48,46,81,67],[32,206,239,341]]:
   legacy?[[49,44,84,68],[25,205,design==='O2'?181:192,342]]:
   [[52,45,90,67],[28,194,214,343]]
  const bolt=centered?centered.bolt:fresh?[41,311,62,336]:layout?[53,549,74,576]:design==='80 HKD'?[28,544,49,571]:[168,546,183,565]
  const bands=layout||legacy||design==='80 HKD'||design==='100 Robux'||Object.hasOwn(steamCards,design)?null:cardBands(source)
  for(const [x,y,X,Y] of bands?[bands.logo,bands.box,bands.bolt]:[logo,number,bolt]){
   for(let j=Math.floor(h*y/600);j<Math.floor(h*Y/600);j++)
   for(let i=Math.floor(w*x/450);i<Math.floor(w*X/450);i++){
    const q=j*w+i,k=q*4
    const peak=bands?.light?255-Math.max(p[k],p[k+1],p[k+2]):Math.max(p[k],p[k+1],p[k+2])
    const t=Math.max(0,Math.min(1,layout?(peak-101)/75:(peak-(Y<100?35:59))/(Y<100?145:113)))
    mask[q]=255*t*t*(3-2*t)
   }
  }
  continue
 }
 if(op.tool==='brush'||op.tool==='erase'){
  if(!canvas){canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;c=canvas.getContext('2d',{willReadFrequently:true})}
  c.clearRect(0,0,w,h);pathLine(c,{size:op.range,color:'#fff',pts:op.pts})
  const data=c.getImageData(0,0,w,h).data
  for(let i=0;i<n;i++)if(data[4*i+3])mask[i]=op.tool==='erase'?mask[i]*(1-data[4*i+3]/255):Math.max(mask[i],data[4*i+3])
  continue
 }
 const seed=Math.min(h-1,Math.floor(op.pts[1]*h))*w+Math.min(w-1,Math.floor(op.pts[0]*w)),a=4*seed
 const limit=(op.range*2.55)**2
 function weight(i){
  const j=i*4;if(!p[j+3])return 0
  const dist=((p[j]-p[a])**2+(p[j+1]-p[a+1])**2+(p[j+2]-p[a+2])**2)/3
  return Math.min(255,Math.max(0,(1-dist/limit)*750))
 }
 if(op.tool==='all'){
  for(let i=0;i<n;i++)mask[i]=Math.max(mask[i],weight(i))
 }else{
  const seen=new Uint8Array(n),queue=new Uint32Array(n);let end=0
  function visit(i){if(seen[i])return;seen[i]=1;const v=weight(i);if(v>0){mask[i]=Math.max(mask[i],v);queue[end++]=i}}
  visit(seed)
  for(let q=0;q<end;q++){const i=queue[q];if(i>=w)visit(i-w);if(i<n-w)visit(i+w);if(i%w)visit(i-1);if(i%w!==w-1)visit(i+1)}
 }
 }
 if(isBrand(l)||isAccent(l))protectFlag(mask,source,design,regionKey)
 maskCache.set(l,{src:source,mask});return mask
}
// Pick the most prominent hue, ignoring neutral text and nearly black pixels.
function autoMask(p,mask){
 const hist=new Float64Array(36)
 let count=0,total=0
 for(let k=0;k<p.length;k+=28){
  if(p[k+3]<64)continue
  total++
  const r=p[k],g=p[k+1],b=p[k+2],c=Math.max(r,g,b)-Math.min(r,g,b)
  if(c<18)continue
  const bin=Math.round(Math.atan2(1.732*(g-b),2*r-g-b)*18/Math.PI)+18
  for(let j=-3;j<=3;j++)hist[(bin+j+36)%36]+=c*(4-Math.abs(j))
  count++
 }
 const angle=(hist.indexOf(Math.max(...hist))-18)*Math.PI/18,x=Math.cos(angle),y=Math.sin(angle)
 for(let i=0;i<mask.length;i++){
  const k=4*i,r=p[k],g=p[k+1],b=p[k+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b)
  if(!p[k+3])continue
  if(count<total*.005){mask[i]=255;continue}
  const u=2*r-g-b,v=1.732*(g-b),dot=u*x+v*y
  if(dot<=0)continue
  const match=Math.min(1,Math.max(0,(dot/Math.sqrt(u*u+v*v)-.32)*2))
  mask[i]=255*match*Math.min(1,Math.max(0,(hi-lo-3)/Math.min(26,hi*.32+4)))
 }
}
function layerPalette(p,allLayers=false){
 if(!ready)return
 remember()
 let base=layers.find(l=>l.ops.some(o=>o.tool==='auto'))
 if(!base){
  base={...layerNew(),name:'Основной цвет',ops:[{tool:'auto',range:1,pts:[0,0]}]}
  layers.unshift(base);selected++
 }
 colorize(base,p[2]);base.gradient=p.slice(1);base.strength=100;base.blend='tone'
 let n=0
 for(const l of layers){
  if(l===base||!l.visible)continue
  if(isAccent(l)||isBrand(l)){colorize(l,p[2]);l.gradient=p.slice(1)}
  else if(allLayers&&l.ops.length)colorize(l,p[1+n++%3])
 }
 if(!isAccent(current()))selected=layers.indexOf(base)
 if(mode===2)view(0)
 originalScene.setAttribute('aria-pressed','false')
 layerUI();draw()
}
function renderLayers(source=raw,design=id,stack=layers,target=ctx,regionKey=activeKey){
 const d=new ImageData(source.data.slice(),source.width,source.height),p=d.data
 const layout=designLayout(design)
 const linked=stack.find(isAccent)
 const linkMask=linked?.visible&&linked.strength&&maskFor(linked,source,design,regionKey)
 const brandLayerOff=stack.find(l=>!l.visible&&isBrand(l))
 const protectedBrand=brandLayerOff&&stack.some(l=>l.role==='auto'&&l.visible&&l.strength)?maskFor(brandLayerOff,source,design,regionKey):null
 const rgb=s=>{const v=parseInt(s.slice(1),16);return [v>>16,(v>>8)&255,v&255]}
 for(const l of stack){
  if(!l.visible||!l.ops.length||!l.strength)continue
  const mask=maskFor(l,source,design,regionKey),stops=(l.gradient||[l.color,l.color,l.color]).map(rgb)
  const brand=isBrand(l),accent=isAccent(l),auto=l.ops.some(o=>o.tool==='auto')
  // Use position, not a pixel's previous hue or luminance, to shade type.
  const ramp=layout&&(brand||accent)?new Float32Array(source.height*3):null
  if(ramp){
   const [top,bottom]=brand?brandBounds(design,source.height,source):[layout.box[1]*source.height/600,layout.box[3]*source.height/600]
   const first=stops[0],last=stops[1]
   for(let y=0;y<source.height;y++){
    const t=Math.min(1,Math.max(0,(y-top)/(bottom-top)))
    const f=t*t*(3-2*t)
    for(let z=0;z<3;z++){
     const value=l.gradient?first[z]+(last[z]-first[z])*f:last[z]*(1-.12*f)
     ramp[y*3+z]=l.blend==='solid'?last[z]:value+(255-value)*.14*(1-t)**5
    }
   }
  }
  const lut=new Float32Array(256*3)
  for(let j=0;j<256;j++){
   const t=Math.max(0,Math.min(2,(j-30)/90)),s=t<1?2:1,f=t<1?t:t-1
   for(let z=0;z<3;z++)lut[j*3+z]=stops[s][z]*(1-f)+stops[s-1][z]*f
  }
  for(let i=0;i<mask.length;i++){
   if(!mask[i])continue
   const k=i*4,a=mask[i]*l.strength/25500,r=p[k],g=p[k+1],b=p[k+2]
   if(auto&&protectedBrand&&protectedBrand[i]>100)continue
   if(auto&&linkMask&&linkMask[i]===255&&linked.visible&&linked.strength===100)continue
   if(ramp){
    const row=Math.floor(i/source.width),ny=row*600/source.height
    const stop=accent&&(ny<layout.box[1]||ny>layout.box[3])?Math.round((layout.box[1]+layout.box[3])*source.height/1200):row
    for(let z=0;z<3;z++)p[k+z]+=a*(ramp[stop*3+z]-p[k+z])
    continue
   }
   const j=3*((Math.max(r,g,b)+Math.min(r,g,b))>>1)
   let R=lut[j],G=lut[j+1],B=lut[j+2]
   if(l.blend!=='solid'){
    // Match the original weighted RGB energy. Add white only beyond gamut.
    const light=.213*r*r+.715*g*g+.072*b*b
    const energy=.213*R*R+.715*G*G+.072*B*B
    const peak=Math.max(1,R,G,B)
    const floor=.79*Math.max(r,g,b)/peak
    const ratio=Math.sqrt(light/Math.max(.001,energy))
    const scale=Math.min(255/peak,ratio*1.09,Math.max(floor,ratio))
    R*=scale;G*=scale;B*=scale
    const residual=light-energy*scale*scale
    if(residual>.01){
     const u=residual/(65025-energy*scale*scale)
     R=Math.sqrt(R*R*(1-u)+65025*u);G=Math.sqrt(G*G*(1-u)+65025*u);B=Math.sqrt(B*B*(1-u)+65025*u)
    }
   }
   p[k]=r+a*(R-r);p[k+1]=g+a*(G-g);p[k+2]=b+a*(B-b)
  }
 }
 target.putImageData(d,0,0)
}
function overlay(){
 maskView.hidden=true
 if(!ready||mode||engine.value!=='layers'||!$('seeMask').checked||!current().ops.length)return
 const m=maskFor(current());maskView.width=card.width;maskView.height=card.height
 const c=maskView.getContext('2d'),d=c.createImageData(card.width,card.height)
 for(let i=0;i<m.length;i++){d.data[4*i]=28;d.data[4*i+1]=255;d.data[4*i+2]=175;d.data[4*i+3]=m[i]*.68}
 c.putImageData(d,0,0);maskView.hidden=false
}
function colorize(l,color){
 if(!l.ops.length&&layers.length===1){l.ops.push({tool:'auto',range:1,pts:[0,0]});maskCache.delete(l)}
 delete l.gradient;l.visible=true;l.color=color;if(!l.strength)l.strength=100
 originalScene.setAttribute('aria-pressed','false')
}
function setLayerColor(color){remember();colorize(current(),color);layerUI();draw()}
engine.onchange=()=>{painting=false;brushState();layerUI();draw()}
$('addLayer').onclick=()=>{remember();layers.push(layerNew());selected=layers.length-1;layerUI();draw();$('layerName').select()}
$('removeLayer').onclick=()=>{remember();layers.splice(selected,1);selected=Math.max(0,selected-1);layerUI();draw()}
$('clearMask').onclick=()=>{remember();current().ops=[];maskCache.delete(current());layerUI();draw()}
$('stepBack').onclick=()=>travel(historyBack,historyNext)
$('stepNext').onclick=()=>travel(historyNext,historyBack)
$('seeMask').onchange=overlay
$('layerName').onchange=e=>{remember();current().name=e.target.value.trim()||'Слой';layerUI()}
$('layerHex').onchange=e=>{if(/^#?[a-f0-9]{6}$/i.test(e.target.value))setLayerColor('#'+e.target.value.replace('#',''));else layerUI()}
$('blend').onchange=e=>{remember();current().blend=e.target.value;layerUI();draw()}
for(const [key,prop] of [['strength','strength'],['layerColor','color'],['range','range']]){
 const input=$(key)
 let moving=false
 input.oninput=()=>{
  if(!moving){remember();moving=true}
  const l=current()
  if(prop==='range'){
   const last=l.ops.at(-1)
   if(last&&last.tool===method.value){last.range=+range.value;maskCache.delete(l)}
  }else if(prop==='color')colorize(l,input.value);else l[prop]=+input.value
  layerUI();schedule()
 }
 input.onchange=()=>{moving=false}
}
method.onchange=()=>{range.value=method.selectedIndex<2?34:8;layerUI()}
function coordinate(e){
 const b=card.getBoundingClientRect()
 return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height].map(x=>Math.max(0,Math.min(.99999,Math.round(x*100000)/100000)))
}
function addOp(op){
 remember();const l=current();if(!l.strength)l.strength=100;l.ops.push(op);maskCache.delete(l);l.visible=true;layerUI();draw()
}
card.addEventListener('pointerdown',e=>{
 if(!ready||mode||engine.value!=='layers'||e.button!==0||gesture)return
 if(current().ops.some(o=>o.tool==='auto')&&method.value!=='erase')$('addLayer').click()
 if((isAccent(current())||isBrand(current()))&&method.selectedIndex<2){
  const [x,y]=coordinate(e)
  if(maskFor(current())[Math.floor(y*card.height)*card.width+Math.floor(x*card.width)]>80){$('layerColor').click();return}
  $('addLayer').click()
 }
 const op={tool:method.value,range:+range.value,pts:coordinate(e)}
 if(method.selectedIndex<2){addOp(op);return}
 gesture=op;gesture.pts.push(...op.pts);gesture.pts[2]+=.000001
 card.setPointerCapture(e.pointerId)
})
card.addEventListener('pointermove',e=>{
 if(!gesture)return
 gesture.pts.push(...coordinate(e))
 pathLine(ctx,{size:gesture.range,color:gesture.tool==='erase'?'#ff5678':'#34ffac',pts:gesture.pts.slice(-4)})
})
card.addEventListener('lostpointercapture',()=>{if(gesture){const op=gesture;gesture=null;addOp(op)}})
function validLayers(v){
 if(!v.layers)return v.engine!=='layers'
 return Array.isArray(v.layers)&&v.layers.length>0&&Number.isInteger(v.selected)&&v.selected>=0&&v.selected<v.layers.length&&v.layers.every(l=>typeof l.name==='string'&&(!l.gradient||Array.isArray(l.gradient)&&l.gradient.length===3&&l.gradient.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)))&&/^#[a-f0-9]{6}$/i.test(l.color)&&Number.isFinite(l.strength)&&l.strength>=0&&l.strength<=100&&Array.isArray(l.ops)&&l.ops.every(o=>['auto','brand','accent','area','all','brush','erase'].includes(o.tool)&&o.range>=1&&o.range<=100&&Array.isArray(o.pts)&&o.pts.length>=2&&o.pts.length%2===0&&o.pts.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))
}

const perCard=new Map()
$('mixAll').onclick=()=>{
 const last=engine.value==='layers'?layers.find(l=>l.gradient)?.gradient:colors
 const available=palettes.filter(p=>p.slice(1).join()!==last?.join())
 const palette=available[Math.floor(Math.random()*available.length)]
 if(engine.value==='layers'){
  layerPalette(palette,true)
 }else{
  const keys=new Set([...Object.keys(parts),part.value])
  let n=0
  for(const key of keys)parts[key]={color:palette[1+(n++%3)],amount:parts[key]?.amount||85}
  for(const s of strokes)s.color=palette[1+(n++%3)]
  $('ink').value=palette[1+(n%3)]
  partSync();preset(palette)
 }
}
function different(hex){
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
 const a=rgb(hex)
 for(let i=0;i<20;i++){
  const s='#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0')
  if(rgb(s).reduce((n,c,j)=>n+Math.abs(c-a[j]),0)>200)return s
 }
 return a[0]>128?'#00eeff':'#ff8044'
}
$('randomLayer').onclick=()=>{setLayerColor(different(current().color));if(!current().ops.length)note('Цвет выбран. Выделите область на карточке.')}
$('randomPart').onclick=()=>{tone.value=different(tone.value);adjust(true)}
$('randomInk').onclick=()=>{$('ink').value=different($('ink').value);if(!painting)$('brush').click()}
$('expand').onclick=()=>$('stage').requestFullscreen()
$('before').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);clearTimeout(delay);maskView.hidden=true;ctx.putImageData(raw,0,0)}
$('before').onlostpointercapture=draw
choose()
db.then(d=>{let r=d.transaction('library').objectStore('library').get('pins');r.onsuccess=()=>{if(r.result){pins=r.result;library();refreshPins();if(!ready&&!baseImage&&!Object.keys(sources).length&&currentPins().length){let pin=currentPins()[0];load(pin.id,pin)}}}}).catch(()=>note('Хранилище недоступно'))
$('saveJson').onclick=()=>{
 const a=document.createElement('a')
 const blob=new Blob([JSON.stringify({...edits(),version:1,regionKey:activeKey,colors,intensity:+power.value,card:id,theme:theme.value,marketDark,position:+pos.value,view:mode===1?1:0},null,2)],{type:'application/json'})
 a.href=URL.createObjectURL(blob);a.download='VIA_'+id+'_'+colors[0].slice(1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('readJson').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 try{
 if(f.size>8000000)throw Error()
 let v=JSON.parse(await f.text())
 if(!validLayers(v)||!validEdits(v)||v.version!==1||!Array.isArray(v.colors)||v.colors.length!==3||!v.colors.every(s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s))||!Number.isInteger(v.intensity)||v.intensity<0||v.intensity>100||![...theme.options].some(o=>o.value===v.theme)&&v.theme!=='live'||!slotIds(v.theme).includes(v.position)||![0,1].includes(v.view)||typeof v.card!=='string'||(!Object.hasOwn(sources,v.card)&&v.card!=='upload'))throw Error()
 if((v.regionKey||defaultKey)!==activeKey)return note('Сначала выберите регион сохранённого варианта')
 if(v.card==='upload'&&!sources.upload)return note('Сначала добавьте свой исходник кнопкой ＋ в списке карточек')
 await load(v.card,{layers:v.layers,engine:v.engine,selected:v.selected,parts:v.parts,strokes:v.strokes,power:v.intensity,colors:v.colors.map(s=>s.toLowerCase()),theme:v.theme,marketDark:v.marketDark,pos:v.position,mode:v.view})
 }catch{note('Не удалось прочитать файл палитры VIA.GAMES')}
}

// Rebuild cached previews from the saved settings without changing the active canvas.
async function refreshPins(){
 let changed=false
 for(const pin of [...pins]){
  if(pin.renderVersion>=7)continue
  const custom=pin.engine==='layers'
  if(custom&&!pin.layers?.some(l=>isAccent(l)||l.ops.some(op=>op.tool==="auto")) )continue
  if(!custom&&!+pin.power&&!Object.keys(pin.parts||{}).length)continue
  try{
   const img=new Image()
   img.src=pin.upload||steamCards[pin.id]||catalog.approved[pin.regionKey]
   await img.decode()
   const temp=document.createElement('canvas')
   temp.width=img.naturalWidth;temp.height=img.naturalHeight
   const c=temp.getContext('2d')
   c.drawImage(img,0,0)
   const px=c.getImageData(0,0,temp.width,temp.height)
   if(custom){
    if(designLayout(pin.id)&&!pin.layers.some(isBrand)&&(pin.renderVersion??0)<7)pin.layers.push(brandLayer(pin.layers))
    renderLayers(px,pin.id,pin.layers,c,pin.regionKey||defaultKey)
    pin.layers.forEach(l=>maskCache.delete(l))
   }else{
   const orig=c.getImageData(0,0,temp.width,temp.height)
   tint(px,pin.colors,pin.power/100,pin.id)
   if(pin.parts)partsTint(px,orig,pin.parts,pin.id)
   c.putImageData(px,0,0)
   c.globalCompositeOperation='color'
   for(const stroke of pin.strokes||[]){c.globalAlpha=stroke.amount/100;pathLine(c,stroke)}
   }
   const result=pin.mode?document.createElement('canvas'):temp
   if(pin.mode)await compose(result,temp,pin.theme,+pin.pos,pin.marketDark,pin.marketTags)
   pin.thumb=preview(temp,160)
   pin.large=preview(result,pin.mode?1000:500)
   pin.renderVersion=7
   changed=true
  }catch(err){console.warn('Не удалось обновить миниатюру',err)}
 }
 if(changed){library();persist()}
}
