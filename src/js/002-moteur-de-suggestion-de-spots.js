/* ---------- Moteur de suggestion de spots ----------
   ctx = {grid:{lats,lons,z,cell,sub}, wrecks:[{lat,lon,kind,name,type,len,depth}], beacons:[{lat,lon,name,type}], topo:[{lat,lon,name}]} */
const STRUCT_W={
  cassure:{epave:1,obstruction:.85,hautfond:1,cassure:.9,lisiere:.9,danger:.8,topo:.75,plat:.35},
  plat:{epave:.55,obstruction:.45,hautfond:.5,cassure:.55,lisiere:.85,danger:.4,topo:.5,plat:1},
  any:{epave:.9,obstruction:.75,hautfond:.9,cassure:.9,lisiere:.8,danger:.7,topo:.7,plat:.6}};
function suggest(ctx,sp){
  const g=ctx.grid,cands=[];if(!g)return [];
  const {lats,lons,z,cell,sub}=g,R=lats.length,C=lons.length;
  const idx=(lat,lon)=>[Math.max(0,Math.min(R-1,Math.round((lat-lats[0])/((lats[R-1]-lats[0])/(R-1)||1)))),Math.max(0,Math.min(C-1,Math.round((lon-lons[0])/((lons[C-1]-lons[0])/(C-1)||1))))];
  const dep=(r,c)=>{const v=z[r]&&z[r][c];return v==null||v>=0?null:-v};
  const slopeAt=(r,c)=>{if(r<1||c<1||r>R-2||c>C-2)return 0;const a=[z[r][c-1],z[r][c+1],z[r-1][c],z[r+1][c]];if(a.some(x=>x==null))return 0;const w=a.map(x=>Math.min(0,x));return Math.hypot((w[1]-w[0])/(2*cell),(w[3]-w[2])/(2*cell))*100};
  const add=(r,c,kind,strength,label,extra={})=>cands.push({lat:extra.lat??lats[r],lon:extra.lon??lons[c],r,c,kind,strength:clamp(strength),label,...extra});
  // 1. épaves et obstructions
  for(const w of ctx.wrecks||[]){const [r,c]=idx(w.lat,w.lon);if(w.lat<lats[0]||w.lat>lats[R-1]||w.lon<lons[0]||w.lon>lons[C-1])continue;
    const d=dep(r,c);const what=w.kind==='obstrn'?'Obstruction':'Épave'+(w.name?' « '+w.name+' »':'');
    const info=[w.type,w.len?w.len+' m':null,w.depth!=null?'à '+Math.round(w.depth*10)/10+' m sous la surface':null].filter(Boolean).join(', ');
    add(r,c,w.kind==='obstrn'?'obstruction':'epave',w.prec>=500?.6:1,`${what}${info?' ('+info+')':''} : récif artificiel qui abrite crabes, petits poissons et prédateurs.${w.prec>=500?' Position approximative (± '+Math.round(w.prec)+' m).':''}`,{lat:w.lat,lon:w.lon,name:w.name||null,depthOverride:w.depth!=null&&d==null?w.depth:null})}
  // 2. hauts-fonds et 3. cassures (sur la grille)
  const pin=[],drop=[];
  for(let r=3;r<R-3;r++)for(let c=3;c<C-3;c++){const d=dep(r,c);if(d==null)continue;
    let ring=[],ok=true,minIn=d;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const k=Math.max(Math.abs(i),Math.abs(j));const v=dep(r+i,c+j);if(v==null){ok=false;continue}if(k<=1)minIn=Math.min(minIn,v);if(k===3)ring.push(v)}
    if(ok&&d<=minIn){const m=ring.reduce((a,b)=>a+b,0)/ring.length;if(m-d>=2)pin.push([m-d,r,c,m])}
    const sl=slopeAt(r,c);if(sl>=4)drop.push([sl,r,c])}
  const nms=(arr,rad,max)=>{arr.sort((a,b)=>b[0]-a[0]);const out=[];for(const x of arr){if(out.length>=max)break;if(out.some(o=>Math.hypot(o[1]-x[1],o[2]-x[2])<rad))continue;out.push(x)}return out};
  for(const [h,r,c,m] of nms(pin,5,10))add(r,c,'hautfond',h/6,`Haut-fond : remonte à ${Math.round(dep(r,c))} m au milieu de fonds de ${Math.round(m)} m. Le courant s'y accélère et concentre les proies.`);
  for(const [sl,r,c] of nms(drop,5,10)){let lo=Infinity,hi=-Infinity;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const v=dep(r+i,c+j);if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}}
    add(r,c,'cassure',sl/10,`Cassure : pente de ${Math.round(sl)} % (de ${Math.round(lo)} à ${Math.round(hi)} m). Les prédateurs chassent le long du tombant.`)}
  // 4. lisières roche / sédiment et 5. plateaux sableux
  if(sub){const lis=[],flat=[];
    for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){const k=sub[r][c],d=dep(r,c);if(!k||d==null)continue;
      const hard=k==='roche'||k==='grossier';let other=false;for(let i=-1;i<=1&&!other;i++)for(let j=-1;j<=1;j++){const n=sub[r+i]&&sub[r+i][c+j];if(n&&((n==='roche'||n==='grossier')!==hard)&&(k==='roche'||n==='roche')){other=true;break}}
      if(other)lis.push([1-Math.abs(d-(sp.depth[0]+sp.depth[1])/2)/40,r,c]);
      if((k==='sable'||k==='vase')&&slopeAt(r,c)<2.5)flat.push([trap(d,[sp.depth[0]*.6,sp.depth[0],sp.depth[1],sp.depth[1]*1.4],0),r,c])}
    for(const [v,r,c] of nms(lis,6,8))add(r,c,'lisiere',.8,`Lisière roche / sédiment : les proies vivent d'un côté, les prédateurs patrouillent la frontière.`);
    if(sp.struct==='plat')for(const [v,r,c] of nms(flat.filter(x=>x[0]>.5),8,6))add(r,c,'plat',v,`Plateau de ${sub[r][c]==='vase'?'vase':'sable'} à ${Math.round(dep(r,c))} m, peu pentu : terrain de chasse des poissons plats.`)}
  // 6. balisage de danger
  for(const b of ctx.beacons||[]){if(b.lat<lats[0]||b.lat>lats[R-1]||b.lon<lons[0]||b.lon>lons[C-1])continue;const [r,c]=idx(b.lat,b.lon);
    add(r,c,'danger',.7,`${b.type}${b.name?' « '+b.name+' »':''} : signale une roche ou un haut-fond tout proche. Ces dangers sont souvent d'excellents postes, à pêcher avec prudence.`,{lat:b.lat,lon:b.lon,name:b.name||null})}
  // 7. lieux nommés de la carte marine (bancs, basses, plateaux, roches)
  for(const t of ctx.topo||[]){if(!/\b(banc|basse|plateau|roche|rocher|pierre|haut-fond|chaussée|men|caillou|platin)/i.test(t.name))continue;if(t.lat<lats[0]||t.lat>lats[R-1]||t.lon<lons[0]||t.lon>lons[C-1])continue;const [r,c]=idx(t.lat,t.lon);
    add(r,c,'topo',.6,`Lieu nommé sur la carte marine : « ${t.name} ».`,{lat:t.lat,lon:t.lon,name:t.name})}
  // regroupement des indices proches (< 200 m)
  const groups=[];
  for(const x of cands){const gg=groups.find(G=>Math.hypot((G.lat-x.lat)*111320,(G.lon-x.lon)*111320*Math.cos(x.lat*Math.PI/180))<200);
    if(gg){gg.items.push(x);if(['epave','danger','topo','obstruction'].includes(x.kind)&&!['epave','danger'].includes(gg.items[0].kind)){gg.lat=x.lat;gg.lon=x.lon;gg.r=x.r;gg.c=x.c}}else groups.push({lat:x.lat,lon:x.lon,r:x.r,c:x.c,items:[x]})}
  const W=STRUCT_W[sp.struct]||STRUCT_W.any,KIND_ORDER=['epave','obstruction','hautfond','cassure','lisiere','danger','topo','plat'];
  const out=groups.map(G=>{
    const d=dep(G.r,G.c)??G.items.map(i=>i.depthOverride).find(v=>v!=null)??null;
    const df=d==null?.5:trap(d,[sp.depth[0]*.6,sp.depth[0],sp.depth[1],sp.depth[1]*1.4],.05);
    let k=sub&&sub[G.r]&&sub[G.r][G.c];if(G.items.some(i=>i.kind==='epave'||i.kind==='obstruction'))k='roche';
    const hf=k&&sp.hab[k]!=null?.5+.5*sp.hab[k]:.8;
    const best=Math.max(...G.items.map(i=>W[i.kind]*(.6+.4*i.strength)));
    const kinds=[...new Set(G.items.map(i=>i.kind))];
    const bonus=Math.min(1.35,1+.12*(kinds.length-1));
    const name=(G.items.find(i=>i.name)||{}).name||null;
    const main=KIND_ORDER.find(o=>kinds.includes(o));
    return {lat:G.lat,lon:G.lon,depth:d,sub:k||null,kinds,main,name,score:Math.round(Math.min(100,df*hf*best*bonus*100)),reasons:[...new Set(G.items.sort((a,b)=>KIND_ORDER.indexOf(a.kind)-KIND_ORDER.indexOf(b.kind)).map(i=>i.label))]};
  }).filter(x=>x.score>=30).sort((a,b)=>b.score-a.score);
  const cnt={},pick=[];for(const x of out){const k=x.kinds.length>1?'multi':x.main;cnt[k]=(cnt[k]||0)+1;if(k==='multi'||cnt[k]<=3)pick.push(x);if(pick.length>=12)break}
  return pick;
}

