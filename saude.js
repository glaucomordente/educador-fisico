// Regras puras de perfil, metas, montagem de treino e bioimpedância. Sem tela e sem rede.
const lim=(x,a,b)=>Math.min(b,Math.max(a,x)),arr=(x,p)=>Math.round(x/p)*p;
export const OBJETIVOS={gordura:['Perder gordura','Come um pouco menos do que gasta e treina para manter o músculo.'],massa:['Ganhar massa','Come um pouco mais do que gasta, com séries de 8 a 12 repetições.'],forca:['Ganhar força','Cargas mais altas, menos repetições e descanso maior.'],saude:['Condicionamento e saúde','Treino equilibrado, com mais repetições e descanso curto.'],manter:['Manter','Conserva peso e músculo com o mínimo que funciona.']};
export const NIVEIS={iniciante:'Começando agora',intermediario:'Mais de 6 meses',avancado:'Mais de 2 anos'};
export const ATIVIDADES={sentado:'Quase sempre sentado',misto:'Em pé parte do dia',fisico:'Trabalho físico'};
export const LOCAIS={academia:'Academia completa',halteres:'Só halteres',corpo:'Só o peso do corpo'};
export const DORES={ombro:'Ombro',joelho:'Joelho',lombar:'Lombar',punho:'Punho ou cotovelo',quadril:'Quadril',pescoco:'Pescoço'};
export const RISCOS={coracao:'Doença do coração ou AVC',peito:'Dor no peito ao fazer esforço',tontura:'Desmaio ou tontura forte',pressao:'Pressão alta',diabetes:'Diabetes',renal:'Doença nos rins',cirurgia:'Cirurgia nos últimos 6 meses',gestante:'Gestação ou parto recente',alimentar:'Transtorno alimentar, agora ou antes'};
const LIBERAR=['coracao','peito','tontura','pressao','diabetes','renal','cirurgia','gestante'],SEM_DEFICIT=['diabetes','renal','gestante','alimentar'];
export const PERFIL0=()=>({sexo:null,nascimento:null,altura:null,peso:null,objetivo:null,nivel:'iniciante',dias:3,minutos:60,atividade:'sentado',local:'academia',riscos:[],dores:[],saudeOutro:'',comida:'',liberado:false});
export const idade=(p,agora=new Date())=>p.nascimento?agora.getFullYear()-p.nascimento:null;
export const precisaLiberar=p=>p.riscos.some(r=>LIBERAR.includes(r));
export const leve=p=>precisaLiberar(p)&&!p.liberado;
export function erroPerfil(p,passo,ano=new Date().getFullYear()){const n=x=>typeof x==='number'&&isFinite(x);
  if(passo===0){if(!p.sexo)return'Escolha o sexo usado no cálculo.';if(!n(p.nascimento)||p.nascimento<ano-100||p.nascimento>ano-14)return'Digite o ano de nascimento com quatro números. O app é para maiores de 14 anos.';if(!n(p.altura)||p.altura<120||p.altura>230)return'Digite a altura em centímetros, como 175.';if(!n(p.peso)||p.peso<35||p.peso>300)return'Digite o peso em quilos, como 82,5.'}
  if(passo===1&&!OBJETIVOS[p.objetivo])return'Escolha um objetivo.';return null}

