/* ---------- Raccourcis clavier (ordinateur) ---------- */
document.addEventListener('keydown',e=>{
  if(e.target.closest&&e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;
  if(k==='/'){e.preventDefault();$('#q').focus()}
  else if(k==='Escape'&&$('#modal').classList.contains('on'))closeModal();
  else if(k==='l'||k==='L')showLayers();
  else if(k==='v'||k==='V')toggleWind();
  else if(k==='c'||k==='C')toggleCur();
  else if(k==='+'||k==='=')map.zoomIn();else if(k==='-')map.zoomOut();
  else if(k==='?')toast('Raccourcis : / rechercher · L couches · V vent · C courant · + / − zoom · Échap fermer');
});

