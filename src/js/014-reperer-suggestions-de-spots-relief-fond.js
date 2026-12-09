/* ---------- Repérer : suggestions de spots (relief, fonds, épaves, balisage, toponymie) ---------- */
let findLayer=null;const F={res:null,data:null,key:null};
const KIND_FR={epave:'Épave',obstruction:'Obstruction',hautfond:'Haut-fond',cassure:'Cassure',lisiere:'Lisière roche / sable',danger:'Danger balisé',topo:'Lieu nommé',plat:'Plateau sableux'};
function renderFind(){
  const el=$('#p-find');
  el.innerHTML=`<h2>Spots potentiels</h2><div class="sub">Croise le relief (EMODnet), la nature des fonds, les épaves et obstructions, le balisage de danger et les noms de la carte marine (Shom) dans la zone affichée, puis classe les postes selon l'espèce.</div>
  <div class="row" style="margin:12px 0">${spSelect('fsp',S.sel)}<button class="btn pri" id="fgo">Chercher dans la zone visible</button>${findLayer?'<button class="btn" id="fclr">Effacer</button>':''}</div>
  ${heatHTML()}
  <h3>Relief détaillé</h3>
  <div class="row"><button class="btn" id="slbtn">${SLOPE.layer?'Effacer les pentes':'Carte des pentes et isobathes'}</button><button class="btn ${PROF.mode?'mag':''}" id="prbtn">${PROF.mode?'Annuler le profil':'Tracer un profil du fond'}</button></div>
  <div id="slout">${SLOPE.info||''}</div><div id="prout">${PROF.html||''}</div>
  <h3>Postes suggérés</h3>
  <div id="fout">${F.res?findList():'<p class="sub">Zoome sur un secteur de côte (quelques kilomètres, niveau 11 ou plus), choisis l\'espèce et lance la recherche.</p>'}</div>
  <p class="note">Ce sont des pistes à vérifier sur place. Le relief a une maille d'environ 100 m : une roche isolée peut lui échapper. Respecte les zones interdites, le balisage et la météo.</p>`;
  $('#fsp').onchange=e=>{S.sel=e.target.value;if(HEAT.on&&F.data){HEAT.sp=S.sel;heatHab();heatDraw()}if(F.data&&F.res){F.res=Core.suggest(F.data,P(SPECIES.find(x=>x.id===S.sel)));drawFind();renderFind()}};
  $('#fgo').onclick=()=>runFind();heatBind();
  $('#slbtn').onclick=()=>{if(SLOPE.layer){map.removeLayer(SLOPE.layer);SLOPE.layer=null;SLOPE.info='';renderFind()}else runSlope()};
  $('#prbtn').onclick=()=>{if(PROF.mode){profReset();renderFind()}else{profReset();PROF.mode=1;PROF.html='<p class="alert" style="background:var(--sea2);color:var(--sea)">Touche un premier point sur la carte (côte ou large), puis un second : le profil du fond s\'affichera ici.</p>';renderFind();if(innerWidth<860)document.querySelector('.mapwrap').scrollIntoView({behavior:'smooth'});toast('Touche le point de départ sur la carte')}};
  const prs=$('#prsvg');if(prs)drawProfile();
  const nb=$('#prnew');if(nb)nb.onclick=()=>{profReset();PROF.mode=1;PROF.html='<p class="sub">Touche un premier point sur la carte, puis un second.</p>';renderFind();if(innerWidth<860)document.querySelector('.mapwrap').scrollIntoView({behavior:'smooth'})};
  const c=$('#fclr');if(c)c.onclick=()=>{map.removeLayer(findLayer);findLayer=null;F.res=F.data=null;renderFind()};
  el.querySelectorAll('[data-fa]').forEach(b=>b.onclick=()=>{const x=F.res[+b.dataset.fa];map.setView([x.lat,x.lon],Math.max(map.getZoom(),15));selectPoint(x.lat,x.lon);showTab('cond')});
  el.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{const x=F.res[+b.dataset.fs];S.pt={lat:x.lat,lon:x.lon};
    spotForm({id:uid(),lat:x.lat,lon:x.lon,name:x.name||KIND_FR[x.main],access:'Bateau',bottom:x.kinds.includes('epave')?'Épave':({roche:'Roche',grossier:'Mixte',mixte:'Mixte',sable:'Sable',vase:'Vase',biogenique:'Herbier'})[x.sub]||'Mixte',depth:x.depth!=null?Math.round(x.depth):'',notes:x.reasons.join(' ')},true)});
  el.querySelectorAll('[data-fz]').forEach(b=>b.onclick=()=>{const x=F.res[+b.dataset.fz];map.setView([x.lat,x.lon],Math.max(map.getZoom(),15))});
}
function findList(){
  const p=F.res;if(!p.length)return `<p class="sub">Aucun poste vraiment favorable ici pour ${esc(F.sp.name)}. Essaie un autre secteur ou une autre espèce.</p>`;
  return `<h3>${p.length} poste${p.length>1?'s':''} pour ${esc(F.sp.name)}</h3><div class="sub" style="margin-bottom:6px">${F.stats}</div>`+p.map((x,i)=>`<div class="win" style="grid-template-columns:44px minmax(0,1fr);align-items:start">
   <div><div class="score num" style="background:${scoreCol(x.score)};font-size:20px;padding:6px 0">${x.score}</div><div class="num" style="text-align:center;color:var(--mag);font-weight:700;margin-top:4px" data-fz="${i}" role="button" title="Voir sur la carte">#${i+1}</div></div>
   <div><div><b>${esc(x.name||KIND_FR[x.main])}</b></div>
    <div class="row" style="gap:4px;margin:3px 0">${x.kinds.filter(k=>x.name||k!==x.main).map(k=>`<span class="badge">${KIND_FR[k]}</span>`).join('')}${x.depth!=null?`<span class="badge">${r0(x.depth)} m</span>`:''}${x.sub?`<span class="badge">${esc(SUB_FR[x.sub]||x.sub)}</span>`:''}</div>
    <ul style="margin:4px 0 6px;padding-left:18px;font-size:13px">${x.reasons.slice(0,4).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
    <div class="row"><button class="btn sm pri" data-fa="${i}">Analyser</button><button class="btn sm" data-fs="${i}">Enregistrer</button></div></div></div>`).join('');
}
function pip(pt,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>pt[1])!==(yj>pt[1]))&&(pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi))inside=!inside}return inside}
async function findData(prog){
  const b=map.getBounds(),cLat=b.getCenter().lat,cLon=b.getCenter().lng;
  const hl=Math.min(.12,(b.getNorth()-b.getSouth())/2),hw=Math.min(.18,(b.getEast()-b.getWest())/2);
  const s=cLat-hl,n=cLat+hl,w=cLon-hw,e=cLon+hw,RES=1/960;
  const bbox=`${s.toFixed(4)},${w.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)},urn:ogc:def:crs:EPSG::4326`;
  const wfs=(tn,count=500)=>getJSON(`https://services.data.shom.fr/INSPIRE/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=${tn}&bbox=${bbox}&srsName=urn:ogc:def:crs:EPSG::4326&count=${count}&outputFormat=application/json`).then(j=>j.features||[]).catch(()=>[]);
  // grille de profondeur
  const N=Math.min(70,Math.max(20,Math.round(Math.max(2*hl,2*hw)/RES))),rowsN=Math.max(12,Math.min(80,Math.round(N*hl/(hw*Math.cos(cLat*Math.PI/180)))));
  const lats=[...new Array(rowsN)].map((_,i)=>s+(n-s)*i/(rowsN-1)),lons=[...new Array(N)].map((_,j)=>w+(e-w)*j/(N-1));
  const z=new Array(rowsN).fill(null);let done=0,fail=0;
  const job=async i=>{const la=lats[i].toFixed(5);try{const arr=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${w.toFixed(5)}%20${la},${e.toFixed(5)}%20${la})`);
      z[i]=lons.map((_,j)=>{const v=arr[Math.round(j*(arr.length-1)/(N-1))];return v==null?null:+v})}catch(err){fail++;z[i]=lons.map(()=>null)}
    done++;prog(`Relief ${Math.round(done/rowsN*100)} %…`)};
  const queue=[...lats.keys()];
  const gridP=Promise.all([...new Array(6)].map(async()=>{while(queue.length)await job(queue.shift())}));
  const BCN={bcncar:'Balise cardinale',bcnisd:'Balise de danger isolé',boycar:'Bouée cardinale',boyisd:'Bouée de danger isolé'};
  const [ndf,wr,ob,topo,...bcn]=await Promise.all([wfs('NDF_BDD_WLD_WGS84G_WFS:natures_fond_50000',1500),wfs('EPAVES_BDD_WFS:wrecks'),wfs('EPAVES_BDD_WFS:obstrn'),wfs('TOPONYMIE_BDD_WFS:toponymes_points__3857_2013'),...Object.keys(BCN).map(t=>wfs('BALISAGE_BDD_WFS:'+t))]);
  await gridP;
  if(fail>rowsN/2)throw new Error('relief');
  prog('Croisement des données…');
  // nature des fonds par maille
  const polys=ndf.map(f=>{const t=(f.properties.typelem||'').replace(/^NF/,'');const k=/^roche/i.test(t)?'roche':NDF_K[t[0]?t[0].toUpperCase():'']||null;
    const g=f.geometry||{},rings=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
    return rings.map(r=>{const o=r[0];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;o.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});return {k,outer:o,holes:r.slice(1),bb:[x0,y0,x1,y1]}})}).flat().filter(p=>p.k);
  const sub=ndf.length?lats.map(la=>lons.map(lo=>{for(const p of polys){if(lo<p.bb[0]||lo>p.bb[2]||la<p.bb[1]||la>p.bb[3])continue;if(pip([lo,la],p.outer)&&!p.holes.some(h=>pip([lo,la],h)))return p.k}return null})):null;
  const ll=f=>{f.properties=f.properties||{};const c=f.geometry&&f.geometry.coordinates;return c?{lat:+(f.properties.latitude??c[1]),lon:+(f.properties.longitude??c[0])}:null};
  const data={grid:{lats,lons,z,cell:(e-w)/(N-1)*111320*Math.cos(cLat*Math.PI/180),sub},
    wrecks:[...wr.map(f=>({...ll(f),kind:'wrecks',name:f.properties.nom,type:f.properties.type_obj,len:f.properties.long_obj,depth:f.properties.brassiage,prec:f.properties.precis_loc})),...ob.map(f=>({...ll(f),kind:'obstrn',type:f.properties.caract_obj?null:null,depth:f.properties.brassiage,prec:f.properties.precis_loc}))].filter(x=>isFinite(x.lat)),
    beacons:bcn.flatMap((arr,i)=>arr.map(f=>({...ll(f),name:f.properties.objnam,type:Object.values(BCN)[i]}))).filter(x=>isFinite(x.lat)),
    topo:topo.map(f=>({...ll(f),name:f.properties.nom})).filter(x=>isFinite(x.lat)&&x.name)};
  const stats=`${data.wrecks.length} épave(s) ou obstruction(s), ${data.beacons.length} danger(s) balisé(s), ${ndf.length} zone(s) de fond, relief ${N}×${rowsN} points.`;
  return {data,stats};
}
async function runFind(){
  const out=$('#fout');
  if(map.getZoom()<11){toast('Zoome davantage (niveau 11 ou plus)');return}
  const prog=t=>{const p=$('#fprog');if(p)p.textContent=t};
  out.innerHTML='<p><span class="spin"></span> <span id="fprog">Téléchargement des données…</span></p>';
  try{const r=await findData(prog);F.data=r.data;F.stats=r.stats}catch(e){out.innerHTML='<p class="alert">Relief indisponible pour le moment (serveur EMODnet).</p>';return}
  try{F.key=map.getBounds().toBBoxString()}catch(e){F.key=null}
  const sp=P(SPECIES.find(x=>x.id=== $('#fsp').value));F.sp=sp;
  F.res=Core.suggest(F.data,sp);
  drawFind();renderFind();
}
function drawFind(){
  if(findLayer)map.removeLayer(findLayer);
  findLayer=L.layerGroup();
  F.res.forEach((x,i)=>L.marker([x.lat,x.lon],{icon:L.divIcon({className:'',html:`<span class="${i<3?'pulse':''}" style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#c0136c;color:#fff;font:700 13px 'Barlow Semi Condensed';border:2px solid #fff">${i+1}</span>`,iconSize:[28,28],iconAnchor:[14,14]}),title:(x.name||KIND_FR[x.main])+' · '+x.score,zIndexOffset:1000})
    .on('click',ev=>{L.DomEvent.stopPropagation(ev);showTab('find');const it=document.querySelectorAll('#p-find .win')[i];if(it)it.scrollIntoView({behavior:'smooth',block:'center'})}).addTo(findLayer));
  findLayer.addTo(map);
}

