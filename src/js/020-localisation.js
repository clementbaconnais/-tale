/* ---------- Localisation ---------- */
const ME={watch:null,marker:null,circle:null,lat:null,lon:null,acc:null,first:true};
function locate(hi=true){
  if(!navigator.geolocation||!window.isSecureContext)return locHelp(2);
  if(hi&&inAppBrowser()&&!locate.warned){locate.warned=1;toast('Navigateur intégré d\'une appli : si la position ne vient pas, ouvre le lien dans ton navigateur')}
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
  },err=>locErr(err,hi),
  {enableHighAccuracy:hi,maximumAge:hi?15000:120000,timeout:hi?15000:30000});
}
/* navigateur intégré d'une appli (Messenger, Instagram, Facebook, Snapchat, TikTok…) : la position y est souvent bloquée */
const inAppBrowser=()=>/FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|musical_ly|TikTok|Twitter|LinkedInApp|Pinterest|GSA\//i.test(navigator.userAgent);
function locStop(){if(ME.watch!=null)navigator.geolocation.clearWatch(ME.watch);ME.watch=null;$('#locbtn').classList.remove('on');$('#locate').classList.remove('on')}
function locErr(err,hi){
  /* déjà localisé : une perte passagère du signal ne coupe pas le suivi */
  if(ME.lat!=null&&err.code!==1)return;
  locStop();
  /* délai dépassé ou GPS indisponible (souvent en intérieur) : on retente avec la position approximative (wifi, réseau) */
  if(hi&&err.code!==1){toast('GPS lent, essai avec la position approximative…');return locate(false)}
  locHelp(err.code);
}
function locHelp(code){
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),and=/Android/i.test(navigator.userAgent);
  const steps=inAppBrowser()?`<p><b>Tu as ouvert le lien depuis une appli</b> (Messenger, Instagram…) : son navigateur intégré bloque souvent la position. Ouvre le lien dans ${ios?'Safari':'Chrome'} : menu <b>⋯</b> › <b>Ouvrir dans le navigateur</b>.</p>`:'';
  const perm=code===1?(ios?`<p><b>Sur iPhone</b></p><ol><li>Réglages › Confidentialité et sécurité › <b>Service de localisation</b> : activé.</li><li>Dans la même liste : <b>Sites web Safari</b> (ou Chrome) › <b>Lorsque l'app est active</b>, et <b>Position exacte</b> activée.</li><li>Dans Safari, touche <b>aA</b> à gauche de l'adresse › Réglages du site web › Position › <b>Autoriser</b>.</li><li>Recharge la page puis touche à nouveau le bouton de position.</li></ol>`
    :and?`<p><b>Sur Android</b></p><ol><li>Active la <b>Localisation</b> dans le volet des réglages rapides.</li><li>Dans Chrome, touche l'icône à gauche de l'adresse › Autorisations › <b>Position</b> › Autoriser.</li><li>Si ça bloque encore : Paramètres › Applis › Chrome › Autorisations › Position › <b>Autoriser seulement si l'appli est en cours d'utilisation</b>.</li><li>Recharge la page puis touche à nouveau le bouton de position.</li></ol>`
    :`<p>Autorise la position pour ce site : icône à gauche de l'adresse › Position › Autoriser, puis recharge la page. Vérifie aussi que la localisation de l'ordinateur est activée.</p>`)
    :`<p>Ton appareil n'a pas trouvé de position. Vérifie que la <b>localisation est activée</b>, puis réessaie près d'une fenêtre ou dehors : en intérieur le GPS capte mal.</p>`;
  openModal(`<div class="mhead"><h2>${code===1?'Position refusée':'Position introuvable'}</h2><button class="iconbtn" data-x aria-label="Fermer">✕</button></div>${steps}${perm}<p class="sub">En attendant, tu peux chercher un lieu en haut ou toucher la carte.</p><div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" data-x>Fermer</button><button class="btn pri" id="locRetry">Réessayer</button></div>`,{compact:true});
  $('#locRetry').onclick=()=>{closeModal();locate()};
}
$('#locbtn').onclick=()=>locate();$('#locate').onclick=()=>locate();

