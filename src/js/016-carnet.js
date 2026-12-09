/* ---------- Carnet ---------- */
function drawMarkers(){
  const g=overlays['Mes spots'],c=overlays['Mes prises'];g.clearLayers();c.clearLayers();
  DB.spots.forEach(s=>{const n=DB.catches.filter(x=>x.spotId===s.id).length;
    L.marker([s.lat,s.lon],{icon:pinIcon,title:s.name}).bindTooltip(`${esc(s.name)}${n?' · '+n+' prise'+(n>1?'s':''):''}`).on('click',ev=>{L.DomEvent.stopPropagation(ev);selectPoint(s.lat,s.lon,s.id);showTab('cond')}).addTo(g)});
  const tip=x=>esc(spName(x.species)==='autre'?x.other||'Prise':spName(x.species))+(x.size?' · '+esc(x.size)+' cm':'')+(x.weight?' · '+esc(kg(x.weight)):'')+' · '+fD(x.time);
  const perPlace=new Map();
  DB.catches.forEach(x=>{const sp=x.spotId&&DB.spots.find(s=>s.id===x.spotId),la=x.lat??(sp&&sp.lat),lo=x.lon??(sp&&sp.lon);if(la==null||lo==null)return;
    if(!x.thumb){if(!x.spotId)L.circleMarker([la,lo],{radius:5,color:'#fff',weight:1.5,fillColor:'#0a5d78',fillOpacity:1}).bindTooltip(tip(x)).addTo(c);return}
    /* plusieurs photos au même endroit : petit éventail pour qu'elles restent visibles */
    const k=la.toFixed(4)+','+lo.toFixed(4),i=perPlace.get(k)||0;perPlace.set(k,i+1);
    const ang=i*2.4,r=i?16+4*Math.sqrt(i):0,dx=Math.round(Math.cos(ang)*r),dy=Math.round(Math.sin(ang)*r);
    L.marker([la,lo],{icon:L.divIcon({className:'cthumb',html:`<img src="${x.thumb}" alt="">`,iconSize:[42,42],iconAnchor:[21-dx,21-dy]}),title:spName(x.species),zIndexOffset:500+i})
      .bindTooltip(tip(x),{direction:'top',offset:[dx,dy-22]}).on('click',ev=>{L.DomEvent.stopPropagation(ev);showCatchPhoto(x.id)}).addTo(c)});
}
async function showCatchPhoto(id){const x=DB.catches.find(c=>c.id===id);if(!x)return;const p=await idb.get(id).catch(()=>null)||x.thumb;
  openModal(`<img src="${p}" alt="" style="width:100%;border-radius:10px"><div class="row" style="justify-content:space-between;margin-top:10px"><div><b>${esc(spName(x.species)==='autre'?x.other||'Prise':spName(x.species))}</b>${x.size?' · '+esc(x.size)+' cm':''}${x.weight?' · '+esc(kg(x.weight)):''}<div class="sub">${fDT(x.time)}${x.lure?' · '+esc(x.lure):''}</div></div><div class="row"><button class="btn" id="cpEdit">Modifier</button><button class="btn" data-x>Fermer</button></div></div>`,{compact:true});
  $('#cpEdit').onclick=()=>{closeModal();catchForm(x)}}
const spName=id=>(SPECIES.find(s=>s.id===id)||{name:id}).name;

