"""Découpe index.html en sources lisibles : src/shell.html, src/styles.css, src/js/NN-nom.js"""
import re,sys,os,unicodedata
root=sys.argv[1];html=open(os.path.join(root,'index.html'),encoding='utf-8').read()
a=html.index('<style>')+7;b=html.index('</style>',a)
css=html[a:b]
si=html.index('<script>\n//CORE-START')+8;se=html.rindex('</script>')
js=html[si:se]
shell=html[:a]+'/*@STYLES@*/'+html[b:si]+'//@SCRIPT@'+html[se:]
os.makedirs(os.path.join(root,'src/js'),exist_ok=True)
for f in os.listdir(os.path.join(root,'src/js')):os.remove(os.path.join(root,'src/js',f))
open(os.path.join(root,'src/shell.html'),'w',encoding='utf-8').write(shell)
open(os.path.join(root,'src/styles.css'),'w',encoding='utf-8').write(css)
# coupe aux titres de section « /* ---------- Titre ---------- */ » en début de ligne
pat=re.compile(r'^/\* -{6,} (.+?) -{6,}',re.M)
cuts=[0]+[m.start() for m in pat.finditer(js) if m.start()>0]
def slug(t):
    t=unicodedata.normalize('NFD',t).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',t).strip('-')[:40] or 'x'
for i,(c0,c1) in enumerate(zip(cuts,cuts[1:]+[len(js)])):
    part=js[c0:c1];m=pat.match(part);name=slug(m.group(1)) if m else 'debut'
    open(os.path.join(root,'src/js','%03d-%s.js'%(i,name)),'w',encoding='utf-8').write(part)
print(len(cuts),'fichiers JS')
