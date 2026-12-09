/* ---------- Observations satellite Copernicus Marine (température de surface, transparence de l'eau) ---------- */
const CMEMS='https://wmts.marine.copernicus.eu/teroWmts?service=WMTS&version=1.0.0&request=GetTile&format=image/png&tilematrixset=EPSG:3857&tilematrix={z}&tilerow={y}&tilecol={x}';
const OBS={day:null,
  sst:{layer:'SST_ATL_SST_L4_NRT_OBSERVATIONS_010_025/IFREMER-ATL-SST-L4-NRT-OBS_FULL_TIME_SERIE_201904/analysed_sst',lag:1},
  zsd:{layer:'OCEANCOLOUR_ATL_BGC_L3_NRT_009_111/cmems_obs-oc_atl_bgc-transp_nrt_l3-multi-1km_P1D_202311/ZSD',lag:2}};
/* plage de couleurs resserrée autour de la température du point (en kelvins) : les fronts thermiques ressortent */
function sstRange(){const h=S.data&&S.data.hours[nowIdx()],c=h&&h.sst!=null?h.sst:13;return [c-2.5,c+2.5]}
function obsURL(k){
  const o=OBS[k],day=OBS.day;let style;
  if(k==='sst'){const [a,b]=sstRange();style=`cmap:thermal,range:${(a+273.15).toFixed(1)}/${(b+273.15).toFixed(1)}`}
  else style='cmap:haline,range:0/12';
  return `${CMEMS}&layer=${encodeURIComponent(o.layer)}&style=${encodeURIComponent(style)}${day?'&time='+day:''}`;
}
const SST_NAME='Température de surface (satellite)',ZSD_NAME='Eau claire ou trouble (satellite)';
overlays[SST_NAME]=L.tileLayer(obsURL('sst'),{opacity:.6,maxNativeZoom:10,maxZoom:18,attribution:'Copernicus Marine Service'});
overlays[ZSD_NAME]=L.tileLayer(obsURL('zsd'),{opacity:.65,maxNativeZoom:11,maxZoom:18,attribution:'Copernicus Marine Service'});
function obsRefresh(){overlays[SST_NAME].setUrl(obsURL('sst'));overlays[ZSD_NAME].setUrl(obsURL('zsd'));obsBox()}
function obsBox(){
  const on=map.hasLayer(overlays[SST_NAME])||map.hasLayer(overlays[ZSD_NAME]),el=$('#obsbox');if(!el)return;el.classList.toggle('on',on);if(!on)return;
  const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(i+1)*864e5);return d.toISOString().slice(0,10)});
  el.innerHTML=`<b>Satellite</b> <select id="obsDay" aria-label="Jour de l'observation"><option value="">dernier jour dispo</option>${days.map(d=>`<option value="${d}" ${d===OBS.day?'selected':''}>${new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})}</option>`).join('')}</select> <span class="sub">zones vides = nuages</span>`;
  L.DomEvent.disableClickPropagation(el);$('#obsDay').onchange=e=>{OBS.day=e.target.value||null;obsRefresh()};
}
map.on('overlayadd overlayremove layeradd layerremove',()=>{clearTimeout(OBS.t);OBS.t=setTimeout(obsBox,50)});

