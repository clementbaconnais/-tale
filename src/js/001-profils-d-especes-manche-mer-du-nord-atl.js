/* ---------- Profils d'espèces (Manche / mer du Nord / Atlantique) ----------
   Profils initiaux issus de connaissances halieutiques générales : à affiner avec les données du carnet.
   temp : [min, optimum bas, optimum haut, max] en °C (température de surface)
   months : potentiel saisonnier janv→déc (0–1)
   tide / light : préférence par phase de marée / moment de la journée (0–1)
   waves : [a,b,c,d] hauteur de houle en m (trapèze de préférence)
   coef : sensibilité à la force de la marée ; press : sensibilité à la pression ; moon : 'strong' | 'dark' | null
   hab : affinité par nature de fond ; min : taille minimale légale (cm) Manche-Atlantique ; closure : mois (0=janv) sans détention */
const SPECIES = [
 {id:'bar',depth:[.5,15],struct:'cassure',name:'Bar',latin:'Dicentrarchus labrax',temp:[8,13,19,24],months:[.3,.25,.3,.6,.8,.9,1,1,1,.9,.7,.4],
  tide:{basse:.4,montant:1,haute:.7,descendant:.85},light:{aube:1,jour:.45,crepuscule:1,nuit:.75},waves:[.2,.5,1.5,2.8],
  coef:.8,press:1,moon:'strong',hab:{roche:1,grossier:.9,mixte:.9,sable:.6,vase:.4,biogenique:.8},min:42,
  closure:[1,2],closureTxt:'Manche–mer du Nord : pêche-relâcher uniquement du 1er février au 31 mars',recfishing:true},
 {id:'lieu',depth:[6,60],struct:'cassure',name:'Lieu jaune',latin:'Pollachius pollachius',temp:[7,10,15,19],months:[.5,.5,.6,.8,1,1,.9,.9,1,1,.8,.6],
  tide:{basse:.6,montant:1,haute:.55,descendant:1},light:{aube:1,jour:.6,crepuscule:1,nuit:.4},waves:[0,0,1.2,2.3],
  coef:.5,press:.6,moon:null,hab:{roche:1,grossier:.8,mixte:.6,sable:.3,vase:.2,biogenique:.6},min:30,
  closure:[0,1,2,3],closureTxt:'Aucune détention du 1er janvier au 30 avril',recfishing:true},
 {id:'maquereau',depth:[3,40],struct:'any',name:'Maquereau',latin:'Scomber scombrus',temp:[9,12,17,21],months:[.1,.1,.2,.4,.8,1,1,1,.8,.5,.2,.1],
  tide:{basse:.7,montant:.9,haute:.8,descendant:.9},light:{aube:1,jour:.85,crepuscule:.9,nuit:.15},waves:[0,0,.8,1.8],
  coef:.3,press:.4,moon:null,hab:{roche:.8,grossier:.8,mixte:.8,sable:.8,vase:.6,biogenique:.8},min:20,
  closureTxt:'Taille : 20 cm en Manche-Atlantique, 30 cm en mer du Nord',recfishing:true},
 {id:'dorade',depth:[1,20],struct:'cassure',name:'Dorade royale',latin:'Sparus aurata',temp:[12,16,23,27],months:[.1,.1,.2,.4,.7,.9,1,1,1,.8,.4,.2],
  tide:{basse:.4,montant:1,haute:.9,descendant:.6},light:{aube:1,jour:.75,crepuscule:.9,nuit:.45},waves:[0,0,.7,1.5],
  coef:.4,press:.5,rain:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.9,sable:.6,vase:.5,biogenique:.9},min:23},
 {id:'sole',depth:[2,30],struct:'plat',name:'Sole',latin:'Solea solea',temp:[7,10,16,21],months:[.3,.3,.4,.6,.8,.9,1,1,.9,.8,.5,.3],
  tide:{basse:.5,montant:1,haute:.7,descendant:.7},light:{aube:.7,jour:.3,crepuscule:.9,nuit:1},waves:[.1,.3,1.2,2],
  coef:.4,press:.3,moon:null,hab:{roche:.1,grossier:.4,mixte:.6,sable:1,vase:.8,biogenique:.5},min:24},
 {id:'plie',depth:[2,35],struct:'plat',name:'Plie',latin:'Pleuronectes platessa',temp:[5,8,13,17],months:[.6,.7,.9,1,.9,.6,.4,.4,.6,.8,.8,.7],
  tide:{basse:.5,montant:.9,haute:.8,descendant:.7},light:{aube:.9,jour:1,crepuscule:.8,nuit:.4},waves:[0,.2,1,1.8],
  coef:.3,press:.3,moon:null,hab:{roche:.1,grossier:.5,mixte:.7,sable:1,vase:.8,biogenique:.5},min:27},
 {id:'mulet',depth:[.3,8],struct:'any',name:'Mulet',latin:'Chelon / Liza spp.',temp:[9,14,22,26],months:[.3,.3,.4,.6,.8,1,1,1,.9,.8,.5,.3],
  tide:{basse:.3,montant:1,haute:1,descendant:.6},light:{aube:.9,jour:1,crepuscule:.8,nuit:.3},waves:[0,0,.6,1.3],
  coef:.3,press:.3,moon:null,hab:{roche:.8,grossier:.6,mixte:.8,sable:.7,vase:.9,biogenique:.7},min:null},
 {id:'seiche',depth:[1,15],struct:'plat',name:'Seiche',latin:'Sepia officinalis',temp:[9,12,17,21],months:[.1,.2,.5,.9,1,.7,.4,.3,.4,.5,.3,.1],
  tide:{basse:.5,montant:.9,haute:1,descendant:.6},light:{aube:1,jour:.85,crepuscule:.9,nuit:.4},waves:[0,0,.5,1.1],
  coef:.2,press:.3,rain:.3,moon:null,hab:{roche:.5,grossier:.6,mixte:.8,sable:.9,vase:.5,biogenique:1},min:null},
 {id:'encornet',depth:[5,40],struct:'any',name:'Encornet',latin:'Loligo spp.',temp:[9,11,16,19],months:[.6,.4,.2,.1,.1,.1,.2,.3,.6,.9,1,.9],
  tide:{basse:.6,montant:.9,haute:.9,descendant:.8},light:{aube:.6,jour:.2,crepuscule:1,nuit:1},waves:[0,0,.6,1.2],
  coef:.2,press:.3,moon:'dark',hab:{roche:.7,grossier:.7,mixte:.8,sable:.8,vase:.6,biogenique:.8},min:null},
 {id:'griset',depth:[3,40],struct:'cassure',name:'Dorade grise',latin:'Spondyliosoma cantharus',temp:[11,14,20,24],months:[.1,.1,.2,.5,.9,1,1,1,.9,.7,.3,.1],
  tide:{basse:.5,montant:1,haute:.8,descendant:.8},light:{aube:.9,jour:.9,crepuscule:.8,nuit:.3},waves:[0,0,1,1.8],
  coef:.4,press:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.9,sable:.5,vase:.3,biogenique:.9},min:null},
 {id:'sar',depth:[.5,20],struct:'cassure',name:'Sar',latin:'Diplodus sargus',temp:[12,15,22,26],months:[.4,.4,.5,.6,.8,.9,1,1,1,.9,.7,.5],
  tide:{basse:.5,montant:1,haute:.8,descendant:.7},light:{aube:1,jour:.6,crepuscule:1,nuit:.5},waves:[.2,.5,1.5,2.5],
  coef:.4,press:.5,moon:null,hab:{roche:1,grossier:.7,mixte:.8,sable:.4,vase:.2,biogenique:.8},min:null},
 {id:'vieille',depth:[1,25],struct:'cassure',name:'Vieille',latin:'Labrus bergylta',temp:[9,12,18,22],months:[.4,.4,.5,.7,.9,1,1,1,1,.8,.6,.5],
  tide:{basse:.6,montant:1,haute:.9,descendant:.8},light:{aube:.7,jour:1,crepuscule:.6,nuit:.1},waves:[0,0,1,1.8],
  coef:.3,press:.3,moon:null,hab:{roche:1,grossier:.6,mixte:.6,sable:.2,vase:.1,biogenique:.8},min:null},
 {id:'congre',depth:[2,100],struct:'cassure',name:'Congre',latin:'Conger conger',temp:[8,11,18,22],months:[.6,.6,.6,.7,.8,.9,1,1,1,.9,.8,.7],
  tide:{basse:.6,montant:.9,haute:1,descendant:.8},light:{aube:.6,jour:.3,crepuscule:.9,nuit:1},waves:[0,0,1.5,2.5],
  coef:.3,press:.3,moon:'dark',hab:{roche:1,grossier:.6,mixte:.6,sable:.3,vase:.3,biogenique:.7},min:null},
 {id:'lieunoir',depth:[10,150],struct:'cassure',name:'Lieu noir',latin:'Pollachius virens',temp:[5,8,12,15],months:[.8,.8,.7,.6,.5,.5,.4,.4,.5,.7,.8,.9],
  tide:{basse:.7,montant:1,haute:.7,descendant:1},light:{aube:1,jour:.7,crepuscule:1,nuit:.4},waves:[0,0,1.5,2.5],
  coef:.5,press:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.6,sable:.3,vase:.2,biogenique:.6},min:null},
 {id:'chinchard',depth:[3,80],struct:'any',name:'Chinchard',latin:'Trachurus trachurus',temp:[10,13,19,23],months:[.3,.3,.3,.4,.6,.8,1,1,1,.8,.5,.3],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:.9,jour:.6,crepuscule:1,nuit:.8},waves:[0,0,1,2],
  coef:.2,press:.3,moon:null,hab:{roche:.8,grossier:.8,mixte:.8,sable:.8,vase:.6,biogenique:.8},min:null},
 {id:'merlan',depth:[10,100],struct:'plat',name:'Merlan',latin:'Merlangius merlangus',temp:[5,8,13,17],months:[1,1,.9,.7,.5,.4,.3,.3,.5,.8,1,1],
  tide:{basse:.7,montant:.9,haute:.9,descendant:.8},light:{aube:.9,jour:.8,crepuscule:1,nuit:.9},waves:[0,.2,1.5,2.5],
  coef:.3,press:.3,moon:null,hab:{roche:.3,grossier:.6,mixte:.8,sable:1,vase:.9,biogenique:.6},min:null},
 {id:'tacaud',depth:[5,60],struct:'cassure',name:'Tacaud',latin:'Trisopterus luscus',temp:[7,10,16,20],months:[.8,.8,.8,.7,.7,.7,.7,.7,.8,.9,1,.9],
  tide:{basse:.7,montant:.9,haute:.9,descendant:.8},light:{aube:.8,jour:.7,crepuscule:1,nuit:.9},waves:[0,0,1.5,2.5],
  coef:.3,press:.3,moon:null,hab:{roche:1,grossier:.8,mixte:.8,sable:.5,vase:.4,biogenique:.8},min:null},
 {id:'grondin',depth:[10,100],struct:'plat',name:'Grondin',latin:'Chelidonichthys lucerna',temp:[9,12,18,22],months:[.5,.5,.5,.6,.7,.8,.9,1,1,.9,.7,.6],
  tide:{basse:.6,montant:.9,haute:.9,descendant:.8},light:{aube:.8,jour:1,crepuscule:.8,nuit:.4},waves:[0,0,1.2,2],
  coef:.3,press:.3,moon:null,hab:{roche:.3,grossier:.9,mixte:.8,sable:1,vase:.6,biogenique:.6},min:null},
 {id:'turbot',depth:[5,60],struct:'plat',name:'Turbot',latin:'Scophthalmus maximus',temp:[9,12,17,21],months:[.3,.3,.4,.6,.8,1,1,1,.9,.7,.5,.3],
  tide:{basse:.5,montant:1,haute:.8,descendant:.9},light:{aube:.9,jour:.8,crepuscule:.9,nuit:.6},waves:[0,0,1,2],
  coef:.6,press:.3,moon:null,hab:{roche:.2,grossier:.8,mixte:.8,sable:1,vase:.4,biogenique:.6},min:null},
 {id:'barbue',depth:[5,50],struct:'plat',name:'Barbue',latin:'Scophthalmus rhombus',temp:[9,12,17,21],months:[.3,.3,.4,.6,.8,1,1,1,.9,.7,.5,.3],
  tide:{basse:.5,montant:1,haute:.8,descendant:.9},light:{aube:.9,jour:.8,crepuscule:.9,nuit:.6},waves:[0,0,1,2],
  coef:.6,press:.3,moon:null,hab:{roche:.2,grossier:.7,mixte:.8,sable:1,vase:.5,biogenique:.6},min:null},
 {id:'raie',depth:[5,100],struct:'plat',name:'Raie bouclée',latin:'Raja clavata',temp:[8,10,16,20],months:[.5,.5,.6,.8,1,1,.9,.8,.8,.7,.6,.5],
  tide:{basse:.6,montant:1,haute:.8,descendant:.8},light:{aube:.8,jour:.5,crepuscule:.9,nuit:1},waves:[0,.2,1.5,2.5],
  coef:.4,press:.3,moon:null,hab:{roche:.3,grossier:.8,mixte:.9,sable:1,vase:.7,biogenique:.6},min:null},
 {id:'rouget',depth:[3,60],struct:'plat',name:'Rouget barbet',latin:'Mullus surmuletus',temp:[11,14,21,25],months:[.3,.3,.3,.4,.6,.8,1,1,1,.9,.6,.4],
  tide:{basse:.6,montant:.9,haute:.9,descendant:.8},light:{aube:.8,jour:1,crepuscule:.8,nuit:.3},waves:[0,0,1,1.8],
  coef:.3,press:.3,moon:null,hab:{roche:.5,grossier:.9,mixte:1,sable:.9,vase:.5,biogenique:.8},min:null},
 {id:'orphie',depth:[0,10],struct:'any',name:'Orphie',latin:'Belone belone',temp:[11,14,20,24],months:[0,0,.1,.6,1,.9,.7,.6,.5,.3,.1,0],
  tide:{basse:.7,montant:1,haute:.9,descendant:.8},light:{aube:1,jour:.9,crepuscule:.8,nuit:.1},waves:[0,0,.8,1.5],
  coef:.3,press:.3,moon:null,hab:{roche:.8,grossier:.8,mixte:.8,sable:.8,vase:.6,biogenique:.8},min:null},
 {id:'thon',depth:[15,500],struct:'any',name:'Thon rouge',latin:'Thunnus thynnus',temp:[14,17,23,27],months:[0,0,0,0,.1,.4,.8,1,1,.7,.2,0],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:1,jour:.8,crepuscule:1,nuit:.2},waves:[0,0,1.2,2],
  coef:.1,press:.3,moon:null,hab:{roche:.8,grossier:.8,mixte:.8,sable:.8,vase:.8,biogenique:.8},min:115,recfishing:true,closureTxt:'Pêche de loisir très encadrée (autorisation, déclaration, quotas) : vérifie les règles de l\'année'},
 {id:'bonite',depth:[10,200],struct:'any',name:'Bonite',latin:'Sarda sarda',temp:[15,18,24,27],months:[0,0,0,0,.1,.3,.7,1,1,.8,.3,0],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:1,jour:.8,crepuscule:1,nuit:.2},waves:[0,0,1,1.8],
  coef:.1,press:.3,moon:null,hab:{roche:.8,grossier:.8,mixte:.8,sable:.8,vase:.8,biogenique:.8},min:null},
 {id:'pageot',depth:[5,60],struct:'cassure',name:'Pageot',latin:'Pagellus erythrinus',temp:[13,15,22,25],months:[.3,.3,.4,.5,.7,.9,1,1,1,.8,.5,.4],
  tide:{basse:.6,montant:.9,haute:.9,descendant:.8},light:{aube:.9,jour:.9,crepuscule:.9,nuit:.4},waves:[0,0,1,1.8],
  coef:.3,press:.3,moon:null,hab:{roche:.9,grossier:.8,mixte:.9,sable:.6,vase:.4,biogenique:.9},min:null},
 {id:'denti',depth:[10,80],struct:'cassure',name:'Denti',latin:'Dentex dentex',temp:[14,16,23,26],months:[.2,.2,.3,.5,.8,1,1,1,1,.8,.4,.2],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:1,jour:.6,crepuscule:1,nuit:.2},waves:[0,0,1,1.8],
  coef:.1,press:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.7,sable:.3,vase:.2,biogenique:.9},min:null},
 {id:'liche',depth:[0,30],struct:'any',name:'Liche',latin:'Lichia amia',temp:[16,19,25,28],months:[0,0,.1,.2,.4,.7,1,1,1,.9,.5,.1],
  tide:{basse:.7,montant:1,haute:.9,descendant:.9},light:{aube:1,jour:.7,crepuscule:1,nuit:.2},waves:[0,.2,1,1.8],
  coef:.3,press:.4,moon:null,hab:{roche:.9,grossier:.8,mixte:.8,sable:.8,vase:.6,biogenique:.8},min:null},
 {id:'seriole',depth:[10,80],struct:'cassure',name:'Sériole',latin:'Seriola dumerili',temp:[17,20,26,28],months:[0,0,0,.1,.2,.5,.9,1,1,.8,.3,0],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:1,jour:.7,crepuscule:1,nuit:.2},waves:[0,0,1,1.8],
  coef:.1,press:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.7,sable:.5,vase:.4,biogenique:.8},min:null},
 {id:'poulpe',depth:[1,40],struct:'cassure',name:'Poulpe',latin:'Octopus vulgaris',temp:[12,15,23,26],months:[.4,.4,.5,.6,.8,.9,1,1,1,.9,.7,.5],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.8},light:{aube:.9,jour:.8,crepuscule:.9,nuit:.7},waves:[0,0,.8,1.5],
  coef:.2,press:.3,moon:null,hab:{roche:1,grossier:.7,mixte:.7,sable:.4,vase:.3,biogenique:.8},min:null},
 {id:'mostelle',depth:[10,150],struct:'cassure',name:'Mostelle',latin:'Phycis phycis',temp:[13,15,21,24],months:[.8,.8,.8,.7,.6,.6,.6,.6,.7,.8,.9,.9],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:.7,jour:.4,crepuscule:.9,nuit:1},waves:[0,0,1,1.8],
  coef:.1,press:.3,moon:'dark',hab:{roche:1,grossier:.6,mixte:.6,sable:.3,vase:.3,biogenique:.8},min:null},
 {id:'pagre',depth:[10,80],struct:'cassure',name:'Pagre',latin:'Pagrus pagrus',temp:[14,16,23,26],months:[.3,.3,.4,.5,.7,.9,1,1,1,.8,.5,.4],
  tide:{basse:.7,montant:.9,haute:.9,descendant:.8},light:{aube:1,jour:.8,crepuscule:.9,nuit:.3},waves:[0,0,1,1.8],
  coef:.2,press:.4,moon:null,hab:{roche:1,grossier:.8,mixte:.8,sable:.5,vase:.3,biogenique:.9},min:null},
 {id:'maigre',depth:[2,40],struct:'any',name:'Maigre',latin:'Argyrosomus regius',temp:[14,17,23,26],months:[0,0,.1,.3,.8,1,1,.8,.6,.4,.1,0],
  tide:{basse:.6,montant:1,haute:.8,descendant:.9},light:{aube:1,jour:.4,crepuscule:1,nuit:.9},waves:[0,.2,1.2,2],
  coef:.6,press:.5,moon:'strong',hab:{roche:.8,grossier:.8,mixte:.9,sable:.8,vase:.9,biogenique:.7},min:null},
 {id:'julienne',depth:[30,300],struct:'cassure',name:'Julienne',latin:'Molva molva',temp:[7,9,14,17],months:[.7,.7,.7,.7,.8,.8,.9,.9,.9,.8,.7,.7],
  tide:{basse:.8,montant:.9,haute:.9,descendant:.9},light:{aube:.8,jour:.8,crepuscule:.8,nuit:.8},waves:[0,0,1.5,2.5],
  coef:.1,press:.3,moon:null,hab:{roche:1,grossier:.7,mixte:.6,sable:.3,vase:.3,biogenique:.8},min:null}
];

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function trap(x,[a,b,c,d],floor=.1){
  if(x==null||isNaN(x)) return null;
  if(x<b){ if(b===a) return x>=a?1:floor; return x<=a?floor:floor+(1-floor)*(x-a)/(b-a); }
  if(x<=c) return 1;
  if(x>=d) return floor;
  return 1-(1-floor)*(x-c)/(d-c);
}

