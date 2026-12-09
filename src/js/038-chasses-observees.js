/* ---------- Chasses observées ---------- */
const CH_SP=[['bar','Bar'],['maquereau','Maquereau'],['lieu','Lieu'],['thon','Thon'],['bonite','Bonite'],['orphie','Orphie'],['inconnu','Je ne sais pas']];
const CH_SIZE=[['petite','Petite'],['moyenne','Moyenne'],['grosse','Grosse']];
const CH_BIRDS=[['oui','Oiseaux'],['non','Sans oiseaux']];
const CH_DIR=['N','NE','E','SE','S','SO','O','NO','sur place'];
const CH_DUR=[['court','< 2 min'],['moyen','2–10 min'],['long','> 10 min']];
const chName=id=>(CH_SP.find(x=>x[0]===id)||[0,spName(id)])[1];
const CH={pick:false,draft:null};
const chIcon=L.divIcon({className:'',html:'<div class="chmk"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M3 9c2-2.5 4-2.5 5 0 1-2.5 3-2.5 5 0M2 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/></svg></div>',iconSize:[26,26],iconAnchor:[13,13]});
function drawChasses(){
  const g=overlays['Mes chasses'];if(!g)return;g.clearLayers();
  (DB.chasses||[]).forEach(c=>L.marker([c.lat,c.lon],{icon:chIcon,keyboard:false}).bindTooltip(`Chasse${c.sp&&c.sp!=='inconnu'?' de '+esc(chName(c.sp).toLowerCase()):''} · ${fDT(c.time)}${c.cond&&c.cond.tideRel!=null?' · PM'+(c.cond.tideRel>=0?'+':'')+c.cond.tideRel+' h':''}${c.cond&&c.cond.coef?' · coef '+c.cond.coef:''}`).on('click',ev=>{L.DomEvent.stopPropagation(ev);chasseForm(c)}).addTo(g));
}
function chasseStart(){
  const fresh=ME.lat!=null;
  chasseForm(null,fresh?{lat:ME.lat,lon:ME.lon,mode:'me'}:S.pt?{lat:S.pt.lat,lon:S.pt.lon,mode:'pt'}:null);
  if(!fresh&&ME.watch==null)locate();
}
function chasseForm(c,pos){
  const isNew=!c;
  const d=CH.draft||(c?{...c}:{id:uid(),time:Date.now(),sp:S.sel&&CH_SP.some(x=>x[0]===S.sel)?S.sel:'inconnu',size:null,birds:null,dir:null,dur:null,notes:''});
  if(pos){d.lat=pos.lat;d.lon=pos.lon;d.mode=pos.mode}
  CH.draft=null;
  const chips=(name,opts,val)=>`<div class="row" data-ch="${name}">${opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<button type="button" class="chip" data-v="${esc(k)}" aria-pressed="${val===k}">${esc(l)}</button>`}).join('')}</div>`;
  const dist=d.lat!=null&&ME.lat!=null?hav({lat:ME.lat,lng:ME.lon},{lat:d.lat,lng:d.lon}):null;
  openModal(`<h2>${isNew?'Chasse observée':'Chasse du '+fD(d.time)}</h2>
  <div class="seacard"><div class="sub">Où ?</div><div><b>${d.lat==null?'Position pas encore choisie':d.mode==='me'?'Ma position':d.mode==='pt'?'Point sélectionné':'Point choisi sur la carte'}</b>${d.lat!=null?` <span class="sub">${posTxt(d.lat,d.lon)}${dist!=null&&dist>30?' · à '+fDist(dist)+' de moi':''}</span>`:''}</div>
   <div class="row" style="margin-top:8px"><button type="button" class="btn sm" id="chMe">Ma position</button><button type="button" class="btn sm" id="chPick">Toucher la carte</button></div></div>
  <form class="form" id="chf">
   <label class="full">Quand<input name="time" type="datetime-local" value="${localISO(d.time)}"></label>
   <div class="full"><div class="sub">Espèce supposée</div>${chips('sp',CH_SP,d.sp)}</div>
   <div class="full"><div class="sub">Taille de la chasse</div>${chips('size',CH_SIZE,d.size)}</div>
   <div class="full"><div class="sub">Oiseaux</div>${chips('birds',CH_BIRDS,d.birds)}</div>
   <div class="full"><div class="sub">Déplacement vers</div>${chips('dir',CH_DIR,d.dir)}</div>
   <div class="full"><div class="sub">Durée</div>${chips('dur',CH_DUR,d.dur)}</div>
   <label class="full">Notes<input name="notes" value="${esc(d.notes||'')}" placeholder="ex. lançons en surface, fous de Bassan"></label>
   <div class="full row" style="justify-content:space-between">${isNew?'<span></span>':'<button type="button" class="btn" id="chDel">Supprimer</button>'}<div class="row"><button type="button" class="btn" data-x>Annuler</button><button class="btn pri" ${d.lat==null?'disabled':''}>Enregistrer</button></div></div></form>
  <p class="note">Tout est facultatif sauf la position. Marée, coefficient, lumière, vent, houle, eau et pression sont ajoutés automatiquement.</p>`);
  const f=$('#chf');
  const read=()=>{f.querySelectorAll('[data-ch]').forEach(r=>{const b=r.querySelector('[aria-pressed=true]');d[r.dataset.ch]=b?b.dataset.v:null});d.time=new Date(f.time.value).getTime()||d.time;d.notes=f.notes.value};
  f.querySelectorAll('[data-ch]').forEach(r=>r.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')==='true';r.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',!on)}));
  $('#chMe').onclick=()=>{read();if(ME.lat==null){locate();toast('Recherche de ta position…');CH.draft=d;setTimeout(()=>{if(ME.lat!=null)chasseForm(isNew?null:c,{lat:ME.lat,lon:ME.lon,mode:'me'});else{CH.draft=d;chasseForm(isNew?null:c)}},2500);return}chasseForm(isNew?null:c,{lat:ME.lat,lon:ME.lon,mode:'me'})};
  $('#chPick').onclick=()=>{read();CH.draft=d;CH.pick={c:isNew?null:c};closeModal();setSnap('mini');toast('Touche la carte à l\'endroit de la chasse')};
  f.onsubmit=async e=>{e.preventDefault();read();if(d.lat==null)return;d.sp=d.sp||'inconnu';
    const old=c&&c.time;const tgt=c||d;Object.assign(tgt,d);delete tgt.mode;
    DB.chasses=DB.chasses||[];if(isNew)DB.chasses.push(tgt);save();closeModal();drawChasses();
    toast('Chasse enregistrée');if(NAV.tab==='log')renderLog();
    if(!tgt.cond||old!==tgt.time){const k=await snapshot(tgt.lat,tgt.lon,tgt.time);if(k){tgt.cond=k;save();drawChasses();condCache.clear()}}};
  const del=$('#chDel');if(del)del.onclick=()=>{if(!del.dataset.c){del.dataset.c=1;del.textContent='Confirmer';del.classList.add('mag');return}DB.chasses=DB.chasses.filter(x=>x.id!==c.id);save();closeModal();drawChasses();if(NAV.tab==='log')renderLog()};
}
function chassePicked(ll){const p=CH.pick;CH.pick=false;chasseForm(p.c,{lat:ll.lat,lon:ll.lng,mode:'map'})}

function chassesLogHTML(){
  const cs=[...(DB.chasses||[])].sort((a,b)=>b.time-a.time);
  return `<h3>Chasses observées</h3><div class="row" style="margin-bottom:6px"><button class="btn sm" id="nCh">+ Chasse</button></div>
  <div class="list">${cs.slice(0,30).map(c=>`<div class="it" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="t">${fDT(c.time)} · ${esc(chName(c.sp||'inconnu'))}${c.size?' · '+esc(c.size):''}${c.birds==='oui'?' · oiseaux':''}</div>
   <div class="sub">${c.cond?`${c.cond.tideRel!=null?'PM'+(c.cond.tideRel>=0?'+':'')+c.cond.tideRel+' h · ':''}${c.cond.coef?'coef '+c.cond.coef+' · ':''}${condLine(c.cond)}`:'conditions non disponibles'}</div></div><button class="btn sm" data-che="${c.id}">Voir</button></div>`).join('')||'<p class="sub">Aucune chasse notée. Le bouton « Chasse » au-dessus du panneau sert à en déclarer une en deux gestes.</p>'}</div>`;
}
function chassesLogBind(el){$('#nCh').onclick=chasseStart;el.querySelectorAll('[data-che]').forEach(b=>b.onclick=()=>{const c=DB.chasses.find(x=>x.id===b.dataset.che);map.setView([c.lat,c.lon],Math.max(map.getZoom(),13));chasseForm(c)})}

/* Statistiques : rapportées aux heures passées sur l'eau quand les sorties le permettent */
const CH_BINS={
  rel:{lab:'Moment de la marée',f:c=>c.rel==null?null:c.rel<=-4?'PM −6 à −4 h':c.rel<=-2?'PM −4 à −2 h':c.rel<=0?'PM −2 h à PM':c.rel<=2?'PM à +2 h':c.rel<=4?'PM +2 à +4 h':'PM +4 à +6 h',order:['PM −6 à −4 h','PM −4 à −2 h','PM −2 h à PM','PM à +2 h','PM +2 à +4 h','PM +4 à +6 h']},
  coef:{lab:'Coefficient',f:c=>c.coef==null?null:c.coef<45?'< 45':c.coef<70?'45 à 70':c.coef<95?'70 à 95':'95 et plus',order:['< 45','45 à 70','70 à 95','95 et plus']},
  light:{lab:'Lumière',f:c=>c.light?({aube:'Aube',jour:'Jour',crepuscule:'Crépuscule',nuit:'Nuit'})[c.light]:null,order:['Aube','Jour','Crépuscule','Nuit']},
  wind:{lab:'Vent',f:c=>c.wind==null?null:c.wind<10?'< 10 km/h':c.wind<20?'10 à 20 km/h':c.wind<30?'20 à 30 km/h':'30 km/h et plus',order:['< 10 km/h','10 à 20 km/h','20 à 30 km/h','30 km/h et plus']}
};
function chassesStats(filter){
  let all=(DB.chasses||[]).filter(c=>c.cond&&(!filter||(c.sp||'inconnu')===filter));
  const tot=(DB.chasses||[]).length;if(!tot)return `<h3>Chasses</h3><p class="sub">Déclare les chasses que tu vois (bouton « Chasse ») : avec une quinzaine d'observations, l'app fait ressortir les marées, coefficients, lumières et vents où elles reviennent.</p>`;
  const sps=[...new Set((DB.chasses||[]).map(c=>c.sp||'inconnu'))];
  const effH=(DB.outings||[]).flatMap(o=>o.eff||[]).filter(h=>h.rel!==undefined);
  const inO=c=>(DB.outings||[]).some(o=>o.eff&&c.time>=o.start-36e5&&c.time<=o.end+36e5);
  const onWater=all.filter(inO),useEff=effH.length>=10&&onWater.length>=5;if(useEff)all=onWater;
  const rows=k=>{const B=CH_BINS[k],n={},E={};B.order.forEach(x=>{n[x]=0;E[x]=0});
    all.forEach(c=>{const v=B.f({...c.cond,rel:c.cond.tideRel});if(v in n)n[v]++});
    if(useEff)effH.forEach(h=>{const v=B.f(h);if(v in E)E[v]++});
    const val=x=>useEff?(E[x]>=2?n[x]/E[x]*10:null):n[x];const vs=B.order.map(val).filter(v=>v!=null),mx=Math.max(1e-9,...vs);
    return {html:`<div class="sub" style="margin-top:8px"><b>${B.lab}</b></div>`+B.order.map(x=>{const v=val(x);return `<div class="statrow"><span>${x}</span><div class="meter"><b style="width:${v==null?0:Math.round(v/mx*100)}%"></b></div><span class="num">${v==null?'—':useEff?r1(v):v}</span></div>`}).join(''),
      top:B.order.filter(x=>val(x)!=null).sort((a,b)=>val(b)-val(a))[0],share:all.length?Math.round(n[B.order.filter(x=>val(x)!=null).sort((a,b)=>val(b)-val(a))[0]]/all.length*100):0}};
  const R=Object.keys(CH_BINS).map(rows);
  const few=all.length<15;
  return `<h3>Chasses</h3>
  <div class="row" id="chFilt"><button class="chip" data-chf="" aria-pressed="${!filter}">Toutes (${tot})</button>${sps.map(s=>`<button class="chip" data-chf="${s}" aria-pressed="${filter===s}">${esc(chName(s))} (${(DB.chasses||[]).filter(c=>(c.sp||'inconnu')===s).length})</button>`).join('')}</div>
  ${all.length?`<p class="sub" style="margin-top:8px">${few?`<b>Encore ${15-all.length} chasse${15-all.length>1?'s':''} pour des tendances fiables.</b> `:''}Le plus souvent : ${R.map((r,i)=>r.top?`${Object.values(CH_BINS)[i].lab.toLowerCase()} <b>${i===2?r.top.toLowerCase():r.top}</b>`:'').filter(Boolean).join(', ')}.</p>
  ${R.map(r=>r.html).join('')}
  <p class="note">${useEff?`Chiffres en chasses pour 10 heures passées sur l'eau dans chaque situation (${effH.length} h de sorties enregistrées, ${all.length} chasses vues pendant ces sorties) : ça corrige le fait que tu ne vois des chasses que quand tu es dehors. « — » : moins de 2 h passées sur l'eau dans cette situation.`:`Chiffres bruts : enregistre tes sorties (traces ou « + Sortie » dans le carnet) pour les rapporter au temps passé sur l'eau, sinon les tendances reflètent surtout tes horaires de sortie.`}</p>`:'<p class="sub">Pas encore de conditions disponibles pour ces chasses.</p>'}`;
}
function chassesStatsBind(el,rerender){el.querySelectorAll('[data-chf]').forEach(b=>b.onclick=()=>{CH.filter=b.dataset.chf||null;rerender()})}

