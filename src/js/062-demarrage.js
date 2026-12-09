/* ---------- Démarrage ---------- */
renderBar();setTimeout(loadWrecks,800);renderTimebar();setInterval(()=>{if(S.t==null)renderTimebar()},10*60e3);
requestAnimationFrame(()=>setSnap('peek'));
if('serviceWorker' in navigator&&location.protocol==='https:'){
  const hadCtrl=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r=>{setInterval(()=>r.update().catch(()=>{}),30*60e3)}).catch(()=>{});
  /* nouvelle version installée : proposer de recharger */
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtrl||window.__upd)return;window.__upd=1;
    const b=document.createElement('div');b.className='updbar';b.innerHTML='Nouvelle version de l\'app disponible <button class="btn sm pri">Recharger</button>';
    document.body.appendChild(b);b.querySelector('button').onclick=()=>location.reload()});
}
addEventListener('offline',()=>toast('Hors ligne : dernières données enregistrées affichées'));addEventListener('online',()=>toast('De nouveau en ligne'));
if(SANDBOX){const b=document.createElement('div');b.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:4000;background:#c0136c;color:#fff;padding:12px 16px;border-radius:10px;font-weight:500;box-shadow:0 8px 24px #0005';
  b.innerHTML='Cet aperçu bloque les connexions (météo, recherche, profondeurs). Télécharge le fichier <b>etale.html</b> puis ouvre-le en double-cliquant dessus : il s\'ouvrira dans ton navigateur (Chrome, Edge, Firefox ou Safari).';document.body.appendChild(b)}
drawMarkers();drawChasses();placesDraw();namesLoad();renderCond();renderWin();renderLog();
{const cur=lsGet('etale.trk.cur',null);if(cur&&cur.pts){trkStart(cur);toast('Enregistrement de la trace repris')}}
readSharedSpots();addEventListener('hashchange',readSharedSpots);renderHud();
if(lsGet('etale.cur',false))toggleCur(true);obsBox();
if(!lsGet('etale.onb',null)&&!localStorage.getItem('etale.last')&&!SANDBOX)setTimeout(()=>onboard(0),600);
try{const l=JSON.parse(localStorage.getItem('etale.last'));if(l){map.setView([l.lat,l.lon],10);selectPoint(l.lat,l.lon)}}catch(e){}
}
