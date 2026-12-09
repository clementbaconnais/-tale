/* ---------- Espèces probables à un endroit : zone de mer, observations GBIF, profondeur, mes prises ---------- */
const SEA_ZONES=['Manche – mer du Nord','Bretagne – Atlantique nord','Golfe de Gascogne','Méditerranée','Bretagne sud – Pays de la Loire'];
/* Bretagne sud – Pays de la Loire (Lorient → Vendée) : baies sableuses, eaux plus chaudes, peu de poissons de fond du nord */
const SP_SUDBZH={tacaud:.45,merlan:.3,lieunoir:.15,julienne:.3,lieu:.8,plie:.8,sole:1,mulet:1,dorade:1,griset:1,sar:.8,maigre:.6,seiche:1,bar:1,encornet:.9};
/* présence habituelle par zone (0 absent, 1 courant) : [Manche, Bretagne-Atlantique nord, Gascogne, Méditerranée] */
const SP_ZONE={bar:[1,1,1,.8],lieu:[1,1,.6,0],maquereau:[1,1,1,.6],dorade:[.5,.9,1,1],sole:[.9,.9,.9,.6],plie:[1,.8,.3,0],mulet:[1,1,1,1],seiche:[1,1,1,.8],encornet:[.9,1,.9,.8],
  griset:[.9,1,.9,.5],sar:[.2,.6,.9,1],vieille:[.9,1,.7,.2],congre:[1,1,1,.7],lieunoir:[.7,.5,.1,0],chinchard:[.9,.9,.9,.8],merlan:[1,.7,.3,.1],tacaud:[1,1,.8,.2],grondin:[.8,.8,.8,.7],
  turbot:[.9,.7,.5,.3],barbue:[.8,.7,.5,.3],raie:[.9,.9,.7,.4],rouget:[.7,.8,.8,1],orphie:[.9,.9,.8,.6],thon:[.3,.6,.8,.9],bonite:[.1,.4,.7,.9],pageot:[.2,.6,.8,1],
  denti:[0,0,.1,.8],liche:[0,0,.4,.9],seriole:[0,0,.2,.8],poulpe:[.3,.7,.8,1],mostelle:[0,0,.1,.7],pagre:[0,.1,.4,.8],maigre:[.1,.4,.8,.2],julienne:[.5,.8,.5,.2]};