function renderLog(){
  const el=$('#p-log');
  const cs=[...DB.catches].sort((a,b)=>b.time-a.time);
  el.innerHTML=`<div class="row" style="justify-content:space-between"><h2>Mon carnet</h2><div class="row"><button class="btn sm mag" id="nC">+ Prise</button></div></div>
  <div class="sub">${DB.spots.length} spot${DB.spots.length>1?'s':''} · ${DB.catches.length} prise${DB.catches.length>1?'s':''}. Les données restent dans ce navigateur.</div>
  <h3>Prises</h3>
  <div class="list">${cs.length?cs.map(c=>`<div class="it"><span class="ph" data-ph="${c.id}">${c.thumb?`<img src="${c.thumb}" alt="">`:'sans photo'}</span>
   <div><div class="t">${esc(spName(c.species)==='autre'?c.other:spName(c.species))}${c.size?' · '+esc(c.size)+' cm':''}${c.weight?' · '+esc(kg(c.weight)):''}${c.released?' <span class="badge">relâché</span>':''}</div>
   <div class="sub">${fDT(c.time)}${c.spotId?' · '+esc((DB.spots.find(s=>s.id===c.spotId)||{}).name||''):''}${c.tech?' · '+esc(c.tech):''}</div>
   ${c.lure?`<div class="sub lline">${c.lureRef?lureImgHTML(c.lureRef,46,23):''}<span>${esc(c.lure)}</span></div>`:''}
   ${c.food&&c.food.length?`<div class="sub">Estomac : ${c.food.map(esc).join(', ')}</div>`:''}
   ${c.cond?`<div class="sub">${condLine(c.cond)}</div>`:''}</div>
   <div class="row" style="gap:4px;flex-direction:column"><button class="btn sm" data-ed="${c.id}">Modifier</button><button class="btn sm" data-shc="${c.id}">Partager</button></div></div>`).join(''):'<p class="sub">Aucune prise pour l\'instant. Clique un point ou un spot puis « Ajouter une prise ».</p>'}</div>
  ${chassesLogHTML()}
  ${outingsHTML()}
  <h3>Spots</h3>
  <div class="list">${DB.spots.length?DB.spots.map(s=>`<div class="it"><span class="ph" style="background:var(--sea2);color:var(--sea);font-weight:700">${esc((s.bottom||'?').slice(0,6))}</span>
   <div><div class="t">${esc(s.name)}</div><div class="sub">${esc(s.access||'')}${s.depth?' · '+esc(s.depth)+' m':''} · ${DB.catches.filter(c=>c.spotId===s.id).length} prise(s)</div>${s.notes?`<div class="sub">${esc(s.notes)}</div>`:''}</div>
   <button class="btn sm" data-go="${s.id}">Voir</button></div>`).join(''):'<p class="sub">Aucun spot. Sélectionne un point sur la carte puis « Enregistrer ce spot ».</p>'}</div>
  ${DB.spots.length?'<div class="row" style="margin-top:8px"><button class="btn sm" id="shAll">Partager mes spots</button></div><p class="note">Crée un lien (ou un fichier s\'ils sont nombreux) que tes amis ouvrent pour ajouter tes spots à leur carnet. Les prises ne sont pas partagées.</p>':''}
  <h3>Relevés du sondeur</h3>
  <div class="list">${(DB.sonar||[]).map(s=>`<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${esc(s.name)}</div><div class="sub">${s.n} points${s.min!=null?' · '+r1(s.min)+' à '+r1(s.max)+' m':''}</div></div><div class="row" style="gap:4px"><button class="btn sm" data-sv="${s.id}">${SEA.shown.has('s:'+s.id)?'Masquer':'Voir'}</button><button class="btn sm" data-sd="${s.id}">✕</button></div></div>`).join('')}</div>
  <label class="btn sm" style="display:inline-flex;align-items:center;margin-top:8px">Importer un relevé (GPX, CSV)<input type="file" id="sonImp" accept=".gpx,.csv,.txt,application/gpx+xml,text/csv" hidden></label>
  <p class="note">Exporte tes waypoints ou traces depuis ton sondeur ou son appli (Garmin, Lowrance, Humminbird…) en GPX, ou en CSV avec des colonnes latitude, longitude et profondeur. Les points s'affichent sur la carte, colorés selon la profondeur.</p>
  <h3>Sauvegarde</h3>
  <div class="row"><button class="btn sm" id="exp">Exporter (JSON)</button><label class="btn sm" style="display:inline-flex;align-items:center">Importer<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
  <p class="note">L'export inclut les photos. Pense à exporter régulièrement : effacer les données du navigateur supprime le carnet.</p>`;
  $('#nC').onclick=()=>catchForm(null,S.spotId);
  el.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>catchForm(DB.catches.find(c=>c.id===b.dataset.ed)));
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const s=DB.spots.find(x=>x.id===b.dataset.go);map.setView([s.lat,s.lon],14);selectPoint(s.lat,s.lon,s.id);showTab('cond')});
  el.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{const x=DB.catches.find(c=>c.id===b.dataset.ph);if(x&&x.thumb)showCatchPhoto(x.id)});
  $('#exp').onclick=exportData;$('#imp').onchange=importData;
  el.querySelectorAll('[data-shc]').forEach(b=>b.onclick=()=>shareCatch(DB.catches.find(c=>c.id===b.dataset.shc)));
  const sa=$('#shAll');if(sa)sa.onclick=()=>shareSpots(DB.spots);
  fillLureImgs(el);
  $('#sonImp').onchange=sonarImport;outingsBind(el);chassesLogBind(el);
  el.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>sonarShow(b.dataset.sv));
  el.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>sonarDel(b.dataset.sd,b));
}
const condLine=c=>[c.tide&&({montant:'montant',descendant:'descendant',haute:'étale haute',basse:'étale basse'})[c.tide],c.light,c.wind!=null&&r0(c.wind)+' km/h '+dirName(c.wdir),c.wave!=null&&r1(c.wave)+' m',c.sst!=null&&r1(c.sst)+' °C',c.moon].filter(Boolean).map(esc).join(' · ');

