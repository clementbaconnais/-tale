/* ---------- État ---------- */
const S={pt:null,data:null,depth:null,sub:null,sel:'bar',loading:false,spotId:null,perso:true};
try{S.perso=localStorage.getItem('etale.perso')!=='0'}catch(e){}
const P=sp=>S.perso?personalize(sp,DB.catches,DB.outings,DB.chasses):sp;
const BOTTOM_KEY={'Roche':'roche','Sable':'sable','Vase':'vase','Herbier':'biogenique','Épave':'roche','Mixte':'mixte'};

map.on('click',e=>{if(CH.pick)return chassePicked(e.latlng);if(PROF.mode)return profClick(e.latlng);selectPoint(e.latlng.lat,e.latlng.lng);if(NAV.tab!=='cond')showTab('cond');setSnap('peek')});

let SANDBOX=false;try{SANDBOX=window.top!==window.self||!/^(https?|file):$/.test(location.protocol)}catch(e){SANDBOX=true}
const ERDDAP='https://erddap.emodnet.eu/erddap/griddap/bathymetry_dtm_2024.json';
const OFFREC={on:false};
async function getJSON(u){let r;try{r=await fetch(u)}catch(e){throw new Error('connexion bloquée ou impossible')}if(!r.ok)throw new Error('HTTP '+r.status);if(OFFREC.on&&'caches' in window){try{const c=await caches.open('etale-offline');await c.put(u,r.clone())}catch(e){}}return r.json()}
async function fetchConditions(lat,lon,range='past_days=1&forecast_days=7'){
  const ll=`latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`;
  const fcU=`https://api.open-meteo.com/v1/forecast?${ll}&hourly=temperature_2m,precipitation,pressure_msl,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=sunrise,sunset&timezone=auto&timeformat=unixtime&${range}`;
  const mrU=`https://marine-api.open-meteo.com/v1/marine?${ll}&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature,sea_level_height_msl,ocean_current_velocity,ocean_current_direction&timezone=auto&timeformat=unixtime&cell_selection=sea&${range}`;
  const [fc,mr]=await Promise.all([getJSON(fcU).catch(e=>{throw new Error('météo : '+(e.message||'réseau'))}),getJSON(mrU).catch(()=>null)]);
  return buildHours(fc,mr);
}
async function fetchDepth(lat,lon){
  try{const j=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_sample?geom=POINT(${lon.toFixed(5)}%20${lat.toFixed(5)})`);const v=j.avg??j.depth??null;if(v!=null)return v<0?-v:null}catch(e){}
  try{const j=await getJSON(`${ERDDAP}?elevation%5B(${lat.toFixed(5)})%5D%5B(${lon.toFixed(5)})%5D`);const v=j.table.rows[0][2];return v!=null&&v<0?-v:null}catch(e){return null}
}
function subKey(txt){
  const t=String(txt).toLowerCase();
  if(/rock|hard/.test(t))return'roche'; if(/biogen|seagrass|maerl|reef/.test(t))return'biogenique';
  if(/coarse/.test(t))return'grossier'; if(/mixed/.test(t))return'mixte'; if(/mud/.test(t)&&!/muddy sand/.test(t))return'vase';
  if(/sand/.test(t))return'sable'; return null;
}
const NDF_W={R:'roche',C:'cailloutis',G:'gravier',S:'sable',V:'vase',M:'maërl',K:'coquillages',Q:'coquillages',P:'galets',A:'argile',L:'limon'};
const NDF_K={R:'roche',C:'grossier',G:'grossier',P:'grossier',S:'sable',V:'vase',A:'vase',L:'vase',M:'biogenique',K:'biogenique',Q:'biogenique'};
async function fetchSubstrate(lat,lon){
  const d=.002,u=`https://services.data.shom.fr/INSPIRE/wms/v?service=WMS&version=1.3.0&request=GetFeatureInfo&layers=NDF_BDD_WLD_WGS84G_WMS&query_layers=NDF_BDD_WLD_WGS84G_WMS&styles=&crs=EPSG:4326&bbox=${lat-d},${lon-d},${lat+d},${lon+d}&width=101&height=101&i=50&j=50&info_format=application/json&feature_count=1`;
  try{const j=await getJSON(u);const t=j.features&&j.features[0]&&j.features[0].properties.typelem;
    if(t&&/^NF/.test(t)){const c=t.slice(2).toUpperCase().split('');const words=c.map(x=>NDF_W[x]).filter(Boolean);
      fetchSubstrate.last={txt:words.length?words[0][0].toUpperCase()+words[0].slice(1)+(words.length>1?' + '+words.slice(1).join(' + '):''):t,src:'Shom, cartes 1:50 000'};
      const k=NDF_K[c[0]];if(k)return k}}catch(e){}
  fetchSubstrate.last=null;
  return fetchSubstrateEU(lat,lon);
}
async function fetchSubstrateEU(lat,lon){
  const d=.002,bb=[lon-d,lat-d,lon+d,lat+d].join(',');
  const u=`https://ows.emodnet-seabedhabitats.eu/geoserver/emodnet_view/wms?service=WMS&version=1.1.1&request=GetFeatureInfo&layers=eusm2023_subs_group&query_layers=eusm2023_subs_group&styles=&srs=EPSG:4326&bbox=${bb}&width=101&height=101&x=50&y=50&info_format=application/json&feature_count=1`;
  try{const j=await getJSON(u);const p=j.features&&j.features[0]&&j.features[0].properties;if(!p)return null;
    for(const v of Object.values(p)){const k=subKey(v);if(k)return k}return null}catch(e){return null}
}

/* Le point est-il en mer, au bord de l'eau, ou à terre ? Deux profils EMODnet de ~1 km en croix centrés sur le point. */
const SEA_OK=450;
async function seaCheck(lat,lon){
  const dl=.0045,dn=dl/Math.cos(lat*Math.PI/180),len=2*dl*111320;
  const seg=async(a,b)=>{const r=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${a[1].toFixed(5)}%20${a[0].toFixed(5)},${b[1].toFixed(5)}%20${b[0].toFixed(5)})`);return Array.isArray(r)?r:[]};
  let A,B;try{[A,B]=await Promise.all([seg([lat-dl,lon],[lat+dl,lon]),seg([lat,lon-dn],[lat,lon+dn])])}catch(e){return {ok:true,unknown:true}}
  let minD=Infinity,n=0,dir=null;
  [[A,0],[B,1]].forEach(([arr,ax])=>{const N=arr.length;arr.forEach((v,i)=>{if(v==null)return;n++;if(+v<-.5){const f=i/(N-1)-.5,d=Math.abs(f)*len;if(d<minD){minD=d;dir=ax?(f>0?"à l'est":"à l'ouest"):(f>0?'au nord':'au sud')}}})});
  if(!n)return {ok:true,unknown:true};
  if(minD<60)return {ok:true,sea:true};
  if(minD<=SEA_OK)return {ok:true,shore:true,dist:minD,dir};
  return {ok:false,dist:minD};
}
async function selectPoint(lat,lon,spotId=null,mine=false){
  S.pt={lat,lon};S.spotId=spotId;S.mine=mine;S.loading=true;S.data=null;S.depth=S.sub=null;S.why=null;S.invalid=null;S.shore=null;S.checking=true;S.label=selectPoint.label||null;selectPoint.label=null;S.cross=undefined;if(crossLayer){map.removeLayer(crossLayer);crossLayer=null}
  if(!probe) probe=L.marker([lat,lon],{icon:L.divIcon({className:'',html:'<div class="probe"></div>',iconSize:[22,22],iconAnchor:[11,11]}),interactive:false,keyboard:false}).addTo(map); else probe.setLatLng([lat,lon]);
  renderCond();renderWin();
  const chk=spotId?{ok:true}:await seaCheck(lat,lon);
  if(S.pt.lat!==lat||S.pt.lon!==lon)return;
  S.checking=false;const pe=probe.getElement&&probe.getElement();if(pe)pe.firstChild.classList.toggle('bad',!chk.ok);
  if(!chk.ok){S.invalid=chk;S.loading=false;renderCond();renderWin();return}
  if(chk.shore)S.shore=chk;
  S.gbif=undefined;S.showAllSp=false;gbifCounts(lat,lon).then(c=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.gbif=c;if(!S.loading){renderCond();renderWin()}}}).catch(()=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.gbif=null;if(!S.loading)renderCond()}});
  S.ens=null;ensLoad(lat,lon).then(x=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.ens=x;if(!S.loading)renderCond()}}).catch(()=>{});
  S.cross=undefined;crossFetch(lat,lon).then(x=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.cross=x;crossDraw();if(!S.loading)renderCond()}}).catch(()=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.cross=null;if(!S.loading)renderCond()}});
  S.amp=undefined;ampAt(lat,lon).then(a=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.amp=a;if(!S.loading)renderCond()}}).catch(()=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.amp=null;if(!S.loading)renderCond()}});
  analyzeSpot(lat,lon).then(w=>{if(S.pt.lat===lat&&S.pt.lon===lon){S.why=w;if(!S.loading)renderCond()}}).catch(()=>{});
  try{localStorage.setItem('etale.last',JSON.stringify(S.pt))}catch(e){}
  renderCond();renderWin();
  try{
    const [data,depth,sub]=await Promise.all([fetchConditions(lat,lon),fetchDepth(lat,lon),fetchSubstrate(lat,lon)]);
    if(S.pt.lat!==lat||S.pt.lon!==lon) return;
    S.data=data;S.depth=depth;S.sub=sub;S.subInfo=fetchSubstrate.last||(sub?{txt:SUB_FR[sub],src:'EUSeaMap'}:null);
  }catch(e){S.err=(SANDBOX?'Le fichier est ouvert dans un aperçu qui bloque Internet. ':'Impossible de charger la météo')+' ('+(e&&e.message||e)+').'}
  S.loading=false;renderCond();renderWin();
}

