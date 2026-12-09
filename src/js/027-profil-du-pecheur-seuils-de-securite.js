/* ---------- Profil du pêcheur : seuils de sécurité ---------- */
const PROF_DEF={bord:{label:'Du bord',wind:45,gust:65,wave:3},kayak:{label:'Kayak',wind:20,gust:30,wave:.8},bateau:{label:'Bateau'}};
const boatDef=len=>len<5?{wind:25,gust:40,wave:1}:len<7?{wind:30,gust:45,wave:1.5}:{wind:40,gust:55,wave:2.2};
let PROFILE=lsGet('etale.profile',null)||{type:'bord',boat:5,...PROF_DEF.bord};
function profDefaults(type,boat){return type==='bateau'?boatDef(+boat||5):{wind:PROF_DEF[type].wind,gust:PROF_DEF[type].gust,wave:PROF_DEF[type].wave}}
function applyProfile(){globalThis.__etaleLim={wind:+PROFILE.wind,gust:+PROFILE.gust,wave:+PROFILE.wave,label:PROF_DEF[PROFILE.type].label};condCache.clear()}
applyProfile();
function limWarn(h){const L0=globalThis.__etaleLim;if(!L0||!h)return '';const w=[];
  if((h.wind||0)>L0.wind)w.push(`vent ${r0(h.wind)} km/h (ta limite ${L0.wind})`);if((h.gust||0)>L0.gust)w.push(`rafales ${r0(h.gust)} km/h (limite ${L0.gust})`);if((h.wave||0)>L0.wave)w.push(`houle ${r1(h.wave)} m (limite ${r1(L0.wave)})`);
  return w.length?`<div class="alert" style="grid-column:1/-1;margin:0"><b>Hors de tes limites (${esc(L0.label.toLowerCase())})</b> : ${w.join(', ')}. Les indices de pêche de ces heures sont fortement réduits.</div>`:''}

