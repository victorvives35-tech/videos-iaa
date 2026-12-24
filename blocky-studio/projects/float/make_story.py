"""Writes story.json for "Every Lie Makes You Float". usage: python projects/float/make_story.py
Places, houses and small props are shared with projects/giant/make_story.py (everything before its first shot)."""
import os
_D = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_D, "..", "giant", "make_story.py"), encoding="utf-8").read().split("# ==== A.")[0])
HERE = _D
GOLD = {**SUN, "sky": {"top": "#4a86ea", "horizon": "#ffc890", "gradientHeight": .6, "haze": "#ffe6b8", "hazeHeight": .07, "cloudLight": "#fff4e4", "cloudDark": "#f8b890", "cloudCover": .42, "cloudScale": 1.1, "cloudSeed": 5},
        "fog": {"color": "#ffdcb4", "density": .0011}, "lights": {"hemi": {"sky": "#fff0e0", "ground": "#c8a888", "intensity": 1.35}, "key": {"color": "#ffdca4", "intensity": 3.0, "from": [.55, .6, .6], "shadow": True}}}
SCENES["fieldG"] = PLACE("field", "DAY_SUN", GOLD, focus=(0, 0, -14), extent=52)
SCENES["streetG"] = PLACE("street", "DAY_SUN", GOLD)
SCENES["skyG"] = PLACE("field", "DAY_SUN", GOLD, focus=(0, 60, -14), extent=40)
FUR = lambda items: [{**q, "tex": "plaster", "round": .22} for q in items]
def DOG(x, y, z, c="#c89050", d="#7a4a24"):   # with a face
    k = FUR([B(x, y + 1.5, z, 3, 1.5, 1.5, c), B(x + 1.9, y + 2.5, z, 1.5, 1.5, 1.5, c), B(x + 1.5, y + 3.4, z - .5, .4, .8, .4, d), B(x + 1.5, y + 3.4, z + .5, .4, .8, .4, d), B(x - 1.7, y + 2.5, z, .35, 1.4, .35, c, rotZ=25)] + [B(x + a, y + .4, z + b, .45, .9, .45, d) for a in (-1.1, 1.1) for b in (-.5, .5)])
    return k + [C(x + 2.05, y + 2.8, z + .77, .2, .08, "#ffffff", rotX=90, glow=.3), C(x + 2.12, y + 2.8, z + .8, .11, .1, "#0c0a0e", rotX=90), B(x + 2.8, y + 2.35, z, .5, .5, .8, c), B(x + 3.06, y + 2.5, z, .14, .24, .4, "#0c0a0e")]
