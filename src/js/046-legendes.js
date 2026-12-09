/* ---------- Légendes ---------- */
const SHOM_CAPS={p:null};
function shomLegend(id){
  SHOM_CAPS.p=SHOM_CAPS.p||fetch('https://services.data.shom.fr/INSPIRE/wmts?service=WMTS&version=1.0.0&request=GetCapabilities').then(r=>r.text()).catch(()=>'');
  return SHOM_CAPS.p.then(t=>{const i=t.indexOf('<ows:Identifier>'+id+'</ows:Identifier>');if(i<0)return null;const a=t.lastIndexOf('<Layer>',i),e=t.indexOf('</Layer>',i);const m=t.slice(a,e).match(/<LegendURL[^>]*xlink:href="([^"]+)"/);return m?m[1].replace(/&amp;/g,'&'):null});
}
const sw=(c,t,shape)=>`<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><span style="flex:none;width:22px;height:${shape==='line'?'4px':'16px'};border-radius:${shape==='dot'?'50%':'3px'};background:${c};border:1px solid #0002"></span><span>${t}</span></div>`;
const LEGENDS={
 'Noms des lieux (OSM)':{title:'Noms des lieux',html:`<p>Noms des roches, basses, îles, pointes et marques de balisage issus d'OpenStreetMap, affichés à partir d'un zoom assez proche. Un nom <b>souligné en pointillés</b> a une fiche « Origine du nom » vérifiée. Les noms en <b style="color:#c0136c">rose italique</b> sont ceux que tu as ajoutés toi-même.</p><p>Touche un nom pour voir son origine et ce que disent les mots (basse, plateau, men, beg…).</p>`},
 'Aires marines protégées (OFB)':{title:'Aires marines protégées (OFB)',img:'https://wxs.ofb.fr/geoserver/gestion/wms?service=WMS&version=1.1.1&request=GetLegendGraphic&format=image/png&layer=gestion:ges_omon_amp_ofb_pol_3857_vue',html:`<p>Toutes les aires marines protégées françaises : parcs naturels marins, Natura 2000 en mer, réserves naturelles, parcs nationaux, arrêtés de biotope, zones de protection forte. Les zones se superposent souvent.</p><p>Dans la plupart (Natura 2000, parcs naturels marins), la pêche de loisir est autorisée avec la réglementation générale. Les réserves, cœurs de parc national et zones de protection forte peuvent l'interdire ou la limiter. Touche un point de la carte : l'onglet Spot indique les aires concernées.</p>`},
 'Carte marine (Shom-IGN)':{title:'Carte marine (SCAN Littoral Shom-IGN)',html:`
  <p>C'est la carte du Shom (la mer) assemblée avec la carte IGN au 1:25 000 (la terre).</p>
  ${sw('#ffffff','Blanc : eaux profondes (au-delà des isobathes tracées)')}${sw('#cfe6f5','Bleu clair : petits fonds, en général moins de 5 à 10 m')}${sw('#9fc3a0','Vert : estran, découvre à marée basse')}${sw('#f3e0a8','Jaune-beige : la terre')}
  <ul><li><b>Petits chiffres en mer</b> : sondes, la profondeur en mètres <i>sous le niveau des plus basses mers</i>. Ajoute la hauteur de marée du moment pour avoir la vraie profondeur.</li>
  <li><b>Chiffre souligné</b> sur l'estran : hauteur qui <i>découvre</i> au-dessus des plus basses mers.</li>
  <li><b>Lignes bleues fines</b> : isobathes (lignes de même profondeur, souvent 2, 5, 10, 20 m). Quand elles se resserrent, le fond monte vite : c'est une cassure.</li>
  <li><b>Croix, astérisques, signes « + »</b> : roches, couvrantes ou découvrantes. Les pêcheurs les cherchent, les bateaux les évitent.</li>
  <li><b>Magenta</b> : informations nautiques (feux, zones réglementées, câbles, mouillages interdits).</li>
  <li><b>Lettres en italique</b> (S, R, V, G, Co…) : nature du fond au point de sonde (S sable, R roche, V vase, G gravier, Co coquillages).</li></ul>`},
 'Plan (IGN)':{title:'Plan (IGN)',html:`<p>Le plan de l'IGN, dans l'esprit de Google Maps : routes, ports, parkings, noms de lieux, plages et rochers, lisible à toutes les échelles. Pratique pour préparer l'accès à un spot du bord ou repérer une cale.</p><p>En mer, il n'y a que le trait de côte et quelques noms : passe sur la carte marine pour les profondeurs et les dangers.</p>`},
 'Photo aérienne (IGN)':{title:'Photo aérienne (IGN)',html:`<p>Photo vue du ciel, très précise près des côtes françaises.</p><ul><li><b>Taches sombres dans l'eau claire</b> : roches, champs d'algues ou herbiers. Le sable apparaît clair.</li><li>La photo a été prise à une marée donnée : comparer avec la carte marine aide à voir ce qui découvre.</li><li>Au large, l'image passe sur une photo satellite moins détaillée.</li></ul>`},
 'Nature des fonds (Shom)':{shom:'NDF_PYR-PNG_WLD_3857_WMTS',title:'Nature des fonds (Shom, cartes 1:50 000)',html:`
  <p>Chaque couleur est un type de fond. Les codes du Shom se lisent lettre par lettre, la première étant le sédiment dominant :</p>
  <table style="width:100%;font-size:13px;border-collapse:collapse"><tbody>
  <tr><td><b>R / Roche</b></td><td>roche : abri pour crabes, petits poissons, bar, lieu, vieille</td></tr>
  <tr><td><b>C</b></td><td>cailloutis (galets, blocs)</td></tr>
  <tr><td><b>G</b></td><td>gravier</td></tr>
  <tr><td><b>S</b> · <b>SF</b></td><td>sable · sable fin : lançons, vers, poissons plats</td></tr>
  <tr><td><b>V</b></td><td>vase : soles, seiches, mulets en estuaire</td></tr>
  <tr><td><b>SG, SV, GV…</b></td><td>mélanges : sable graveleux, sable vaseux, gravier vaseux…</td></tr></tbody></table>
  <p>Le plus intéressant pour la pêche : les <b>limites entre deux couleurs</b>, surtout roche contre sable.</p>`},
 'Relief sous-marin détaillé (Shom, Litto3D)':{shom:'MNT_ATL100m_HOMONIM_PBMA_3857_WMTS',title:'Relief sous-marin détaillé (Shom)',html:`
  <p>Modèle du relief du fond. Les couleurs donnent la profondeur, l'ombrage fait ressortir les reliefs comme sur une carte de montagne.</p>
  <ul><li><b>Couleurs chaudes</b> : petits fonds. <b>Bleus de plus en plus foncés</b> : de plus en plus profond. L'échelle exacte est dans l'image de légende ci-dessous quand le Shom la fournit.</li>
  <li><b>Zones très détaillées</b> (Bretagne, Morbihan, Nouvelle-Aquitaine, Normandie, Pertuis…) : relevés laser Litto3D au mètre près. On y voit les têtes de roche, chenaux et failles.</li>
  <li>Ailleurs, la précision est d'environ 100 m.</li></ul>`},
 'Profondeurs (EMODnet)':{img:'https://ows.emodnet-bathymetry.eu/wms?service=WMS&request=GetLegendGraphic&version=1.1.1&format=image/png&layer=emodnet:mean_multicolour',title:'Profondeurs (EMODnet)',html:'<p>Profondeur moyenne du fond, en dégradé de couleurs (échelle ci-dessous, en mètres). Maille d\'environ 100 m : idéal pour voir les grandes formes (chenaux, plateaux), pas les roches isolées.</p>'},
 'Épaves et obstructions (Shom)':{title:'Épaves et obstructions (Shom)',html:`
  <ul><li><b>Silhouette de coque</b> : épave dont une partie peut être visible ou dangereuse.</li>
  <li><b>Trait barré de petits traits</b> : épave immergée, sans danger pour la navigation de surface.</li>
  <li><b>Cercle pointillé</b> autour : zone de danger ou position approximative.</li>
  <li><b>Chiffre à côté</b> : hauteur d'eau au-dessus de l'épave (en mètres, aux plus basses mers).</li>
  <li><b>« Obstn »</b> : obstruction (ancien ouvrage, roche isolée, objet immergé).</li></ul>
  <p>Touche une épave pour ouvrir sa fiche (nom, naufrage, longueur…).</p>`},
 'Limites de pêche (Shom)':{shom:'LIMITES_PECHE_PYR_PNG_3857',title:'Limites de pêche (Shom)',html:'<p>Lignes et zones liées à la réglementation de la pêche (limites administratives, cantonnements, zones particulières). Avant de pêcher dans une zone délimitée, vérifie la réglementation locale auprès des affaires maritimes.</p>'},
 'Balisage (OpenSeaMap)':{title:'Balisage (OpenSeaMap)',html:`
  ${sw('linear-gradient(#111 50%,#f2c200 50%)','<b>Cardinales</b> (noir et jaune) : un danger est du côté opposé à leur nom. Une cardinale Nord se passe au nord du danger. Souvent sur une roche : bon poste.')}
  ${sw('#d0021b','<b>Latérale rouge</b> : côté bâbord du chenal en entrant au port (Europe).')}
  ${sw('#1a8f3a','<b>Latérale verte</b> : côté tribord du chenal en entrant.')}
  ${sw('linear-gradient(#111 33%,#d0021b 33% 66%,#111 66%)','<b>Danger isolé</b> (noir-rouge) : posée sur un danger entouré d\'eau navigable.')}
  ${sw('linear-gradient(90deg,#d0021b 50%,#fff 50%)','<b>Eaux saines</b> (rouge et blanc) : chenal ou atterrissage.')}
  ${sw('#f2c200','<b>Spéciale</b> (jaune) : zone particulière (pêche, plongée, câbles, travaux).')}
  ${sw('#c0136c','<b>Feux</b> : secteurs colorés (blanc, rouge, vert) visibles la nuit.','dot')}`},
 'Mes spots':{title:'Mes spots et prises',html:`${sw('#c0136c','Épingle magenta : un de tes spots enregistrés','dot')}${sw('#0a5d78','Point bleu : une prise enregistrée hors spot','dot')}${sw('#1a73e8','Point bleu cerclé : ta position','dot')}${sw('#e8730c','Rond orange (vagues) : une chasse que tu as observée','dot')}`}
};
function showLegend(){
  const items=[];
  for(const [k,l] of Object.entries(bases))if(map.hasLayer(l)&&LEGENDS[k])items.push(k);
  for(const [k,l] of Object.entries(overlays))if(map.hasLayer(l)&&LEGENDS[k])items.push(k);
  if(findLayer&&map.hasLayer(findLayer))items.push('_find');
  if(WIND.on)items.unshift('_wind');if(CUR.on)items.unshift('_cur');
  const block=k=>{if(k==='_wind')return `<section style="margin-bottom:16px"><h3 style="margin-top:0">Vent (animé)</h3><p>Les traits se déplacent dans le sens où souffle le vent (prévision Open-Meteo à 10 m). Leur couleur donne la force :</p>${WIND_COL.map(([lim,c],i)=>sw(c,(i?'de '+WIND_COL[i-1][0]+' ':'moins de ')+(lim<999?'à '+lim+' km/h':'et plus')+' · '+bft(lim<999?lim:WIND_COL[i-1][0]+1),'line')).join('')}<p class="sub">Le curseur en haut de la carte fait défiler les 48 prochaines heures. Un vent qui souffle de la mer vers la côte (« vent de mer ») lève de la mousse et pousse la nourriture vers le bord : souvent bon pour le bar du bord, s'il reste maniable.</p></section>`;
    if(k==='_cur')return `<section style="margin-bottom:16px"><h3 style="margin-top:0">Courants (animés)</h3><p>Les traits avancent dans le sens où va le courant (modèle Copernicus avec la marée, maille d'environ 8 km, via Open-Meteo). Couleur selon la vitesse :</p>${CUR_COL.map(([lim,c],i)=>sw(c,(i?'de '+CUR_COL[i-1][0]+' ':'moins de ')+(lim<99?'à '+lim+' nœuds':'nœuds et plus'),'line')).join('')}<p class="sub">Près des côtes, dans les baies et entre les roches, le courant réel peut être bien plus fort que le modèle. Un courant opposé au vent lève une mer courte et hachée.</p></section>`;
    if(k==='_find')return `<section style="margin-bottom:16px"><h3 style="margin-top:0">Spots potentiels (Repérer)</h3>${sw('#c0136c','Pastille numérotée : poste suggéré, classé par note. Touche-la pour voir pourquoi.','dot')}</section>`;
    const L0=LEGENDS[k];return `<section style="margin-bottom:16px"><h3 style="margin-top:0">${esc(L0.title)}</h3>${L0.html}${L0.img||L0.shom?`<img data-leg="${esc(k)}" alt="Légende ${esc(L0.title)}" style="max-width:100%;display:none;margin-top:6px;background:#fff;border-radius:6px;padding:4px">`:''}</section>`};
  openModal(`<div class="row mhead" style="justify-content:space-between"><h2>Légende</h2><button class="btn sm" data-x>Fermer</button></div>
   <p class="sub" style="margin-top:6px">Pour la carte et les couches affichées en ce moment. Active d'autres couches dans le bandeau pour voir leur légende.</p>${items.map(block).join('')}`,{compact:true});
  $('#mcard').dataset.leg='1';
  $('#mcard').querySelectorAll('img[data-leg]').forEach(async im=>{const L0=LEGENDS[im.dataset.leg];const u=L0.img||await shomLegend(L0.shom);if(!u)return;im.onload=()=>{if(im.naturalWidth>4)im.style.display='block'};im.onerror=()=>im.remove();im.src=u});
}
function setBase(n,auto){if(!auto){BASE.user=n;BASE.auto=false}Object.entries(bases).forEach(([k,l])=>{if(k!==n&&map.hasLayer(l))map.removeLayer(l)});if(!map.hasLayer(bases[n]))bases[n].addTo(map);renderBar();if(!auto)setTimeout(checkOffshore,300)}
/* Photo aérienne : au large (aucune terre ni petit fond dans la vue), bascule automatique sur la carte marine, et retour près de la côte */
const BASE={user:'Carte marine (Shom-IGN)',auto:false,t:null,seq:0};
async function checkOffshore(){
  if(BASE.user!=='Photo aérienne (IGN)')return;
  const PH='Photo aérienne (IGN)',MA='Carte marine (Shom-IGN)';
  if(map.getZoom()<11){if(BASE.auto){BASE.auto=false;setBase(PH,true)}return}
  const id=++BASE.seq,b=map.getBounds(),line=(a,c)=>getJSON(`https://rest.emodnet-bathymetry.eu/depth_profile?geom=LINESTRING(${a.lng.toFixed(5)}%20${a.lat.toFixed(5)},${c.lng.toFixed(5)}%20${c.lat.toFixed(5)})`).catch(()=>null);
  const [d1,d2]=await Promise.all([line(b.getSouthWest(),b.getNorthEast()),line(b.getNorthWest(),b.getSouthEast())]);
  if(id!==BASE.seq||BASE.user!==PH||!d1||!d2)return;
  const vals=[...d1,...d2].map(Number).filter(v=>!isNaN(v));if(!vals.length)return;
  const offshore=vals.every(v=>v<=-3);
  if(offshore&&!BASE.auto){BASE.auto=true;setBase(MA,true);toast('Au large : carte marine affichée (pas de photo nette en pleine mer)')}
  else if(!offshore&&BASE.auto){BASE.auto=false;setBase(PH,true);toast('Près de la côte : retour à la photo aérienne')}
}
map.on('moveend',()=>{clearTimeout(BASE.t);BASE.t=setTimeout(checkOffshore,700)});
function toggleOv(n,on){const l=overlays[n],has=map.hasLayer(l);if(on===undefined)on=!has;if(on&&!has)l.addTo(map);if(!on&&has)map.removeLayer(l);renderBar()}
map.on('baselayerchange overlayadd overlayremove',renderBar);
L.DomEvent.disableClickPropagation($('#mapbar'));L.DomEvent.disableScrollPropagation($('#mapbar'));L.DomEvent.disableClickPropagation($('#locbtn'));
function viewAs(v){
  if(!S.pt)return;if(innerWidth<860)document.querySelector('.mapwrap').scrollIntoView({behavior:'smooth',block:'start'});const z=Math.max(map.getZoom(),v==='photo'?17:15);map.setView([S.pt.lat,S.pt.lon],z);
  if(v==='photo'){setBase('Photo aérienne (IGN)')}
  if(v==='marine'){setBase('Carte marine (Shom-IGN)')}
  if(v==='relief'){setBase('Carte marine (Shom-IGN)');toggleOv('Relief sous-marin détaillé (Shom, Litto3D)',true);toggleOv('Profondeurs (EMODnet)',true)}
  if(v==='fonds'){toggleOv('Nature des fonds (Shom)',true)}
}

