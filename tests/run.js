// Tests de fumée : charge index.html dans jsdom (Leaflet simulé) et échoue s'il y a une erreur JavaScript.
const fs=require('fs'),{execFileSync}=require('child_process');
const h=fs.readFileSync(__dirname+'/../index.html','utf8');
fs.writeFileSync(__dirname+'/all.js',h.slice(h.indexOf('<script>\n//CORE-START')+9,h.lastIndexOf('</script>')));
{const a=h.indexOf('//CORE-START'),b=h.indexOf('//CORE-END');fs.writeFileSync(__dirname+'/core.js',h.slice(a,b)+'\nmodule.exports=Core;\n')}
let bad=0;
for(const t of ['ui.js','wind.js','relief.js','test2.js','test3.js']){
  let out='';try{out=execFileSync('node',[t],{cwd:__dirname,encoding:'utf8',timeout:90000})}catch(e){out=(e.stdout||'')+(e.stderr||'');bad++}
  const ok=(/^test/.test(t)||/err(or)?s \[\]/.test(out))&&!/\bERR\b|Error:/.test(out);if(!ok)bad++;
  console.log((ok?'OK   ':'ÉCHEC ')+t+(ok?'':'\n'+out.slice(-1500)));
}
process.exit(bad?1:0);
