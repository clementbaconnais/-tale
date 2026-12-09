/* ---------- Relief ombré et isobathes calculés sur le relief EMODnet (maille ~115 m) ---------- */
const RELO={layer:L.layerGroup(),key:null,busy:false,ren:L.canvas({padding:.3})};
const ISO_LV=[2,5,10,15,20,30,40,50,75,100];
const RELO_NAME='Relief ombré et isobathes (EMODnet)';
overlays[RELO_NAME]=RELO.layer;
function isoColor(d){return d<=5?'#0b7a8a':d<=10?'#0a6aa0':d<=20?'#1d4f9c':d<=50?'#3b3c99':'#58307f'}
/* marching squares : segments d'une courbe de niveau dans une grille g[y][x] */
function isoSegs(g,lv){const segs=[],H=g.length,W=g[0].length;
  for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const a=g[y][x],b=g[y][x+1],c=g[y+1][x+1],d=g[y+1][x];if(a==null||b==null||c==null||d==null)continue;
    const idx=(a>lv?8:0)|(b>lv?4:0)|(c>lv?2:0)|(d>lv?1:0);if(idx===0||idx===15)continue;
    const t=(p,q)=>(lv-p)/(q-p),T=[x+t(a,b),y],R=[x+1,y+t(b,c)],B=[x+t(d,c),y+1],Lf=[x,y+t(a,d)];
    const tab={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[Lf,T],[B,R]],6:[[T,B]],7:[[Lf,T]],8:[[Lf,T]],9:[[T,B]],10:[[Lf,B],[T,R]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]};
    for(const s of tab[idx])segs.push(s)}
  return segs}
async function reloLoad(){
  if(!map.hasLayer(RELO.layer)||RELO.busy)return;
  if(map.getZoom()<10){RELO.layer.clearLayers();RELO.key=null;return}
  const b=map.getBounds().pad(.15),s=b.getSouth(),n=b.getNorth(),w=b.getWest(),e=b.getEast(),key=[s,n,w,e].map(v=>v.toFixed(3)).join(',');
  if(RELO.key&&(()=>{const [s0,n0,w0,e0]=RELO.key.split(',').map(Number),vb=map.getBounds();return s0<=vb.getSouth()&&n0>=vb.getNorth()&&w0<=vb.getWest()&&e0>=vb.getEast()&&RELO.z>=map.getZoom()-1})())return;
  const cell=1/960,st=Math.max(1,Math.ceil(Math.max(n-s,e-w)/cell/170));
  RELO.busy=true;
  try{const j=await getJSON(`${ERDDAP}?elevation%5B(${s.toFixed(5)}):${st}:(${n.toFixed(5)})%5D%5B(${w.toFixed(5)}):${st}:(${e.toFixed(5)})%5D`);
    const rows=j.table.rows,lats=[...new Set(rows.map(r=>r[0]))].sort((a,b)=>b-a),lons=[...new Set(rows.map(r=>r[1]))].sort((a,b)=>a-b);
    const yi=new Map(lats.map((v,i)=>[v,i])),xi=new Map(lons.map((v,i)=>[v,i])),H=lats.length,W=lons.length;
    const g=[...Array(H)].map(()=>new Array(W).fill(null));for(const [la,lo,el] of rows)g[yi.get(la)][xi.get(lo)]=el;
    if(H<3||W<3)throw 0;
    /* ombrage : lumière du nord-ouest, exagération verticale */
    const K=3,cv=document.createElement('canvas');cv.width=(W-1)*K;cv.height=(H-1)*K;const ctx=cv.getContext('2d'),img=ctx.createImageData(cv.width,cv.height);
    const dx=(lons[1]-lons[0])*111320*Math.cos(s*Math.PI/180),dy=(lats[0]-lats[1])*111320,ex=6;
    const at=(fy,fx)=>{const y0=Math.min(H-2,Math.floor(fy)),x0=Math.min(W-2,Math.floor(fx)),ty=fy-y0,tx=fx-x0,v=[g[y0][x0],g[y0][x0+1],g[y0+1][x0],g[y0+1][x0+1]];if(v.some(q=>q==null))return null;return v[0]*(1-tx)*(1-ty)+v[1]*tx*(1-ty)+v[2]*(1-tx)*ty+v[3]*tx*ty};
    for(let py=0;py<cv.height;py++)for(let px=0;px<cv.width;px++){const fy=py/K,fx=px/K,z=at(fy,fx);const o=(py*cv.width+px)*4;if(z==null||z>=0){img.data[o+3]=0;continue}
      const zx=(at(fy,Math.min(W-1.001,fx+.5))-at(fy,Math.max(0,fx-.5)))/dx,zy=(at(Math.max(0,fy-.5),fx)-at(Math.min(H-1.001,fy+.5),fx))/dy;
      if(isNaN(zx)||isNaN(zy)){img.data[o+3]=0;continue}
      const nx=-zx*ex,ny=-zy*ex,nz=1,len=Math.hypot(nx,ny,nz),lx=-.5,ly=.5,lz=.7,ll=Math.hypot(lx,ly,lz),sh=(nx*lx+ny*ly+nz*lz)/(len*ll);
      const dark=Math.max(0,Math.min(1,(.95-sh)*2.2)),light=Math.max(0,Math.min(1,(sh-.95)*6));
      if(dark>light){img.data[o]=8;img.data[o+1]=30;img.data[o+2]=60;img.data[o+3]=Math.round(dark*150)}else{img.data[o]=255;img.data[o+1]=255;img.data[o+2]=255;img.data[o+3]=Math.round(light*110)}}
    ctx.putImageData(img,0,0);
    RELO.layer.clearLayers();
    L.imageOverlay(cv.toDataURL(),[[lats[H-1],lons[0]],[lats[0],lons[W-1]]],{opacity:.9,interactive:false}).addTo(RELO.layer);
    const toLL=p=>[lats[0]-(p[1])*(lats[0]-lats[H-1])/(H-1),lons[0]+p[0]*(lons[W-1]-lons[0])/(W-1)];
    for(const lv of ISO_LV){const segs=isoSegs(g,-lv);if(!segs.length)continue;
      L.polyline(segs.map(sg=>sg.map(toLL)),{renderer:RELO.ren,color:isoColor(lv),weight:lv%10===0||lv===5?1.6:1,opacity:.85,dashArray:lv===2?'3 3':null}).bindTooltip(`Isobathe ${lv} m`,{sticky:true}).addTo(RELO.layer)}
    RELO.key=key;RELO.z=map.getZoom();
  }catch(err){toast('Relief détaillé indisponible ici')}
  RELO.busy=false;
}
map.on('moveend',()=>{clearTimeout(RELO.t);RELO.t=setTimeout(reloLoad,300)});
RELO.layer.on('add',()=>{RELO.key=null;setTimeout(reloLoad,0)});

