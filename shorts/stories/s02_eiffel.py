# El hombre que vendió la Torre Eiffel — Victor Lustig, 1925
TITLE = "El hombre que vendió la Torre Eiffel"
SLUG = "02_vendio_la_torre_eiffel"

LUSTIG = dict(body=(0.18, 0.18, 0.22), hat="top", mustache=True, tie=(0.8, 0.1, 0.15))
POISSON = dict(body=(0.40, 0.55, 0.30), hat="bowler", mustache=True, glasses=True)
WIFE = dict(body=(0.80, 0.30, 0.55), hair="bun")
DEALER_A = dict(body=(0.55, 0.40, 0.25), hat="flat")
DEALER_B = dict(body=(0.35, 0.45, 0.60), hat="cap", beard=True)
DEALER_C = dict(body=(0.65, 0.55, 0.30), hat="fedora", mustache=True)
CU = dict(s=1.8, y=2000)
MS = dict(s=1.35, y=1750)


def c(base, x=540, **kw):
    return dict(base, x=x, **kw)


SCENES = [
    dict(text="En 1925, un hombre vendió la Torre Eiffel.", bg="parisstreet", cam="out",
         cast=[c(LUSTIG, 540, expr="smug", action="point_left")],
         props=[dict(kind="label", x=540, y=420, s=1.3, label="1925")]),
    dict(text="Y no era suya.", bg="eiffelbase", bgv=(1.2, 540, 1000), cam="push",
         cast=[c(LUSTIG, 540, expr="smug", action="shush", **CU)]),
    dict(text="Se llamaba Victor Lustig,", bg="cafe", cam="in",
         cast=[c(LUSTIG, 540, expr="smug", **MS)],
         props=[dict(kind="label", x=540, y=520, s=1.0, label="VICTOR LUSTIG", appear=0.15)]),
    dict(text="y un día leyó en el periódico", bg="cafe", bgv=(1.4, 400, 1000), cam="push",
         cast=[c(LUSTIG, 540, expr="neutral", action="hold", hold="newspaper", **MS)]),
    dict(text="que la torre costaba una fortuna en mantenimiento.", bg="eiffelbase", cam="pan_r",
         props=[dict(kind="coin_stack", x=300, y=1650, s=1.3), dict(kind="coin_stack", x=780, y=1700, s=1.1),
                dict(kind="label", x=540, y=600, s=1.2, label="₣ ₣ ₣", color=(0.9, 0.7, 0.1), appear=0.3)]),
    dict(text="Entonces tuvo una idea.", bg="cafe", bgv=(1.6, 540, 900), cam="push",
         cast=[c(LUSTIG, 540, expr="smug", **CU)],
         props=[dict(kind="bulb", x=540, y=380, s=1.1, appear=0.2)]),
    dict(text="Falsificó documentos del gobierno francés,", bg="forgerdesk", cam="in",
         cast=[c(LUSTIG, 540, expr="smug", action="hold", hold="documents", **MS)]),
    dict(text="se presentó como un alto funcionario,", bg="parisstreet", bgv=(1.3, 540, 1100), cam="out",
         cast=[c(LUSTIG, 540, expr="smug", action="hold", hold="documents")],
         props=[dict(kind="sparkle", x=540, y=700, s=1.2)]),
    dict(text="y reunió en un hotel de lujo", bg="hotelsalon", cam="pull_c"),
    dict(text="a seis empresarios de la chatarra.", bg="hotelmeeting", cam="pan_l",
         cast=[c(DEALER_A, 170, s=0.85, expr="neutral"), c(DEALER_C, 400, s=0.85, expr="neutral"),
               c(POISSON, 660, s=0.85, expr="happy"), c(DEALER_B, 900, s=0.85, expr="neutral")]),
    dict(text="Les dijo que París iba a desmontar la torre", bg="hotelmeeting", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(LUSTIG, 540, expr="neutral", action="point_right")],
         props=[dict(kind="mini_tower", x=820, y=560, s=0.9, appear=0.2)]),
    dict(text="y vender el hierro,", bg="scrapyard", cam="push"),
    dict(text="pero que era un secreto.", bg="hotelmeeting", bgv=(1.6, 540, 900), cam="push",
         cast=[c(LUSTIG, 540, expr="neutral", action="shush", **CU)]),
    dict(text="Si se filtraba, habría un escándalo.", bg="hotelmeeting", bgv=(1.2, 540, 1000), cam="out",
         cast=[c(DEALER_A, 250, expr="shocked"), c(DEALER_B, 540, expr="shocked"), c(DEALER_C, 830, expr="shocked")]),
    dict(text="Uno de ellos, André Poisson,", bg="hotelsalon", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(POISSON, 540, expr="happy", **MS)],
         props=[dict(kind="label", x=540, y=520, s=1.0, label="ANDRÉ POISSON", appear=0.2)]),
    dict(text="estaba desesperado por entrar en la alta sociedad.", bg="hotelsalon", cam="pan_r",
         cast=[c(POISSON, 540, expr="happy", action="arms_up")],
         props=[dict(kind="sparkle", x=540, y=600, s=1.3)]),
    dict(text="Era la víctima perfecta.", bg="hotelsalon", bgv=(1.6, 540, 900), cam="push",
         cast=[c(POISSON, 540, expr="happy", **CU)],
         props=[dict(kind="target", x=540, y=1050, s=1.2, appear=0.3)]),
    dict(text="Pero la mujer de Poisson sospechaba.", bg="parishome", cam="in",
         cast=[c(POISSON, 360, expr="worried"), c(WIFE, 720, expr="angry", action="point_left")]),
    dict(text="¿Por qué tanto secreto?", bg="parishome", bgv=(1.5, 700, 1000), cam="push",
         cast=[c(WIFE, 540, expr="angry", **CU)],
         props=[dict(kind="question", x=850, y=480, s=1.0)]),
    dict(text="Y aquí llegó el golpe maestro.", bg="hotelsalon", bgv=(1.2, 540, 1000), cam="push_c",
         cast=[c(LUSTIG, 540, expr="smug", **MS)]),
    dict(text="Lustig le confesó que era un funcionario corrupto,", bg="hotelmeeting", cam="in",
         cast=[c(LUSTIG, 360, expr="smug", action="shush"), c(POISSON, 740, expr="shocked")]),
    dict(text="y que quería un soborno por debajo de la mesa.", bg="hotelmeeting", bgv=(1.5, 540, 1100), cam="pan_l",
         cast=[c(LUSTIG, 540, expr="smug", action="hold", hold="money", **MS)]),
    dict(text="Para Poisson, eso lo explicaba todo.", bg="hotelsalon", bgv=(1.4, 400, 1000), cam="in",
         cast=[c(POISSON, 540, expr="neutral", **MS)],
         props=[dict(kind="bulb", x=820, y=480, s=0.9, appear=0.4)]),
    dict(text="Un estafador no pediría sobornos.", bg="hotelsalon", bgv=(1.7, 700, 900), cam="push",
         cast=[c(POISSON, 540, expr="smug", **CU)]),
    dict(text="Un funcionario de verdad, sí.", bg="hotelsalon", cam="out",
         cast=[c(POISSON, 540, expr="happy", action="arms_up")],
         props=[dict(kind="check", x=820, y=560, s=1.0, appear=0.3)]),
    dict(text="Pagó la torre y el soborno.", bg="hotelmeeting", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(POISSON, 360, expr="happy", action="hold", hold="money"), c(LUSTIG, 740, expr="smug")]),
    dict(text="Lustig cogió el dinero,", bg="forgerdesk", bgv=(1.3, 540, 1000), cam="push",
         cast=[c(LUSTIG, 540, expr="happy", action="hold", hold="money", **MS)]),
    dict(text="y huyó a Viena con una maleta llena de billetes.", bg="station", cam="pan_r",
         cast=[c(LUSTIG, 540, expr="happy", action="walk", hold="suitcase")],
         props=[dict(kind="money_rain", x=540, y=0), dict(kind="label", x=540, y=420, s=1.0, label="→ VIENA")]),
    dict(text="Poisson nunca lo denunció.", bg="parishome", bgv=(1.3, 540, 1000), cam="in",
         cast=[c(POISSON, 540, expr="sad")]),
    dict(text="Le daba demasiada vergüenza.", bg="parishome", bgv=(1.7, 400, 900), cam="push",
         cast=[c(POISSON, 540, expr="sad", **CU)],
         props=[dict(kind="sweat", x=760, y=820, s=1.4)]),
    dict(text="Y Lustig, unos meses después, volvió a París...", bg="traincomp", cam="pan_l",
         cast=[c(LUSTIG, 540, expr="smug", **MS)]),
    dict(text="para vender la torre otra vez.", bg="parisstreet", cam="push_c",
         cast=[c(LUSTIG, 540, expr="smug", action="wave")]),
]
