const C=require('./core.js');
const R=60,Cn=70,lats=[...Array(R)].map((_,i)=>47.20+i*0.0009),lons=[...Array(Cn)].map((_,j)=>-2.40+j*0.0013);
const z=lats.map((_,r)=>lons.map((_,c)=>{if(c<6)return 4;let d=c<35?2+(c-6)*0.25:c<40?9+(c-35)*2.5:22;if(Math.hypot(r-40,c-50)<2.5)d=8;return -d}));
const sub=lats.map((_,r)=>lons.map((_,c)=>c<6?null:c<25?'sable':(c<45?'roche':'sable')));
const ctx={grid:{lats,lons,z,cell:0.0013*111320*Math.cos(47.2*Math.PI/180),sub},
 wrecks:[{lat:lats[20],lon:lons[55],kind:'wrecks',name:'MONT TEST',type:'Bateau à vapeur',len:50,depth:14,prec:10}],
 beacons:[{lat:lats[10],lon:lons[30],name:'La Basse Test',type:'Balise cardinale'}],
 topo:[{lat:lats[40],lon:lons[50],name:'Plateau de la Banche'},{lat:lats[5],lon:lons[10],name:'Plage du Bourg'}]};
for(const id of ['bar','lieu','sole']){const sp=C.SPECIES.find(s=>s.id===id);const out=C.suggest(ctx,sp);
 console.log('\n'+id, out.length);out.slice(0,5).forEach(x=>console.log(' ',x.score,x.main,x.kinds.join('+'),x.name||'',x.depth&&x.depth.toFixed(0)+'m',x.sub))}
const o=C.suggest(ctx,C.SPECIES[0])[0];console.log('\nreasons:',o.reasons);
