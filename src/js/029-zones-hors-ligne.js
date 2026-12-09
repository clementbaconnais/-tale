/* ---------- Zones hors ligne ---------- */
const OFFC='etale-offline';
const OFF={zones:lsGet('etale.zones',[]),busy:null,rect:null};
const saveZones=()=>lsSet('etale.zones',OFF.zones);
const lon2x=(lon,z)=>Math.floor((lon+180)/360*2**z);
const lat2y=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)};
function zoneLayers(){
  const out=[],add=l=>{if(l.getLayers)l.getLayers().forEach(add);else if(l._url||l.wmsParams)out.push(l)};
  for(const [k,b] of Object.entries(bases))if(k==='Carte marine (Shom-IGN)'||map.hasLayer(b)||BASE.user===k)add(b);
  for(const [k,l] of Object.entries(overlays))if(!/^Mes |Relief sous-marin/.test(k)&&map.hasLayer(l)&&(!l.wmsParams||l._map))add(l);
  return [...new Set(out)];
}
function zoneTiles(b,z0,z1){
  const urls=[];
  for(const l of zoneLayers()){const o=l.options,mn=o.minNativeZoom??o.minZoom??0,mx=Math.min(o.maxNativeZoom??o.maxZoom??18,18);
    for(let z=Math.max(z0,mn);z<=Math.min(z1,mx);z++){const x0=lon2x(b.getWest(),z),x1=lon2x(b.getEast(),z),y0=lat2y(b.getNorth(),z),y1=lat2y(b.getSouth(),z);
      const keep=l._tileZoom;l._tileZoom=z;
      for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){try{urls.push(l.getTileUrl({x,y,z}))}catch(e){}}
      l._tileZoom=keep}}
  return [...new Set(urls)];
}
const ZDET=[['Normal',2],['Détaillé',3],['Très détaillé',4]];
function zoneRange(det){const z=Math.round(map.getZoom());return [Math.max(6,z-2),Math.min(17,z+det)]}
async function zoneDownload(det){
  if(OFF.busy)return;if(!('caches' in window))return toast('Hors ligne non pris en charge par ce navigateur');
  const b=map.getBounds(),[z0,z1]=zoneRange(det),urls=zoneTiles(b,z0,z1);
  if(urls.length>9000)return toast('Zone trop grande : zoome davantage ou baisse le niveau de détail');
  try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(e){}
  const z={id:uid(),name:'',b:[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()],z0,z1,n:urls.length,at:Date.now()};
  const near=DB.spots.find(s=>b.contains([s.lat,s.lon]));z.name=near?'Zone : '+near.name:`Zone ${posTxt(b.getCenter().lat,b.getCenter().lng).split(' · ')[0]}`;
  const c=await caches.open(OFFC);OFF.busy={n:urls.length,done:0,fail:0,stop:false};renderPrep();
  let i=0;
  const one=async u=>{if(await c.match(u))return;let r;try{r=await fetch(u,{mode:'cors',credentials:'omit'})}catch(e){r=await fetch(u,{mode:'no-cors',credentials:'omit'})}
    if(r.ok||r.type==='opaque')await c.put(u,r);else throw 0};
  const worker=async()=>{while(i<urls.length&&!OFF.busy.stop){const u=urls[i++];try{await one(u)}catch(e){OFF.busy.fail++}OFF.busy.done++;if(OFF.busy.done%20===0)zoneProg()}};
  await Promise.all([...new Array(6)].map(worker));
  /* prévisions de la zone et de ses spots */
  OFFREC.on=true;const pts=[{lat:b.getCenter().lat,lon:b.getCenter().lng},...DB.spots.filter(s=>b.contains([s.lat,s.lon])).slice(0,15)];
  for(const p of pts){try{await fetchConditions(p.lat,p.lon);await fetchDepth(p.lat,p.lon)}catch(e){}}
  OFFREC.on=false;z.spots=pts.length-1;
  const stopped=OFF.busy.stop;z.fail=OFF.busy.fail;OFF.busy=null;
  await idb.set('zone:'+z.id,urls).catch(()=>{});OFF.zones.unshift(z);saveZones();
  toast(stopped?'Téléchargement interrompu : la partie déjà chargée reste disponible':`Zone prête hors ligne (${urls.length-z.fail} tuiles)`);renderPrep();
}
function zoneProg(){const B=OFF.busy,e=$('#zprog');if(B&&e){e.querySelector('b').style.width=Math.round(B.done/B.n*100)+'%';$('#zptxt').textContent=`${B.done} / ${B.n} tuiles${B.fail?' · '+B.fail+' indisponibles':''}`}}
async function zoneDel(id,btn){
  if(!btn.dataset.c){btn.dataset.c=1;btn.textContent='Confirmer';btn.classList.add('mag');return}
  const urls=await idb.get('zone:'+id).catch(()=>null)||[],keep=new Set();
  for(const z of OFF.zones)if(z.id!==id)(await idb.get('zone:'+z.id).catch(()=>null)||[]).forEach(u=>keep.add(u));
  const c=await caches.open(OFFC);for(const u of urls)if(!keep.has(u))await c.delete(u);
  idb.del('zone:'+id).catch(()=>{});OFF.zones=OFF.zones.filter(z=>z.id!==id);saveZones();renderPrep();toast('Zone supprimée');
}
function zoneShow(z){if(OFF.rect)map.removeLayer(OFF.rect);const bb=[[z.b[0],z.b[1]],[z.b[2],z.b[3]]];OFF.rect=L.rectangle(bb,{color:'#c0136c',weight:2,fill:false,dashArray:'6 6',interactive:false}).addTo(map);map.fitBounds(bb);setSnap('peek');setTimeout(()=>{if(OFF.rect){map.removeLayer(OFF.rect);OFF.rect=null}},8000)}