function seaZone(lat,lon){if(lat<44.6&&lon>-.5)return 3;if(lat>=46.3&&lat<47.85&&lon>-4.4&&lon<-1)return 4;if(lat>=48.6&&lon>-4.8)return 0;if(lat>=46.3)return 1;return 2}
/* GBIF : nombre d'observations de chaque espèce dans un carré d'environ 50 km autour du point (depuis 1990) */
const GB={keys:lsGet('etale.gbifk',{}),cells:new Map()};
const gbLatin=s=>s.latin.replace(/\s*spp\.?/,'').split(' / ')[0].trim();
async function gbifKeys(){
  const miss=SPECIES.filter(s=>GB.keys[s.id]===undefined);
  await Promise.all(miss.map(async s=>{try{const j=await getJSON('https://api.gbif.org/v1/species/match?name='+encodeURIComponent(gbLatin(s)));
    GB.keys[s.id]=j&&j.usageKey?{k:j.speciesKey||j.usageKey,g:j.rank==='GENUS'?1:0}:null}catch(e){}}));
  lsSet('etale.gbifk',GB.keys);
}
async function gbifCounts(lat,lon){
  const la=Math.round(lat*4)/4,lo=Math.round(lon*4)/4,key=la+','+lo;if(GB.cells.has(key))return GB.cells.get(key);
  const cached=lsGet('etale.gbif2.'+key,null);if(cached&&Date.now()-cached.at<30*864e5){GB.cells.set(key,cached.c);return cached.c}
  await gbifKeys();const ks=SPECIES.map(s=>GB.keys[s.id]).filter(Boolean);if(!ks.length)throw new Error('gbif');
  const u=`https://api.gbif.org/v1/occurrence/search?decimalLatitude=${(la-.25).toFixed(2)},${(la+.25).toFixed(2)}&decimalLongitude=${(lo-.35).toFixed(2)},${(lo+.35).toFixed(2)}&year=1990,2100&basisOfRecord=HUMAN_OBSERVATION&limit=0&facet=speciesKey&facet=genusKey&facetLimit=200&`+ks.map(k=>'taxonKey='+k.k).join('&');
  const j=await getJSON(u),by={};(j.facets||[]).forEach(f=>f.counts.forEach(c=>{by[f.field+':'+c.name]=c.count}));
  const c={};SPECIES.forEach(s=>{const k=GB.keys[s.id];if(k)c[s.id]=by[(k.g?'GENUS_KEY':'SPECIES_KEY')+':'+k.k]||0});
  GB.cells.set(key,c);lsSet('etale.gbif2.'+key,{at:Date.now(),c});return c;
}
/* fréquence dans les prises de pêche de loisir en France (0–1) : un poisson courant dans l'eau n'est pas forcément souvent pris */
const SP_REC={bar:1,maquereau:1,mulet:.8,dorade:.8,griset:.75,lieu:.75,seiche:.7,sar:.6,chinchard:.55,sole:.5,vieille:.5,encornet:.45,orphie:.45,plie:.4,congre:.4,pageot:.4,lieunoir:.4,tacaud:.3,rouget:.35,liche:.35,merlan:.25,grondin:.3,raie:.3,turbot:.3,poulpe:.3,denti:.3,bonite:.25,barbue:.2,thon:.2,seriole:.2,mostelle:.2,pagre:.2,maigre:.2,julienne:.15};
/* accessibilité [du bord, en bateau] */
const SP_ACC={bar:[1,1],maquereau:[.7,1],mulet:[1,.6],dorade:[.8,1],griset:[.6,1],lieu:[.4,1],seiche:[.7,1],sole:[.9,.6],plie:[.85,.7],encornet:[.6,1],vieille:[.8,.9],congre:[.6,.9],chinchard:[.6,1],merlan:[.2,.9],tacaud:[.25,1],grondin:[.2,.9],raie:[.4,.9],turbot:[.5,.9],barbue:[.4,.9],rouget:[.5,.8],orphie:[.8,.8],thon:[0,1],bonite:[.1,1],pageot:[.4,1],sar:[.9,.8],denti:[.1,1],liche:[.4,1],seriole:[.1,1],poulpe:[.5,.9],mostelle:[.3,.9],pagre:[.1,1],maigre:[.4,1],lieunoir:[.3,1],julienne:[0,1]};
const SP_FB_WORD=['Jamais','Parfois','Souvent'];
/* avis du pêcheur pour une espèce dans un rayon de 8 km : 0 jamais, 1 parfois, 2 souvent */
function spFeedback(id,lat=S.pt&&S.pt.lat,lon=S.pt&&S.pt.lon){if(lat==null)return null;let best=null,bd=8000;
  for(const f of DB.spFb||[]){if(f.sp!==id)continue;const d=hav({lat,lng:lon},{lat:f.lat,lng:f.lon});if(d<bd){bd=d;best=f}}return best}
function setSpFeedback(id,v){DB.spFb=DB.spFb||[];const cur=spFeedback(id);
  if(cur&&hav({lat:S.pt.lat,lng:S.pt.lon},{lat:cur.lat,lng:cur.lon})<2000){if(cur.v===v)DB.spFb=DB.spFb.filter(f=>f!==cur);else{cur.v=v;cur.at=Date.now()}}
  else DB.spFb.push({sp:id,lat:+S.pt.lat.toFixed(4),lon:+S.pt.lon.toFixed(4),v,at:Date.now()});save()}
