/* ---------- Pourquoi ce spot ? ---------- */
async function ndfAt(lat,lon){
  const d=.0008,u=`https://services.data.shom.fr/INSPIRE/wms/v?service=WMS&version=1.3.0&request=GetFeatureInfo&layers=NDF_BDD_WLD_WGS84G_WMS&query_layers=NDF_BDD_WLD_WGS84G_WMS&styles=&crs=EPSG:4326&bbox=${lat-d},${lon-d},${lat+d},${lon+d}&width=11&height=11&i=5&j=5&info_format=application/json&feature_count=1`;
  try{const j=await getJSON(u);const t=j.features&&j.features[0]&&j.features[0].properties.typelem;if(!t||!/^NF/.test(t))return null;const c=t.slice(2).toUpperCase();return {k:NDF_K[c[0]]||null,txt:(NDF_W[c[0]]||t)}}catch(e){return null}
}
async function wrecksNear(lat,lon){
  const d=.006,u=`https://services.data.shom.fr/INSPIRE/wms/v?service=WMS&version=1.3.0&request=GetFeatureInfo&layers=EPAVES_BDD_WLD_WGS84G_WMS&query_layers=EPAVES_BDD_WLD_WGS84G_WMS&styles=&crs=EPSG:4326&bbox=${lat-d},${lon-d},${lat+d},${lon+d}&width=9&height=9&i=4&j=4&info_format=application/json&feature_count=10`;
  try{const j=await getJSON(u);return (j.features||[]).length}catch(e){return null}
}
async function profile(a,b){try{const arr=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${a[1].toFixed(5)}%20${a[0].toFixed(5)},${b[1].toFixed(5)}%20${b[0].toFixed(5)})`);return Array.isArray(arr)?arr.map(Number):null}catch(e){return null}}
async function analyzeSpot(lat,lon){
  const R=400,dLa=R/111320,dLo=R/(111320*Math.cos(lat*Math.PI/180)),r2=250/111320,r2o=250/(111320*Math.cos(lat*Math.PI/180));
  const ring=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]].map(([a,b])=>ndfAt(lat+a*r2,lon+b*r2o));
  const [pEW,pNS,wr,...subs]=await Promise.all([profile([lat,lon-dLo],[lat,lon+dLo]),profile([lat-dLa,lon],[lat+dLa,lon]),wrecksNear(lat,lon),...ring]);
  let dmin=Infinity,dmax=-Infinity,drop=0;
  for(const p of [pEW,pNS]){if(!p||p.length<3)continue;const step=2*R/(p.length-1),k=Math.max(1,Math.round(100/step));
    p.forEach(v=>{if(v<0){dmin=Math.min(dmin,-v);dmax=Math.max(dmax,-v)}});
    for(let i=0;i+k<p.length;i++){const a=p[i],b=p[i+k];if(a<0&&b<0)drop=Math.max(drop,Math.abs(a-b)*100/(k*step))}}
  const land=[pEW,pNS].some(p=>p&&p.some(v=>v>=0));
  const kinds=[...new Set(subs.filter(Boolean).map(x=>x.txt))];
  return {dmin:isFinite(dmin)?dmin:null,dmax:isFinite(dmax)?dmax:null,drop,land,center:subs[0],kinds,wrecks:wr};
}
function whyHTML(){
  if(!S.why)return '<p class="sub"><span class="spin"></span> Analyse du relief, du fond et des épaves autour du point…</p>';
  const w=S.why,depth=S.depth,b=[];
  if(w.dmin!=null&&(w.dmax-w.dmin>=6||w.drop>=4))b.push(`<b>Relief marqué</b> : le fond passe de ${r0(w.dmin)} à ${r0(w.dmax)} m dans un rayon de 400 m${w.drop>=3?` (jusqu'à ${r0(w.drop)} m de dénivelé pour 100 m)`:''}. Les cassures et tombants concentrent les petits poissons, et les prédateurs (bar, lieu jaune) chassent le long.`);
  else if(w.dmin!=null&&w.dmax-w.dmin>=2)b.push(`<b>Léger relief</b> : de ${r0(w.dmin)} à ${r0(w.dmax)} m dans un rayon de 400 m. Pas de vraie cassure, mais les petites dénivellations et chenaux guident les poissons à la marée.`);
  else if(w.dmin!=null)b.push(`<b>Fond plutôt plat</b> autour de ${r0(depth??w.dmin)} m. Favorable aux poissons plats (sole, plie) et à la seiche ; moins aux prédateurs, sauf s'il y a une veine de courant.`);
  if(w.kinds.length>1)b.push(`<b>Transition de fonds</b> : ${w.kinds.map(esc).join(', ')} dans un rayon de 250 m. Les lisières roche/sable sont des zones de chasse : les proies vivent dans un milieu, les prédateurs patrouillent la frontière.`);
  else if(w.kinds.length===1)b.push(`<b>Fond homogène</b> : ${esc(w.kinds[0])} tout autour.${w.kinds[0]==='roche'?' La roche abrite crabes et petits poissons : poste à bar, lieu, vieille, dorade.':w.kinds[0]==='sable'?' Le sable abrite lançons, vers et coquillages : sole, plie, bar en maraude, seiche au printemps.':''}`);
  if(w.wrecks)b.push(`<b>${w.wrecks>1?w.wrecks+' épaves ou obstructions':'Une épave ou obstruction'}</b> à quelques centaines de mètres. Les épaves sont des récifs artificiels : lieu jaune, congre, bar, tacaud. Attention aux accroches.`);
  const curMax=S.data?Math.max(0,...S.data.hours.map(h=>h.cur||0))/1.852:null;
  if(curMax&&curMax>=.8)b.push(`<b>Courant</b> jusqu'à ${r1(curMax)} nd au pic de marée cette semaine. Le courant amène la nourriture : pêche plutôt les heures de courant que l'étale.`);
  if(w.land&&w.dmin!=null&&w.dmin<4)b.push(`<b>Accessible du bord</b> : faible profondeur près de la côte. À pêcher plutôt à marée montante, quand l'eau recouvre l'estran.`);
  const subK=S.sub;
  const fits=SPECIES.map(P).map(sp=>{const d=depth??w.dmin;if(d==null)return null;const df=Core.trap(d,[sp.depth[0]*.6,sp.depth[0],sp.depth[1],sp.depth[1]*1.4],0)||0;
    const hf=subK&&sp.hab[subK]!=null?.5+.5*sp.hab[subK]:.8;const st=sp.struct==='cassure'?(w.drop>=4||w.dmax-w.dmin>=6||w.kinds.length>1||w.wrecks?1:.7):sp.struct==='plat'?(w.drop<4?1:.7):.9;
    return {sp,v:Math.round(df*hf*st*100)}}).filter(x=>x&&x.v>=45).sort((a,b)=>b.v-a.v).slice(0,4);
  return `<div class="why">${b.length?'<ul>'+b.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p class="sub">Pas de structure marquante détectée ici (données de relief ou de fond absentes).</p>'}
   ${fits.length?`<div class="sub" style="margin-top:8px">Espèces adaptées à ce poste (profondeur, fond, structure) :</div><div class="fits">${fits.map(f=>`<span class="badge" title="${f.v}/100">${esc(f.sp.name)} · ${f.v}</span>`).join('')}</div>`:''}
   <div class="sub" style="margin-top:10px">Voir le spot sur :</div>
   <div class="row" style="margin-top:6px"><button class="btn sm" data-view="photo">Photo aérienne</button><button class="btn sm" data-view="relief">Relief</button><button class="btn sm" data-view="fonds">Nature des fonds</button><button class="btn sm" data-view="marine">Carte marine</button></div></div>`;
}

