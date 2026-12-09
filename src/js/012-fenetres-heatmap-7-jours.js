/* ---------- Fenêtres (heatmap 7 jours) ---------- */
const QUAL=[[80,'Excellent','#c0136c','#fff'],[65,'Bon','#1f9d55','#fff'],[45,'Moyen','#f2c230','#10222a'],[25,'Faible','#cfdbe0','#10222a'],[0,'Défavorable','#eef2f3','#8a99a3']];
const qual=s=>QUAL.find(q=>s>=q[0]);
const qBadge=(s,big)=>{const q=qual(s);return `<span class="qb${big?' big':''}" style="background:${q[2]};color:${q[3]}"><b class="num">${s}</b> ${q[1]}</span>`};
const lc=x=>x[0].toLowerCase()+x.slice(1);
const hh=t=>{const h=new Date(t).getHours();return h===0?'minuit':h+' h'};
const dShort=t=>new Date(t).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'});
/* Une phrase par facteur, avec la valeur réelle derrière */
function factorWords(sp,h,f){
  const M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][new Date(h.t).getMonth()];
  const ph=h.tide?({montant:'marée montante',descendant:'marée descendante',haute:'étale de haute mer',basse:'étale de basse mer'})[h.tide.phase]:null;
  const lt={aube:'aube',jour:'plein jour',crepuscule:'crépuscule',nuit:'nuit'}[h.light];
  const it=[
    ['season',f.season>=.8?`Pleine saison (${M})`:f.season>=.5?`Saison moyenne (${M})`:`Hors saison (${M})`],
    ['temp',h.sst!=null?`Eau à ${r1(h.sst)} °C`+(f.temp<.5?' : trop froide ou trop chaude':''):null],
    ['tide',ph?ph[0].toUpperCase()+ph.slice(1)+(h.tide.rel!=null?` (PM ${h.tide.rel>=0?'+':''}${h.tide.rel} h)`:''):null],
    ['coef',h.tide&&h.tide.coef!=null?`Coefficient ${h.tide.coef} (${coefWord(h.tide.coef)})`:null],
    ['light',lt?lt[0].toUpperCase()+lt.slice(1):null],
    ['waves',h.wave!=null?`Houle ${r1(h.wave)} m`:null],
    ['wind',h.wind!=null?`Vent ${r0(h.wind)} km/h ${dirName(h.wdir)}`:null],
    ['press',h.dp!=null?(h.dp<-1.5?'Pression en baisse':h.dp>1.5?'Pression en hausse':'Pression stable'):null],
    ['moon',h.moon?`Lune : ${h.moon.name.toLowerCase()}`:null],
    ['hab',S.sub&&sp.hab[S.sub]!=null?`Fond : ${(SUB_FR[S.sub]||S.sub).toLowerCase()}`:null],
    ['safe',f.safe<1?'Au-dessus de tes limites de vent ou de houle':null]
  ].filter(x=>x[1]&&f[x[0]]!=null);
  return it.map(([k,txt])=>({k,txt,v:f[k]})).sort((a,b)=>b.v-a.v);
}
function renderWin(){
  const el=$('#p-win');
  if(!S.data){el.innerHTML=`<div class="empty">${emptyArt}<h2>Prévisions</h2><p>${S.invalid?'Ce point est à terre : choisis un point en mer ou au bord de l\'eau.':S.loading?'<span class="spin"></span> Calcul en cours…':'Touche un point en mer : tu verras ici, jour par jour, les meilleurs moments pour pêcher chaque espèce.'}</p></div>`;return}
  const D=S.data,now=Date.now(),ctx={hab:S.sub},st=new Date();st.setHours(0,0,0,0);const t0=st.getTime();
  const HRS=D.hours.filter(h=>h.t>=t0&&h.t<t0+7*864e5);
  const all=SPECIES.map(P).map(sp=>{const sc=HRS.map(h=>({h,s:score(sp,h,ctx).s}));const fut=sc.filter(x=>x.h.t>=now-36e5);const b=fut.reduce((a,x)=>x.s>a.s?x:a,fut[0]||{s:0});return {sp,sc,best:b}});
  const cur=all.find(x=>x.sp.id===S.sel)||all[0],sp=cur.sp;
  const span=(sc,b)=>{let i=sc.indexOf(b),a=i,z=i;while(a>0&&sc[a-1].s>=b.s-8&&i-a<3)a--;while(z<sc.length-1&&sc[z+1].s>=b.s-8&&z-i<3)z++;return [sc[a].h.t,sc[z].h.t+36e5]};
  const when=(sc,b)=>{const [a,z]=span(sc,b);return `${dShort(a)}, ${hh(a).replace('minuit','0 h')} – ${hh(z)}`};
  /* résumé */
  const B=cur.best,others=all.filter(x=>x.sp.id!==sp.id&&spLocal(x.sp).r>=SP_MIN&&x.best.s>=Math.max(45,B.s+10)).sort((a,b)=>b.best.s-a.best.s).slice(0,2);
  let sum;
  if(B&&B.h){const fw=factorWords(sp,B.h,score(sp,B.h,ctx).f),bad=fw.filter(x=>x.v<.5).map(x=>lc(x.txt));
    sum=B.s>=45?`<div class="sumk">${esc(sp.name)} : meilleur moment de la semaine</div><div class="sumv">${when(cur.sc,B)}</div><div class="row" style="gap:8px;margin-top:6px">${qBadge(B.s,1)}<span class="sub">${fw.filter(x=>x.v>=.8).slice(0,3).map(x=>esc(lc(x.txt))).join(' · ')}</span></div>`
      :`<div class="sumk">${esc(sp.name)} : semaine difficile</div><div class="sub" style="margin-top:4px">Au mieux ${qBadge(B.s)} ${when(cur.sc,B)}.${bad.length?' Ce qui freine : '+esc(bad.slice(0,2).join(', '))+'.':''}</div>`;
    if(others.length)sum+=`<div class="sub" style="margin-top:8px">Mieux placé${others.length>1?'s':''} cette semaine : ${others.map(o=>`<a href="#" data-s="${o.sp.id}"><b>${esc(o.sp.name)}</b></a> (${o.best.s}, ${dShort(o.best.h.t)} ${hh(o.best.h.t)})`).join(' · ')}</div>`}
  /* jours */
  const dayRows=[...new Array(7)].map((_,k)=>{const a=t0+k*864e5,sc=cur.sc.filter(x=>x.h.t>=a&&x.h.t<a+864e5);if(!sc.length)return '';
    const fut=sc.filter(x=>x.h.t>=now-36e5),b=fut.length?fut.reduce((p,x)=>x.s>p.s?x:p,fut[0]):null;
    const seg=[...new Array(8)].map((_,j)=>{const sl=sc.filter(x=>new Date(x.h.t).getHours()>=j*3&&new Date(x.h.t).getHours()<j*3+3);const past=sl.length&&sl[sl.length-1].h.t<now-36e5;const m=sl.length?Math.max(...sl.map(x=>x.s)):0;const q=qual(m);
      return `<i style="background:${past?'transparent':q[2]};${past?'background-image:repeating-linear-gradient(135deg,var(--line) 0 2px,transparent 2px 5px)':''}" title="${j*3} h – ${j*3+3} h : ${past?'passé':m+' ('+q[1].toLowerCase()+')'}"></i>`}).join('');
    const [x0,x1]=b?span(sc,b):[0,0];
    return `<button class="dayrow" data-t="${b?b.h.t:''}" ${b?'':'disabled'}><span class="dn">${k===0?'Auj.':dShort(a)}</span><span class="segs">${seg}</span><span class="db">${b?qBadge(b.s):'<span class="sub">—</span>'}</span>${b?`<span class="dw">meilleur ${hh(x0).replace('minuit','0 h')} – ${hh(x1)}</span>`:''}</button>`}).join('');
  /* détail à l'heure du curseur */
  const ni=nowIdx(),h=D.hours[ni],r=score(sp,h,ctx),fw=factorWords(sp,h,r.f);
  const good=fw.filter(x=>x.v>=.8),mid=fw.filter(x=>x.v>=.5&&x.v<.8),bad=fw.filter(x=>x.v<.5);
  const m=new Date().getMonth(),closed=sp.closure&&sp.closure.includes(m);
  const chipL=all.map(x=>({...x,near:spLocal(x.sp).r>=SP_MIN})).sort((a,b)=>(b.near-a.near)||((b.near&&isTarget(b.sp.id))-(a.near&&isTarget(a.sp.id)))||(b.best.s-a.best.s));
  el.innerHTML=`<div class="chips" id="wsp">${chipL.map((x,i)=>`${i&&!x.near&&chipL[i-1].near?'<span class="chipsep">peu probables ici</span>':''}<button class="chip${x.near?'':' far'}${isTarget(x.sp.id)?' tgt':''}" data-s="${x.sp.id}" aria-pressed="${x.sp.id===sp.id}">${esc(x.sp.name)} <small style="background:${qual(x.best.s)[2]};color:${qual(x.best.s)[3]}">${x.best.s}</small></button>`).join('')}</div>
  <div class="fbrow"><span>Ici, ${esc(sp.name.toLowerCase())}, tu en prends :</span>${SP_FB_WORD.map((w,v)=>`<button class="chip" data-fb="${v}" aria-pressed="${spFeedback(sp.id)?.v===v}">${w}</button>`).join('')}</div>
  <div class="sumcard">${sum||''}</div>
  <h3>Jour par jour</h3>
  <div class="dayhead"><span></span><span class="ticks"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span></span><span></span></div>
  <div class="days7">${dayRows}</div>
  <div class="qleg">${QUAL.slice().reverse().map(q=>`<span><i style="background:${q[2]}"></i>${q[1]}</span>`).join('')}</div>
  <p class="sub" style="margin-top:4px">Chaque case = 3 heures. Touche un jour pour placer le curseur sur son meilleur moment.</p>
  <h3>Pourquoi ${S.t==null?'maintenant':dShort(h.t)+' à '+hh(h.t)} ? ${qBadge(r.s)}</h3>
  ${good.length?`<div class="fw good"><div class="fwk">Ce qui aide</div>${good.map(x=>`<div>✓ ${esc(x.txt)}</div>`).join('')}</div>`:''}
  ${mid.length?`<div class="fw mid"><div class="fwk">Correct</div>${mid.map(x=>`<div>• ${esc(x.txt)}</div>`).join('')}</div>`:''}
  ${bad.length?`<div class="fw bad"><div class="fwk">Ce qui freine</div>${bad.map(x=>`<div>✗ ${esc(x.txt)}</div>`).join('')}</div>`:''}
  <h3>${esc(sp.name)} <span class="sub"><i>${esc(sp.latin)}</i></span></h3>
  <div class="row" style="margin-bottom:6px">${sp.min?`<span class="badge">Taille min. ${sp.min} cm</span>`:''}${sp.recfishing?'<span class="badge mag">Déclaration RecFishing</span>':''}${closed?'<span class="badge warn">Période de fermeture</span>':''}${sp.personal?`<span class="badge mag">Indice personnel</span>`:''}</div>
  ${sp.closureTxt?`<p class="sub" style="margin-top:0">${esc(sp.closureTxt)}</p>`:''}
  <p class="note">L'indice (0 à 100) combine saison, température de l'eau, marée et coefficient, lumière, houle, pression, lune, vent et nature du fond, selon les préférences connues de chaque espèce. C'est une aide pour choisir quand sortir, pas une garantie.</p>`;
  el.querySelectorAll('[data-fb]').forEach(b=>b.onclick=()=>{setSpFeedback(sp.id,+b.dataset.fb);toast(spFeedback(sp.id)?'Noté : '+SP_FB_WORD[+b.dataset.fb].toLowerCase()+' ici (rayon de 8 km)':'Avis retiré');renderWin();renderCond()});
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=e=>{e.preventDefault();S.sel=b.dataset.s;renderWin();const c=$('#wsp [aria-pressed=true]');if(c&&c.scrollIntoView)c.scrollIntoView({inline:'center',block:'nearest'})});
  const sel=$('#wsp [aria-pressed=true]');if(sel&&sel.scrollIntoView)sel.scrollIntoView({inline:'center',block:'nearest'});
  el.querySelectorAll('.dayrow[data-t]').forEach(b=>b.onclick=()=>{if(!b.dataset.t)return;S.t=+b.dataset.t;renderTimebar();onTime();renderWin()});
}