// Metas do dia. Usa a massa livre de gordura da última bioimpedância quando existe.
export function metas(p,livre,ano=new Date().getFullYear()){const id=ano-p.nascimento,h=p.altura/100,avisos=[];
  const tmb=livre?370+21.6*livre:10*p.peso+6.25*p.altura-5*id+(p.sexo==='m'?5:-161);
  const gasto=tmb*({sentado:1.2,misto:1.35,fisico:1.5}[p.atividade]+.05*Math.max(0,p.dias));
  const trava=id<18||p.riscos.some(r=>SEM_DEFICIT.includes(r))||(p.objetivo==='gordura'&&p.peso/h**2<20);
  let k=gasto;if(p.objetivo==='gordura'){if(trava)avisos.push('Pelas suas respostas, a meta não corta calorias. Defina isso com um médico ou nutricionista.');else k=gasto-Math.min(750,gasto*.2)}else if(p.objetivo==='massa')k=gasto*1.08;else if(p.objetivo==='forca')k=gasto*1.03;
  k=arr(lim(Math.max(k,p.sexo==='m'?1500:1200),1200,6000),50);
  const ref=Math.min(p.peso,27*h*h),alta=['gordura','massa','forca'].includes(p.objetivo),renal=p.riscos.includes('renal');
  const prot=arr(renal?.8*ref:livre?(alta?2:1.7)*livre:(alta?1.7:1.4)*ref,5),g=arr(k*.28/9,5),c=arr(Math.max(0,(k-prot*4-g*9)/4),5);
  if(renal)avisos.push('Com doença nos rins, a quantidade de proteína precisa ser definida por um profissional.');
  return{kcal:k,p:prot,c,g,tmb:Math.round(tmb),gasto:arr(gasto,50),avisos,base:livre?'bio':'formula'}}

// Movimentos: [exercício, onde dá para fazer (a, h, c), dores que ele evita]
const M={
 agachar:[['Leg_Press','a',['joelho']],['Barbell_Squat','a',['joelho','lombar','quadril'],1],['Hack_Squat','a',['joelho']],['Smith_Machine_Squat','a',['joelho','lombar']],['Goblet_Squat','h',['joelho','quadril']],['Dumbbell_Squat','h',['joelho']],['Bodyweight_Squat','c',['joelho']]],
 coxa:[['Leg_Extensions','a',['joelho']],['Thigh_Adductor','a',['quadril']],['Dumbbell_Lunges','h',['joelho','quadril']],['Bodyweight_Walking_Lunge','c',['joelho','quadril']]],
 posterior:[['Seated_Leg_Curl','a',[]],['Lying_Leg_Curls','a',['lombar']],['Stiff-Legged_Dumbbell_Deadlift','h',['lombar']],['Single_Leg_Glute_Bridge','hc',[]]],
 quadril:[['Barbell_Hip_Thrust','a',['quadril','lombar']],['Romanian_Deadlift','a',['lombar','quadril'],1],['Thigh_Abductor','a',[]],['Butt_Lift_Bridge','hc',[]]],
 peito:[['Machine_Bench_Press','a',['ombro']],['Barbell_Bench_Press_-_Medium_Grip','a',['ombro','punho'],1],['Dumbbell_Bench_Press','ah',['ombro']],['Pushups','c',['ombro','punho'],1],['Incline_Push-Up','c',['ombro','punho']],['Butterfly','a',[]]],
 peito2:[['Incline_Dumbbell_Press','ah',['ombro']],['Butterfly','a',['ombro']],['Dumbbell_Flyes','h',['ombro']],['Incline_Push-Up','c',['ombro','punho']]],
 puxar:[['Wide-Grip_Lat_Pulldown','a',['ombro']],['Close-Grip_Front_Lat_Pulldown','a',[]],['V-Bar_Pulldown','a',[]],['One-Arm_Dumbbell_Row','h',[]],['Superman','c',['lombar','pescoco']]],
 remar:[['Seated_Cable_Rows','a',[]],['Leverage_Iso_Row','a',[]],['Lying_T-Bar_Row','a',[]],['Bent_Over_Two-Dumbbell_Row','h',['lombar']],['One-Arm_Dumbbell_Row','h',[]],['Superman','c',['lombar','pescoco']]],
 ombro:[['Dumbbell_Shoulder_Press','ah',['ombro','pescoco']],['Machine_Shoulder_Military_Press','a',['ombro','pescoco']],['Side_Lateral_Raise','ah',['ombro']],['Incline_Push-Up','c',['ombro','punho']]],
 ombro2:[['Side_Lateral_Raise','ah',['ombro']],['Reverse_Machine_Flyes','a',[]],['Face_Pull','a',[]],['Reverse_Flyes','h',['lombar']]],
 biceps:[['Barbell_Curl','a',['punho']],['Standing_Biceps_Cable_Curl','a',['punho']],['Dumbbell_Bicep_Curl','h',['punho']],['Hammer_Curls','ah',[]]],
 triceps:[['Triceps_Pushdown_-_Rope_Attachment','a',[]],['Triceps_Pushdown','a',['punho']],['Lying_Dumbbell_Tricep_Extension','h',['punho']],['Push-Ups_-_Close_Triceps_Position','c',['ombro','punho']]],
 panturrilha:[['Standing_Calf_Raises','a',['lombar']],['Calf_Press_On_The_Leg_Press_Machine','a',[]],['Standing_Dumbbell_Calf_Raise','h',[]],['Donkey_Calf_Raises','c',['lombar']]],
 abdomen:[['Plank','ahc',['ombro','punho']],['Dead_Bug','ahc',[]],['Side_Bridge','ahc',['ombro']]]};
