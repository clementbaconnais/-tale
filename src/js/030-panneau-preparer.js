/* ---------- Panneau « Préparer » ---------- */
async function renderPrep(){
  const el=$('#p-prep');if(!el)return;
  const P0=PROFILE,det=+(lsGet('etale.zdet',3)),[z0,z1]=zoneRange(det);
  let est=0;try{est=zoneTiles(map.getBounds(),z0,z1).length}catch(e){}
  const perm='Notification' in window?Notification.permission:'unsupported';
  el.innerHTML=`<h2>Préparer la sortie</h2>
  <h3>Mon profil</h3>
  <div class="row" id="pType">${Object.entries(PROF_DEF).map(([k,v])=>`<button class="chip" data-pt="${k}" aria-pressed="${P0.type===k}">${v.label}</button>`).join('')}</div>
  <form class="form" id="pfm" style="margin-top:10px">${P0.type==='bateau'?`<label class="full">Longueur du bateau (m)<input name="boat" type="number" step="0.5" min="2" value="${esc(P0.boat)}"></label>`:''}
   <label>Vent moyen max (km/h)<input name="wind" type="number" step="1" value="${esc(P0.wind)}"></label><label>Rafales max (km/h)<input name="gust" type="number" step="1" value="${esc(P0.gust)}"></label>
   <label>Houle max (m)<input name="wave" type="number" step="0.1" value="${esc(P0.wave)}"></label><label>&nbsp;<button class="btn" type="button" id="pDef">Valeurs conseillées</button></label></form>
  <p class="note">Au-delà de ces seuils, les heures sont marquées « hors de tes limites » et leur indice est fortement réduit, partout dans l'app (fenêtres, planification, alertes). Les valeurs conseillées sont prudentes : adapte-les à ton expérience et à ton matériel.</p>
  ${targetsHTML()}
  <p style="margin-top:10px"><button class="btn sm" onclick="onboard(0)">Revoir la présentation</button></p>

  <h3>Alertes</h3>
  ${perm==='default'?'<button class="btn pri" id="nPerm">Autoriser les notifications</button>':perm==='denied'?'<p class="alert">Notifications bloquées : autorise-les dans les réglages du navigateur pour ce site. Les alertes s\'afficheront dans l\'app.</p>':''}
  <div class="list">${ALERTS.map(a=>{const s=DB.spots.find(x=>x.id===a.spotId),sp=SPECIES.find(x=>x.id===a.species);const w=a.last&&a.last.w;
    return `<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${esc(sp?sp.name:'?')} · ${esc(s?s.name:'spot supprimé')}</div><div class="sub">Indice ≥ ${a.min} dans les ${a.h>=168?'7 jours':a.h+' h'}</div>
     <div class="sub" style="color:${w?'var(--mag)':'var(--mute)'}">${w?`Créneau : ${fD(w.start)} ${fT(w.start)}–${fT(w.end+36e5)} · indice ${w.s}`:a.last?(a.last.err?'Vérification impossible (réseau)':'Rien pour l\'instant'):'Pas encore vérifiée'}</div></div>
     <div class="row" style="gap:4px">${w&&s?`<button class="btn sm" data-ago="${a.id}">Voir</button>`:''}<button class="btn sm" data-adel="${a.id}">✕</button></div></div>`}).join('')}</div>
  ${DB.spots.length?`<div class="row" style="margin-top:10px">${spSelect('aSp',S.sel)}<select class="sel" id="aSpot">${DB.spots.map(s=>`<option value="${s.id}" ${s.id===S.spotId?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
    <select class="sel" id="aMin"><option value="60">Indice ≥ 60</option><option value="70" selected>Indice ≥ 70</option><option value="80">Indice ≥ 80</option></select>
    <select class="sel" id="aH"><option value="24">24 h</option><option value="48" selected>48 h</option><option value="168">7 jours</option></select><button class="btn pri" id="aAdd">Ajouter</button>${ALERTS.length?'<button class="btn" id="aChk">Vérifier</button>':''}</div>`:'<p class="sub">Enregistre un spot pour créer une alerte.</p>'}
  <p class="note">Les alertes sont vérifiées à l'ouverture de l'app puis toutes les 30 minutes tant qu'elle reste ouverte. Pour être prévenu app fermée, il faudra un serveur d'envoi (prévu pour la version en ligne).</p>

  <h3>Hors ligne</h3>
  ${OFF.busy?`<div class="seacard"><b>Téléchargement…</b><div class="meter" id="zprog" style="margin:8px 0"><b style="width:0%"></b></div><div class="sub" id="zptxt"></div><button class="btn sm" id="zStop" style="margin-top:8px">Interrompre</button></div>`:
   `<p class="sub" style="margin-top:0">Télécharge la zone affichée sur la carte (cartes actives, prévisions de 7 jours du centre et de tes spots) avant de partir : au large, le réseau manque souvent.</p>
   <div class="row"><select class="sel" id="zDet">${ZDET.map(([l,v])=>`<option value="${v}" ${v===det?'selected':''}>${l}</option>`).join('')}</select><button class="btn pri" id="zGo" ${est>9000?'disabled':''}>Télécharger la zone</button></div>
   <div class="sub" style="margin-top:6px">${est} tuiles, environ ${r0(est*.025)} Mo${est>9000?' · <span style="color:var(--warn)">trop grand, zoome sur ta zone</span>':''} · zooms ${z0} à ${z1}</div>`}
  <div class="list">${OFF.zones.map(z=>`<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${esc(z.name)}</div><div class="sub">${fD(z.at)} · ${z.n-(z.fail||0)} tuiles · prévisions du ${fD(z.at)} (${(z.spots||0)} spot${z.spots>1?'s':''})</div></div>
    <div class="row" style="gap:4px"><button class="btn sm" data-zv="${z.id}">Voir</button><button class="btn sm" data-zd="${z.id}">✕</button></div></div>`).join('')}</div>
  <p class="sub" id="zUse"></p>
  <p class="note">Les prévisions enregistrées restent celles du jour du téléchargement : refais-le la veille de la sortie. Le relief détaillé n'est pas téléchargé (trop volumineux).</p>`;

  el.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{PROFILE={...PROFILE,type:b.dataset.pt,...profDefaults(b.dataset.pt,PROFILE.boat)};lsSet('etale.profile',PROFILE);applyProfile();renderPrep();refreshScores()});
  const pf=$('#pfm');pf.onchange=()=>{const fd=new FormData(pf);const boat=fd.get('boat');const nb=boat!=null&&+boat!==+PROFILE.boat;
    PROFILE={...PROFILE,boat:boat??PROFILE.boat,...(nb?boatDef(+boat):{wind:+fd.get('wind'),gust:+fd.get('gust'),wave:+fd.get('wave')})};lsSet('etale.profile',PROFILE);applyProfile();if(nb)renderPrep();refreshScores()};
  $('#pDef').onclick=()=>{PROFILE={...PROFILE,...profDefaults(PROFILE.type,PROFILE.boat)};lsSet('etale.profile',PROFILE);applyProfile();renderPrep();refreshScores()};
  const np=$('#nPerm');if(np)np.onclick=async()=>{try{await Notification.requestPermission()}catch(e){}renderPrep()};
  const aa=$('#aAdd');if(aa)aa.onclick=()=>{ALERTS.push({id:uid(),species:$('#aSp').value,spotId:$('#aSpot').value,min:+$('#aMin').value,h:+$('#aH').value});saveAlerts();renderPrep();checkAlerts(true)};
  const ac=$('#aChk');if(ac)ac.onclick=()=>{condCache.clear();checkAlerts(true)};
  el.querySelectorAll('[data-adel]').forEach(b=>b.onclick=()=>{ALERTS=ALERTS.filter(a=>a.id!==b.dataset.adel);saveAlerts();renderPrep()});
  el.querySelectorAll('[data-ago]').forEach(b=>b.onclick=()=>{const a=ALERTS.find(x=>x.id===b.dataset.ago),s=DB.spots.find(x=>x.id===a.spotId);S.sel=a.species;S.t=a.last.w.start;map.setView([s.lat,s.lon],13);selectPoint(s.lat,s.lon,s.id);renderTimebar();showTab('cond')});
  const zg=$('#zGo');if(zg)zg.onclick=()=>zoneDownload(+$('#zDet').value);
  const zd=$('#zDet');if(zd)zd.onchange=()=>{lsSet('etale.zdet',+zd.value);renderPrep()};
  const zs=$('#zStop');if(zs)zs.onclick=()=>{OFF.busy.stop=true};
  el.querySelectorAll('[data-zv]').forEach(b=>b.onclick=()=>zoneShow(OFF.zones.find(z=>z.id===b.dataset.zv)));
  el.querySelectorAll('[data-zd]').forEach(b=>b.onclick=()=>zoneDel(b.dataset.zd,b));
  zoneProg();
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();const u=$('#zUse');if(u)u.textContent=`Espace utilisé par l'app : ${r0(e.usage/1048576)} Mo sur ${r0(e.quota/1048576)} Mo disponibles.`}}catch(e){}
}
function refreshScores(){condCache.clear();if(S.data){renderCond();renderWin()}}
map.on('moveend',()=>{if(NAV.tab==='prep'&&!OFF.busy){clearTimeout(renderPrep.t);renderPrep.t=setTimeout(renderPrep,400)}});

