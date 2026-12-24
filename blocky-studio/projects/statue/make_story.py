"""Writes story.json for "The Statue Takes One Step Every Night". usage: python projects/statue/make_story.py
Places, houses and small props are shared with projects/giant/make_story.py (everything before its first shot)."""
import os
_D = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_D, "..", "giant", "make_story.py"), encoding="utf-8").read().split("# ==== A.")[0])
HERE = _D
NIN = {"lights": {"hemi": {"sky": "#b4b8ea", "ground": "#8a6a5c", "intensity": 1.65}, "key": {"color": "#ffd8a0", "intensity": 2.5, "from": [.5, .7, .6], "shadow": True}}}
FIRE = {**MOON, "sky": {**MOON["sky"], "top": "#2a1430", "horizon": "#d8603a", "haze": "#ff9a58", "cloudLight": "#c86a5a", "cloudDark": "#4a2238"}, "fog": {"color": "#a8584a", "density": .0016},
        "lights": {"hemi": {"sky": "#e89a8a", "ground": "#5a3a44", "intensity": 1.6}, "key": {"color": "#ffb060", "intensity": 3.0, "from": [.25, .85, .5], "shadow": True}}}
SCENES["fieldF"] = PLACE("field", "NIGHT_EMBER", FIRE, .8, focus=(0, 0, -20), extent=60)
SCENES["fieldW"] = PLACE("field", "DAY_SUN", SUN, focus=(0, 10, -40), extent=95)
SCENES["fieldNW"] = PLACE("field", "NIGHT_EMBER", MOON, .7, focus=(0, 10, -40), extent=95)
SCENES["fieldFW"] = PLACE("field", "NIGHT_EMBER", FIRE, .8, focus=(0, 10, -40), extent=95)
SCENES["streetW"] = PLACE("street", "DAY_SUN", SUN, focus=(0, 10, -40), extent=80)
def STA(x, z, yaw=0, face="blank", scale=7, clips=("stride",), y=0, pitch=0, **kw):   # the statue: never blinks, never moves while on screen
    return A("statue", x, z, yaw, face, faces=kw.pop("faces", [("x", "x")][:0]), scale=scale, blink=False, talk=False, contactShadow=.5 if y == 0 else 0, xf=[{"f": 0, "y": y, "pitch": pitch}], clips=[(c, -1000) for c in clips], **kw)
FUR = lambda items: [{**q, "tex": "plaster", "round": .3} for q in items]
def DUCK(x, z, s=1, y=0, hat=False):
    p = lambda a, b, c: (x + a * s, y + b * s, z + c * s)
    k = [dict(shape="box", pos=[*p(0, .8, 0)], size=[1.0 * s, .9 * s, 1.5 * s], color="#ffffff", tex="plaster", round=.4 * s), dict(shape="box", pos=[*p(0, 1.0, -.85)], size=[.6 * s, .5 * s, .6 * s], color="#f4f4f4", tex="plaster", round=.2 * s, rotX=-25),
         *[dict(shape="box", pos=[*p(q * .56, .85, -.05)], size=[.2 * s, .55 * s, 1.0 * s], color="#eceff2", tex="plaster", round=.09 * s) for q in (-1, 1)], dict(shape="cyl", pos=[*p(0, 1.35, .5)], size=[.28 * s, .8 * s], color="#ffffff"),
         dict(shape="box", pos=[*p(0, 1.95, .55)], size=[.78 * s, .74 * s, .8 * s], color="#ffffff", tex="plaster", round=.26 * s), dict(shape="box", pos=[*p(0, 1.82, 1.1)], size=[.5 * s, .16 * s, .5 * s], color="#ff9a1e", tex="plaster", round=.07 * s),
         *[C(*p(q * .22, 2.08, .96), .1 * s, .06 * s, "#14121a", rotX=90) for q in (-1, 1)], *[C(*p(q * .25, .22, .1), .07 * s, .4 * s, "#ff9a1e") for q in (-1, 1)], *[B(*p(q * .25, .05, .25), .34 * s, .1 * s, .5 * s, "#ff9a1e") for q in (-1, 1)]]
    if hat: k += [dict(shape="cyl", pos=[*p(0, 2.75, .5)], size=[.03 * s, .95 * s, .34 * s], color="#3ac8ff"), dict(shape="cyl", pos=[*p(0, 2.5, .5)], size=[.23 * s, .1 * s, .27 * s], color="#ffd23a"), dict(shape="cyl", pos=[*p(0, 2.8, .5)], size=[.13 * s, .1 * s, .17 * s], color="#ffffff"), dict(shape="box", pos=[*p(0, 3.25, .5)], size=[.22 * s, .22 * s, .22 * s], color="#ffd23a", round=.1)]
    return k
def STAR(x, y, z, r, col="#ffe9a0"):   # a four-point star with a halo
    return [B(x, y, z, r * .16, r * 2, .1, col, glow=1), B(x, y, z, r * 2, r * .16, .1, col, glow=1), B(x, y, z, r * .56, r * .56, .1, col, glow=1, rotZ=45)]