const TX={agachar:'agachamento',coxa:'coxa',posterior:'posterior de coxa',quadril:'glúteos',peito:'peito',peito2:'peito',puxar:'puxada',remar:'remada',ombro:'ombros',ombro2:'ombros',biceps:'bíceps',triceps:'tríceps',panturrilha:'panturrilha',abdomen:'abdômen'};
const CORPO=[['Corpo inteiro A',['agachar','peito','remar','posterior','ombro','abdomen','biceps','panturrilha']],['Corpo inteiro B',['quadril','puxar','peito2','coxa','ombro2','triceps','abdomen','panturrilha']],['Corpo inteiro C',['agachar','remar','peito','posterior','puxar','abdomen','ombro','biceps']]];
const SUP=[['Superior A',['peito','remar','ombro','puxar','triceps','biceps','ombro2']],['Superior B',['puxar','peito2','remar','ombro2','biceps','triceps','peito']]],INF=[['Inferior A',['agachar','posterior','coxa','panturrilha','abdomen','quadril']],['Inferior B',['quadril','agachar','posterior','coxa','abdomen','panturrilha']]];
const EPP=l=>[['Empurrar'+l,['peito','ombro','peito2','triceps','ombro2','abdomen']],['Puxar'+l,['puxar','remar','ombro2','biceps','abdomen','puxar']],['Pernas'+l,['agachar','posterior','quadril','coxa','panturrilha','abdomen']]];
export function montarPlano(p,novoId){const D={2:CORPO.slice(0,2),3:CORPO,4:[SUP[0],INF[0],SUP[1],INF[1]],5:[SUP[0],INF[0],...EPP('')],6:[...EPP(' A'),...EPP(' B')]}[lim(p.dias,2,6)];
  const max=p.minutos<=30?4:p.minutos<=45?5:p.minutos<=60?6:7,onde=p.local[0],ini=p.nivel==='iniciante',l=leve(p),vez={},pulou=new Set,fez=new Set,notas=[];
  const[series,min,maxR,desc]=l?[2,12,15,90]:{gordura:[3,8,12,75],massa:[3,8,12,90],forca:ini?[3,6,8,120]:[3,4,6,180],saude:[2,10,15,60],manter:[2,8,12,90]}[p.objetivo];
  const planos=D.map(([nome,mov])=>{const itens=[];const todos=[...mov,...Object.keys(M)];for(let j=0;j<todos.length;j++){const m=todos[j];if(itens.length>=(j<mov.length?max:Math.min(3,max)))break;
      const ok=M[m].filter(([id,o,d,av])=>o.includes(onde)&&!(av&&(ini||l))&&!d.some(x=>p.dores.includes(x)));if(!ok.length){if(j<mov.length)pulou.add(TX[m]);continue}
      let e=null;for(let i=0;i<ok.length&&!e;i++){const c=ok[((vez[m]||0)+i)%ok.length][0];if(!itens.some(q=>q.ex===c))e=c}vez[m]=(vez[m]||0)+1;if(!e)continue;fez.add(TX[m]);
      const tempo=['Plank','Side_Bridge','Superman'].includes(e),peq=['biceps','triceps','panturrilha','ombro2','coxa','abdomen','peito2'].includes(m),f=p.objetivo==='forca'&&!l;
      const livre=onde==='c'&&!f&&!l;itens.push(tempo?{ex:e,series:Math.min(3,series),min:20,max:45,descanso:60}:{ex:e,series,min:livre?10:f&&peq?8:min,max:livre?20:f&&peq?12:maxR,descanso:peq?Math.min(desc,75):desc})}
    return{id:novoId(),nome,itens}}).filter(q=>q.itens.length);
  if(l)notas.push('Carga leve, com 2 séries de 12 a 15, até você informar que tem liberação médica.');
  const fora=[...pulou].filter(x=>!fez.has(x));if(fora.length)notas.push(`Sem ${fora.join(', ')}, ${p.dores.length?'por causa das dores que você marcou':'porque pede equipamento'}.`);
  if(['gordura','saude'].includes(p.objetivo))notas.push('Some caminhada ou bicicleta leve, até chegar perto de 150 minutos por semana.');
  if(ini&&!l)notas.push('Nas duas primeiras semanas, termine cada série sentindo que ainda faria mais 3 repetições.');
  return{planos,notas}}

