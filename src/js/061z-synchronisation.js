/* ---------- Synchronisation du carnet entre appareils (préparée, désactivée tant que SYNC_CFG.url est vide) ---------- */
/* Serveur prévu : Supabase (Postgres + connexion par lien e-mail). Voir docs/synchro.md pour l'activer. */
const SYNC_CFG={url:'',key:''};
const SYNC={on:()=>!!(SYNC_CFG.url&&SYNC_CFG.key),sess:lsGet('etale.sync.sess',null),at:lsGet('etale.sync.at',0)};
const syncH=(tok)=>({'apikey':SYNC_CFG.key,'Authorization':'Bearer '+(tok||SYNC_CFG.key),'Content-Type':'application/json'});
async function syncLogin(email){if(!SYNC.on())throw new Error('synchro non activée');
  const r=await fetch(SYNC_CFG.url+'/auth/v1/otp',{method:'POST',headers:syncH(),body:JSON.stringify({email,create_user:true,options:{email_redirect_to:location.origin+location.pathname}})});
  if(!r.ok)throw new Error('HTTP '+r.status)}
/* retour du lien e-mail : #access_token=…&refresh_token=… */
function syncCatchLogin(){const h=new URLSearchParams(location.hash.slice(1));if(!h.get('access_token'))return false;
  SYNC.sess={at:h.get('access_token'),rt:h.get('refresh_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};lsSet('etale.sync.sess',SYNC.sess);history.replaceState(null,'',location.pathname);return true}
async function syncToken(){const s=SYNC.sess;if(!s)return null;if(Date.now()<s.exp-60e3)return s.at;
  const r=await fetch(SYNC_CFG.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:syncH(),body:JSON.stringify({refresh_token:s.rt})});
  if(!r.ok){SYNC.sess=null;lsSet('etale.sync.sess',null);return null}const j=await r.json();SYNC.sess={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000};lsSet('etale.sync.sess',SYNC.sess);return j.access_token}
/* une ligne par utilisateur : { data: DB, updated_at } ; la version la plus récente gagne, fusion par identifiant */
function syncMerge(a,b){const out={...a};for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){const x=a&&a[k],y=b&&b[k];
  if(Array.isArray(x)||Array.isArray(y)){const m=new Map();[...(x||[]),...(y||[])].forEach(it=>{if(!it||it.id==null){m.set(Math.random(),it);return}const p=m.get(it.id);if(!p||(it.updated||it.date||0)>=(p.updated||p.date||0))m.set(it.id,it)});out[k]=[...m.values()]}
  else out[k]=y!==undefined?y:x}return out}
async function syncNow(){const tok=await syncToken();if(!tok)throw new Error('non connecté');
  const r=await fetch(SYNC_CFG.url+'/rest/v1/etale_data?select=data,updated_at',{headers:syncH(tok)});if(!r.ok)throw new Error('HTTP '+r.status);
  const rows=await r.json(),remote=rows[0]?rows[0].data:null;
  if(remote){DB=syncMerge(remote,DB);save()}
  const w=await fetch(SYNC_CFG.url+'/rest/v1/etale_data',{method:'POST',headers:{...syncH(tok),'Prefer':'resolution=merge-duplicates'},body:JSON.stringify({data:DB,updated_at:new Date().toISOString()})});
  if(!w.ok)throw new Error('HTTP '+w.status);SYNC.at=Date.now();lsSet('etale.sync.at',SYNC.at);return true}
if(SYNC.on()&&syncCatchLogin())setTimeout(()=>syncNow().then(()=>{toast('Carnet synchronisé');drawMarkers();renderLog()}).catch(()=>{}),500);
