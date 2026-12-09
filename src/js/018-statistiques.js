/* ---------- Statistiques ---------- */
function renderStats(){
  const el=$('#p-stats'),cs=DB.catches;
  if(!cs.length){el.innerHTML=`<div class="empty">${emptyArt}<h2>Tes statistiques</h2><p>Dès les premières prises, tu verras ici tes espèces, tailles, contenus stomacaux et les conditions qui te réussissent.</p></div>`+chassesStats(CH.filter);chassesStatsBind(el,renderStats);return}
  const by={};cs.forEach(c=>{const k=c.species==='autre'?(c.other||'Autre'):spName(c.species);(by[k]=by[k]||[]).push(c)});
  const sp=Object.entries(by).sort((a,b)=>b[1].length-a[1].length),max=sp[0][1].length;
  const tally=(arr,fn)=>{const t={};arr.forEach(c=>{[].concat(fn(c)||[]).forEach(v=>{if(v!=null&&v!=='')t[v]=(t[v]||0)+1})});return Object.entries(t).sort((a,b)=>b[1]-a[1])};
  const bars=(rows,tot)=>rows.map(([k,v])=>`<div class="statrow"><span>${esc(k)}</span><div class="meter"><b style="width:${Math.round(v/tot*100)}%"></b></div><span class="num">${v}</span></div>`).join('');
  const withC=cs.filter(c=>c.cond);
  el.innerHTML=`<h2>Statistiques</h2><div class="sub">${cs.length} prises · ${cs.filter(c=>c.released).length} relâchées</div>
  <h3>Par espèce</h3>
  ${sp.map(([k,a])=>{const sz=a.map(c=>+c.size).filter(Boolean);return `<div class="statrow"><span>${esc(k)}</span><div class="meter"><b style="width:${Math.round(a.length/max*100)}%"></b></div><span class="num">${a.length}</span></div>${sz.length?`<div class="sub" style="margin:-2px 0 6px 118px">moy. ${r1(sz.reduce((x,y)=>x+y,0)/sz.length)} cm · max ${r1(Math.max(...sz))} cm</div>`:''}`}).join('')}
  <h3>Contenus stomacaux</h3>${(()=>{const t=tally(cs,c=>c.food);return t.length?bars(t.slice(0,8),cs.filter(c=>c.food&&c.food.length).length):'<p class="sub">Pas encore renseigné.</p>'})()}
  <h3>Phase de marée des prises</h3>${withC.length?bars(tally(withC,c=>({montant:'Montant',descendant:'Descendant',haute:'Étale haute',basse:'Étale basse'})[c.cond.tide]),withC.length):'<p class="sub">Aucune prise avec conditions.</p>'}
  <h3>Moment de la journée</h3>${withC.length?bars(tally(withC,c=>({aube:'Aube',jour:'Jour',crepuscule:'Crépuscule',nuit:'Nuit'})[c.cond.light]),withC.length):''}
  <h3>Techniques</h3>${bars(tally(cs,c=>c.tech),cs.length)}
  <h3>Leurres et appâts qui marchent</h3>${(()=>{const nl=v=>{v=String(v||'').trim();return v?v[0].toUpperCase()+v.slice(1).toLowerCase():''};const wl=cs.filter(c=>nl(lureKey(c)));if(!wl.length)return '<p class="sub">Renseigne le leurre ou l\'appât dans tes prises pour voir ce qui marche.</p>';
    const t=tally(wl,c=>nl(lureKey(c)));const best=Object.entries(by).map(([k,a])=>{const tt=tally(a,c=>nl(lureKey(c)));return tt.length?`<div class="sub">${esc(k)} : <b>${esc(tt[0][0])}</b> (${tt[0][1]} prise${tt[0][1]>1?'s':''})</div>`:''}).join('');
    const ctx=t.slice(0,4).map(([l])=>{const a=wl.filter(c=>nl(lureKey(c))===l&&c.cond);if(a.length<2)return '';const L1=tally(a,c=>({aube:'aube',jour:'jour',crepuscule:'crépuscule',nuit:'nuit'})[c.cond.light])[0],T1=tally(a,c=>({montant:'à la montante',descendant:'à la descente',haute:'à l\'étale haute',basse:'à l\'étale basse'})[c.cond.tide])[0];return `<div class="sub">${esc(l)} : surtout ${L1?esc(L1[0]):''}${T1?', '+esc(T1[0]):''}</div>`}).join('');
    return bars(t.slice(0,8),wl.length)+'<div style="margin-top:8px">'+best+'</div>'+(ctx?'<div style="margin-top:6px">'+ctx+'</div>':'')})()}
  ${outingStats()}
  ${chassesStats(CH.filter)}
  <h3>Indice personnel</h3>
  <label class="row" style="gap:8px"><input type="checkbox" id="perso" ${S.perso?'checked':''} style="width:20px;height:20px"> Ajuster l'indice avec mes prises</label>
  <p class="note">Dès 5 prises d'une espèce avec conditions enregistrées, ses préférences de marée et de lumière sont ajustées à 40 % sur ta répartition réelle (par exemple, si tes bars sortent surtout au crépuscule en début de montant, ces créneaux pèsent plus). Une chasse observée compte pour une demi-prise. Avec au moins 2 sorties enregistrées (bredouilles comprises), le calcul se fait en prises par heure de pêche : un créneau où tu pêches souvent sans rien prendre perd du poids. Espèces concernées : ${SPECIES.map(P).filter(x=>x.personal).map(x=>esc(x.name)+' ('+x.personal+' prises'+(x.chasses?', '+x.chasses+' chasses':'')+(x.effort?', '+x.effort+' h de pêche':'')+')').join(', ')||'aucune pour l\'instant'}.</p>`;
  chassesStatsBind(el,renderStats);
  $('#perso').onchange=e=>{S.perso=e.target.checked;try{localStorage.setItem('etale.perso',S.perso?'1':'0')}catch(err){}condCache.clear();renderWin();renderCond()};
}

