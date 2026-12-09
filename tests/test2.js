const C=require('./core.js');
// synthetic coast: land west, shelf 3-6 m then a drop-off to 20 m at col 40, a rocky bump at (30,60)
const R=60,Cn=90,lats=[...Array(R)].map((_,i)=>48.6+i/960),lons=[...Array(Cn)].map((_,j)=>-2.05+j/960);
const z=lats.map((_,r)=>lons.map((_,c)=>{if(c<10)return 5;let d=c<40?3+(c-10)*0.1:c<46?6+(c-40)*2.5:21+(c-46)*0.05;if(Math.hypot(r-30,c-60)<3)d-=6;return -d}));
const g={lats,lons,z,cell:1/960*111320*Math.cos(48.6*Math.PI/180)};
for(const id of ['bar','lieu','sole']){const sp=C.SPECIES.find(s=>s.id===id);const {picks}=C.analyzeGrid(g,sp);console.log(id,picks.length,picks.slice(0,4).map(p=>`c${p.c} ${p.dmin.toFixed(0)}-${p.dmax.toFixed(0)}m s${p.slope.toFixed(1)}% ${p.score}`).join(' | '))}
const bar=C.SPECIES[0];const cs=[...Array(6)].map(()=>({species:'bar',cond:{tide:'descendant',light:'nuit'}}));
const pb=C.personalize(bar,cs);console.log('perso',pb.personal,pb.tide,pb.light);
console.log('perso <5 unchanged',C.personalize(bar,cs.slice(0,3))===bar);
