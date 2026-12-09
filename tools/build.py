"""Reconstruit index.html (fichier unique, fonctionne hors ligne) à partir de src/"""
import os,sys
root=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=os.path.join(root,'src')
shell=open(os.path.join(src,'shell.html'),encoding='utf-8').read()
css=open(os.path.join(src,'styles.css'),encoding='utf-8').read()
js=''.join(open(os.path.join(src,'js',f),encoding='utf-8').read() for f in sorted(os.listdir(os.path.join(src,'js'))) if f.endswith('.js'))
out=shell.replace('/*@STYLES@*/',css,1).replace('//@SCRIPT@',js,1)
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(out)
print('index.html :',len(out),'octets')
