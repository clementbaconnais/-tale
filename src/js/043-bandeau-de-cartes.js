/* ---------- Bandeau de cartes ---------- */
const BAR=[['base','Carte marine','Carte marine (Shom-IGN)'],['base','Plan','Plan (IGN)'],['base','Photo aérienne','Photo aérienne (IGN)'],['sep'],
 ['wind','Vent','Vent'],['ov','Fonds','Nature des fonds (Shom)'],['ov','Relief','Relief sous-marin détaillé (Shom, Litto3D)'],['ov','Profondeurs','Profondeurs (EMODnet)'],['ov','Épaves','Épaves et obstructions (Shom)'],['ov','Noms','Noms des lieux (OSM)'],['ov','Limites pêche','Limites de pêche (Shom)'],['ov','Balisage','Balisage (OpenSeaMap)']];
function renderBar(){
  const nOv=Object.entries(overlays).filter(([k,l])=>!/^Mes /.test(k)&&map.hasLayer(l)).length;
  $('#mapbar').innerHTML=`<button class="mchip" id="laybtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" style="vertical-align:-3px;margin-right:4px"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>Couches${nOv?' · '+nOv:''}</button><button class="mchip ${WIND.on?'on':''}" id="windchip" aria-pressed="${WIND.on}">Vent</button><button class="mchip ${CUR.on?'on':''}" id="curchip" aria-pressed="${CUR.on}">Courant</button><button class="mchip legi" id="legbtn" title="Légende" aria-label="Légende"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg></button>`;
  $('#laybtn').onclick=ev=>{ev.stopPropagation();showLayers()};$('#windchip').onclick=ev=>{ev.stopPropagation();toggleWind()};$('#curchip').onclick=ev=>{ev.stopPropagation();toggleCur()};
  $('#legbtn').onclick=ev=>{ev.stopPropagation();showLegend()};
  if($('#modal').classList.contains('on')&&$('#mcard').dataset.leg)showLegend();
  if($('#modal').classList.contains('on')&&$('#mcard').dataset.lay)showLayers();
}
function renderBarOld(){
  $('#mapbar').innerHTML='<button class="mchip" id="legbtn" style="border-color:var(--mag);color:var(--mag)">Légende</button>'+BAR.map((b,i)=>b[0]==='sep'?'<span class="mchip sep"></span>':b[0]==='wind'?`<button class="mchip ${WIND.on?'on':''}" data-i="${i}" aria-pressed="${WIND.on}">Vent</button>`:`<button class="mchip ${b[0]==='base'?'base':''} ${map.hasLayer(b[0]==='base'?bases[b[2]]:overlays[b[2]])?'on':''}" data-i="${i}" aria-pressed="${map.hasLayer(b[0]==='base'?bases[b[2]]:overlays[b[2]])}">${b[1]}</button>`).join('');
  $('#mapbar').querySelectorAll('[data-i]').forEach(x=>x.onclick=ev=>{ev.stopPropagation();const b=BAR[+x.dataset.i];b[0]==='wind'?toggleWind():b[0]==='base'?setBase(b[2]):toggleOv(b[2])});
  $('#legbtn').onclick=ev=>{ev.stopPropagation();showLegend()};
  if($('#modal').classList.contains('on')&&$('#mcard').dataset.leg)showLegend();
}