/* Mudanças propostas pelo Claude: tudo é validado aqui antes de aparecer o botão Aplicar. */
const int=(x,a,b,q)=>{const n=Math.round(Number(x));return isFinite(n)&&x!=null&&x!==''?lim(n,a,b):q};
export function aplicarMudancas({planos,metas:mt},lista,mapa,novoId,piso=1200){if(!Array.isArray(lista)||!lista.length||lista.length>20)return null;
  const P=structuredClone(planos),linhas=[];let me=mt?{...mt}:null,mexeu=false;const nome=i=>mapa.get(i)?.n;
  const item=(x,b)=>{if(!mapa.has(x?.ex))return null;const t=mapa.get(x.ex).c==='tempo',mi=int(x.min,1,300,b?.min??(t?20:8));return{ex:x.ex,series:int(x.series,1,8,b?.series??3),min:mi,max:Math.max(mi,int(x.max,1,300,b?.max??(t?45:12))),descanso:int(x.descanso,0,600,b?.descanso??90)}};
  const tx=i=>`${nome(i.ex)}, ${i.series} × ${i.min===i.max?i.min:i.min+' a '+i.max}`;
  for(const m of lista){if(!m||typeof m!=='object')return null;
    if(m.tipo==='metas'){const k=int(m.kcal,Math.max(1200,piso),6000,me?.kcal),n={kcal:k,p:int(m.p,30,400,me?.p),c:int(m.c,0,900,me?.c),g:int(m.g,20,300,me?.g)};if(Object.values(n).some(v=>v==null))return null;linhas.push({de:me?`${me.kcal} kcal por dia`:'',para:`${k} kcal, ${n.p} g de proteína, ${n.c} g de carboidrato, ${n.g} g de gordura`});me={...me,...n,avisos:me?.avisos||[],base:'conversa'};mexeu=true;continue}
    if(m.tipo==='planos'){if(!Array.isArray(m.planos)||!m.planos.length||m.planos.length>7)return null;const nv=m.planos.map(q=>({id:novoId(),nome:String(q?.nome||'Treino').slice(0,40),itens:(q?.itens||[]).slice(0,14).map(i=>item(i))}));if(nv.some(q=>!q.itens.length||q.itens.includes(null)))return null;P.splice(0,P.length,...nv);nv.forEach(q=>linhas.push({de:'',para:q.nome+': '+q.itens.map(i=>nome(i.ex)).join(', ')}));continue}
    const q=P.find(x=>x.id===m.treino)||P.find(x=>x.nome===m.treino);if(!q)return null;const k=q.itens.findIndex(i=>i.ex===(m.de||m.ex));
    if(m.tipo==='trocar'){const a=q.itens[k];if(!a||!mapa.has(m.para))return null;const mudaTipo=(mapa.get(a.ex)?.c==='tempo')!==(mapa.get(m.para).c==='tempo'),n=item({...m,ex:m.para},mudaTipo?{series:a.series,descanso:a.descanso}:a);linhas.push({de:nome(a.ex),para:tx(n),em:q.nome});q.itens[k]=n}
    else if(m.tipo==='ajustar'){const a=q.itens[k];if(!a)return null;const n=item({...m,ex:a.ex},a);linhas.push({de:tx(a),para:tx(n),em:q.nome});q.itens[k]=n}
    else if(m.tipo==='adicionar'){const n=item(m);if(!n||q.itens.length>=14)return null;linhas.push({de:'',para:tx(n),em:q.nome});q.itens.push(n)}
    else if(m.tipo==='tirar'){if(k<0)return null;linhas.push({de:nome(m.de||m.ex),para:'Sair do treino',em:q.nome});q.itens.splice(k,1)}
    else return null}
  return{planos:P,metas:me,linhas,mexeuMetas:mexeu}}
