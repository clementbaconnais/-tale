/* ---------- Trace de sortie ---------- */
const trkDist=pts=>{let d=0;for(let i=1;i<pts.length;i++)d+=hav({lat:pts[i-1][0],lng:pts[i-1][1]},{lat:pts[i][0],lng:pts[i][1]});return d};
function trkStart(resume){
  startGPS();SEA.trk=resume||{id:uid(),start:Date.now(),pts:[]};
  SEA.trkLine=L.polyline(SEA.trk.pts.map(p=>[p[0],p[1]]),{color:'#0a5d78',weight:4,opacity:.9,interactive:false}).addTo(map);
  lsSet('etale.trk.cur',SEA.trk);keepAwake();renderSea();if(!resume)toast('Enregistrement de la trace lancé');
}
async function trkStop(){
  const T=SEA.trk;SEA.trk=null;try{localStorage.removeItem('etale.trk.cur')}catch(e){}
  if(SEA.trkLine){map.removeLayer(SEA.trkLine);SEA.trkLine=null}keepAwake();
  if(T&&T.pts.length>=2){const meta={id:T.id,name:'Sortie du '+fD(T.start),start:T.start,end:Date.now(),dist:trkDist(T.pts),n:T.pts.length};
    DB.tracks=DB.tracks||[];DB.tracks.unshift(meta);save();await idb.set('trk:'+T.id,T.pts).catch(()=>{});trkShow(meta.id,true);if(meta.end-meta.start>=15*6e4)outingAfterTrack(meta,T.pts);else toast('Trace enregistrée : '+fDist(meta.dist))}
  else toast('Trace trop courte, non enregistrée');
  renderSea();
}
async function trkShow(id,on){
  const cur=SEA.shown.get(id);if(cur){overlaysSea.traces.removeLayer(cur);SEA.shown.delete(id)}
  if(on===false||(on===undefined&&cur)){renderSea();return}
  const pts=await idb.get('trk:'+id).catch(()=>null);if(!pts||!pts.length)return toast('Points de la trace introuvables');
  const l=L.polyline(pts.map(p=>[p[0],p[1]]),{color:'#c0136c',weight:3.5,opacity:.85}).bindTooltip(esc((DB.tracks.find(t=>t.id===id)||{}).name||'Trace'));
  overlaysSea.traces.addLayer(l);SEA.shown.set(id,l);map.fitBounds(l.getBounds(),{padding:[40,40],maxZoom:15});renderSea();
}
async function trkGPX(id){
  const t=DB.tracks.find(x=>x.id===id),pts=await idb.get('trk:'+id).catch(()=>null);if(!pts)return;
  const x=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Étale" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(t.name)}</name><trkseg>${pts.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}"><time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`;
  dl(new Blob([x],{type:'application/gpx+xml'}),`etale-${new Date(t.start).toISOString().slice(0,10)}.gpx`);
}
function trkDel(id,btn){if(!btn.dataset.c){btn.dataset.c=1;btn.textContent='Confirmer';btn.classList.add('mag');return}
  trkShow(id,false);DB.tracks=DB.tracks.filter(t=>t.id!==id);save();idb.del('trk:'+id).catch(()=>{});renderSea()}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

