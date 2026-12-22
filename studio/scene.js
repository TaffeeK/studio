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
  function darkScene(bg,boxes,bannerHeight,keep=[]){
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
      const delta=(22+.89*(255-y)-y)*t
      p[i]+=delta;p[i+1]+=delta+2*t;p[i+2]+=delta+7*t
    }
    g.putImageData(frame,0,0)
    const top=boxes.filter(b=>b[1]<400)
    g.beginPath()
    if(bannerHeight!==0)g.rect(0,0,w,bannerHeight??Math.round(55*w/1265))
    for(const [x,y,width,height] of [...boxes,...keep])g.roundRect(x,y,width,height,15)
    if(top.length===4&&top[0][2]<185){
      const [x,y,width,height]=top.reduce((a,b)=>a[0]>b[0]?a:b)
      g.roundRect(x+width+12,y,width,height,15)
    }
    g.clip();g.drawImage(bg,0,0)
    cachedDark={bg,canvas}
    return canvas
  }
  // Extract the original marketplace pixels. Transparent margins define the glow,
  // so neither the old product image nor a circular backing appears around them.
  function restoreControls(g,bg,x,y,w,h,b){
    const tile=document.createElement('canvas')
    function copy(left,top,size,mask,color){
      tile.width=tile.height=size
      const c=tile.getContext('2d')
      c.beginPath()
      mask(c)
      c.clip()
      c.drawImage(bg,-left,-top)
      g.save()
      g.shadowColor=color;g.shadowBlur=11
      g.drawImage(tile,left,top)
      g.shadowBlur=0;g.shadowColor='rgba(255,255,255,.78)'
      for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
        g.shadowOffsetX=dx;g.shadowOffsetY=dy
        g.drawImage(tile,left,top)
      }
      g.restore()
    }
    // Keep the screenshot inside a smooth, supersampled matte. The white
    // rim hides JPEG colour bleed without retracing the original inner icon.
    const scale=4,side=36,left=x+w-(w<190?44:43),top=y+9
    tile.width=tile.height=side*scale
    const matte=tile.getContext('2d')
    matte.scale(scale,scale)
    matte.beginPath()
    matte.moveTo(18,10.9)
    matte.bezierCurveTo(13.3,6.1,5.9,8.6,5.9,15.3)
    matte.bezierCurveTo(5.9,20.3,12.8,25.1,17.1,28)
    matte.quadraticCurveTo(18,28.6,18.9,28)
    matte.bezierCurveTo(23.2,25.1,30.1,20.3,30.1,15.3)
    matte.bezierCurveTo(30.1,8.6,22.7,6.1,18,10.9)
    matte.closePath()
    matte.save()
    matte.clip()
    matte.drawImage(bg,-left,-top)
    matte.restore()
    matte.lineJoin='round'
    matte.lineWidth=2.3
    matte.strokeStyle='white'
    matte.stroke()
    g.save()
    g.shadowColor='rgba(255,255,255,.78)'
    g.shadowBlur=10
    g.drawImage(tile,left,top,side,side)
    g.restore()
    const size=b+2
    copy(x+w-b-1,y+h-b-1,size,c=>c.roundRect(0,0,size,size,16),'rgba(255,212,32,.85)')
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
      const bg=await imageAt(entry.url)
      if(pending.get(canvas)!==request)return canvas
      if(images.size>9)images.delete(images.keys().next().value)
      canvas.width=bg.naturalWidth*density;canvas.height=bg.naturalHeight*density
      const g=canvas.getContext('2d')
      g.scale(density,density)
      g.imageSmoothingQuality='high'
      const background=dark?darkScene(bg,entry.boxes,entry.bannerHeight,entry.keep):bg
      g.drawImage(density>1&&position?crisp(background):background,0,0)
      if(!position||!cardCanvas.width)return canvas
      const [x,y,w,h,b]=entry.boxes[position-1]||entry.boxes[0]
      g.save();g.beginPath();g.roundRect(x-.55,y-.55,w+1.1,h+1.1,14)
      g.clip();g.imageSmoothingQuality='high'
      const scale=Math.max((w+2)/cardCanvas.width,(h+2)/cardCanvas.height)
      g.drawImage(cardCanvas,x+(w-scale*cardCanvas.width)/2,y+(h-scale*cardCanvas.height)/2,scale*cardCanvas.width,scale*cardCanvas.height)
      restoreControls(g,bg,x,y,w,h,b)
      g.restore()
      if(tags){
        g.save()
        g.translate(x,y);g.scale(w/170,h/227)
        g.font='bold 8px Arial';g.textBaseline='middle'
        for(const [top,color,label,width] of [[195,'#16b48a','0·0·6 СПЛИТ',55],[208,'#fa5a34','20 Б / ОТЗЫВ',62]]){
          g.fillStyle=color;g.beginPath();g.roundRect(5,top,width,11,3);g.fill()
          g.fillStyle='white';g.fillText(label,8,top+6,width-6)
        }
        g.restore()
      }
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