STARS = lambda z=-150, y0=50: [B(((i * 53) % 150) - 75, y0 + (i * 37) % 90, z, .5 + (i % 3) * .25, .5 + (i % 3) * .25, .1, "#dfe6ff", glow=1, rotZ=45) for i in range(46)]
ROCK = lambda x, y, z, s, hot=1: dict(shape="meteor", x=x, y=y, z=z, s=s, hot=hot)
HOME = lambda x=0, z=-22, lit=True, **k: [{**q, "seed": 66} for q in HOUSE(x, z, wall="#ffd98a", roof="#e2553d", style="timber", lit=lit, **k)]   # the narrator's house
ROAD = lambda z0=-90, z1=6, x=0: [B(x, .04, (z0 + z1) / 2, 7, .08, z1 - z0, "#e8d2a4", tex="plaster"), *[dict(shape="box", pos=[x + sd * 3.7, .15, z0 + i * 4], size=[.8, .4, 2.4], color="#c8bca8", tex="rock", round=.2) for i in range(int((z1 - z0) / 4)) for sd in (-1, 1)]]
HILL = lambda x, z, r=30, h=16: [dict(shape="cyl", pos=[x, h / 2 - .2, z], size=[r * .34, h, r], color="#6cc24a", tex="leaf")]
WALL = lambda z, h, w=26: [B(0, h / 2, z, w, h, 2.4, "#ffffff", tex="brick"), B(0, h + .3, z, w + .8, .7, 3.0, "#d8ccb8", tex="block"), *[B(-w / 2 + 1.4 + i * 3.3, h + 1.2, z, 1.6, 1.4, 2.4, "#d8ccb8", tex="block") for i in range(int(w / 3.3))]]
BARN = lambda x, z: [B(x, 5, z, 13, 10, 11, "#d0402e", tex="siding"), *[B(x + s * 3.6, 12.2, z, 9.4, .6, 12.4, "#6a4a42", tex="shingle", rotZ=-s * 38) for s in (-1, 1)], B(x, 11.6, z, 7, 4, 10.8, "#d0402e", tex="siding"), B(x, 3.4, z + 5.6, 5, 6.8, .3, "#8a2a20", tex="wood"), B(x, 6.9, z + 5.8, 5.6, .5, .3, "#ffffff"), *[B(x + s * 2.6, 3.4, z + 5.8, .5, 7, .3, "#ffffff") for s in (-1, 1)], B(x, 3.4, z + 5.8, .4, 8.4, .2, "#ffffff", rotZ=36), B(x, 3.4, z + 5.8, .4, 8.4, .2, "#ffffff", rotZ=-36)]
HAY = lambda x, z, y=0: [dict(shape="cyl", pos=[x, y + 1.5, z], size=[1.6, 2.6], color="#ffffff", tex="hay", rotZ=90)]
FENCE = lambda z, x0=-16, x1=16: [*[B(x, 1.3, z, .4, 2.6, .4, "#c89058") for x in range(x0, x1 + 1, 4)], B((x0 + x1) / 2, 1.8, z, x1 - x0, .3, .2, "#c89058"), B((x0 + x1) / 2, .9, z, x1 - x0, .3, .2, "#c89058")]
SCHOOL = lambda x, z: [*HOUSE(x, z, w=13, wall="#c8543e", roof="#4f7fb8", style="brick", lit=False), B(x, 7.6, z + 6.2, 8.6, 1.6, .3, "#2f7a58"), *[B(x - 2.9 + i * 1.16, 7.6, z + 6.4, .6, .8, .1, "#ffffff") for i in range(6)]]
SCOPE = lambda x, z, y=0: [*[C(x + a, y + 1.3, z + b, .1, 2.8, "#a9683a", rotZ=-a * 22, rotX=b * 22) for a, b in ((-.6, .3), (.6, .3), (0, -.6))], dict(shape="cyl", pos=[x, y + 3.3, z], size=[.42, 3.0, .34], color="#e8b83a", rotX=-52), dict(shape="cyl", pos=[x, y + 4.24, z - 1.2], size=[.5, .4, .5], color="#8a5228", rotX=-52)]
BOARD = [B(-1, 7, -10.7, 13, 6.4, .3, "#a9683a"), B(-1, 7, -10.5, 12.2, 5.6, .2, "#2f7a58"), *[B(-5.4 + i * 1.5, 7.2 - (i % 2) * .5, -10.35, .62, 1.0, .06, "#ffffff", glow=.4) for i in range(5)], B(2.6, 6.4, -10.35, 2, 1.5, .06, "#ffe08a", glow=.4), B(1.95, 7.6, -10.35, 1.7, .16, .06, "#ffe08a", glow=.4, rotZ=35), B(3.25, 7.6, -10.35, 1.7, .16, .06, "#ffe08a", glow=.4, rotZ=-35), B(2.6, 8.9, -10.35, .16, 1.0, .06, "#ff7a6a", glow=.4), B(2.6, 8.2, -10.35, .5, .16, .06, "#ff7a6a", glow=.4)]
TOWNH = lambda lit=False: [*HOUSE(-17, -36, lit=lit), *HOUSE(17, -38, lit=lit)]
LOOKS = dict(look=[0, .05])
UPL = dict(look=[0, -.05])
HW = lambda seed, mood="stunned", face=180: [crowd([-10, -26, 10, -9], 34, "water", face, 0, seed, mood=mood)]

