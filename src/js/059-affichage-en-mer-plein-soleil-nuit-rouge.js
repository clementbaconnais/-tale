/* ---------- Affichage en mer : plein soleil, nuit rouge, gros boutons ---------- */
const DISP=lsGet('etale.disp',{mode:'normal',big:false});
function applyDisp(){const c=document.documentElement.classList;c.toggle('sun',DISP.mode==='sun');c.toggle('redn',DISP.mode==='red');c.toggle('big',!!DISP.big)}
applyDisp();
function dispHTML(){return `<div class="seacard"><b>Affichage</b><div class="row" style="margin-top:8px;flex-wrap:wrap">${[['normal','Normal'],['sun','Plein soleil'],['red','Nuit rouge']].map(([k,l])=>`<button class="chip" data-disp="${k}" aria-pressed="${DISP.mode===k}">${l}</button>`).join('')}<button class="chip" data-big aria-pressed="${!!DISP.big}">Gros boutons</button></div>
  <div class="sub" style="margin-top:6px">Plein soleil : contraste renforcé. Nuit rouge : tout l'écran en rouge sombre pour garder ta vision de nuit. Gros boutons : utilisables avec des gants ou les mains mouillées.</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-disp],[data-big]');if(!b)return;
  if(b.dataset.disp)DISP.mode=b.dataset.disp;else DISP.big=!DISP.big;lsSet('etale.disp',DISP);applyDisp();
  b.parentElement.querySelectorAll('[data-disp]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.disp===DISP.mode));const bg=b.parentElement.querySelector('[data-big]');if(bg)bg.setAttribute('aria-pressed',!!DISP.big);
  setTimeout(()=>{map.invalidateSize();setSnap(SHEET.snap||'peek')},50)});

