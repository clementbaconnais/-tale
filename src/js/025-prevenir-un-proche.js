/* ---------- Prévenir un proche ---------- */
let SAFE=lsGet('etale.safe',{who:'',phone:'',desc:'',ret:null,on:false});
function safeMsg(){
  const t=SAFE.ret?new Date(SAFE.ret):null,late=t?new Date(SAFE.ret+36e5):null;
  const where=S.spotId?(DB.spots.find(s=>s.id===S.spotId)||{}).name:null,pt=S.pt||(ME.lat!=null?{lat:ME.lat,lon:ME.lon}:null);
  return `Je pars pêcher${PROFILE.type==='kayak'?' en kayak':PROFILE.type==='bateau'?' en bateau':''}${where?' vers '+where:''}${pt?' ('+posTxt(pt.lat,pt.lon)+')':''}.${SAFE.desc?' '+SAFE.desc+'.':''}`+
    (t?` Retour prévu vers ${fT(t)}${fD(t)===fD(Date.now())?'':' le '+fD(t)}. Si tu n'as pas de nouvelles à ${fT(late)}, appelle le CROSS au 196 (ou le 112) et donne-leur ces informations.`:'');
}
const smsHref=(n,b)=>`sms:${encodeURIComponent(n||'')}?&body=${encodeURIComponent(b)}`;
setInterval(()=>{if(SAFE.on&&SAFE.ret&&Date.now()>SAFE.ret&&!SAFE.warned){SAFE.warned=1;lsSet('etale.safe',SAFE);notify('Heure de retour dépassée',`Préviens ${SAFE.who||'ton contact'} que tout va bien.`,'safe')}},60e3);