# ==== A. the rule of the town
snd(0, Q("riser_fear", 0, gain=-8)); snd(6, Q("boom", 0, gain=4), Q("rumble", 0, gain=-4)); snd(10, Q("pop_soft")); snd(17, Q("click", 4)); snd(21, Q("boom", 4, gain=1)); snd(24, Q("transition")); snd(32, Q("boom", 0, gain=-2)); snd(38, Q("boom", 0, gain=0), Q("glass", 6, gain=-10)); snd(44, Q("pop_soft_in")); snd(49, Q("clock_tick", 0, dur="shot", gain=-4)); snd(55, Q("riser", 10, lead=.8, gain=-3)); snd(62, Q("crowd_panic", 0, dur="shot", gain=2), Q("whoosh_quick"))
S("statue", 0, "streetW", [STA(1, -88, scale=7)], cam([1, 15, -60], [2.4, 4.4, 12], push=.05, whip=-7), crowds=TOWN(2), sound="whoosh")
S("step", 6, "streetW", [STA(1, -46, scale=7)], cam([1, 17, -46], [2.4, 4.4, 12], push=.04, shake=IMPACT(0)), crowds=[crowd([-7, -30, 9, -10], 30, "water", 180, 0, 2, mood="stunned")], vfx=[DUST(1, -40, 20, 8)], sound="hit")
S("nobody", 10, "street", [A("girl", -1.9, -5, 170, "blank", talk=False), A("boy", 2, -5, 190, "blank", talk=False), STA(.4, -40, scale=6)], cam([0, 11, -24], [1, 4.2, 6], push=.08))
S("wake", 17, "barn", [LIE("kid", 0, -4, "sleep", talk=False, faces=[(19, "blank")])], BEDCAM(near=True), vfx=[props(*BED(0, -4, "#3a6aa8", True))], lookOverrides=LATEIN)
S("closer", 21, "fieldW", [A("kid", -1.6, -3, 170, "blank", talk=False), STA(1.5, -34, scale=7)], cam([.4, 17, -30], [-1, 3.4, 8], push=.05, shake=IMPACT(4)), vfx=[props(*TOWNH())], sound="hit")
S("hill", 24, "fieldW", [STA(0, -90, scale=4, y=15.6, clips=("rest",))], cam([0, 15, -80], [6, 7, -20], push=.12, whip=8), vfx=[props(*HILL(0, -90), *TREE(-15, -62, 1.2), *TREE(16, -66, 1))], sound="whoosh")
S("farm", 32, "fieldW", [STA(8, -38, -10, scale=5.4)], cam([1, 13, -34], [-1, 5, 10], push=.1), vfx=[props(*BARN(-9, -34), *HAY(-3, -20), *HAY(1, -22), *HAY(-1, -21, 2.7), *FENCE(-15))], sound="hit")
S("bakery", 38, "fieldW", [A("baker", -2.2, -11.5, 20, "worried", talk=False), STA(1, -33, scale=5, pitch=16, clips=("lookDown",), **LOOKS)], cam([0, 13, -22], [1, 4, 4], push=.1), vfx=[props(*HOUSE(0, -21, wall="#ffc9b2", roof="#3f8f86", style="plaster", lit=False))], sound="hit")
S("rules", 44, "plaza", [A("mayor", 0, 0, 5, "angryTalk", clips=[("handUpQuick", 46)])], med(0, 0, side=1, dist=9.6), crowds=HW(5, "worried", 0))
S("eyes", 49, "fieldW", [STA(0, -30, scale=7, clips=("rest",))], cam([0, 33.6, -30], [2, 31, -9], push=.09), sound="hit")
S("yourhouse", 55, "fieldW", [STA(0, -36, scale=7, clips=("rest",))], cam([0, 17, -30], [3, 3, 14], push=.12), vfx=[props(*HOUSE(0, -20, lit=False), *ROAD(-14, 8))])
S("run", 62, "street", [A("butcher", 0, -6, 0, "scream", clips=[("runLeaning", -1000)], to=[1, 2], talk=False)], cam([0, 4.4, -5], [1, 5, 8.6], push=.02), crowds=SIDES(6, "panic", 1, True), sound="whoosh")
# ==== B. the odd part
snd(63, Q("whoosh_quick")); snd(68, Q("pop_soft")); snd(72, Q("boom", 0, gain=-3)); snd(77, Q("pop_c", 14)); snd(83, Q("transition")); snd(94, Q("click"), Q("click", 9), Q("click", 18)); snd(99, Q("riser_fear", 0, gain=-6))
S("weird", 63, "street", [A("kid", 0, -5, 10, "smug", clips=[("shrugOut", 65)])], med(0, -5, whip=9), crowds=TOWN(8), sound="whoosh")
S("breaks", 68, "fieldW", [STA(2, -24, scale=7)], cam([0, 3.2, -18], [3, 3, -1], push=.08), vfx=[props(*[q for i in range(5) for q in (C(-3.4 + i * 1.7, .7, -13.4 + (i % 2), .07, 1.4, "#3f9434"), dict(shape="box", pos=[-3.4 + i * 1.7, 1.5, -13.4 + (i % 2)], size=[.7, .5, .7], color=("#ff5a8a", "#ffd23a", "#ffffff")[i % 3], round=.2))])])
S("school", 72, "fieldW", [STA(0, -28, scale=9)], cam([0, 21, -26], [5, 5, 24], push=.1), vfx=[props(*SCHOOL(0, -28), *FENCE(-14))], sound="hit")
S("duck", 77, "fieldW", [STA(3.4, -20, scale=7)], cam([.2, 2.0, -8], [-.6, 2.4, 1.4], push=.14), vfx=[props(*DUCK(.2, -7, 1.35))], sound="hit")
S("lasthouse", 83, "fieldW", [A("kid", -2, -8, 15, "neutralTalk")], cam([0, 7, -16], [1.4, 5.6, 8], push=.1, whip=8), vfx=[props(*HOME(1, -23, lit=False), *ROAD(-15, 6, 1), *FENCE(-29, -20, 20), *TREE(-13, -25, 1.1))], sound="whoosh")
S("math", 94, "kitchen", [A("kid", 1.6, -6, 160, "blank", clips=[HELD("reachForward")], talk=False)], cam([0, 6.4, -9], [2.6, 5.6, 3.4], push=.1), vfx=[props(*BOARD)])
S("friday", 99, "fieldW", [STA(6, -74, -4, scale=7), A("kid", -2.4, -6, 10, "nervous")], cam([1.4, 12, -30], [-1, 4.4, 5], push=.06), vfx=[props(*HOME(9, -26, lit=False))])
# ==== C. Max
snd(106, Q("transition"), Q("crowd_cheer", 0, dur="shot", gain=-6)); snd(113, Q("pop_c")); snd(121, Q("pop_soft_in")); snd(127, Q("pop_soft"))
CRATE = [B(0, 1, 0, 3.4, 2, 3, "#c8904a", tex="wood"), B(0, 1.0, 1.55, 3.5, .35, .1, "#8a5a2c")]
S("max", 106, "plaza", [A("max", 0, 0, 0, "smug", clips=[HELD("armsUp")])], cam([0, 4.6, 0], [1.2, 4.2, 11], push=.12, whip=8), crowds=[crowd([-14, -22, 14, -6], 30, "water", 0, .2, 10, mood="cheer")], sound="whoosh")
S("told", 113, "plaza", [A("max", 0, 0, 0, "bigHappy", xf=[{"f": 0, "y": 2}], clips=[("pointUp", 114)], contactShadow=0), A("girl", -3.6, 2, 130, "deadpan", talk=False), A("boy", 3.6, 2, 230, "deadpan", talk=False)], cam([0, 5.4, 0], [.8, 5.6, 12], push=.1), vfx=[props(*CRATE)], crowds=[crowd([-12, -20, 12, -6], 24, "water", 0, 0, 12)])
S("bet", 121, "plaza", [A("max", -1.9, 0, 50, "smug", clips=[HELD("reachForward")]), A("kid", 2, 0, -45, "blank", talk=False)], med(0, 0, side=.6, dist=11), crowds=HW(13, "calm", 0))
S("betcry", 127, "plaza", [A("kid", 0, 0, 0, "deadpan", talk=True)], close(0, 0, dist=8.4), crowds=HW(13, "cheer", 0), sound="hit")
# ==== D. grandpa and the star
snd(134, Q("transition", 0, gain=-4)); snd(141, Q("bell_pop", 6)); snd(145, Q("pop_soft_in")); snd(151, Q("riser", 14, lead=1.2, gain=-6)); snd(157, Q("pop_soft")); snd(159, Q("clock_tick", 0, dur="shot", gain=-8))
S("grandpa", 134, "fieldN", [A("grandpa", -1.6, -6, 160, "dotSmile", clips=[HELD("lookUp")], talk=False), STA(13, -64, -10, scale=6)], cam([.6, 9, -20], [-1.6, 4.2, 5], push=.1), vfx=[props(*SCOPE(1.4, -8), *HOME(-13, -28), *STARS())])
S("sky", 141, "fieldN", [], cam([0, 80, -150], [0, 10, 0], push=.12, fov=40), vfx=[props(*STARS(), *STAR(4, 88, -149, 3.4))], sound="hit")
S("see", 145, "fieldN", [A("grandpa", -1.9, -6, 25, "happyArcs", clips=[HELD("pointUp")]), A("kid", 2, -6, -25, "blank", clips=[HELD("lookUp")], talk=False)], med(0, -6, side=.6, dist=10.6, ty=4.4), vfx=[props(*HOME(0, -28), *STARS())])
S("bigger", 151, "fieldN", [], cam([3, 84, -149], [0, 26, -40], push=.22, fov=40), vfx=[props(*STARS(), *STAR(4, 88, -148, 6.4, "#ffd890"))])
S("listened", 157, "fieldN", [A("grandpa", 0, -4, 0, "tired", clips=[HELD("pointUp")], talk=False)], cam([0, 5.6, -6], [1, 5, 5.4], push=.08), crowds=[crowd([-9, -30, 9, -9], 34, "water", 180, 0, 15)], vfx=[props(*TOWNH(True), *STARS(), *STAR(-7, 74, -148, 5, "#ffd890"))])
S("watching", 159, "fieldN", [STA(3, -56, scale=7)], cam([2, 17, -44], [0, 6, 4], push=.08), crowds=[crowd([-10, -26, 10, -5], 34, "fire", 180, 0, 16)], vfx=[props(*STARS(), *STAR(-19, 92, -148, 5, "#ffd890"))])
# ==== E. the week
for c, g in ((165, -2), (177, -1)): snd(c, Q("transition"), Q("pop_b", 8), Q("pop_c", 14), Q("pop_b", 20))
snd(172, Q("boom", 0, gain=3)); snd(184, Q("boom", 0, gain=4)); snd(191, Q("whoosh_quick")); snd(199, Q("pop_c", 0), Q("pop_soft", 26)); snd(209, Q("crowd_panic", 0, dur="shot", gain=2)); snd(216, Q("whoosh_air")); snd(219, Q("clock_tick", 0, dur="shot", gain=-8)); snd(224, Q("pop_soft_in"))
S("monday", 165, "fieldW", [A("mayor", -.4, -6, 5, "smug", clips=[("presentPlate", 169)])], cam([0, 5.4, -10], [1.4, 5, 6.4], push=.1, whip=8), vfx=[props(*WALL(-16, 9))], crowds=[crowd([-9, -13, 9, -10], 9, "fire", 0, 0, 17, mood="cheer")], sound="whoosh")
S("overwall", 172, "fieldW", [STA(1, -17, scale=7), A("mayor", -4, -3, 160, "blank", talk=False)], cam([0, 17, -16], [2, 4.6, 17], push=.08, shake=IMPACT(0)), vfx=[props(*WALL(-17, 9)), DUST(0, -12, 12, 5)], sound="hit")
S("tuesday", 177, "fieldW", [A("mayor", -.4, -6, 5, "grittedAngry", talk=False, clips=[HELD("armsUp")])], cam([0, 7.4, -12], [2, 3.4, 9], push=.1, whip=-8), vfx=[props(*WALL(-20, 21, 40))], sound="whoosh")
S("stair", 184, "fieldW", [STA(0, -32, scale=6.4, y=21.6, clips=("rest",)), A("mayor", 0, -6, 180, "blank", talk=False)], cam([0, 26, -30], [3, 4, 20], push=.08, shake=IMPACT(0)), vfx=[props(*WALL(-32, 21, 40)), DUST(0, -24, 14, 5)], sound="hit")
S("wednesday", 191, "fieldW", [STA(0, -36, scale=6.4, clips=("rest",), gear=["ropes"]), A("fireman", -4.4, -10, 40, "grittedAngry", clips=[HELD("reachForward")], talk=False), A("butcher", 4.4, -10, -40, "grittedAngry", clips=[HELD("reachForward")], talk=False)], cam([0, 15, -30], [1, 4.4, 9], push=.09, whip=8),
  vfx=[props(*[dict(shape="cyl", pos=[sx * 8.4, 8.6, -22], size=[.22, 30], color="#ecc27a", rotX=58, rotZ=sx * -14) for sx in (-1, 1)], *TOWNH())], sound="whoosh")
