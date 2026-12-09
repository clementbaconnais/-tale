/* ---------- Premier lancement guidé ---------- */
const ONB_SP=['bar','lieu','maquereau','dorade','sole','seiche','encornet','vieille','griset','congre','sar','mulet','chinchard','merlan','turbot','thon','pageot','denti','liche','poulpe'];
function onboard(step=0){
  const dots=`<div class="onbdots">${[0,1,2].map(i=>`<span class="${i===step?'on':''}"></span>`).join('')}</div>`;
  const nav=(back,next)=>`<div class="row" style="justify-content:space-between;margin-top:14px">${back?'<button class="btn" data-ob="back">Retour</button>':'<button class="btn" data-ob="skip">Passer</button>'}<button class="btn pri" data-ob="next">${next}</button></div>`;
  let body='';
  if(step===0)body=`<h2>Bienvenue sur Étale</h2><p>Trois questions pour régler l'app sur ta pêche. Tout reste modifiable dans <b>En mer › Préparer</b>.</p><h3>Comment pêches-tu le plus souvent ?</h3>
    <div class="presets">${[['bord','Du bord','plage, digue, rochers'],['kayak','En kayak','limites prudentes'],['bateau','En bateau','avec sa longueur']].map(([k,t,d])=>`<button class="preset" data-obt="${k}" aria-pressed="${PROFILE.type===k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
    <label id="obBoat" style="display:${PROFILE.type==='bateau'?'block':'none'};margin-top:10px">Longueur du bateau <select class="sel" id="obLen">${[4,5,6,7,8,10].map(l=>`<option value="${l}" ${+PROFILE.boat===l?'selected':''}>${l} m${l===10?' et plus':''}</option>`).join('')}</select></label>`+nav(false,'Continuer');
  if(step===1)body=`<h2>Tes espèces cibles</h2><p class="sub">Elles passeront en tête quand elles sont présentes là où tu pêches. Tu peux n'en choisir aucune.</p>
    <div class="chips" style="flex-wrap:wrap">${ONB_SP.map(id=>SPECIES.find(s=>s.id===id)).filter(Boolean).map(sp=>`<button class="chip" data-tg="${sp.id}" aria-pressed="${isTarget(sp.id)}">${esc(sp.name)}</button>`).join('')}</div>`+nav(true,'Continuer');
  if(step===2)body=`<h2>Ta carte</h2><p class="sub">Un réglage de couches pour commencer. Le bouton « Couches » les propose à tout moment.</p>
    <div class="presets">${Object.entries(PRESETS).map(([k,p])=>`<button class="preset" data-obp="${k}" aria-pressed="${lsGet('etale.preset',PROFILE.type==='bord'?'bord':'bateau')===k}"><b>${p.t}</b><span>${p.d}</span></button>`).join('')}</div>
    <p class="sub" style="margin-top:12px">Ensuite, <b>touche la mer</b> sur la carte : tu verras le vent, la marée, le courant, les espèces probables et leur indice.</p>`+nav(true,'C\'est parti');
  openModal(dots+body);$('#mcard').dataset.onb='1';
  const M=$('#mcard');
  M.querySelectorAll('[data-obt]').forEach(b=>b.onclick=()=>{const k=b.dataset.obt;PROFILE={...PROFILE,type:k,...profDefaults(k,PROFILE.boat)};lsSet('etale.profile',PROFILE);applyProfile();M.querySelectorAll('[data-obt]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#obBoat').style.display=k==='bateau'?'block':'none'});
  const len=$('#obLen');if(len)len.onchange=()=>{PROFILE={...PROFILE,boat:+len.value,...boatDef(+len.value)};lsSet('etale.profile',PROFILE);applyProfile()};
  M.querySelectorAll('[data-obp]').forEach(b=>b.onclick=()=>{lsSet('etale.preset',b.dataset.obp);M.querySelectorAll('[data-obp]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  M.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>{const a=b.dataset.ob;
    if(a==='back')return onboard(step-1);
    if(a==='skip'||(a==='next'&&step===2)){lsSet('etale.onb',1);closeModal();if(step===2)applyPreset(lsGet('etale.preset',PROFILE.type==='bord'?'bord':'bateau'));refreshScores();return}
    onboard(step+1)});
}