// Separa o texto da proposta que vem no fim da resposta.
export function separar(t){const i=t.search(/\n?\s*PROPOSTA\s*:/);if(i<0)return{texto:t.replace(/\n?\s*PROP[A-Z]*\s*$/,'').trim(),bruto:null};const r=t.slice(i),a=r.indexOf('{'),b=r.lastIndexOf('}');let o=null;try{o=JSON.parse(r.slice(a,b+1))}catch{}return{texto:t.slice(0,i).trim(),bruto:o}}

/* Comida */
export const diaISO=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const refeicaoDaHora=h=>h<10.5?'Café da manhã':h<15?'Almoço':h<18?'Lanche':'Jantar';
export const somar=l=>l.reduce((t,i)=>({kcal:t.kcal+(+i.kcal||0),p:t.p+(+i.p||0),c:t.c+(+i.c||0),g:t.g+(+i.g||0)}),{kcal:0,p:0,c:0,g:0});
export function limparItens(l){if(!Array.isArray(l))return[];const n=(x,m)=>{const v=Number(x);return isFinite(v)?Math.round(lim(v,0,m)):0};return l.slice(0,25).filter(i=>i&&i.n).map(i=>({n:String(i.n).slice(0,80),q:String(i.q||'').slice(0,60),kcal:n(i.kcal,5000),p:n(i.p,500),c:n(i.c,900),g:n(i.g,400)}))}

