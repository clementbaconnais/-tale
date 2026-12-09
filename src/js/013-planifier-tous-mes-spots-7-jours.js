/* ---------- Planifier : tous mes spots × 7 jours ---------- */
const condCache=new Map();
async function spotData(s){const c=condCache.get(s.id);if(c&&Date.now()-c.at<30*60e3)return c.D;const D=await fetchConditions(s.lat,s.lon);condCache.set(s.id,{at:Date.now(),D});return D}
const spSelect=(id,v)=>`<select class="sel" id="${id}">${SPECIES.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`;
async function renderPlan(){
  const el=$('#p-plan');
  if(!DB.spots.length){el.innerHTML=`<div class="empty">${emptyArt}<h2>Planifier une sortie</h2><p>Enregistre au moins un spot : ce tableau comparera alors tous tes spots sur 7 jours et te dira où et quand aller pour l'espèce choisie.</p>${S.pt&&S.data?'<p><button class="btn pri" id="plSave">Enregistrer le point sélectionné comme spot</button></p>':''}</div>`;const ps=$('#plSave');if(ps)ps.onclick=()=>$('#bSpot')?$('#bSpot').click():spotForm({id:uid(),lat:S.pt.lat,lon:S.pt.lon,name:'',access:'Bord',bottom:'Roche',depth:S.depth?Math.round(S.depth):'',notes:''},true);return}
  el.innerHTML=`<h2>Où et quand y aller</h2><div class="sub">Tous tes spots comparés sur 7 jours, avec le fond renseigné pour chaque spot.</div>
  <div class="row" style="margin:12px 0">${spSelect('plsp',S.sel)}</div><div id="plout"><p><span class="spin"></span> Chargement des conditions de ${DB.spots.length} spot(s)…</p></div>`;
  $('#plsp').onchange=e=>{S.sel=e.target.value;renderPlan()};
  const spots=DB.spots.slice(0,15),sp=P(SPECIES.find(x=>x.id===S.sel));
  const res=await Promise.all(spots.map(s=>spotData(s).then(D=>({s,D})).catch(()=>({s,D:null}))));
  if(!$('#plout')||$('#plsp').value!==sp.id)return;
  const start=new Date();start.setHours(0,0,0,0);const t0=start.getTime(),now=Date.now();
  const days=[...new Array(7)].map((_,k)=>new Date(t0+k*864e5).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'}));
  const all=[];
  const rows=res.map(({s,D})=>{
    if(!D)return `<div class="nm">${esc(s.name)}</div>${'<b style="background:var(--soft)">—</b>'.repeat(7)}`;
    const ctx={hab:BOTTOM_KEY[s.bottom]};
    windows(D.hours,sp,ctx,now).forEach(w=>all.push({s,w}));
    return `<div class="nm" title="${esc(s.name)}">${esc(s.name)}</div>`+days.map((_,k)=>{const hs=D.hours.filter(h=>h.t>=Math.max(now,t0+k*864e5)&&h.t<t0+(k+1)*864e5);const m=hs.length?Math.max(...hs.map(h=>score(sp,h,ctx).s)):0;
      return `<b data-go="${s.id}" style="background:${col(m)};color:${m>55?'#fff':'var(--ink)'}" title="${esc(s.name)} · ${days[k]} · ${m}">${hs.length?m:''}</b>`}).join('')}).join('');
  all.sort((a,b)=>b.w.peak.s-a.w.peak.s);
  $('#plout').innerHTML=`${sp.personal?`<p><span class="badge mag">Indice personnel · ${sp.personal} prises</span></p>`:''}
  <div class="mx"><span></span>${days.map(d=>`<span>${d}</span>`).join('')}${rows}</div>
  <h3>Les meilleures sorties</h3>
  ${all.length?all.slice(0,8).map(({s,w})=>{const r=reasons(w.peak.f);return `<div class="win" data-go="${s.id}" style="cursor:pointer"><div class="score num" style="background:${scoreCol(w.peak.s)}">${w.peak.s}</div><div><div><b>${esc(s.name)}</b> · ${fD(w.start)} ${fT(w.start)}–${fT(w.end+36e5)}</div><div class="why">${r.best.map(k=>'✓ '+LABELS[k]).join(' · ')}${r.worst.length?' · <span style="color:var(--warn)">'+r.worst.map(k=>'✗ '+LABELS[k]).join(' · ')+'</span>':''}</div></div></div>`}).join(''):'<p class="sub">Aucun créneau favorable sur tes spots cette semaine.</p>'}
  <p class="note">Chaque case donne le meilleur indice de la journée sur ce spot. Clique pour ouvrir le spot.</p>`;
  $('#plout').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const s=DB.spots.find(x=>x.id===b.dataset.go);map.setView([s.lat,s.lon],13);selectPoint(s.lat,s.lon,s.id);showTab('cond')});
}

