/* ---------- Sorties (avec ou sans prise) ---------- */
function outCatches(o){return DB.catches.filter(c=>c.time>=o.start-36e5&&c.time<=o.end+36e5)}
/* Conditions de chaque heure de pêche (marée, lumière) : c'est l'« effort » qui sert à l'indice personnel */
async function outEffort(o){
  if(o.eff||o.lat==null)return;
  let D=null;const near=S.data&&S.pt&&Math.hypot(S.pt.lat-o.lat,(S.pt.lon-o.lon)*Math.cos(o.lat*Math.PI/180))<.05;
  if(near&&o.start>=S.data.hours[0].t&&o.end<=S.data.hours[S.data.hours.length-1].t)D=S.data;
  else if(Date.now()-o.start<90*864e5){const d=x=>new Date(x).toISOString().slice(0,10);try{D=await fetchConditions(o.lat,o.lon,`start_date=${d(o.start-864e5)}&end_date=${d(o.end+864e5)}`)}catch(e){}}
  if(!D)return;
  o.eff=D.hours.filter(h=>h.t>=o.start-18e5&&h.t<o.end).map(h=>({tide:h.tide&&h.tide.phase,light:h.light,coef:h.tide&&h.tide.coef,rel:h.tide?h.tide.rel:null,wind:h.wind}));
  save();
}
function outingForm(o,after,forceNew){
  const isNew=!o||!!forceNew;const now=Date.now();
  o=o||{id:uid(),start:now-3*36e5,end:now,target:[S.sel],spotId:S.spotId||null,lat:S.pt?S.pt.lat:null,lon:S.pt?S.pt.lon:null,notes:''};
  const tg=new Set(o.target||[]);
  openModal(`<h2>${isNew?'Nouvelle sortie':'Modifier la sortie'}</h2><p class="sub" style="margin-top:0">Enregistre aussi les sorties sans prise : c'est ce qui permet à l'indice personnel de savoir quels créneaux ne marchent pas pour toi.</p>
  <form class="form" id="of"><label>Début<input name="start" type="datetime-local" value="${localISO(o.start)}"></label><label>Fin<input name="end" type="datetime-local" value="${localISO(o.end)}"></label>
  <label class="full">Spot<select name="spotId"><option value="">${o.lat!=null&&!o.spotId?'Point sélectionné / trace':'— aucun —'}</option>${DB.spots.map(s=>`<option value="${s.id}" ${s.id===o.spotId?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
  <div class="full"><div class="sub" style="margin-bottom:6px">Espèces recherchées</div><div class="row" id="otg">${SPECIES.map(s=>`<button type="button" class="chip" data-t="${s.id}" aria-pressed="${tg.has(s.id)}">${esc(s.name)}</button>`).join('')}</div></div>
  <label class="full">Notes<textarea name="notes" placeholder="Eau trouble, beaucoup d'algues, chasses vues au large…">${esc(o.notes)}</textarea></label>
  <div class="full sub" id="ocnt"></div>
  <div class="full row" style="justify-content:space-between">${isNew?'<span></span>':'<button type="button" class="btn" id="odel">Supprimer</button>'}<div class="row"><button type="button" class="btn" data-x>Annuler</button><button class="btn pri">Enregistrer</button></div></div></form>`);
  const f=$('#of');
  f.querySelectorAll('#otg .chip').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
  const cnt=()=>{const st=new Date(f.start.value).getTime(),en=new Date(f.end.value).getTime();const n=DB.catches.filter(c=>c.time>=st-36e5&&c.time<=en+36e5).length;$('#ocnt').textContent=n?`${n} prise${n>1?'s':''} du carnet dans ce créneau.`:'Aucune prise dans ce créneau : la sortie comptera comme bredouille.'};
  f.oninput=cnt;cnt();
  f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),st=new Date(fd.get('start')).getTime(),en=new Date(fd.get('end')).getTime();
    if(!(en>st))return toast('La fin doit être après le début');
    const sid=fd.get('spotId')||null,sp=sid&&DB.spots.find(x=>x.id===sid);
    const changed=o.start!==st||o.end!==en||(sp&&(o.lat!==sp.lat||o.lon!==sp.lon));
    Object.assign(o,{start:st,end:en,spotId:sid,target:[...f.querySelectorAll('#otg .chip[aria-pressed=true]')].map(b=>b.dataset.t),notes:fd.get('notes')});
    if(sp){o.lat=sp.lat;o.lon=sp.lon}if(changed)delete o.eff;
    DB.outings=DB.outings||[];if(isNew)DB.outings.push(o);save();closeModal();renderLog();
    toast(outCatches(o).length?'Sortie enregistrée':'Sortie bredouille enregistrée : elle compte pour ton indice');
    await outEffort(o);condCache.clear();if(after)after()};
  const d=$('#odel');if(d)d.onclick=()=>{if(d.dataset.c){DB.outings=DB.outings.filter(x=>x.id!==o.id);save();closeModal();renderLog()}else{d.dataset.c=1;d.textContent='Confirmer';d.classList.add('mag')}};
}
/* Fin de trace : bilan de la sortie */
function outingAfterTrack(meta,pts){
  const c=pts.length?pts[Math.floor(pts.length/2)]:null;
  const o={id:uid(),start:meta.start,end:meta.end,target:[S.sel],spotId:null,lat:c?c[0]:null,lon:c?c[1]:null,track:meta.id,notes:''};
  const n=outCatches(o).length;
  openModal(`<h2>Bilan de la sortie</h2><p>${fDT(o.start)} – ${fT(o.end)} · ${fDist(meta.dist)}</p>
   <p class="sub">${n?`${n} prise${n>1?'s':''} déjà notée${n>1?'s':''} pendant la sortie.`:'Aucune prise notée pendant la sortie.'}</p>
   <div class="row" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:12px">
    <button class="btn pri" id="obAdd">J'ai pris du poisson : ajouter une prise</button>
    <button class="btn" id="obZero">${n?'C\'est tout, enregistrer la sortie':'Bredouille : enregistrer la sortie'}</button>
    <button class="btn" id="obEdit">Préciser (espèces recherchées, notes)</button><button class="btn" data-x>Ne pas enregistrer</button></div>`);
  const keep=async()=>{DB.outings=DB.outings||[];DB.outings.push(o);save();await outEffort(o);condCache.clear()};
  $('#obAdd').onclick=async()=>{await keep();closeModal();S.pt=S.pt||{lat:o.lat,lon:o.lon};catchForm(null,null)};
  $('#obZero').onclick=async()=>{closeModal();await keep();toast(n?'Sortie enregistrée':'Sortie bredouille enregistrée : elle compte pour ton indice');renderLog()};
  $('#obEdit').onclick=()=>{closeModal();outingForm(o,null,true)};
}
function outingsHTML(){
  const os=[...(DB.outings||[])].sort((a,b)=>b.start-a.start);
  return `<h3>Sorties</h3><div class="row" style="margin-bottom:6px"><button class="btn sm" id="nO">+ Sortie</button></div>
  <div class="list">${os.slice(0,30).map(o=>{const n=outCatches(o).length,s=o.spotId&&DB.spots.find(x=>x.id===o.spotId);
    return `<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${fD(o.start)} · ${fT(o.start)}–${fT(o.end)}${s?' · '+esc(s.name):''} ${n?`<span class="badge">${n} prise${n>1?'s':''}</span>`:'<span class="badge warn">bredouille</span>'}</div>
     <div class="sub">${(o.target||[]).map(spName).map(esc).join(', ')||'toutes espèces'}${o.eff?' · '+o.eff.length+' h':' · conditions non chargées'}${o.eff&&o.eff.find(h=>h.coef)?' · coef '+o.eff.find(h=>h.coef).coef:''}</div></div><button class="btn sm" data-oe="${o.id}">Modifier</button></div>`}).join('')||'<p class="sub">Aucune sortie. Termine une trace dans « En mer » ou ajoute-la ici, même sans prise.</p>'}</div>`;
}
function outingsBind(el){
  $('#nO').onclick=()=>outingForm(null);
  el.querySelectorAll('[data-oe]').forEach(b=>b.onclick=()=>outingForm(DB.outings.find(o=>o.id===b.dataset.oe)));
  (DB.outings||[]).filter(o=>!o.eff||(o.eff.length&&o.eff[0].rel===undefined)).slice(0,3).forEach(o=>{delete o.eff;outEffort(o)});
}
function outingStats(){
  const os=DB.outings||[];if(!os.length)return '';
  const ok=os.filter(o=>outCatches(o).length).length,h=os.reduce((a,o)=>a+(o.end-o.start)/36e5,0),n=os.reduce((a,o)=>a+outCatches(o).length,0);
  return `<h3>Sorties</h3><div class="sub">${os.length} sortie${os.length>1?'s':''} · ${Math.round(ok/os.length*100)} % avec au moins une prise · ${r1(n/Math.max(1,h))} prise par heure de pêche</div>`;
}

