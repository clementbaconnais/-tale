/* ---------- Espèces cibles du profil ---------- */
const targets=()=>Array.isArray(PROFILE.targets)?PROFILE.targets:[];
const isTarget=id=>targets().includes(id);
function targetsHTML(){
  return `<h3>Mes espèces cibles</h3><p class="sub" style="margin-top:0">Elles passent en tête des jauges et des fenêtres quand elles sont présentes là où tu pêches.</p>
  <div class="chips" id="pTg" style="flex-wrap:wrap">${SPECIES.map(sp=>`<button class="chip" data-tg="${sp.id}" aria-pressed="${isTarget(sp.id)}">${esc(sp.name)}</button>`).join('')}</div>`}
function targetsBind(root=document){root.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{const id=b.dataset.tg,t=targets();PROFILE={...PROFILE,targets:t.includes(id)?t.filter(x=>x!==id):[...t,id]};lsSet('etale.profile',PROFILE);b.setAttribute('aria-pressed',isTarget(id));renderCond();renderWin()})}

