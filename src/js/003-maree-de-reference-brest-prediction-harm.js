/* ---------- Marée de référence : Brest (prédiction harmonique) et coefficient ----------
   Constantes harmoniques calées sur les pleines et basses mers publiées pour Brest (données Shom),
   validées sur des mois non utilisés : ~2 min et ~5 cm d'écart, coefficient à ±1 en moyenne.
   Le coefficient est commun aux ports de Dunkerque à Saint-Jean-de-Luz pour une même onde de marée. */
const BREST={z0:4.1882,U:3.1702,k:{M2:[2.1215,112.7],S2:[.7459,151.61],N2:[.4227,89.47],K2:[.201,146.84],NU2:[.0739,85.9],MU2:[.1199,106.23],L2:[.0733,104],'2N2':[.0662,57.48],T2:[.042,143.55],K1:[.0546,250.66],O1:[.0608,149.16],P1:[.0274,255.6],Q1:[.0169,101.89],M4:[.0589,88.78],MS4:[.0279,154.32],MN4:[.0155,42.82],M6:[.0449,211.92],MSN6:[.0164,119.23],'2MS6':[.0228,243.53],M3:[.0174,198.11],SA:[.0912,203.18],SSA:[.0207,29.52],MSF:[.0162,20.17]}};
const TCONS={M2:[[2,0,0,0,0],0,'M2'],S2:[[2,2,-2,0,0],0,null],N2:[[2,-1,0,1,0],0,'M2'],K2:[[2,2,0,0,0],0,'K2'],NU2:[[2,-1,2,-1,0],0,'M2'],MU2:[[2,-2,2,0,0],0,'M2'],L2:[[2,1,0,-1,0],180,'M2'],'2N2':[[2,-2,0,2,0],0,'M2'],T2:[[2,2,-3,0,1],0,null],
  K1:[[1,1,0,0,0],90,'K1'],O1:[[1,-1,0,0,0],-90,'O1'],P1:[[1,1,-2,0,0],-90,null],Q1:[[1,-2,0,1,0],-90,'O1'],M4:[[4,0,0,0,0],0,'M2^2'],MS4:[[4,2,-2,0,0],0,'M2'],MN4:[[4,-1,0,1,0],0,'M2^2'],M6:[[6,0,0,0,0],0,'M2^3'],MSN6:[[6,1,-2,1,0],0,'M2^2'],
  M3:[[3,0,0,0,0],180,'M2^1.5'],'2MS6':[[6,2,-2,0,0],0,'M2^2'],SA:[[0,0,1,0,0],0,null],SSA:[[0,0,2,0,0],0,null],MSF:[[0,2,-2,0,0],0,'M2']};