/* Indice personnel : ajuste marée et lumière avec la répartition des prises du carnet (≥ 5 prises avec conditions) */
function personalize(sp,catches,outings,chasses){
  /* Avec des sorties enregistrées (y compris bredouilles), on raisonne en prises par heure de pêche :
     un créneau où tu pêches beaucoup sans prendre perd du poids. Sans sorties : répartition des prises. */
  const os=(outings||[]).filter(o=>o.eff&&o.eff.length&&(!o.target||!o.target.length||o.target.includes(sp.id)));
  const effH=os.reduce((a,o)=>a+o.eff.length,0),useEff=os.length>=2&&effH>=6;
  const inO=c=>os.some(o=>c.time>=o.start-36e5&&c.time<=o.end+36e5);
  let cs=(catches||[]).filter(c=>c.species===sp.id&&c.cond).map(c=>({...c,w:1}));
  const ch=(chasses||[]).filter(c=>c.sp===sp.id&&c.cond).map(c=>({...c,w:.5}));cs=cs.concat(ch);
  if(useEff)cs=cs.filter(inO);
  const W=cs.reduce((a,c)=>a+c.w,0);
  if(W<(useEff?3:5)) return sp;
  const blend=(base,key)=>{const n={},E={};Object.keys(base).forEach(k=>{n[k]=0;E[k]=0});cs.forEach(c=>{if(c.cond[key] in n)n[c.cond[key]]+=c.w});
    if(useEff)os.forEach(o=>o.eff.forEach(h=>{if(h[key] in E)E[h[key]]++}));
    const v={};Object.keys(base).forEach(k=>v[k]=useEff?(n[k]+.3)/(E[k]+1):(n[k]+.3));
    const mx=Math.max(...Object.values(v)),w=useEff?.5:.4;const o={};Object.keys(base).forEach(k=>o[k]=+((1-w)*base[k]+w*v[k]/mx).toFixed(3));return o};
  return {...sp,tide:blend(sp.tide,'tide'),light:blend(sp.light,'light'),personal:cs.filter(c=>c.w===1).length,chasses:cs.filter(c=>c.w<1).length,effort:useEff?effH:0,outings:useEff?os.length:0};
}

