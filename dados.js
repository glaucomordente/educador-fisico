// Armazenamento local (IndexedDB). Nada aqui sai do celular.
let bd;
const pedido=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const fim=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error)});
export async function abrir(){const r=indexedDB.open('educador-fisico',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('sessoes',{keyPath:'id'})};bd=await pedido(r);bd.onversionchange=()=>bd.close()}
export async function ler(){const t=bd.transaction(['kv','sessoes']),k=t.objectStore('kv');
  const[planos,equipamentos,atual,copia,s]=await Promise.all([...['planos','equipamentos','atual','copia'].map(c=>pedido(k.get(c))),pedido(t.objectStore('sessoes').getAll())]);
  return{planos,equipamentos,atual,copia,sessoes:s.sort((a,b)=>a.fim-b.fim)}}
export function guardar(chave,valor){const t=bd.transaction('kv','readwrite',{durability:'strict'});t.objectStore('kv').put(valor,chave);return fim(t)}
export function concluir(sessao){const t=bd.transaction(['kv','sessoes'],'readwrite',{durability:'strict'});t.objectStore('sessoes').put(sessao);t.objectStore('kv').put(null,'atual');return fim(t)}
export function apagarSessao(id){const t=bd.transaction('sessoes','readwrite');t.objectStore('sessoes').delete(id);return fim(t)}
export function substituir(o){const t=bd.transaction(['kv','sessoes'],'readwrite',{durability:'strict'}),k=t.objectStore('kv'),s=t.objectStore('sessoes');k.clear();s.clear();
  if(o){k.put(o.planos,'planos');k.put(o.equipamentos,'equipamentos');o.sessoes.forEach(x=>s.put(x))}return fim(t)}