const SEMI=['M2','S2','N2','K2','NU2','MU2','L2','2N2','T2'];
const DR=Math.PI/180;
function tideArgs(t){
  const T=(t/864e5-10957.5)/36525,s=218.3164477+481267.88123421*T,h=280.46646+36000.76983*T,p=83.3532465+4069.0137287*T,N=(125.04452-1934.136261*T)*DR,p1=282.94+1.7192*T;
  const tau=15*((t/36e5)%24)+180+h-s,cN=Math.cos(N),sN=Math.sin(N),c2=Math.cos(2*N),s2=Math.sin(2*N),c3=Math.cos(3*N),s3=Math.sin(3*N);
  const fM=1.0004-.0373*cN+.0002*c2,uM=-2.14*sN;
  const nod={M2:[fM,uM],'M2^2':[fM*fM,2*uM],'M2^3':[fM**3,3*uM],'M2^1.5':[fM**1.5,1.5*uM],
    K1:[1.006+.115*cN-.0088*c2+.0006*c3,-8.86*sN+.68*s2-.07*s3],O1:[1.0089+.1871*cN-.0147*c2+.0014*c3,10.8*sN-1.34*s2+.19*s3],
    K2:[1.0241+.2863*cN+.0083*c2-.0015*c3,-17.74*sN+.68*s2-.04*s3]};
  const out={};for(const k in TCONS){const [d,ph,kind]=TCONS[k];const V=d[0]*tau+d[1]*s+d[2]*h+d[3]*p+d[4]*p1+ph;const [f,u]=kind?nod[kind]:[1,0];out[k]=[f,(V+u)*DR]}
  return out;
}
function brestH(t){const a=tideArgs(t);let v=BREST.z0;for(const k in BREST.k){const [H,G]=BREST.k[k],[f,ph]=a[k];v+=f*H*Math.cos(ph-G*DR)}return v}
function brestCoef(t){const a=tideArgs(t);let re=0,im=0;for(const k of SEMI){const [H,G]=BREST.k[k],[f,ph]=a[k],x=ph-G*DR;re+=f*H*Math.cos(x);im+=f*H*Math.sin(x)}return Math.round(100*Math.hypot(re,im)/BREST.U)}
/* Pleines et basses mers de Brest entre t0 et t1 (ms UTC), à la minute près */
function brestExtremes(t0,t1){
  const st=10*6e4,out=[];let a=brestH(t0-st),b=brestH(t0);
  for(let t=t0;t<=t1;t+=st){const c=brestH(t+st);
    if((b>a&&b>=c)||(b<a&&b<=c)){const up=b>a;let bt=t,bv=b;for(let u=t-st;u<=t+st;u+=6e4){const v=brestH(u);if(up?v>bv:v<bv){bv=v;bt=u}}
      out.push({t:bt,h:bv,type:up?'PM':'BM',coef:up?brestCoef(bt):null})}
    a=b;b=c}
  return out;
}
/* Le coefficient n'a pas de sens en Méditerranée (marée quasi nulle) */
const coefZone=(lat,lon)=>lat!=null&&lon!=null&&!(lat<44.6&&lon>-.5&&lon<36)&&lat>35&&lat<62&&lon>-20&&lon<12;
const coefWord=c=>c==null?'':c>=100?'grande marée':c>=70?'vives-eaux':c>=45?'marée moyenne':'mortes-eaux';

return {suggest,personalize,analyzeGrid,SPECIES,trap,moon,tideExtremes,tideAt,lightAt,score,reasons,buildHours,windows,LABELS,windPen,brestH,brestCoef,brestExtremes,coefZone,coefWord};
})();
//CORE-END

{
const {SPECIES,score,reasons,buildHours,windows,LABELS,moon,personalize,analyzeGrid,brestExtremes,coefZone,coefWord}=Core;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fT=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const fD=t=>new Date(t).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
const fDT=t=>fD(t)+' '+fT(t);
const r1=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('fr-FR');
const r0=v=>v==null?'—':Math.round(v).toLocaleString('fr-FR');
const dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
const dirName=d=>d==null?'':dirs[Math.round(d/22.5)%16];
const arrow=d=>d==null?'':`<svg class="arrow" viewBox="0 0 14 14" style="transform:rotate(${d+180}deg)"><path d="M7 1l4 11-4-3-4 3z" fill="currentColor"/></svg>`;
const col=s=>`hsl(${186-s*.55} ${45+s*.3}% ${94-s*.62}%)`;
const scoreCol=s=>s>=70?'var(--mag)':s>=50?'var(--sea)':'#7a8b91';
const toast=m=>{const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const FOOD=['Lançon','Crabe','Crevette','Vers','Petits poissons','Sprat / sardine','Seiche / encornet','Coquillages','Algues','Estomac vide'];
const TECH=['Leurre souple','Poisson nageur','Leurre de surface','Métal / jig','Appât naturel','Surfcasting','Turlutte','Mouche','Traîne','Palangrotte'];
const ACCESS=['Bord','Digue / jetée','Bateau','Kayak','Pêche à pied'];
const BOTTOM=['Roche','Sable','Vase','Herbier','Épave','Mixte'];
const SUB_FR={roche:'Roche',grossier:'Sédiment grossier',mixte:'Sédiment mixte',sable:'Sable',vase:'Vase',biogenique:'Biogénique (herbier, maërl…)'};