/* Lune : phase 0 = nouvelle, 0.5 = pleine */
function moon(ts){
  const jd=ts/86400000+2440587.5;
  const p=(((jd-2451550.1)/29.530588853)%1+1)%1;
  const illum=(1-Math.cos(2*Math.PI*p))/2;
  const names=['Nouvelle lune','Premier croissant','Premier quartier','Gibbeuse croissante','Pleine lune','Gibbeuse décroissante','Dernier quartier','Dernier croissant'];
  return {phase:p,illum,name:names[Math.round(p*8)%8]};
}

/* Extrêmes de marée à partir d'une série horaire de hauteur d'eau */
function tideExtremes(times,h){
  const ex=[];
  for(let i=1;i<h.length-1;i++){
    const a=h[i-1],b=h[i],c=h[i+1];
    if(a==null||b==null||c==null) continue;
    const isMax=b>a&&b>=c, isMin=b<a&&b<=c;
    if(!isMax&&!isMin) continue;
    const den=a-2*b+c; const off=den!==0?clamp(.5*(a-c)/den,-.5,.5):0; // interpolation parabolique
    const t=times[i]+off*3600000, v=b-.25*(a-c)*off;
    const last=ex[ex.length-1];
    if(last&&t-last.t<3*3600000){ // bruit : on garde l'extrême le plus marqué
      if((isMax&&last.type==='PM'&&v>last.h)||(isMin&&last.type==='BM'&&v<last.h)) ex[ex.length-1]={t,h:v,type:isMax?'PM':'BM'};
      else if(last.type!==(isMax?'PM':'BM')) ex.pop();
      continue;
    }
    ex.push({t,h:v,type:isMax?'PM':'BM'});
  }
  return ex;
}

