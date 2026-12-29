// Regras puras do treino: sem tela e sem armazenamento, para poderem ser testadas.
export const ANILHAS=[25,20,15,10,5,2.5,1.25];
export const TIPOS={barra:'Barra',halter:'Halteres',pino:'Máquina com pino',anilha:'Máquina com anilhas',corpo:'Peso do corpo',tempo:'Tempo'};
export const CFG={barra:{barra:20,passo:2.5},halter:{passo:2},pino:{placa:5,passo:5,unidade:'kg'},anilha:{passo:5},corpo:{passo:0},tempo:{passo:0}};
export const temCarga=t=>t!=='corpo'&&t!=='tempo';
const r2=x=>Math.round(x*100)/100;
export const num=x=>String(r2(x)).replace('.',',');

export function config(ex,salva){const tipo=salva?.tipo||ex?.c||'corpo';return{...CFG[tipo],...salva,tipo}}
export function minimo(c){return c.tipo==='barra'?c.barra:c.tipo==='pino'?c.passo:c.tipo==='halter'?2:0}
export function ajustar(c,kg,d){return r2(Math.max(minimo(c),Math.min(500,kg+d*c.passo)))}
export function porLado(c,kg){let l=r2((kg-(c.tipo==='barra'?c.barra:0))/2);const p=[];for(const a of ANILHAS)while(l>=a-1e-6){p.push(a);l=r2(l-a)}return{placas:p,resto:Math.max(0,l)}}
export const placaDoPino=(c,kg)=>Math.max(1,Math.round(kg/c.passo));
export const unidade=c=>c.tipo==='pino'&&c.unidade==='placa'?'placa':'kg';

export function textoCarga(c,kg){
  if(c.tipo==='pino')return c.unidade==='placa'?'Pino na placa '+num(kg):`Pino na ${placaDoPino(c,kg)}ª placa, ${num(c.passo)} kg cada`;
  if(c.tipo==='halter')return'Um halter em cada mão';
  if(c.tipo==='barra'||c.tipo==='anilha'){const{placas,resto}=porLado(c,kg);
    if(resto>0)return'Não fecha com as anilhas comuns';
    return placas.length?'Cada lado: '+placas.map(num).join(' + '):c.tipo==='barra'?`Só a barra, ${num(c.barra)} kg`:'Sem anilhas'}
  return''}

// Próxima carga: sobe um passo só se tudo foi feito no topo da faixa e sem dor.
export function sugerir(c,item,ultima){
  const vazio=n=>Array.from({length:item.series},(_,i)=>({kg:n,reps:item.min,feito:false}));
  if(!ultima)return{series:vazio(minimo(c)),motivo:temCarga(c.tipo)?'Primeira vez: comece leve e ajuste a carga':'Primeira vez neste exercício'};
  const feitas=ultima.series.filter(s=>s.feito);
  if(!feitas.length)return{series:vazio(minimo(c)),motivo:'Sem séries registradas na última vez'};
  const kg=Math.max(...feitas.map(s=>s.kg)),carga=temCarga(c.tipo);
  if(ultima.dor){const n=carga?r2(Math.max(minimo(c),kg-Math.max(c.passo,Math.round(kg*.1/c.passo)*c.passo))):0;
    return{series:vazio(n),motivo:'Mais leve, porque você marcou dor na última vez'}}
  const tudo=feitas.length>=item.series&&feitas.length===ultima.series.length,topo=feitas.every(s=>s.reps>=item.max&&s.kg===kg);
  if(tudo&&topo&&carga)return{series:vazio(r2(kg+c.passo)),motivo:`Subiu ${num(c.passo)} ${unidade(c)}: você fechou ${item.max} em todas as séries`};
  const series=Array.from({length:item.series},(_,i)=>({kg,reps:Math.min(item.max,Math.max(item.min,(feitas[i]||feitas.at(-1)).reps+(tudo?1:0))),feito:false}));
  return{series,motivo:carga?'Mesma carga da última vez':'Continue da última vez'}}

// Dor marcada antes de qualquer série também conta: vale sobre a última carga feita.
export function ultimaVez(sessoes,ex){let dor=false;for(let i=sessoes.length-1;i>=0;i--)for(const x of sessoes[i].exercicios){if(x.ex!==ex)continue;if(x.series.some(s=>s.feito))return dor?{...x,dor:true}:x;if(x.dor)dor=true}return null}
export function proximoPlano(planos,sessoes){if(!planos.length)return null;for(let i=sessoes.length-1;i>=0;i--){const k=planos.findIndex(p=>p.id===sessoes[i].plano);if(k>=0)return planos[(k+1)%planos.length]}return planos[0]}
export function semana(agora,sessoes){const d=new Date(agora);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);
  return['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((n,i)=>{const a=new Date(d);a.setDate(d.getDate()+i);const b=new Date(a);b.setDate(a.getDate()+1);
    return{n,hoje:agora>=a.getTime()&&agora<b.getTime(),feito:sessoes.some(s=>s.fim>=a.getTime()&&s.fim<b.getTime())}})}
export const normal=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function buscar(base,texto,filtro){const q=normal(texto).split(/\s+/).filter(Boolean);
  return base.filter(e=>(!filtro||filtro(e))&&q.every(w=>normal(e.n+' '+(e.o||'')+' '+e.m.join(' ')).includes(w))).sort((a,b)=>(b.k||0)-(a.k||0)||a.n.localeCompare(b.n,'pt-BR'))}
export function volume(s){return s.exercicios.reduce((t,e)=>t+e.series.filter(x=>x.feito).length,0)}

const N=(x,a,b)=>typeof x==='number'&&isFinite(x)&&x>=a&&x<=b,T=(x,n=120)=>typeof x==='string'&&x.length>0&&x.length<=n,L=(x,n)=>Array.isArray(x)&&x.length<=n;
const serieOk=s=>s&&N(s.kg,0,2000)&&N(s.reps,0,3600)&&typeof s.feito==='boolean';
const cfgOk=c=>c&&(c.tipo===undefined||c.tipo in TIPOS)&&(c.passo===undefined||N(c.passo,0,100))&&(c.barra===undefined||N(c.barra,0,100));
export function sessaoOk(s){return!!s&&T(s.id)&&T(s.nome)&&N(s.inicio,1,1e14)&&N(s.fim,1,1e14)&&L(s.exercicios,60)&&s.exercicios.every(e=>e&&T(e.ex)&&cfgOk(e.cfg)&&e.cfg.tipo in TIPOS&&L(e.series,30)&&e.series.every(serieOk))}
export function planoOk(p){return!!p&&T(p.id)&&T(p.nome)&&L(p.itens,60)&&p.itens.every(i=>i&&T(i.ex)&&N(i.series,1,10)&&N(i.min,1,3600)&&N(i.max,i.min,3600)&&N(i.descanso,0,900))}
export function validarCopia(o){if(!o||o.app!=='educador-fisico'||![1,2].includes(o.versao))return'Este arquivo não é uma cópia deste app.';
  if(!L(o.planos,50)||!o.planos.every(planoOk)||!L(o.sessoes,20000)||!o.sessoes.every(sessaoOk)||typeof o.equipamentos!=='object'||!o.equipamentos||!Object.values(o.equipamentos).every(cfgOk))return'A cópia está incompleta ou danificada.';return null}
