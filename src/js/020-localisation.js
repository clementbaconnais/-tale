/* ---------- Localisation ---------- */
const ME={watch:null,marker:null,circle:null,lat:null,lon:null,acc:null,first:true};
function locate(){
  if(!navigator.geolocation)return toast('Géolocalisation indisponible sur cet appareil');
  if(ME.watch!=null&&ME.lat!=null){map.setView([ME.lat,ME.lon],Math.max(map.getZoom(),15));selectPoint(ME.lat,ME.lon,null,true);showTab('cond');return}
  if(ME.watch!=null)return toast('Recherche de ta position…');
  ME.first=true;toast('Recherche de ta position…');$('#locbtn').classList.add('on');$('#locate').classList.add('on');
  ME.watch=navigator.geolocation.watchPosition(p=>{
    const {latitude:la,longitude:lo,accuracy:ac}=p.coords;ME.lat=la;ME.lon=lo;ME.acc=ac;
    if(!ME.marker){ME.circle=L.circle([la,lo],{radius:ac,color:'#1a73e8',weight:1,fillOpacity:.12,interactive:false}).addTo(map);
      ME.marker=L.circleMarker([la,lo],{radius:8,color:'#fff',weight:3,fillColor:'#1a73e8',fillOpacity:1}).bindTooltip('Ma position').on('click',ev=>{L.DomEvent.stopPropagation(ev);locate()}).addTo(map)}
    else{ME.marker.setLatLng([la,lo]);ME.circle.setLatLng([la,lo]).setRadius(ac)}
    try{seaPos(p)}catch(e){}
    if(ME.first){ME.first=false;if(GROUP[NAV.tab]==='sea'){map.setView([la,lo],Math.max(map.getZoom(),13))}else{map.setView([la,lo],15);selectPoint(la,lo,null,true);showTab('cond',{snap:'peek'})}}
    else if(S.mine&&S.pt&&Math.hypot((S.pt.lat-la)*111320,(S.pt.lon-lo)*111320*Math.cos(la*Math.PI/180))>300)selectPoint(la,lo,null,true);
    else if(S.mine&&!S.loading)renderCond();
  },err=>{navigator.geolocation.clearWatch(ME.watch);ME.watch=null;$('#locbtn').classList.remove('on');$('#locate').classList.remove('on');
    toast(err.code===1?'Localisation refusée : autorise-la pour ce site dans ton navigateur':'Position indisponible pour le moment')},
  {enableHighAccuracy:true,maximumAge:15000,timeout:20000});
}
$('#locbtn').onclick=locate;$('#locate').onclick=locate;

