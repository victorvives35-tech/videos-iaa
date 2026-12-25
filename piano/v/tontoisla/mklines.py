import json
AF="alimiter=limit=0.5:attack=1:release=40:level=0"
# "add": {word index inside the line: extra silence (s) after that word} is read by place.py (same folder), so a beat never costs a new take
N=lambda t,gap=0.4,**k: {"v":"marcos","text":t,"tempo":1.0,"speed":0.87,"take":1,"gap":gap,"cap":0.4,"vol":1.5,"af":AF,**k}
H=lambda t,gap=0.4,**k: {"v":"tonto","model":"eleven_v3","stability":0.4,"text":t,"tempo":1.0,"gap":gap,"cap":0.35,"vol":0.8,**k}
W=lambda t,gap=0.4,**k: {"v":"GojDwihhnL1f7RrBuXsJ","model":"eleven_v3","stability":0.5,"text":t,"tempo":1.0,"gap":gap,"cap":0.35,"vol":0.9,**k}
L=[
N("¿Y si el hombre más tonto del mundo naufragara en una isla desierta?",0.0,at=0.05),
N("Paso uno: pedir ayuda. Escribe un mensaje gigante en la arena, para que lo lean desde el aire.",0.6),
N("Pasa un avión, lo lee, y saluda.",0.75,add={2:0.25,4:0.35}),
N("Paso dos: lanzar una botella con un mensaje. A los tres días, le contestan.",1.2,add={7:0.6,11:0.5}),
N("Le preguntan dónde está.",0.5),
H("[slowly, like a teacher] Aquííí.",1.0,cap=0.2,lead=0.05),
N("Paso tres: construir una barca. Corta las tres únicas palmeras, y trabaja durante cien días.",1.7,add={4:0.2,9:0.2}),
N("La última noche hace frío. Así que hace una hoguera. Con la barca.",0.85,add={4:0.2,9:0.45}),
N("Paso cuatro: esconderse. Cada mañana llega un barco lleno de gente, y él está seguro de que son piratas.",0.9,add={2:0.3}),
N("Aguanta así un año entero. Hasta que una mañana, lo encuentran.",0.7,add={4:0.3,8:0.2}),
W("[dry, patient, kind waiter] ¿Qué le pongo?",0.9),
N("Estaba en la isla de Benidorm. A tres kilómetros de la playa. Y tiene restaurante.",0.8,add={5:0.35,11:0.45}),
W("[kind, matter-of-fact] El barco de vuelta sale en diez minutos.",0.7),
H("[whispers, convinced, conspiratorial] No se fíe. Son piratas.",0.65,lead=0.05),
]
json.dump(L,open('v/tontoisla/lines.json','w'),ensure_ascii=False,indent=1)
