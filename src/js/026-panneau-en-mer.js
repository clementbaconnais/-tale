/* ---------- Panneau « En mer » ---------- */
function renderSea(){
  const el=$('#p-sea');if(!el)return;
  const spots=DB.spots;
  el.innerHTML=`<h2>En mer</h2>${dispHTML()}
  <div class="seacard"><div class="row" style="justify-content:space-between"><b>Ma position</b><button class="btn sm" id="sLoc">${ME.watch!=null?'GPS actif':'Activer le GPS'}</button></div>
   <div class="num" id="sPos" style="font-size:18px;margin-top:4px">—</div><div class="sub" id="sSog"></div>
   <div class="sos"><a class="btn mag" href="tel:196">196 · CROSS<br><small>urgence en mer</small></a><a class="btn" href="tel:112">112<br><small>urgence</small></a><span class="btn" style="cursor:default">VHF 16<br><small>détresse / sécurité</small></span></div></div>

  <h3>Aller à un spot</h3>
  ${SEA.go?`<div class="seacard go"><div class="goarrow" id="gArr"><svg viewBox="0 0 40 40" width="64" height="64"><path d="M20 3l10 30-10-7-10 7z" fill="var(--mag)"/></svg></div>
    <div><div class="sub">Vers <b>${esc(SEA.go.name)}</b></div><div class="num" style="font:700 30px 'Barlow Semi Condensed',sans-serif" id="gD">—</div><div class="sub" id="gC">En attente du GPS…</div></div>
    <button class="btn sm" id="gStop">Arrêter</button></div>`:
   `<div class="row"><select class="sel" id="gSel" style="flex:1;min-width:0">${S.pt?'<option value="_pt">Point sélectionné sur la carte</option>':''}${spots.map(s=>`<option value="${s.id}" ${s.id===S.spotId?'selected':''}>${esc(s.name)}</option>`).join('')}</select><button class="btn pri" id="gGo" ${!S.pt&&!spots.length?'disabled':''}>Y aller</button></div>
   <p class="note" style="margin-top:6px">Cap et distance en direct, avec une flèche qui pointe vers le spot quand tu avances ou que la boussole est active.</p>`}

  <h3>Trace de la sortie</h3>
  ${SEA.trk?`<div class="seacard"><div class="row" style="justify-content:space-between"><div><span class="rec"></span> <b>Enregistrement</b><div class="sub" id="tLive">—</div></div><button class="btn mag" id="tStop">Terminer</button></div></div>`:
   `<button class="btn pri" id="tGo">Démarrer l'enregistrement</button>`}
  ${(DB.tracks||[]).length?`<div class="list">${DB.tracks.slice(0,20).map(t=>`<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${esc(t.name)}</div><div class="sub">${fT(t.start)}–${fT(t.end)} · ${fDist(t.dist)} · ${fDur((t.end-t.start)/1000)}</div></div>
    <div class="row" style="gap:4px"><button class="btn sm" data-tv="${t.id}" aria-pressed="${SEA.shown.has(t.id)}">${SEA.shown.has(t.id)?'Masquer':'Voir'}</button><button class="btn sm" data-tg="${t.id}">GPX</button><button class="btn sm" data-td="${t.id}">✕</button></div></div>`).join('')}</div>`:''}
  <p class="note">Garde l'écran allumé : sur téléphone, le GPS du navigateur s'arrête quand l'écran est verrouillé. L'app empêche la mise en veille tant qu'une trace, un cap ou l'alarme est actif.</p>

  <h3>Alarme de mouillage</h3>
  ${SEA.anchor?`<div class="seacard"><div class="row" style="justify-content:space-between"><div><b>Armée · ${SEA.anchor.r} m</b><div class="sub" id="aLive">—</div></div><button class="btn" id="aOff">Désarmer</button></div></div>`:
   `<div class="row">${[20,30,50,100,200].map(r=>`<button class="chip" data-ar="${r}">${r} m</button>`).join('')}</div><p class="note" style="margin-top:6px">Mouille, puis choisis un rayon : le téléphone sonne et vibre si tu dérives au-delà. Choisis un rayon plus grand que la longueur de ton mouillage.</p>`}

  <h3>Prévenir un proche</h3>
  <form class="form" id="sfm"><label>Prénom<input name="who" value="${esc(SAFE.who)}"></label><label>Téléphone<input name="phone" type="tel" value="${esc(SAFE.phone)}"></label>
   <label>Retour prévu<input name="ret" type="datetime-local" value="${localISO(SAFE.ret&&SAFE.ret>Date.now()?SAFE.ret:Date.now()+4*36e5)}"></label><label>Embarcation, équipage<input name="desc" value="${esc(SAFE.desc)}" placeholder="ex. kayak jaune, seul"></label>
   <div class="full row"><button class="btn pri" id="sSend">Envoyer par SMS</button><button class="btn" type="button" id="sShare">Autre appli</button>${SAFE.on?'<button class="btn mag" type="button" id="sBack">Je suis rentré</button>':''}</div></form>
  ${SAFE.on&&SAFE.ret?`<p class="sub">Sortie annoncée à ${esc(SAFE.who||'ton contact')} · retour prévu ${fDT(SAFE.ret)}. L'app te rappellera de le prévenir si tu dépasses l'heure.</p>`:''}
  <p class="note">Le message part de ton téléphone : tu le relis avant de l'envoyer.</p>`;

  $('#sLoc').onclick=()=>{ME.watch!=null&&ME.lat!=null?map.setView([ME.lat,ME.lon],Math.max(map.getZoom(),14)):locate()};
  const gg=$('#gGo');if(gg)gg.onclick=()=>{const v=$('#gSel').value;if(v==='_pt')navTo({lat:S.pt.lat,lng:S.pt.lon,name:'point sélectionné'});else{const s=DB.spots.find(x=>x.id===v);if(s)navTo({lat:s.lat,lng:s.lon,name:s.name})}};
  const gs=$('#gStop');if(gs)gs.onclick=goStop;
  const tg=$('#tGo');if(tg)tg.onclick=()=>trkStart();const ts=$('#tStop');if(ts)ts.onclick=trkStop;
  el.querySelectorAll('[data-tv]').forEach(b=>b.onclick=()=>trkShow(b.dataset.tv));
  el.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>trkGPX(b.dataset.tg));
  el.querySelectorAll('[data-td]').forEach(b=>b.onclick=()=>trkDel(b.dataset.td,b));
  el.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>anchorSet(+b.dataset.ar));
  const ao=$('#aOff');if(ao)ao.onclick=anchorOff;
  const f=$('#sfm');const read=()=>{const fd=new FormData(f);Object.assign(SAFE,{who:fd.get('who').trim(),phone:fd.get('phone').trim(),desc:fd.get('desc').trim(),ret:new Date(fd.get('ret')).getTime()||null});lsSet('etale.safe',SAFE)};
  f.onsubmit=e=>{e.preventDefault();read();if(!SAFE.phone)return toast('Indique le numéro de ton contact');SAFE.on=true;SAFE.warned=0;lsSet('etale.safe',SAFE);location.href=smsHref(SAFE.phone,safeMsg());setTimeout(renderSea,800)};
  $('#sShare').onclick=async()=>{read();const t=safeMsg();try{if(navigator.share){await navigator.share({text:t});SAFE.on=true;SAFE.warned=0;lsSet('etale.safe',SAFE);renderSea()}else{await navigator.clipboard.writeText(t);SAFE.on=true;lsSet('etale.safe',SAFE);toast('Message copié');renderSea()}}catch(e){}};
  const sb=$('#sBack');if(sb)sb.onclick=()=>{read();SAFE.on=false;lsSet('etale.safe',SAFE);if(SAFE.phone)location.href=smsHref(SAFE.phone,'Je suis bien rentré, tout va bien.');setTimeout(renderSea,500)};
  seaLive();
}
/* Mise à jour en direct sans redessiner le panneau */
function seaLive(){
  const set=(id,v)=>{const e=$('#'+id);if(e)e.textContent=v};
  if(ME.lat!=null){set('sPos',posTxt(ME.lat,ME.lon));set('sSog',`± ${r0(ME.acc)} m${SEA.speed!=null?' · vitesse '+r1(kn(SEA.speed))+' nd':''}${SEA.course!=null&&SEA.speed>.5?' · route '+r0(SEA.course)+'°':''}`)}
  const g=goInfo();if(g){set('gD',fDist(g.d));set('gC',`Cap ${r0(g.b)}° (${dirName(g.b)})${g.eta?' · arrivée dans '+fDur(g.eta):''}${g.rel==null?' · avance ou active la boussole pour la flèche':''}`);
    const a=$('#gArr');if(a)a.style.transform=`rotate(${g.rel??g.b}deg)`;}
  if(SEA.trk){const T=SEA.trk;set('tLive',`${fDist(trkDist(T.pts))} · ${fDur((Date.now()-T.start)/1000)} · ${T.pts.length} points`)}
  if(SEA.anchor){const A=SEA.anchor;set('aLive',`À ${r0(A.d)} m du point de mouillage · précision GPS ± ${r0(A.acc)} m${A.acc>A.r?' (trop faible pour ce rayon)':''}`)}
  renderHud();
}
function renderHud(){
  let h=$('#seahud');if(!h){h=document.createElement('button');h.id='seahud';h.className='seahud';$('.mapwrap').appendChild(h);h.onclick=()=>showTab('sea')}
  const parts=[],g=goInfo();
  if(SEA.go)parts.push(`<span class="hgo"><svg viewBox="0 0 40 40" width="18" height="18" style="transform:rotate(${g?(g.rel??g.b):0}deg)"><path d="M20 3l10 30-10-7-10 7z" fill="currentColor"/></svg>${g?fDist(g.d)+' · '+r0(g.b)+'°':'GPS…'}</span>`);
  if(SEA.trk)parts.push(`<span><span class="rec"></span>${fDist(trkDist(SEA.trk.pts))}</span>`);
  if(SEA.anchor)parts.push(`<span>⚓ ${r0(SEA.anchor.d)}/${SEA.anchor.r} m</span>`);
  if(SAFE.on&&SAFE.ret&&Date.now()>SAFE.ret)parts.push('<span style="color:var(--warn)">Retour dépassé</span>');
  h.innerHTML=parts.join('');h.style.display=parts.length?'flex':'none';
}

