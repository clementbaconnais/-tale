/* ---------- Alertes de conditions ---------- */
let ALERTS=lsGet('etale.alerts',[]);
const saveAlerts=()=>lsSet('etale.alerts',ALERTS);
async function notify(title,body,tag){
  let done=false;
  try{if('Notification' in window&&Notification.permission==='granted'){const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
    if(r){await r.showNotification(title,{body,tag,icon:'icon-192.png',badge:'icon-192.png',vibrate:[200,100,200]});done=true}else{new Notification(title,{body,tag});done=true}}}catch(e){}
  if(!done||document.visibilityState==='visible')toast(title+' : '+body);
}
let alertBusy=false;
async function checkAlerts(manual){
  if(alertBusy||!ALERTS.length)return;alertBusy=true;
  const seen=lsGet('etale.alerts.seen',{}),now=Date.now();
  for(const a of ALERTS){const s=DB.spots.find(x=>x.id===a.spotId),sp0=SPECIES.find(x=>x.id===a.species);if(!s||!sp0)continue;
    try{const D=await spotData(s),sp=P(sp0);
      const w=windows(D.hours,sp,{hab:BOTTOM_KEY[s.bottom]},now).filter(x=>x.peak.s>=a.min&&x.start<now+a.h*36e5).sort((x,y)=>x.start-y.start)[0];
      a.last={at:now,w:w?{start:w.start,end:w.end,s:w.peak.s}:null};
      if(w){const k=a.id+':'+new Date(w.start).toISOString().slice(0,13);if(!seen[k]){seen[k]=now;notify(`${sp0.name} · ${s.name}`,`Indice ${w.peak.s} ${fD(w.start)} de ${fT(w.start)} à ${fT(w.end+36e5)}`,'al-'+a.id)}}
    }catch(e){a.last={at:now,err:1}}}
  for(const k in seen)if(now-seen[k]>10*864e5)delete seen[k];
  lsSet('etale.alerts.seen',seen);saveAlerts();alertBusy=false;
  const n=ALERTS.filter(a=>a.last&&a.last.w).length;const b=document.querySelector('#bnav [data-g=sea]');if(b)b.dataset.dot=n?'1':'';
  if(NAV.tab==='prep')renderPrep();if(manual)toast(n?n+' alerte(s) avec un créneau':'Aucun créneau pour l\'instant');
}
setTimeout(()=>checkAlerts(),9000);setInterval(()=>checkAlerts(),30*60e3);