/* Bioimpedância. [chave, nome, unidade, nomes no relatório, mínimo, máximo, casas] */
export const IND=[['peso','Peso','kg','peso(?!\\s+corporal ideal)',25,350,1],['gordura','Gordura corporal','%','gordura corporal',2,75,1],['massaGorda','Massa gorda','kg','massa gorda',1,220,1],['musculo','Massa muscular','kg','massa muscular',10,150,1],['visceral','Gordura visceral','','gordura visceral',0,60,1],['imc','IMC','','imc|indice de massa corporal',10,90,1],['livre','Massa livre de gordura','kg','massa livre de gordura',15,160,1],['taxaMuscular','Taxa muscular','%','taxa muscular',10,95,1],['esqueletico','Músculo esquelético','%','massa musc\\S* esqueletica|musculo esqueletico|massa muscular esqueletica',5,80,1],['ossea','Massa óssea','kg','massa ossea',.5,10,1],['proteica','Massa proteica','kg','massa proteica',1,50,1],['proteina','Proteína','%','proteina',2,40,1],['umidade','Teor de umidade','kg','teor de umidade',5,150,1],['agua','Água corporal','%','agua corporal',15,85,1],['subcutanea','Gordura subcutânea','%','gordura subcutanea',1,70,1],['tmb','Metabolismo basal','kcal','tmb|taxa metabolica basal|metabolismo basal',500,5000,0],['idadeMet','Idade metabólica','anos','idade metabolica',5,120,0],['pesoIdeal','Peso ideal do Fitdays','kg','peso corporal ideal|peso ideal',30,150,1]];
export const PRINCIPAIS=['peso','gordura','massaGorda','musculo','visceral'];
export const SEG={be:'Braço esquerdo',bd:'Braço direito',tr:'Tronco',pe:'Perna esquerda',pd:'Perna direita'};
export const FITA={cintura:'Cintura',quadril:'Quadril',peito:'Peito',braco:'Braço',coxa:'Coxa'};
export const numero=t=>{if(typeof t==='number')return isFinite(t)?t:null;let s=String(t??'').trim().replace(/\s/g,'');if(!s)return null;s=s.replace(',','.');return/^-?\d+(\.\d+)?$/.test(s)?+s:null};
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const NUM='(-?\\d+(?:[.,]\\d+)?)';
export function lerTexto(txt){const t=semAcento(txt).replace(/\r/g,''),corte=t.search(/limb dad|dados dos membros|analise de gordura corporal segment/),a=(corte>0?t.slice(0,corte):t).split('\n').map(s=>s.replace(/\s+/g,' ').trim()),v={};
  for(const[k,,,al,mi,ma]of IND){const re=new RegExp(`^(?:${al})\\s*(?:\\([^)]*\\))?\\s*[:=]?\\s*${NUM}`);for(let i=0;i<a.length&&!(k in v);i++){let m=a[i].match(re);if(!m&&i+1<a.length&&(a[i]+' '+a[i+1]).length<70&&new RegExp(`^(?:${al})\\b`).test(a[i]+' '+a[i+1])&&!/\d/.test(a[i]))m=(a[i]+' '+a[i+1]).match(re);if(m){const n=numero(m[1]);if(n>=mi&&n<=ma)v[k]=n}}}
  const d=t.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/),h=t.match(/(\d{1,2}):(\d{2})/);let em=null;if(d)em=dataLocal(+d[3],+d[2],+d[1],h?+h[1]:12,h?+h[2]:0);
  let seg=null;if(corte>0){const s=t.slice(corte),G=[...s.matchAll(new RegExp('gordura corporal\\s*:\\s*'+NUM,'g'))].map(m=>numero(m[1])),Q=[...s.matchAll(new RegExp('massa muscular\\s*:\\s*'+NUM,'g'))].map(m=>numero(m[1]));if(G.length===5&&Q.length===5)seg=Object.fromEntries(Object.keys(SEG).map((k,i)=>[k,{g:G[i],m:Q[i]}]))}
  return{v,em,seg}}
export function dataLocal(a,m,d,h=12,mi=0){const x=new Date(a,m-1,d,h,mi);return x.getFullYear()===a&&x.getMonth()===m-1&&x.getDate()===d?x.getTime():null}
// Resposta do Claude para imagem: só entra número dentro da faixa possível.
export function lerJson(o){const v={};for(const[k,,,,mi,ma]of IND){const n=numero(o?.[k]);if(n!=null&&n>=mi&&n<=ma)v[k]=n}const d=String(o?.data||'').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);let seg=null;
  if(o?.segmentos){const s={};for(const k in SEG){const g=numero(o.segmentos[k]?.g),m=numero(o.segmentos[k]?.m);if(g!=null&&m!=null&&g>=0&&g<=80&&m>=0&&m<=100)s[k]={g,m}}if(Object.keys(s).length)seg=s}
  return{v,em:d?dataLocal(+d[1],+d[2],+d[3],d[4]?+d[4]:12,d[5]?+d[5]:0):null,seg}}
