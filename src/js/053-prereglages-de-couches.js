/* ---------- Préréglages de couches ---------- */
const PRESETS={
  bord:{t:'Du bord',d:'Photo, fonds, relief, noms',base:'Photo aérienne (IGN)',ov:['Nature des fonds (Shom)','Relief sous-marin détaillé (Shom, Litto3D)','Noms des lieux (OSM)','Épaves et obstructions (Shom)']},
  bateau:{t:'En bateau',d:'Carte marine, relief, épaves, zones',base:'Carte marine (Shom-IGN)',ov:[RELO_NAME,'Épaves et obstructions (Shom)','Balisage (OpenSeaMap)',ZONES_NAME,'Limites de pêche (Shom)'],cur:true},
  nav:{t:'Navigation',d:'Carte marine, balisage, zones',base:'Carte marine (Shom-IGN)',ov:['Balisage (OpenSeaMap)',ZONES_NAME,'Aires marines protégées (OFB)'],wind:true},
  eau:{t:"Lire l'eau",d:'Température, eau trouble, courants',base:'Plan (IGN)',ov:[SST_NAME,ZSD_NAME],cur:true}};
function applyPreset(k){const P0=PRESETS[k];if(!P0)return;
  if(bases[P0.base])setBase(P0.base);
  for(const [n,l] of Object.entries(overlays)){if(/^Mes /.test(n))continue;const want=P0.ov.includes(n);if(want!==map.hasLayer(l))toggleOv(n,want)}
  toggleWind(!!P0.wind);toggleCur(!!P0.cur);lsSet('etale.preset',k);renderBar();obsBox();toast('Couches « '+P0.t+' »')}
function presetsHTML(){const cur=lsGet('etale.preset',null);return `<div class="lsec">Préréglages</div><div class="presets">${Object.entries(PRESETS).map(([k,p])=>`<button class="preset" data-pre="${k}" aria-pressed="${k===cur}"><b>${p.t}</b><span>${p.d}</span></button>`).join('')}</div>`}

