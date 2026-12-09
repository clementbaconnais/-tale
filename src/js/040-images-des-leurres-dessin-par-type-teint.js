/* ---------- Images des leurres : dessin par type (teinté par la couleur) ou photo de l'utilisateur ---------- */
const LCOL={blanc:'#f2f2ec',naturel:'#b9b38f',kaki:'#6e6c3c',sardine:'#8db4cc',maquereau:'#3e7f6a',lancon:'#d8cc98',chartreuse:'#c4e536',rose:'#ff86b6',noir:'#2b2b2b','bleu argent':'#7aa6d6',holo:'#c3cbe0',rouge:'#d8323c',orange:'#f08a24',jaune:'#f2d33a',vert:'#4f9a4a',bleu:'#3d6fd1',violet:'#7a4fc2',dore:'#d4a73a',argent:'#c9cfd6',brun:'#7a5536',marron:'#7a5536',sable:'#d9c79a',fluo:'#e6ff3a'};
function lureColor(name,t){const n=norm(name||'');for(const k in LCOL)if(n.includes(k))return LCOL[k];return ({S:'#9fb7c4',N:'#8aa9c6',F:'#c9d2dc',M:'#c3c9d1',T:'#f08a24',A:'#c98a6a',P:'#e9e2d0'})[t]||'#9fb7c4'}
function lureSVG(t,col,w=64,h=32){
  const s=`stroke="#1b2a33" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`,eye='<circle cx="15" cy="15" r="2.2" fill="#fff" stroke="#1b2a33" stroke-width=".9"/><circle cx="15" cy="15" r="1" fill="#1b2a33"/>';
  const hook=(x,y)=>`<path d="M${x} ${y}v5a2.6 2.6 0 0 0 5.2 0" fill="none" stroke="#5a6670" stroke-width="1.1"/>`;
  const body={
    S:`<path d="M6 16c0-5 6-8 16-8 10 0 18 2 24 6l8-6v20l-8-6c-6 4-14 6-24 6C12 28 6 22 6 16z" fill="${col}" ${s}/><circle cx="10" cy="16" r="5" fill="#5a6670" opacity=".55"/>${eye}`,
    N:`<path d="M4 15l-3 4 7-1M8 14c4-6 14-7 26-7 9 0 17 3 20 8-3 5-11 8-20 8-12 0-22-2-26-9z" fill="${col}" ${s}/><path d="M50 15l10-5v12z" fill="${col}" ${s}/>${eye}${hook(22,23)}${hook(40,22)}`,
    F:`<path d="M5 16c0-5 8-8 22-8h14c10 0 18 3 18 8s-8 8-18 8H27C13 24 5 21 5 16z" fill="${col}" ${s}/>${eye}${hook(24,24)}${hook(46,23)}`,
    M:`<path d="M4 16L22 8h22l16 8-16 8H22z" fill="${col}" ${s}/><path d="M22 8l6 8-6 8M44 8l-6 8 6 8" fill="none" stroke="#1b2a33" stroke-width=".8" opacity=".5"/>${hook(56,19)}`,
    T:`<path d="M6 16c0-4 5-7 14-7h20c6 0 10 3 10 7s-4 7-10 7H20c-9 0-14-3-14-7z" fill="${col}" ${s}/><path d="M50 16h6M54 11l4 5-4 5M56 12l4 4-4 4" fill="none" stroke="#5a6670" stroke-width="1.1"/><path d="M14 10l-4-4M18 9l-2-5" stroke="#1b2a33" stroke-width="1"/>`,
    A:`<path d="M6 20c6-10 12 6 18-4s12 6 18-4 10 2 14-2" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/><path d="M6 20c6-10 12 6 18-4s12 6 18-4 10 2 14-2" fill="none" stroke="#1b2a33" stroke-width=".8" stroke-linecap="round" opacity=".6"/>`,
    P:`<path d="M8 16c10-9 30-10 46 0-16 10-36 9-46 0z" fill="${col}" ${s}/><path d="M10 16h46M18 12l6 4-6 4M28 10l6 6-6 6M38 10l6 6-6 6" fill="none" stroke="#1b2a33" stroke-width=".8" opacity=".6"/><path d="M56 16h5" stroke="#5a6670" stroke-width="1.2"/>`
  }[t]||'';
  return `<svg viewBox="0 0 64 32" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
}
const LPH=new Map();   // cache des photos de leurres (clé → dataURL ou null)
const lurePhKey=r=>'lure:'+norm(lureName(r));
function lureImgHTML(r,w=64,h=32){if(!r)return '';return `<span class="limg" data-lph="${esc(lurePhKey(r))}" style="width:${w}px;height:${h}px">${lureSVG(r.t,lureColor(r.color,r.t),w,h)}</span>`}
async function fillLureImgs(root){
  for(const el of (root||document).querySelectorAll('.limg[data-lph]')){const k=el.dataset.lph;
    if(!LPH.has(k))LPH.set(k,await idb.get(k).catch(()=>null)||null);
    const u=LPH.get(k);if(u)el.innerHTML=`<img src="${u}" alt="">`}
}
async function setLurePhoto(r,file){
  const u=await resize(file,360,.82);const k=lurePhKey(r);await idb.set(k,u);LPH.set(k,u);return u;
}

