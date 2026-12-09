/* ---------- Carnet : image de partage sans le spot ---------- */
const cardCond=k=>[k.tide&&({montant:'Marée montante',descendant:'Marée descendante',haute:'Étale de haute mer',basse:'Étale de basse mer'})[k.tide],k.light&&({aube:'aube',jour:'jour',crepuscule:'crépuscule',nuit:'nuit'})[k.light],k.wind!=null&&'vent '+r0(k.wind)+' km/h '+dirName(k.wdir),k.wave!=null&&'houle '+r1(k.wave)+' m',k.sst!=null&&'eau '+r1(k.sst)+' °C'].filter(Boolean).join(' · ');
async function catchCard(c,showZone){
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  try{await Promise.all(['700 80px "Barlow Semi Condensed"','500 36px Barlow','600 30px Barlow'].map(f=>document.fonts.load(f)))}catch(e){}
  const photo=await idb.get(c.id).catch(()=>null);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a5d78');g.addColorStop(1,'#06303f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const PH=950;
  if(photo){const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=photo});
    if(im){const k=Math.max(W/im.width,PH/im.height),w=im.width*k,h=im.height*k;x.save();x.beginPath();x.rect(0,0,W,PH);x.clip();x.drawImage(im,(W-w)/2,(PH-h)/2,w,h);x.restore();
      const sh=x.createLinearGradient(0,PH-220,0,PH);sh.addColorStop(0,'#06303f00');sh.addColorStop(1,'#06303f');x.fillStyle=sh;x.fillRect(0,PH-220,W,220)}}
  const name=spName(c.species)==='autre'?(c.other||'Prise'):spName(c.species);
  x.fillStyle='#fff';x.font='700 96px "Barlow Semi Condensed",sans-serif';x.fillText(name,60,PH+40);
  x.font='700 64px "Barlow Semi Condensed",sans-serif';x.fillStyle='#ff5aa8';x.fillText([c.size&&r1(+c.size)+' cm',c.weight&&(c.weight>=1000?r1(c.weight/1000)+' kg':r0(+c.weight)+' g')].filter(Boolean).join(' · ')||' ',60,PH+125);
  x.fillStyle='#d8ecf1';x.font='500 36px Barlow,sans-serif';
  const lines=[fDT(c.time)+(c.released?' · relâché':''),[c.tech,c.lure].filter(Boolean).join(' · '),c.cond?cardCond(c.cond):'',showZone&&c.lat!=null?`Secteur ≈ ${r1(Math.abs(c.lat))}° ${c.lat>=0?'N':'S'}, ${r1(Math.abs(c.lon))}° ${c.lon>=0?'E':'O'} (à 10 km près)`:''].filter(Boolean);
  lines.forEach((l,i)=>x.fillText(l.length>52?l.slice(0,51)+'…':l,60,PH+195+i*50));
  x.fillStyle='#ffffffaa';x.font='600 30px Barlow,sans-serif';x.textAlign='right';x.fillText('Étale',W-50,H-40);
  return new Promise(r=>cv.toBlob(r,'image/jpeg',.9));
}
async function shareCatch(c){
  let zone=false,url=null;
  const render=async()=>{const b=await catchCard(c,zone);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const im=$('#shImg');if(im)im.src=url;return b};
  openModal(`<div class="row" style="justify-content:space-between"><h2>Partager la prise</h2><button class="btn sm" data-x>Fermer</button></div>
   <img id="shImg" alt="Aperçu" style="width:100%;border-radius:10px;margin:8px 0;background:var(--soft);min-height:200px">
   <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="shZ" style="width:20px;height:20px;flex:none"><span>Afficher le secteur approximatif (à 10 km près)</span></label>
   <p class="note">Le spot n'apparaît pas : la position exacte et les métadonnées de la photo sont retirées.</p>
   <div class="row" style="justify-content:flex-end"><button class="btn pri" id="shGo">Partager</button></div>`);
  await render();
  $('#shZ').onchange=e=>{zone=e.target.checked;render()};
  $('#shGo').onclick=async()=>{const b=await render(),f=new File([b],'prise-etale.jpg',{type:'image/jpeg'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'Ma prise'});else dl(b,'prise-etale.jpg')}catch(e){}};
}

