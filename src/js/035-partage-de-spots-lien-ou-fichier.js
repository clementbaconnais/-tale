/* ---------- Partage de spots (lien ou fichier) ---------- */
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function spotsLink(list){return location.origin+location.pathname+'#spots='+b64u(JSON.stringify(list.map(s=>({n:s.name,la:+s.lat.toFixed(5),lo:+s.lon.toFixed(5),a:s.access,b:s.bottom,d:s.depth,no:s.notes}))))}
async function shareSpots(list){
  const url=spotsLink(list),title=list.length===1?'Spot « '+list[0].name+' »':list.length+' spots de pêche';
  if(url.length>7000){dl(new Blob([JSON.stringify({app:'etale',v:1,spots:list,catches:[]})],{type:'application/json'}),'etale-spots.json');return toast('Trop de spots pour un lien : fichier téléchargé, à importer dans le carnet')}
  try{if(navigator.share)await navigator.share({title,text:title+' (Étale)',url});else{await navigator.clipboard.writeText(url);toast('Lien copié')}}catch(e){}
}
function readSharedSpots(){
  const m=location.hash.match(/spots=([\w-]+)/);if(!m)return;
  let list;try{list=JSON.parse(ub64u(m[1]))}catch(e){return}
  history.replaceState(null,'',location.pathname+location.search);if(!Array.isArray(list)||!list.length)return;
  openModal(`<div class="mhead"><h2>${list.length>1?list.length+' spots partagés':'Spot partagé'}</h2></div><div class="list">${list.map(s=>`<div class="it" style="grid-template-columns:minmax(0,1fr)"><div><div class="t">${esc(s.n)}</div><div class="sub">${esc(s.a||'')}${s.d?' · '+esc(s.d)+' m':''} · ${posTxt(s.la,s.lo)}</div>${s.no?`<div class="sub">${esc(s.no)}</div>`:''}</div></div>`).join('')}</div>
   <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-x>Ignorer</button><button class="btn pri" id="shAdd">Ajouter à mes spots</button></div>`,{compact:true});
  $('#shAdd').onclick=()=>{list.forEach(s=>{if(!DB.spots.some(x=>Math.abs(x.lat-s.la)<1e-5&&Math.abs(x.lon-s.lo)<1e-5))DB.spots.push({id:uid(),name:String(s.n||'Spot partagé').slice(0,80),lat:+s.la,lon:+s.lo,access:s.a||'Bord',bottom:s.b||'Mixte',depth:s.d||'',notes:String(s.no||'').slice(0,500)})});
    save();drawMarkers();closeModal();const s=list[0];map.setView([s.la,s.lo],13);toast('Spot(s) ajouté(s)')};
}

