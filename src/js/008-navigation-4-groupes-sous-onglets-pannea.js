/* ---------- Navigation : 4 groupes, sous-onglets, panneau glissant ---------- */
const GROUP={cond:'spot',win:'prev',plan:'prev',find:'find',log:'log',stats:'log',sea:'sea',prep:'sea'};
const SUB={prev:[['win','Fenêtres'],['plan','Planifier']],log:[['log','Carnet'],['stats','Stats']],sea:[['sea','Navigation'],['prep','Préparer']]};
const NAV={last:{spot:'cond',prev:'win',find:'find',log:'log',sea:'sea'},tab:'cond'};
function showTab(p,opt={}){
  const g=GROUP[p];NAV.tab=p;NAV.last[g]=p;
  document.querySelectorAll('#bnav button').forEach(b=>b.setAttribute('aria-current',b.dataset.g===g));
  document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id==='p-'+p));
  const sn=$('#subnav');if(SUB[g]){sn.classList.add('on');sn.innerHTML=SUB[g].map(([k,l])=>`<button data-sp2="${k}" aria-pressed="${k===p}">${l}</button>`).join('');sn.querySelectorAll('[data-sp2]').forEach(b=>b.onclick=()=>showTab(b.dataset.sp2))}else{sn.classList.remove('on');sn.innerHTML=''}
  $('#panes').scrollTop=0;
  if(p==='stats')renderStats();if(p==='log')renderLog();if(p==='plan')renderPlan();if(p==='find')renderFind();crossDraw();if(p==='win')renderWin();if(p==='sea')renderSea();if(p==='prep')renderPrep();
  if(opt.snap)setSnap(opt.snap);else if((SHEET.snap==='peek'||SHEET.snap==='mini')&&p!=='cond')setSnap('half');
}
document.querySelectorAll('#bnav button').forEach(b=>b.onclick=()=>{const g=b.dataset.g,cur=GROUP[NAV.tab]===g;
  if(cur){setSnap(SHEET.snap==='mini'||SHEET.snap==='peek'?'half':SHEET.snap==='half'?'full':'peek');return}
  showTab(NAV.last[g],{snap:SHEET.snap==='peek'?(g==='spot'?'peek':'half'):SHEET.snap})});
const SHEET={snap:'peek',y:0};
function sheetH(){return $('#sheet').getBoundingClientRect().height}
function snapY(n){const H=sheetH(),peek=Math.min(318,H*.52);return n==='full'?0:n==='half'?Math.max(0,H-Math.round(innerHeight*.5)):n==='mini'?H-Math.min(150,H*.3):H-peek}
function setSnap(n){if(innerWidth>=900){SHEET.snap='full';$('#sheet').dataset.snap='full';$('#sheet').style.transform='';return}SHEET.snap=n;$('#sheet').dataset.snap=n;const y=snapY(n);SHEET.y=y;const el=$('#sheet');el.style.transform=`translateY(${y}px)`;
  document.documentElement.style.setProperty('--sheetvis',Math.max(0,sheetH()-y)+'px');}
(()=>{const el=$('#sheet'),panes=$('#panes'),ORDER=['full','half','peek','mini'];let y0=null,start=0,t0=0,moved=false,lastY=0;
  const can=(target,dy)=>{if(innerWidth>=900)return false;if(target.closest('input,select,textarea,.gauges,.heat,.lgrid,.mx'))return false;
    if(target.closest('.panes')&&SHEET.snap==='full'){if(panes.scrollTop>0)return false;if(dy!=null&&dy<0)return false}return true};
  const begin=(y,target)=>{y0=y;lastY=y;start=SHEET.y;t0=Date.now();moved=false;begin.t=target};
  const drag=(y,ev)=>{if(y0==null)return;const dy=y-y0;lastY=y;
    if(!moved){if(Math.abs(dy)<7)return;if(!can(begin.t,dy)){y0=null;return}moved=true;el.classList.add('dragging')}
    const yy=Math.max(0,Math.min(snapY('mini')+30,start+dy));el.style.transform=`translateY(${yy}px)`;SHEET.y=yy;if(ev&&ev.cancelable)ev.preventDefault()};
  const end=()=>{if(y0==null)return;el.classList.remove('dragging');const dy=lastY-y0,v=dy/Math.max(1,Date.now()-t0);y0=null;if(!moved)return;
    let best;if(Math.abs(v)>.45){const i=ORDER.indexOf(SHEET.snap);best=v<0?ORDER[Math.max(0,i-1)]:ORDER[Math.min(ORDER.length-1,i+1)];
      if(v<0&&snapY(best)>SHEET.y)best=ORDER[Math.max(0,ORDER.indexOf(best)-1)];if(v>0&&snapY(best)<SHEET.y)best=ORDER[Math.min(ORDER.length-1,ORDER.indexOf(best)+1)]}
    else best=ORDER.map(n=>[n,snapY(n)]).sort((a,b)=>Math.abs(a[1]-SHEET.y)-Math.abs(b[1]-SHEET.y))[0][0];
    setSnap(best);begin.clickBlock=Date.now()};
  // tactile (iPhone/Android) : touch events non passifs pour bloquer le défilement natif pendant le glissement
  el.addEventListener('touchstart',e=>{if(e.touches.length===1)begin(e.touches[0].clientY,e.target)},{passive:true});
  el.addEventListener('touchmove',e=>{if(e.touches.length===1)drag(e.touches[0].clientY,e)},{passive:false});
  el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);
  // souris
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)begin(e.clientY,e.target)});
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse')drag(e.clientY,e)});addEventListener('pointerup',e=>{if(e.pointerType==='mouse')end()});
  el.addEventListener('click',e=>{if(begin.clickBlock&&Date.now()-begin.clickBlock<350){e.stopPropagation();e.preventDefault()}},true);
  $('#grab').onclick=()=>setSnap(SHEET.snap==='mini'?'peek':SHEET.snap==='peek'?'half':SHEET.snap==='half'?'full':'peek');
  addEventListener('resize',()=>setSnap(SHEET.snap));
})();
$('#fab').onclick=()=>catchForm(null,S.spotId);
$('#fabch').onclick=()=>chasseStart();
/* mode nuit */
try{if(localStorage.getItem('etale.night')==='1')document.documentElement.classList.add('night')}catch(e){}
$('#nightbtn').onclick=()=>{const on=document.documentElement.classList.toggle('night');$('#nightbtn').classList.toggle('on',on);try{localStorage.setItem('etale.night',on?'1':'0')}catch(e){}toast(on?'Mode nuit : lumière rouge, préserve ta vision nocturne':'Mode jour')};
$('#nightbtn').classList.toggle('on',document.documentElement.classList.contains('night'));

