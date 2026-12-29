"""Gera os ícones e o sw.js com a lista e a versão dos arquivos. Rodar depois de cada mudança."""
import hashlib,os,json
from PIL import Image,ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def icone(n,arq,esc):
    k=4;N=n*k;im=Image.new('RGB',(N,N),'#14171A');d=ImageDraw.Draw(im);u=N*esc
    def r(x,y,w,h,c): d.rounded_rectangle([N/2+(x-w/2)*u,N/2+(y-h/2)*u,N/2+(x+w/2)*u,N/2+(y+h/2)*u],radius=.025*u,fill=c)
    r(0,0,.96,.07,'#A9B1BA')
    for s in(-1,1): r(s*.24,0,.13,.66,'#C4332B');r(s*.36,0,.075,.4,'#FFFFFF')
    im.resize((n,n),Image.LANCZOS).save(arq,optimize=True)
icone(192,'icones/192.png',.86);icone(512,'icones/512.png',.86);icone(512,'icones/512-mascara.png',.66)
A=['index.html','estilo.css','app.js','logica.js','dados.js','ia.js','saude.js','telas.js','lib/pdf/pdf.js','lib/pdf/pdf.worker.js','lib/preact-htm.js','dados/exercicios.json','fontes/archivo.woff2','manifest.webmanifest','icones/192.png','icones/512.png','icones/512-mascara.png']
h=hashlib.sha256()
for a in A: h.update(a.encode());h.update(open(a,'rb').read())
v=h.hexdigest()[:12]
open('sw.js','w').write("""// Gerado por ferramentas/publicar.py. Não editar à mão.
const NOME='educador-%s',ARQ=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(NOME).then(c=>c.addAll(ARQ.map(a=>new Request(a,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('educador-')&&n!==NOME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='trocar')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const p=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(NOME).then(c=>c.match(p,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
"""%(v,json.dumps(['./']+['./'+a for a in A if a!='index.html'])))
print(v)

# Versão que abre dentro do Claude: mesmos arquivos, sem instalação e sem política própria de conteúdo.
import re,shutil
S='saida-claude';shutil.rmtree(S,ignore_errors=True)
for a in A:
    if a in('index.html','manifest.webmanifest') or a.startswith('icones/'): continue
    os.makedirs(os.path.dirname(f'{S}/{a}') or S,exist_ok=True);shutil.copy(a,f'{S}/{a}')
for a in('lib/LICENCA-preact.txt','lib/LICENCA-htm.txt','lib/pdf/LICENCA.txt','fontes/LICENCA.txt'): shutil.copy(a,f'{S}/{a}')
h=open('index.html').read()
h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^\n]*\n','',h);h=re.sub(r'<link rel="(manifest|icon)"[^\n]*\n','',h)
h=h.replace('</title>','</title>\n<meta name="claude:search" content="Aplicativo pessoal de educador físico, em português. Monta treinos de academia, guia cada série com carga e descanso, conta as calorias que restam no dia, lê relatórios de bioimpedância e conversa sobre treino. Visual branco com números grandes. Também conhecido como diário de treino ou personal trainer.">')
open(f'{S}/index.html','w').write(h)
