# El pueblo que no existía — Agloe, Nueva York (trampa de copyright de los años 30)
TITLE = "El pueblo que no existía"
SLUG = "01_pueblo_que_no_existia"

OTTO = dict(body=(0.24, 0.47, 0.85), hat="flat", glasses=True)
ERNEST = dict(body=(0.93, 0.55, 0.20), hat="bowler", mustache=True)
RIVAL = dict(body=(0.55, 0.20, 0.25), hat="top", mustache=True)
LAWYER = dict(body=(0.25, 0.25, 0.30), hat=None, hair="slick", glasses=True)
SHOPKEEPER = dict(body=(0.30, 0.62, 0.35), hat="cap", apron=True, beard=True)
COPIER = dict(body=(0.45, 0.45, 0.50), hat="fedora")

SCENES = [
    dict(text="En los años treinta, dos cartógrafos tenían un problema: otras empresas copiaban sus mapas, y no podían demostrarlo.",
         bg="office", cast=[dict(OTTO, x=380, expr="worried"), dict(ERNEST, x=720, expr="angry", action="point_left")],
         props=[dict(kind="map_sheet", x=540, y=1530, s=0.9)], cam=(1.0, 1.12)),
    dict(text="Dibujar un mapa costaba meses de trabajo. Copiarlo, solo una tarde.",
         bg="office", cast=[dict(COPIER, x=540, expr="smug", action="hold", hold="map")],
         props=[dict(kind="clock", x=820, y=520, s=1.0)], cam=(1.15, 1.0)),
    dict(text="Así que hicieron algo muy raro: se inventaron un pueblo.",
         bg="map_table", cast=[], props=[dict(kind="pin", x=600, y=980, s=1.4, appear=0.4), dict(kind="pencil", x=760, y=1050, s=1.2)],
         cam=(1.0, 1.35, 540, 960, 600, 980)),
    dict(text="Lo llamaron Agloe, mezclando las iniciales de sus nombres, y lo colocaron en un cruce de caminos perdido en Nueva York, donde no había absolutamente nada.",
         bg="crossroads", cast=[], props=[dict(kind="sign", x=540, y=1320, s=1.0, label="AGLOE"), dict(kind="tumbleweed", x=200, y=1500, s=1.0, roll=True)],
         cam=(1.25, 1.0)),
    dict(text="Era una trampa. Si Agloe aparecía en el mapa de otra empresa, era la prueba de que los habían copiado.",
         bg="office", cast=[dict(OTTO, x=380, expr="smug"), dict(ERNEST, x=720, expr="happy", action="arms_up")],
         props=[dict(kind="magnifier", x=540, y=600, s=1.2)], cam=(1.0, 1.1)),
    dict(text="Años después, ocurrió. Agloe apareció en un mapa de la competencia.",
         bg="map_table", cast=[], props=[dict(kind="pin", x=600, y=980, s=1.4), dict(kind="exclaim", x=600, y=760, s=1.6, appear=0.3)],
         cam=(1.0, 1.5, 540, 960, 600, 960)),
    dict(text="Los cartógrafos fueron a por ellos, seguros de que iban a ganar.",
         bg="court", cast=[dict(OTTO, x=300, expr="smug", action="point_right"), dict(ERNEST, x=500, expr="smug"), dict(RIVAL, x=820, expr="worried")],
         props=[], cam=(1.0, 1.08)),
    dict(text="Pero la otra empresa respondió algo que nadie esperaba: Agloe sí existe.",
         bg="court", cast=[dict(OTTO, x=300, expr="shocked"), dict(ERNEST, x=500, expr="shocked"), dict(RIVAL, x=820, expr="smug", action="point_left")],
         props=[], cam=(1.1, 1.3, 540, 960, 700, 900)),
    dict(text="Y tenían razón. En aquel cruce vacío, alguien había abierto una tienda.",
         bg="crossroads_store", cast=[dict(SHOPKEEPER, x=760, expr="happy", action="wave")],
         props=[], cam=(1.25, 1.0)),
    dict(text="El dueño había visto el nombre en un mapa, pensó que el lugar se llamaba así, y bautizó su negocio como Tienda General Agloe.",
         bg="crossroads_store", cast=[dict(SHOPKEEPER, x=760, expr="happy", action="hold", hold="map")],
         props=[dict(kind="sparkle", x=420, y=760, s=1.2)], cam=(1.0, 1.25, 540, 960, 430, 900)),
    dict(text="El pueblo falso se había vuelto real, por culpa del propio mapa.",
         bg="court", cast=[dict(OTTO, x=300, expr="sad"), dict(ERNEST, x=500, expr="sad"), dict(RIVAL, x=820, expr="happy", action="arms_up")],
         props=[dict(kind="question", x=400, y=560, s=1.2)], cam=(1.0, 1.1)),
    dict(text="La tienda cerró hace décadas, pero Agloe siguió apareciendo en los mapas durante casi ochenta años.",
         bg="map_table", cast=[], props=[dict(kind="pin", x=600, y=980, s=1.4)],
         cam=(1.5, 1.0, 600, 980, 540, 960)),
]
