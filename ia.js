// Ponte com o Claude. Só existe quando o app está aberto dentro do Claude.
let pede=null;
export const ia={estado:window.claude?.use?'abrindo':'fora',imagens:0};
export async function ligar(){if(!window.claude?.use)return;try{pede=await window.claude.use('sample');if(!pede){ia.estado='fora';return}ia.estado='pronta';const l=await pede.limits().catch(()=>null);ia.imagens=l?.images?.maxCount||0}catch{ia.estado='fora'}}
const FIM=['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'];
export function motivo(e){const c=e?.code;if(FIM.includes(c)){ia.estado=c==='not_granted'?'negada':'fora';return c==='not_granted'?'O app não teve permissão para usar o Claude. Feche e abra de novo para permitir.':'O Claude não está disponível para este app agora.'}
  return{rate_limited:e?.reason==='usage_limit'?'Você chegou ao limite de uso do seu plano do Claude. Tente mais tarde.':'Muitos pedidos seguidos. Espere um pouco e tente de novo.',session_expired:'Sua sessão do Claude terminou. Entre de novo.',image_rejected:'Não consegui usar esta imagem. Tente outra, em JPG ou PNG.',images_unavailable:'Aqui não dá para enviar imagem ao Claude. Digite os valores.',refused:'O Claude não respondeu a este pedido. Tente escrever de outro jeito.',empty_completion:'A resposta veio vazia. Tente de novo.',invalid_json:'A resposta veio incompleta. Tente de novo.',prompt_too_large:'O pedido ficou grande demais. Envie um trecho menor.'}[c]||'Não consegui falar com o Claude agora. Tente de novo.'}
export const pronta=()=>ia.estado==='pronta'&&navigator.onLine;
export const porque=()=>!navigator.onLine?'Sem internet agora':ia.estado==='abrindo'?'Conectando ao Claude':ia.estado==='negada'?'O app não teve permissão para usar o Claude. Feche e abra de novo.':'Esta parte funciona quando o app é aberto dentro do Claude';
export async function conversar(turnos,o){return pede(turnos,{cache:false,...o})}
export async function dados(texto,o){return pede.json(texto,{cache:false,...o})}
