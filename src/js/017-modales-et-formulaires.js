/* ---------- Modales et formulaires ---------- */
function openModal(html,o={}){$('#mcard').classList.toggle('compact',!!o.compact);delete $('#mcard').dataset.leg;delete $('#mcard').dataset.lay;$('#mcard').innerHTML=html;$('#modal').classList.add('on');$('#mcard').querySelectorAll('[data-x]').forEach(b=>b.onclick=closeModal);const f=$('#mcard').querySelector('input,select');if(f)f.focus()}
function closeModal(){$('#modal').classList.remove('on');delete $('#mcard').dataset.leg;delete $('#mcard').dataset.lay}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const opts=(arr,v)=>arr.map(a=>`<option ${a===v?'selected':''}>${esc(a)}</option>`).join('');
const subToBottom={roche:'Roche',grossier:'Mixte',mixte:'Mixte',sable:'Sable',vase:'Vase',biogenique:'Herbier'};

function spotForm(s,forceNew){
  const isNew=!s||!!forceNew; s=s||{id:uid(),lat:S.pt.lat,lon:S.pt.lon,name:'',access:({kayak:'Kayak',bateau:'Bateau'})[PROFILE.type]||'Bord',bottom:S.sub?subToBottom[S.sub]:'Roche',depth:S.depth?Math.round(S.depth):'',notes:''};
  openModal(`<h2>${isNew?'Nouveau spot':'Modifier le spot'}</h2><p class="sub">${s.lat.toFixed(5)}, ${s.lon.toFixed(5)}</p>
  <form class="form" id="f"><label class="full">Nom<input name="name" required value="${esc(s.name)}" placeholder="ex. Pointe du Grouin, tombant nord"></label>
  <label>Accès<select name="access">${opts(ACCESS,s.access)}</select></label><label>Type de fond<select name="bottom">${opts(BOTTOM,s.bottom)}</select></label>
  <label>Profondeur (m)<input name="depth" type="number" step="0.5" value="${esc(s.depth)}"></label><label>&nbsp;<span class="sub">Pré-rempli depuis EMODnet si disponible</span></label>
  <label class="full">Notes<textarea name="notes" placeholder="Accès, parking, marée idéale, dangers…">${esc(s.notes)}</textarea></label>
  <div class="full row" style="justify-content:space-between">${isNew?'<span></span>':'<div class="row"><button type="button" class="btn" id="del">Supprimer</button><button type="button" class="btn" id="shs">Partager</button></div>'}<div class="row"><button type="button" class="btn" data-x>Annuler</button><button class="btn pri">Enregistrer</button></div></div></form>`);
  const shs=$('#shs');if(shs)shs.onclick=()=>shareSpots([s]);
  $('#f').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);Object.assign(s,{name:fd.get('name').trim(),access:fd.get('access'),bottom:fd.get('bottom'),depth:fd.get('depth'),notes:fd.get('notes')});
    if(isNew)DB.spots.push(s);save();drawMarkers();closeModal();S.spotId=s.id;renderCond();
    const strong=S.amp&&S.amp.filter(x=>AMP_STRONG.test(x.type));toast(strong&&strong.length?'Spot enregistré · attention, '+strong[0].type.toLowerCase()+' : vérifie la réglementation':'Spot enregistré')};
  const d=$('#del');if(d)d.onclick=()=>{if(d.dataset.c){DB.spots=DB.spots.filter(x=>x.id!==s.id);DB.catches.forEach(c=>{if(c.spotId===s.id){c.spotId=null;c.lat=s.lat;c.lon=s.lon}});save();drawMarkers();closeModal();S.spotId=null;renderCond();toast('Spot supprimé')}else{d.dataset.c=1;d.textContent='Confirmer la suppression';d.classList.add('mag')}};
}

function localISO(t){const d=new Date(t);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)}