S("scarf", 199, "fieldW", [STA(0, -32, scale=7, clips=("rest",), gear=["scarf"])], cam([0, 27.5, -32], [4, 21, 1], push=.1), vfx=[props(*TOWNH())], sound="hit")
S("ran", 209, "fieldW", [STA(-3, -76, scale=7)], cam([0, 12, -30], [2, 5.4, 9], push=.06), crowds=[crowd([-9, -44, 9, -2], 44, "fire", 0, 0, 18, mood="panic", walk=1, walkDir=0, run=True)], vfx=[props(*TOWNH())])
S("maxran", 216, "field", [A("max", 0, -18, 0, "scream", clips=[("runLeaning", -1000)], to=[1, 1], talk=False)], cam([.4, 4.4, -12], [1.6, 5, 8], push=.02), crowds=[crowd([-9, -60, 9, -34], 30, "fire", 0, 0, 19, mood="panic", walk=1, walkDir=0, run=True)], vfx=[DUST(0, -26, 12, 4)], sound="whoosh")
CHAIR = lambda x, z: [B(x, 1.6, z, 3, .4, 2.6, "#a9683a"), B(x, 3.4, z - 1.3, 3, 4, .4, "#a9683a"), *[B(x + s * 1.5, 2.5, z, .3, .3, 2.6, "#8a5228") for s in (-1, 1)], *[B(x + s * 1.3, .8, z, .3, 1.6, 2.4, "#8a5228") for s in (-1, 1)]]
S("cantrun", 219, "barn", [A("grandpa", 0, -4.4, 5, "dotSmile", clips=[("sit", -990)], xf=[{"f": 0, "y": 1.7}], contactShadow=0, talk=False)], cam([0, 4.2, -4], [1.4, 5, 5], push=.08), vfx=[props(*CHAIR(0, -4.6), B(0, 2.7, -2.7, 2.6, .5, 2.4, "#3a6aa8", tex="plaster"))], setParams={"lit": 1}, lookOverrides=NIN)
S("stayed", 224, "fieldN", [A("kid", 0, -7, 0, "nervous", talk=False)], cam([0, 6, -14], [1.4, 4.2, 4.4], push=.1), vfx=[props(*HOME(0, -22), *ROAD(-13, 8), *STARS())])
# ==== F. midnight
snd(227, Q("bell_pop"), Q("bell_pop", 12), Q("clock_tick", 0, dur="shot")); snd(228, Q("boom", 0, gain=6), Q("rumble", 0)); snd(229, Q("boom", 0, gain=8), Q("glass", 3, gain=-6)); snd(230, Q("riser_fear", 0, gain=-1)); snd(237, Q("clock_tick", 0, dur="shot", gain=-2)); snd(241, Q("pop_soft")); snd(246, Q("riser", 8, lead=.8, gain=-3)); snd(252, Q("pop_soft_in")); snd(258, Q("transition", 0, gain=-4)); snd(262, Q("whoosh_air", 0, gain=-3)); snd(267, Q("bell_pop", 2)); snd(271, Q("boom", 0, gain=5), Q("rumble", 0, dur="shot", gain=3)); snd(279, Q("fire", 0, dur="shot", gain=2), Q("rumble", 0, dur="shot", gain=3))
S("midnight", 227, "night", [], cam([1, 24, -140], [2, 6, -60], push=.05), sound="hit")
S("boom1", 228, "fieldNW", [STA(2, -60, scale=7)], cam([0, 8, -50], [-2, 2.4, -14], push=.03, shake=shake(1.0, 30)), vfx=[DUST(2, -50, 18, 7), props(*TREE(-9, -50, 1.4))], sound="hit")
S("boom2", 229, "barn", [A("kid", 0, -4, 0, "hollowShock", clips=[HELD("coverEars")], talk=False)], cam([0, 4.4, -4], [1, 4.8, 3.6], push=.05, shake=shake(1.3, 30)), setParams={"lit": 1}, lookOverrides=NIN, sound="hit")
S("stopped", 230, "fieldNW", [STA(0, -40, scale=7, clips=("rest",)), A("kid", 0, -5, 180, "blank", talk=False)], cam([0, 18, -34], [2.6, 3.2, 8], push=.07), vfx=[props(*HOME(0, -22), *ROAD(-13, 8), *STARS())], sound="hit")
S("scared", 237, "fieldN", [A("kid", 0, -5, 0, "sleepGroan", clips=[HELD("coverEars")], talk=False)], cam([0, 4.6, -5], [1, 5.2, 3.4], push=.05, shake=shake(.3, 60)), vfx=[props(*HOME(0, -22), *STARS())])
S("broke", 241, "fieldN", [A("kid", 0, -5, 0, "oneEye", faces=[(244, "worried")], clips=[HELD("lookUp")], talk=False, look=[0, -.05])], cam([0, 4.9, -5], [.5, 6.0, 1.6], push=.05), vfx=[props(*HOME(0, -22), *STARS())])
S("looked", 246, "fieldNW", [STA(0, -30, scale=7, clips=("rest",), look=[0, .02])], cam([0, 33.4, -30], [2, 21, -7], push=.12), vfx=[props(*STARS())], sound="hit")
S("notme", 252, "fieldNW", [STA(0, -30, scale=7, clips=("rest",), look=[0, -.03])], cam([0, 34, -30], [-1.6, 29, -10], push=.1), vfx=[props(*STARS())])
S("lookingup", 258, "fieldNW", [STA(0, -30, scale=7, clips=("rest", "lookUp"), look=[0, -.055])], cam([0, 34.4, -30], [1.6, 32, -12], push=.1), vfx=[props(*STARS())], sound="hit")
S("ilooked", 262, "fieldF", [A("kid", 0, -5, 0, "blank", clips=[HELD("lookUp")], look=[0, -.055], talk=False)], cam([0, 4.6, -5], [.8, 7.2, 1.6], push=.06), vfx=[props(*HOME(0, -22))])
S("littlestar", 267, "fieldF", [], cam([0, 80, -150], [0, 12, 0], push=.1, fov=40), vfx=[props(*STARS(), *STAR(0, 82, -149, 13, "#ffb060"))])
RF = lambda x, y, z, s: [{"type": "flame", "pos": [x + s * .8 * math.cos(a), y - s * .55 + s * .3 * math.sin(a * 2), z + s * .55], "size": s * .16, "light": 0} for a in (0, 1.1, 2.1, 3.14)]
S("rock", 271, "fieldFW", [], cam([0, 74, -110], [4, 7, 0], push=.05, shake=shake(.35, 90)), vfx=[{**props(ROCK(0, 90, -110, 36)), "lift": [0, 26, 70, -2]}, EMBERS((0, 40, -60), 260, .5)], sound="hit")
S("falling", 279, "fieldFW", [A("kid", -1.4, -6, 180, "blank", clips=[HELD("armsUp")], talk=False)], cam([0, 24, -30], [2, 3, 7], push=.05, shake=shake(.5, 90)), vfx=[props(*HOME(0, -22), *ROAD(-13, 8)), {**props(ROCK(0, 88, -70, 40)), "lift": [0, 22, 60, -4]}, EMBERS((0, 20, -30), 260, .35)])
# ==== G. what it was doing
snd(285, Q("bell_pop", 4)); snd(289, Q("transition", 0, gain=-5)); snd(295, Q("whoosh_air", 0, gain=-4)); snd(303, Q("riser", 10, lead=1, gain=-3)); snd(310, Q("clock_tick", 0, dur="shot")); snd(318, Q("riser_fear", 0, gain=-5)); snd(327, Q("pop_soft_in")); snd(331, Q("whoosh_quick")); snd(341, Q("transition")); snd(347, Q("clock_tick", 0, dur="shot")); snd(349, Q("pop_c")); snd(351, Q("whoosh_quick")); snd(356, Q("drip", 4), Q("drip", 22)); snd(360, Q("riser", 20, lead=1.5, gain=-5)); snd(367, Q("bell_pop", 2))
S("understood", 285, "fieldF", [A("kid", 0, -5, 5, "blank", faces=[(287, "bigHappy")])], close(0, -5, whip=7), vfx=[props(*HOME(0, -22))], sound="whoosh")
S("notcoming", 289, "fieldFW", [STA(0, -44, scale=7, clips=("stride", "lookUp"), look=[0, -.055]), A("kid", 0, -5, 180, "blank", talk=False)], cam([0, 18, -34], [-3, 4, 9], push=.08), vfx=[props(*HOME(0, -22), *ROAD(-13, 8))])
S("trying", 295, "fieldNW", [STA(0, -90, scale=4, y=15.6, clips=("lookUp", "stride"), look=[0, -.055])], cam([0, 30, -90], [6, 8, -26], push=.1), vfx=[props(*HILL(0, -90), *STARS(), *STAR(3, 62, -148, 5, "#ffd890"))], sound="hit")
S("tooshort", 303, "fieldFW", [STA(-15, -34, 60, scale=6, clips=("stride", "lookUp"), look=[.02, -.055])], cam([1, 20, -30], [2, 7, 26], push=.07, shake=shake(.3, 60)), vfx=[props(*HOME(10, -28)), {**props(ROCK(16, 74, -44, 30)), "lift": [0, 6, 60, -3]}])
S("cantmove", 310, "fieldFW", [STA(0, -30, scale=7, clips=("rest", "lookUp"), look=[0, -.055]), A("kid", 0, -4, 180, "blank", talk=False)], cam([0, 15, -26], [1.4, 3.6, 9], push=.08), vfx=[EMBERS((0, 20, -30), 200, .3)], sound="hit")
S("scariest", 318, "fieldF", [A("kid", 0, -5, 5, "nervous")], med(0, -5, side=1, dist=8.8, shake=shake(.25, 90)), vfx=[props(*HOME(0, -22)), EMBERS((0, 6, -10), 200, .16)])
S("closed", 327, "fieldF", [A("kid", 0, -5, 0, "blank", faces=[(329, "sleep")], blink=False, talk=False)], cam([0, 4.7, -5], [.5, 4.7, 1.2], push=.05), vfx=[props(*HOME(0, -22))], sound="hit")
BINO = lambda x, y, z: [dict(shape="cyl", pos=[x + s * .33, y, z], size=[.3, .8, .24], color="#23262f", rotX=90) for s in (-1, 1)] + [B(x, y, z, .4, .2, .4, "#23262f")]
S("hillcrowd", 331, "fieldF", [A("fireman", -2.4, -6, 5, "blank", talk=False), A("baker", 2.4, -6, -5, "worried", talk=False)], cam([0, 5.4, -8], [1, 5.8, 6], push=.1, whip=-8), vfx=[props(*BINO(-2.12, 4.75, -5.15))], crowds=[crowd([-9, -26, 9, -9], 44, "fire", 0, 0, 20, mood="stunned")], sound="whoosh")
S("yelled", 341, "fieldF", [A("kid", 0, -5, 5, "scream", clips=[HELD("armsUp")], talk=False)], cam([0, 5, -5], [1.2, 4.6, 5.6], push=.12, shake=shake(.3, 60)), vfx=[props(*HOME(0, -22)), EMBERS((0, 6, -10), 200, .16)])
S("nobodydid", 347, "fieldF", [A("girl", -2.2, -7, 10, "blank", blink=False, talk=False), A("butcher", 2.2, -7, -10, "hollowShock", blink=False, talk=False)], cam([0, 5, -8], [-1, 5, 3.6], push=.1), crowds=[crowd([-9, -26, 9, -10], 44, "fire", 0, 0, 20, mood="stunned")])
S("wouldyou", 349, "fieldF", [], cam([0, 2.6, -6], [.4, 2.7, .6], push=.12), vfx=[props(*DUCK(0, -6.6, 1.3))], sound="hit")
S("maxlooked", 351, "fieldF", [A("max", 0, -6, 0, "worried", talk=False)], med(0, -6, side=1, dist=9), crowds=[crowd([-9, -26, 9, -11], 40, "fire", 0, 0, 20, mood="worried")])
S("maxcry", 356, "fieldF", [A("max", 0, -6, 0, "cry", blink=False, talk=False)], cam([0, 4.7, -6], [-.8, 4.7, .8], push=.06), crowds=[crowd([-9, -26, 9, -11], 40, "fire", 0, 0, 20, mood="worried")])
S("bravest", 360, "fieldF", [A("max", 0, -6, 0, "cry", faces=[(366, "sleepGroan")], blink=False, talk=False)], cam([0, 4.7, -6], [.6, 4.8, -.4], push=.06), crowds=[crowd([-9, -26, 9, -11], 40, "fire", 0, 0, 20, mood="worried")], sound="hit")
# ==== H. one, two, three
snd(370, Q("click"), Q("pop_soft")); snd(371, Q("click"), Q("pop_soft")); snd(372, Q("click"), Q("riser", 14, lead=.6, gain=2)); snd(373, Q("boom", 0, gain=9), Q("rumble", 0, dur="shot", gain=5), Q("glass", 4, gain=-6)); snd(374, Q("pop_soft_in", 6)); snd(378, Q("riser_burst", 6, lead=.3, gain=-2)); snd(385, Q("crowd_cheer", 0, dur="shot", gain=2)); snd(388, Q("bell_pop", 4))
DARK = {"look": "NIGHT_EMBER"}
S("one", 370, "fieldF", [A("girl", -2.2, -7, 10, "sleep", talk=False), A("butcher", 2.2, -7, -10, "sleepGroan", talk=False)], cam([0, 5, -8], [-1, 5, 3.6], push=.1), crowds=[crowd([-9, -26, 9, -10], 44, "fire", 0, 0, 20, mood="sleep")])
S("two", 371, "fieldF", [A("kid", 0, -5, 0, "sleepGroan", talk=False)], cam([0, 4.7, -5], [.5, 4.7, 1.2], push=.05), vfx=[props(*HOME(0, -22))])
S("three", 372, "fieldF", [], cam([0, 200, -6], [0, 200, 4]), vfx=[props(B(0, 200, -2, 60, 90, .2, "#05040a", glow=1))])
S("bigboom", 373, "fieldF", [A("kid", -1.9, -5, 5, "sleepGroan", clips=[HELD("coverEars")], talk=False), A("grandpa", 1.9, -5, -5, "sleepGroan", clips=[HELD("coverEars")], talk=False)], cam([0, 4.2, -5], [.6, 4.8, 5], push=.04, shake=shake(2.2, 40)), vfx=[props(*HOME(0, -22)), DUST(0, -9, 26, 6)], sound="hit")
S("oneeye", 374, "fieldF", [A("kid", 0, -5, 0, "sleep", faces=[(376, "oneEye")], talk=False)], cam([0, 4.7, -5], [.5, 4.9, .8], push=.05), vfx=[props(*HOME(0, -22)), DUST(0, -12, 10, 4)])
BRIGHT = {"lights": {"hemi": {"sky": "#a4b4ec", "ground": "#8a86a8", "intensity": 2.3}, "key": {"color": "#fff0dc", "intensity": 3.0, "from": [.35, .3, .9], "shadow": True}}}
def HOLDING(scene, cue, id, c, z=-44, **kw):
    v = kw.pop("vfx", []); return S(id, cue, scene, [STA(0, z, scale=7, clips=("carry",), face=kw.pop("face", "happyArcs")), *kw.pop("actors", [])], c, vfx=[props(ROCK(0, 70, z, 29, 0), *HOME(0, -22), *ROAD(-13, 8), *kw.pop("extra", [])), *v], **kw)
