/* ---------- Coupe du fond : deux profils en croix centrés sur le point ---------- */
const CROSS_R=600;           // demi-longueur téléchargée (m)
let XR=+(localStorage.getItem('etale.xr')||50); // demi-longueur affichée (m)
const XR_OPTS=[50,150,300,600];
const mTxt=m=>m>=1000?String(m/1000).replace('.',',')+' km':m+' m';
let crossLayer=null;
async function crossFetch(lat,lon){
  const dl=CROSS_R/111320,dn=dl/Math.cos(lat*Math.PI/180);
  const seg=async(a,b)=>{const r=await getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${a[1].toFixed(5)}%20${a[0].toFixed(5)},${b[1].toFixed(5)}%20${b[0].toFixed(5)})`);return Array.isArray(r)?r:[]};
  const [A,B]=await Promise.all([seg([lat-dl,lon],[lat+dl,lon]),seg([lat,lon-dn],[lat,lon+dn])]);
  return {lat,lon,A,B,len:2*CROSS_R};
}
function crossDraw(){
  if(crossLayer){map.removeLayer(crossLayer);crossLayer=null}
  const X=S.cross;if(!X||NAV.tab!=='cond')return;
  const dl=XR/111320,dn=dl/Math.cos(X.lat*Math.PI/180),o={interactive:false,weight:2.5,opacity:.9};
  crossLayer=L.layerGroup([L.polyline([[X.lat-dl,X.lon],[X.lat+dl,X.lon]],{...o,color:'#0a5d78'}),L.polyline([[X.lat,X.lon-dn],[X.lat,X.lon+dn]],{...o,color:'#c0136c',dashArray:'6 5'})]).addTo(map);
}
/* points (distance au centre en m, altitude en m : négatif = sous l'eau) */
function crossPts(arr,len){const N=arr.length;return arr.map((v,i)=>v==null?null:[(i/(N-1)-.5)*len,+v]).filter(Boolean)}
function crossRead(X){
  const P=[crossPts(X.A,X.len),crossPts(X.B,X.len)].map(ps=>ps.filter(p=>Math.abs(p[0])<=XR));if(!P[0].length&&!P[1].length)return null;
  const avg=(ps,a,b)=>{const v=ps.filter(p=>p[0]>=a&&p[0]<=b).map(p=>p[1]);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null};
  const cw=Math.max(8,XR*.07),sa=XR*.3,sb=XR*.75,step=Math.max(15,Math.round(XR/6));
  const c=avg(P[0].concat(P[1]),-cw,cw);
  const sides=[[P[0],-sb,-sa,'sud'],[P[0],sa,sb,'nord'],[P[1],-sb,-sa,'ouest'],[P[1],sa,sb,'est']].map(([ps,a,b,n])=>({n,v:avg(ps,a,b)})).filter(x=>x.v!=null);
  let grad={g:0};
  P.forEach((ps,k)=>{for(const p of ps){if(Math.abs(p[0])>XR*.6)continue;const q=ps.find(x=>x[0]>=p[0]+step);if(!q)continue;const g=q[1]-p[1];if(Math.abs(g)>Math.abs(grad.g))grad={g,k,from:p[1],to:q[1],dir:k?(g<0?'est':'ouest'):(g<0?'nord':'sud'),at:Math.round((p[0]+q[0])/2)}}});
  const all=P[0].concat(P[1]).map(p=>p[1]),mn=Math.min(...all),mx=Math.max(...all);
  return {P,c,sides,grad,mn,mx,sa,sb,step};
}
const dep=v=>v>=.3?`découvre de ${r1(v)} m`:v>-.3?`à fleur d'eau`:`${r1(-v)} m`;
const kmTxt=()=>mTxt(XR*2);
function crossText(R){
  if(!R||R.c==null)return '';const out=[];
  const hi=Math.max(...R.sides.map(s=>s.v)),lo=Math.min(...R.sides.map(s=>s.v));
  if(R.sides.length>=3&&R.c-hi>=1)out.push(`<b>Tête de roche ou haut-fond</b> : le point est ${r1(R.c-hi)} m moins profond que tout autour (${dep(R.c)} au point, ${Math.abs(hi-lo)<.3?dep(hi):dep(hi)+' à '+dep(lo)} à ${Math.round(R.sa)}–${Math.round(R.sb)} m autour).`);
  else if(R.sides.length>=3&&lo-R.c>=1)out.push(`<b>Creux ou fosse</b> : le point est ${r1(lo-R.c)} m plus profond que les alentours.`);
  const g=Math.abs(R.grad.g);
  const vers={nord:'vers le nord',sud:'vers le sud',est:"vers l'est",ouest:"vers l'ouest"};
  const rock=out.length&&out[0].includes('Tête');
  if(g>=.5&&g*100/R.step>=1.5&&!(rock&&Math.abs(R.grad.at)<XR*.4)){const G=R.grad,pos=G.at>=0?(G.k?"à l'est":'au nord'):(G.k?"à l'ouest":'au sud');out.push(`<b>Cassure</b> : le fond passe de ${dep(G.from)} à ${dep(G.to)} en ${R.step} m ${vers[G.dir]} (à ${Math.abs(G.at)} m ${pos} du point).`)}
  if(!out.length){if(R.mx-R.mn<1)out.push(`<b>Fond plat</b> : moins de 1 m de différence sur ${kmTxt()}. Sans structure, le poisson y passe plus qu'il ne s'y tient.`);
    else{const d=R.sides.slice().sort((a,b)=>a.v-b.v)[0];out.push(`<b>Pente douce</b> : de ${dep(R.c)} au point à ${dep(d.v)} ${({nord:'vers le nord',sud:'vers le sud',est:"vers l'est",ouest:"vers l'ouest"})[d.n]}.`)}}
  return out.map(t=>`<p style="margin:6px 0">${t}</p>`).join('');
}
function crossSVG(R){
  const W=340,H=162,x0=34,x1=334,y0=10,y1=122;
  const top=Math.max(1,R.mx+.5),bot=Math.min(-2,R.mn-.5);
  const sx=d=>x0+(d/XR+1)/2*(x1-x0),sy=v=>y0+(top-v)/(top-bot)*(y1-y0);
  const thin=ps=>{const k=Math.max(1,Math.floor(ps.length/160));return ps.filter((_,i)=>i%k===0||i===ps.length-1)};
  const path=ps=>thin(ps).map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join('');
  const area=ps=>{const t=thin(ps);return t.length?path(t)+`L${sx(t[t.length-1][0]).toFixed(1)} ${y1}L${sx(t[0][0]).toFixed(1)} ${y1}Z`:''};
  const ticks=[top>0?0:null,(top+bot)/2,bot].filter(v=>v!=null).map(v=>Math.round(v));
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Profils du fond autour du point">
   <rect x="${x0}" y="${sy(0).toFixed(1)}" width="${x1-x0}" height="${(y1-sy(0)).toFixed(1)}" fill="#cfe8f3" opacity=".55"/>
   <path d="${area(R.P[0])}" fill="#d9c7a1" opacity=".65"/>
   <line x1="${x0}" x2="${x1}" y1="${sy(0).toFixed(1)}" y2="${sy(0).toFixed(1)}" stroke="#4aa3c7" stroke-width="1" stroke-dasharray="2 3"/>
   <line x1="${sx(0)}" x2="${sx(0)}" y1="${y0}" y2="${y1}" stroke="var(--mute)" stroke-width="1"/>
   <path d="${path(R.P[0])}" fill="none" stroke="#0a5d78" stroke-width="2.2"/>
   <path d="${path(R.P[1])}" fill="none" stroke="#c0136c" stroke-width="2" stroke-dasharray="5 4"/>
   ${ticks.map(v=>`<text x="${x0-4}" y="${(sy(v)+3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--mute)">${v===0?'0':(-v)+' m'}</text>`).join('')}
   ${[-XR,-XR/2,0,XR/2,XR].map(d=>`<text x="${sx(d)}" y="${H-22}" text-anchor="${d===-XR?'start':d===XR?'end':'middle'}" font-size="9.5" fill="var(--mute)">${d===0?'point':(d>0?'+':'−')+Math.abs(d)+' m'}</text>`).join('')}
   <text x="${x0}" y="${H-4}" font-size="9.5" fill="#0a5d78">━ sud → nord</text><text x="${x1}" y="${H-4}" text-anchor="end" font-size="9.5" fill="#c0136c">┅ ouest → est</text>
  </svg>`;
}
function crossHTML(){
  const X=S.cross;
  if(X===undefined)return '<p class="sub"><span class="spin"></span> Lecture du relief…</p>';
  if(!X)return '<p class="sub">Relief indisponible ici pour le moment (EMODnet).</p>';
  const R=crossRead(X);if(!R)return '<p class="sub">Pas de données de profondeur à cet endroit.</p>';
  return `<div class="row" style="gap:4px;margin-bottom:4px"><span class="sub">Longueur :</span>${XR_OPTS.map(v=>`<button class="chip" data-xr="${v}" aria-pressed="${v===XR}">±${v} m</button>`).join('')}</div>${crossSVG(R)}${crossText(R)}${S.subInfo&&S.subInfo.txt?`<p class="sub" style="margin:4px 0">Nature du fond : <b>${esc(S.subInfo.txt)}</b>${S.subInfo.src?' ('+esc(S.subInfo.src)+')':''}.</p>`:''}
  <p class="note">Profondeurs approximatives (EMODnet, par rapport aux plus basses mers), sur deux lignes de ${kmTxt()} tracées sur la carte. Une roche plus petite que la maille des données (20 à 100 m selon les zones) peut ne pas apparaître : pour les dangers, la carte marine fait foi.</p>`;
}

function crossBind(){document.querySelectorAll('#xsec [data-xr]').forEach(b=>b.onclick=()=>{XR=+b.dataset.xr;try{localStorage.setItem('etale.xr',XR)}catch(e){}const x=$('#xsec');if(x){x.innerHTML=crossHTML();crossBind()}crossDraw()})}

/* ====================================================================
   Toponymie maritime : noms des lieux, glossaire, origine des noms
   ==================================================================== */
/* Glossaire : mots qui reviennent dans les noms de lieux marins (français et breton) */
const GLOSS=[
 [/\bbasses?\b/,'Basse','Haut-fond rocheux ou sableux qui reste couvert, ou ne découvre qu\'aux plus basses mers. Danger pour la navigation.','Le courant y accélère et forme des remous : poste classique pour le bar et le lieu, surtout à la montante et quand l\'eau recouvre juste le sommet.'],
 [/\bhaut[- ]fond\b/,'Haut-fond','Remontée du fond, moins profonde que les alentours.','Concentre le courant et la nourriture : souvent du poisson sur les flancs et en aval du courant.'],
 [/\bplateau\b/,'Plateau','Grande zone de roches peu profonde, souvent semée de têtes qui découvrent.','Beaucoup de postes à la fois ; on pêche les bordures et les passages entre les têtes.'],
 [/\bchaussee\b/,'Chaussée','Alignement de roches et de hauts-fonds qui forme comme une digue sous-marine.','Le courant s\'y engouffre aux passages : postes à prédateurs, mais navigation délicate.'],
 [/\bbanc\b/,'Banc','Accumulation de sable ou de vase, parfois de coquilles, qui remonte le fond.','Zone de poissons plats, de lançons et de seiches ; le bar chasse sur les bordures.'],
 [/\b(roches?|rochers?)\b/,'Roche, rocher','Roche isolée, émergée ou sous l\'eau.','Abri et garde-manger : crustacés, petits poissons, donc prédateurs autour.'],
 [/\b(pierres?)\b/,'Pierre','Rocher, souvent isolé, dans les noms anciens de la côte.','Même intérêt qu\'une roche : on pêche autour et dans les remous.'],
 [/\bjument\b/,'Jument','Nom fréquent de roches sur la côte atlantique ; « la Grande » et « la Petite Jument » vont souvent par paire.','Roches battues : du remous et de l\'écume, appréciés du bar par mer formée.'],
 [/\b(ile|ilot|iles|ilots)\b/,'Île, îlot','Terre qui reste émergée à marée haute.','Les pointes et les passes entre l\'île et la côte concentrent le courant.'],
 [/\b(pointe|pte)\b/,'Pointe','Avancée de la côte dans la mer.','Le courant contourne la pointe et crée des remous : poste de bord classique.'],
 [/\b(anse|baie|crique)\b/,'Anse, baie','Échancrure de la côte, plus ou moins abritée.','Eau plus calme ; mulets, plats et bar en maraude, surtout par mauvais temps au large.'],
 [/\b(passe|pertuis|goulet|chenal)\b/,'Passe, chenal','Passage entre deux terres ou deux hauts-fonds, où l\'eau est canalisée.','Courant fort : les prédateurs attendent les proies portées par le flot.'],
 [/\b(traict|traicts)\b/,'Traict','Bras de mer peu profond qui se remplit et se vide à chaque marée (Le Croisic).','Vasières et chenaux : mulets, bar et poissons plats y entrent avec le flot.'],
 [/\betier\b/,'Étier','Chenal qui relie la mer aux marais salants.','À la descente, l\'eau des marais sort chargée de nourriture : bar et mulets en embuscade.'],
 [/\b(tourelle|balise|bouee|phare|feu)\b/,'Tourelle, balise, phare','Ouvrage qui signale un danger ou un passage.','Il marque souvent une roche ou un haut-fond : la structure à pêcher est juste à côté.'],
 [/\b(men|maen|mein)\b/,'Men (breton)','« Pierre, rocher ».','Comme une roche : on pêche autour.'],
 [/\b(karreg|carreg|garreg)\b/,'Karreg (breton)','« Rocher », souvent un rocher en mer.','Comme une roche : on pêche autour.'],
 [/\b(beg|bec)\b/,'Beg (breton)','« Pointe », littéralement « bec ».','Courant et remous autour de la pointe.'],
 [/\b(pen|penn)(?=[a-z ]|$)/,'Pen (breton)','« Bout, tête, extrémité » : souvent une pointe.','Courant et remous autour de la pointe.'],
 [/\b(enez|inis)\b/,'Enez (breton)','« Île ».',''],
 [/\b(poul|pouliguen)\b/,'Poul (breton)','« Mare, creux, anse, mouillage ».',''],
 [/(gwenn|guen)\b/,'Gwenn (breton)','« Blanc », parfois « sacré ».',''],
 [/\b(bihan)\b/,'Bihan (breton)','« Petit ».',''],
 [/\b(meur|braz|bras)\b/,'Meur, bras (breton)','« Grand ».',''],
 [/\b(toull|toul)\b/,'Toull (breton)','« Trou, creux ».',''],
 [/\b(grand|grande|petit|petite)\b/,'Grand, petit','Deux roches ou basses voisines portent souvent le même nom, distingué par la taille.','Les deux forment souvent un même ensemble : le passage entre elles peut être un poste.']
];
function glossHits(name){const n=norm(name).replace(/[’']/g,' ');const out=[];for(const [re,t,d,p] of GLOSS)if(re.test(n)&&!out.some(o=>o.t===t))out.push({t,d,p});return out}

/* Origine des noms : fiches vérifiées, avec niveau de certitude et sources */
const TOPO=[
 {k:['evens','ile des evens','les evens'],n:'Les Évens',lvl:'hypothese',
  txt:"Récif à la sortie de la baie du Pouliguen, sur la commune de La Baule-Escoublac. L'île s'est d'abord appelée « le Levain ». L'origine du nom reste discutée : une explication locale parle d'une ancienne boulangerie, ce qui collerait avec « Levain », mais rien ne le prouve. Au XXe siècle, l'îlot a accueilli un café, un dépôt d'essence pour hydravions, puis en 1962 un « État libre des Évens » symbolique.",
  src:[['Wikipédia : Les Évens','https://fr.wikipedia.org/wiki/Les_%C3%89vens'],['La vie à La Baule (blog)','https://lavielabaule.blogspot.com/2021/03/baie-de-la-baule-lile-des-evens-fut-un.html']]},
 {k:['grand charpentier','phare du grand charpentier','le grand charpentier'],n:'Le Grand Charpentier',lvl:'inconnu',
  txt:"Le phare a été construit de 1884 à 1887, à 1,3 mille de la pointe de Chémoulin, pour baliser le chenal de l'estuaire de la Loire. Son nom breton actuel, « Tour-tan ar C'halvez Meur », est la traduction mot à mot (« phare du Grand Charpentier ») et ne dit rien de l'origine. Pourquoi « charpentier » ? Aucune source sérieuse trouvée pour l'instant.",
  src:[['Musée du patrimoine : phare du Grand-Charpentier','https://museedupatrimoine.fr/leuchtturm-des-grand-charpenters-loire-atlantique/15694.html?lang=fr'],['OpenStreetMap (nom breton)','https://www.openstreetmap.org/node/1370799553']]},
 {k:['penchateau','pointe de penchateau'],n:'Penchâteau',lvl:'atteste',
  txt:"Littéralement « la pointe fortifiée » : pen (pointe, en breton) + château (fortification). La pointe porte un camp fortifié de l'âge du fer, vers 500 avant J.-C.",
  src:[['Le Pouliguen, diagnostic AVAP (2014)','https://www.lepouliguen.fr/wp-content/uploads/2019/08/avap_Diagnostic-LePouliguen-janv2014.pdf']]},
 {k:['le pouliguen','pouliguen','baie du pouliguen'],n:'Le Pouliguen',lvl:'atteste',
  txt:"Du breton poul (mare, creux, anse, mouillage) et gwenn (blanc), avec le diminutif -ig : « la petite anse blanche ». En breton : Ar Poulgwenn.",
  src:[['Le Pouliguen, diagnostic AVAP (2014)','https://www.lepouliguen.fr/wp-content/uploads/2019/08/avap_Diagnostic-LePouliguen-janv2014.pdf']]},
 {k:['la baule','baie de la baule','la baule-escoublac'],n:'La Baule',lvl:'atteste',
  txt:"La « Bôle » était un lieu-dit du littoral, face à Escoublac. En breton guérandais, le mot désignait un rivage marécageux recouvert aux grandes marées.",
  src:[['Ville de La Baule-Escoublac : histoire','https://labaule.fr/municipalite/patrimoine/la-baule-historique/pdf']]},
 {k:['la banche','plateau de la banche','phare de la banche','banche'],n:'Plateau de la Banche',lvl:'inconnu',
  txt:"Plateau rocheux d'environ 4 hectares au large de La Baule, qui n'émerge que de quelques décimètres aux plus basses mers. Une tourelle y a été bâtie en 1825, puis le phare de 1862 à 1865, peint de bandes noires et blanches en 1893 pour le distinguer du Four et du Grand-Charpentier. L'origine du nom « Banche » n'est pas documentée dans les sources consultées.",
  src:[['Inventaire Pays de la Loire : phare de la Banche','https://gertrude.paysdelaloire.fr/dossier/pdf/65b30a6f-0d34-4c62-af98-e6fbbb0cb3f1/phare-de-la-banche-etablissement-de-signalisation-maritime-n-851000.pdf']]},
 {k:['pierre percee','ile de la pierre percee','la pierre percee'],n:'Pierre Percée',lvl:'atteste',
  txt:"Nom descriptif : un rocher percé d'une arche. L'îlot, face à la plage Sainte-Marguerite à Pornichet, est le décor du roman « La Roche aux mouettes » de Jules Sandeau.",
  src:[['Ville de Pornichet : plage Sainte-Marguerite','https://www.pornichet.fr/en/cite-oceane/plages/plage-sainte-marguerite']]}
];
const TOPO_LVL={atteste:['Attesté','#1f9d55'],hypothese:['Hypothèse','#d18f00'],inconnu:['Origine inconnue','#8a99a3']};
const topoKey=n=>norm(n).replace(/[’'\-]/g,' ').replace(/\s+/g,' ').trim();
function topoFind(name){const k=topoKey(name);return TOPO.find(t=>t.k.includes(k))||TOPO.find(t=>t.k.some(x=>k.endsWith(' '+x)||k===x))}

/* Noms des lieux visibles sur la carte : OpenStreetMap (Overpass), à partir du zoom 12 */
const NAMES={layer:L.layerGroup(),items:new Map(),done:new Set(),busy:false,t:null};
overlays['Noms des lieux (OSM)']=NAMES.layer.addTo(map);
const OVP='https://overpass-api.de/api/interpreter';
function namesTypeOf(t){if(t['seamark:type'])return ({rock:'Roche',obstruction:'Obstruction',wreck:'Épave',light_minor:'Feu',light_major:'Phare',landmark:'Amer',beacon_cardinal:'Balise cardinale',beacon_isolated_danger:'Balise de danger isolé',buoy_cardinal:'Bouée cardinale'})[t['seamark:type']]||'Balisage';
  return ({reef:'Récif',rock:'Roche',bare_rock:'Roche',shoal:'Haut-fond',islet:'Îlot',island:'Île',cape:'Pointe',bay:'Baie',strait:'Passage'})[t.natural||t.place]||'Lieu'}
async function namesLoad(){
  if(!map.hasLayer(NAMES.layer)||map.getZoom()<12||NAMES.busy)return;
  const b=map.getBounds(),z=.1,keys=[];
  for(let la=Math.floor(b.getSouth()/z)*z;la<b.getNorth();la+=z)for(let lo=Math.floor(b.getWest()/z)*z;lo<b.getEast();lo+=z){const k=la.toFixed(1)+','+lo.toFixed(1);if(!NAMES.done.has(k))keys.push([k,la,lo])}
  if(!keys.length)return;if(keys.length>12)return;
  NAMES.busy=true;
  const s=Math.min(...keys.map(x=>x[1])),w=Math.min(...keys.map(x=>x[2])),n=Math.max(...keys.map(x=>x[1]))+z,e=Math.max(...keys.map(x=>x[2]))+z,bb=`${s.toFixed(2)},${w.toFixed(2)},${n.toFixed(2)},${e.toFixed(2)}`;
  const q=`[out:json][timeout:20];(nwr["name"]["natural"~"^(reef|rock|bare_rock|shoal|islet|cape|bay|strait)$"](${bb});nwr["name"]["place"~"^(islet|island)$"](${bb});nwr["seamark:name"](${bb}););out center tags 400;`;
  try{const r=await fetch(OVP,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});if(!r.ok)throw 0;const j=await r.json();
    keys.forEach(k=>NAMES.done.add(k[0]));
    for(const el of j.elements||[]){const t=el.tags||{},nm=t.name||t['seamark:name'];if(!nm)continue;const la=el.lat??(el.center&&el.center.lat),lo=el.lon??(el.center&&el.center.lon);if(la==null)continue;
      const key=topoKey(nm)+'|'+la.toFixed(3)+','+lo.toFixed(3);if(NAMES.items.has(key))continue;
      const it={name:nm,br:t['name:br']||null,type:namesTypeOf(t),lat:la,lon:lo,src:'osm',id:el.type+'/'+el.id};NAMES.items.set(key,it);namesMark(it)}
  }catch(err){}
  NAMES.busy=false;
}
function namesMark(it){
  const m=L.marker([it.lat,it.lon],{icon:L.divIcon({className:'toplab'+(it.src==='me'?' mine':'')+(topoFind(it.name)?' hasorig':''),html:`<span>${esc(it.name)}</span>`,iconSize:null,iconAnchor:[0,0]}),keyboard:false,zIndexOffset:-200});
  m.on('click',ev=>{L.DomEvent.stopPropagation(ev);placeCard(it)});it.m=m;NAMES.layer.addLayer(m);
}
map.on('moveend',()=>{clearTimeout(NAMES.t);NAMES.t=setTimeout(namesLoad,500)});
map.on('zoomend',()=>{const z=map.getZoom();$('#map').classList.toggle('hidetop',z<12)});

/* Mes noms de lieux */
const PLM=new Map();
function placesDraw(){PLM.forEach(m=>NAMES.layer.removeLayer(m));PLM.clear();(DB.places||[]).forEach(p=>{const it={...p,src:'me',type:'Mon nom de lieu'};namesMark(it);PLM.set(p.id,it.m)})}
function placeForm(p){
  const isNew=!p;p=p||{id:uid(),name:'',lat:S.pt.lat,lon:S.pt.lon,note:''};
  openModal(`<div class="mhead"><h2>${isNew?'Nommer ce lieu':'Mon nom de lieu'}</h2></div>
   <form class="form" id="plf"><label class="full">Nom<input name="name" required value="${esc(p.name)}" placeholder="ex. Basse Saint-François"></label>
   <label class="full">Ce que tu sais du nom ou du lieu<textarea name="note" placeholder="Origine du nom, histoire, ce qu'on y pêche…">${esc(p.note||'')}</textarea></label>
   <div class="full row" style="justify-content:space-between">${isNew?'<span></span>':'<button type="button" class="btn" id="pldel">Supprimer</button>'}<div class="row"><button type="button" class="btn" data-x>Annuler</button><button class="btn pri">Enregistrer</button></div></div></form>
   <p class="note">Le nom s'affiche sur ta carte et devient cherchable. Il reste sur ton appareil.</p>`,{compact:true});
  $('#plf').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);p.name=fd.get('name').trim();p.note=fd.get('note').trim();if(!p.name)return;
    DB.places=DB.places||[];if(isNew)DB.places.push({id:p.id,name:p.name,lat:p.lat,lon:p.lon,note:p.note});else{const q=DB.places.find(x=>x.id===p.id);Object.assign(q,{name:p.name,note:p.note})}
    save();closeModal();placesDraw();toast('Nom enregistré');if(NAV.tab==='cond')renderCond()};
  const d=$('#pldel');if(d)d.onclick=()=>{DB.places=DB.places.filter(x=>x.id!==p.id);save();closeModal();placesDraw();if(NAV.tab==='cond')renderCond()};
}
/* Le nom connu le plus proche d'un point (OSM chargé ou mes noms), dans un rayon donné */
function nameNear(lat,lon,r=250){let best=null,bd=r;
  const all=[...NAMES.items.values(),...(DB.places||[]).map(p=>({...p,src:'me',type:'Mon nom de lieu'}))];
  for(const it of all){const d=hav({lat,lng:lon},{lat:it.lat,lng:it.lon});if(d<bd||(it.src==='me'&&d<r&&(!best||best.src!=='me'))){bd=d;best={...it,d}}}
  return best}