def FL(ch, x, z, y, face="hollowShock", bob=.35, roll=6, **kw):   # somebody hanging in the air, drifting a little
    ph = len(shots) + int(abs(x) * 3); s = 1 if ph % 2 else -1
    return A(ch, x, z, kw.pop("yaw", 0), face, xf=[{"f": i * 22 - (ph * 7) % 22, "y": y + bob * (-1) ** i, "roll": s * roll * (-1) ** (i // 2)} for i in range(8)], clips=kw.pop("clips", [("float", -1000 - (ph * 9) % 40)]), contactShadow=0, talk=kw.pop("talk", False), **kw)
def UP(ch, x, z, y0, y1, n, face="hollowShock", f0=0, roll=0, **kw):   # rising (or falling) between two heights
    return A(ch, x, z, kw.pop("yaw", 0), face, xf=[{"f": f0, "y": y0, "roll": kw.pop("r0", 0)}, {"f": f0 + n, "y": y1, "roll": roll}], clips=kw.pop("clips", [("float", -1000)]), contactShadow=kw.pop("contactShadow", 0), talk=kw.pop("talk", False), **kw)
CLOUD = lambda x, y, z, s=8: {"type": "cloud", "pos": [x, y, z], "size": s, "dark": .02, "rain": 0, "glow": .25}
CLOUDS = [CLOUD(-14, 52, -34, 12), CLOUD(15, 60, -40, 13), CLOUD(-2, 40, -52, 15), CLOUD(-19, 70, -48, 12), CLOUD(20, 44, -56, 14)]
def crowdL(s, lift, n=26, area=(-14, -34, 14, -10), pal="water", mood="panic", **kw): return crowd(list(area), n, pal, 0, 0, s, mood=mood, lift=list(lift), **kw)
BREAD = lambda x, y, z: [dict(shape="box", pos=[x, y, z], size=[2.0, .8, .9], color="#d89040", tex="plaster", round=.35), *[B(x + q, y + .4, z, .14, .12, .7, "#f4d49a", rotY=25) for q in (-.55, 0, .55)]]
BOOTS = lambda x, y, z, s=1: [q for d in (-.75, .75) for q in (dict(shape="box", pos=[x + d * s, y + .9 * s, z], size=[1.05 * s, 1.8 * s, 1.05 * s], color="#8a5228", tex="plaster", round=.2), dict(shape="box", pos=[x + d * s, y + .4 * s, z + .5 * s], size=[1.1 * s, .8 * s, 1.6 * s], color="#7a4620", tex="plaster", round=.25), B(x + d * s, y + .02, z + .4 * s, 1.2 * s, .2 * s, 2.0 * s, "#2c1c12"), B(x + d * s, y + 1.72 * s, z, 1.12 * s, .22 * s, 1.12 * s, "#e8c890"), *[B(x + d * s, y + (.75 + i * .3) * s, z + .56 * s, .6 * s, .09 * s, .1 * s, "#f4e6c8") for i in range(3)])]
def CAKE(x, z, s=1, y=0): return [C(x, y + .9 * s, z, 2.6 * s, 1.8 * s, "#fff2e0"), C(x, y + 1.75 * s, z, 2.68 * s, .3 * s, "#ff8ab0"), C(x, y + 2.5 * s, z, 1.8 * s, 1.3 * s, "#fff2e0"), C(x, y + 3.15 * s, z, 1.88 * s, .26 * s, "#ff8ab0"), C(x, y + 3.7 * s, z, 1.0 * s, .9 * s, "#fff2e0"), C(x, y + 4.15 * s, z, 1.06 * s, .2 * s, "#ff8ab0"), dict(shape="cyl", pos=[x, y + 4.5 * s, z], size=[.32 * s, .5 * s], color="#e8283a"), *[dict(shape="cyl", pos=[x + 2.3 * s * math.cos(i * .785), y + 2.0 * s, z + 2.3 * s * math.sin(i * .785)], size=[.24 * s, .34 * s], color="#e8283a") for i in range(8)]]
def RUG(x, z): return [B(x + i * 1.4, .06, z + j * 1.4, 1.4, .1, 1.4, "#e8403a" if (i + j) % 2 else "#fff6ec") for i in range(-3, 4) for j in range(-2, 3)]
PICNIC = lambda cake=True: [*RUG(-7, -13), *RUG(7.5, -15), *(CAKE(0, -14) if cake else []), B(-7, .5, -13, 1.6, .9, 1.1, "#c8904a"), B(8, .5, -15, 1.6, .9, 1.1, "#c8904a"), C(-5, .4, -12, .3, .7, "#f05a3a"), C(9.6, .4, -14, .3, .7, "#3a9af0"), C(-10, 5, -19, .16, 10, "#c8a070"), C(10, 5, -19, .16, 10, "#c8a070"), *[B(-9 + i * 2, 9.4 - (1 - abs(i - 4.5) / 4.5) * 1.3, -19, 1.1, 1.1, .1, ("#f0483a", "#ffd23a", "#3a9af0", "#4ac06a")[i % 4], rotZ=45) for i in range(10)]]
TOWNH = lambda: [*HOUSE(-15, -34, lit=False), *HOUSE(15, -36, lit=False)]
BOARD = [B(-3.5, 7, -10.7, 13, 6.4, .3, "#a9683a"), B(-3.5, 7, -10.5, 12.2, 5.6, .2, "#2f7a58"), B(-6.6, 8.6, -10.35, 4, .16, .06, "#ffffff", glow=.4), B(-6.9, 7.8, -10.35, 3.4, .16, .06, "#ffffff", glow=.4), B(-1.6, 7.6, -10.35, 1.8, .16, .06, "#ffe08a", glow=.4, rotZ=35), B(-.2, 7.6, -10.35, 1.8, .16, .06, "#ffe08a", glow=.4, rotZ=-35), B(-.9, 7.0, -10.35, 3, .16, .06, "#ffe08a", glow=.4), B(-6.7, 6.2, -10.35, 3.8, .16, .06, "#ffffff", glow=.4)]
DESK = lambda x, z: [B(x, 2.3, z, 3, .25, 1.8, "#e0a45c"), *[B(x + a, 1.1, z + b, .2, 2.2, .2, "#5a6478") for a in (-1.3, 1.3) for b in (-.7, .7)], B(x + .5, 2.5, z, .9, .16, 1.1, "#3a9af0")]
ROPE = lambda x, y, z: [C(x, y / 2, z, .13, y, "#d8b070"), C(x, y, z, .7, .3, "#d8b070")]

# ==== A. the law
snd(0, Q("whoosh_air"), Q("pop_b", 8)); snd(8, Q("pop_soft")); snd(13, Q("bell_pop", 8)); snd(17, Q("riser", 0, lead=.6, gain=-4), Q("pop_c", 10)); snd(26, Q("pop_soft_in")); snd(33, Q("pop_b")); snd(39, Q("whoosh_quick")); snd(45, Q("pop_c")); snd(51, Q("pop_soft")); snd(57, Q("riser", 0, lead=1.3, gain=-4)); snd(62, Q("click"))
S("float", 0, "street", [UP("boy", -.4, -4, 0, 5.2, 44, "bigHappy", f0=6, faces=[(4, "hollowShock")], roll=-10), A("girl", 3.6, -9, -25, "blank", faces=[(5, "hollowShock")], talk=False)], cam([0, 3.6, -4], [1.4, 4.6, 9], push=.05, pan=[0, 6.6, -4], whip=-9), crowds=TOWN(2), sound="whoosh")
S("small", 8, "plaza", [A("girl", 0, 0, 5, "smug", xf=[{"f": 12, "y": 0}, {"f": 26, "y": .45}], talk=False)], cam([0, 3.6, 0], [1.2, 4.6, 10], push=.12), crowds=[crowd([-14, -22, 14, -9], 24, "water", 0, 0, 3, walk=.4, walkDir=90, bothWays=True)])
S("inch", 13, "plaza", [A("girl", 0, 0, 5, "blank", xf=[{"f": 0, "y": .4}, {"f": 20, "y": .55}], talk=False)], cam([0, 1.3, 0], [2, 1.7, 7.2], push=.05), crowds=[crowd([-14, -22, 14, -9], 24, "water", 0, 0, 3)], sound="hit")
S("roof", 17, "field", [A("boy", 0, -17.5, 0, "nervous", clips=[("sit", -990)], xf=[{"f": 0, "y": 14.2}], contactShadow=0, talk=False)], cam([0, 13, -18], [5, 9, 6], push=.12, whip=8), vfx=[props(*HOUSE(0, -22, lit=False), *HOUSE(-17, -28, lit=False), *HOUSE(17, -30, lit=False))])
S("bread", 26, "street", [A("baker", 0, -4, 5, "bigHappy", clips=[HOLD if "HOLD" in globals() else ("holdFront", -990)], xf=[{"f": 34, "y": 0}, {"f": 58, "y": 2.4}])], cam([0, 3.9, -4], [1.2, 4.8, 6], push=.08), vfx=[{**props(*BREAD(0, 2.9, -2.2)), "lift": [34, 0, 58, 2.4]}], crowds=TOWN(4))
S("ceiling", 33, "kitchen", [FL("baker", 0, -5, 6.6, "worried", bob=.2, clips=[HELD("armsUp")]), A("kid", -2, -4, 40, "deadpan", clips=[HELD("armsUp")], talk=False), A("girl", 2.2, -4, -40, "worried", clips=[HELD("armsUp")], talk=False)], cam([0, 6.2, -5], [1.4, 4.6, 8.6], push=.08))
TOOTH = lambda x, y, z: [dict(shape="box", pos=[x, y, z], size=[1.5, 1.3, .8], color="#ffffff", tex="plaster", round=.35), B(x - .42, y - .8, z, .5, .8, .6, "#ffffff"), B(x + .42, y - .8, z, .5, .8, .6, "#ffffff")]
S("dentist", 39, "kitchen", [A("dentist", -1.7, -4, 35, "smug", clips=[HELD("handUpQuick")]), A("boy", 2, -4, -35, "nervous", talk=False)], med(0, -4, side=.6, dist=11, whip=7), vfx=[props(*TOOTH(5.4, 6.6, -8), B(-3.05, 6.5, -3.2, .16, 1.6, .16, "#c8d4dc"), B(-3.05, 7.3, -3.0, .5, .14, .14, "#c8d4dc"))])
S("tree", 45, "field", [A("dentist", 0, -8.4, 0, "deadpan", clips=[("sit", -990)], xf=[{"f": 0, "y": 9.2}], contactShadow=0, talk=False)], cam([0, 9.6, -12], [3, 7.4, 5], push=.12), vfx=[props(*TREE(0, -15, 1.7), *HOUSE(-15, -34, lit=False))])
S("rope", 51, "plaza", [FL("mayor", 0, 0, 3.6, "smug", bob=.25)], cam([0, 5, 0], [1.4, 4.4, 11], push=.1), vfx=[props(*ROPE(0, 5.9, .1), B(0, .5, .1, 1.8, 1, 1.4, "#6a7488"), B(0, 1.1, .1, .5, .3, .5, "#3a4256"))], crowds=[crowd([-14, -22, 14, -9], 24, "water", 0, 0, 5, walk=.4, walkDir=90, bothWays=True)])
S("rule", 57, "street", [A("mayor", 0, -5, 8, "angryTalk", clips=[("pointUp", 59)])], close(0, -5, dist=8.2), crowds=TOWN(6), sound="hit")
S("never", 62, "street", [A("mayor", -1, -5, 8, "angryFrown", clips=[HELD("pointUp")], talk=False), FL("butcher", 4, -14, 8, "scream", bob=.4), FL("girl", -4.5, -18, 12, "hollowShock")], cam([.4, 6.4, -6], [1.6, 4, 8], push=.1), crowds=TOWN(7), sound="hit")
# ==== B. the odd part
snd(65, Q("whoosh_quick")); snd(70, Q("whoosh_air")); snd(74, Q("clock_tick", 0, dur="shot", gain=-6))
S("weird", 65, "street", [A("kid", 0, -5, 10, "smug", clips=[("shrugOut", 67)])], med(0, -5, whip=9), crowds=TOWN(8), sound="whoosh")
S("someup", 70, "field", [UP("butcher", 0, -16, 10, 30, 60, "blank", roll=14), UP("teacher", -5, -24, 16, 34, 60, "hollowShock", roll=-12), UP("boy", 5.4, -26, 8, 30, 60, "worried", roll=10)], cam([0, 13, -18], [2, 3, 6], push=.03, pan=[0, 26, -18]), vfx=[props(*TOWNH())])
S("nodown", 74, "skyG", [UP("butcher", 0, -60, 58, 72, 60, "blank"), UP("teacher", -9, -70, 66, 80, 60, "blank"), UP("boy", 10, -76, 54, 70, 60, "blank")], cam([0, 64, -60], [2, 52, -22], push=.04), vfx=[*CLOUDS[2:], CLOUD(0, 82, -80, 20)])
# ==== C. the narrator
snd(79, Q("pop_soft")); snd(84, Q("transition")); snd(91, Q("pop_c"), Q("click", 30)); snd(100, Q("boom", 0, gain=-6)); snd(103, Q("clock_tick", 0, dur="shot", gain=-10))
S("cantlie", 79, "kitchen", [A("kid", 0, -3, 5, "deadpan")], close(0, -3))
NOTE = lambda x, y, z: [C(x, y, z, .34, .2, "#23262f", rotX=70), B(x + .3, y + .9, z, .12, 1.7, .12, "#23262f"), B(x + .62, y + 1.6, z, .6, .3, .12, "#23262f")]
S("singing", 84, "kitchen", [A("teacher", 1.9, -6, -12, "laugh", clips=[HELD("armsUp")], talk=False), A("kid", -2, -3.4, 25, "disgust", clips=[HELD("coverEars")], talk=False)], med(0, -5, side=.8, dist=11.5, whip=7), vfx=[props(*BOARD, *NOTE(4.6, 6.2, -5), *NOTE(-.2, 7.2, -6), *NOTE(3, 8.4, -6))])
POT = lambda x, y, z: [dict(shape="box", pos=[x, y, z], size=[2.1, 2.5, 1.7], color="#c89a5c", tex="plaster", round=.8), *[C(x + a, y + b, z + .84, .1, .06, "#8a6230", rotX=90) for a, b in ((-.5, .6), (.45, .2), (-.2, -.6), (.6, -.7))]]
S("potato", 91, "kitchen", [A("kid", -2.6, -4.6, 35, "neutralTalk", clips=[HELD("reachForward")]), A("baby", .5, -3.6, 0, "blank", faces=[(96, "cry")], scale=.68, talk=False)], cam([.6, 3, -4], [1.4, 4.4, 6.4], push=.08), vfx=[props(*POT(3.4, 1.3, -3.8))])
S("feet", 100, "plaza", [A("kid", 0, 0, 0, "blank", talk=False)], cam([0, 1.3, 0], [1.8, 1.8, 7.4], push=.1), crowds=[crowd([-14, -22, 14, -9], 20, "water", 0, 0, 9, walk=.4, walkDir=90, bothWays=True)], sound="hit")
S("ground", 103, "plaza", [A("kid", 0, 0, 5, "deadpan", talk=False), FL("girl", -3.6, -5, 4.2, "laugh"), FL("boy", 3.8, -6, 6, "bigHappy")], cam([0, 5.4, 0], [1.2, 4.4, 11.5], push=.1), crowds=[crowd([-14, -22, 14, -9], 20, "water", 0, 0, 9, walk=.4, walkDir=90, bothWays=True)])
# ==== D. Dex
snd(107, Q("transition")); snd(114, Q("splash", 6)); snd(119, Q("whoosh_air")); snd(125, Q("pop_soft_in")); snd(129, Q("crowd_cheer", 0, dur="shot", gain=-6))
S("dex", 107, "plaza", [FL("dex", 0, 0, 1.2, "smug", bob=.2, clips=[("rest", -1000)])], cam([0, 5, 0], [1.2, 4.8, 11], push=.12, whip=8), crowds=[crowd([-14, -22, 14, -9], 26, "water", 0, 0, 10, mood="cheer")], sound="whoosh")
SHARK = lambda x, y, z: [dict(shape="box", pos=[x, y, z], size=[5.4, 2.3, 2], color="#6a8aa8", tex="plaster", round=.6), dict(shape="box", pos=[x + .3, y - .75, z], size=[4.6, .9, 1.8], color="#f2f6fa", tex="plaster", round=.4), B(x, y + 1.7, z, 1.1, 1.7, .3, "#5a7a98", rotZ=20), B(x - 3.2, y + .5, z, .5, 2.6, .3, "#5a7a98", rotZ=25), B(x + .4, y - .8, z + 1.3, 1.0, .25, 1.4, "#5a7a98", rotX=20), C(x + 1.8, y + .45, z + 1.0, .28, .1, "#ffffff", rotX=90, glow=.3), C(x + 1.88, y + .42, z + 1.05, .14, .1, "#0c0a0e", rotX=90), *[B(x + 1.2 + i * .34, y - .28, z + 1.02, .2, .3, .08, "#ffffff", rotZ=45) for i in range(5)]]
S("sharks", 114, "beach", [A("dex", -.4, -6, 10, "laugh", clips=[HELD("armsUp")], talk=False)], cam([0, 5, -7], [2, 5, 6.4], push=.12), vfx=[{"type": "water", "pos": [0, .1, -110], "size": [400, 180]}, {**props(*SHARK(-.2, 7.6, -6)), "lift": [0, 0, 1, 0, .3]}], dress=False)
S("class", 119, "kitchen", [UP("dex", 0, -5, 3.4, 3.6, 50, "smug", path=[{"u": 0, "pos": [-7, -5.6]}, {"u": 1, "pos": [2, -5.6]}], yaw=25, roll=0, clips=[("armsUp", -990), ("lookDown", -990)]), A("girl", -3, -1.8, 200, "blank", talk=False), A("kid", 2.4, -1.8, 175, "blank", talk=False)], cam([0, 5.2, -5], [1, 6.2, 9.4], push=.06), vfx=[props(*BOARD, *DESK(-3, -3.6), *DESK(2.4, -3.6))])
S("calls", 125, "plaza", [FL("dex", -2, 0, 1.4, "laugh", bob=.2, yaw=50, clips=[HELD("reachForward")]), A("kid", 2.4, 0, -40, "deadpan", talk=False)], cam([0, 4.6, 0], [.6, 4.8, 11.5], push=.1), crowds=[crowd([-12, -18, 12, -7], 24, "water", 0, 0, 11, mood="cheer")], sound="hit")
S("everyone", 129, "plaza", [A("kid", 0, 0, 5, "deadpan", faces=[(131, "worried")], talk=False)], cam([0, 4.3, 0], [1, 5.6, 13], push=.22), crowds=[crowd([-10, -12, 10, -3], 26, "water", 0, .2, 12, mood="cheer"), crowd([-10, -12, 10, -3], 16, "fire", 0, .2, 13, mood="cheer")])
# ==== E. Grandpa's boots
snd(134, Q("transition")); snd(139, Q("boom", 0, gain=-8)); snd(142, Q("pop_soft_in")); snd(147, Q("clock_tick", 0, dur="shot", gain=-10)); snd(158, Q("pop_c", 16))
S("grandpa", 134, "barn", [A("grandpa", -2, -4, 40, "dotSmile"), A("kid", 2, -4, -40, "blank", scale=.85, talk=False)], med(0, -4, side=.5, dist=11, ty=4), vfx=[props(*BOOTS(0, 0, -2.4, .8))], lookOverrides=LATEIN)
S("boots", 139, "barn", [], cam([0, 1.5, -4], [2, 3.6, 3.4], push=.2), vfx=[props(*BOOTS(0, 0, -4, 1.4), *[B(-6 + i * 1.9, .1, -6 + (i % 3) * 1.6, 1.2, .08, .1, "#f0c040", rotY=i * 40) for i in range(8)])], lookOverrides=LATEIN, sound="hit")
S("onething", 142, "barn", [A("grandpa", -1, -4, 15, "neutralTalk", clips=[("pointUp", 144)])], med(-1, -4, side=1.4, dist=9.6, ty=4.2), lookOverrides=LATEIN)
S("saying", 147, "barn", [A("grandpa", -1, -4, 12, "dotSmile", faces=[(151, "happyArcs")])], cam([-1, 4.6, -4], [.4, 4.8, 3.8], push=.05), lookOverrides=LATEIN)
S("meant", 158, "field", [A("kid", 0, -4, 0, "blank", clips=[HELD("lookDown")], look=[0, .05])], cam([0, 3.2, -4], [1.4, 5.4, 6.6], push=.1), vfx=[props(*BOOTS(0, -.05, -3.9, .78), *HOUSE(-12, -30, lit=False))])
# ==== F. the picnic
snd(164, Q("transition"), Q("crowd_cheer", 0, dur="shot", gain=-6)); snd(169, Q("click", 6)); snd(175, Q("riser", 10, lead=1.2, gain=-2)); snd(178, Q("riser_fear", 10, gain=-4)); snd(184, Q("whoosh_air", 0, gain=8), Q("riser_burst", 10, lead=.3)); snd(185, Q("crowd_panic", 0, dur="shot", gain=3)); snd(188, Q("bark", 6), Q("bark", 34)); snd(191, Q("pop_soft"))
S("picnic", 164, "fieldG", [A("mayor", 4.6, -9, -20, "happyArcs", talk=False), A("girl", -4.8, -9.6, 25, "bigHappy", talk=False)], cam([0, 6, -14], [3, 7.5, 6], push=.14, whip=8), vfx=[props(*PICNIC(), *TOWNH())], crowds=[crowd([-13, -32, 13, -20], 34, "fire", 0, .2, 14, mood="cheer")], sound="whoosh")
S("stood", 169, "fieldG", [A("mayor", 0, -8, 5, "smug", clips=[("handUpQuick", 171)])], med(0, -8, side=1.2, dist=10), vfx=[props(*PICNIC(), *TOWNH())], crowds=[crowd([-13, -32, 13, -20], 34, "fire", 0, 0, 14)])
S("fine", 175, "fieldG", [A("mayor", 0, -8, 5, "bigHappy", clips=[HELD("armsUp")])], close(0, -8, dist=7.8), vfx=[props(*PICNIC(), *TOWNH())], crowds=[crowd([-13, -32, 13, -20], 34, "fire", 0, 0, 14)], sound="hit")
S("yes", 178, "fieldG", [A("baker", -3.2, -6, 10, "bigHappy"), A("teacher", 0, -5.4, 0, "bigHappy", talk=True), A("fireman", 3.2, -6, -10, "bigHappy", talk=True), FL("dex", 0, -11, 3.2, "smug", bob=.2, clips=[("rest", -1000)])], cam([0, 4.8, -6], [1, 5.2, 7], push=.1), vfx=[props(*TOWNH())], crowds=[crowd([-13, -26, 13, -13], 34, "fire", 0, 0, 15, mood="cheer")])
WS = fr(185) - fr(184)
S("whoosh", 184, "fieldG", [UP("mayor", 0, -8, 0, 9, WS, "scream", roll=20), UP("baker", -4, -10, 0, 12, WS, "scream", roll=-20), UP("teacher", 4.4, -10, 0, 11, WS, "scream", roll=16)], cam([0, 4, -10], [1, 2.2, 7], push=.03, pan=[0, 9, -10], shake=shake(.7, 40)), vfx=[props(*PICNIC(), *TOWNH()), DUST(0, -10, 14, 6)], crowds=[crowdL(16, (0, 0, WS, 13), 36, (-13, -32, 13, -14), "fire")], sound="hit")
EV = fr(188) - fr(185)
S("everybody", 185, "fieldG", [UP("fireman", 1, -12, 7, 20, EV, "scream", roll=-16), UP("girl", -5, -16, 10, 25, EV, "hollowShock", roll=12), UP("mayor", 5.2, -18, 9, 24, EV, "scream", roll=22)], cam([0, 13, -20], [2, 1.6, 6], push=.04, pan=[0, 22, -20], shake=shake(.3, 60)), vfx=[props(*PICNIC(), *TOWNH())], crowds=[crowdL(16, (0, 12, EV, 34), 34, (-15, -40, 15, -16), "fire"), crowdL(17, (0, 10, EV, 30), 24, (-15, -44, 15, -18))])
DOGS = lambda y=0, z=-8: [*DOG(-3.4, y + 1, z, "#c89050"), *DOG(.6, y + 4, z - 3, "#f2ece0", "#5a4a40"), *DOG(-1.6, y - 2.4, z + 1, "#4a4048", "#2a2430")]
DN = fr(191) - fr(188)
S("dogs", 188, "fieldG", [], cam([0, 9.5, -9], [1.6, 7, 8], push=.12), vfx=[{**props(*DOGS(6)), "lift": [0, -3, DN + 30, 2, .3]}, props(*TOWNH())], crowds=[crowdL(18, (0, 16, 60, 26), 24, (-16, -44, 16, -24), "fire")])
S("knows", 191, "skyG", [], cam([1.3, 61.6, -8], [2.2, 61.4, -.2], push=.05), vfx=[{**props(*DOG(-.6, 59, -8, "#c89050")), "lift": [0, 0, 1, 0, .2]}, *CLOUDS], sound="hit")
# ==== G. everyone fails
snd(198, Q("whoosh_quick")); snd(204, Q("riser_burst", 0, lead=.2), Q("whoosh_air", 0, gain=5)); snd(208, Q("pop_soft")); snd(213, Q("rumble", 0, gain=2), Q("pop", 6)); snd(217, Q("transition", 0, gain=-6)); snd(222, Q("clock_tick", 0, dur="shot", gain=-2)); snd(231, Q("whoosh_air", 0, gain=-3)); snd(238, Q("drip", 4), Q("drip", 24))
S("worried", 198, "fieldG", [FL("fireman", 0, -8, 3, "bigHappy", bob=.25, talk=True, clips=[HELD("handUpQuick")])], cam([0, 7, -8], [1.4, 6.6, 2.6], push=.08), vfx=[props(*TOWNH(), *TREE(-7, -20, 1.2))], crowds=[crowdL(19, (0, 15, 60, 20), 22, (-16, -44, 16, -24), "fire")])
FF = fr(208) - fr(204)
S("faster", 204, "fieldG", [UP("fireman", 0, -12, 3, 34, FF, "scream", roll=30, clips=[HELD("armsUp")])], cam([0, 7, -12], [1.6, 2, 5], push=.03, pan=[0, 27, -12], shake=shake(.4, 60)), vfx=[props(*TOWNH(), *PICNIC())], crowds=[crowdL(19, (0, 24, 60, 30), 22, (-16, -44, 16, -24), "fire")], sound="hit")
S("hugged", 208, "field", [A("dentist", 1.5, -8.4, -150, "scream", clips=[HELD("reachForward")], talk=False)], cam([0, 6, -10], [3.4, 4.6, 4], push=.1), vfx=[props(*TREE(0, -10, 1.5), *TOWNH())], lookOverrides=GOLD)
TT = fr(217) - fr(213)
S("treetoo", 213, "fieldG", [UP("dentist", 1.6, -9.6, 1, 17, TT, "scream", clips=[HELD("armsUp")])], cam([0, 6, -12], [3, 3, 9], push=.03, pan=[0, 18, -12], shake=shake(.5, 60)), vfx=[{**props(*TREE(0, -12, 1.4), C(0, -1.1, -12, .3, 2.2, "#7a4a24"), *[B(math.cos(i) * .9, -.8, -12 + math.sin(i) * .9, .25, 1.8, .25, "#7a4a24", rotZ=math.cos(i) * 40, rotX=-math.sin(i) * 40) for i in range(7)]), "lift": [0, 1, TT, 17]}, props(*TOWNH(), C(0, .1, -12, 2.4, .1, "#5a3a22")), DUST(0, -12, 10, 3)], sound="hit")
S("quiet", 217, "streetG", [], cam([0, 5, -30], [2, 5, 10], push=.15))
S("only", 222, "fieldG", [A("kid", 0, -9, 5, "blank", talk=False)], cam([0, 7, -12], [2.4, 10, 9], push=-.12), vfx=[props(*PICNIC(), *TOWNH())])
S("highest", 231, "skyG", [FL("dex", 0, -20, 66, "blank", bob=.5)], cam([0, 66, -20], [-4, 52, 12], push=.16), vfx=[*CLOUDS, CLOUD(0, 84, -60, 18)], crowds=[])
S("cryingd", 238, "skyG", [FL("dex", 0, -8, 60, "cry", bob=.25, roll=4)], cam([0, 64.3, -8], [1.2, 64, .4], push=.05), vfx=CLOUDS, sound="hit")
# ==== H. the reframe, the lie
snd(244, Q("bell_pop", 6)); snd(248, Q("whoosh_air", 0, gain=-4)); snd(255, Q("clock_tick", 0, dur="shot", gain=-10)); snd(266, Q("pop_soft")); snd(271, Q("transition", 0, gain=-4)); snd(279, Q("riser", 0, gain=-6)); snd(287, Q("clock_tick", 0, gain=-2)); snd(290, Q("whoosh_quick", 4), Q("bell_pop", 10)); snd(295, Q("whoosh_short")); snd(298, Q("whoosh_air")); snd(301, Q("riser_burst", 10, lead=.6, gain=-3)); snd(304, Q("pop_b", 14)); snd(311, Q("transition", 0, gain=-6)); snd(318, Q("clock_tick", 0, dur="shot", gain=-6)); snd(322, Q("pop_soft_in")); snd(328, Q("rumble", 0, gain=-3)); snd(332, Q("pop_c")); snd(338, Q("drip", 6)); snd(343, Q("riser", 16, lead=1.6, gain=-2))
S("understood", 244, "fieldG", [A("kid", 0, -5, 8, "blank", faces=[(246, "bigHappy")])], close(0, -5, whip=7), vfx=[props(*TOWNH())], sound="whoosh")
S("nothing", 248, "skyG", [FL("girl", 0, -14, 57, "cry", clips=[HELD("reachForward")]), FL("baker", -5, -20, 61, "worried"), FL("teacher", 5.2, -19, 62, "worried")], cam([0, 62, -16], [2, 60, 2], push=.1), vfx=CLOUDS, crowds=[crowd([-16, -50, 16, -28], 22, "fire", 0, 0, 21, mood="worried", lift=[0, 78, 1, 78])])
S("somebody", 255, "barn", [A("grandpa", -1, -4, 12, "dotSmile", faces=[(259, "happyArcs")])], cam([-1, 4.6, -4], [.4, 4.8, 3.8], push=.05), lookOverrides=LATEIN)
S("reach", 266, "fieldG", [A("kid", 0, -8, 180, "blank", clips=[HELD("armsUp")], talk=False)], cam([0, 10, -14], [1.2, 1.6, 1.6], push=.08), vfx=[props(*TOWNH())], crowds=[crowdL(22, (0, 26, 60, 27), 26, (-16, -44, 16, -16), "fire", "worried")])
S("somethingn", 271, "fieldG", [A("kid", 0, -5, 8, "worried")], med(0, -5, side=1.2, dist=9.6), vfx=[props(*PICNIC(), *TOWNH())])
S("lookup", 279, "fieldG", [A("kid", 0, -6, 0, "nervous", clips=[HELD("lookUp")], look=[0, -.05])], cam([0, 4.4, -6], [1.4, 8.6, .4], push=.08), vfx=[props(*TOWNH())])
S("notscared", 287, "fieldG", [A("kid", 0, -5, 0, "nervous", blink=False)], cam([0, 4.7, -5], [.6, 4.5, 2.4], push=.05), vfx=[props(*TOWNH())], sound="hit")
S("left", 290, "fieldG", [A("kid", 0, -5, 0, "blank", xf=[{"f": 6, "y": 0}, {"f": 44, "y": 1.6}], talk=False)], cam([0, .9, -5], [1.2, 1.0, -.2], push=.04), vfx=[{**props(*BOOTS(0, -.05, -4.9, .78)), "lift": [6, 0, 44, 1.6]}, props(*TOWNH())])
R1 = fr(298) - fr(295); R2 = fr(301) - fr(298); R3 = fr(304) - fr(301)
def KUP(y0, y1, n, z, face, **kw): return UP("kid", 0, z, y0, y1, n, face, roll=kw.pop("roll", 8), **kw)
S("firstinch", 295, "fieldG", [KUP(1, 4.4, R1, -8, "worried")], cam([0, 4.4, -8], [1.6, 3.6, 4], push=.03, pan=[0, 7, -8]), vfx=[props(*PICNIC(), *TOWNH())])
S("rooftops", 298, "fieldG", [KUP(9, 21, R2, -14, "scream")], cam([0, 13, -14], [2, 16, 2], push=.03, pan=[0, 23, -14]), vfx=[props(*HOUSE(-10, -26, lit=False), *HOUSE(8, -28, lit=False), *HOUSE(24, -30, lit=False))], crowds=[crowdL(23, (0, 40, 60, 42), 20, (-16, -50, 16, -28), "fire", "worried")])
S("clouds", 301, "skyG", [KUP(46, 60, R3, -14, "hollowShock")], cam([0, 50, -14], [2, 54, 3], push=.03, pan=[0, 63, -14]), vfx=[*CLOUDS, CLOUD(-6, 47, -22, 7), CLOUD(7, 54, -24, 8)], sound="whoosh")
def PAIR2(y, fk, fd, **kw): return [FL("kid", -1.75, -10, y, fk, bob=.25, roll=3, yaw=35, clips=[HELD("reachForward")], **kw), FL("dex", 1.75, -10, y + .3, fd, bob=.25, roll=3, yaw=-35, clips=[("reachForward", -990)])]
S("grabbed", 304, "skyG", PAIR2(60, "nervous", "cry"), cam([0, 63.6, -10], [.8, 63.6, 1], push=.1), vfx=CLOUDS, sound="hit")
S("truest", 311, "skyG", [FL("kid", 0, -10, 60, "worried", bob=.2, roll=3, talk=True)], cam([0, 64.4, -10], [1.4, 64.2, -.6], push=.05), vfx=CLOUDS)
S("everything", 318, "skyG", [FL("kid", 0, -10, 60, "cryTalk", bob=.2, roll=2, talk=True)], cam([0, 64.8, -10], [-.6, 64.6, -3.2], push=.05), vfx=CLOUDS)
S("friend", 322, "skyG", PAIR2(60, "cryTalk", "blank", talk=True), cam([0, 63.6, -10], [-1, 63.8, .4], push=.1), vfx=CLOUDS)
DR = fr(332) - fr(328)
S("dropped", 328, "skyG", [UP("kid", -1.75, -10, 62, 55, DR, "scream", yaw=35, clips=[HELD("reachForward")]), UP("dex", 1.75, -10, 62.4, 55.4, DR, "hollowShock", yaw=-35, clips=[HELD("reachForward")])], cam([0, 64, -10], [1, 62, 2.4], push=.03, pan=[0, 59.4, -10], shake=shake(.5, 40)), vfx=CLOUDS, sound="hit")
S("light", 332, "skyG", [FL("dex", 1.2, -10, 57, "worried", bob=.5, roll=8, clips=[HELD("armsUp")]), FL("kid", -1.6, -10, 54.6, "nervous", bob=.2, roll=3, clips=[HELD("armsUp")])], cam([0, 59.6, -10], [1.2, 58.6, 2.6], push=.08), vfx=CLOUDS)
S("looked", 338, "skyG", PAIR2(56, "blank", "cry"), cam([0, 59.6, -10], [-1.2, 59.6, .6], push=.12), vfx=CLOUDS)
S("shark", 344, "skyG", [FL("dex", 0, -10, 56, "cryTalk", bob=.15, roll=2, talk=True, blink=False)], cam([0, 60.8, -10], [.5, 60.5, -3], push=.05), vfx=CLOUDS)
# ==== I. down
BM = fr(351) - fr(350); FE = fr(356) - fr(351)
snd(350, Q("boom", 0, gain=5), Q("whoosh_air", 0, gain=6)); snd(351, Q("whoosh_short", 0, gain=5)); snd(356, Q("boom", 2, gain=7), Q("splash", 3, gain=4), Q("pop_b", 12)); snd(361, Q("transition")); snd(365, Q("whoosh_quick", 4)); snd(370, Q("pop_soft")); snd(373, Q("whoosh_quick", 4), Q("boom", 18, gain=-3)); snd(376, Q("pop"), Q("pop_b", 9), Q("pop_c", 17), Q("pop", 26), Q("pop_b", 34), Q("boom", 20, gain=-3)); snd(382, Q("whoosh_air", 0, gain=-4))
S("boom", 350, "skyG", [UP("kid", -1.6, -14, 60, 34, BM, "scream", roll=40, clips=[HELD("armsUp")]), UP("dex", 1.8, -14, 60, 34, BM, "scream", roll=-40, clips=[HELD("armsUp")])], cam([0, 62, -14], [1, 66, 2], push=.02, pan=[0, 42, -14], shake=shake(1, 40)), vfx=CLOUDS, sound="hit")
S("fell", 351, "fieldG", [UP("kid", -1.8, -13, 46, 7, FE, "scream", roll=170, clips=[HELD("armsUp")]), UP("dex", 2, -13.6, 50, 9, FE, "scream", roll=-150, clips=[HELD("armsUp")])], cam([0, 34, -14], [3, 8, 14], push=.03, pan=[0, 6, -14], shake=shake(.6, 60)), vfx=[props(*PICNIC(), *TOWNH())])
SPL = [q for i in range(26) for q in [dict(shape="box", pos=[(i * 2.7) % 13 - 6.5, .3 + (i * 1.9) % 5.4 * (1 if i % 3 else .1), -13 + (i * 1.7) % 7], size=[.5 + (i % 3) * .25, .45, .5], color=("#fff2e0", "#ff8ab0", "#fff2e0", "#e8283a")[i % 4], rotZ=i * 37, rotY=i * 23)]]
FLATC = [dict(shape="cyl", pos=[0, .5, -10], size=[4.2, 1.0, 4.8], color="#fff2e0"), C(0, 1.05, -10, 3.9, .22, "#ff8ab0")]
S("cake", 356, "fieldG", [A("kid", -1.6, -9.4, 15, "hollowShock", clips=[("sit", -990)], xf=[{"f": 0, "y": .9}], contactShadow=0, faces=[(359, "bigHappy")], talk=False), A("dex", 1.7, -9.4, -15, "hollowShock", clips=[("sit", -990)], xf=[{"f": 0, "y": .9}], contactShadow=0, faces=[(359, "laugh")], talk=False)], cam([0, 3.4, -10], [1, 5, .8], push=.06, shake=IMPACT(0)), vfx=[props(*FLATC, *SPL, dict(shape="cyl", pos=[-1.5, 6.15, -9.4], size=[.3, .4], color="#e8283a"), dict(shape="box", pos=[1.8, 6.0, -9.4], size=[1.1, .4, 1.0], color="#ff8ab0"), *TOWNH())], sound="hit")
S("bakery", 361, "fieldG", [FL("baker", 0, -8, 14, "worried", talk=True, clips=[HELD("armsUp")])], cam([0, 18, -8], [1.2, 14.4, 2.4], push=.08), vfx=[props(*TOWNH())], crowds=[crowdL(24, (0, 30, 60, 30), 24, (-16, -44, 16, -20), "fire", "worried")])
TU = fr(370) - fr(365)
S("tuesday", 365, "fieldG", [UP("baker", 0, -8, 13, 0, 20, "cryTalk", f0=8, r0=20, talk=True, clips=[HELD("holdFront")])], cam([0, 12, -8], [1.4, 5, 4.4], push=.05, pan=[0, 4, -8]), vfx=[{**props(*BREAD(0, 2.9, -6.2)), "lift": [8, 13, 28, 0]}, props(*TOWNH())], sound="hit")
S("teachery", 370, "fieldG", [FL("teacher", 0, -8, 14, "laugh", talk=True, clips=[HELD("armsUp")])], cam([0, 18, -8], [-1.2, 14.4, 2.4], push=.08), vfx=[props(*TOWNH())], crowds=[crowdL(25, (0, 30, 60, 30), 20, (-16, -44, 16, -20), "fire", "worried")])
S("hate", 373, "fieldG", [UP("teacher", 0, -8, 13, 0, 18, "scream", f0=4, r0=-20, talk=True, clips=[HELD("armsUp")])], cam([0, 12, -8], [-1.4, 5, 4.4], push=.05, pan=[0, 4, -8]), vfx=[props(*TOWNH())], sound="hit")
RN = fr(382) - fr(376)
S("rained", 376, "streetG", [UP(c, x, z, 14 + q, 0, 22 + q, "bigHappy" if i % 2 else "laugh", r0=25 * (-1) ** i, clips=[HELD("armsUp")]) for i, (c, x, z, q) in enumerate([("fireman", -4, -7, 0), ("girl", 0, -4.6, 8), ("butcher", 4, -7, 3), ("boy", 7, -11, 12)])], cam([.6, 7, -8], [2, 5, 9.5], push=.06), crowds=[crowdL(26, (0, 30, RN - 6, 0), 32, (-8, -60, 12, -13), "fire", "cheer"), crowdL(27, (0, 36, RN, 0), 26, (-8, -60, 12, -13), "water", "cheer")])
S("mayorlast", 382, "fieldG", [UP("mayor", 0, -8, 11, 2.4, fr(393) - fr(382) + 20, "neutralTalk", clips=[HELD("shrugOut")], talk=True), A("kid", -4.4, -10, 25, "deadpan", clips=[HELD("lookUp")], talk=False), A("dex", 4.6, -10, -25, "blank", clips=[HELD("lookUp")], talk=False)], cam([0, 10.4, -9], [1.4, 5, 6.6], push=.05, pan=[0, 6, -9]), vfx=[props(*TOWNH())], crowds=[crowd([-13, -26, 13, -14], 26, "fire", 0, 0, 28)])
# ==== J. coda
snd(393, Q("transition"), Q("crowd_cheer", 0, dur="shot", gain=-6)); snd(401, Q("pop_c")); snd(406, Q("pop_soft")); snd(411, Q("bell_pop", 20)); snd(421, Q("whoosh_air"), Q("bark", 10)); snd(428, Q("pop_c", 4), Q("bark", 20))
S("means", 393, "street", [A("girl", -2.2, -5, 40, "neutralTalk"), A("butcher", 2, -5, -40, "blank", talk=False)], med(0, -5, side=.6, dist=12, whip=8), crowds=TOWN(29), sound="whoosh")
S("aboutbread", 401, "street", [A("baker", 0, -5, 0, "deadpan", clips=[HELD("holdFront")], talk=False), A("teacher", -3.8, -6.4, 35, "disgust", talk=False), A("fireman", 3.8, -6.4, -35, "disgust", talk=False)], cam([0, 4, -5], [1, 4.8, 6.4], push=.08), vfx=[props(*BREAD(0, 2.9, -3.2), *[C(-.5 + i * .5, 3.36, -2.9 + (i % 2) * .2, .13, .06, "#5aa04a") for i in range(3)])], crowds=TOWN(30), sound="hit")
S("stillcalls", 406, "plaza", [A("dex", -1.9, 0, 40, "laugh"), A("kid", 2, 0, -40, "happyArcs", talk=False)], med(0, 0, side=.6, dist=11), crowds=[crowd([-14, -22, 14, -9], 24, "water", 0, 0, 31, walk=.4, walkDir=90, bothWays=True)])
S("holdon", 411, "plaza", [A("kid", 1.6, 0, -15, "happyArcs", clips=[HELD("handUpQuick")], talk=False), FL("dex", -1.6, 0, 3.4, "bigHappy", bob=.25, roll=5, clips=[HELD("reachForward")], yaw=25)], cam([0, 5.4, 0], [1.2, 5, 11], push=.1), crowds=[crowd([-14, -22, 14, -9], 24, "water", 0, 0, 31, mood="cheer")])
S("dogsup", 421, "skyG", [], cam([0, 62.4, -9], [2, 58.4, 8], push=.12), vfx=[{**props(*DOGS(59)), "lift": [0, 0, 1, 0, .4]}, *CLOUDS])
S("why", 428, "skyG", [], cam([1.3, 61.7, -8], [2.0, 61.5, -1.2], push=.05), vfx=[{**props(*DOG(-.6, 59, -8, "#c89050"), B(1.3, 62.15, -7.17, .6, .12, .08, "#7a4a24", rotZ=-14)), "lift": [0, 0, 1, 0, .15]}, *CLOUDS], sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/float.wav", "names": ["Dex", "Brick", "Tuesday"], "sfx": ["Whoosh", "Boom"], "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
