/* ---------- Relief détaillé : carte des pentes, isobathes fines, profil du fond ---------- */
const SLOPE={layer:null,info:''};
const PROF={mode:0,a:null,b:null,layer:null,data:null,html:''};
async function fetchGridBounds(onProg){
  const b=map.getBounds(),cLat=b.getCenter().lat,cLon=b.getCenter().lng;
  const hl=Math.min(.12,(b.getNorth()-b.getSouth())/2),hw=Math.min(.18,(b.getEast()-b.getWest())/2);
  const s=cLat-hl,n=cLat+hl,w=cLon-hw,e=cLon+hw;
  const N=Math.min(90,Math.max(30,Math.round(2*hw*960))),rowsN=Math.max(15,Math.min(100,Math.round(N*hl/(hw*Math.cos(cLat*Math.PI/180)))));
  const lats=[...new Array(rowsN)].map((_,i)=>s+(n-s)*i/(rowsN-1)),lons=[...new Array(N)].map((_,j)=>w+(e-w)*j/(N-1));
  const z=new Array(rowsN).fill(null);let done=0,fail=0;const queue=[...lats.keys()];
  await Promise.all([...new Array(6)].map(async()=>{while(queue.length){const i=queue.shift(),la=lats[i].toFixed(5);
    try{const arr=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${w.toFixed(5)}%20${la},${e.toFixed(5)}%20${la})`);z[i]=lons.map((_,j)=>{const v=arr[Math.round(j*(arr.length-1)/(N-1))];return v==null?null:+v})}catch(err){fail++;z[i]=lons.map(()=>null)}
    done++;if(onProg)onProg(done/rowsN)}}));
  if(fail>rowsN/2)throw new Error('relief indisponible');
  return {lats,lons,z,s,n,w,e,dx:(e-w)/(N-1)*111320*Math.cos(cLat*Math.PI/180),dy:(n-s)/(rowsN-1)*111320};
}
const SLOPE_COL=[[2,null],[4,[255,214,0]],[8,[255,140,0]],[15,[230,40,40]],[999,[150,0,90]]];
async function runSlope(){
  if(map.getZoom()<11){toast('Zoome davantage (niveau 11 ou plus)');return}
  $('#slout').innerHTML='<p><span class="spin"></span> <span id="slprog">Relief 0 %</span></p>';
  let G;try{G=await fetchGridBounds(p=>{const e=$('#slprog');if(e)e.textContent='Relief '+Math.round(p*100)+' %'})}catch(err){$('#slout').innerHTML='<p class="alert">Relief indisponible pour le moment (serveur EMODnet).</p>';return}
  const {lats,lons,z,dx,dy}=G,R=lats.length,C=lons.length,U=6;
  const W=(C-1)*U+1,H=(R-1)*U+1;
  // profondeur interpolée (bilinéaire), terre = NaN
  const dAt=(r,c)=>{const v=z[r]&&z[r][c];return v==null?NaN:v};
  const field=new Float32Array(W*H);
  for(let y=0;y<H;y++){const fr=y/U,r0=Math.min(R-2,Math.floor(fr)),ty=fr-r0;for(let x=0;x<W;x++){const fc=x/U,c0=Math.min(C-2,Math.floor(fc)),tx=fc-c0;
    const a=dAt(r0,c0),b=dAt(r0,c0+1),c=dAt(r0+1,c0),d=dAt(r0+1,c0+1);
    field[y*W+x]=(a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty}}
  let dmin=Infinity,dmax=-Infinity;for(const v of field)if(v<0){dmin=Math.min(dmin,-v);dmax=Math.max(dmax,-v)}
  if(!isFinite(dmin)){$('#slout').innerHTML='<p class="sub">Pas de fond marin dans cette zone.</p>';return}
  const range=dmax-dmin,step=range<=10?1:range<=25?2:range<=60?5:10;
  const px=dx/U,py=dy/U,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H);
  let maxSl=0;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,v=field[i];if(!(v<0))continue;
    const l=field[i-1],r=field[i+1],u=field[i-W],dn=field[i+W];
    const gx=((r<0?r:0)-(l<0?l:0))/(2*px),gy=((dn<0?dn:0)-(u<0?u:0))/(2*py),sl=Math.hypot(gx,gy)*100;if(isFinite(sl))maxSl=Math.max(maxSl,sl);
    const k=((H-1-y)*W+x)*4;let col=null;for(const [lim,cc] of SLOPE_COL)if(sl<lim){col=cc;break}
    if(col){im.data[k]=col[0];im.data[k+1]=col[1];im.data[k+2]=col[2];im.data[k+3]=150}
    // isobathe : changement de tranche avec le voisin de droite ou du dessous
    const b0=Math.floor(-v/step),br=r<0?Math.floor(-r/step):b0,bd=dn<0?Math.floor(-dn/step):b0;
    if(br!==b0||bd!==b0){const major=(Math.max(b0,br,bd)*step)%(step*5)===0;im.data[k]=major?10:20;im.data[k+1]=major?40:70;im.data[k+2]=major?90:140;im.data[k+3]=major?235:190}}
  g.putImageData(im,0,0);
  const hy=(G.n-G.s)/(R-1)/2,hx=(G.e-G.w)/(C-1)/2;
  if(SLOPE.layer)map.removeLayer(SLOPE.layer);
  SLOPE.layer=L.imageOverlay(cv.toDataURL(),[[G.s-hy,G.w-hx],[G.n+hy,G.e+hx]],{opacity:.9,className:'pix-smooth',interactive:false}).addTo(map);
  SLOPE.info=`<div style="margin-top:8px">${sw('rgb(255,214,0)','Pente 2 à 4 % : léger relief')}${sw('rgb(255,140,0)','Pente 4 à 8 % : cassure')}${sw('rgb(230,40,40)','Pente 8 à 15 % : forte cassure, tombant')}${sw('rgb(150,0,90)','Plus de 15 % : mur, tête de roche')}${sw('rgb(20,70,140)',`Isobathes tous les ${step} m (trait foncé tous les ${step*5} m)`,'line')}
   <p class="sub">Profondeurs de ${r0(dmin)} à ${r0(dmax)} m dans la zone · pente maximale ${r0(maxSl)} %. Relief EMODnet, maille d'environ 100 m lissée : les pentes réelles des tombants rocheux sont souvent plus fortes. Pour le détail au mètre, combine avec la couche « Relief » (Litto3D) là où elle existe.</p></div>`;
  renderFind();
}
function profReset(){PROF.mode=0;PROF.a=PROF.b=null;PROF.data=null;PROF.html='';if(PROF.layer){map.removeLayer(PROF.layer);PROF.layer=null}}
function hav(a,b){const R=6371000,t=Math.PI/180,dLa=(b.lat-a.lat)*t,dLo=(b.lng-a.lng)*t,x=Math.sin(dLa/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
async function profClick(ll){
  if(!PROF.layer)PROF.layer=L.layerGroup().addTo(map);
  if(!PROF.a){PROF.a=ll;L.circleMarker(ll,{radius:7,color:'#fff',weight:2,fillColor:'#c0136c',fillOpacity:1}).addTo(PROF.layer);toast('Touche maintenant le point d\'arrivée');return}
  PROF.b=ll;PROF.mode=0;L.circleMarker(ll,{radius:7,color:'#fff',weight:2,fillColor:'#0a5d78',fillOpacity:1}).addTo(PROF.layer);
  L.polyline([PROF.a,PROF.b],{color:'#c0136c',weight:3,dashArray:'6 5'}).addTo(PROF.layer);
  showTab('find');PROF.html='<p><span class="spin"></span> Calcul du profil…</p>';renderFind();
  try{const arr=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${PROF.a.lng.toFixed(5)}%20${PROF.a.lat.toFixed(5)},${PROF.b.lng.toFixed(5)}%20${PROF.b.lat.toFixed(5)})`);
    const dist=hav(PROF.a,PROF.b),pts=arr.map((v,i)=>({x:dist*i/(arr.length-1),z:v==null?null:+v}));
    // plus forte cassure sur ~100 m
    const step=dist/(arr.length-1);let best={drop:0};
    // tronçons continus de pente >= 1,5 % dans le même sens : la cassure entière, du haut au bas
    const zc=pts.map(p=>p.z==null?null:Math.min(0,p.z));let run=null;
    const close=()=>{if(run){const dd=Math.abs(zc[run.j]-zc[run.i]);if(dd>best.drop)best={drop:dd,i:run.i,j:run.j};run=null}};
    for(let i=0;i+1<zc.length;i++){const a=zc[i],b=zc[i+1];if(a==null||b==null||a>=0||b>=0){close();continue}
      const sl=(b-a)/step,sg=Math.sign(sl);if(Math.abs(sl)>=.015){if(run&&run.sg===sg)run.j=i+1;else{close();run={i,j:i+1,sg}}}else close()}
    close();const k=best.drop?best.j-best.i:1;
    PROF.data={pts,dist,best};
    const wz=pts.filter(p=>p.z!=null&&p.z<0).map(p=>-p.z);
    PROF.html=`<div class="fig" id="prfig" style="height:190px;margin-top:10px"><svg id="prsvg"></svg></div>
     <p class="sub">Distance ${dist<1000?r0(dist)+' m':r1(dist/1000)+' km'} · profondeur de ${wz.length?r0(Math.min(...wz)):'—'} à ${wz.length?r0(Math.max(...wz)):'—'} m${best.drop>=1?` · <b style="color:var(--mag)">plus forte cassure : de ${r0(-zc[best.i])} à ${r0(-zc[best.j])} m sur ${r0(k*step)} m (pente moyenne ${r0(best.drop/(k*step)*100)} %)</b>, à ${r0(pts[best.i].x)} m du départ`:' · pas de cassure marquée'}.</p>
     <p class="sub">Point magenta = départ, point bleu = arrivée. Relief EMODnet (maille d'environ 100 m).</p><div class="row"><button class="btn sm" id="prnew">Nouveau profil</button></div>`;
    if(best.drop>=1)L.polyline([[PROF.a.lat+(PROF.b.lat-PROF.a.lat)*pts[best.i].x/dist,PROF.a.lng+(PROF.b.lng-PROF.a.lng)*pts[best.i].x/dist],[PROF.a.lat+(PROF.b.lat-PROF.a.lat)*pts[best.j].x/dist,PROF.a.lng+(PROF.b.lng-PROF.a.lng)*pts[best.j].x/dist]],{color:'#ff8c00',weight:7,opacity:.9}).bindTooltip('Plus forte cassure').addTo(PROF.layer);
  }catch(err){PROF.html='<p class="alert">Profil indisponible pour le moment (serveur EMODnet).</p>'}
  renderFind();
}
const prRO=new ResizeObserver(()=>drawProfile());
function drawProfile(){
  const f=$('#prfig');if(!f||!PROF.data)return;prRO.observe(f);const sv=f.querySelector('svg'),W=f.clientWidth,H=f.clientHeight;if(!W)return;
  const {pts,dist,best}=PROF.data,zs=pts.filter(p=>p.z!=null).map(p=>p.z);if(!zs.length)return;
  const top=Math.max(0,...zs),bot=Math.min(...zs),X=x=>36+(W-46)*x/dist,Y=v=>10+(H-34)*(top-v)/((top-bot)||1);
  let g='';const ticks=[];const st=(top-bot)<=10?2:(top-bot)<=30?5:(top-bot)<=80?10:20;for(let v=Math.ceil(bot/st)*st;v<=top;v+=st)ticks.push(v);
  ticks.forEach(v=>{g+=`<line x1="36" x2="${W-10}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="32" y="${Y(v)+4}" font-size="10.5" text-anchor="end" fill="var(--mute)">${-v}</text>`});
  if(top>0)g+=`<line x1="36" x2="${W-10}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--sea)" stroke-dasharray="3 3"/>`;
  const line=pts.filter(p=>p.z!=null).map((p,i)=>(i?'L':'M')+X(p.x).toFixed(1)+','+Y(p.z).toFixed(1)).join('');
  g+=`<path d="${line}L${X(dist)},${H-24}L${X(0)},${H-24}Z" fill="var(--sea2)"/><path d="${line}" fill="none" stroke="var(--sea)" stroke-width="2"/>`;
  if(best.drop>=1){const seg=pts.slice(best.i,best.j+1).filter(p=>p.z!=null);g+=`<path d="${seg.map((p,i)=>(i?'L':'M')+X(p.x).toFixed(1)+','+Y(p.z).toFixed(1)).join('')}" fill="none" stroke="#ff8c00" stroke-width="5" stroke-linecap="round"/>`}
  g+=`<text x="36" y="${H-8}" font-size="10.5" fill="var(--mute)">0</text><text x="${W-10}" y="${H-8}" font-size="10.5" text-anchor="end" fill="var(--mute)">${dist<1000?r0(dist)+' m':r1(dist/1000)+' km'}</text><text x="4" y="10" font-size="10" fill="var(--mute)">m</text>`;
  sv.innerHTML=g;
}

