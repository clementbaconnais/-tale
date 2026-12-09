/* ---------- Carnet : relevés du sondeur (GPX, CSV) ---------- */
function parseSonar(text,name){
  const pts=[];
  if(/<gpx[\s>]/i.test(text)){const d=new DOMParser().parseFromString(text,'application/xml');
    d.querySelectorAll('trkpt,wpt,rtept').forEach(p=>{const la=+p.getAttribute('lat'),lo=+p.getAttribute('lon');if(!isFinite(la)||!isFinite(lo))return;
      let dep=null;for(const e of p.getElementsByTagName('*')){if(/depth/i.test(e.localName)){dep=Math.abs(parseFloat(e.textContent));break}}
      if(dep==null){const e=p.getElementsByTagName('ele')[0];if(e&&parseFloat(e.textContent)<0)dep=-parseFloat(e.textContent)}
      pts.push([la,lo,isFinite(dep)?dep:null])})}
  else{const rows=text.split(/\r?\n/).filter(l=>l.trim());if(rows.length<2)return pts;
    const sep=[';','\t',','].find(s=>rows[0].split(s).length>2)||',';const H=rows[0].split(sep).map(h=>norm(h.replace(/"/g,'')));
    const ix=re=>H.findIndex(h=>re.test(h));const iLa=ix(/^lat/),iLo=ix(/^(lon|lng|long)/),iD=ix(/depth|prof|sonde|fond/);
    if(iLa<0||iLo<0)return pts;const num=v=>parseFloat(String(v).replace(/"/g,'').replace(',','.'));
    rows.slice(1).forEach(r=>{const c=r.split(sep),la=num(c[iLa]),lo=num(c[iLo]),d=iD>=0?Math.abs(num(c[iD])):null;if(isFinite(la)&&isFinite(lo))pts.push([la,lo,isFinite(d)?d:null])})}
  if(pts.length>20000){const k=Math.ceil(pts.length/20000);return pts.filter((_,i)=>i%k===0)}
  return pts;
}
const sonarCol=(d,mx)=>{if(d==null)return '#c0136c';const t=Math.min(1,d/Math.max(5,mx));return `hsl(${190+t*30} ${70-t*20}% ${78-t*55}%)`};
const sonarRenderer=L.canvas({padding:.3});
async function sonarShow(id,on){
  const meta=(DB.sonar||[]).find(s=>s.id===id);if(!meta)return;const cur=SEA.shown.get('s:'+id);
  if(cur){overlaysSea.sonar.removeLayer(cur);SEA.shown.delete('s:'+id)}
  if(on===false||(on===undefined&&cur)){renderLog();return}
  const pts=await idb.get('son:'+id).catch(()=>null);if(!pts)return;
  const g=L.layerGroup(pts.map(p=>L.circleMarker([p[0],p[1]],{renderer:sonarRenderer,radius:3.5,stroke:false,fillColor:sonarCol(p[2],meta.max),fillOpacity:.9}).bindTooltip(p[2]!=null?r1(p[2])+' m':esc(meta.name))));
  overlaysSea.sonar.addLayer(g);SEA.shown.set('s:'+id,g);
  const b=L.latLngBounds(pts.map(p=>[p[0],p[1]]));if(b.isValid())map.fitBounds(b,{padding:[30,30],maxZoom:16});renderLog();
}
async function sonarImport(e){
  const f=e.target.files[0];if(!f)return;
  try{const pts=parseSonar(await f.text(),f.name);if(!pts.length)throw 0;
    const ds=pts.map(p=>p[2]).filter(v=>v!=null);const meta={id:uid(),name:f.name.replace(/\.[^.]+$/,''),n:pts.length,min:ds.length?Math.min(...ds):null,max:ds.length?Math.max(...ds):null,at:Date.now()};
    await idb.set('son:'+meta.id,pts);DB.sonar=DB.sonar||[];DB.sonar.unshift(meta);save();toast(`${pts.length} points importés${ds.length?'':' (sans profondeur)'}`);sonarShow(meta.id,true)}
  catch(err){toast('Fichier non reconnu : exporte en GPX ou CSV (colonnes latitude, longitude, profondeur)')}
  e.target.value='';
}
function sonarDel(id,btn){if(!btn.dataset.c){btn.dataset.c=1;btn.textContent='Confirmer';btn.classList.add('mag');return}
  sonarShow(id,false);DB.sonar=DB.sonar.filter(s=>s.id!==id);save();idb.del('son:'+id).catch(()=>{});renderLog()}