const f=x=>String(Math.round(x*10)/10).replace('.',',');
export function conferir(v,altura){const e=[],q=(ks,calc,real,tol,t)=>{if(ks.every(k=>v[k]!=null)&&Math.abs(calc-real)>tol)e.push({campos:ks,t})};
  q(['peso','gordura','massaGorda'],v.peso*v.gordura/100,v.massaGorda,.35,`${f(v.gordura)}% de ${f(v.peso)} kg daria ${f(v.peso*v.gordura/100)} kg de massa gorda, não ${f(v.massaGorda)}.`);
  q(['peso','massaGorda','livre'],v.peso-v.massaGorda,v.livre,.35,`Peso menos massa gorda daria ${f(v.peso-v.massaGorda)} kg livres de gordura, não ${f(v.livre)}.`);
  q(['musculo','ossea','livre'],v.musculo+v.ossea,v.livre,.45,`Músculo mais osso daria ${f(v.musculo+v.ossea)} kg, não ${f(v.livre)}.`);
  q(['peso','taxaMuscular','musculo'],v.peso*v.taxaMuscular/100,v.musculo,.35,`${f(v.taxaMuscular)}% de ${f(v.peso)} kg daria ${f(v.peso*v.taxaMuscular/100)} kg de músculo, não ${f(v.musculo)}.`);
  q(['peso','agua','umidade'],v.peso*v.agua/100,v.umidade,.35,`${f(v.agua)}% de ${f(v.peso)} kg daria ${f(v.peso*v.agua/100)} kg de água, não ${f(v.umidade)}.`);
  q(['peso','proteina','proteica'],v.peso*v.proteina/100,v.proteica,.35,`${f(v.proteina)}% de ${f(v.peso)} kg daria ${f(v.peso*v.proteina/100)} kg de proteína, não ${f(v.proteica)}.`);
  if(altura&&v.peso&&v.imc){const i=v.peso/(altura/100)**2;if(Math.abs(i-v.imc)>.7)e.push({campos:['imc'],t:`Com a altura do seu perfil, o IMC seria ${f(i)}, não ${f(v.imc)}.`})}return e}
export const contas=v=>[['peso','gordura','massaGorda'],['peso','massaGorda','livre'],['musculo','ossea','livre'],['peso','taxaMuscular','musculo'],['peso','agua','umidade'],['peso','proteina','proteica']].filter(l=>l.every(k=>v[k]!=null)).length;
export const serie=(medidas,k)=>medidas.filter(m=>(m.v?.[k]??m.fita?.[k])!=null).map(m=>({em:m.em,y:m.v?.[k]??m.fita?.[k],id:m.id}));
export function leitura(medidas){const c=medidas.filter(m=>m.v?.peso!=null);if(!c.length)return'';if(c.length===1)return'Esta é a sua primeira medição. A evolução aparece a partir da próxima.';
  const a=c.at(-2).v,b=c.at(-1).v,d=k=>a[k]!=null&&b[k]!=null?b[k]-a[k]:null,s=[],p=d('peso'),g=d('massaGorda'),m=d('musculo');
  s.push(Math.abs(p)<.5?'O peso ficou estável desde a medição anterior.':`O peso ${p<0?'caiu':'subiu'} ${f(Math.abs(p))} kg desde a medição anterior.`);
  if(g!=null)s.push(Math.abs(g)<.9?'A mudança na gordura é pequena e pode ser só variação da balança.':`A massa gorda ${g<0?'caiu':'subiu'} ${f(Math.abs(g))} kg.`);
  if(m!=null)s.push(Math.abs(m)<1?'O músculo ficou dentro da variação normal.':`O músculo ${m<0?'caiu':'subiu'} ${f(Math.abs(m))} kg.`);return s.join(' ')}
