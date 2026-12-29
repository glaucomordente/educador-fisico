// Armazenamento. Dentro do Claude, na área particular da conta. Fora dele, só neste aparelho (IndexedDB).
let bd=null,nuvem=null,raiz='',modo='local',avisa=()=>{};
const KV=['planos','equipamentos','atual','copia','perfil','metas','salvas','conversa'],LISTAS=['sessoes','medidas','refeicoes'];
const pedido=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const fim=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error)});
const prazo=(p,ms)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error('tempo')),ms)})]).finally(()=>clearTimeout(t))};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
export const ondeFica=()=>modo;
export const aoMudar=f=>{avisa=f};

async function abrirLocal(){const r=indexedDB.open('educador-fisico',2);r.onupgradeneeded=()=>{const n=[...r.result.objectStoreNames];if(!n.includes('kv'))r.result.createObjectStore('kv');for(const l of LISTAS)if(!n.includes(l))r.result.createObjectStore(l,{keyPath:'id'});if(!n.includes('fila'))r.result.createObjectStore('fila')};bd=await prazo(pedido(r),5000);bd.onversionchange=()=>bd.close()}
export async function abrir(){
  if(window.claude?.use&&!nuvem){const[b,u]=await prazo(Promise.all([window.claude.use('db'),window.claude.use('user')]),70000);const id=b&&u?await u.id():null;if(!id)throw new Error('sem-conta');nuvem=b;raiz='data/users/'+id;modo='claude'}
  if(!bd)try{await abrirLocal()}catch(e){if(!nuvem)throw e}
  if(nuvem&&bd&&!fila.size)try{const t=bd.transaction('fila'),s=t.objectStore('fila'),[k,v]=await Promise.all([pedido(s.getAllKeys()),pedido(s.getAll())]);k.forEach((c,i)=>{if(c.startsWith(raiz+'/'))fila.set(c,{corpo:v[i].corpo,n:++conta})})}catch{}}

/* Fila de envio: cada mudança fica no aparelho até a conta confirmar. */
const fila=new Map();let conta=0,indo=false,falhas=0;
const espelho=(c,x)=>{if(!bd)return;try{const s=bd.transaction('fila','readwrite').objectStore('fila');x?s.put({corpo:x.corpo},c):s.delete(c)}catch{}};
export const pendentes=()=>fila.size;
function enviar(caminho,corpo){const x={corpo:corpo==null?null:JSON.parse(JSON.stringify(corpo)),n:++conta};fila.set(caminho,x);espelho(caminho,x);avisa('fila');bombear();return Promise.resolve()}
export async function bombear(){if(indo||!nuvem)return;indo=true;
  while(fila.size){const[c,x]=fila.entries().next().value;try{const d=nuvem.doc(c);await prazo(x.corpo===null?d.delete():d.set(x.corpo),20000);falhas=0;if(fila.get(c)===x){fila.delete(c);espelho(c,null)}else{const y=fila.get(c);fila.delete(c);fila.set(c,y)}avisa('fila')}
    catch(e){falhas++;const k=e?.code;if(k==='quota_exceeded'||k==='invalid_argument'){fila.delete(c);espelho(c,null);avisa('recusado');continue}avisa(k==='revoked'||k==='not_granted'?'perdido':'fila');await espera(Math.min(30000,1500*2**Math.min(falhas,5)))}}
  indo=false}
export const semRede=()=>falhas>1;

async function lerColecao(c){let s;for(let i=0;i<4;i++){s=await prazo(nuvem.collection(c).get(),15000);if(!s.metadata?.fromCache)return s.docs;await espera(1200)}throw new Error('tempo')}
export async function ler(){let r;
  if(nuvem){const[k,...l]=await Promise.all([lerColecao(raiz),...LISTAS.map(n=>lerColecao(raiz+'/lists/'+n))]);r={};k.forEach(d=>{if(KV.includes(d.id))r[d.id]=structuredClone(d.data().v)});LISTAS.forEach((n,i)=>{r[n]=l[i].map(d=>structuredClone(d.data()))});
    for(const[c,x]of fila){const p=c.slice(raiz.length+1).split('/');if(p.length===1)r[p[0]]=x.corpo?structuredClone(x.corpo.v):null;else{const n=p[1];r[n]=r[n].filter(o=>o.id!==p[2]);if(x.corpo)r[n].push(structuredClone(x.corpo))}}bombear()}
  else{const t=bd.transaction(['kv',...LISTAS]),k=t.objectStore('kv'),v=await Promise.all([...KV.map(c=>pedido(k.get(c))),...LISTAS.map(n=>pedido(t.objectStore(n).getAll()))]);r={};[...KV,...LISTAS].forEach((n,i)=>r[n]=v[i])}
  if(r.atual&&r.sessoes.some(s=>s.id===r.atual.id))r.atual=null;
  r.sessoes.sort((a,b)=>a.fim-b.fim);r.medidas.sort((a,b)=>a.em-b.em);return r}
const local=(lojas,f)=>{const t=bd.transaction(lojas,'readwrite',{durability:'strict'});f(n=>t.objectStore(n));return fim(t)};
export function guardar(chave,valor){return nuvem?enviar(raiz+'/'+chave,valor==null?null:{v:valor}):local(['kv'],s=>s('kv').put(valor,chave))}
export function por(lista,obj){return nuvem?enviar(raiz+'/lists/'+lista+'/'+obj.id,obj):local([lista],s=>s(lista).put(obj))}
export function tirar(lista,id){return nuvem?enviar(raiz+'/lists/'+lista+'/'+id,null):local([lista],s=>s(lista).delete(id))}
export async function concluir(s){if(nuvem){await por('sessoes',s);return guardar('atual',null)}return local(['kv','sessoes'],l=>{l('sessoes').put(s);l('kv').put(null,'atual')})}
// Troca tudo pelos dados de uma cópia, ou apaga tudo quando o é nulo.
export async function substituir(o){const novo=o||{};
  if(nuvem){const tem=await ler();for(const k of KV)if(novo[k]!=null)guardar(k,novo[k]);else if(tem[k]!=null)guardar(k,null);for(const n of LISTAS){const ids=new Set((novo[n]||[]).map(x=>x.id));tem[n].forEach(x=>{if(!ids.has(x.id))tirar(n,x.id)});(novo[n]||[]).forEach(x=>por(n,x))}return}
  return local(['kv',...LISTAS],s=>{s('kv').clear();for(const k of KV)if(novo[k]!=null)s('kv').put(novo[k],k);for(const n of LISTAS){s(n).clear();(novo[n]||[]).forEach(x=>s(n).put(x))}})}