/* Détection de structures sur une grille bathymétrique (élévation < 0 = eau)
   grid = {lats:[], lons:[], z:[[...]], cell: taille de maille en m} */
function analyzeGrid(grid,sp){
  const {z,cell}=grid,R=z.length,C=R?z[0].length:0,sc=[],picks=[];
  const [a,b]=sp.depth;
  for(let r=1;r<R-1;r++){sc[r]=[];for(let c=1;c<C-1;c++){
    const v=z[r][c];if(v==null||v>=0){sc[r][c]=0;continue}
    const w=(i,j)=>{const x=z[i][j];return x==null?null:Math.min(0,x)}; // terre ramenée au trait de côte
    const nb=[w(r-1,c-1),w(r-1,c),w(r-1,c+1),w(r,c-1),w(r,c+1),w(r+1,c-1),w(r+1,c),w(r+1,c+1)];
    if(nb.some(x=>x==null)){sc[r][c]=0;continue}
    const d=-v,gx=(w(r,c+1)-w(r,c-1))/(2*cell),gy=(w(r+1,c)-w(r-1,c))/(2*cell),slope=Math.hypot(gx,gy)*100;
    const wet=nb.filter(x=>x<0),rough=wet.length>=6?Math.abs(v-wet.reduce((x,y)=>x+y,0)/wet.length):0; // relief local, hors trait de côte
    const df=trap(d,[a*.6,a,b,b*1.4],0);
    let st;
    if(sp.struct==='cassure') st=.7*clamp(slope/5)+.3*clamp(rough/1);
    else if(sp.struct==='plat') st=slope<.2?.6:slope<=2.5?1:slope>=7?.15:1-.85*(slope-2.5)/4.5;
    else st=.4+.6*clamp(slope/4);
    sc[r][c]=df*(.3+.7*st);
    sc[r][c+'s']=slope;
  }}
  const cand=[];for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++)if(sc[r][c]>.35)cand.push([sc[r][c],r,c]);
  cand.sort((x,y)=>y[0]-x[0]);
  for(const [v,r,c] of cand){
    if(picks.length>=8)break;
    if(picks.some(p=>Math.hypot(p.r-r,p.c-c)<10))continue;
    let lo=Infinity,hi=-Infinity;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const w=z[r+i]&&z[r+i][c+j];if(w!=null&&w<0){lo=Math.min(lo,-w);hi=Math.max(hi,-w)}}
    picks.push({r,c,lat:grid.lats[r],lon:grid.lons[c],score:Math.round(v*100),depth:-z[r][c],slope:sc[r][c+'s'],dmin:lo,dmax:hi});
  }
  return {sc,picks};
}

