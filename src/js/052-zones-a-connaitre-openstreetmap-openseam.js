/* ---------- Zones à connaître (OpenStreetMap / OpenSeaMap) : éoliennes, câbles, zones militaires et réglementées, parcs conchylicoles ---------- */
const ZONES={layer:L.layerGroup(),done:new Set(),busy:false};
const ZONES_NAME='Zones à connaître (éoliennes, câbles, zones réglementées)';
overlays[ZONES_NAME]=ZONES.layer;
const ZK={wind:{c:'#6b2fa0',t:'Parc éolien en mer',d:"Règles de navigation et de pêche propres à chaque parc (arrêté de la préfecture maritime) : vérifie avant d'y aller."},
  cable:{c:'#e5591c',t:'Câble ou conduite sous-marine',d:'Mouillage et chalutage interdits ou déconseillés le long du tracé : ne jette pas l\'ancre ici.'},
  mil:{c:'#d0021b',t:'Zone militaire',d:'Accès réglementé, parfois interdit lors des exercices : consulte les avis de la préfecture maritime.'},
  restr:{c:'#c0136c',t:'Zone réglementée',d:'Restrictions particulières (pêche, mouillage ou accès) : vérifie la réglementation locale.'},
  farm:{c:'#2fa36b',t:'Parc conchylicole ou aquacole',d:'Concessions privées : ne pas pêcher ni mouiller dans les parcs, attention aux tables et filières à marée basse.'}};
function zoneKind(t){const st=t['seamark:type']||'';
  if(st==='wind_turbine'||t['generator:source']==='wind'||t['plant:source']==='wind')return 'wind';
  if(/cable_submarine|pipeline_submarine|cable_area|pipeline_area/.test(st))return 'cable';
  if(st==='military_area'||t.military||t.landuse==='military')return 'mil';
  if(st==='restricted_area')return 'restr';
  if(st==='marine_farm'||t.landuse==='aquaculture')return 'farm';return null}
async function zonesLoad(){
  if(!map.hasLayer(ZONES.layer)||map.getZoom()<9||ZONES.busy)return;
  const b=map.getBounds(),z=.25,keys=[];
  for(let la=Math.floor(b.getSouth()/z)*z;la<b.getNorth();la+=z)for(let lo=Math.floor(b.getWest()/z)*z;lo<b.getEast();lo+=z){const k=la.toFixed(2)+','+lo.toFixed(2);if(!ZONES.done.has(k))keys.push([k,la,lo])}
  if(!keys.length||keys.length>16)return;
  ZONES.busy=true;
  const s=Math.min(...keys.map(x=>x[1])),w=Math.min(...keys.map(x=>x[2])),n=Math.max(...keys.map(x=>x[1]))+z,e=Math.max(...keys.map(x=>x[2]))+z,bb=`${s.toFixed(2)},${w.toFixed(2)},${n.toFixed(2)},${e.toFixed(2)}`;
  const q=`[out:json][timeout:25];(nwr["seamark:type"~"^(wind_turbine|cable_submarine|pipeline_submarine|cable_area|pipeline_area|military_area|restricted_area|marine_farm)$"](${bb});nwr["generator:source"="wind"]["generator:place"="offshore"](${bb});nwr["plant:source"="wind"]["plant:output:electricity"](${bb});way["landuse"="aquaculture"](${bb}););out geom 1500;`;
  try{const r=await fetch(OVP,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});if(!r.ok)throw 0;const j=await r.json();
    keys.forEach(k=>ZONES.done.add(k[0]));
    for(const el of j.elements||[]){const t=el.tags||{},k=zoneKind(t);if(!k)continue;const Z=ZK[k],nm=t.name||t['seamark:name']||'';
      const pop=`<b>${esc(Z.t)}</b>${nm?'<br>'+esc(nm):''}<p class="sub" style="margin:4px 0 0">${esc(Z.d)}</p><p class="note" style="margin:4px 0 0">Source : OpenStreetMap / OpenSeaMap, à vérifier sur la carte officielle.</p>`;
      if(el.type==='node'){if(k==='wind')L.circleMarker([el.lat,el.lon],{radius:3.5,color:Z.c,weight:1.5,fillOpacity:.8}).bindPopup(pop).addTo(ZONES.layer);continue}
      const gs=el.type==='way'?[el.geometry]:(el.members||[]).filter(m=>m.geometry).map(m=>m.geometry);
      for(const gm of gs){if(!gm||gm.length<2)continue;const ll=gm.map(p=>[p.lat,p.lon]),closed=ll.length>3&&ll[0][0]===ll[ll.length-1][0]&&ll[0][1]===ll[ll.length-1][1];
        (closed&&k!=='cable'?L.polygon(ll,{color:Z.c,weight:1.6,fillOpacity:.12,dashArray:'6 4'}):L.polyline(ll,{color:Z.c,weight:2.2,dashArray:k==='cable'?'8 5':null})).bindPopup(pop).addTo(ZONES.layer)}}
  }catch(err){toast('Zones indisponibles pour le moment')}
  ZONES.busy=false;
}
map.on('moveend',()=>{clearTimeout(ZONES.t);ZONES.t=setTimeout(zonesLoad,400)});
ZONES.layer.on('add',()=>setTimeout(zonesLoad,0));

