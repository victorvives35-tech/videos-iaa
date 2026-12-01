# El hombre que vendió la Torre Eiffel — Victor Lustig, 1925
TITLE = "El hombre que vendió la Torre Eiffel"
SLUG = "02_vendio_la_torre_eiffel"

LUSTIG = dict(body=(0.18, 0.18, 0.22), hat="top", mustache=True, tie=(0.8, 0.1, 0.15))
POISSON = dict(body=(0.40, 0.55, 0.30), hat="bowler", beard=False, mustache=True, glasses=True)
WIFE = dict(body=(0.80, 0.30, 0.55), hat=None, hair="bun")
DEALER_A = dict(body=(0.55, 0.40, 0.25), hat="flat")
DEALER_B = dict(body=(0.35, 0.45, 0.60), hat="cap", beard=True)

SCENES = [
    dict(text="En 1925, un hombre vendió la Torre Eiffel. Y no era suya.",
         bg="paris", cast=[dict(LUSTIG, x=540, expr="smug", action="point_left")],
         props=[], cam=(1.3, 1.0)),
    dict(text="Se llamaba Victor Lustig, y un día leyó en el periódico que la torre costaba una fortuna en mantenimiento.",
         bg="cafe", cast=[dict(LUSTIG, x=540, expr="neutral", action="hold", hold="newspaper")],
         props=[dict(kind="coin_stack", x=840, y=1430, s=1.0)], cam=(1.0, 1.15)),
    dict(text="Entonces tuvo una idea.",
         bg="cafe", cast=[dict(LUSTIG, x=540, expr="smug")],
         props=[dict(kind="bulb", x=540, y=520, s=1.4, appear=0.2)], cam=(1.2, 1.45, 540, 960, 540, 860)),
    dict(text="Falsificó documentos del gobierno francés, se presentó como un alto funcionario, y reunió en un hotel de lujo a seis empresarios de la chatarra.",
         bg="hotel", cast=[dict(LUSTIG, x=420, expr="smug", action="hold", hold="documents"),
                           dict(DEALER_A, x=150, s=0.8, expr="neutral"), dict(DEALER_B, x=930, s=0.8, expr="neutral"),
                           dict(POISSON, x=760, s=0.85, expr="happy")],
         props=[], cam=(1.0, 1.12)),
    dict(text="Les dijo que París iba a desmontar la torre y vender el hierro, pero que era un secreto. Si se filtraba, habría un escándalo.",
         bg="hotel", cast=[dict(LUSTIG, x=540, expr="neutral", action="shush"),
                           dict(DEALER_A, x=230, s=0.85, expr="shocked"), dict(DEALER_B, x=850, s=0.85, expr="shocked")],
         props=[dict(kind="mini_tower", x=540, y=560, s=1.0)], cam=(1.15, 1.0)),
    dict(text="Uno de ellos, André Poisson, estaba desesperado por entrar en la alta sociedad. Era la víctima perfecta.",
         bg="hotel", cast=[dict(POISSON, x=540, expr="happy", action="arms_up")],
         props=[dict(kind="target", x=540, y=760, s=1.0, appear=0.6)], cam=(1.0, 1.25, 540, 960, 540, 900)),
    dict(text="Pero la mujer de Poisson sospechaba. ¿Por qué tanto secreto?",
         bg="home", cast=[dict(POISSON, x=380, expr="worried"), dict(WIFE, x=720, expr="angry", action="point_left")],
         props=[dict(kind="question", x=720, y=540, s=1.2)], cam=(1.0, 1.1)),
    dict(text="Y aquí llegó el golpe maestro. Lustig le confesó que era un funcionario corrupto, y que quería un soborno por debajo de la mesa.",
         bg="hotel", cast=[dict(LUSTIG, x=360, expr="smug", action="hold", hold="money"), dict(POISSON, x=740, expr="shocked")],
         props=[], cam=(1.25, 1.0)),
    dict(text="Para Poisson, eso lo explicaba todo. Un estafador no pediría sobornos. Un funcionario de verdad, sí.",
         bg="hotel", cast=[dict(POISSON, x=540, expr="happy", action="arms_up")],
         props=[dict(kind="sparkle", x=540, y=560, s=1.3)], cam=(1.0, 1.15)),
    dict(text="Pagó la torre y el soborno. Lustig cogió el dinero, y huyó a Viena con una maleta llena de billetes.",
         bg="station", cast=[dict(LUSTIG, x=540, expr="happy", action="walk", hold="suitcase")],
         props=[dict(kind="money_rain", x=540, y=0, s=1.0)], cam=(1.0, 1.1)),
    dict(text="Poisson nunca lo denunció. Le daba demasiada vergüenza.",
         bg="home", cast=[dict(POISSON, x=540, expr="sad")],
         props=[dict(kind="sweat", x=640, y=700, s=1.2)], cam=(1.3, 1.05)),
    dict(text="Y Lustig, unos meses después, volvió a París... para vender la torre otra vez.",
         bg="paris", cast=[dict(LUSTIG, x=540, expr="smug", action="wave")],
         props=[], cam=(1.0, 1.3, 540, 960, 540, 900)),
]
