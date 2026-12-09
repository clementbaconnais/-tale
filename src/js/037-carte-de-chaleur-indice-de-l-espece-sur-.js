/* ---------- Carte de chaleur : indice de l'espèce sur toute la zone, à l'heure choisie ---------- */
const HEAT={on:false,layer:null,sp:null,data:null,D:null,hab:null,key:null,busy:false};
const HEAT_COL=[[.2,null],[.35,[120,190,220,110]],[.5,[40,160,170,150]],[.62,[120,200,80,175]],[.74,[250,200,40,195]],[.86,[245,110,40,210]],[2,[200,20,110,225]]];
async function heatRun(){
  if(map.getZoom()<11)return toast('Zoome davantage (niveau 11 ou plus)');
  if(HEAT.busy)return;HEAT.busy=true;const out=$('#hout');if(out)out.innerHTML='<p><span class="spin"></span> <span id="hprog">Préparation…</span></p>';
  const prog=t=>{const p=$('#hprog');if(p)p.textContent=t};
  try{
    const b=map.getBounds(),key=b.toBBoxString();
    if(!F.data||F.key!==key){const r=await findData(prog);F.data=r.data;F.stats=r.stats;F.key=key}
    const c=map.getCenter();
    if(S.data&&S.pt&&b.contains([S.pt.lat,S.pt.lon]))HEAT.D=S.data;else{prog('Météo et marée…');HEAT.D=await fetchConditions(c.lat,c.lng)}
    HEAT.sp=$('#fsp')?$('#fsp').value:S.sel;heatHab();HEAT.on=true;heatDraw();
  }catch(e){if(out)out.innerHTML='<p class="alert">Données indisponibles pour le moment (relief EMODnet ou météo).</p>'}
  HEAT.busy=false;renderFind();
}
/* Qualité du poste (0–1) pour chaque maille : profondeur, relief, nature du fond, épaves */
function heatHab(){
  const G=F.data.grid,sp=P(SPECIES.find(x=>x.id===HEAT.sp)),A=analyzeGrid(G,sp).sc,R=G.lats.length,C=G.lons.length,hab=[];
  const wr=F.data.wrecks||[],near=(la,lo)=>wr.some(w=>Math.abs(w.lat-la)<.003&&Math.abs(w.lon-lo)<.004);
  for(let r=0;r<R;r++){hab[r]=[];for(let c=0;c<C;c++){const z=G.z[r]&&G.z[r][c];
    if(z==null||z>=0||!A[r]||A[r][c]==null){hab[r][c]=null;continue}
    let v=A[r][c];const k=G.sub&&G.sub[r]&&G.sub[r][c];if(k&&sp.hab[k]!=null)v*=.55+.45*sp.hab[k];
    if(sp.struct!=='plat'&&near(G.lats[r],G.lons[c]))v=Math.min(1,v+.25);
    hab[r][c]=v}}
  HEAT.hab=hab;HEAT.spObj=sp;
}
function heatTimeScore(){const D=HEAT.D;if(!D)return null;const t=tNow();let h=D.hours[0];for(const x of D.hours)if(Math.abs(x.t-t)<Math.abs(h.t-t))h=x;return {h,s:score(HEAT.spObj,h,{}).s}}
function heatDraw(){
  if(!HEAT.on||!HEAT.hab)return;const G=F.data.grid,R=G.lats.length,C=G.lons.length,U=5,W=(C-1)*U+1,H=(R-1)*U+1,T=heatTimeScore();if(!T)return;
  const v=(r,c)=>{const x=HEAT.hab[r]&&HEAT.hab[r][c];return x==null?NaN:x};
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H);let best=0;
  for(let y=0;y<H;y++){const fr=y/U,r0=Math.min(R-2,Math.floor(fr)),ty=fr-r0;for(let x=0;x<W;x++){const fc=x/U,c0=Math.min(C-2,Math.floor(fc)),tx=fc-c0;
    const a=v(r0,c0),b=v(r0,c0+1),c=v(r0+1,c0),d=v(r0+1,c0+1);const hb=(a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty;if(!isFinite(hb))continue;
    best=Math.max(best,T.s*(.2+.8*hb));let col=null;for(const [lim,cc] of HEAT_COL)if(hb<lim){col=cc;break}
    if(col){const k=((H-1-y)*W+x)*4;im.data[k]=col[0];im.data[k+1]=col[1];im.data[k+2]=col[2];im.data[k+3]=col[3]}}}
  g.putImageData(im,0,0);
  const hy=(G.lats[R-1]-G.lats[0])/(R-1)/2,hx=(G.lons[C-1]-G.lons[0])/(C-1)/2,bb=[[G.lats[0]-hy,G.lons[0]-hx],[G.lats[R-1]+hy,G.lons[C-1]+hx]];
  const op=.3+.65*Math.pow(T.s/100,.7);
  if(HEAT.layer){HEAT.layer.setUrl(cv.toDataURL());HEAT.layer.setOpacity(op)}else HEAT.layer=L.imageOverlay(cv.toDataURL(),bb,{opacity:op,className:'pix-smooth',interactive:false}).addTo(map);
  HEAT.T=T;HEAT.best=Math.round(best);const e=$('#hinfo');if(e)e.innerHTML=heatInfo();
}
function heatInfo(){const T=HEAT.T;if(!T)return '';const r=reasons(score(HEAT.spObj,T.h,{}).f);
  return `<p class="sub" style="margin-top:6px"><b>${esc(HEAT.spObj.name)} · ${fD(T.h.t)} ${fT(T.h.t)}</b> : conditions ${T.s}/100${r.best.length?' (✓ '+r.best.map(k=>LABELS[k].toLowerCase()).join(', ')+')':''}${r.worst.length?' (✗ '+r.worst.map(k=>LABELS[k].toLowerCase()).join(', ')+')':''}, indice du meilleur secteur ${HEAT.best}/100. Les couleurs montrent les meilleurs postes ; la carte est d'autant plus visible que les conditions sont bonnes. Fais glisser le curseur du temps pour comparer.</p>`}
function heatOff(){HEAT.on=false;if(HEAT.layer){map.removeLayer(HEAT.layer);HEAT.layer=null}renderFind()}
function heatHTML(){
  return `<h3>Carte de chaleur</h3>
  <div class="row"><button class="btn ${HEAT.on?'':'pri'}" id="hgo">${HEAT.on?'Recalculer sur la zone affichée':'Afficher pour la zone visible'}</button>${HEAT.on?'<button class="btn" id="hoff">Effacer</button>':''}</div>
  <div id="hout">${HEAT.on?`<div class="hleg">${HEAT_COL.slice(1).map(([l,c],i)=>`<span style="background:rgba(${c[0]},${c[1]},${c[2]},${c[3]/255})">${['','','moyen','','bon','','excellent'][i+1]||''}</span>`).join('')}</div><div id="hinfo">${heatInfo()}</div>`:''}</div>
  <p class="note" style="margin-top:6px">Colore la mer selon la qualité du poste pour l'espèce choisie : profondeur, relief, nature du fond et épaves pour chaque secteur (maille d'environ 100 m). L'opacité et l'indice suivent les conditions (marée, lumière, houle, vent, saison) à l'heure du curseur. Plus c'est chaud, plus c'est prometteur.</p>`;
}
function heatBind(){const g=$('#hgo');if(g)g.onclick=heatRun;const o=$('#hoff');if(o)o.onclick=heatOff;}