function tideAt(t,ex,maxRange){
  let i=-1; for(let k=0;k<ex.length;k++){ if(ex[k].t<=t) i=k; else break; }
  const e1=ex[i], e2=ex[i+1];
  if(!e1||!e2) return null;
  const range=Math.abs(e2.h-e1.h), strength=maxRange?clamp(range/maxRange):.5;
  const H=3600000; let phase;
  if(t-e1.t<H) phase=e1.type==='PM'?'haute':'basse';
  else if(e2.t-t<H) phase=e2.type==='PM'?'haute':'basse';
  else phase=e1.type==='BM'?'montant':'descendant';
  const pm=[e1,e2].filter(e=>e.type==='PM').sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0];
  const rel=pm?Math.round((t-pm.t)/H):null;
  return {phase,strength,range,rel,frac:(t-e1.t)/(e2.t-e1.t),rising:e1.type==='BM'};
}

function lightAt(t,suns){
  const d=suns.find(s=>t>=s.day&&t<s.day+86400000); if(!d) return 'jour';
  const H=3600000;
  if(t>=d.rise-H&&t<=d.rise+1.5*H) return 'aube';
  if(t>=d.set-1.5*H&&t<=d.set+H) return 'crepuscule';
  if(t>d.rise&&t<d.set) return 'jour';
  return 'nuit';
}

