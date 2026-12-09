/* ---------- Retour au spot ---------- */
function navTo(t){
  SEA.go=t;startGPS();
  if(!SEA.goMk)SEA.goMk=L.marker([t.lat,t.lng],{icon:L.divIcon({className:'',html:'<div class="gotgt"></div>',iconSize:[28,28],iconAnchor:[14,14]}),interactive:false,keyboard:false}).addTo(map);else SEA.goMk.setLatLng([t.lat,t.lng]);
  drawGo();keepAwake();showTab('sea');seaLive();toast('Cap sur '+t.name);
}
function goStop(){SEA.go=null;[SEA.goMk,SEA.goLine].forEach(l=>l&&map.removeLayer(l));SEA.goMk=SEA.goLine=null;keepAwake();renderSea()}
function goInfo(){
  if(!SEA.go||ME.lat==null)return null;const me={lat:ME.lat,lng:ME.lon},d=hav(me,SEA.go),b=brg(me,SEA.go);
  const head=CMP.mode==='heading'&&CMP.h!=null?CMP.h:(SEA.course!=null&&SEA.speed>.5?SEA.course:null);
  return {d,b,head,rel:head!=null?(b-head+360)%360:null,eta:SEA.speed>.5?d/SEA.speed:null};
}
function drawGo(){if(!SEA.go||ME.lat==null)return;const pts=[[ME.lat,ME.lon],[SEA.go.lat,SEA.go.lng]];
  if(!SEA.goLine)SEA.goLine=L.polyline(pts,{color:'#c0136c',weight:3,dashArray:'8 8',interactive:false}).addTo(map);else SEA.goLine.setLatLngs(pts)}

