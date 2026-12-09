/* ---------- Stockage local ---------- */
let DB={spots:[],catches:[]};
try{DB=JSON.parse(localStorage.getItem('etale.v1'))||DB}catch(e){}
const save=()=>{try{localStorage.setItem('etale.v1',JSON.stringify(DB))}catch(e){toast('Stockage local plein ou indisponible')}};
const idb=(()=>{let p;const open=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('etale',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=(m,fn)=>open().then(db=>new Promise((res,rej)=>{const t=db.transaction('photos',m);const q=fn(t.objectStore('photos'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
 return{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k)),all:()=>tx('readonly',s=>s.getAllKeys())}})();