LAYER_INFO[SST_NAME]='Température (satellite)';LAYER_INFO[ZSD_NAME]='Eau claire / trouble';LAYER_INFO[RELO_NAME]='Relief ombré + isobathes';LAYER_INFO[ZONES_NAME]='Zones à connaître';
Object.assign(LEGENDS,{
  [SST_NAME]:{title:SST_NAME,html:`<p>Température mesurée par satellite (analyse quotidienne Ifremer, maille de 2 km). Les couleurs sont resserrées sur ±2,5 °C autour de l'eau du point choisi : <b>violet</b> = plus froid, <b>jaune</b> = plus chaud.</p><p>Cherche les <b>fronts</b>, ces limites nettes entre deux couleurs : bars, maquereaux, bonites et thons les longent souvent pour chasser.</p>`},
  [ZSD_NAME]:{title:ZSD_NAME,html:`<p>Profondeur à laquelle on voit encore un disque blanc dans l'eau (disque de Secchi), mesurée par satellite : <b>bleu foncé</b> = eau trouble (moins de 1 m), <b>vert-jaune</b> = eau claire (10 m et plus).</p><p>Eau trouble : leurres voyants, vibrants, sonores ou appâts odorants. Eau claire : couleurs naturelles, bas de ligne fin, pêche plus discrète. Les zones vides sont masquées par les nuages ce jour-là : essaie un autre jour dans le bandeau.</p>`},
  [RELO_NAME]:{title:RELO_NAME,html:`<p>Le fond éclairé du nord-ouest, relief exagéré : les tombants, têtes de roche et chenaux ressortent en ombre et lumière. Les traits sont les isobathes (lignes d'égale profondeur) : 2 m en pointillés, puis 5, 10, 15, 20, 30, 40, 50, 75 et 100 m. Touche une ligne pour sa profondeur.</p><p class="sub">Calculé sur le relief EMODnet (maille d'environ 100 m), visible à partir du zoom 10. Ne pas utiliser pour la navigation.</p>`},
  [ZONES_NAME]:{title:ZONES_NAME,html:Object.values(ZK).map(z=>`<div class="row" style="gap:8px;margin:4px 0"><span style="width:18px;height:4px;background:${z.c};flex:none"></span><span><b>${z.t}</b> · ${z.d}</span></div>`).join('')+'<p class="sub">Données OpenStreetMap / OpenSeaMap, sans garantie d\'être complètes. Visible à partir du zoom 9.</p>'}
});

