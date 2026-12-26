"""Dirección del reel room37: escribe la siguiente edicion-vN.json. Los tiempos salen de las palabras, no a mano."""
import json,glob,re,sys
S='2026-12-25-reel-room37-largo-c'; P=f'proyectos/{S}/'
w=json.load(open(P+'transcripcion-base.json'))['palabras']
norm=lambda t: re.sub(r'[^\wáéíóúñ]','',t.lower())
def pal(t,n=1): return [p for p in w if norm(p['t'])==norm(t)][n-1]
d=lambda t,n=1: round(pal(t,n)['d'],3)
h=lambda t,n=1: round(pal(t,n)['h'],3)
C=lambda s: round(round(s*30)/30,4)   # a cuadro
keep=json.load(open(P+'cortes.json'))['keep']; corte=[0]
for k in keep: corte.append(round(corte[-1]+k['hasta']-k['desde'],4))
corte=[C(x) for x in corte]; BASE=corte[-1]; NEGRO=C(65.63); FIN=C(NEGRO+3.3)  # el fundido empieza en NEGRO y cubre 0.5 s después, antes del parpadeo (66.23)

grupos="Tu marketing|no está mal,|pero falta|que trabaje|en equipo.|Ya tienes|página web,|tienes campañas,|tienes un CRM,|pero todo|sigue igual.|Y quizá|ya lo intentaste|arreglar,|cambiaste|de agencia,|pero las ventas|siguen igual.|Rediseñaste|tu página|y sí se|ve mejor,|pero el problema|sigue ahí.|Quizá hasta|le metiste|más dinero|a las campañas|y llegaron|más leads.|Pero las ventas|no aumentaron.|Ninguna|de las piezas|está mal,|pero están|solas.|Piensa como|si fueras a|construir una casa.|No compras|primero|las ventanas.|Primero|haces un plano.|Lo mismo pasa|con tu marketing.|En room37|lo llamamos|Arquitectura|de Crecimiento.|La estructura|consiste en|atraer,|convertir|y conservar|a tus clientes.|Y esto consta|de tres pasos.|Uno:|descubrimiento.|Entendemos|tu negocio,|tu mercado|y qué está|frenando|tu crecimiento.|Dos:|diseñamos|tu mensaje,|tu marca|y el camino|que lleva|la persona|hasta convertirse|en tu cliente.|Tres:|implementamos.|Ponemos todo|el sistema|en marcha,|medimos|y ajustamos.|Así todo|trabaja junto.|Tu página web,|tus campañas|y tu CRM.|Si ya inviertes|en marketing|y los resultados|no son lo|que esperas,|agenda|una sesión|conmigo.|Link en|mi biografía.".split('|')
subs=[];i=0
for n,g in enumerate(grupos):
    k=len(g.split()); ps=w[i:i+k]; assert ' '.join(p['t'] for p in ps)==g,(g,ps)
    subs.append({'id':f's{n+1}','desde':C(ps[0]['d']),'hasta':0,'palabras':[{'i':i+j,'t':p['t'],'d':round(p['d'],3),'h':round(p['h'],3)} for j,p in enumerate(ps)]}); i+=k
assert i==len(w)
for a,b in zip(subs,subs[1:]+[None]):
    fin=a['palabras'][-1]['h']; a['hasta']=C(min(b['desde'],fin+0.35,min([c for c in corte if c>a['desde']+.01 and c>=fin-.05]+[99]))) if b else C(min(BASE,fin+0.1))
id_sub=lambda g: subs[grupos.index(g)]['id']

