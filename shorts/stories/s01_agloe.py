# El pueblo que no existía — Agloe, Nueva York (trampa de copyright de los años 30)
# Each shot's text concatenated with single spaces must equal the cached narration exactly.
TITLE = "El pueblo que no existía"
SLUG = "01_pueblo_que_no_existia"

OTTO = dict(body=(0.24, 0.47, 0.85), hat="flat", glasses=True)
ERNEST = dict(body=(0.93, 0.55, 0.20), hat="bowler", mustache=True)
RIVAL = dict(body=(0.55, 0.20, 0.25), hat="top", mustache=True)
LAWYER = dict(body=(0.25, 0.25, 0.30), hair="slick", glasses=True, tie=(0.7, 0.1, 0.1))
SHOP = dict(body=(0.30, 0.62, 0.35), hat="cap", apron=True, beard=True)
COPIER = dict(body=(0.45, 0.45, 0.50), hat="fedora")
JUDGE = dict(body=(0.12, 0.12, 0.14), hair="slick", glasses=True)
CU = dict(s=1.8, y=2000)      # close-up framing
MS = dict(s=1.35, y=1750)     # medium framing


def c(base, x=540, **kw):
    return dict(base, x=x, **kw)


SCENES = [
    dict(text="En los años treinta,", bg="office30s", cam="push",
         cast=[c(OTTO, 380, expr="neutral"), c(ERNEST, 720, expr="neutral")]),
    dict(text="dos cartógrafos tenían un problema:", bg="office30s", bgv=(1.5, 300, 900), cam="in",
         cast=[c(OTTO, 330, expr="worried", **MS), c(ERNEST, 760, expr="worried", **MS)]),
    dict(text="otras empresas copiaban sus mapas,", bg="printshop", cam="pan_r",
         cast=[c(COPIER, 540, expr="smug", action="hold", hold="map")]),
    dict(text="y no podían demostrarlo.", bg="office30s", bgv=(1.6, 700, 800), cam="in",
         cast=[c(ERNEST, 540, expr="angry", action="point_right", **CU)]),
    dict(text="Dibujar un mapa costaba meses de trabajo.", bg="office30s", bgv=(1.3, 540, 1000), cam="out",
         cast=[c(OTTO, 420, expr="sad", action="hold", hold="map")],
         props=[dict(kind="clock", x=820, y=560, s=1.1)]),
    dict(text="Copiarlo, solo una tarde.", bg="printshop", bgv=(1.5, 540, 900), cam="push",
         cast=[c(COPIER, 540, expr="happy", action="arms_up", **MS)]),
    dict(text="Así que hicieron algo muy raro:", bg="office30s", cam="in",
         cast=[c(OTTO, 380, expr="smug"), c(ERNEST, 720, expr="smug")],
         props=[dict(kind="bulb", x=540, y=520, s=1.1, appear=0.3)]),
    dict(text="se inventaron un pueblo.", bg="mapdesk", cam="push_c",
         props=[dict(kind="pin", x=600, y=980, s=1.5, appear=0.25), dict(kind="pencil", x=780, y=1060, s=1.3)]),
    dict(text="Lo llamaron Agloe, mezclando las iniciales de sus nombres,", bg="mapdesk", bgv=(1.4, 560, 1000), cam="in",
         props=[dict(kind="label", x=330, y=620, s=1.0, label="O. G. L.", appear=0.0),
                dict(kind="label", x=750, y=620, s=1.0, label="E. A.", appear=0.25),
                dict(kind="label", x=540, y=1000, s=1.5, label="AGLOE", color=(0.85, 0.15, 0.15), appear=0.55)]),
    dict(text="y lo colocaron en un cruce de caminos perdido en Nueva York,", bg="crossroads", cam="out",
         props=[dict(kind="sign", x=540, y=1560, s=1.0, label="AGLOE")]),
    dict(text="donde no había absolutamente nada.", bg="crossroads", bgv=(1.4, 540, 1200), cam="pan_l",
         props=[dict(kind="tumbleweed", x=0, y=1600, s=1.3, roll=True)]),
    dict(text="Era una trampa.", bg="office30s", bgv=(1.8, 400, 700), cam="push",
         cast=[c(OTTO, 540, expr="smug", **CU)]),
    dict(text="Si Agloe aparecía en el mapa de otra empresa,", bg="rivaloffice", cam="in",
         cast=[c(RIVAL, 700, expr="neutral", action="hold", hold="map")],
         props=[dict(kind="magnifier", x=330, y=700, s=1.2, appear=0.3)]),
    dict(text="era la prueba de que los habían copiado.", bg="office30s", bgv=(1.2, 540, 1000), cam="out",
         cast=[c(OTTO, 360, expr="happy", action="arms_up"), c(ERNEST, 720, expr="happy", action="arms_up")]),
    dict(text="Años después, ocurrió.", bg="mapdesk", bgv=(1.2, 400, 700), cam="pan_r",
         props=[dict(kind="clock", x=540, y=800, s=1.6)]),
    dict(text="Agloe apareció en un mapa de la competencia.", bg="rivaloffice", bgv=(1.4, 540, 1100), cam="push",
         cast=[c(RIVAL, 540, expr="smug", action="hold", hold="map", **MS)],
         props=[dict(kind="exclaim", x=830, y=560, s=1.2, appear=0.4)]),
    dict(text="Los cartógrafos fueron a por ellos,", bg="courtroom", cam="pan_r",
         cast=[c(OTTO, 380, expr="angry", action="walk"), c(ERNEST, 640, expr="angry", action="walk")]),
    dict(text="seguros de que iban a ganar.", bg="courtroom", bgv=(1.5, 400, 1000), cam="in",
         cast=[c(OTTO, 330, expr="smug", **MS), c(ERNEST, 760, expr="smug", action="point_right", **MS)]),
    dict(text="Pero la otra empresa respondió algo que nadie esperaba:", bg="courtroom", bgv=(1.3, 700, 1000), cam="out",
         cast=[c(LAWYER, 330, expr="neutral", s=0.9), c(RIVAL, 700, expr="smug", action="point_left")]),
    dict(text="Agloe sí existe.", bg="courtroom", bgv=(1.7, 540, 800), cam="push",
         cast=[c(ERNEST, 540, expr="shocked", **CU)]),
    dict(text="Y tenían razón.", bg="crossroads", bgv=(1.2, 540, 1000), cam="in",
         props=[dict(kind="sign", x=540, y=1560, s=1.0, label="AGLOE")]),
    dict(text="En aquel cruce vacío, alguien había abierto una tienda.", bg="storeext", cam="out",
         cast=[c(SHOP, 760, expr="happy", action="wave")]),
    dict(text="El dueño había visto el nombre en un mapa,", bg="storeint", cam="in",
         cast=[c(SHOP, 540, expr="neutral", action="hold", hold="map", **MS)]),
    dict(text="pensó que el lugar se llamaba así,", bg="storeint", bgv=(1.5, 540, 900), cam="push",
         cast=[c(SHOP, 540, expr="happy", **CU)],
         props=[dict(kind="question", x=820, y=520, s=0.9)]),
    dict(text="y bautizó su negocio como Tienda General Agloe.", bg="storeext", bgv=(1.3, 540, 1000), cam="pan_l",
         cast=[c(SHOP, 820, expr="happy", action="arms_up", s=0.9)],
         props=[dict(kind="store_sign", x=560, y=560, s=1.0, appear=0.45), dict(kind="sparkle", x=560, y=560, s=1.3, appear=0.5)]),
    dict(text="El pueblo falso se había vuelto real,", bg="courtroom", bgv=(1.2, 540, 1000), cam="in",
         cast=[c(OTTO, 330, expr="sad"), c(ERNEST, 700, expr="shocked")]),
    dict(text="por culpa del propio mapa.", bg="mapdesk", bgv=(1.5, 600, 1000), cam="push",
         props=[dict(kind="pin", x=540, y=1000, s=1.6)]),
    dict(text="La tienda cerró hace décadas,", bg="storeext", bgv=(1.1, 540, 1000), cam="out",
         props=[dict(kind="label", x=540, y=700, s=1.4, label="CERRADO", color=(0.8, 0.1, 0.1), appear=0.3)]),
    dict(text="pero Agloe siguió apareciendo en los mapas durante casi ochenta años.", bg="mapdesk", cam="pull_c",
         props=[dict(kind="pin", x=600, y=980, s=1.4),
                dict(kind="label", x=540, y=560, s=1.3, label="1930 → 2014", appear=0.4)]),
]
