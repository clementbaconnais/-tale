/* ---------- Délégation : espèces cibles (profil, premier lancement) ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tg]');if(!b)return;
  const id=b.dataset.tg,t=targets();PROFILE={...PROFILE,targets:t.includes(id)?t.filter(x=>x!==id):[...t,id]};lsSet('etale.profile',PROFILE);b.setAttribute('aria-pressed',isTarget(id));
  clearTimeout(targets.t);targets.t=setTimeout(()=>{if(S.data){renderCond();renderWin()}},300)});

