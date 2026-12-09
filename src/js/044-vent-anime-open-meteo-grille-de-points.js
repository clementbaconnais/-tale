/* ---------- Vent animé (Open-Meteo, grille de points) ---------- */
const WIND={on:false,data:null,hi:0,cv:null,ctx:null,parts:[],raf:0,moving:false,t:null,box:null};
const WIND_COL=[[10,'#3a86c8'],[20,'#2fa36b'],[30,'#e8a200'],[40,'#e5591c'],[999,'#c0136c']];
const bft=k=>{const b=[1,6,12,20,29,39,50,62,75,89,103,118];let i=0;while(i<b.length&&k>=b[i])i++;return 'force '+i+' Beaufort'};
function windColor(k){for(const [l,c] of WIND_COL)if(k<l)return c;return '#c0136c'}
function toggleWind(on){
  WIND.on=on===undefined?!WIND.on:on;
  if(WIND.on){if(!WIND.cv){WIND.cv=document.createElement('canvas');WIND.cv.className='windcv';map.getContainer().appendChild(WIND.cv);WIND.ctx=WIND.cv.getContext('2d')}
    WIND.cv.style.display='block';$('#windbox').classList.add('on');loadWind(true)}
  else{cancelAnimationFrame(WIND.raf);if(WIND.cv){WIND.cv.style.display='none';WIND.ctx.clearRect(0,0,WIND.cv.width,WIND.cv.height)}$('#windbox').classList.remove('on')}
  renderBar();
}
async function loadWind(force){
  if(!WIND.on)return;
  const b=map.getBounds().pad(.25),s=b.getSouth(),n=b.getNorth(),w=b.getWest(),e=b.getEast();
  if(!force&&WIND.data&&WIND.data.s<=map.getBounds().getSouth()&&WIND.data.n>=map.getBounds().getNorth()&&WIND.data.w<=map.getBounds().getWest()&&WIND.data.e>=map.getBounds().getEast()&&Math.abs(WIND.data.z-map.getZoom())<3){startWind();return}
  const NX=8,NY=8,lats=[],lons=[];
  for(let i=0;i<NY;i++)for(let j=0;j<NX;j++){lats.push((s+(n-s)*i/(NY-1)).toFixed(3));lons.push((w+(e-w)*j/(NX-1)).toFixed(3))}
  $('#windbox').innerHTML='<span class="spin"></span> Chargement du vent…';
  try{const r=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lats.join(',')}&longitude=${lons.join(',')}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&forecast_days=7&timezone=auto&timeformat=unixtime`);
    const arr=Array.isArray(r)?r:[r];const times=arr[0].hourly.time.map(t=>t*1000);
    const now=Date.now();let h0=times.findIndex(t=>t>now)-1;if(h0<0)h0=0;
    WIND.data={s,n,w,e,z:map.getZoom(),NX,NY,times,h0,spd:arr.map(p=>p.hourly.wind_speed_10m),dir:arr.map(p=>p.hourly.wind_direction_10m),gst:arr.map(p=>p.hourly.wind_gusts_10m)};
    WIND.hi=windIdx();
    windBox();startWind();
  }catch(err){$('#windbox').innerHTML='Vent indisponible pour le moment.'}
}
function windIdx(){const D=WIND.data;if(!D)return 0;const t=tNow();let i=D.times.findIndex(x=>x>t)-1;if(i<0)i=t>=D.times[D.times.length-1]?D.times.length-1:0;return i}
function windBox(){
  const D=WIND.data;if(!D)return;
  const c=map.getCenter(),v=windAt(c.lat,c.lng);
  $('#windbox').innerHTML=`<b>Vent ${S.t==null?'maintenant':fD(D.times[WIND.hi])+' '+fT(D.times[WIND.hi])}</b> · ${v?`${r0(v.k)} km/h ${dirName(v.from)}, rafales ${r0(v.g)}`:'hors zone'}`;
  L.DomEvent.disableClickPropagation($('#windbox'));
}
function windAt(lat,lon){
  const D=WIND.data;if(!D)return null;const fx=(lon-D.w)/(D.e-D.w)*(D.NX-1),fy=(lat-D.s)/(D.n-D.s)*(D.NY-1);
  if(fx<0||fy<0||fx>D.NX-1||fy>D.NY-1)return null;
  const x0=Math.min(D.NX-2,Math.floor(fx)),y0=Math.min(D.NY-2,Math.floor(fy)),tx=fx-x0,ty=fy-y0,h=WIND.hi;
  let u=0,v=0,k=0,g=0;
  for(const [dx,dy,wt] of [[0,0,(1-tx)*(1-ty)],[1,0,tx*(1-ty)],[0,1,(1-tx)*ty],[1,1,tx*ty]]){const i=(y0+dy)*D.NX+(x0+dx),sp=D.spd[i][h],d=D.dir[i][h]*Math.PI/180;
    if(sp==null||d==null)continue;u+=wt*(-sp*Math.sin(d));v+=wt*(-sp*Math.cos(d));k+=wt*sp;g+=wt*(D.gst[i][h]||0)}
  return {u,v,k,g,from:(Math.atan2(-u,-v)*180/Math.PI+360)%360};
}
function sizeCanvas(){const c=map.getSize(),dpr=Math.min(2,devicePixelRatio||1);WIND.cv.width=c.x*dpr;WIND.cv.height=c.y*dpr;WIND.cv.style.width=c.x+'px';WIND.cv.style.height=c.y+'px';WIND.ctx.setTransform(dpr,0,0,dpr,0,0);WIND.dpr=dpr}
function seedParts(){if(!WIND.cv)return;const c=map.getSize(),n=Math.round(Math.min(1400,c.x*c.y/450));WIND.parts=[...new Array(n)].map(()=>({x:Math.random()*c.x,y:Math.random()*c.y,a:Math.floor(Math.random()*80)}));WIND.ctx.clearRect(0,0,c.x,c.y)}
function startWind(){
  if(!WIND.on||!WIND.data)return;cancelAnimationFrame(WIND.raf);sizeCanvas();seedParts();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step=()=>{
    if(!WIND.on)return;const ctx=WIND.ctx,c=map.getSize();
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle='rgba(0,0,0,.9)';ctx.fillRect(0,0,c.x,c.y);ctx.globalCompositeOperation='source-over';
    ctx.lineWidth=2;ctx.lineCap='round';
    for(const p of WIND.parts){
      const ll=map.containerPointToLatLng([p.x,p.y]),wv=windAt(ll.lat,ll.lng);
      if(!wv||p.a>90){p.x=Math.random()*c.x;p.y=Math.random()*c.y;p.a=0;continue}
      const sc=.045,nx=p.x+wv.u*sc,ny=p.y-wv.v*sc;
      ctx.strokeStyle=windColor(wv.k);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.stroke();
      p.x=nx;p.y=ny;p.a++;if(p.x<0||p.y<0||p.x>c.x||p.y>c.y)p.a=999;
    }
    if(!reduce)WIND.raf=requestAnimationFrame(step);
  };
  if(reduce){for(let i=0;i<40;i++)step()}else WIND.raf=requestAnimationFrame(step);
}
map.on('movestart zoomstart',()=>{if(!WIND.on)return;cancelAnimationFrame(WIND.raf);if(WIND.ctx){const c=map.getSize();WIND.ctx.clearRect(0,0,c.x,c.y)}});
map.on('moveend zoomend resize',()=>{if(!WIND.on)return;clearTimeout(WIND.t);WIND.t=setTimeout(()=>{loadWind(false);windBox()},250)});

