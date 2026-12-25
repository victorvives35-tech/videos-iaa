import json
AF="alimiter=limit=0.5:attack=1:release=40:level=0"
N=lambda t,gap=0.24,**k: {"v":"marcos","text":t,"tempo":1.0,"gap":gap,"cap":0.15,"vol":1.5,"af":AF,**k}
H=lambda t,gap=0.2,**k: {"v":"tonto","model":"eleven_v3","stability":0.3,"text":t,"tempo":1.0,"gap":gap,"cap":0.15,"vol":0.8,**k}
L=[
N("¿Y si el hombre más tonto del mundo robara un banco?",0.0,at=0.05),
N("Primero, ensaya el robo cuarenta noches. En el propio banco, delante del guardia."),
{"v":"bnes5tb6xZ5GxqUjhUSq","model":"eleven_v3","stability":0.3,"text":"[theatrical, shouting like an opera director, strong Colombian paisa accent] ¡Con más sentimiento, parcero, que no te creo!","tempo":1.0,"gap":0.25,"cap":0.15,"vol":0.8},
N("Para que no lo graben las cámaras, se unta la cara con zumo de limón."),
N("Y para no dejar huellas, se pone guantes. En los pies."),
N("Llega el día. Entra y grita:",0.32),
H("[shouting, proud] ¡MANOS ARRIBA!",take=1),
N("Y las levanta él."),
N("Pide un millón de euros, en monedas de un céntimo. Son doscientas treinta toneladas.",0.34),
N("En tres horas ha huido doce metros."),
N("Y para que nadie le robe el botín, lo lleva al sitio más seguro que conoce."),
H("[cheerful, polite] ¡Hola! Vengo a hacer un ingreso.",take=1),
N("Lo del limón pasó de verdad: Pittsburgh, mil novecientos noventa y cinco, dos bancos.",0.34),
H("[laughs, delighted, proud] ¡Qué raro! ¡No se me ve!",take=1),
]
json.dump(L,open('v/tontobanco/lines.json','w'),ensure_ascii=False,indent=1)
