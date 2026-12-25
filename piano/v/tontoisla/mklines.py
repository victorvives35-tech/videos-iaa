import json
AF="alimiter=limit=0.5:attack=1:release=40:level=0"
# "add": {word index inside the line: extra silence (s) after that word} is read by place.py (same folder), so a beat never costs a new take
N=lambda t,gap=0.4,**k: {"v":"marcos","text":t,"tempo":1.0,"speed":0.87,"take":1,"gap":gap,"cap":0.24,"vol":1.5,"af":AF,**k}
H=lambda t,gap=0.4,**k: {"v":"tonto","model":"eleven_v3","stability":0.4,"text":t,"tempo":1.0,"gap":gap,"cap":0.24,"vol":0.8,**k}
W=lambda t,gap=0.4,**k: {"v":"GojDwihhnL1f7RrBuXsJ","model":"eleven_v3","stability":0.5,"text":t,"tempo":1.0,"gap":gap,"cap":0.24,"vol":0.9,**k}
L=[
N("¿Y si el hombre más tonto del mundo naufragara en una isla desierta?",0.0,at=0.05),
N("Paso uno: pedir ayuda. Escribe un mensaje gigante en la arena, para que lo lean desde el aire.",0.15),
N("Pasa un avión, lo lee, y saluda.",0.15),
N("Paso dos: lanzar una botella con un mensaje. A los tres días, le contestan.",0.32),
N("Le preguntan dónde está.",0.15),
H("[slowly, like a teacher] Aquííí.",0.22,cap=0.2,lead=0.05),
N("Paso tres: construir una barca. Corta las tres únicas palmeras, y trabaja durante cien días.",0.15),
N("La última noche hace frío. Así que hace una hoguera. Con la barca.",0.22,add={9:0.1}),
N("Paso cuatro: esconderse. Cada mañana llega un barco lleno de gente, y él está seguro de que son piratas.",0.25),
N("Aguanta así un año entero. Hasta que una mañana, lo encuentran.",0.15),
W("[dry, patient, kind waiter] ¿Qué le pongo?",0.18),
N("Estaba en la isla de Benidorm. A tres kilómetros de la playa. Y tiene restaurante.",0.18),
W("[kind, matter-of-fact] El barco de vuelta sale en diez minutos.",0.22),
H("[whispers, convinced, conspiratorial] No se fíe. Son piratas.",0.15,lead=0.05),
]
json.dump(L,open('v/tontoisla/lines.json','w'),ensure_ascii=False,indent=1)
