/* ---------- Temps global : un seul curseur pour la carte, le vent, la marée et les indices ---------- */
const tNow=()=>S.t??Date.now();
const tBase=()=>{const d=new Date();d.setMinutes(0,0,0);return d.getTime()};
function renderTimebar(){
  const base=tBase(),v=S.t==null?0:Math.round((S.t-base)/36e5);
  const lab=S.t==null?'Maintenant':new Date(S.t).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})+' '+fT(S.t);
  const days=[...new Array(7)].map((_,k)=>new Date(base+k*864e5).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''));
  $('#timebar').innerHTML=`<div class="tlabel">${esc(lab)}<small>${S.t==null?'glisse pour voir plus tard':'prévision'}</small></div><input type="range" id="tslider" min="0" max="167" step="1" value="${v}" aria-label="Moment affiché (7 jours)"><button class="tnow" id="tnow" ${S.t==null?'hidden':''}>Maintenant</button><div class="tticks">${days.map(d=>`<span>${d}</span>`).join('')}</div>`;
  $('#tslider').oninput=e=>{const h=+e.target.value;S.t=h===0?null:base+h*36e5;const l=$('#timebar .tlabel');if(l)l.innerHTML=`${esc(S.t==null?'Maintenant':new Date(S.t).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})+' '+fT(S.t))}<small>${S.t==null?'glisse pour voir plus tard':'prévision'}</small>`;$('#tnow').hidden=S.t==null;onTime()};
  $('#tnow').onclick=()=>{S.t=null;renderTimebar();onTime()};
}
let tRaf=0;
function onTime(){cancelAnimationFrame(tRaf);tRaf=requestAnimationFrame(()=>{
  if(S.data){updateHero();drawTide();if(NAV.tab==='win')renderWin()}
  if(WIND.on&&WIND.data){WIND.hi=windIdx();windBox();seedParts()}
  curTimeChanged();
  if(HEAT.on)heatDraw();
})}

const emptyArt=`<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="var(--sea2)"/><path d="M8 50c8-5 16-5 24 0s16 5 24 0 12-4 16-2" fill="none" stroke="var(--sea)" stroke-width="3" stroke-linecap="round"/><path d="M24 36c6-8 20-8 28 0-8 8-22 8-28 0zm28 0l8-6v12z" fill="var(--mag)"/><circle cx="31" cy="34" r="1.8" fill="#fff"/></svg>`;

function nowIdx(){const h=S.data.hours,t=tNow();let i=h.findIndex(x=>x.t>t)-1;if(i<0&&h.length&&h[h.length-1].t<=t)i=h.length-1;return clamp0(i,h.length-1)}
const clamp0=(i,m)=>Math.max(0,Math.min(m,i));