const fromShore=()=>!!S.shore||(S.depth!=null&&S.depth<4);
/* pertinence locale 0–1 : y a-t-il des chances réelles d'en prendre ici ? */
function spLocal(sp){
  if(!S.pt)return {r:1};
  const z=seaZone(S.pt.lat,S.pt.lon),prior=z===4?(SP_SUDBZH[sp.id]??(SP_ZONE[sp.id]||[.5,.5])[1]):(SP_ZONE[sp.id]||[.5,.5,.5,.5])[z],g=S.gbif?(S.gbif[sp.id]??null):null;
  let pres=prior;
  if(g!=null){const gf=g>=10?1:g>=3?.8:g>=1?.6:0;pres=prior===0?(g>=3?.4:0):Math.max(prior*(g===0?.75:.95),gf*Math.max(prior,.5))}
  const d=S.depth!=null?S.depth:(S.shore?2:null);let df=1;
  if(d!=null){const [a,b]=sp.depth;df=d>=a*.6&&d<=b*1.4?1:d<a?Math.max(.25,d/a):Math.max(.25,b/d)}
  const shore=fromShore(),acc=(SP_ACC[sp.id]||[.5,.9])[shore?0:1],rec=Math.pow(SP_REC[sp.id]??.3,.6);
  const hb=S.sub&&sp.hab[S.sub]!=null?.55+.45*sp.hab[S.sub]:1;
  let r=pres*rec*acc*hb*df;
  const mine=(DB.catches||[]).some(c=>c.species===sp.id&&c.lat!=null&&hav({lat:c.lat,lng:c.lon},{lat:S.pt.lat,lng:S.pt.lon})<15000);
  if(mine)r=Math.max(r,.85);
  const fb=spFeedback(sp.id);if(fb)r=fb.v===0?r*.08:fb.v===1?Math.max(r,.5):Math.max(r,.95);
  return {r,prior,g,df,mine,z,shore,acc,rec,hb,fb:fb?fb.v:null};
}
/* chances de prise (0–100) = conditions du moment × présence réelle ici */
function spChance(sp,s,L0=spLocal(sp)){return Math.round(Math.max(0,Math.min(100,s*Math.pow(Math.min(1,L0.r/.7),1.1)*1.15)))}
/* espèces du coin (présence forte) avant les espèces seulement possibles */
const spTier=r=>r>=.55?2:r>=SP_MIN?1:0;
const CHANCE=[[60,'Très bonnes','var(--mag)'],[45,'Bonnes','var(--sea)'],[30,'Moyennes','#b78a00'],[15,'Faibles','#8fa3aa'],[0,'Très faibles','#b8c4c8']];
const chanceQ=c=>CHANCE.find(q=>c>=q[0]);
const SP_MIN=.25;
function localSpecies(){const tg=x=>typeof isTarget==='function'&&isTarget(x.sp.id)&&x.L.r>=SP_MIN;return SPECIES.map(sp=>({sp,L:spLocal(sp)})).sort((a,b)=>(tg(b)-tg(a))||(b.L.r-a.L.r))}
function localNote(){
  if(!S.pt)return '';const z=seaZone(S.pt.lat,S.pt.lon),n=SPECIES.filter(s=>spLocal(s).r>=SP_MIN).length;
  return `<p class="sub" style="margin:2px 0 4px">${n} espèces probables ici ${fromShore()?'(du bord)':'(en bateau)'} · ${SEA_ZONES[z]}${S.gbif?' · observations de pêcheurs et plongeurs (GBIF) à ~25 km':S.gbif===null?' · observations indisponibles':' · <span class="spin" style="width:10px;height:10px"></span>'}${S.depth!=null?' · '+r0(S.depth)+' m de fond':''}${S.showAllSp?'':` · <a href="#" id="spAll">voir les ${SPECIES.length-n} autres</a>`}</p><p class="sub" style="margin:0 0 4px">Chances = conditions du moment × présence réelle ici. Tu connais le coin ? Corrige une espèce dans Prévisions.</p>`;
}

