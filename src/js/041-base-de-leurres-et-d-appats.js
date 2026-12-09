/* ---------- Base de leurres et d'appâts ---------- */
/* [marque, modèle, type] ; type → technique : S souple, N nageur, F surface, M métal/jig, T turlutte, A appât, P plume/mouche */
const LURE_T={S:['Leurre souple','Leurre souple'],N:['Poisson nageur','Poisson nageur'],F:['Leurre de surface','Leurre de surface'],M:['Métal / jig','Métal / jig'],T:['Turlutte','Turlutte'],A:['Appât naturel','Appât naturel'],P:['Plume / mouche','Mouche']};
const LURES=`Fiiish|Black Minnow|S
Fiiish|Black Eel|S
Fiiish|Crazy Sand Eel|S
Fiiish|Crazy Paddle Tail|S
Fiiish|Hybrid Minnow|N
Ragot|Raglou|S
Delalande|Shad GT|S
Delalande|Sandra|S
Savage Gear|Sandeel V2|S
Savage Gear|Line Thru Sandeel|S
Savage Gear|Seeker ISP|M
Keitech|Easy Shiner|S
Keitech|Swing Impact|S
Keitech|Swing Impact FAT|S
Sawamura|One'Up Shad|S
Z-Man|DieZel MinnowZ|S
Z-Man|StreakZ|S
Westin|Sandy Andy|M
Westin|ShadTeez|S
Westin|Swim|N
Berkley|Gulp! Sandworm|S
Daiwa|Duckfin Shad|S
Heddon|Super Spook|F
Heddon|Super Spook Jr|F
Heddon|Zara Spook|F
Heddon|Zara Puppy|F
Lucky Craft|Gunfish|F
Lucky Craft|Sammy|F
Lucky Craft|Bevy Pencil|F
Lucky Craft|Flash Minnow|N
Lucky Craft|Pointer|N
Lucky Craft|Wander|F
Xorus|Patchinko|F
Xorus|Asturie|F
Xorus|Frosty|F
Duo|Realis Pencil|F
Duo|Realis Pencil Popper|F
Duo|Realis Jerkbait|N
Duo|Realis Vibration|N
Duo|Tide Minnow Slim|N
Duo|Tide Minnow Lance|N
Duo|Tide Minnow Sprat|N
Duo|Press Bait|M
Duo|Bay Ruf Manic Fish|N
Duo|Rough Trail Aomasa|N
IMA|Komomo|N
IMA|Sasuke|N
IMA|Salt Skimmer|F
IMA|Hound|N
Tackle House|Feed Shallow|N
Tackle House|Rolling Bait|N
Tackle House|K-Ten|N
Tackle House|Contact Feed Popper|F
Seaspin|Pro Q|N
Seaspin|Mommotti|N
Seaspin|Buginu|N
Seaspin|Janas|N
Megabass|Kagelou|N
Megabass|Vision Oneten|N
Megabass|Dog-X|F
Daiwa|Morethan Switch Hitter|N
Daiwa|Shoreline Shiner Z|N
Daiwa|TG Bait|M
Shimano|Exsence Silent Assassin|N
Shimano|Coltsniper Jig|M
Rapala|X-Rap|N
Rapala|X-Rap Saltwater|N
Rapala|Max Rap|N
Rapala|CountDown Magnum|N
Rapala|Skitter Walk|F
Rapala|Skitter Pop|F
Yo-Zuri|Mag Darter|N
Yo-Zuri|Crystal Minnow|N
Smith|Saruna|N
Jackson|Pin Tail|M
Jackson|Athlete|N
Duel|Aile Magnet|N
Maria|Pop Queen|F
Maria|Duck Dive|F
Halco|Roosta Popper|F
Major Craft|Jigpara|M
Yamashita|Egi-O Q|T
Yo-Zuri|Aurie-Q|T
DTD|Turlutte|T
—|Shad (générique)|S
—|Finesse / slug (générique)|S
—|Ver souple (générique)|S
—|Lançon souple (générique)|S
—|Minnow (générique)|N
—|Stickbait (générique)|F
—|Popper (générique)|F
—|Jig casting (générique)|M
—|Jig lent / slow jig|M
—|Cuiller ondulante|M
—|Cuiller tournante|M
—|Madai / tai rubber|M
—|Inchiku|M
—|Mitraillette (train de plumes)|P
—|Mouche|P
—|Turlutte (générique)|T
Appât|Arénicole|A
Appât|Néréide|A
Appât|Bibi|A
Appât|Couteau|A
Appât|Moule|A
Appât|Crabe mou|A
Appât|Crabe vert|A
Appât|Crevette, bouquet|A
Appât|Lançon (vif)|A
Appât|Lançon (mort)|A
Appât|Sardine|A
Appât|Maquereau (vif)|A
Appât|Maquereau (filet)|A
Appât|Seiche, encornet (lanière)|A
Appât|Calamar|A
Appât|Mulet (vif)|A
Appât|Lisette, petit poisson vif|A`.split('\n').map(l=>{const [b,m,t]=l.split('|');return {b,m,t,k:norm((b==='—'?'':b+' ')+m)}});
const lureName=r=>r?((r.b&&r.b!=='—'&&r.b!=='Appât'?r.b+' ':'')+r.m):'';
const lureLabel=r=>r?[lureName(r),r.size&&r.size+' cm',r.weight&&r.weight+' g',r.color].filter(Boolean).join(' · '):'';
/* Mes leurres : modèles saisis librement, mémorisés pour la prochaine fois */
const myLures=()=>{const seen=new Map();(DB.catches||[]).forEach(c=>{if(c.lureRef&&!LURES.some(x=>x.b===c.lureRef.b&&x.m===c.lureRef.m))seen.set(norm(lureName(c.lureRef)),{b:c.lureRef.b,m:c.lureRef.m,t:c.lureRef.t,mine:1,k:norm(lureName(c.lureRef))})});return [...seen.values()]};
/* recherche tolérante : tous les mots tapés doivent se retrouver (début de mot) */
function lureSearch(q){
  const ws=norm(q).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);if(!ws.length)return [];
  const pool=myLures().concat(LURES),used={};(DB.catches||[]).forEach(c=>{if(c.lureRef){const k=norm(lureName(c.lureRef));used[k]=(used[k]||0)+1}});
  return pool.filter(x=>{const h=' '+x.k.replace(/[^a-z0-9 ]/g,' ');return ws.every(w=>h.includes(' '+w)||x.k.replace(/[^a-z0-9]/g,'').includes(w))})
    .sort((a,b)=>(used[b.k]||0)-(used[a.k]||0)).slice(0,12);
}
function lurePicker(c){
  const r=c.lureRef||null;
  return `<div class="full lpick"><label>Leurre / appât<input id="lureQ" autocomplete="off" value="${esc(r?lureName(r):c.lure||'')}" placeholder="Tape un nom : black minnow, spook, arénicole…"></label>
   <div class="lres" id="lureRes"></div>
   <div class="lprev" id="lurePrev"></div>
   <div class="lmeta" id="lureMeta" ${r||c.lure?'':'hidden'}><input id="lSize" inputmode="decimal" placeholder="Taille (cm)" value="${esc(r&&r.size||'')}"><input id="lWeight" inputmode="decimal" placeholder="Poids (g)" value="${esc(r&&r.weight||'')}"><input id="lColor" list="lcolors" placeholder="Couleur" value="${esc(r&&r.color||'')}">
   <datalist id="lcolors">${[...new Set((DB.catches||[]).map(x=>x.lureRef&&x.lureRef.color).filter(Boolean).concat(['Blanc','Naturel','Kaki','Sardine','Maquereau','Lançon','Chartreuse','Rose','Noir','Bleu argent','Holo']))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist></div>
   <input type="hidden" name="lure" value="${esc(c.lure||'')}"></div>`;
}
function lurePickerBind(c,f){
  const q=$('#lureQ'),res=$('#lureRes'),meta=$('#lureMeta');let sel=c.lureRef?{...c.lureRef}:null;
  const used=()=>{const m={};(DB.catches||[]).filter(x=>x.lureRef).sort((a,b)=>b.time-a.time).forEach(x=>{const k=norm(lureName(x.lureRef));if(!m[k])m[k]=x.lureRef});return Object.values(m).slice(0,6)};
  const lp=$('#lurePrev');
  const prev=()=>{if(!sel){lp.innerHTML='';return}const k=lurePhKey(sel);
    lp.innerHTML=`${lureImgHTML(sel,112,56)}<div style="min-width:0"><b>${esc(lureName(sel))}</b><div class="sub">${esc(LURE_T[sel.t]?LURE_T[sel.t][0]:'')}</div>
      <label class="btn sm" style="margin-top:6px">📷 <span id="lphT">${LPH.get(k)?'Changer la photo':'Ajouter ma photo'}</span><input type="file" accept="image/*" hidden id="lphF"></label></div>`;
    fillLureImgs(lp).then(()=>{const t=$('#lphT');if(t&&LPH.get(k))t.textContent='Changer la photo'});
    $('#lphF').onchange=async e=>{const fl=e.target.files[0];if(!fl)return;await setLurePhoto(sel,fl);prev();toast('Photo enregistrée pour ce leurre')}};
  const sync=()=>{if(sel){sel.size=$('#lSize').value.trim();sel.weight=$('#lWeight').value.trim();sel.color=$('#lColor').value.trim()}f.lure.value=sel?lureLabel(sel):q.value.trim();c._lureRef=sel};
  const show=list=>{res.innerHTML=list.map((x,i)=>`<button type="button" data-i="${i}">${lureImgHTML(x,44,22)}<b>${esc(lureName(x))}</b> <span class="sub">${esc(LURE_T[x.t]?LURE_T[x.t][0]:'')}${x.mine?' · mon leurre':''}${x.size?' · '+esc(lureLabel(x).split(' · ').slice(1).join(' · ')):''}</span></button>`).join('')+
      (q.value.trim().length>1&&!list.some(x=>norm(lureName(x))===norm(q.value))?`<button type="button" data-new="1">➕ Ajouter « ${esc(q.value.trim())} » à mes leurres</button>`:'');
    res.style.display=res.innerHTML?'block':'none';fillLureImgs(res);
    res.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>pick(list[+b.dataset.i]));
    const nb=res.querySelector('[data-new]');if(nb)nb.onclick=()=>newLure()};
  const pick=x=>{sel={b:x.b,m:x.m,t:x.t,size:x.size||'',weight:x.weight||'',color:x.color||''};q.value=lureName(sel);$('#lSize').value=sel.size;$('#lWeight').value=sel.weight;$('#lColor').value=sel.color;
    meta.hidden=false;res.style.display='none';if(LURE_T[x.t]&&f.tech)f.tech.value=LURE_T[x.t][1];sync();prev();(sel.size?$('#lColor'):$('#lSize')).focus()};
  const newLure=()=>{const v=q.value.trim(),parts=v.split(' ');
    openSub(`<b>Nouveau leurre</b><div class="form" style="margin-top:8px"><label>Marque<input id="nlB" value="${esc(parts.length>1?parts[0]:'')}"></label><label>Modèle<input id="nlM" value="${esc(parts.length>1?parts.slice(1).join(' '):v)}"></label>
      <label class="full">Type<select id="nlT">${Object.entries(LURE_T).map(([k,[l]])=>`<option value="${k}">${l}</option>`).join('')}</select></label></div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button type="button" class="btn sm" id="nlX">Annuler</button><button type="button" class="btn sm pri" id="nlOk">Ajouter</button></div>`);
    $('#nlX').onclick=closeSub;$('#nlOk').onclick=()=>{const b=$('#nlB').value.trim()||'—',m=$('#nlM').value.trim(),t=$('#nlT').value;if(!m)return;closeSub();pick({b,m,t,mine:1})}};
  const openSub=h=>{let d=$('#lsub');if(!d){d=document.createElement('div');d.id='lsub';d.className='lsub';res.after(d)}d.innerHTML=h;res.style.display='none'};
  const closeSub=()=>{const d=$('#lsub');if(d)d.remove()};
  q.oninput=()=>{sel=null;prev();meta.hidden=!q.value.trim();sync();const v=q.value.trim();show(v?lureSearch(v):used())};
  q.onfocus=()=>{if(!q.value.trim())show(used())};
  ['lSize','lWeight','lColor'].forEach(id=>$('#'+id).oninput=sync);$('#lColor').addEventListener('input',()=>{const k=sel&&lurePhKey(sel);if(sel&&!LPH.get(k))prev()});prev();
  document.addEventListener('click',e=>{if(!e.target.closest('.lpick'))res.style.display='none'},{once:false});
}
/* Clé d'agrégation pour les stats : marque + modèle (sans taille ni couleur) */
const lureKey=c=>c.lureRef?lureName(c.lureRef):(c.lure||'').trim();

