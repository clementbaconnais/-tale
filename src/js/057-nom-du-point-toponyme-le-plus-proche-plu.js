/* ---------- Nom du point : toponyme le plus proche plutôt que « Point sélectionné » ---------- */
function pointName(){
  if(!S.pt)return 'Point sélectionné';const nn=typeof nameNear==='function'?nameNear(S.pt.lat,S.pt.lon,2500):null;
  if(!nn||!nn.name)return 'Point en mer';return nn.d<300?nn.name:'Près de '+nn.name;
}
/* pastille de la meilleure espèce dans l'en-tête qui reste visible */
function ptBest(list){const el=$('#ptBest');if(!el)return;const top=list.filter(x=>spLocal(x.sp).r>=SP_MIN).sort((a,b)=>b.s-a.s)[0];if(!top){el.innerHTML='';return}
  el.innerHTML=`<span class="pbs" style="background:${top.s>=70?'var(--mag)':top.s>=50?'var(--sea)':'#8fa3aa'}">${top.s}</span><span>${esc(top.sp.name)}</span>`;el.onclick=()=>{S.sel=top.sp.id;showTab('win',{snap:'full'})}}