function windPen(w,g){
  let p=1; if(w>20)p=.85; if(w>30)p=.6; if(w>40)p=.35; if(w>50)p=.15; if(g>60)p=Math.min(p,.2); return p;
}

function pressF(dp,k){
  if(dp==null) return 1-k*.25;
  let b; if(dp<=-2.5) b=.4; else if(dp<=-.5) b=1; else if(dp<.5) b=.8; else b=.62;
  return 1-k*(1-b);
}

const LABELS={tide:'Marée',light:'Lumière',waves:'Houle',temp:'Eau',season:'Saison',press:'Pression',moon:'Lune',coef:'Force marée',wind:'Vent',rain:'Pluie',hab:'Fond',safe:'Hors de tes limites'};

/* Score 0–100 pour une espèce et une heure */
function score(sp,h,ctx={}){
  const m=new Date(h.t).getMonth();
  const f={};
  f.season=sp.months[m];
  const tf=trap(h.sst,sp.temp,.05); f.temp=tf==null?.7:tf;
  f.tide=h.tide&&!h.tide.weak?sp.tide[h.tide.phase]:.75;
  f.light=sp.light[h.light];
  const wf=trap(h.wave,sp.waves,.1); f.waves=wf==null?.7:wf;
  f.press=pressF(h.dp,sp.press);
  if(sp.moon==='strong') f.moon=.6+.4*Math.abs(Math.cos(2*Math.PI*h.moon.phase));
  else if(sp.moon==='dark') f.moon=(h.light==='nuit'||h.light==='crepuscule')?.45+.55*(1-h.moon.illum):1;
  else f.moon=1;
  f.coef=h.tide&&!h.tide.weak?1-sp.coef*.6*(1-h.tide.strength):1;
  f.wind=windPen(h.wind||0,h.gust||0);
  f.rain=sp.rain?1-sp.rain*clamp((h.rain12||0)/10):1;
  f.hab=ctx.hab&&sp.hab[ctx.hab]!=null?.55+.45*sp.hab[ctx.hab]:1;
  const lim=ctx.lim!==undefined?ctx.lim:(typeof globalThis!=='undefined'?globalThis.__etaleLim:null);
  f.safe=lim&&((h.wind||0)>lim.wind||(h.gust||0)>lim.gust||(h.wave||0)>lim.wave)?.15:1;
  const core=.32*f.tide+.28*f.light+.2*f.waves+.12*f.press+.08*f.moon;
  const s=100*Math.pow(f.season,.7)*(.25+.75*f.temp)*core*f.coef*f.wind*f.rain*f.hab*f.safe;
  return {s:Math.round(clamp(s,0,100)),f};
}

