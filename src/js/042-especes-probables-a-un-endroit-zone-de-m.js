/* ---------- Espèces probables à un endroit : zone de mer, observations GBIF, profondeur, mes prises ---------- */
const SEA_ZONES=['Manche – mer du Nord','Bretagne – Atlantique nord','Golfe de Gascogne','Méditerranée'];
/* présence habituelle par zone (0 absent, 1 courant) : [Manche, Bretagne-Atlantique nord, Gascogne, Méditerranée] */
const SP_ZONE={bar:[1,1,1,.8],lieu:[1,1,.6,0],maquereau:[1,1,1,.6],dorade:[.5,.9,1,1],sole:[.9,.9,.9,.6],plie:[1,.6,.2,0],mulet:[1,1,1,1],seiche:[1,1,1,.8],encornet:[.9,1,.9,.8],
  griset:[.9,1,.9,.5],sar:[.2,.6,.9,1],vieille:[.9,1,.7,.2],congre:[1,1,1,.7],lieunoir:[.7,.5,.1,0],chinchard:[.9,.9,.9,.8],merlan:[1,.7,.3,.1],tacaud:[1,1,.8,.2],grondin:[.8,.8,.8,.7],
  turbot:[.9,.7,.5,.3],barbue:[.8,.7,.5,.3],raie:[.9,.9,.7,.4],rouget:[.7,.8,.8,1],orphie:[.9,.9,.8,.6],thon:[.3,.6,.8,.9],bonite:[.1,.4,.7,.9],pageot:[.2,.6,.8,1],
  denti:[0,0,.1,.8],liche:[0,0,.4,.9],seriole:[0,0,.2,.8],poulpe:[.3,.7,.8,1],mostelle:[0,0,.1,.7],pagre:[0,.1,.4,.8],maigre:[.1,.4,.8,.2],julienne:[.5,.8,.5,.2]};
function seaZone(lat,lon){if(lat<44.6&&lon>-.5)return 3;if(lat>=48.6&&lon>-4.8)return 0;if(lat>=46.3)return 1;return 2}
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
  const cached=lsGet('etale.gbif.'+key,null);if(cached&&Date.now()-cached.at<30*864e5){GB.cells.set(key,cached.c);return cached.c}
  await gbifKeys();const ks=SPECIES.map(s=>GB.keys[s.id]).filter(Boolean);if(!ks.length)throw new Error('gbif');
  const u=`https://api.gbif.org/v1/occurrence/search?decimalLatitude=${(la-.25).toFixed(2)},${(la+.25).toFixed(2)}&decimalLongitude=${(lo-.35).toFixed(2)},${(lo+.35).toFixed(2)}&year=1990,2100&limit=0&facet=speciesKey&facet=genusKey&facetLimit=200&`+ks.map(k=>'taxonKey='+k.k).join('&');
  const j=await getJSON(u),by={};(j.facets||[]).forEach(f=>f.counts.forEach(c=>{by[f.field+':'+c.name]=c.count}));
  const c={};SPECIES.forEach(s=>{const k=GB.keys[s.id];if(k)c[s.id]=by[(k.g?'GENUS_KEY':'SPECIES_KEY')+':'+k.k]||0});
  GB.cells.set(key,c);lsSet('etale.gbif.'+key,{at:Date.now(),c});return c;
}
/* pertinence locale 0–1 d'une espèce au point sélectionné */
function spLocal(sp){
  if(!S.pt)return {r:1};
  const z=seaZone(S.pt.lat,S.pt.lon),prior=(SP_ZONE[sp.id]||[.5,.5,.5,.5])[z],g=S.gbif?(S.gbif[sp.id]??null):null;
  let pres=prior;
  if(g!=null){const gf=g>=20?1:g>=5?.8:g>=1?.55:0;pres=prior===0?(g>=5?.5:0):Math.max(prior*(g===0?.6:.9),gf)}
  const d=S.depth!=null?S.depth:(S.shore?2:null);let df=1;
  if(d!=null){const [a,b]=sp.depth;df=d>=a*.6&&d<=b*1.4?1:d<a?Math.max(.25,d/a):Math.max(.25,b/d)}
  const mine=(DB.catches||[]).some(c=>c.species===sp.id&&c.lat!=null&&hav({lat:c.lat,lng:c.lon},{lat:S.pt.lat,lng:S.pt.lon})<15000);
  return {r:mine?1:pres*df,prior,g,df,mine,z};
}
const SP_MIN=.35;
function localSpecies(){const tg=x=>typeof isTarget==='function'&&isTarget(x.sp.id)&&x.L.r>=SP_MIN;return SPECIES.map(sp=>({sp,L:spLocal(sp)})).sort((a,b)=>(tg(b)-tg(a))||(b.L.r-a.L.r))}
function localNote(){
  if(!S.pt)return '';const z=seaZone(S.pt.lat,S.pt.lon),n=SPECIES.filter(s=>spLocal(s).r>=SP_MIN).length;
  return `<p class="sub" style="margin:2px 0 4px">${n} espèces probables ici · ${SEA_ZONES[z]}${S.gbif?' · observations GBIF à ~25 km':S.gbif===null?' · observations indisponibles':' · <span class="spin" style="width:10px;height:10px"></span>'}${S.depth!=null?' · '+r0(S.depth)+' m de fond':''}${S.showAllSp?'':` · <a href="#" id="spAll">voir les ${SPECIES.length-n} autres</a>`}</p>`;
}