function catchForm(c,spotId){
  const isNew=!c;
  c=c||{id:uid(),time:Date.now(),species:S.sel||'bar',size:'',weight:'',tech:'Leurre souple',lure:'',food:[],released:false,notes:'',spotId:spotId||null,lat:spotId?null:(S.pt&&S.pt.lat),lon:spotId?null:(S.pt&&S.pt.lon)};
  const food=new Set(c.food||[]);
  openModal(`<h2>${isNew?'Nouvelle prise':'Modifier la prise'}</h2>
  <form class="form" id="f">
  <label>Espèce<select name="species">${SPECIES.map(s=>`<option value="${s.id}" ${s.id===c.species?'selected':''}>${esc(s.name)}</option>`).join('')}<option value="autre" ${c.species==='autre'?'selected':''}>Autre…</option></select></label>
  <label>Autre espèce<input name="other" value="${esc(c.other||'')}" placeholder="si « Autre »"></label>
  <label>Taille (cm)<input name="size" type="number" step="0.5" inputmode="decimal" value="${esc(c.size)}"></label>
  <label>Poids (kg)<input name="weight" type="number" step="0.01" min="0" inputmode="decimal" placeholder="ex. 1,25" value="${esc(c.weight)}"></label>
  <label>Date et heure<input name="time" type="datetime-local" value="${localISO(c.time)}"></label>
  <label>Spot<select name="spotId"><option value="">${c.lat!=null&&!c.spotId?'Point sélectionné':'— aucun —'}</option>${DB.spots.map(s=>`<option value="${s.id}" ${s.id===c.spotId?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
  <label>Technique<select name="tech">${opts(TECH,c.tech)}</select></label>
  ${lurePicker(c)}
  <div class="full"><div class="sub" style="margin-bottom:6px">Contenu de l'estomac</div><div class="row" id="food">${FOOD.map(f=>`<button type="button" class="chip" aria-pressed="${food.has(f)}">${esc(f)}</button>`).join('')}</div>
   <input name="foodx" style="margin-top:8px;width:100%" placeholder="Autre (séparer par des virgules)" value="${esc([...food].filter(f=>!FOOD.includes(f)).join(', '))}"></div>
  <label class="full">Photo<input name="photo" type="file" accept="image/*" style="padding-top:8px"></label>
  <div class="full"><button type="button" class="btn sm" id="meas">Mesurer le poisson sur la photo</button></div>
  ${c.thumb?`<div class="full"><img src="${c.thumb}" alt="" style="height:80px;border-radius:8px"></div>`:''}
  <label class="full" style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="released" ${c.released?'checked':''}> Poisson relâché</label>
  <label class="full">Notes<textarea name="notes" placeholder="Couleur de l'eau, activité en surface, oiseaux…">${esc(c.notes)}</textarea></label>
  <div class="full" id="warn"></div>
  <div class="full row" style="justify-content:space-between">${isNew?'<span></span>':'<button type="button" class="btn" id="del">Supprimer</button>'}<div class="row"><button type="button" class="btn" data-x>Annuler</button><button class="btn pri" id="sv">Enregistrer</button></div></div></form>`);
  const f=$('#f');
  f.querySelectorAll('#food .chip').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
  const check=()=>{const fd=new FormData(f),sp=SPECIES.find(s=>s.id===fd.get('species')),w=[];if(sp){const size=+fd.get('size'),m=new Date(fd.get('time')).getMonth(),rel=fd.get('released');
    if(sp.min&&size&&size<sp.min&&!rel)w.push(`Sous la taille minimale (${sp.min} cm) : à relâcher.`);
    if(sp.closure&&sp.closure.includes(m)&&!rel)w.push(`Période de fermeture : ${sp.closureTxt}.`);
    if(sp.recfishing)w.push('Espèce soumise à déclaration RecFishing (même relâchée).');}
    $('#warn').innerHTML=w.map(x=>`<div class="alert">${esc(x)}</div>`).join('')};
  f.oninput=check;check();lurePickerBind(c,f);
  $('#meas').onclick=async()=>{const file=f.photo.files[0];let src=null;if(file)src=URL.createObjectURL(file);else src=await idb.get(c.id).catch(()=>null);
    if(!src)return toast('Ajoute d\'abord une photo du poisson avec un objet de référence');measurePhoto(src,v=>{f.size.value=v;check()})};
  f.onsubmit=async e=>{e.preventDefault();$('#sv').innerHTML='<span class="spin"></span>';
    const fd=new FormData(f);
    const chosen=[...f.querySelectorAll('#food .chip[aria-pressed=true]')].map(b=>b.textContent).concat(String(fd.get('foodx')||'').split(',').map(x=>x.trim()).filter(Boolean));
    Object.assign(c,{species:fd.get('species'),other:fd.get('other'),size:fd.get('size'),weight:String(fd.get('weight')||'').replace(',','.'),time:new Date(fd.get('time')).getTime()||Date.now(),
      spotId:fd.get('spotId')||null,tech:fd.get('tech'),lure:fd.get('lure'),food:chosen,released:!!fd.get('released'),notes:fd.get('notes')});
    if('_lureRef' in c){c.lureRef=c._lureRef||null;delete c._lureRef}
    if(c.spotId){const s=DB.spots.find(x=>x.id===c.spotId);c.lat=s.lat;c.lon=s.lon}
    const file=fd.get('photo');
    if(file&&file.size){try{const [full,thumb]=await Promise.all([resize(file,1600,.82),resize(file,200,.7)]);c.thumb=thumb;await idb.set(c.id,full)}catch(err){toast('Photo non enregistrée')}}
    if(c.lat!=null&&(!c.cond||!isNew))c.cond=await snapshot(c.lat,c.lon,c.time);
    if(isNew)DB.catches.push(c);save();drawMarkers();closeModal();renderLog();toast('Prise enregistrée'+(c.cond?' avec les conditions':''))};
  const d=$('#del');if(d)d.onclick=()=>{if(d.dataset.c){DB.catches=DB.catches.filter(x=>x.id!==c.id);idb.del(c.id).catch(()=>{});save();drawMarkers();closeModal();renderLog();toast('Prise supprimée')}else{d.dataset.c=1;d.textContent='Confirmer la suppression';d.classList.add('mag')}};
}

/* Conditions au moment de la prise : réutilise les données chargées ou interroge l'historique (≤ 90 jours) */
async function snapshot(lat,lon,t){
  let D=null;
  const near=S.data&&S.pt&&Math.hypot(S.pt.lat-lat,(S.pt.lon-lon)*Math.cos(lat*Math.PI/180))<.05;
  if(near&&t>=S.data.hours[0].t&&t<=S.data.hours[S.data.hours.length-1].t)D=S.data;
  else if(Date.now()-t<90*864e5&&t<=Date.now()+7*864e5){
    const d=x=>new Date(x).toISOString().slice(0,10);
    try{D=await fetchConditions(lat,lon,`start_date=${d(t-864e5)}&end_date=${d(t+864e5)}`)}catch(e){}
  }
  if(!D)return null;
  const h=D.hours.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a);
  if(Math.abs(h.t-t)>2*36e5)return null;
  return {tide:h.tide&&h.tide.phase,coef:h.tide&&h.tide.coef,tideRel:h.tide&&h.tide.rel,strength:h.tide&&Math.round(h.tide.strength*100),light:h.light,wind:h.wind,wdir:h.wdir,wave:h.wave,sst:h.sst,press:h.press,dp:h.dp,moon:h.moon.name};
}

function resize(file,max,q){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',q))};img.onerror=rej;img.src=u})}

async function exportData(){
  const photos={};for(const c of DB.catches){const p=await idb.get(c.id).catch(()=>null);if(p)photos[c.id]=p}
  for(const t of DB.tracks||[]){const p=await idb.get('trk:'+t.id).catch(()=>null);if(p)photos['trk:'+t.id]=p}
  for(const t of DB.sonar||[]){const p=await idb.get('son:'+t.id).catch(()=>null);if(p)photos['son:'+t.id]=p}
  const blob=new Blob([JSON.stringify({app:'etale',v:1,date:new Date().toISOString(),...DB,photos})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`etale-carnet-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();toast('Export prêt');
}
async function importData(e){
  const file=e.target.files[0];if(!file)return;
  try{const j=JSON.parse(await file.text());if(!Array.isArray(j.spots)||!Array.isArray(j.catches))throw 0;
    const ids=new Set(DB.spots.map(s=>s.id)),cids=new Set(DB.catches.map(c=>c.id));
    j.spots.forEach(s=>{if(!ids.has(s.id))DB.spots.push(s)});if(j.wunit!=='kg')gToKg(j.catches);j.catches.forEach(c=>{if(!cids.has(c.id))DB.catches.push(c)});
    for(const k of ['tracks','sonar','outings','chasses','places'])if(Array.isArray(j[k])){DB[k]=DB[k]||[];const has=new Set(DB[k].map(x=>x.id));j[k].forEach(x=>{if(!has.has(x.id))DB[k].push(x)})}
    for(const [k,v] of Object.entries(j.photos||{}))await idb.set(k,v).catch(()=>{});
    save();drawMarkers();renderLog();toast('Import terminé')}catch(err){toast('Fichier non reconnu')}
}