/* Fiche d'un nom */
function topoHTML(it){
  const o=topoFind(it.name)||(it.br&&topoFind(it.br)),g=glossHits(it.name+' '+(it.br||''));
  return `${it.br?`<p class="sub" style="margin:2px 0 8px">En breton : <b>${esc(it.br)}</b></p>`:''}
  ${it.note?`<div class="why" style="margin:6px 0"><div class="sub"><b>Ta note</b></div>${esc(it.note)}</div>`:''}
  <div class="sub" style="margin-top:6px"><b>Origine du nom</b> ${o?`<span class="qb" style="background:${TOPO_LVL[o.lvl][1]};color:#fff">${TOPO_LVL[o.lvl][0]}</span>`:''}</div>
  ${o?`<p style="margin:4px 0">${esc(o.txt)}</p><div class="sub">Sources : ${o.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</div>`:`<p class="sub" style="margin:4px 0">Pas encore de fiche vérifiée pour ce nom. Si tu connais son histoire, ajoute-la avec « Nommer ce lieu » : ta note s'affichera ici.</p>`}
  ${g.length?`<div class="sub" style="margin-top:10px"><b>Ce que disent les mots</b></div>${g.map(x=>`<div style="margin:6px 0"><b>${esc(x.t)}</b> : ${esc(x.d)}${x.p?`<div class="sub">🎣 ${esc(x.p)}</div>`:''}</div>`).join('')}`:''}`;
}
function placeCard(it){
  openModal(`<div class="row mhead" style="justify-content:space-between"><div><h2>${esc(it.name)}</h2><div class="sub">${esc(it.type)}${it.src==='osm'?' · OpenStreetMap':''}</div></div><button class="btn sm" data-x>Fermer</button></div>
   ${topoHTML(it)}
   <div class="row" style="margin-top:12px"><button class="btn pri" id="pcSel">Voir la fiche du point</button>${it.src==='me'?'<button class="btn" id="pcEd">Modifier</button>':''}</div>
   ${it.src==='osm'?'<p class="note">Nom et position : © contributeurs OpenStreetMap (licence ODbL).</p>':''}`,{compact:true});
  $('#pcSel').onclick=()=>{closeModal();selectPoint.label=it.name;selectPoint(it.lat,it.lon,null);showTab('cond')};
  const ed=$('#pcEd');if(ed)ed.onclick=()=>{closeModal();placeForm((DB.places||[]).find(x=>x.id===it.id))};
}
/* Section « Nom du lieu » de la fiche Spot */
function placeSection(){
  if(!S.pt)return '';const it=nameNear(S.pt.lat,S.pt.lon);
  if(!it)return `<h3>Nom du lieu</h3><p class="sub">Aucun nom connu à moins de 250 m. <a href="#" id="plNew">Nommer ce lieu</a></p>`;
  return `<h3>Nom du lieu : ${esc(it.name)}</h3><div class="sub" style="margin-top:-4px">${esc(it.type)}${it.d>30?' · à '+r0(it.d)+' m':''}</div>${topoHTML(it)}
   <p class="sub" style="margin-top:8px">${it.src==='me'?`<a href="#" id="plEd" data-id="${it.id}">Modifier mon nom</a>`:'<a href="#" id="plNew">Donner un autre nom à ce point</a>'}</p>`;
}
function placeSectionBind(){const a=$('#plNew');if(a)a.onclick=e=>{e.preventDefault();placeForm(null)};const b=$('#plEd');if(b)b.onclick=e=>{e.preventDefault();placeForm((DB.places||[]).find(x=>x.id===b.dataset.id))}}

