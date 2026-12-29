// Gerado por ferramentas/publicar.py. Não editar à mão.
const NOME='educador-c4981c050410',ARQ=["./", "./estilo.css", "./app.js", "./logica.js", "./dados.js", "./ia.js", "./saude.js", "./telas.js", "./lib/pdf/pdf.js", "./lib/pdf/pdf.worker.js", "./lib/preact-htm.js", "./dados/exercicios.json", "./fontes/archivo.woff2", "./manifest.webmanifest", "./icones/192.png", "./icones/512.png", "./icones/512-mascara.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(NOME).then(c=>c.addAll(ARQ.map(a=>new Request(a,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('educador-')&&n!==NOME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='trocar')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const p=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(NOME).then(c=>c.match(p,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
