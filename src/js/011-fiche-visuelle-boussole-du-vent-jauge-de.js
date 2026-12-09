/* ---------- Fiche visuelle : boussole du vent, jauge de marée, houle, eau, jauges d'espèces ---------- */
function silhouette(id){
  if(id==='sole'||id==='plie')return '<path d="M2 10c0-6 10-9 20-8 7 1 11 4 11 8s-4 7-11 8C12 19 2 16 2 10z"/><path d="M33 10l5-5v10z"/><circle cx="8" cy="7" r="1.3" fill="var(--panel)"/>';
  if(id==='seiche'||id==='encornet')return '<path d="M1 10c3-6 13-7 20-5 4 1 6 3 6 5s-2 4-6 5c-7 2-17 1-20-5z"/><path d="M26 8c4-1 7-3 10-5M27 10h10M26 12c4 1 7 3 10 5" stroke="var(--ink)" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="21" cy="9" r="1.3" fill="var(--panel)"/>';
  if(id==='mulet')return '<path d="M2 10c6-6 17-7 27-3l7-5v16l-7-5C19 17 8 16 2 10z"/><circle cx="8" cy="9" r="1.4" fill="var(--panel)"/>';
  if(id==='maquereau')return '<path d="M1 10c7-6 18-7 28-3l8-6v18l-8-6C19 17 8 16 1 10z"/><path d="M10 6l3 3M14 5l3 3M18 5l3 3" stroke="var(--panel)" stroke-width="1.2"/><circle cx="6" cy="9" r="1.3" fill="var(--panel)"/>';
  if(id==='dorade')return '<path d="M2 11C6 2 20 0 28 7l8-5v17l-8-5C20 21 6 20 2 11z"/><circle cx="8" cy="9" r="1.5" fill="var(--panel)"/><path d="M8 6c1 0 2 1 2 2" stroke="#e8a200" stroke-width="1.4" fill="none"/>';
  return '<path d="M1 10c6-7 18-8 28-4l8-5v18l-8-5C19 18 7 17 1 10z"/><path d="M12 3l5-2 3 4" /><circle cx="7" cy="9" r="1.4" fill="var(--panel)"/>';
}
function heroSkeleton(){
  return `<div class="hcell"><div class="lab">Vent</div><svg viewBox="0 0 64 64" width="58" height="58"><circle cx="32" cy="32" r="29" fill="var(--panel)" stroke="var(--line)"/><text x="32" y="11" font-size="8" text-anchor="middle" fill="var(--mute)">N</text><text x="32" y="60" font-size="8" text-anchor="middle" fill="var(--mute)">S</text><text x="58" y="35" font-size="8" text-anchor="middle" fill="var(--mute)">E</text><text x="6" y="35" font-size="8" text-anchor="middle" fill="var(--mute)">O</text><g class="rot" id="hwa"><path d="M32 12l8 20h-5v16h-6V32h-5z" fill="var(--mag)"/></g></svg><div><div class="big"><span id="hws">–</span><small> km/h</small></div><div class="det" id="hwd">–</div></div></div>
  <div class="hcell"><div class="lab">Marée</div><svg viewBox="0 0 40 60" width="34" height="52"><defs><clipPath id="tclip"><rect x="2" y="2" width="36" height="56" rx="10"/></clipPath></defs><rect x="2" y="2" width="36" height="56" rx="10" fill="var(--panel)" stroke="var(--line)"/><g clip-path="url(#tclip)"><g class="water" id="hwater"><path class="wave" d="M0 0q6-4 12 0t12 0 12 0 12 0 12 0 12 0v80H0z" fill="var(--sea)" opacity=".85"/></g></g><path id="htarrow" d="M20 22l-6 8h12z" fill="#fff" opacity=".95"/></svg><div><div class="big" style="font-size:14.5px;white-space:nowrap" id="htp">–</div><div class="det" id="htn">–</div></div></div>
  <div class="hcell"><div class="lab">Houle</div><svg viewBox="0 0 64 40" width="58" height="36"><path d="M2 26c6-10 12-10 18 0s12 10 18 0 12-10 18 0" fill="none" stroke="var(--sea)" stroke-width="4" stroke-linecap="round"/><path d="M2 36c6-6 12-6 18 0s12 6 18 0 12-6 18 0" fill="none" stroke="var(--sea)" stroke-width="2.5" opacity=".5" stroke-linecap="round"/><g class="rot" id="hsa" style="transform-origin:54px 10px"><path d="M54 3l4 8h-3v6h-2v-6h-3z" fill="var(--ink)"/></g></svg><div><div class="big"><span id="hsh">–</span><small> m</small></div><div class="det" id="hsd">–</div></div></div>
  <div class="hcell"><div class="lab">Eau</div><svg viewBox="0 0 24 56" width="20" height="48"><rect x="8" y="3" width="8" height="38" rx="4" fill="var(--panel)" stroke="var(--line)"/><rect class="water" id="hth" x="10" y="8" width="4" height="34" rx="2" fill="#e5591c" style="transform-box:fill-box;transform-origin:50% 100%"/><circle cx="12" cy="46" r="7" fill="#e5591c"/></svg><div><div class="big"><span id="hst">–</span><small> °C</small></div><div class="det" id="hsa2">–</div></div></div>`;
}
function countTo(el,to,dec=0){if(!el)return;if(to==null||isNaN(to)){el.textContent='—';return}const from=parseFloat(String(el.dataset.v||'0'))||0;el.dataset.v=to;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(to-from)<.05){el.textContent=to.toLocaleString('fr-FR',{minimumFractionDigits:dec,maximumFractionDigits:dec});return}
  const t0=performance.now(),d=550;const f=now=>{const k=Math.min(1,(now-t0)/d),e=1-Math.pow(1-k,3),v=from+(to-from)*e;el.textContent=v.toLocaleString('fr-FR',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function gridHTML(h){
  return sortieHTML(h)+`<div class="cell"><div class="k">Rafales</div><div class="v num">${r0(h.gust)} <small>km/h</small></div><div class="sub">${r0(h.wind/1.852)} nd de vent moyen</div></div>
    <div class="cell"><div class="k">Pression</div><div class="v num">${r0(h.press)} <small>hPa</small></div><div class="sub">${h.dp==null?'':(h.dp>0?'+':'')+r1(h.dp)+' hPa/3 h'}</div></div>
    <div class="cell"><div class="k">Courant</div><div class="v num">${h.cur==null?'—':r1(h.cur/1.852)} <small>nd</small></div><div class="sub">${h.curdir==null?'':'vers '+dirName(h.curdir)}</div></div>${ensCell(h)}
    ${h.tide&&h.tide.coef!=null?`<div class="cell"><div class="k">Coefficient</div><div class="v num">${h.tide.coef}</div><div class="sub">${coefWord(h.tide.coef)}</div></div>`:''}
    <div class="cell"><div class="k">Lune</div><div class="v num" style="font-size:16px">${h.moon.name}</div><div class="sub">${Math.round(h.moon.illum*100)} % éclairée</div></div>
    <div class="cell"><div class="k">Lumière</div><div class="v num" style="font-size:16px">${({aube:'Aube',jour:'Jour',crepuscule:'Crépuscule',nuit:'Nuit'})[h.light]}</div><div class="sub">${(()=>{const sn=S.data.suns.find(s=>h.t>=s.day&&h.t<s.day+864e5);return sn?'lever '+fT(sn.rise)+' · coucher '+fT(sn.set):''})()}</div></div>
    <div class="cell"><div class="k">Pluie</div><div class="v num">${r1(h.rain)} <small>mm/h</small></div><div class="sub">${r0(h.rain12)} mm sur 12 h</div></div>`;
}
function updateHero(first){
  if(!S.data||!$('#hero'))return;const D=S.data,h=D.hours[nowIdx()];
  const rot=(id,deg)=>{const e=$('#'+id);if(e)e.style.transform=`rotate(${deg}deg)`};
  rot('hwa',(h.wdir??0)+180);countTo($('#hws'),h.wind!=null?Math.round(h.wind):null);$('#hwd').textContent=`${dirName(h.wdir)} · raf. ${r0(h.gust)}`;
  const tp=h.tide&&h.tide.weak?'Faible':h.tide?({montant:'Montante',descendant:'Descend.',haute:'Pleine mer',basse:'Basse mer'})[h.tide.phase]:'—';$('#htp').textContent=tp;
  const nx=D.ex.find(e=>e.t>h.t);$('#htn').textContent=h.tide&&h.tide.weak?`marnage ${r0((D.tideRange||0)*100)} cm`:nx?`${nx.type} ${fT(nx.t)}${h.tide&&h.tide.coef?' · coef '+h.tide.coef:''}`:'';
  let lvl=.5;if(h.tide&&h.tide.frac!=null){const f=h.tide.frac;lvl=h.tide.rising?(1-Math.cos(Math.PI*f))/2:(1+Math.cos(Math.PI*f))/2}
  const w=$('#hwater');if(w)w.style.transform=`translateY(${(52-lvl*44).toFixed(1)}px)`;
  const ta=$('#htarrow');if(ta){ta.style.display=h.tide&&(h.tide.phase==='montant'||h.tide.phase==='descendant')?'':'none';ta.setAttribute('transform',h.tide&&h.tide.phase==='descendant'?'rotate(180 20 30)':'');ta.setAttribute('d',`M20 ${Math.max(10,52-lvl*44-14)}l-6 8h12z`)}
  rot('hsa',(h.wvdir??0)+180);countTo($('#hsh'),h.wave,1);$('#hsd').textContent=h.wper!=null?`${r0(h.wper)} s · ${dirName(h.wvdir)}`:'—';
  countTo($('#hst'),h.sst,1);$('#hsa2').textContent=h.temp!=null?`air ${r0(h.temp)}°`:'';
  const th=$('#hth');if(th&&h.sst!=null)th.style.transform=`scaleY(${Math.max(.15,Math.min(1,(h.sst+2)/26)).toFixed(2)})`;
  const ct=$('#ctime');if(ct)ct.textContent=S.t==null?'Détails · maintenant':'Détails · '+fD(h.t)+' '+fT(h.t);
  const cg=$('#cgrid');if(cg&&!first)cg.innerHTML=gridHTML(h);
  const ctx={hab:S.sub},list=SPECIES.map(P).map(sp=>{const sc=score(sp,h,ctx).s,L0=spLocal(sp);return {sp,sc,L0,s:spChance(sp,sc,L0)}});
  const box=$('#gauges');if(box){const near=new Set(SPECIES.filter(sp=>spLocal(sp).r>=SP_MIN).map(sp=>sp.id)),order=[...list].sort((a,b)=>(spTier(b.L0.r)-spTier(a.L0.r))||((near.has(b.sp.id)&&isTarget(b.sp.id))-(near.has(a.sp.id)&&isTarget(a.sp.id)))||(b.s-a.s));ptBest(list);
    order.forEach(({sp,s},i)=>{const b=box.querySelector(`[data-g2="${sp.id}"]`);if(!b)return;b.style.order=i;b.classList.toggle('poss',spTier(list.find(x=>x.sp.id===sp.id).L0.r)===1);const ring=b.querySelector('.ring');
      const q=chanceQ(s),apply=()=>{ring.style.strokeDashoffset=(169.6*(1-s/100)).toFixed(1);ring.style.stroke=q[2]};
      if(first)requestAnimationFrame(()=>requestAnimationFrame(apply));else apply();
      const scEl=b.querySelector('.sc');scEl.textContent=q[1];scEl.style.color=q[2];const L1=list.find(x=>x.sp.id===sp.id);b.title=`Chances ${s}/100 · conditions du moment ${L1.sc}/100 · présence ici ${Math.round(L1.L0.r*100)} %${L1.L0.fb!=null?' (ton avis : '+SP_FB_WORD[L1.L0.fb].toLowerCase()+')':''}`});}
}

function winCard(sp,w){
  const r=reasons(w.peak.f);
  return `<div class="win" data-sp="${sp.id}" style="cursor:pointer"><div class="score num" style="background:${scoreCol(w.peak.s)}">${w.peak.s}</div>
  <div><div><b>${esc(sp.name)}</b> · ${fD(w.start)} ${fT(w.start)}–${fT(w.end+3600000)}</div>
  <div class="why">${r.best.map(k=>'✓ '+LABELS[k]).join(' · ')}${r.worst.length?' · <span style="color:var(--warn)">'+r.worst.map(k=>'✗ '+LABELS[k]).join(' · ')+'</span>':''}</div></div></div>`;
}

const ro=new ResizeObserver(()=>drawTide());
function drawTide(){
  const f=$('#tfig');if(!f||!S.data)return;ro.observe(f);
  const s=f.querySelector('svg'),W=f.clientWidth,H=f.clientHeight;if(!W)return;
  const now=Date.now(),tc=tNow(),st0=Math.min(now,tc-12*36e5)-6*36e5,hs=S.data.hours.filter(h=>h.t>=st0&&h.t<=st0+78*36e5);if(hs.length<2){s.innerHTML='';return}
  const t0=hs[0].t,t1=hs[hs.length-1].t,x=t=>28+(W-36)*(t-t0)/(t1-t0);
  const sl=hs.map(h=>h.sl).filter(v=>v!=null),lo=Math.min(...sl),hi=Math.max(...sl);
  const wv=hs.map(h=>h.wave).filter(v=>v!=null),wmax=Math.max(1,...wv);
  const y=v=>12+(H-34)*(1-(v-lo)/((hi-lo)||1)),yw=v=>12+(H-34)*(1-v/wmax);
  let g='';
  const cw=(W-36)/(hs.length-1);
  hs.forEach(h=>{if(h.light==='nuit')g+=`<rect x="${(x(h.t)-cw/2).toFixed(1)}" y="8" width="${(cw+.5).toFixed(1)}" height="${H-30}" fill="var(--soft)"/>`}); // nuits
  hs.forEach(h=>{const d=new Date(h.t);if(d.getHours()===0)g+=`<line x1="${x(h.t)}" x2="${x(h.t)}" y1="8" y2="${H-22}" stroke="var(--line)"/><text x="${x(h.t)+4}" y="${H-8}" font-size="11" fill="var(--mute)">${d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})}</text>`});
  if(sl.length){g+=`<path d="${hs.filter(h=>h.sl!=null).map((h,i)=>(i?'L':'M')+x(h.t).toFixed(1)+','+y(h.sl).toFixed(1)).join('')}" fill="none" stroke="var(--sea)" stroke-width="2.4"/>`;
    S.data.ex.filter(e=>e.t>=t0&&e.t<=t1).forEach(e=>{g+=`<text x="${x(e.t)}" y="${e.type==='PM'?y(e.h)-5:y(e.h)+14}" font-size="10.5" text-anchor="middle" fill="var(--ink)">${fT(e.t)}</text>`})}
  if(wv.length)g+=`<path d="${hs.filter(h=>h.wave!=null).map((h,i)=>(i?'L':'M')+x(h.t).toFixed(1)+','+yw(h.wave).toFixed(1)).join('')}" fill="none" stroke="var(--mag)" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  if(now>=t0&&now<=t1)g+=`<line x1="${x(now)}" x2="${x(now)}" y1="6" y2="${H-22}" stroke="var(--mute)" stroke-width="1" stroke-dasharray="2 3"/>`;
  if(tc>=t0&&tc<=t1){const hh=S.data.hours[nowIdx()];g+=`<line x1="${x(tc)}" x2="${x(tc)}" y1="6" y2="${H-22}" stroke="var(--mag)" stroke-width="2"/>`;if(hh&&hh.sl!=null)g+=`<circle cx="${x(tc)}" cy="${y(hh.sl)}" r="5" fill="var(--mag)" stroke="#fff" stroke-width="2"/>`}
  if(wv.length)g+=`<text x="2" y="16" font-size="10" fill="var(--mag)">${r1(wmax)} m</text>`;
  s.innerHTML=g;
}

