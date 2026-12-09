/* ---------- Aires marines protégées (OFB) ---------- */
const AMPC=new Map();
async function ampAt(lat,lon){
  const k=lat.toFixed(3)+','+lon.toFixed(3);if(AMPC.has(k))return AMPC.get(k);
  const R=6378137,x=R*lon*Math.PI/180,y=R*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
  const j=await getJSON(`https://wxs.ofb.fr/geoserver/gestion/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=gestion:ges_omon_amp_ofb_pol_3857_vue&maxFeatures=15&outputFormat=application/json&propertyName=mpa_name,des_desigfr,mpa_url&cql_filter=INTERSECTS(geom,POINT(${x.toFixed(1)}%20${y.toFixed(1)}))`);
  const seen=new Set(),out=[];for(const f of j.features||[]){const p=f.properties||{},key=p.mpa_name+'|'+p.des_desigfr;if(seen.has(key))continue;seen.add(key);out.push({name:p.mpa_name,type:p.des_desigfr,url:p.mpa_url})}
  AMPC.set(k,out);return out;
}
const AMP_STRONG=/réserve|reserve|cœur|coeur|protection forte|biotope|cantonnement|interdi/i;
function ampHTML(){
  const a=S.amp;if(a===undefined)return '';
  if(a===null)return '<p class="sub">Vérification des aires protégées indisponible (réseau). Active la couche « Aires marines protégées » pour les voir.</p>';
  if(!a.length)return '<p class="sub">Hors aire marine protégée connue. Pense quand même aux limites de pêche et aux arrêtés locaux.</p>';
  const strong=a.filter(x=>AMP_STRONG.test(x.type));
  return `<div class="${strong.length?'alert':'why'}" style="margin-top:0">${strong.length?'<b>Zone à réglementation renforcée possible</b> : vérifie avant de pêcher (pêche parfois interdite ou limitée).':'Ce point est dans une aire marine protégée. La pêche de loisir y est en général autorisée, mais des règles locales peuvent s\'appliquer.'}
   <ul style="margin:6px 0 0">${a.map(x=>`<li>${esc(x.type||'Aire protégée')} : <b>${esc(x.name||'')}</b>${x.url?` · <a href="${esc(x.url)}" target="_blank" rel="noopener">site</a>`:''}</li>`).join('')}</ul></div>`;
}

