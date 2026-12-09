/* ---------- Fiabilité de la prévision : écart entre 4 modèles météo sur le vent ---------- */
const ENS_MODELS=['ecmwf_ifs025','icon_seamless','gfs_seamless','meteofrance_seamless'];
async function ensLoad(lat,lon){
  const j=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=wind_speed_10m&models=${ENS_MODELS.join(',')}&forecast_days=7&timezone=auto&timeformat=unixtime`);
  const H=j.hourly,keys=Object.keys(H).filter(k=>k.startsWith('wind_speed_10m'));
  return {times:H.time.map(t=>t*1000),vals:H.time.map((_,i)=>keys.map(k=>H[k][i]).filter(v=>v!=null))};
}
function ensAt(t){const E=S.ens;if(!E)return null;let i=E.times.findIndex(x=>x>t)-1;if(i<0)i=0;const v=E.vals[i];if(!v||v.length<2)return null;
  const mn=Math.min(...v),mx=Math.max(...v),sp=mx-mn,mean=v.reduce((a,b)=>a+b,0)/v.length;
  const lvl=sp<=8||sp<=.25*mean?0:sp<=15||sp<=.45*mean?1:2;
  return {mn,mx,sp,n:v.length,lvl,word:['fiable','moyenne','incertaine'][lvl]}}
function ensCell(h){const e=ensAt(h.t);if(!e)return '';
  return `<div class="cell"><div class="k">Fiabilité vent</div><div class="v num" style="font-size:16px;color:${['var(--ok,#2fa36b)','#b37400','var(--bad,#c0136c)'][e.lvl]}">${e.word[0].toUpperCase()+e.word.slice(1)}</div><div class="sub">${e.n} modèles : ${r0(e.mn)} à ${r0(e.mx)} km/h</div></div>`}