T=lambda id,desde,hasta,texto,voz,y,tam,ent,color='blanco',x=540,sal='corte',detras=True: dict(id=id,desde=C(desde),hasta=C(hasta),texto=texto,voz=voz,y=y,tamano_px=tam,entrada=ent,salida=sal,color=color,x=x,detras=detras)
N='negro'
R=lambda id,desde,hasta,y,w=220,x=540: dict(id=id,tipo='regla',desde=C(desde),hasta=C(hasta),x=x,y=y,w=w,detras=True)
c=corte; p2=lambda t,n=1: d(t,n)-.04
G=lambda id,t,n,hasta,texto,tam,ent='persiana',voz='gruesa',y=290,x=540,sal='corte': T(id,p2(t,n),hasta,texto,voz,y,tam,ent,N,x=x,sal=sal)
textos=[
 # Gancho: desde el primer cuadro; aquí sí caben dos renglones.
 T('t01',0,d('pero')-.05,'Tu marketing','fina',322,178,'corte',N,sal='persiana'),
 T('t02',d('no'),d('pero')-.05,'no está mal.','gruesa',478,158,'persiana',N,sal='persiana'),
 T('t04',d('falta')-.04,d('en')-.03,'que trabaje','gruesa',330,170,'persiana',N),
 T('t05',d('en')-.03,c[1],'en equipo.','gruesa',300,186,'grande',N),
 # Ya lo intentaste
 G('t10','ya',2,d('cambiaste')-.05,'ya lo intentaste',138,'letras','fina',sal='persiana'),
 G('t11','más',1,d('llegaron')-.2,'más dinero',176,'grande'),
 # Están solas
 G('t12','Ninguna',1,d('pero',6)-.04,'ninguna está mal',118,'letras','fina',sal='persiana'),
 G('t13','solas',1,c[9],'solas.',150,'grande',y=280),
 # Plano
 T('t14',d('plano')-.06,d('Lo',2)-.04,'un plano.','gruesa',400,196,'persiana',N),
 T('t15',d('tu',3)-.04,c[11],'tu marketing','media',284,140,'persiana',N),
 # Método
 G('t16','Arquitectura',1,d('Crecimiento')-.06,'Arquitectura',122,'grande','media',y=264),
 G('t17','Crecimiento',1,d('atraer')-.3,'Arquitectura de Crecimiento',70,'corte',y=266),
 G('t18','atraer',1,d('convertir')-.04,'atraer',122,y=264),
 G('t19','convertir',1,d('conservar')-.04,'convertir',122,y=264),
 G('t20','conservar',1,d('esto')-.3,'conservar',122,y=264),
 G('t21','tres',1,d('Uno')-.06,'tres pasos',122,'persiana','media',y=264),
 # Uno
 T('n1',d('Uno'),d('Dos')-.06,'1','fina',430,400,'grande',N,x=108),
 G('t22','descubrimiento',1,d('negocio')-.28,'descubrimiento',104,x=590,y=266),
 G('t23','negocio',1,d('mercado')-.3,'tu negocio',122,'persiana','media',x=590,y=264),
 G('t24','mercado',1,d('está',3)-.2,'tu mercado',122,'persiana','media',x=590,y=264),
 G('t25','frenando',1,d('Dos')-.06,'qué está frenando',94,'persiana',x=600,y=266),
 # Dos
 T('n2',d('Dos'),d('Tres',2)-.06,'2','fina',450,400,'grande',N,x=918),
 G('t26','diseñamos',1,d('mensaje')-.12,'diseñamos',122,x=440,y=264),
 G('t27','mensaje',1,d('marca')-.2,'tu mensaje',122,'persiana','media',x=440,y=264),
 G('t28','marca',1,d('camino')-.2,'tu marca',122,'persiana','media',x=440,y=264),
 G('t29','camino',1,d('tu',9)-.05,'el camino',122,'letras','media',x=440,y=264),
 G('t30','cliente',1,d('Tres',2)-.06,'tu cliente.',122,'grande',x=440,y=264),
 # Tres
 T('n3',d('Tres',2),d('Así')-.06,'3','fina',470,400,'grande',N,x=918),
 G('t31','implementamos',1,d('marcha')-.25,'implementamos',98,x=440,y=266),
 G('t32','marcha',1,d('medimos')-.04,'en marcha',150,'persiana','media',x=440,y=284),
 G('t33','medimos',1,d('ajustamos')-.04,'medimos',160,x=440,y=284),
 G('t34','ajustamos',1,d('Así')-.06,'ajustamos',152,x=440,y=284),
 # Todo junto
 G('t35','todo',3,d('junto')-.05,'Todo',190,'persiana','fina'),
 G('t36','junto',1,d('página',3)-.06,'junto.',200,'grande',y=300,sal='fundido'),
 # Llamada
 G('t37','resultados',1,d('lo',4)-.05,'los resultados',146,'persiana','fina',sal='persiana'),
 G('t38','lo',4,d('agenda')-.06,'lo que esperas',134,'persiana',sal='persiana'),
]
M=lambda t,i,e: dict(texto=t,icono=i,en=C(e))
I=lambda id,t,palabra,n,tacha,nt,hasta: dict(id=id,tipo='intentos',desde=C(d(palabra,n)-.04),hasta=C(hasta),y=286,paso=98,tamano_px=122,items=[dict(texto=t,en=C(d(palabra,n)-.04),tacha_en=C(d(tacha,nt)))],detras=True)
graficos=[
 R('r1',d('equipo')+.02,c[1],226,180),
 dict(id='g1',tipo='modulos',compacta=True,desde=C(d('página')-.03),hasta=C(d('ya',2)-.1),y=290,conexion='rota',conexion_en=C(d('sigue')),items=[M('Página web','pagina',d('página')-.03),M('Campañas','campana',d('campañas')-.03),M('CRM','crm',d('CRM')-.03)],detras=True),
 I('g2','otra agencia','agencia',1,'ventas',1,d('Rediseñaste')-.05),
 I('g3','página nueva','página',2,'problema',1,d('Quizá',2)-.05),
 dict(id='g4',tipo='lineas',plana=True,tema='claro',desde=C(d('llegaron')-.12),hasta=C(d('Ninguna')-.05),firme=dict(texto='Leads',en=C(d('llegaron')),hasta=C(h('leads'))),inestable=dict(texto='Ventas',en=C(d('ventas',2)),hasta=C(d('aumentaron')+.3)),detras=True),
 dict(id='g5',tipo='plano',desde=C(d('Piensa')+.15),hasta=C(d('tu',3)-.05),cotas_en=C(d('Primero',2)),tenue_en=C(d('plano')-.06),detras=True),
 dict(id='g6',tipo='logo',desde=C(d('room37')-.05),hasta=C(d('Arquitectura')-.05),asset='biblioteca/stickers/propios/room37/logotipo.png',asset_claro='biblioteca/stickers/propios/room37/logotipo-blanco.png',x=540,y=246,w=460,detras=True),
 R('r2',d('estructura'),d('atraer')-.3,222,150),
 dict(id='g7',tipo='modulos',compacta=True,desde=C(d('página',3)-.03),hasta=C(d('Si',2)-.06),y=290,conexion='firme',conexion_en=C(d('CRM',2)+.05),items=[M('Página web','pagina',d('página',3)-.03),M('Campañas','campana',d('campañas',3)-.03),M('CRM','crm',d('CRM',2)-.03)],detras=True),
 dict(id='g8',tipo='boton',desde=C(d('agenda')),hasta=FIN,texto='AGENDA UNA SESIÓN',y=1540,y_final=1080,mover_en=C(NEGRO+.05),detras=False),
]
escena=dict(persona=f'p/{S}/persona.webm',contraste=f'p/{S}/contraste.mp4',oscuro=[],textos=textos,graficos=graficos,latigos=[],
 subtitulos=dict(y=1435,tamano_px=66,ocultos=[id_sub('agenda'),id_sub('una sesión'),id_sub('conmigo.')]))
zooms=[]
edl=dict(version=1,estilo_version='1',estilo_hash='estilo-room37',lienzo=dict(w=1440,h=2560,fps=30,base=[1080,1920]),base=f'p/{S}/base.mp4',duracion_s=FIN,titular=None,subtitulos=subs,resaltar_palabras=[],tarjetas=[],stickers=[],inserts=[],zooms=zooms,efectos=[],sfx_extra=[],
 cierre=dict(desde=BASE,color='#171717',fundido_s=.5,adelanto_s=round(BASE-NEGRO,4),logo=dict(asset='biblioteca/stickers/propios/room37/logotipo-blanco.png',caja=dict(x=540,y=830,w=700)),cta=None),
 escena=escena,estilos={},audio=dict(lufs=-14,pico_dbtp=-1.5))
n=max([int(re.search(r'v(\d+)',f.split('/')[-1]).group(1)) for f in glob.glob(P+'edicion-v*.json')]+[0])+1
json.dump(edl,open(P+f'edicion-v{n}.json','w'),ensure_ascii=False,indent='\t'); print('edicion-v%d'%n,'duración',FIN,'cortes',corte)
