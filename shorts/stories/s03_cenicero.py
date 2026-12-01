# ¿Por qué los aviones tienen ceniceros si no se puede fumar?
TITLE = "Por qué los aviones tienen ceniceros"
SLUG = "03_ceniceros_en_aviones"

PASSENGER = dict(body=(0.85, 0.35, 0.25), hat="cap", glasses=False)
SNEAKY = dict(body=(0.30, 0.30, 0.38), hat="fedora", mustache=True)
ATTENDANT = dict(body=(0.15, 0.35, 0.65), hat="pilot", hair="bun", tie=(0.9, 0.75, 0.2))
ENGINEER = dict(body=(0.95, 0.80, 0.25), hat="hardhat", glasses=True)
ENGINEER2 = dict(body=(0.40, 0.70, 0.75), hat=None, hair="slick")

SCENES = [
    dict(text="Fumar en los aviones está prohibido desde hace décadas. Entonces, ¿por qué la puerta del baño sigue teniendo un cenicero?",
         bg="lavatory_door", cast=[dict(PASSENGER, x=300, expr="shocked")],
         props=[dict(kind="question", x=300, y=560, s=1.0)], cam=(1.0, 1.4, 540, 960, 680, 980)),
    dict(text="Parece un error, pero es obligatorio. Las normas de aviación exigen que esté ahí.",
         bg="cabin", cast=[dict(ATTENDANT, x=540, expr="neutral", action="hold", hold="documents")],
         props=[dict(kind="check", x=820, y=620, s=1.0, appear=0.5)], cam=(1.15, 1.0)),
    dict(text="Y la razón es muy simple: siempre habrá alguien que fume a escondidas.",
         bg="cabin", cast=[dict(SNEAKY, x=540, expr="smug", action="shush")],
         props=[], cam=(1.0, 1.2)),
    dict(text="Ese pasajero se encierra en el baño, enciende un cigarrillo... y luego tiene que deshacerse de la colilla.",
         bg="lavatory", cast=[dict(SNEAKY, x=480, expr="worried", action="hold", hold="cigarette")],
         props=[dict(kind="smoke", x=640, y=820, s=1.0)], cam=(1.1, 1.25)),
    dict(text="Si no hay cenicero, ¿dónde la tira? En la papelera. Una papelera llena de toallitas de papel.",
         bg="lavatory", cast=[dict(SNEAKY, x=420, expr="neutral", action="point_right")],
         props=[dict(kind="bin", x=760, y=1440, s=1.2), dict(kind="question", x=420, y=560, s=1.0)], cam=(1.0, 1.3, 540, 960, 680, 1200)),
    dict(text="Y eso, a diez mil metros de altura, es muy peligroso.",
         bg="sky", cast=[], props=[dict(kind="plane", x=540, y=900, s=1.4), dict(kind="exclaim", x=540, y=560, s=1.4, appear=0.4)],
         cam=(1.0, 1.15)),
    dict(text="En 1973, un avión que volaba hacia París sufrió un incendio que, según los investigadores, probablemente empezó en la papelera de un baño. El humo llenó la cabina en pocos minutos.",
         bg="cabin_smoke", cast=[], props=[dict(kind="smoke_fill", x=540, y=960, s=1.0)], cam=(1.0, 1.12)),
    dict(text="Desde entonces, los ingenieros aceptaron algo incómodo: no puedes conseguir que todo el mundo cumpla las normas.",
         bg="office", cast=[dict(ENGINEER, x=360, expr="worried"), dict(ENGINEER2, x=740, expr="sad")],
         props=[dict(kind="blueprint", x=540, y=600, s=1.0)], cam=(1.0, 1.1)),
    dict(text="Pero sí puedes darle al que las rompe una forma segura de hacerlo.",
         bg="office", cast=[dict(ENGINEER, x=360, expr="happy", action="arms_up"), dict(ENGINEER2, x=740, expr="smug", action="point_left")],
         props=[dict(kind="bulb", x=540, y=520, s=1.2, appear=0.2)], cam=(1.1, 1.0)),
    dict(text="Por eso el cenicero sigue ahí. No es para los que fuman. Es para proteger a todos los demás.",
         bg="lavatory_door", cast=[dict(PASSENGER, x=300, expr="happy")],
         props=[dict(kind="sparkle", x=690, y=980, s=1.2)], cam=(1.4, 1.0, 680, 980, 540, 960)),
]
