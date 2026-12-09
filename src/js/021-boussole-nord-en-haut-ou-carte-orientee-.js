/* ---------- Boussole : nord en haut ou carte orientée selon le téléphone ---------- */
const CMP={mode:'north',h:null,target:null,raf:0,got:false,src:null};
function needle(){let b=map.getBearing?map.getBearing():0;if(typeof b!=='number')b=0;$('#needle').style.transform=`rotate(${b}deg)`}
if(map.setBearing)map.on('rotate',needle);
function onOrient(e){
  let h=null;
  if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;
  else if(e.absolute&&e.alpha!=null)h=360-e.alpha;
  if(h==null||isNaN(h))return;
  const so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;h=(h+so+360)%360;
  CMP.got=true;CMP.target=h;if(!CMP.raf)CMP.raf=requestAnimationFrame(stepOrient);
}
function stepOrient(){
  CMP.raf=0;if(CMP.mode!=='heading'||CMP.target==null)return;
  if(CMP.h==null)CMP.h=CMP.target;
  let d=((CMP.target-CMP.h+540)%360)-180;           // plus court chemin
  if(Math.abs(d)<.5)return;
  CMP.h=(CMP.h+d*.25+360)%360;                       // lissage
  map.setBearing(-CMP.h);
  CMP.raf=requestAnimationFrame(stepOrient);
}
async function compassOn(){
  try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){toast('Orientation refusée : autorise l\'accès aux capteurs pour ce site');return}}}catch(err){toast('Orientation indisponible');return}
  CMP.mode='heading';CMP.h=null;CMP.got=false;
  CMP.src='ondeviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation';
  addEventListener(CMP.src,onOrient,true);
  $('#compass').classList.add('on');$('#cmode').textContent='Orientée';toast('Carte orientée selon ton téléphone');
  setTimeout(()=>{if(CMP.mode==='heading'&&!CMP.got){compassOff();toast('Pas de boussole détectée sur cet appareil')}},2500);
}
function compassOff(){
  if(CMP.src)removeEventListener(CMP.src,onOrient,true);CMP.mode='north';CMP.target=null;cancelAnimationFrame(CMP.raf);CMP.raf=0;
  map.setBearing(0);$('#compass').classList.remove('on');$('#cmode').textContent='';
}
$('#compass').onclick=ev=>{ev.stopPropagation();CMP.mode==='heading'?(compassOff(),toast('Nord en haut')):compassOn()};
L.DomEvent.disableClickPropagation($('#compass'));
needle();

/* ====================================================================
   En mer : position, retour au spot, trace, mouillage, sécurité
   Préparer : profil, alertes, zones hors ligne
   ==================================================================== */
const NM=1852;
const brg=(a,b)=>{const t=Math.PI/180,p1=a.lat*t,p2=b.lat*t,dl=(b.lng-a.lng)*t;return (Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/t+360)%360};
const fDist=m=>m==null?'—':m<1000?r0(m)+' m':r1(m/NM)+' mn';
const fDur=s=>{if(s==null||!isFinite(s))return '—';s=Math.round(s/60);return s<60?s+' min':Math.floor(s/60)+' h '+String(s%60).padStart(2,'0')};
const dms=(v,p,n)=>{const a=Math.abs(v),d=Math.floor(a),m=(a-d)*60;return `${d}°${m.toFixed(3).replace('.',',')}′ ${v>=0?p:n}`};
const posTxt=(la,lo)=>dms(la,'N','S')+' · '+dms(lo,'E','O');
const kn=ms=>ms==null?null:ms*3600/NM;
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

const SEA={go:null,goLine:null,goMk:null,trk:null,trkLine:null,anchor:null,anchorL:null,alarm:null,actx:null,wl:null,speed:null,course:null,shown:new Map()};
const overlaysSea={traces:L.layerGroup().addTo(map),sonar:L.layerGroup().addTo(map),amp:null};

function startGPS(){if(ME.watch==null)locate()}
async function keepAwake(){
  const need=!!(SEA.go||SEA.trk||SEA.anchor);
  try{if(need&&!SEA.wl&&navigator.wakeLock){SEA.wl=await navigator.wakeLock.request('screen');SEA.wl.addEventListener('release',()=>{SEA.wl=null})}
    else if(!need&&SEA.wl){await SEA.wl.release();SEA.wl=null}}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')keepAwake()});

/* Appelée à chaque nouvelle position GPS */
function seaPos(p){
  const c=p.coords,ll={lat:c.latitude,lng:c.longitude};
  SEA.speed=c.speed!=null&&!isNaN(c.speed)?c.speed:null;
  SEA.course=c.heading!=null&&!isNaN(c.heading)?c.heading:null;
  const T=SEA.trk;
  if(T&&c.accuracy<=60){const l=T.pts[T.pts.length-1];
    if(!l||hav({lat:l[0],lng:l[1]},ll)>=Math.max(8,c.accuracy*.5)){T.pts.push([+c.latitude.toFixed(6),+c.longitude.toFixed(6),Date.now()]);if(SEA.trkLine)SEA.trkLine.addLatLng(ll);if(T.pts.length%5===0)lsSet('etale.trk.cur',T)}}
  const A=SEA.anchor;
  if(A){A.d=hav(A,ll);A.acc=c.accuracy;if(c.accuracy<Math.max(A.r,25)){A.out=A.d>A.r?(A.out||0)+1:0;if(A.out>=2&&!SEA.alarm)alarmOn()}}
  if(SEA.go)drawGo();
  seaLive();
}