function reasons(f,n=3){
  const keys=['tide','light','waves','temp','season','press','moon','coef','wind','rain','hab','safe'];
  const best=keys.filter(k=>f[k]>=.85&&k!=='wind'&&k!=='rain'&&k!=='hab'&&k!=='moon'&&k!=='safe').sort((a,b)=>f[b]-f[a]).slice(0,n);
  const worst=keys.filter(k=>f[k]<.55).sort((a,b)=>f[a]-f[b]).slice(0,2);
  return {best,worst};
}

/* Assemble les séries Open-Meteo (forecast + marine) en heures enrichies */
function buildHours(fc,mr){
  const H=fc.hourly, M=(mr&&mr.hourly)||{};
  const mIdx=new Map(); (M.time||[]).forEach((t,i)=>mIdx.set(t,i));
  const times=H.time.map(t=>t*1000);
  const suns=(fc.daily&&fc.daily.time||[]).map((d,i)=>({day:d*1000,rise:fc.daily.sunrise[i]*1000,set:fc.daily.sunset[i]*1000}));
  const g=(arr,i)=>arr&&i!=null&&arr[i]!=null?arr[i]:null;
  const sl=H.time.map(t=>g(M.sea_level_height_msl,mIdx.get(t)));
  const hasTide=sl.filter(v=>v!=null).length>24;
  const ex=hasTide?tideExtremes(times,sl):[];
  let maxRange=0; for(let i=1;i<ex.length;i++) maxRange=Math.max(maxRange,Math.abs(ex[i].h-ex[i-1].h));
  const hours=H.time.map((t,i)=>{
    const mi=mIdx.get(t), ts=t*1000;
    let rain12=0; for(let k=Math.max(0,i-12);k<i;k++) rain12+=H.precipitation[k]||0;
    const p=H.pressure_msl[i], p3=i>=3?H.pressure_msl[i-3]:null;
    return {t:ts,temp:H.temperature_2m[i],rain:H.precipitation[i],rain12,press:p,dp:p!=null&&p3!=null?p-p3:null,
      cloud:H.cloud_cover[i],wind:H.wind_speed_10m[i],wdir:H.wind_direction_10m[i],gust:H.wind_gusts_10m[i],
      wave:g(M.wave_height,mi),wper:g(M.wave_period,mi),wvdir:g(M.wave_direction,mi),sst:g(M.sea_surface_temperature,mi),
      sl:sl[i],cur:g(M.ocean_current_velocity,mi),curdir:g(M.ocean_current_direction,mi),
      tide:hasTide?(()=>{const o=tideAt(ts,ex,maxRange);if(o&&maxRange<.6){o.weak=true;o.strength=.6}return o})():null,light:lightAt(ts,suns),moon:moon(ts)};
  });
  /* coefficient (Brest) : même onde de marée, on prend la pleine mer de Brest la plus proche */
  let brest=null;
  if(times.length&&coefZone(fc.latitude,fc.longitude)){
    brest=brestExtremes(times[0]-12*36e5,times[times.length-1]+12*36e5);const pms=brest.filter(e=>e.type==='PM');
    const near=t=>{let b=null;for(const e of pms)if(!b||Math.abs(e.t-t)<Math.abs(b.t-t))b=e;return b};
    ex.forEach(e=>{if(e.type==='PM'){const b=near(e.t);if(b&&Math.abs(b.t-e.t)<9*36e5)e.coef=b.coef}});
    hours.forEach(h=>{if(!h.tide)return;const b=near(h.t);if(b){h.tide.coef=b.coef;h.tide.strength=clamp((b.coef-20)/100)}});
  }
  return {hours,ex,suns,hasTide,brest,tideRange:maxRange,hasMarine:hours.some(h=>h.wave!=null||h.sst!=null)};
}

/* Fenêtres : plages contiguës au-dessus d'un seuil */
function windows(hours,sp,ctx,from){
  const sc=hours.map(h=>({h,...score(sp,h,ctx)})).filter(x=>x.h.t>=from);
  const max=Math.max(0,...sc.map(x=>x.s));
  const thr=Math.max(35,Math.min(60,max*.8));
  const out=[]; let cur=null;
  for(const x of sc){
    if(x.s>=thr){ if(!cur) cur={start:x.h.t,end:x.h.t,peak:x}; cur.end=x.h.t; if(x.s>cur.peak.s) cur.peak=x; }
    else if(cur){ out.push(cur); cur=null; }
  }
  if(cur) out.push(cur);
  return out.sort((a,b)=>b.peak.s-a.peak.s).slice(0,6);
}


