/* ---------- Sélecteur de couches avec vignettes ---------- */
function tileURL(layer,x,y,z){
  let l=layer;if(l.getLayers){const ls=l.getLayers().filter(q=>q._url||q.wmsParams);l=ls[ls.length-1]||ls[0]}if(!l)return null;
  if(l.wmsParams){const n=2**z,R=6378137*Math.PI,x0=-R+2*R*x/n,x1=-R+2*R*(x+1)/n,y1=R-2*R*y/n,y0=R-2*R*(y+1)/n;
    return l._url+L.Util.getParamString({...l.wmsParams,width:256,height:256,srs:'EPSG:3857',bbox:[x0,y0,x1,y1].join(',')})}
  if(!l._url)return null;return L.Util.template(l._url,{...l.options,x,y,z,s:'a',r:''});
}
const LAYER_INFO={'Carte marine (Shom-IGN)':'Carte marine','Plan (IGN)':'Plan','Photo aérienne (IGN)':'Photo aérienne','Nature des fonds (Shom)':'Nature des fonds','Relief sous-marin détaillé (Shom, Litto3D)':'Relief sous-marin','Profondeurs (EMODnet)':'Profondeurs','Épaves et obstructions (Shom)':'Épaves','Limites de pêche (Shom)':'Limites de pêche','Aires marines protégées (OFB)':'Aires protégées','Balisage (OpenSeaMap)':'Balisage','Noms des lieux (OSM)':'Noms des lieux'};
function showLayers(){
  const c=map.getCenter(),z=Math.max(9,Math.min(14,map.getZoom())),[x,y]=(()=>{const n=2**z,r=c.lat*Math.PI/180;return [Math.floor((c.lng+180)/360*n),Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)]})();
  const baseImg=tileURL(bases['Carte marine (Shom-IGN)'],x,y,z);
  const card=(k,isBase)=>{const on=isBase&&BASE.auto?k===BASE.user:map.hasLayer(isBase?bases[k]:overlays[k]);const u=tileURL(isBase?bases[k]:overlays[k],x,y,z);
    return `<button class="lcard" data-lk="${esc(k)}" data-base="${isBase?1:0}" aria-pressed="${on}"><div class="lthumb">${!isBase&&baseImg?`<img src="${esc(baseImg)}" alt="" loading="lazy" style="opacity:.55">`:''}${u?`<img src="${esc(u)}" alt="" loading="lazy" onerror="this.remove()">`:''}<span class="chk">✓</span></div>${esc(LAYER_INFO[k]||k)}</button>`};
  openModal(`<div class="row" style="justify-content:space-between"><h2>Couches</h2><button class="btn sm" data-x>Fermer</button></div>
   ${presetsHTML()}
   <div class="lsec">Fond de carte</div><div class="lgrid">${Object.keys(bases).map(k=>card(k,true)).join('')}</div>
   <div class="lsec">Informations à superposer</div><div class="lgrid">${Object.keys(overlays).filter(k=>!/^Mes /.test(k)).map(k=>card(k,false)).join('')}</div>
   ${BASE.auto?'<p class="alert" style="background:var(--sea2);color:var(--sea)">Photo aérienne choisie : la carte marine est affichée automatiquement au large, la photo revient près de la côte.</p>':''}<p class="note">Les vignettes montrent la zone affichée. Touche « Légende » sur la carte pour comprendre les couleurs et symboles.</p>`);
  $('#mcard').dataset.lay='1';
  $('#mcard').querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{const k=b.dataset.lk;b.dataset.base==='1'?setBase(k):toggleOv(k);lsSet('etale.preset',null)});
  $('#mcard').querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{applyPreset(b.dataset.pre);showLayers()});
}

