/* ---------- Courants animés (Open-Meteo Marine, modèle Copernicus avec la marée, grille de points) ---------- */
var CUR={on:false,data:null,hi:0,cv:null,ctx:null,parts:[],raf:0,t:null};
/* couleurs vives et chaudes : elles ressortent sur le bleu et le blanc des cartes marines, avec un liseré sombre */
const CUR_COL=[[.5,'#7dffb3'],[1,'#e8ff3a'],[2,'#ffb000'],[3,'#ff5a1f'],[99,'#ff1f8e']];
const curColor=n=>{for(const [l,c] of CUR_COL)if(n<l)return c;return '#c0136c'};
function toggleCur(on){
  CUR.on=on===undefined?!CUR.on:on;lsSet('etale.cur',CUR.on);
  if(CUR.on){if(!CUR.cv){CUR.cv=document.createElement('canvas');CUR.cv.className='windcv curcv';map.getContainer().appendChild(CUR.cv);CUR.ctx=CUR.cv.getContext('2d')}
    CUR.cv.style.display='block';$('#curbox').classList.add('on');loadCur(true)}
  else{cancelAnimationFrame(CUR.raf);if(CUR.cv){CUR.cv.style.display='none';CUR.ctx.clearRect(0,0,CUR.cv.width,CUR.cv.height)}$('#curbox').classList.remove('on')}
  renderBar();
}
async function loadCur(force){
  if(!CUR.on)return;
  const vb=map.getBounds(),b=vb.pad(.2),s=b.getSouth(),n=b.getNorth(),w=b.getWest(),e=b.getEast(),D0=CUR.data;
  if(!force&&D0&&D0.s<=vb.getSouth()&&D0.n>=vb.getNorth()&&D0.w<=vb.getWest()&&D0.e>=vb.getEast()&&Math.abs(D0.z-map.getZoom())<3){startCur();return}
  const NX=8,NY=8,lats=[],lons=[];
  for(let i=0;i<NY;i++)for(let j=0;j<NX;j++){lats.push((s+(n-s)*i/(NY-1)).toFixed(3));lons.push((w+(e-w)*j/(NX-1)).toFixed(3))}
  $('#curbox').innerHTML='<span class="spin"></span> Chargement des courants…';
  try{const r=await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${lats.join(',')}&longitude=${lons.join(',')}&hourly=ocean_current_velocity,ocean_current_direction&forecast_days=7&timezone=auto&timeformat=unixtime`);
    const arr=Array.isArray(r)?r:[r];const times=arr[0].hourly.time.map(t=>t*1000);
    CUR.data={s,n,w,e,z:map.getZoom(),NX,NY,times,spd:arr.map(p=>p.hourly.ocean_current_velocity||[]),dir:arr.map(p=>p.hourly.ocean_current_direction||[])};
    CUR.hi=curIdx();curBox();startCur();
  }catch(err){$('#curbox').innerHTML='Courants indisponibles pour le moment.'}
}
function curIdx(){const D=CUR.data;if(!D)return 0;const t=tNow();let i=D.times.findIndex(x=>x>t)-1;if(i<0)i=t>=D.times[D.times.length-1]?D.times.length-1:0;return i}
/* vitesse en km/h ; direction = vers où va le courant */
function curAt(lat,lon){
  const D=CUR.data;if(!D)return null;const fx=(lon-D.w)/(D.e-D.w)*(D.NX-1),fy=(lat-D.s)/(D.n-D.s)*(D.NY-1);
  if(fx<0||fy<0||fx>D.NX-1||fy>D.NY-1)return null;
  const x0=Math.min(D.NX-2,Math.floor(fx)),y0=Math.min(D.NY-2,Math.floor(fy)),tx=fx-x0,ty=fy-y0,h=CUR.hi;
  let u=0,v=0,k=0,wsum=0;
  for(const [dx,dy,wt] of [[0,0,(1-tx)*(1-ty)],[1,0,tx*(1-ty)],[0,1,(1-tx)*ty],[1,1,tx*ty]]){const i=(y0+dy)*D.NX+(x0+dx),sp=D.spd[i][h],dg=D.dir[i][h];
    if(sp==null||dg==null)continue;const d=dg*Math.PI/180;u+=wt*sp*Math.sin(d);v+=wt*sp*Math.cos(d);k+=wt*sp;wsum+=wt}
  if(wsum<.3)return null;u/=wsum;v/=wsum;k/=wsum;
  return {u,v,k,kn:k/1.852,to:(Math.atan2(u,v)*180/Math.PI+360)%360};
}
function curBox(){
  const D=CUR.data;if(!D)return;const c=map.getCenter(),v=curAt(c.lat,c.lng);
  $('#curbox').innerHTML=`<b>Courant ${S.t==null?'maintenant':fD(D.times[CUR.hi])+' '+fT(D.times[CUR.hi])}</b> · ${v?`${r1(v.kn)} nd vers ${dirName(v.to)}`:'pas de donnée ici (trop près de la côte)'}`;
  L.DomEvent.disableClickPropagation($('#curbox'));
}
function startCur(){
  if(!CUR.on||!CUR.data)return;cancelAnimationFrame(CUR.raf);
  const c=map.getSize(),dpr=Math.min(2,devicePixelRatio||1);CUR.cv.width=c.x*dpr;CUR.cv.height=c.y*dpr;CUR.cv.style.width=c.x+'px';CUR.cv.style.height=c.y+'px';CUR.ctx.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(Math.min(900,c.x*c.y/700));CUR.parts=[...new Array(n)].map(()=>({x:Math.random()*c.x,y:Math.random()*c.y,a:Math.floor(Math.random()*120)}));CUR.ctx.clearRect(0,0,c.x,c.y);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step=()=>{
    if(!CUR.on)return;const ctx=CUR.ctx,c=map.getSize();
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle='rgba(0,0,0,.89)';ctx.fillRect(0,0,c.x,c.y);ctx.globalCompositeOperation='source-over';
    ctx.lineCap='round';
    for(const p of CUR.parts){
      const ll=map.containerPointToLatLng([p.x,p.y]),cv=curAt(ll.lat,ll.lng);
      if(!cv||p.a>130){p.x=Math.random()*c.x;p.y=Math.random()*c.y;p.a=0;continue}
      const sc=.55,nx=p.x+cv.u*sc,ny=p.y-cv.v*sc;
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.lineWidth=3;ctx.strokeStyle=curColor(cv.kn);ctx.stroke();
      p.x=nx;p.y=ny;p.a++;if(p.x<0||p.y<0||p.x>c.x||p.y>c.y)p.a=999;
    }
    if(!reduce)CUR.raf=requestAnimationFrame(step);
  };
  if(reduce){for(let i=0;i<60;i++)step()}else CUR.raf=requestAnimationFrame(step);
}
map.on('movestart zoomstart',()=>{if(!CUR.on)return;cancelAnimationFrame(CUR.raf);if(CUR.ctx){const c=map.getSize();CUR.ctx.clearRect(0,0,c.x,c.y)}});
map.on('moveend zoomend resize',()=>{if(!CUR.on)return;clearTimeout(CUR.t);CUR.t=setTimeout(()=>{loadCur(false);curBox()},250)});
function curTimeChanged(){if(CUR.on&&CUR.data){CUR.hi=curIdx();curBox();startCur()}}
/* vent contre courant : le vent pousse dans un sens, le courant va dans l'autre → mer hachée */
function windVsCurrent(h){
  if(!h||h.cur==null||h.curdir==null||h.wdir==null||h.wind==null)return null;
  const windTo=(h.wdir+180)%360,diff=Math.abs(((h.curdir-windTo)+540)%360-180),kn=h.cur/1.852;
  if(diff<120||kn<.6||h.wind<18)return null;
  const lvl=kn>=1.5&&h.wind>=30?2:1;
  return {lvl,kn,diff,txt:`vent contre courant (${r1(kn)} nd de courant face à ${r0(h.wind)} km/h de vent) : mer ${lvl===2?'très hachée':'hachée'}`};
}

