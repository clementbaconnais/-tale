/* ---------- Recherche et localisation ---------- */
/* Recherche de lieux : coordonnées, mes spots, balisage et toponymie Shom, OpenStreetMap (îles, roches, phares), IGN */
const SHOM_WFS='https://services.data.shom.fr/INSPIRE/wfs?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&count=8&srsName=urn:ogc:def:crs:EPSG::4326';
const BAL_T={bcncar:'Balise cardinale',bcnlat:'Balise latérale',bcnisd:'Balise de danger isolé',bcnspp:'Balise spéciale',boycar:'Bouée cardinale',boylat:'Bouée latérale',boyspp:'Bouée spéciale',lndmrk:'Amer, phare'};
const OSM_T={'place=islet':'Îlot','place=island':'Île','natural=reef':'Récif','natural=rock':'Roche','natural=bare_rock':'Roche','natural=cape':'Pointe, cap','natural=bay':'Baie, anse','natural=beach':'Plage','natural=peninsula':'Presqu\'île','natural=strait':'Passage','natural=shoal':'Haut-fond','man_made=lighthouse':'Phare','man_made=breakwater':'Digue','man_made=pier':'Jetée','leisure=marina':'Port de plaisance','harbour=yes':'Port','landuse=harbour':'Port','place=locality':'Lieu-dit'};
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const likePat=q=>'%'+norm(q).replace(/'/g,"''").replace(/[aeiouyc]/g,'_')+'%';
function geoSources(v){
  const q=encodeURIComponent(v),c=map.getCenter(),pat=encodeURIComponent(`objnam ILIKE '${likePat(v)}'`);
  const mine=[()=>Promise.resolve(DB.spots.filter(s=>norm(s.name).includes(norm(v))).map(s=>({name:s.name,type:'Mon spot',lat:s.lat,lon:s.lon,z:15,rank:0}))),
    ()=>Promise.resolve((DB.places||[]).filter(s=>norm(s.name).includes(norm(v))).map(s=>({name:s.name,type:'Mon nom de lieu',lat:s.lat,lon:s.lon,z:15,rank:0}))),
    ()=>Promise.resolve([...NAMES.items.values()].filter(s=>norm(s.name).includes(norm(v))).map(s=>({name:s.name,type:s.type+' · OSM',lat:s.lat,lon:s.lon,z:15,rank:1})))];
  const bal=Object.keys(BAL_T).map(t=>()=>getJSON(`${SHOM_WFS}&typeNames=BALISAGE_BDD_WFS:${t}&cql_filter=${pat}`).then(j=>(j.features||[]).filter(f=>f.properties.objnam).map(f=>({name:f.properties.objnam,type:BAL_T[t]+' · Shom',lat:+f.geometry.coordinates[1],lon:+f.geometry.coordinates[0],z:16,rank:1}))));
  const topo=[()=>getJSON(`${SHOM_WFS}&typeNames=TOPONYMIE_BDD_WFS:toponymes_points__3857_2013&cql_filter=${encodeURIComponent(`nom ILIKE '${likePat(v)}'`)}`).then(j=>(j.features||[]).map(f=>({name:f.properties.nom,type:'Toponyme marin · Shom',lat:+f.geometry.coordinates[1],lon:+f.geometry.coordinates[0],z:15,rank:1})))];
  const osm=[()=>getJSON(`https://photon.komoot.io/api/?q=${q}&limit=10&lang=fr&lat=${c.lat.toFixed(3)}&lon=${c.lng.toFixed(3)}`).then(j=>j.features.map(f=>{const p=f.properties,k=p.osm_key+'='+p.osm_value,t=OSM_T[k]||(p.osm_key==='seamark'?'Balisage':null);
    return {name:[p.name,p.city&&p.city!==p.name?p.city:null,!t?p.state:null].filter(Boolean).join(', '),type:t?t+' · OSM':(p.type==='city'||p.osm_value==='city'||p.osm_value==='town'||p.osm_value==='village'?'Commune':'Lieu'),lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0],z:t?15:13,rank:t?1:2}}))];
  const ign=[()=>getJSON(`https://data.geopf.fr/geocodage/search?q=${q}&limit=4`).then(j=>j.features.map(f=>({name:f.properties.label+(f.properties.context?' · '+f.properties.context.split(',').slice(-1)[0].trim():''),type:f.properties.type==='municipality'?'Commune':'Adresse',lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0],z:f.properties.type==='municipality'?13:16,rank:2})))];
  return [...mine,...bal,...topo,...osm,...ign];
}
async function geocode(v,onPartial){
  const m=v.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
  if(m){const la=+m[1].replace(',','.'),lo=+m[2].replace(',','.');if(Math.abs(la)<=90&&Math.abs(lo)<=180)return[{name:`${la}, ${lo}`,type:'Coordonnées',lat:la,lon:lo,z:15,rank:0}]}
  const c=map.getCenter(),all=[];let ok=0,fail=0;
  const merge=()=>{const out=[];for(const x of all){if(!isFinite(x.lat)||!isFinite(x.lon))continue;x.d=Math.hypot((x.lat-c.lat)*111,(x.lon-c.lng)*111*Math.cos(c.lat*Math.PI/180));
      const dup=out.find(o=>norm(o.name.split(',')[0])===norm(x.name.split(',')[0])&&Math.hypot((o.lat-x.lat)*111,(o.lon-x.lon)*80)<0.5);if(dup){if(x.rank<dup.rank)Object.assign(dup,x);continue}out.push(x)}
    const nq=norm(v);return out.sort((a,b)=>(a.rank-b.rank)||((norm(b.name).startsWith(nq))-(norm(a.name).startsWith(nq)))||(a.d-b.d)).slice(0,12)};
  await Promise.all(geoSources(v).map(f=>f().then(r=>{ok++;all.push(...r);if(onPartial)onPartial(merge())}).catch(()=>{fail++})));
  if(!ok)throw new Error('offline');
  return merge();
}
let qt,hits=[];
const goTo=x=>{map.setView([x.lat,x.lon],x.z||13);$('#res').style.display='none';$('#q').value=x.name.split(' · ')[0];$('#q').blur()};
const drawHits=()=>{
  $('#res').innerHTML=hits.length?hits.map((x,i)=>`<button data-i="${i}"><b>${esc(x.name)}</b><br><span class="sub">${esc(x.type)}${x.d!=null&&x.rank<2?' · '+(x.d<10?r1(x.d):r0(x.d))+' km':''}</span></button>`).join(''):'<button disabled>Aucun résultat</button>';
  $('#res').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>goTo(hits[+b.dataset.i]));
};
let searchId=0;
const search=async v=>{
  const id=++searchId;
  $('#res').innerHTML='<button disabled><span class="spin"></span> Recherche…</button>';$('#res').style.display='block';
  try{hits=await geocode(v,part=>{if(id===searchId&&part.length){hits=part;drawHits()}})}catch(err){if(id!==searchId)return;hits=[];$('#res').innerHTML='<button disabled>Recherche indisponible : vérifie ta connexion, ou tape des coordonnées (ex. 47.26, -2.35)</button>';return}
  if(id===searchId)drawHits();
};
$('#q').oninput=e=>{clearTimeout(qt);const v=e.target.value.trim();if(v.length<3){$('#res').style.display='none';return}qt=setTimeout(()=>search(v),350)};
$('#q').onkeydown=async e=>{if(e.key!=='Enter')return;e.preventDefault();clearTimeout(qt);const v=e.target.value.trim();if(v.length<2)return;
  await search(v);if(hits[0])goTo(hits[0])};
document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('#res').style.display='none'});
