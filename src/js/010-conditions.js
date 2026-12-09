/* ---------- Conditions ---------- */
function renderCond(){
  const el=$('#p-cond');
  if(!S.pt){el.innerHTML=`<div class="empty">${emptyArt}<h2>Touche la mer</h2><p>Choisis un point sur la carte, ou cherche une île, une roche, une balise.</p><p><button class="btn pri" onclick="document.getElementById('locbtn').click()">Me localiser</button></p><p class="sub">Tu verras le vent, la marée, la houle, l'eau, le fond et les meilleures espèces du moment. Le curseur au-dessus fait voyager dans le temps sur 7 jours.</p><p class="sub">Astuce : dans le sélecteur de couches, active « Nature des fonds » et « Relief sous-marin détaillé » pour repérer les têtes de roche, les cassures et les transitions roche/sable. Passe en « Photo aérienne » pour voir l'estran.</p></div>`;return}
  const head=`<div class="ptitle sticky"><div style="min-width:0"><h2>${S.spotId?esc((DB.spots.find(s=>s.id===S.spotId)||{}).name):S.mine?'Ma position':S.label?esc(S.label):esc(pointName())}</h2><div class="sub">${S.pt.lat.toFixed(4)}, ${S.pt.lon.toFixed(4)}${S.mine&&ME.acc?' · ± '+r0(ME.acc)+' m':''}${S.depth!=null?' · '+r0(S.depth)+' m':''}${S.subInfo?' · '+esc(S.subInfo.txt):''}</div></div><button class="ptbest" id="ptBest" aria-label="Meilleure espèce"></button></div>`;
  if(S.invalid){el.innerHTML=head+`<div class="alert" style="margin-top:12px"><b>${S.mine?'Ta position est à terre':'Ce point est à terre'}</b>${isFinite(S.invalid.dist)?` (l'eau la plus proche est à plus de ${SEA_OK} m)`:''}. Les prévisions de mer et l'indice de pêche n'ont de sens qu'en mer ou au bord de l'eau.</div>
    <p class="sub">Touche la mer, une plage, une digue ou un rocher au bord de l'eau, ou cherche un lieu (île, roche, balise, port).</p>`;return}
  if(S.loading){el.innerHTML=head+`<div class="hero">${[0,1,2,3].map(()=>'<div class="hcell" style="opacity:.5"><span class="spin"></span></div>').join('')}</div><p class="sub">${S.checking?'Vérification du point (mer ou terre)…':'Chargement météo, houle, marée et fond…'}</p>`;return}
  if(!S.data){el.innerHTML=head+`<p class="alert">${esc(S.err||'Pas de données')}</p>`;return}
  const D=S.data,i=nowIdx(),h=D.hours[i];
  const nextEx=D.ex.filter(e=>e.t>Date.now()).slice(0,4);
  const sun=D.suns.find(s=>h.t>=s.day&&h.t<s.day+864e5);
  const tideTxt=h.tide?({montant:'Montante',descendant:'Descendante',haute:'Étale de haute mer',basse:'Étale de basse mer'})[h.tide.phase]:'—';
  const best=SPECIES.filter(sp=>spLocal(sp).r>=SP_MIN).map(P).map(sp=>({sp,w:windows(D.hours,sp,{hab:S.sub},Date.now())[0]})).filter(x=>x.w).sort((a,b)=>b.w.peak.s-a.w.peak.s).slice(0,3);
  el.innerHTML=head+(S.shore?`<p class="sub" style="margin:6px 0 0">Point au bord de l'eau : conditions de la mer à environ ${r0(Math.max(50,Math.round(S.shore.dist/50)*50))} m ${S.shore.dir||''}.</p>`:'')+`
  <div class="hero" id="hero">${heroSkeleton()}</div>
  ${localNote()}
  <div class="gauges" id="gauges">${localSpecies().map(({sp,L})=>`<button class="gauge${L.r<SP_MIN?' far':''}${isTarget(sp.id)&&L.r>=SP_MIN?' tgt':''}" data-g2="${sp.id}" ${L.r<SP_MIN&&!S.showAllSp?'hidden':''}><svg viewBox="0 0 66 66"><circle cx="33" cy="33" r="27" fill="none" stroke="var(--soft)" stroke-width="7"/><circle class="ring" cx="33" cy="33" r="27" fill="none" stroke="var(--sea)" stroke-width="7" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset="169.6" transform="rotate(-90 33 33)"/><g transform="translate(15 21)" fill="var(--ink)" opacity=".8">${silhouette(sp.id)}</g></svg><div class="sc">–</div><div class="nm">${esc(sp.name)}</div></button>`).join('')}</div>
  <div class="qact"><button class="btn pri" id="bSpot">${S.spotId?'Modifier le spot':'Enregistrer le spot'}</button><button class="btn" id="bShare">Voir les fenêtres</button><button class="btn" id="bGo">Y aller</button><button class="btn" id="bSh" ${S.spotId?'':'hidden'}>Partager le spot</button></div>
  ${!D.hasMarine?'<p class="alert">Pas de données marines à ce point (à terre ou trop près de la côte pour le modèle). Clique un peu plus au large.</p>':''}
  <h3 id="ctime">Détails</h3>
  <div class="grid" id="cgrid">${gridHTML(h)}</div>
  ${nextEx.length?`<p class="sub" style="margin-top:8px">Prochaines marées : ${nextEx.map(e=>`<b>${e.type}</b> ${fD(e.t)===fD(Date.now())?'':fD(e.t)+' '}${fT(e.t)}${e.coef?' <span class="badge">coef '+e.coef+'</span>':''}`).join(' · ')}</p>`:''}
  ${placeSection()}
  <h3>Coupe du fond</h3>
  <div id="xsec">${crossHTML()}</div>
  <h3>Pourquoi ce spot ?</h3>
  ${whyHTML()}
  <h3>Aires protégées</h3>
  ${ampHTML()}
  <h3>Marée et houle</h3>
  <div class="fig" id="tfig"><svg></svg></div>
  <div class="sub"><span style="color:var(--sea)">━</span> hauteur d'eau (modèle) · <span style="color:var(--mag)">┅</span> houle</div>
  ${D.brest?coefStrip(D.brest):''}
  <h3>Meilleures opportunités ici</h3>
  ${best.length?best.map(x=>winCard(x.sp,x.w)).join(''):'<p class="sub">Aucun créneau marquant sur 7 jours.</p>'}
  <p class="note">Données : Open-Meteo (vent, pression, houle, température de surface, niveau de la mer modélisé), EMODnet (profondeur), Shom (nature des fonds, cartes), IGN. Cartes non destinées à la navigation. La hauteur d'eau et les horaires locaux viennent d'un modèle global (écarts possibles de 15 à 30 min dans les baies et estuaires). Le coefficient est calculé par l'app à partir de la marée de Brest, comme le coefficient officiel (écart habituel de 1 point) : il vaut pour toute la côte de Dunkerque à Saint-Jean-de-Luz. Pour la navigation, se référer à l'annuaire du Shom.</p>`;
  el.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>viewAs(b.dataset.view));
  $('#bSpot').onclick=()=>spotForm(S.spotId?DB.spots.find(s=>s.id===S.spotId):null);
  $('#bShare').onclick=()=>showTab('win',{snap:'full'});
  placeSectionBind();crossBind();const spa=$('#spAll');if(spa)spa.onclick=e=>{e.preventDefault();S.showAllSp=true;renderCond()};
  $('#bGo').onclick=()=>{const sp=S.spotId&&DB.spots.find(x=>x.id===S.spotId);navTo({lat:S.pt.lat,lng:S.pt.lon,name:sp?sp.name:'point sélectionné'})};
  $('#bSh').onclick=()=>shareSpots([DB.spots.find(x=>x.id===S.spotId)]);
  el.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{S.sel=b.dataset.sp;showTab('win');renderWin()});
  el.querySelectorAll('[data-g2]').forEach(b=>b.onclick=()=>{S.sel=b.dataset.g2;showTab('win',{snap:'full'})});
  updateHero(true);
  drawTide();
}

function coefStrip(B){
  const by={};B.filter(e=>e.type==='PM'&&e.t>Date.now()-6*36e5).forEach(e=>{const k=fD(e.t);(by[k]=by[k]||[]).push(e)});
  const days=Object.entries(by).slice(0,7);if(!days.length)return '';
  return `<div class="cstrip">${days.map(([d,a])=>{const m=Math.max(...a.map(e=>e.coef));return `<div title="Pleines mers à Brest : ${a.map(e=>fT(e.t)+' ('+e.coef+')').join(', ')}"><span>${esc(d.split(' ')[0])} ${esc(d.split(' ')[1]||'')}</span><b style="background:${col(Math.max(0,Math.min(100,m-20)))};color:${m>=80?'#fff':'var(--ink)'}">${a.map(e=>e.coef).join(' · ')}</b></div>`}).join('')}</div>
  <div class="sub">Coefficients des 7 prochains jours (calculés sur Brest, valables de Dunkerque à Saint-Jean-de-Luz).</div>`;
}
