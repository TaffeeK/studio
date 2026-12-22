// Input must be a fresh copy of the source raster on each render.
function tint(imageData, colors, strength, id) {
  const {data:p,width:w,height:h}=imageData;
  const amount=Math.min(1,Math.max(0,Number(strength)));
  if(!amount) return imageData;
  const legacy=/^O[1-9]$/.test(id);
  const rgb=colors.map(s=>{
    let hex=s.replace(/^#/,'');
    if(hex.length===3) hex=hex.replace(/./g,'$&$&');
    const c=parseInt(hex,16);
    return [c>>16,(c>>8)&255,c&255];
  });
  const u=(v)=>Math.min(1,Math.max(0,v));
  const smooth=v=>{v=u(v);return v*v*(3-2*v)};
  // Coordinate system is 300 by 400, independent of export resolution.
  const left=legacy?22:23, right=legacy?(id==='O2'?111:122):140;
  const top=legacy?141:134, bottom=legacy?223:227;
  const bg=rgb[2], peak=Math.max(...bg,1);
  const gain=bg.map(v=>v/peak*(.58+.42*peak/255));
  // Fade just outside artwork. Never freeze a rectangular block of background.
  function protect(x,y,l,t,r,b,falloff=2){
    return 1-smooth(Math.max(l-x,x-r,t-y,y-b,0)/falloff)
  }
  const flagX=legacy?141:165,flagEnd=legacy?153:189;
  for(let j=0;j<h;j++){
    const y=(j+.5)*400/h;
    const t=y>350?smooth((y*1.5-548)/15):y<55?smooth((y-31)/12):smooth((y-top)/(bottom-top));
    const c=rgb[0].map((v,k)=>(v+(rgb[1][k]-v)*t)/255);
    const strip=smooth((y-top+10)/10)*smooth((bottom+8-y)/8);
    for(let i=0;i<w;i++){
      const x=(i+.5)*300/w, k=4*(j*w+i);
      if(!p[k+3]) continue;
      const r=p[k],g=p[k+1],b=p[k+2],v=Math.max(r,g,b),lo=Math.min(r,g,b);
      const bolt=y>=363&&y<=377&&x>=112&&x<122;
      const icon=bolt||(y>=30&&y<=44&&x>=32&&x<(legacy?55:60));
      const digit=icon?smooth((v-20)/175):strip && x>left-14 && x<right+7 ?
        strip*smooth((x-left+14)/14)*smooth((right+7-x)/7)*smooth((v-29)/106) : 0;
      // Restrict scene tint to cool chromatic light. Leave neutral metal, text
      // and warm sparks alone. Preserve gradients and specular highlights.
      let lock=0;
      if(y>23&&y<50){
        lock=Math.max(protect(x,y,32,30,legacy?117:132,45),
                      protect(x,y,flagX-1,29,flagEnd+1,46));
      }
      if(legacy){
        // Small Brazilian flags on the second badge and the 3D gift cards.
        if(id!=='O2'&&y>169&&y<197)lock=protect(x,y,257,172,278,193);
        if(id==='O3'&&y>284&&y<338)lock=protect(x,y,127,290,168,331,4);
        if(id==='O5'&&y>234&&y<258)lock=protect(x,y,239,238,258,253);
      }
      // Protect bright neutral glyphs, not their surroundings or counters.
      const neutral=smooth((lo-54)/55)*(1-smooth((v-lo-38)/40));
      const scene=(1-lock)*(1-neutral)*(1-digit)*smooth((b-r+19)/29)*smooth((b-lo-3)/23)*smooth((v-5)/28);
      if(scene+digit<.0001) continue;
      const d=amount*digit,s=amount*scene,keep=1-d-s;
      const shine=smooth((lo-197)/58)*.91;
      const value=icon?255:(.8*v+.2*lo);
      const spec=shine*value*d+lo*s, dye=(1-shine)*value*d, light=(v-lo)*s;
      p[k]=r*keep+spec+dye*c[0]+light*gain[0];
      p[k+1]=g*keep+spec+dye*c[1]+light*gain[1];
      p[k+2]=b*keep+spec+dye*c[2]+light*gain[2];
    }
  }
  return imageData;
}

// Per-element overrides. Classify against the untouched source, never against a
// previously recolored pixel. Coordinates below use a 720 x 960 design grid.
function partsTint(imageData, original, parts, id, inspect=null) {
  const {data:dst,width:w,height:h}=imageData, src=original.data;
  if(original.width!==w || original.height!==h) throw Error('Image dimensions must match');
  const legacy=/^O[1-9]$/.test(id), active=Object.create(null);
  let count=0;
  for(const [key,item] of Object.entries(parts||{})){
    if(!item || !(item.amount>0) || !/^#[a-f0-9]{6}$/i.test(item.color)) continue;
    const n=parseInt(item.color.slice(1),16);
    active[key]=[n>>16,(n>>8)&255,n&255,Math.min(1,item.amount/100)];
    count++;
  }
  if(!count&&!inspect) return imageData;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const fade=t=>{t=clamp(t);return t*t*(3-2*t)};
  function pill(x,y,l,t,r,b,rad){
    const dx=Math.abs(x-(l+r)*.5)-(r-l)*.5+rad,dy=Math.abs(y-(b+t)*.5)-(b-t)*.5+rad;
    return Math.sqrt(Math.max(dx,0)**2+Math.max(dy,0)**2)+Math.min(Math.max(dx,dy),0)-rad;
  }
  const oldCard={O1:[317,539,478,799],O3:[204,588,409,829],O4:[360,512,669,854],
    O5:[402,509,642,846],O6:[195,572,489,777],O7:[380,487,600,818],
    O8:[404,500,603,822],O9:[353,499,535,813]}[id];
  const oldCoin={O1:[559,644,125],O2:[544,675,144],O3:[553,649,119],O4:[210,728,92],
    O5:[248,703,77],O6:[588,724,99],O7:[237,686,107],O8:[331,748,95],O9:[557,736,91]}[id];
  let k,hi,lo,lum;
  function apply(key,mask,mode){
    if(mask<=0)return;
    if(inspect){inspect(k>>2,key,mask);return}
    const c=active[key]; if(!c)return;
    const a=c[3]*mask;
    // Fills use a small residual of the source texture. Metal retains modeled light.
    let gain=1, white=0;
    if(mode===1){gain=.89;white=lum*.11}
    if(mode===2){gain=.22+.81*lum/255;white=fade((lum-217)/38)*64}
    if(mode===3){gain=.13+.92*hi/255;white=fade((lo-144)/111)*178}
    if(mode===4){gain=.54+.46*hi/255;white=fade((lo-170)/85)*118}
    for(let z=0;z<3;z++) dst[k+z]+=a*(Math.min(255,c[z]*gain+white)-dst[k+z]);
  }
  // Project a rounded card onto the four corners of the photographed object.
  function productMask(x,y){
    const t=(y-548+.145*(x-296))/263;
    const dx=x-296-63*t,dy=y-548+dx*(.145+.109*t);
    return fade((1.5-pill(dx,dy,0,0,144,256,11))/3);
  }
  for(let j=0;j<h;j++){
    const y=(j+.5)*960/h;
    for(let i=0;i<w;i++){
      k=(j*w+i)*4;if(!src[k+3])continue;
      const x=(i+.5)*720/w,r=src[k],g=src[k+1],b=src[k+2];
      hi=Math.max(r,g,b);lo=Math.min(r,g,b);lum=.26*r+.65*g+.09*b;
      if(y>58&&y<125){
        const first=x<(legacy?324:354);
        const d=legacy?(first?pill(x,y,55,65,319,121,27):pill(x,y,329,67,648,119,26))
          :(first?pill(x,y,54,63,345,117,27):pill(x,y,363,63,665,117,27));
        if(d<1.7){
          if(!first && x>=(legacy?353:393)&&x<=(legacy?392:456)&&y>=(legacy?80:70)&&y<=(legacy?109:111))continue;
          if(d>-3.2){apply('outlines',fade((Math.max(r,b)-35)/146),0);continue}
          const icon=first&&x<(legacy?137:149);
          const letter=icon?fade((hi-36)/150):fade((lo-45)/141);
          apply('badges',1-letter,1);
          if(!icon)apply(first?'via':'country',letter,0);
          continue;
        }
      }
      if(y>850&&y<931){
        const d=legacy?pill(x,y,247,854,562,922,17):pill(x,y,247,856,561,921,18);
        if(d<0){
          // The lightning icon belongs to the same gradient as VIA and the amount.
          if(x>268&&x<293&&y>871&&y<905&&hi>60&&hi-lo>24)continue;
          const glyph=fade((hi-67)/139);
          apply('delivery',1-glyph,1);
          apply('shipping',glyph,0);
          continue;
        }
      }
      // The diagonal glow crosses the old header boundary. Assign the entire
      // strip to one mask and exclude it from the upper lightning layer.
      const axis=y+.558*x-819;
      const beam=fade((80-Math.abs(axis))/40)*fade((x-50)/165);
      let foreground=0;
      if(y<552){
        const title=x>49&&x<669&&y>144&&y<(legacy?257:255);
        const sub=x>51&&x<449&&y>(legacy?265:266)&&y<300;
        const brl=legacy?(x>(id==='O2'?296:317)&&x<(id==='O2'?441:466)&&y>398&&y<469)
                         :(x>352&&x<504&&y>393&&y<460);
        const numeral=fade((x-26)/25)*fade(((legacy?317:349)-x)/16)*fade((y-300)/20)*fade((552-y)/12);
        const mask=title?fade((lo-39)/77):sub?fade((lo-39)/102):brl?fade((lo-50)/140):0;
        const field=1-mask;
        const lightning=fade((hi-36)/96)*(1-fade((lo-92)/93))*fade((405-y)/68)*fade((b-r+9)/32);
        // Use a continuous weight everywhere, including the glow around the number.
        const keep=1-numeral*fade((hi-36)/72);
        foreground=1-field*keep;
        if(inspect&&1-keep>.25)inspect(k>>2,y<427?'digitTop':'digitBottom',1-keep);
        const sky=fade((533-y)/203);
        apply('sky',sky*field*keep*(1-lightning)*(1-beam),1);
        apply('lightning',field*keep*lightning*(1-beam),3);
        if(mask)apply(title?'steam':sub?'sub':'currency',mask,title?2:0);
        if(y<325)continue;
      }
      if(legacy&&((id==='O1'&&x>404&&x<476&&y>501&&y<590)||
         (id==='O3'&&x>299&&x<410&&y>690&&y<800)||
         (id==='O5'&&x>559&&x<628&&y>554&&y<620)))continue;
      let card=0,coin=0;
      if(legacy){
        if(oldCard)card=fade((3-pill(x,y,...oldCard,20))/8);
        if(oldCoin)coin=fade((oldCoin[2]+4-Math.sqrt((x-oldCoin[0])**2+(y-oldCoin[1])**2))/8);
      }else if(y>512&&y<810){
        if(x>287&&x<508)card=productMask(x,y);
        const ex=x-568-.098*(y-648),ey=y-648;
        coin=fade((1.012-Math.sqrt((ex/113)**2+(ey/125)**2))/.024);
      }
      if(card)apply('product',card,3);
      if(coin)apply('emblem',coin*(1-card),2);
      const remaining=(1-card)*(1-coin)*(1-foreground);

      apply('beam',remaining*beam,3);
      apply('floor',remaining*(1-beam)*fade((y-536)/237),3);
    }
  }
  return imageData;
}
