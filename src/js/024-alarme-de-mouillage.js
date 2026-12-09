/* ---------- Alarme de mouillage ---------- */
function unlockAudio(){try{SEA.actx=SEA.actx||new (window.AudioContext||window.webkitAudioContext)();SEA.actx.resume()}catch(e){}}
function anchorSet(r){
  startGPS();if(ME.lat==null)return toast('Position pas encore trouvée : réessaie dans quelques secondes');
  unlockAudio();SEA.anchor={lat:ME.lat,lng:ME.lon,r,d:0,out:0,acc:ME.acc};
  if(SEA.anchorL)map.removeLayer(SEA.anchorL);
  SEA.anchorL=L.layerGroup([L.circle([ME.lat,ME.lon],{radius:r,color:'#a14a00',weight:2,dashArray:'6 6',fillOpacity:.06,interactive:false}),
    L.marker([ME.lat,ME.lon],{icon:L.divIcon({className:'',html:'<div class="anchormk">⚓</div>',iconSize:[26,26],iconAnchor:[13,13]}),interactive:false})]).addTo(map);
  keepAwake();renderSea();toast(`Alarme armée : ${r} m autour de ta position`);
}
function anchorOff(){alarmOff();SEA.anchor=null;if(SEA.anchorL){map.removeLayer(SEA.anchorL);SEA.anchorL=null}keepAwake();renderSea()}
function beep(){const a=SEA.actx;if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=880;g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(.35,a.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.45);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.5)}catch(e){}}
function alarmOn(){
  const A=SEA.anchor;SEA.alarm=setInterval(()=>{beep();try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}},1100);beep();
  notify('Alarme de mouillage',`Tu as dérivé de ${r0(A.d)} m (limite ${A.r} m)`,'anchor');
  const o=document.createElement('div');o.id='alarm';o.innerHTML=`<div><div style="font-size:44px">⚓</div><h2>Dérive détectée</h2><p>${r0(A.d)} m du point de mouillage (limite ${A.r} m).</p><button class="btn" id="alOk">Arrêter l'alarme</button> <button class="btn" id="alOff">Désarmer</button></div>`;
  document.body.appendChild(o);$('#alOk').onclick=()=>{alarmOff();if(SEA.anchor)SEA.anchor.out=-6};$('#alOff').onclick=anchorOff;
}
function alarmOff(){clearInterval(SEA.alarm);SEA.alarm=null;const o=$('#alarm');if(o)o.remove()}

