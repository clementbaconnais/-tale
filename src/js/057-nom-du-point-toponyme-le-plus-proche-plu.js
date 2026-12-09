/* ---------- Nom du point : toponyme le plus proche plutôt que « Point sélectionné » ---------- */
function pointName(){
  if(!S.pt)return 'Point sélectionné';const nn=typeof nameNear==='function'?nameNear(S.pt.lat,S.pt.lon,2500):null;
  if(!nn||!nn.name)return 'Point en mer';return nn.d<300?nn.name:'Près de '+nn.name;
}
/* pastille de la meilleure espèce dans l'en-tête qui reste visible */
function ptBest(list){const el=$('#ptBest');if(!el)return;const top=list.filter(x=>x.L0.r>=SP_MIN).sort((a,b)=>(spTier(b.L0.r)-spTier(a.L0.r))||(b.s-a.s))[0];if(!top){el.innerHTML='';return}
  el.innerHTML=`<span class="pbs" style="background:${chanceQ(top.s)[2]}">${chanceQ(top.s)[1]}</span><span>${esc(top.sp.name)}</span>`;el.onclick=()=>{S.sel=top.sp.id;showTab('win',{snap:'full'})}}