HOLDING("fieldNW", 378, "holding", cam([0, 47, -44], [9, 5, 52], push=.1), sound="hit", lookOverrides=BRIGHT)
HOLDING("fieldNW", 385, "holding2", cam([0, 25, -34], [-2.4, 3.2, 12], push=.08), actors=[A("kid", -1.8, -4, 180, "blank", clips=[HELD("armsUp")], talk=False), A("grandpa", 1.8, -4, 180, "blank", clips=[HELD("armsUp")], talk=False)])
S("smiling", 388, "fieldNW", [STA(0, -30, scale=7, clips=("carry",), face="happyArcs")], cam([0, 33.6, -30], [-2, 31, -8], push=.1), vfx=[props(ROCK(0, 70, -30, 29, 0))], sound="hit")
# ==== I. now
snd(392, Q("transition"), Q("crowd_cheer", 0, dur="shot", gain=-5)); snd(399, Q("transition", 0, gain=-5)); snd(405, Q("pop_soft")); snd(411, Q("groan", 4, gain=-2), Q("whoosh_air", 0, gain=-5)); snd(415, Q("transition")); snd(420, Q("pop_c", 0), Q("crowd_cheer", 4, gain=-6)); snd(423, Q("pop_b"), Q("pop_c", 14))
SLIDE = [B(6.4, 7, -20, 3, .4, 17, "#ff5a8a", rotX=40), *[B(6.4 + s * 1.6, 7.5, -20, .3, 1.2, 17, "#ffd23a", rotX=40) for s in (-1, 1)], *[B(-9 + s * 1.2, 6, -15.5, .3, 14, .3, "#3a9af0", rotX=-18) for s in (-1, 1)], *[B(-9, 1 + i * 1.5, -11.2 - i * .5, 2.4, .25, .3, "#ffd23a") for i in range(8)], *[C(x, 1.4, -7.5, .12, 2.8, "#e8403a") for x in (-3,)], B(-3, 1.6, -7.5, 7, .3, .9, "#4ac06a", rotZ=12)]
S("playground", 392, "fieldW", [A("max", 6.4, -17, 0, "bigHappy", clips=[("sit", -990), ("armsUp", -990)], xf=[{"f": 0, "y": 9.6}, {"f": 60, "y": 2.4}], contactShadow=0, talk=False, to=[6.4, -9.6]), A("girl", 0, -6, 5, "bigHappy", clips=[HELD("armsUp")], talk=False)], cam([1.6, 9.4, -20], [2.4, 7, 17], push=.1, whip=8), vfx=[props(ROCK(-4, 6, -50, 23, 0), *SLIDE, *TREE(-20, -30, 1.2))], crowds=[crowd([-8, -14, 7, -8], 10, "fire", 0, .7, 22, mood="cheer")], sound="whoosh")
S("everynight", 399, "fieldNW", [A("max", -1.9, -5, 5, "sleepSmile", talk=False), A("kid", 1.9, -5, -5, "sleepSmile", talk=False), STA(0, -50, scale=6.4, clips=("rest",), face="dotSmile")], cam([0, 13, -26], [1, 4.2, 5.6], push=.07), vfx=[props(*STARS())], crowds=[crowd([-12, -26, 12, -10], 34, "water", 0, 0, 23, mood="sleep")])
S("closetheir", 405, "fieldN", [A("mayor", 0, -5, 0, "sleep", talk=False), A("baker", -3.6, -7, 10, "sleepSmile", talk=False), A("fireman", 3.6, -7, -10, "sleep", talk=False)], cam([0, 4.8, -6], [.8, 5, 4.6], push=.1), vfx=[props(*TOWNH(True), *STARS())], crowds=[crowd([-12, -26, 12, -11], 34, "water", 0, 0, 23, mood="sleep")])
S("stretch", 411, "fieldNW", [STA(0, -48, scale=6.4, clips=("rest", "armsUp"), face="laugh")], cam([0, 20, -40], [2, 4.4, 9], push=.06), vfx=[props(*TOWNH(True), *STARS())], crowds=[crowd([-9, -24, 9, -4], 34, "water", 0, 0, 23, mood="sleep")], sound="hit")
S("morning", 415, "fieldW", [STA(0, -40, scale=7, clips=("rest",), face="happyArcs", gear=["hat"]), A("kid", -2, -4, 175, "blank", talk=False), A("max", 2, -4, 185, "blank", talk=False)], cam([0, 21, -34], [1, 3.6, 9], push=.08, whip=8), vfx=[props(*TOWNH())], sound="whoosh")
S("partyhat", 420, "fieldW", [STA(0, -30, scale=7, clips=("rest",), face="happyArcs", gear=["hat"])], cam([0, 40, -30], [4, 32, 5], push=.1), sound="hit")
S("duckhat", 423, "fieldW", [STA(3.4, -20, scale=7)], cam([.2, 2.6, -8], [-.6, 2.9, .4], push=.12), vfx=[props(*DUCK(.2, -7, 1.35, hat=True))], sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if a["character"] != "statue" and a.get("blink") is not False and len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/statue.wav", "names": ["Max", "Grandpa", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "sfx": ["Boom"], "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
