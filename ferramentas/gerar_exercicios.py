"""Gera dados/exercicios.json a partir de exercicios-bd-ptbr (CC0).
Uso: python3 ferramentas/gerar_exercicios.py caminho/exercises-ptbr-full-translation.json"""
import json,sys,os
AQUI=os.path.dirname(os.path.abspath(__file__))
base=json.load(open(sys.argv[1],encoding='utf-8'))
MUS={'quadriceps':'Quadríceps','ombros':'Ombros','abdominais':'Abdômen','peito':'Peito','isquiotibiais':'Posterior de coxa','triceps':'Tríceps','biceps':'Bíceps','dorsais':'Dorsais','meio-das-costas':'Costas','panturrilhas':'Panturrilhas','inferior-das-costas':'Lombar','antebracos':'Antebraços','gluteos':'Glúteos','trapezio':'Trapézio','adutores':'Adutores','pescoco':'Pescoço','abdutores':'Abdutores'}
# nomes usados nas academias; o original continua na busca
NOME={'Leg_Extensions':'Cadeira extensora','Single-Leg_Leg_Extension':'Cadeira extensora unilateral','Lying_Leg_Curls':'Mesa flexora','Seated_Leg_Curl':'Cadeira flexora','Standing_Leg_Curl':'Flexora em pé','Thigh_Abductor':'Cadeira abdutora','Thigh_Adductor':'Cadeira adutora','Leg_Press':'Leg press','Narrow_Stance_Leg_Press':'Leg press com pés juntos','Hack_Squat':'Agachamento hack','Narrow_Stance_Hack_Squats':'Agachamento hack com pés juntos','Lying_Machine_Squat':'Agachamento na máquina, deitado','Smith_Machine_Squat':'Agachamento no Smith','Standing_Calf_Raises':'Panturrilha em pé na máquina','Seated_Calf_Raise':'Panturrilha sentado na máquina','Calf_Press_On_The_Leg_Press_Machine':'Panturrilha no leg press','Calf_Press':'Panturrilha na máquina','Butterfly':'Voador (peck deck)','Reverse_Machine_Flyes':'Voador inverso','Machine_Bench_Press':'Supino na máquina','Leverage_Chest_Press':'Supino articulado','Leverage_Incline_Chest_Press':'Supino inclinado articulado','Leverage_Decline_Chest_Press':'Supino declinado articulado','Leverage_Shoulder_Press':'Desenvolvimento articulado','Machine_Shoulder_Military_Press':'Desenvolvimento na máquina','Leverage_High_Row':'Puxada alta articulada','Leverage_Iso_Row':'Remada articulada','Leverage_Shrug':'Encolhimento articulado','Leverage_Deadlift':'Levantamento terra articulado','Lying_T-Bar_Row':'Remada cavalinho com apoio','Dip_Machine':'Mergulho na máquina','Ab_Crunch_Machine':'Abdominal na máquina','Machine_Bicep_Curl':'Rosca direta na máquina','Machine_Preacher_Curls':'Rosca Scott na máquina','Machine_Triceps_Extension':'Tríceps na máquina','Reverse_Hyperextension':'Extensão lombar inversa','Wide-Grip_Lat_Pulldown':'Puxada na frente','Close-Grip_Front_Lat_Pulldown':'Puxada na frente, pegada fechada','Underhand_Cable_Pulldowns':'Puxada supinada','V-Bar_Pulldown':'Puxada com triângulo','One_Arm_Lat_Pulldown':'Puxada unilateral','Full_Range-Of-Motion_Lat_Pulldown':'Puxada com amplitude completa','Wide-Grip_Pulldown_Behind_The_Neck':'Puxada atrás da nuca','Straight-Arm_Pulldown':'Pulldown com braços estendidos','Rope_Straight-Arm_Pulldown':'Pulldown com corda','Seated_Cable_Rows':'Remada sentada no cabo','Seated_One-arm_Cable_Pulley_Rows':'Remada sentada unilateral no cabo','Elevated_Cable_Rows':'Remada no cabo com apoio elevado','Triceps_Pushdown':'Tríceps na polia','Triceps_Pushdown_-_Rope_Attachment':'Tríceps com corda','Triceps_Pushdown_-_V-Bar_Attachment':'Tríceps na polia, barra V','Cable_Chest_Press':'Supino no cabo','Cable_Shoulder_Press':'Desenvolvimento no cabo','Standing_Biceps_Cable_Curl':'Rosca direta no cabo','Face_Pull':'Face pull','Barbell_Bench_Press_-_Medium_Grip':'Supino reto','Barbell_Incline_Bench_Press_-_Medium_Grip':'Supino inclinado','Decline_Barbell_Bench_Press':'Supino declinado','Dumbbell_Bench_Press':'Supino com halteres','Incline_Dumbbell_Press':'Supino inclinado com halteres','Barbell_Squat':'Agachamento livre','Front_Barbell_Squat':'Agachamento frontal','Barbell_Curl':'Rosca direta','Bent_Over_Barbell_Row':'Remada curvada','Barbell_Deadlift':'Levantamento terra','Romanian_Deadlift':'Levantamento terra romeno','Stiff-Legged_Barbell_Deadlift':'Stiff','Stiff-Legged_Dumbbell_Deadlift':'Stiff com halteres','Barbell_Hip_Thrust':'Elevação pélvica','Dumbbell_Shoulder_Press':'Desenvolvimento com halteres','Side_Lateral_Raise':'Elevação lateral','Hammer_Curls':'Rosca martelo','Pushups':'Flexão de braço','Pullups':'Barra fixa','Chin-Up':'Barra fixa supinada','Crunches':'Abdominal','Plank':'Prancha','Running_Treadmill':'Corrida na esteira','Jogging_Treadmill':'Trote na esteira','Bicycling_Stationary':'Bicicleta ergométrica','Recumbent_Bike':'Bicicleta horizontal','EZ-Bar_Skullcrusher':'Tríceps testa','Bicycling':'Ciclismo'}
ANILHA={'Leg_Press','Narrow_Stance_Leg_Press','Hack_Squat','Narrow_Stance_Hack_Squats','Lying_Machine_Squat','Lying_T-Bar_Row','Seated_Calf_Raise','Calf_Press_On_The_Leg_Press_Machine'}
CORPO_MAQ={'Glute_Ham_Raise','Reverse_Hyperextension','Chair_Squat'}
# passo a passo revisado para o treino de exemplo
REV={
'Leg_Press':['Sente com as costas e o quadril bem apoiados. Ponha os pés na plataforma, na largura dos ombros.','Solte as travas e desça devagar, até onde o quadril continuar apoiado no banco.','Empurre com o pé inteiro. Não trave os joelhos no fim.','Feche as travas antes de sair.'],
'Wide-Grip_Lat_Pulldown':['Ajuste o apoio dos joelhos. Segure a barra com as mãos mais afastadas que os ombros.','Expire e puxe a barra até a parte de cima do peito, levando os cotovelos para baixo.','Mantenha o tronco firme, sem balançar.','Inspire e suba devagar, até esticar os braços.'],
'Dumbbell_Bench_Press':['Deite com os pés no chão e um halter em cada mão, ao lado do peito.','Expire e empurre os halteres para cima, até quase esticar os braços.','Inspire e desça devagar, com os cotovelos um pouco abaixo da linha dos ombros.','Para terminar, apoie os halteres nas coxas e sente.'],
'Seated_Cable_Rows':['Apoie os pés na plataforma, com os joelhos levemente flexionados e as costas alinhadas.','Expire e puxe em direção ao abdômen, com os braços perto do corpo.','Contraia as costas por um segundo, com o tronco parado.','Inspire e volte devagar.'],
'Seated_Leg_Curl':['Alinhe os joelhos com o eixo da máquina e ajuste o apoio acima dos tornozelos.','Expire e dobre os joelhos, levando o apoio para baixo e para trás.','Inspire e volte devagar, sem deixar as placas baterem.'],
'Plank':['Apoie os antebraços no chão, com os cotovelos abaixo dos ombros.','Estique as pernas e deixe o corpo em linha reta, da cabeça aos calcanhares.','Contraia o abdômen e os glúteos e continue respirando.','Pare quando o quadril começar a cair.'],
'Barbell_Squat':['Ajuste os pinos de segurança. Apoie a barra na parte de cima das costas, nunca no pescoço.','Pés na largura dos ombros. Inspire e desça flexionando quadril e joelhos juntos.','Desça até onde conseguir manter as costas firmes e os calcanhares no chão.','Expire e suba empurrando o chão.'],
'Barbell_Bench_Press_-_Medium_Grip':['Deite com os olhos abaixo da barra e os pés no chão. Segure um pouco além da largura dos ombros.','Tire a barra do suporte e deixe-a acima do peito, com os braços esticados.','Inspire e desça devagar até tocar de leve o meio do peito.','Expire e empurre. Com carga alta, use os pinos de segurança ou peça ajuda.'],
'Bent_Over_Barbell_Row':['Segure a barra com as palmas para baixo. Flexione um pouco os joelhos e incline o tronco, com as costas retas.','Expire e puxe a barra na direção do corpo, com os cotovelos próximos.','Contraia as costas no topo, sem levantar o tronco.','Inspire e desça devagar até esticar os braços.'],
'Dumbbell_Shoulder_Press':['Sente com as costas apoiadas. Segure os halteres na altura dos ombros.','Expire e empurre para cima, até quase esticar os braços.','Inspire e desça devagar até a altura das orelhas.','Não arqueie a lombar para ajudar.'],
'Barbell_Curl':['Fique em pé, com a barra nas mãos, palmas para a frente e cotovelos junto do corpo.','Expire e suba a barra dobrando só os cotovelos.','Inspire e desça devagar, sem balançar o tronco.'],
'Standing_Calf_Raises':['Ajuste os apoios nos ombros. Ponha a ponta dos pés no degrau, com os calcanhares para fora.','Desça os calcanhares até sentir alongar.','Expire e suba na ponta dos pés o máximo que conseguir.','Pare um instante no alto e desça devagar.'],
'Side_Bridge':['Deite de lado e apoie o antebraço no chão, com o cotovelo abaixo do ombro.','Suba o quadril até o corpo formar uma linha reta.','Segure, respirando, e repita do outro lado.']}
TEMPO={'Plank','Side_Bridge'}
def carga(e):
    q,i=e['equipment'],e['id']
    if e['category']in('cardio','alongamento') or i in TEMPO: return 'tempo'
    if q in('barra','barra-w'): return 'barra'
    if q in('halteres','kettlebell'): return 'halter'
    if q=='cabo': return 'pino'
    if q=='maquina': return 'corpo' if i in CORPO_MAQ else 'anilha' if i in ANILHA or i.startswith(('Leverage_','Smith_')) else 'pino'
    return 'corpo'
out=[]
for e in base:
    i=e['id'];n=NOME.get(i,e['name']);p=REV.get(i,e['instructions'])
    x={'id':i,'n':n,'c':carga(e),'m':[MUS[m] for m in e['primaryMuscles']],'s':[MUS[m] for m in e['secondaryMuscles']],'v':e['level'],'p':p}
    if n!=e['name']: x['o']=e['name']
    if i in REV: x['r']=1
    if i in NOME: x['k']=1
    out.append(x)
for i in list(NOME)+list(REV): 
    if i not in {x['id'] for x in out}: print('id inexistente:',i)
out.sort(key=lambda x:x['n'])
json.dump(out,open(os.path.join(AQUI,'..','dados','exercicios.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
import collections
print(len(out),collections.Counter(x['c'] for x in out),sum('r'in x for x in out))
