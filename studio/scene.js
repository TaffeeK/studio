/* Alpha masks exported from scripts/live.py and scripts/evaluate.py. */
const compose = (() => {
  const scenes = {
    live: { file: 'live.jpg', slots: {1:[342,240],2:[566,240],3:[789,240],5:[342,685],8:[1012,685]} },
    archive: { file: 'original_search.png', slots: {1:[11,5],3:[398,5],4:[592,5],8:[592,377],12:[592,751]} }
  };
  const images = new Map();
  const pending = new WeakMap();
  function imageAt(url) {
    if (!images.has(url)) {
      const image = new Image();
      image.src = url;
      images.set(url, image.decode().then(() => image).catch(err => {
        images.delete(url);
        throw err;
      }));
    }
    return images.get(url);
  }

  let cachedDark
  function darkScene(bg,boxes,bannerHeight,keep=[],cart){
    if(cachedDark?.bg===bg)return cachedDark.canvas
    const canvas=document.createElement('canvas'),w=canvas.width=bg.naturalWidth,h=canvas.height=bg.naturalHeight
    const g=canvas.getContext('2d')
    g.drawImage(bg,0,0)
    const frame=g.getImageData(0,0,w,h),p=frame.data
    // Remap neutral interface tones only. Keep saturated controls and ad creative.
    for(let i=0;i<p.length;i+=4){
      const r=p[i],green=p[i+1],b=p[i+2],chroma=Math.max(r,green,b)-Math.min(r,green,b)
      if(chroma>=72)continue
      const y=.25*r+.65*green+.1*b,t=1-Math.max(0,chroma-22)/50
      const delta=(40+.83*(255-y)-y)*t   // фон тёмного Маркета: 42,40,39
      p[i]+=delta+2*t;p[i+1]+=delta;p[i+2]+=delta-t
    }
    g.putImageData(frame,0,0)
    const top=boxes.filter(b=>b[1]<400)
    g.beginPath()
    if(bannerHeight!==0)g.rect(0,0,w,bannerHeight??Math.round(55*w/1265))
    for(const [x,y,width,height] of [...boxes,...keep])g.roundRect(x,y,width,height,16)
    if(top.length===4&&top[0][2]<185){
      const [x,y,width,height]=top.reduce((a,b)=>a[0]>b[0]?a:b)
      g.roundRect(x+width+12,y,width,height,15)
    }
    g.save();g.clip();g.drawImage(bg,0,0);g.restore()
    for(const b of boxes)g.drawImage(cart,b[0]+214,b[1]+b[4])
    cachedDark={bg,canvas}
    return canvas
  }
  // Сердечко и корзина сняты с настоящих кадров Маркета вместе с прозрачностью (пиксель в пиксель, без добавленного свечения)
  const controls={}
  const control=name=>controls[name]??=imageAt('./studio/market-'+name+'.png').catch(e=>{delete controls[name];throw e})
  // Плашки «Сплит» и «баллы за отзыв»: место и размер как на Маркете при карточке 273 x 364
  function drawTags(g){
    const text=(t,x,y,w)=>{g.save();g.translate(x,y);g.scale(w/g.measureText(t).width,1);g.fillText(t,0,0);g.restore()}
    g.font='bold 12px "YS Text",Arial';g.textBaseline='alphabetic'
    const plate=(top,w,color)=>{g.fillStyle=color;g.beginPath();g.roundRect(10,top,w,18,4);g.fill();g.fillStyle='white'}
    plate(313,77,'#2fba82');text('006',13.5,326,26);text('СПЛИТ',42,326,41)
    plate(335,86,'#ff5c33');text('20',13.5,348,15);text('/',43,348,5.5);text('ОТЗЫВ',51,348,42)
    g.strokeStyle='white';g.lineWidth=1.3;g.beginPath();g.arc(35,344,4.4,0,7);g.moveTo(32.4,344);g.lineTo(39,344);g.moveTo(35.6,341.4);g.lineTo(35.6,346.4);g.stroke()
  }
  // Mild edge contrast on the source screenshot, before overlaying original card pixels.
  let crispCache
  function crisp(bg){
    if(crispCache?.bg===bg)return crispCache.canvas
    const canvas=document.createElement('canvas')
    const w=canvas.width=bg.naturalWidth||bg.width,h=canvas.height=bg.naturalHeight||bg.height
    const c=canvas.getContext('2d')
    c.drawImage(bg,0,0)
    const frame=c.getImageData(0,0,w,h),out=frame.data,src=out.slice(),stride=w*4
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const k=y*stride+4*x
      for(let i=k;i<k+3;i++){
        const delta=src[i]-(src[i-4]+src[i+4]+src[i-stride]+src[i+stride])/4
        if(Math.abs(delta)>4)out[i]+=Math.max(-13,Math.min(13,delta*.32))
      }
    }
    c.putImageData(frame,0,0)
    crispCache={canvas,bg}
    return canvas
  }
  return async function compose(canvas, cardCanvas, theme, position, dark=false, tags=false, density=1) {
    if(Object.hasOwn(marketScenes,theme)){
      const entry=marketScenes[theme], request=Symbol()
      pending.set(canvas,request)
      const [bg,heart,cart]=await Promise.all([imageAt(entry.url),control('heart'),control(dark?'cart-dark':'cart')])
      if(pending.get(canvas)!==request)return canvas
      if(images.size>9)images.delete(images.keys().next().value)
      canvas.width=bg.naturalWidth*density;canvas.height=bg.naturalHeight*density
      const g=canvas.getContext('2d')
      g.scale(density,density)
      g.imageSmoothingQuality='high'
      const background=dark?darkScene(bg,entry.boxes,entry.bannerHeight,entry.keep,cart):bg
      g.drawImage(density>1&&position?crisp(background):background,0,0)
      if(!position||!cardCanvas.width)return canvas
      const [x,y,w,h,b]=entry.boxes[position-1]||entry.boxes[0]
      g.save();g.beginPath();g.roundRect(x-.55,y-.55,w+1.1,h+1.1,16)
      g.clip();g.imageSmoothingQuality='high'
      const cw=cardCanvas.width,ch=cardCanvas.height
      // Фото не 3:4 Маркет не обрезает, а вписывает целиком на светлую подложку
      const fit=Math.abs(cw/ch*4/3-1)<.01?Math.max((w+2)/cw,(h+2)/ch):Math.min(w/cw,h/ch)
      g.fillStyle='#f3f2f0';g.fillRect(x-1,y-1,w+2,h+2)
      g.drawImage(cardCanvas,x+(w-fit*cw)/2,y+(h-fit*ch)/2,fit*cw,fit*ch)
      g.restore()
      g.drawImage(heart,x+231,y+10);g.drawImage(cart,x+214,y+b)
      if(tags){g.save();g.translate(x,y);drawTags(g);g.restore()}
      return canvas
    }
    const scene = scenes[theme];
    const slot = scene?.slots?.[position];
    if(!position||!cardCanvas.width){const token=Symbol();pending.set(canvas,token);const bg=await imageAt('./02_marketplace/'+scene.file);if(pending.get(canvas)===token){canvas.width=bg.width;canvas.height=bg.height;canvas.getContext('2d').drawImage(bg,0,0)}return canvas}
    if (!Array.isArray(slot)) throw new RangeError('Неизвестная позиция в выдаче');
    const request = Symbol();
    pending.set(canvas, request);
    const [background, mask] = await Promise.all([
      imageAt('./02_marketplace/' + scene.file),
      imageAt('./studio/' + theme + position + '.png')
    ]);
    if (pending.get(canvas) !== request) return canvas;
    const w = mask.naturalWidth, h = mask.naturalHeight;
    const tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    const ctx = tile.getContext('2d');
    const cw = cardCanvas.width, ch = cardCanvas.height;
    const scale = Math.max(w / cw, h / ch);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cardCanvas, (w - cw * scale) / 2, (h - ch * scale) / 2, cw * scale, ch * scale);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
    canvas.width = background.naturalWidth;
    canvas.height = background.naturalHeight;
    const output = canvas.getContext('2d');
    output.drawImage(background, 0, 0);
    output.drawImage(tile, ...slot);
    return canvas;
  };
})();
window.compose = compose;


