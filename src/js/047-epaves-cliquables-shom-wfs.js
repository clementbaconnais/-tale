/* ---------- Épaves cliquables (Shom WFS) ---------- */
const WK={layer:L.layerGroup(),seen:new Map(),t:null};
overlays['Épaves et obstructions (Shom)'].addLayer(WK.layer);
const wkHit=L.divIcon({className:'',html:'<span style="display:block;width:26px;height:26px;border-radius:50%;cursor:pointer"></span>',iconSize:[26,26],iconAnchor:[13,13]});
function wkPopup(p,kind){
  const nm=p.nom||p.type_obj||(kind==='obstrn'?'Obstruction':'Épave'),rows=[];
  if(p.type_obj&&p.nom)rows.push(['Type',p.type_obj]);
  if(p.caract_bat)rows.push(['Navire',p.caract_bat]);
  if(p.circ_nauf)rows.push(['Naufrage',p.circ_nauf]);
  if(p.long_obj)rows.push(['Longueur',p.long_obj+' m']);
  if(p.caract_obj)rows.push(['Détails',p.caract_obj]);
  rows.push(['Eau au-dessus',p.brassiage!=null?r1(p.brassiage)+' m ('+(p.precis_bra||'')+')':(p.precis_bra||'inconnu')]);
  if(p.precis_loc)rows.push(['Position','à ± '+r0(p.precis_loc)+' m']);
  const id='wk'+p.pgid+kind;
  return `<div class="wk"><h4>${esc(nm)}</h4><div class="sub">${kind==='obstrn'?'Obstruction':'Épave'} · Shom</div>
   <div class="wkb"><dl>${rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
   ${p.precis_loc>=500?'<div class="sub">Position approximative : l\'épave peut se trouver à plusieurs centaines de mètres.</div>':''}
   <div class="sub">${(+p.latitude).toFixed(5)}, ${(+p.longitude).toFixed(5)}</div></div>
   <div class="row" style="margin-top:8px"><button class="btn sm pri" data-wa="${id}">Voir la fiche</button><button class="btn sm" data-ws="${id}">Enregistrer</button></div></div>`;
}
async function loadWrecks(){
  if(!map.hasLayer(overlays['Épaves et obstructions (Shom)'])||map.getZoom()<11)return;
  const b=map.getBounds(),s=Math.max(-90,b.getSouth()),n=b.getNorth(),w=b.getWest(),e=b.getEast();
  if(n-s>.6||e-w>.9)return;
  for(const kind of ['wrecks','obstrn']){
    const u=`https://services.data.shom.fr/INSPIRE/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=EPAVES_BDD_WFS:${kind}&bbox=${s.toFixed(4)},${w.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)},urn:ogc:def:crs:EPSG::4326&count=400&outputFormat=application/json`;
    let j;try{j=await getJSON(u)}catch(err){continue}
    for(const f of j.features||[]){const p=f.properties,key=kind+p.pgid;if(WK.seen.has(key)||p.latitude==null)continue;
      const m=L.marker([+p.latitude,+p.longitude],{icon:wkHit,title:p.nom||p.type_obj||(kind==='obstrn'?'Obstruction':'Épave'),keyboard:true});
      m.bindPopup(()=>wkPopup(p,kind),{maxWidth:250,minWidth:200,autoPanPadding:[20,90]});
      m.on('popupopen',()=>{const id='wk'+p.pgid+kind,c=document.querySelector(`[data-wa="${id}"]`),sv=document.querySelector(`[data-ws="${id}"]`);
        if(!S.pt||Math.abs(S.pt.lat-p.latitude)>1e-6||Math.abs(S.pt.lon-p.longitude)>1e-6){selectPoint.label=(kind==='obstrn'?'Obstruction':'Épave')+(p.nom?' '+p.nom:'');selectPoint(+p.latitude,+p.longitude);if(NAV.tab!=='cond')showTab('cond');if(SHEET.snap==='full'||SHEET.snap==='mini')setSnap('peek')}
        if(c)c.onclick=()=>{map.closePopup();showTab('cond');setSnap('half')};
        if(sv)sv.onclick=()=>{map.closePopup();S.pt={lat:+p.latitude,lon:+p.longitude};spotForm({id:uid(),lat:+p.latitude,lon:+p.longitude,name:(p.nom?'Épave '+p.nom:'Épave'),access:'Bateau',bottom:'Épave',depth:p.brassiage!=null?Math.round(p.brassiage):'',notes:[p.type_obj,p.circ_nauf,p.long_obj?'Longueur '+p.long_obj+' m':''].filter(Boolean).join(' · ')},true)}});
      m.on('click',ev=>L.DomEvent.stopPropagation(ev));
      WK.seen.set(key,m);m.addTo(WK.layer)}
  }
}
map.on('moveend overlayadd',()=>{clearTimeout(WK.t);WK.t=setTimeout(loadWrecks,400)});

