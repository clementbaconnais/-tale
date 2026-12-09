/* ---------- Carnet : mesure sur photo ---------- */
const REFS=[['Carte bancaire (longueur)',8.56],['Billet de 10 € (longueur)',12.7],['Canette 33 cl (hauteur)',11.5],['Autre (je saisis la longueur)',0]];
function measurePhoto(src,onDone){
  const o=document.createElement('div');o.id='measure';
  o.innerHTML=`<div class="mbox"><div class="row" style="justify-content:space-between"><b id="mStep">1. Touche les deux extrémités de la référence</b><button class="btn sm" id="mX">Fermer</button></div>
   <div class="row" style="margin:8px 0"><select class="sel" id="mRef">${REFS.map(([l,v],i)=>`<option value="${i}">${l}</option>`).join('')}</select><input id="mLen" type="number" step="0.1" placeholder="cm" style="width:80px;display:none" class="sel"></div>
   <canvas id="mCv"></canvas><div class="row" style="justify-content:space-between;margin-top:8px"><span class="num" id="mRes" style="font:700 22px 'Barlow Semi Condensed',sans-serif"></span><div class="row"><button class="btn" id="mRe">Recommencer</button><button class="btn pri" id="mOk" disabled>Utiliser</button></div></div>
   <p class="note">Pose la référence à plat contre le poisson et photographie bien d'aplomb : la mesure n'est fiable que si la référence et le poisson sont dans le même plan.</p></div>`;
  document.body.appendChild(o);
  const img=new Image(),cv=$('#mCv'),ctx=cv.getContext('2d'),pts=[];let k=1,res=null;
  const refLen=()=>{const i=+$('#mRef').value;return REFS[i][1]||+$('#mLen').value||0};
  const draw=()=>{ctx.drawImage(img,0,0,cv.width,cv.height);pts.forEach((p,i)=>{ctx.fillStyle=i<2?'#ffb000':'#ff2d8a';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,7,0,7);ctx.fill();ctx.stroke()});
    [[0,1,'#ffb000'],[2,3,'#ff2d8a']].forEach(([a,b,c])=>{if(pts[b]){ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.stroke()}})};
  const upd=()=>{const L0=refLen();$('#mStep').textContent=pts.length<2?'1. Touche les deux extrémités de la référence':pts.length<4?'2. Touche le bout du museau puis le bout de la queue':'Mesure terminée (fais glisser un point pour l\'ajuster)';
    res=null;if(pts.length===4&&L0){const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);res=Math.round(L0*d(pts[2],pts[3])/d(pts[0],pts[1])*2)/2}
    $('#mRes').textContent=res?`≈ ${r1(res)} cm`:pts.length===4?'Indique la longueur de la référence':'';$('#mOk').disabled=!res;draw()};
  img.onload=()=>{const W=Math.min(innerWidth-40,900),H=Math.min(innerHeight*.6,700);k=Math.min(W/img.width,H/img.height);cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);upd()};
  img.src=src;
  let drag=-1;const at=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  cv.onpointerdown=e=>{const q=at(e);drag=pts.findIndex(p=>Math.hypot(p.x-q.x,p.y-q.y)<22);if(drag<0&&pts.length<4){pts.push(q);drag=pts.length-1}if(drag>=0)cv.setPointerCapture(e.pointerId);upd()};
  cv.onpointermove=e=>{if(drag<0)return;pts[drag]=at(e);upd()};cv.onpointerup=cv.onpointercancel=()=>{drag=-1};
  $('#mRef').onchange=()=>{$('#mLen').style.display=REFS[+$('#mRef').value][1]?'none':'';upd()};$('#mLen').oninput=upd;
  $('#mRe').onclick=()=>{pts.length=0;upd()};$('#mX').onclick=()=>o.remove();$('#mOk').onclick=()=>{onDone(res);o.remove()};
}

