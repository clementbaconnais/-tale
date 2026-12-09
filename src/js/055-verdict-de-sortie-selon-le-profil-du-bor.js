/* ---------- Verdict de sortie selon le profil (du bord, kayak, bateau et sa longueur) ---------- */
function sortie(h){
  const L0=globalThis.__etaleLim;if(!L0||!h)return null;const why=[];
  const rw=(h.wind||0)/L0.wind,rg=(h.gust||0)/L0.gust,rv=(h.wave||0)/L0.wave;let r=Math.max(rw,rg,rv);
  if(rw>=.7)why.push(`vent ${r0(h.wind)} km/h (limite ${L0.wind})`);if(rg>=.7)why.push(`rafales ${r0(h.gust)} km/h (limite ${L0.gust})`);if(rv>=.7)why.push(`houle ${r1(h.wave)} m (limite ${r1(L0.wave)})`);
  if(h.wave>=.8&&h.wper&&h.wper<h.wave*3+3){r+=.15;why.push(`mer courte (${r1(h.wave)} m toutes les ${r0(h.wper)} s)`)}
  const vc=windVsCurrent(h);if(vc){r+=vc.lvl===2?.3:.15;why.push(vc.txt)}
  const e=ensAt(h.t);if(e&&e.lvl===2&&r>=.5){r+=.1;why.push(`prévision incertaine (vent de ${r0(e.mn)} à ${r0(e.mx)} km/h selon les modèles)`)}
  const lvl=r<.7?0:r<1?1:2,bord=PROFILE.type==='bord';
  const t=[bord?'Conditions confortables':'Sortie confortable',bord?'Conditions limites':'Sortie possible, mais limite',bord?'Conditions difficiles':'Sortie déconseillée'][lvl];
  return {lvl,t,why,lab:L0.label+(PROFILE.type==='bateau'?' '+PROFILE.boat+' m':'')};
}
function sortieHTML(h){const s=sortie(h);if(!s)return '';
  return `<div class="sortie s${s.lvl}" style="grid-column:1/-1"><div class="sdot"></div><div><b>${s.t}</b> <span class="sub">· ${esc(s.lab.toLowerCase())}</span>${s.why.length?`<div class="sub">${s.why.map(esc).join(' · ')}</div>`:'<div class="sub">Vent, rafales et houle bien en dessous de tes limites.</div>'}${s.lvl===2?'<div class="sub">Les indices de pêche de ces heures sont fortement réduits.</div>':''}</div></div>`}

