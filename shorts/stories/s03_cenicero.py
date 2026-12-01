# ¿Por qué los aviones tienen ceniceros si no se puede fumar?
TITLE = "Por qué los aviones tienen ceniceros"
SLUG = "03_ceniceros_en_aviones"

PASSENGER = dict(body=(0.85, 0.35, 0.25), hat="cap")
PASSENGER2 = dict(body=(0.55, 0.35, 0.75), hair="bun")
SNEAKY = dict(body=(0.30, 0.30, 0.38), hat="fedora", mustache=True)
ATTENDANT = dict(body=(0.15, 0.35, 0.65), hat="pilot", hair="bun", tie=(0.9, 0.75, 0.2))
INSPECTOR = dict(body=(0.25, 0.30, 0.40), hair="slick", glasses=True, tie=(0.2, 0.4, 0.8))
ENGINEER = dict(body=(0.95, 0.80, 0.25), hat="hardhat", glasses=True)
ENGINEER2 = dict(body=(0.40, 0.70, 0.75), hair="slick")
CU = dict(s=1.8, y=2000)
MS = dict(s=1.35, y=1750)


def c(base, x=540, **kw):
    return dict(base, x=x, **kw)


SCENES = [
    dict(text="Fumar en los aviones está prohibido desde hace décadas.", bg="cabin", cam="push",
         cast=[c(PASSENGER, 540, expr="neutral")],
         props=[dict(kind="nosmoke", x=540, y=520, s=1.2, appear=0.2)]),
    dict(text="Entonces, ¿por qué la puerta del baño", bg="galley", cam="in",
         cast=[c(PASSENGER, 260, expr="neutral", s=0.9)],
         props=[dict(kind="lav_door", x=680, y=1560, s=1.0)]),
    dict(text="sigue teniendo un cenicero?", bg="galley", bgv=(1.5, 680, 1000), cam="push_ash",
         props=[dict(kind="lav_door", x=680, y=1560, s=1.0), dict(kind="question", x=880, y=600, s=1.0)]),
    dict(text="Parece un error,", bg="cabin", bgv=(1.5, 540, 900), cam="push",
         cast=[c(PASSENGER, 540, expr="shocked", **CU)]),
    dict(text="pero es obligatorio.", bg="regoffice", cam="in",
         cast=[c(INSPECTOR, 540, expr="smug", action="hold", hold="documents", **MS)],
         props=[dict(kind="check", x=840, y=560, s=1.0, appear=0.3)]),
    dict(text="Las normas de aviación exigen que esté ahí.", bg="regoffice", bgv=(1.3, 540, 1000), cam="pan_r",
         cast=[c(INSPECTOR, 380, expr="neutral", action="point_right")],
         props=[dict(kind="rulebook", x=780, y=1150, s=1.0, appear=0.15)]),
    dict(text="Y la razón es muy simple:", bg="terminal", cam="out",
         cast=[c(ATTENDANT, 540, expr="happy")]),
    dict(text="siempre habrá alguien que fume a escondidas.", bg="cabin", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(PASSENGER2, 260, expr="neutral", s=0.9), c(SNEAKY, 680, expr="smug", action="shush")]),
    dict(text="Ese pasajero se encierra en el baño,", bg="galley", bgv=(1.2, 600, 1000), cam="pan_r",
         cast=[c(SNEAKY, 300, expr="smug", action="walk")],
         props=[dict(kind="lav_door", x=760, y=1560, s=1.0)]),
    dict(text="enciende un cigarrillo...", bg="lavatory", cam="push",
         cast=[c(SNEAKY, 540, expr="smug", action="hold", hold="cigarette", **MS)],
         props=[dict(kind="smoke", x=620, y=1100, s=1.0)]),
    dict(text="y luego tiene que deshacerse de la colilla.", bg="lavatory", bgv=(1.4, 540, 1000), cam="in",
         cast=[c(SNEAKY, 540, expr="worried", action="hold", hold="cigarette", **CU)]),
    dict(text="Si no hay cenicero, ¿dónde la tira?", bg="lavatory", bgv=(1.2, 400, 1000), cam="pan_l",
         cast=[c(SNEAKY, 420, expr="worried")],
         props=[dict(kind="question", x=420, y=520, s=1.0)]),
    dict(text="En la papelera.", bg="lavatory", bgv=(1.5, 700, 1200), cam="push",
         props=[dict(kind="bin", x=540, y=1500, s=1.8)]),
    dict(text="Una papelera llena de toallitas de papel.", bg="lavatory", bgv=(1.8, 700, 1300), cam="push_c",
         props=[dict(kind="bin", x=540, y=1600, s=2.4)]),
    dict(text="Y eso, a diez mil metros de altura,", bg="skyplane", cam="out",
         props=[dict(kind="label", x=540, y=420, s=1.3, label="10.000 m", appear=0.2)]),
    dict(text="es muy peligroso.", bg="skyplane", bgv=(1.4, 540, 900), cam="push",
         props=[dict(kind="exclaim", x=540, y=600, s=1.3, appear=0.2)]),
    dict(text="En 1973, un avión que volaba hacia París", bg="skyplane", bgv=(1.15, 540, 1000), cam="pan_r",
         props=[dict(kind="label", x=540, y=420, s=1.3, label="1973")]),
    dict(text="sufrió un incendio que, según los investigadores,", bg="cabin70s", cam="in",
         props=[dict(kind="smoke_fill", x=540, y=960, s=1.0)]),
    dict(text="probablemente empezó en la papelera de un baño.", bg="lavatory", bgv=(1.5, 700, 1200), cam="push",
         props=[dict(kind="bin", x=540, y=1600, s=2.0), dict(kind="smoke", x=540, y=1250, s=1.6), dict(kind="fire", x=540, y=1260, s=1.2)]),
    dict(text="El humo llenó la cabina en pocos minutos.", bg="cabin70s", bgv=(1.3, 540, 1000), cam="push_c",
         props=[dict(kind="smoke_fill", x=540, y=960, s=1.0, heavy=True)]),
    dict(text="Desde entonces, los ingenieros aceptaron algo incómodo:", bg="hangar", cam="out",
         cast=[c(ENGINEER, 360, expr="worried"), c(ENGINEER2, 720, expr="sad")]),
    dict(text="no puedes conseguir que todo el mundo cumpla las normas.", bg="engoffice", cam="in",
         cast=[c(ENGINEER2, 540, expr="sad", **MS)],
         props=[dict(kind="label", x=540, y=480, s=1.0, label="100 % ✗", color=(0.85, 0.15, 0.15), appear=0.4)]),
    dict(text="Pero sí puedes darle al que las rompe", bg="engoffice", bgv=(1.4, 540, 900), cam="push",
         cast=[c(ENGINEER, 540, expr="smug", **CU)],
         props=[dict(kind="bulb", x=830, y=420, s=0.9, appear=0.3)]),
    dict(text="una forma segura de hacerlo.", bg="galley", bgv=(1.6, 680, 1000), cam="push_ash",
         props=[dict(kind="lav_door", x=680, y=1560, s=1.0), dict(kind="sparkle", x=680, y=1050, s=1.3)]),
    dict(text="Por eso el cenicero sigue ahí.", bg="galley", cam="out",
         cast=[c(ATTENDANT, 260, expr="happy", action="point_right", s=0.9)],
         props=[dict(kind="lav_door", x=700, y=1560, s=1.0)]),
    dict(text="No es para los que fuman.", bg="cabin", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(SNEAKY, 540, expr="sad", **MS)]),
    dict(text="Es para proteger a todos los demás.", bg="cabin", cam="pull_c",
         cast=[c(PASSENGER, 300, expr="happy", s=0.9), c(PASSENGER2, 540, expr="happy", s=0.9, action="arms_up"),
               c(ATTENDANT, 780, expr="happy", s=0.9, action="wave")]),
]
