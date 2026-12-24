"""Writes story.json for "Your Shadow Can Quit". usage: python projects/shadow/make_story.py
Places, houses and small props are shared with projects/giant/make_story.py (everything before its first shot)."""
import os
_D = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_D, "..", "giant", "make_story.py"), encoding="utf-8").read().split("# ==== A.")[0])
HERE = _D
# ---- the morning without a sun: violet sky, a burning rim behind the dark
ECL = {"sky": {"top": "#2a1c58", "horizon": "#c8688a", "gradientHeight": .6, "haze": "#ff9a6a", "hazeHeight": .07, "cloudLight": "#c878a0", "cloudDark": "#3a2868", "cloudCover": .35, "cloudScale": 1.2, "cloudSeed": 6},
       "fog": {"color": "#8a5488", "density": .0016}, "post": {**NIGHT_POST, "grade": {**NIGHT_POST["grade"], "gain": [1.03, .99, 1.0]}},
       "lights": {"hemi": {"sky": "#a894e0", "ground": "#5a3c5c", "intensity": 1.7}, "key": {"color": "#ffd9c4", "intensity": 2.4, "from": [.4, .6, .8], "shadow": True}}}
DAWN = {**SUN, "sky": {"top": "#4a9af0", "horizon": "#ffd8a0", "gradientHeight": .55, "haze": "#fff0c0", "hazeHeight": .07, "cloudLight": "#fff6e8", "cloudDark": "#ffc8a0", "cloudCover": .4, "cloudScale": 1.1, "cloudSeed": 5},
        "fog": {"color": "#ffe0b8", "density": .0012}, "lights": {"hemi": {"sky": "#fff0e0", "ground": "#c8a888", "intensity": 1.35}, "key": {"color": "#ffe0a8", "intensity": 3.0, "from": [.55, .6, .6], "shadow": True}}}
SCENES["fieldE"] = PLACE("field", "NIGHT_EMBER", ECL, .8, focus=(0, 0, -14), extent=52)
SCENES["streetE"] = PLACE("street", "NIGHT_EMBER", ECL, .8)
SCENES["plazaE"] = PLACE("plaza", "NIGHT_EMBER", ECL, .8)
SCENES["fieldD"] = PLACE("field", "DAY_SUN", DAWN, focus=(0, 0, -14), extent=52)
NIN = {"lights": {"hemi": {"sky": "#b4b8ea", "ground": "#8a6a5c", "intensity": 1.65}, "key": {"color": "#ffd8a0", "intensity": 2.5, "from": [.5, .7, .6], "shadow": True}}}
def flat(ch, x, z, face="blank", **kw): return A(ch, x, z, kw.pop("yaw", 0), face, xf=[{"f": 0, "y": -.38, "pitch": -90}], contactShadow=0, talk=kw.pop("talk", False), **kw)   # a shadow lying where shadows lie
SUNG = lambda x, y, z, r, c="#ffb050": [C(x, y, z, r, .4, c, rotX=90, glow=1.0), C(x, y, z - 2, r * 1.1, .4, "#ff8a5c", rotX=90, glow=.6), C(x, y, z - 4, r * 1.24, .4, "#e86a78", rotX=90, glow=.5), C(x, y, z - 6, r * 1.42, .4, "#b8558a", rotX=90, glow=.42)]
def SH(x=0, z=-90, face="tired", clips=(), **kw): return A("shade", x, z, kw.pop("yaw", 0), face, scale=SC, contactShadow=0, clips=clips, talk=kw.pop("talk", False), **kw)
CASE = lambda x, y, z: [B(x, y, z, 1.5, 1.05, .6, "#c8803a"), B(x, y, z, 1.54, .16, .64, "#f0d8a0"), B(x, y + .66, z, .6, .14, .16, "#5a3820")]
def LAMP(x, y, z, s=1): return [C(x, y - .62 * s, z, .5 * s, .18 * s, "#e8b030"), C(x, y, z, .4 * s, 1.0 * s, "#ffe08a", glow=1.2), *[C(x + a * s, y, z + b * s, .06 * s, 1.1 * s, "#b87a1c") for a in (-.4, .4) for b in (-.25, .25)], dict(shape="cyl", pos=[x, y + .72 * s, z], size=[.18 * s, .4 * s, .55 * s], color="#e8b030"), B(x, y + 1.06 * s, z, .5 * s, .1 * s, .1 * s, "#b87a1c")]
HOLD = ("holdFront", -990)
FEW = lambda s, m="calm": [crowd([-14, -22, 14, -9], 24, "water", 0, 0, s, mood=m, walk=.4, walkDir=90, bothWays=True)]
PANIC = lambda s, z0=-30, z1=-12, f=180: [crowd([-10, z0, 12, z1], 16, "water", f, 0, s, mood="panic"), crowd([-10, z0, 12, z1], 10, "fire", f, 0, s + 1, mood="panic")]

# ==== A. the law
snd(0, Q("pop_b", 6)); snd(7, Q("pop_soft")); snd(12, Q("whoosh_quick")); snd(17, Q("pop_c"), Q("transition", 30)); snd(24, Q("whoosh_air")); snd(30, Q("click", 10)); snd(36, Q("pop_soft_in")); snd(44, Q("riser", 0, lead=1.5, gain=-4)); snd(49, Q("bell_pop", 12))
S("quit", 0, "plaza", [A("boy", -1.9, 0, 40, "blank", faces=[(3, "hollowShock")], talk=False), A("s_boy", 2.2, .6, -10, "angryFrown", xf=[{"f": 4, "y": -.38, "pitch": -90}, {"f": 24, "y": 0, "pitch": 0}], clips=[("rest", -1000), ("shrugOut", 4)], contactShadow=0, talk=False)], cam([0, 3.4, 0], [1.2, 6.2, 11.5], push=.14, whip=-9), crowds=FEW(3), sound="whoosh")
S("feelings", 7, "plaza", [A("s_girl", 0, 0, 6, "cry", talk=False)], close(0, 0), crowds=FEW(4))
S("mean", 12, "street", [A("boy", -2.2, -5, 55, "angryTalk", clips=[HELD("reachForward")]), A("s_boy", 2.2, -5, -50, "worried", talk=False)], med(0, -5, side=.5, dist=11.5), crowds=TOWN(2))
S("suitcase", 17, "street", [A("s_boy", 1, -9, 0, "angryFrown", clips=[("walk", -1000)], to=[2.2, 0], talk=False), A("boy", -2.4, -13, 10, "hollowShock", talk=False)], cam([.8, 3.6, -6], [1.6, 5, 9], push=.05), vfx=[{**props(*CASE(2.7, 1.5, -8.6)), "follow": 0}], crowds=SIDES(5))
S("baker", 24, "street", [A("baker", -2, -5, 45, "angryTalk", clips=[HELD("handUpQuick")]), flat("s_baker", 1.8, -2.4, "nervous", blink=False)], cam([0, 2.8, -5], [1.2, 7.4, 6.4], push=.1, whip=7), crowds=TOWN(6))
MEAT = [B(0, 3.0, 1.8, 2.2, .7, .6, "#e8604a"), B(-1.3, 3.0, 1.8, .5, .28, .28, "#fff4e0"), B(1.3, 3.0, 1.8, .5, .28, .28, "#fff4e0")]
S("butcher", 30, "plaza", [A("butcher", -3, -1.2, 15, "bigHappy", talk=False), A("s_baker", 0, 0, 0, "happyArcs", clips=[HOLD], talk=False)], cam([-1, 3.8, 0], [.8, 4.8, 11], push=.12), vfx=[props(*MEAT)], crowds=FEW(7))
S("ninth", 36, "street", [A("mayor", -1.6, -5, 12, "smug"), A("s_mayor", 1.9, -5.4, -12, "deadpan", talk=False)], med(0, -5, side=1, dist=11, whip=7), vfx=[props(B(1.9, 3.1, -4.75, .9, .9, .12, "#ffffff"), B(1.9, 3.3, -4.66, .4, .1, .06, "#d8302c"), B(1.72, 3.17, -4.66, .1, .28, .06, "#d8302c"), B(2.08, 3.0, -4.66, .1, .62, .06, "#d8302c"), B(1.9, 3.04, -4.66, .4, .1, .06, "#d8302c"), B(1.9, 2.74, -4.66, .4, .1, .06, "#d8302c"))], crowds=TOWN(8))
S("rule", 44, "street", [A("mayor", 0, -5, 8, "angryTalk", clips=[("pointUp", 46)])], close(0, -5, dist=8.2), crowds=TOWN(9), sound="hit")
S("dont", 49, "plaza", [A("girl", -1.5, -.2, 10, "nervous", look=[.03, .05], clips=[("footUp", 49)], talk=False), A("s_girl", .9, 2.9, 0, "scream", xf=[{"f": 0, "y": -.38, "pitch": -90}], contactShadow=0, blink=False, talk=False)], cam([0, 2.2, -.6], [1.6, 8.6, 7.2], push=.08), crowds=FEW(10), sound="hit")
# ==== B. the odd part
snd(54, Q("whoosh_quick")); snd(59, Q("transition")); snd(66, Q("clock_tick", 0, dur="shot", gain=-6)); snd(70, Q("rumble", 0, gain=-6))
S("weird", 54, "street", [A("kid", 0, -5, 10, "smug", clips=[("shrugOut", 56)])], med(0, -5, whip=9), crowds=TOWN(11), sound="whoosh")
S("nobody", 59, "night", [A("s_boy", 0, -10, 180, "blank", clips=[("walk", -1000)], to=[0, -20], talk=False)], cam([0, 5, -30], [2, 6.5, 6], push=.06), vfx=[{**props(*CASE(1.7, 1.5, -10)), "follow": 0}], crowds=[crowd([-7, -90, 11, -22], 40, "shadow", 180, 0, 12, walk=1, walkDir=180)])
S("nights", 66, "fieldN", [A("kid", -2, -6, 170, "blank", talk=False), A("gary", 1.6, -6, 190, "blank", talk=False)], cam([0, 9, -30], [1, 4.4, 8], push=.12), vfx=[props(*HOUSE(-13, -36), *HOUSE(14, -40))])
# ==== C. the narrator and Gary
snd(75, Q("pop_soft")); snd(81, Q("bell_pop", 12)); snd(85, Q("pop_b")); snd(91, Q("pop_c")); snd(98, Q("click", 20)); snd(105, Q("whoosh_short"), Q("drip", 14))
S("metalk", 75, "kitchen", [A("kid", -1.9, -4, 40, "bigHappy"), A("gary", 2, -4, -40, "happyArcs", talk=False)], med(0, -4, side=.5, dist=11))
S("gary", 81, "kitchen", [A("gary", 0, -3, 5, "dotSmile", clips=[("wave", 82)], talk=False)], close(0, -3), sound="hit")
S("morning", 85, "barn", [A("kid", -2.4, -3, 25, "bigHappy", clips=[("wave", 86)]), A("gary", 2.2, -3.4, -25, "laugh", clips=[("wave", 88)], talk=False)], med(0, -3, side=1, dist=11.5, whip=7), vfx=[props(*BED(6.6, -7))])
S("lunch", 91, "kitchen", [A("kid", -2.2, -5.4, 8, "happyArcs"), A("gary", 2.2, -5.4, -8, "bigHappy", talk=False)], cam([0, 4, -5], [1.2, 5.6, 7.4], push=.1), vfx=[props(*DINNER(0, -2.8))])
BED2 = [*BED(-3.1, -4, "#e8a02c", True), *BED(3.1, -4, "#3a6aa8", True), *LAMP(0, 1.2, -5.8, 1.3), C(0, .15, -5.8, .9, .3, "#8a5a34")]
S("lights", 98, "barn", [LIE("kid", -3.1, -4, "sleepSmile"), LIE("gary", 3.1, -4, "worried", talk=False, look=[-.04, 0])], cam([0, 2.8, -5.2], [1.4, 9.4, 6.2], push=.08), vfx=[props(*BED2)], setParams={"lit": 1}, lookOverrides=NIN)
S("scared", 105, "barn", [LIE("gary", 0, -4, "nervous", talk=False, blink=False)], BEDCAM(near=True, push=.05, shake=shake(.35, 60)), vfx=[props(*BED(0, -4, "#3a6aa8", True), *LAMP(-3.4, 1.4, -5, 1.3))], setParams={"lit": 1}, lookOverrides=NIN)
# ==== D. Ruby
snd(112, Q("transition")); snd(119, Q("pop_b", 10), Q("pop_b", 26), Q("pop_b", 42)); snd(127, Q("pop_soft_in")); snd(131, Q("crowd_cheer", 0, dur="shot", gain=-6))
S("ruby", 112, "plaza", [A("ruby", 0, 0, 8, "smug", talk=False)], med(0, 0, whip=8, dist=11), crowds=FEW(13), sound="whoosh")
STOMP = [("footUp", -4), ("rest", 121), ("footUp", 122), ("rest", 124), ("footUp", 125)]
S("stomps", 119, "plaza", [A("ruby", -1.5, -.2, 10, "laugh", clips=STOMP, look=[0, .04], talk=False), A("s_ruby", .9, 2.9, 0, "cry", xf=[{"f": 0, "y": -.38, "pitch": -90}], contactShadow=0, talk=False)], cam([0, 2.3, -.4], [1.8, 8.4, 7.6], push=.08, shake=shake(.3, 60)), crowds=FEW(14))
S("calls", 127, "plaza", [A("ruby", -2, 0, 50, "laugh", clips=[HELD("reachForward")]), A("kid", 2.4, 0, -40, "deadpan", talk=False)], med(0, 0, side=.5, dist=11.5), crowds=[crowd([-12, -18, 12, -7], 24, "water", 0, 0, 15, mood="cheer")], sound="hit")
S("everyone", 131, "plaza", [A("kid", -1.4, 0, 8, "deadpan", faces=[(133, "worried")], talk=False), A("gary", 1.8, -.4, -8, "worried", talk=False)], cam([0, 4.2, 0], [1, 5.6, 13], push=.22), crowds=[crowd([-10, -12, 10, -3], 26, "water", 0, .2, 16, mood="cheer"), crowd([-10, -12, 10, -3], 16, "fire", 0, .2, 17, mood="cheer")])
# ==== E. Grandma and the lantern
snd(136, Q("transition")); snd(140, Q("bell_pop", 8)); snd(146, Q("pop_soft_in")); snd(151, Q("clock_tick", 0, dur="shot", gain=-10)); snd(159, Q("pop_c", 16))
S("grandma", 136, "barn", [A("grandma", -1.9, -4, 40, "dotSmile"), A("kid", 2, -4, -40, "blank", scale=.85, talk=False)], med(0, -4, side=.5, dist=11, ty=4), lookOverrides=LATEIN)
S("lantern", 140, "barn", [A("grandma", 0, -4, 0, "happyArcs", clips=[HOLD], talk=False)], cam([0, 3.9, -4], [1, 4.6, 5.4], push=.1), vfx=[props(*LAMP(0, 2.55, -2.1, 1.05))], lookOverrides=LATEIN, sound="hit")
S("onething", 146, "barn", [A("grandma", -1, -4, 15, "neutralTalk", clips=[("pointUp", 148)])], med(-1, -4, side=1.4, dist=9.6, ty=4.2), lookOverrides=LATEIN)
S("saying", 151, "barn", [A("grandma", -1, -4, 12, "dotSmile", faces=[(155, "happyArcs")])], cam([-1, 4.6, -4], [.4, 4.8, 3.8], push=.05), vfx=[props(*LAMP(-3.6, 1.2, -4.6, 1.3))], lookOverrides=LATEIN)
S("neighbors", 159, "field", [A("kid", 2.4, -4, -8, "nervous"), A("coach", -4.2, -13, 20, "hollowShock", clips=[HELD("wave")], blink=False, talk=False), A("butcher", -1, -14, 8, "smug", clips=[("wave", 161)], talk=False)], cam([.4, 4, -6], [1.6, 4.6, 8.6], push=.1), vfx=[props(*HOUSE(-8, -26, lit=False), *HOUSE(8, -28, lit=False))])
# ==== F. no sun
snd(165, Q("transition"), Q("clock_tick", 0, dur="shot", gain=-4)); snd(168, Q("riser_fear", 0, gain=-4)); snd(173, Q("rumble", 0, gain=2)); snd(180, Q("groan", 6)); snd(186, Q("rumble", 0, gain=-2)); snd(193, Q("riser_burst", 14, lead=1.2, gain=-2))
S("onemorning", 165, "barn", [A("kid", 0, -4, 175, "blank", talk=False)], cam([1.4, 4.8, -8], [-1.6, 5, 4.6], push=.1), setParams={"lit": 1}, lookOverrides=NIN)
S("nosun", 168, "plazaE", [A("mayor", -3.2, -2, 12, "worried", clips=[HELD("lookUp")], talk=False), A("girl", 0, -1, 0, "hollowShock", clips=[HELD("lookUp")], talk=False), A("baker", 3.2, -2, -12, "nervous", clips=[HELD("lookUp")], talk=False)], med(0, -1, side=1, dist=12.5), crowds=[crowd([-12, -16, 12, -6], 24, "water", 0, 0, 18, mood="stunned")])
S("something", 173, "fieldE", [SH(0, -230, "blank", look=[0, .03])], cam([0, 34, -200], [3, 5, 14], push=.12, shake=shake(.3, 60)), vfx=[props(*SUNG(0, 62, -262, 44), *HOUSE(-12, -40), *HOUSE(14, -44))], crowds=PANIC(19), sound="hit")
S("taller", 180, "fieldE", [SH(0, -120, "blank", look=[0, .05])], cam([0, 26, -120], [7, 3, -26], push=.06, pan=[0, 60, -120], shake=shake(.3, 60)), vfx=[props(*SUNG(0, 64, -160, 40))])
S("every", 186, "fieldE", [SH(0, -90, "blank")], cam([-5, 42, -84], [4, 40, -52], push=.12, pan=[5, 46, -84]), vfx=[props(*SUNG(0, 62, -150, 46))])
S("stuck", 193, "fieldE", [SH(0, -90, "blank", faces=[(194, "angryFrown")])], cam([0, 63, -90], [-5, 54, -52], push=.12, shake=shake(.5, 50)), vfx=[props(*SUNG(0, 62, -150, 46))], sound="hit")
# ==== G. everyone fails
snd(196, Q("whoosh_short")); snd(201, Q("rumble", 0, gain=3), Q("boom", 8)); snd(204, Q("pop_soft"), Q("fire", 0, dur="shot", gain=-4)); snd(210, Q("whoosh_air", 0, gain=6), Q("hiss", 8)); snd(218, Q("whoosh_quick")); snd(225, Q("pop_c"), Q("bell_pop", 14)); snd(231, Q("riser", 0, gain=0)); snd(237, Q("crowd_panic", 0, dur="shot", gain=3)); snd(245, Q("drip", 10))
S("fired", 196, "fieldE", [A("mayor", 0, -4, 15, "angryTalk", clips=[("handUpQuick", 198)]), SH(4, -130, "blank", look=[0, .05])], cam([1.5, 10.5, -5], [2, 2.6, 11], push=.08), vfx=[props(*SUNG(4, 62, -170, 40), *HOUSE(-14, -36))])
BG = fr(204) - fr(201)
S("bigger", 201, "fieldE", [SH(0, -150, "angryFrown", path=[{"f": 0, "pos": [0, -170]}, {"f": BG, "pos": [0, -84]}])], cam([0, 36, -120], [4, 4, 12], push=.05, pan=[0, 44, -100], shake=shake(.8, 60)), vfx=[props(*SUNG(0, 62, -230, 50), *HOUSE(-13, -34), *HOUSE(14, -36))], crowds=PANIC(21), sound="hit")
CAND = lambda lit: [q for i in range(9) for j in range(7) for q in ([C(-8 + i * 2 + (j % 2), .8 + (i * j % 3) * .2, -8 - j * 2.2, .28, 1.6 + (i * j % 3) * .4, "#fff4dc")] + ([dict(shape="cyl", pos=[-8 + i * 2 + (j % 2), 1.95 + (i * j % 3) * .4, -8 - j * 2.2], size=[.17, .6, .02], color="#ffb838", glow=1.6)] if lit else []))]
S("candles", 204, "streetE", [A("baker", 0, -3.4, 0, "bigHappy", clips=[HELD("armsUp")])], cam([0, 3.4, -6], [2, 7, 9], push=.12), vfx=[props(*CAND(True))])
S("blew", 210, "fieldE", [SH(0, -84, "mouthSmall")], cam([0, 58, -84], [6, 40, -28], push=.12, shake=shake(.5, 60)), vfx=[props(*SUNG(0, 62, -150, 46)), STEAM((0, 40, -54), 12, 7, "#e8e0ff", .3)])
S("dark", 214, "streetE", [A("baker", 0, -3.4, 0, "hollowShock", clips=[HELD("armsUp")], talk=False)], cam([0, 3.6, -5], [1.6, 6, 8], push=.1), vfx=[props(*CAND(False)), STEAM((0, 2, -12), 14, 3, "#d8d0e8", .5)], lookOverrides={"lights": {"hemi": {"sky": "#7a70b8", "ground": "#3a2c48", "intensity": 1.4}, "key": {"color": "#c8b8ff", "intensity": 1.3, "from": [.4, .6, .8], "shadow": True}}})
S("wrestle", 218, "fieldE", [A("coach", 1, 2, 180, "grittedAngry", clips=[("runLeaning", -1000)], to=[1, -20], talk=False), SH(2, -84, "blank", look=[0, .05])], cam([1, 14, -40], [4, 4, 13], push=.1, fov=56), vfx=[props(*SUNG(2, 62, -150, 46))])
S("hat", 225, "fieldE", [SH(0, -44, "smug"), A("coach", 14.5, -44, 0, "hollowShock", scale=4.6, xf=[{"f": 0, "y": 75, "roll": 90}], contactShadow=0, talk=False)], cam([0, 68, -44], [4, 64, -6], push=.1), vfx=[props(*SUNG(0, 62, -120, 46))], sound="hit")
RD = fr(237) - fr(231)
S("reached", 231, "fieldE", [SH(0, -62, "angryFrown", clips=[("reachForward", 231), ("lookDown", 0)], xf=[{"f": 0, "y": 0, "pitch": 0}, {"f": RD, "y": 0, "pitch": 24}]), A("ruby", 0, -3, 180, "blank", talk=False)], cam([0, 21, -40], [2, 3, 10], push=.06, fov=58, shake=shake(.5, 60)), vfx=[props(*SUNG(0, 66, -140, 44))])
S("ran", 237, "streetE", [A("mayor", 1, -14, 0, "scream", clips=[("runLeaning", -1000)], to=[1.4, -1], talk=False)], cam([0, 4.2, -10], [2, 5.4, 10], push=.05), crowds=[crowd([-8, -60, -1.5, 4], 28, "fire", 0, 0, 22, mood="panic", run=True, walk=1, walkDir=0), crowd([4, -60, 12, 4], 28, "water", 0, 0, 23, mood="panic", run=True, walk=1, walkDir=0)])
S("stood", 239, "plazaE", [A("ruby", 0, 0, 5, "blank", faces=[(243, "worried")], talk=False)], cam([0, 4.2, 0], [1.2, 4.8, 9.6], push=.12))
S("herown", 245, "plazaE", [A("ruby", -1.8, -1, 20, "worried", look=[.03, .05], talk=False), A("susan", 2.4, 0, 150, "cry", clips=[("walk", -1000)], to=[3.4, -8], talk=False)], cam([.6, 3, -1.5], [1, 7.6, 9], push=.05), vfx=[{**props(*CASE(3.7, 1.2, .2)), "follow": 1}])
# ==== H. Gary points, the reframe
snd(252, Q("whoosh_quick")); snd(256, Q("drip", 0)); snd(259, Q("pop_soft", 6)); snd(266, Q("bell_pop"), Q("rain_light", 0, dur="shot", gain=-6)); snd(269, Q("transition", 0, gain=-4)); snd(273, Q("groan", 6, gain=-6)); snd(279, Q("clock_tick", 0, dur="shot", gain=-10))
S("looked", 252, "fieldE", [A("kid", -1.9, -5, 45, "worried", talk=False), A("gary", 2, -5, -10, "nervous", talk=False)], med(0, -5, side=.6, dist=11, whip=7), vfx=[props(*HOUSE(11, -28))])
S("shaking", 256, "fieldE", [A("gary", 0, -5, 8, "nervous", clips=[("pointUp", 260)], talk=False, path=[{"f": i * 2, "pos": [(-1) ** i * .07, -5]} for i in range(40)])], cam([0, 4.6, -5], [1.4, 4.8, 4], push=.05), vfx=[props(*HOUSE(9, -28))])
S("crying", 266, "fieldE", [SH(0, -44, "cry", look=[0, .02])], cam([0, 64, -44], [3, 58, -14], push=.1), vfx=[props(*SUNG(0, 62, -120, 46))], sound="hit")
S("understood", 269, "fieldE", [A("kid", 0, -5, 8, "blank", faces=[(271, "bigHappy")])], close(0, -5, whip=7), vfx=[props(*HOUSE(9, -28))], sound="whoosh")
S("lonely", 273, "fieldE", [SH(0, -110, "cry", clips=[("sit", -990), ("lookDown", -990)])], cam([0, 28, -110], [8, 7, -18], push=.1), vfx=[props(*SUNG(0, 46, -160, 44))])
S("somebody", 279, "barn", [A("grandma", -1, -4, 12, "dotSmile", faces=[(283, "happyArcs")])], cam([-1, 4.6, -4], [.4, 4.8, 3.8], push=.05), vfx=[props(*LAMP(-3.6, 1.2, -4.6, 1.3))], lookOverrides=LATEIN)
# ==== I. the act
snd(287, Q("whoosh_air"), Q("bell_pop", 14)); snd(293, Q("rumble", 0, gain=-8)); snd(300, Q("pop_soft")); snd(305, Q("clock_tick", 0, dur="shot", gain=-2)); snd(307, Q("groan", 8, gain=-6)); snd(314, Q("transition", 0, gain=-3)); snd(318, Q("drip", 4), Q("drip", 22)); snd(322, Q("whoosh_air", 0, gain=-4)); snd(333, Q("riser", 40, lead=1.4, gain=-8)); snd(338, Q("pop_soft_in", 10)); snd(343, Q("bell_pop")); snd(344, Q("pop", 0, gain=6), Q("pop_b", 2)); snd(345, Q("whoosh_short"), Q("pop_soft", 40)); snd(353, Q("pop", 26, gain=3)); snd(357, Q("pop", 34, gain=3)); snd(365, Q("pop"), Q("pop_b", 9), Q("pop_c", 17), Q("pop", 26), Q("pop_b", 34)); snd(371, Q("crowd_cheer", 0, dur="shot", gain=-4)); snd(378, Q("riser_burst", 34, lead=1.3, gain=-2), Q("transition"))
S("pickup", 287, "fieldE", [A("kid", 0, -5, 0, "bigHappy", clips=[HOLD])], cam([0, 3.9, -5], [1.2, 4.6, 5], push=.1), vfx=[props(*LAMP(0, 2.55, -3.1, 1.05), *HOUSE(-11, -30))])
S("walked", 293, "fieldE", [A("kid", -1.7, 2, 180, "blank", clips=[("walk", -1000), ("holdFront", -999)], to=[-1.7, -10], talk=False), A("gary", 1.8, 2.6, 180, "nervous", clips=[("walk", -1000)], to=[1.8, -9.4], talk=False), SH(0, -100, "cry", look=[0, .06])], cam([0, 20, -50], [1.5, 4, 13], push=.08, fov=58), vfx=[{**props(*LAMP(-1.7, 3.1, .1, 1.2)), "follow": 0}, props(*SUNG(0, 62, -150, 44))])
S("hi", 300, "fieldE", [A("kid", -1, -5, 5, "worried", clips=[HOLD], look=[0, -.05]), A("gary", 2.6, -6.4, -15, "nervous", talk=False)], cam([0, 4.2, -5], [1.2, 4.4, 5], push=.06), vfx=[props(*LAMP(-1, 2.5, -3.1, 1.0))])
S("nothing", 305, "fieldE", [SH(0, -44, "blank", look=[0, .04])], cam([0, 64, -44], [-3, 58, -14], push=.08), vfx=[props(*SUNG(0, 62, -120, 46))])
S("sorry", 307, "fieldE", [A("kid", -2.6, -2, 176, "blank", talk=False), A("gary", 1.2, -2.4, 186, "blank", talk=False), SH(6, -92, "cry", look=[0, .06])], cam([1, 24, -60], [1, 2.8, 12], push=.06, fov=60), vfx=[props(*SUNG(6, 62, -150, 44), *LAMP(-2.6, 3.0, -4, 1.1))])
S("stepped", 314, "fieldE", [A("ruby", -3, -11, 15, "worried", clips=[("walk", -1000)], to=[0, -3], talk=False), A("kid", 4.2, -8, -40, "blank", talk=False)], cam([.6, 4, -6], [1.6, 4.8, 8], push=.08), vfx=[props(*HOUSE(-11, -30))], sound="hit")
S("cryingtoo", 318, "fieldE", [A("ruby", 0, -4, 5, "cry", talk=False)], close(0, -4), vfx=[props(*HOUSE(9, -28))])
S("lookedup", 322, "fieldE", [A("ruby", 0, 1, 180, "blank", talk=False), SH(3, -84, "cry", look=[0, .06], clips=[HELD("lookDown")])], cam([1.4, 27, -60], [1.5, 2.6, 13.5], push=.06, fov=60), vfx=[props(*SUNG(3, 62, -150, 46))])
S("asked", 327, "fieldE", [A("ruby", 0, -4, 0, "cryTalk", talk=True)], cam([0, 4.6, -4], [-1, 4.2, 3.8], push=.05), vfx=[props(*HOUSE(9, -28))])
S("sky", 333, "fieldE", [SH(0, -150, "mouthSmall", look=[0, .05]), A("ruby", 0, -8, 180, "blank", talk=False)], cam([0, 32, -120], [4, 5, 14], push=.12), vfx=[props(*SUNG(0, 62, -200, 46), *HOUSE(-13, -38), *HOUSE(14, -40))])
S("tiny", 338, "fieldE", [SH(0, -44, "blank"), A("susan", 0, -34, 0, "cry", scale=1.8, xf=[{"f": 0, "y": 41}, {"f": 14, "y": 41}, {"f": 26, "y": 44}], contactShadow=0, talk=[343])], cam([0, 50, -38], [2, 51, -11], push=.12))
S("pop", 344, "fieldE", [A("susan", 0, -30, 0, "scream", scale=2.2, xf=[{"f": 0, "y": 45}, {"f": 28, "y": 41, "roll": 28}], contactShadow=0, blink=False, talk=False), SH(0, -44, "hollowShock")], cam([0, 47, -34], [3, 48, -6], push=.06, shake=IMPACT(0)), sound="hit")
S("dropped", 345, "fieldE", [A("susan", 1.9, -4, -35, "blank", faces=[(349, "dotSmile")], xf=[{"f": 0, "y": 9, "roll": 160}, {"f": 16, "y": 0, "roll": 0}], talk=False), A("ruby", -1.9, -4, 40, "hollowShock", faces=[(349, "bigHappy")], talk=False)], med(0, -4, side=.6, dist=11.5), vfx=[props(*HOUSE(-11, -30)), STEAM((1.9, .6, -4), 8, 1.6, "#6a5aa0", .5)])
S("bakerasked", 353, "fieldE", [A("baker", -2, -4, 25, "bigHappy", clips=[HELD("armsUp")]), A("s_baker", 2.2, -4, -25, "laugh", xf=[{"f": 0, "y": 16}, {"f": 6, "y": 16}, {"f": 17, "y": 0}], contactShadow=0, talk=False)], med(0, -4, side=.6, dist=12), vfx=[props(*HOUSE(10, -30))])
S("fromhat", 357, "fieldE", [SH(0, -44, "blank", look=[0, -.05]), A("coach", 14.5, -44, 0, "bigHappy", scale=4.6, xf=[{"f": 0, "y": 75, "roll": 90}], contactShadow=0, talk=True)], cam([0, 70, -44], [-4, 68, -8], push=.1), vfx=[props(*SUNG(0, 62, -120, 46))])
FALL = [("s_boy", -5, -8, 0), ("s_mayor", -1.4, -5, 6), ("s_girl", 2.6, -7, 2), ("s_baker", 5.6, -10, 10), ("s_boy", .8, -13, 14), ("s_ruby", -7, -14, 8), ("s_girl", -3, -17, 17)]
S("rained", 365, "streetE", [A(c, x, z, 0, "laugh" if i % 2 else "bigHappy", clips=[HELD("armsUp")], xf=[{"f": 0, "y": 13 + q}, {"f": 12 + q, "y": 13 + q * .5, "roll": 20 * (-1) ** i}, {"f": 26 + q, "y": 0, "roll": 0}], contactShadow=0, talk=False) for i, (c, x, z, q) in enumerate(FALL)], cam([0, 7, -10], [2, 5, 10], push=.08), crowds=[crowd([-8, -60, 11, -20], 22, "water", 0, .5, 24, mood="cheer")], lookOverrides={**ECL, "sky": {**ECL["sky"], "top": "#5a4aa0", "horizon": "#ffa888"}})
S("ranhome", 371, "streetE", [A("s_mayor", 1.6, -12, 0, "bigHappy", clips=[("runLeaning", -1000)], to=[1.6, -1], talk=False)], cam([0, 4.2, -10], [-1.6, 6, 10], push=.05), crowds=[crowd([-8, -60, -1, -6], 17, "shadow", 0, 0, 25, mood="cheer", run=True, walk=1, walkDir=0), crowd([4.5, -60, 12, -6], 17, "shadow", 0, 0, 26, mood="cheer", run=True, walk=1, walkDir=0)], lookOverrides={**ECL, "sky": {**ECL["sky"], "top": "#7a6ac0", "horizon": "#ffc090"}})
S("lastone", 378, "fieldD", [A("s_boy", 0, -20, 20, "happyArcs", clips=[("runLeaning", -1000)], to=[2, -9], talk=False)], cam([0, 13, -60], [1, 4.6, 9], push=.12), vfx=[props(C(0, 52, -200, 24, .4, "#fff6c0", rotX=90, glow=1.4), C(0, 52, -202, 28, .4, "#ffe9a0", rotX=90, glow=.8), C(0, 52, -204, 34, .4, "#ffdc9c", rotX=90, glow=.6), *HOUSE(-14, -40, lit=False), *HOUSE(16, -44, lit=False))], sound="hit")
# ==== J. coda
snd(387, Q("transition"), Q("crowd_cheer", 0, dur="shot", gain=-4)); snd(395, Q("pop_b"), Q("pop_b", 8), Q("pop_c", 16)); snd(400, Q("click", 8)); snd(406, Q("bell_pop", 10)); snd(412, Q("pop_b", 14), Q("pop_b", 28)); snd(417, Q("pop_c", 6), Q("whoosh_quick"))
S("twice", 387, "street", [A("girl", -2.2, -5, 40, "bigHappy", clips=[HELD("wave")]), A("s_girl", 2, -5, -40, "laugh", clips=[HELD("wave")], talk=False)], med(0, -5, side=.6, dist=12, whip=8), crowds=[crowd([-8, -60, 12, -11], 30, "water", 0, .1, 27, mood="cheer", walk=.3, walkDir=0, bothWays=True), crowd([-8, -60, 12, -11], 26, "shadow", 0, .1, 28, mood="cheer", walk=.3, walkDir=0, bothWays=True)], lookOverrides=WARM if "WARM" in globals() else DAWN, sound="whoosh")
S("nine", 395, "plaza", [A("mayor", 0, 0, 0, "bigHappy", clips=[("armsUp", 397)]), *[A("s_mayor", x, z, -x * 4, ("happyArcs", "bigHappy", "deadpan", "laugh", "smug", "dotSmile", "blank", "happyArcs", "bigHappy")[i], talk=False) for i, (x, z) in enumerate([(-3.2, -3.4), (0, -3.6), (3.2, -3.4), (-3.4, -6.4), (0, -6.6), (3.4, -6.4), (-3.6, -9.6), (0, -9.8), (3.6, -9.6)])]], cam([0, 2.6, -3], [1.4, 12.5, 9.5], push=.1))
S("names", 400, "plaza", [A("mayor", -1.4, 0, 25, "happyArcs", clips=[HELD("reachForward")]), A("s_mayor", 2.2, .2, -30, "dotSmile", talk=False), A("s_mayor", 4.6, -3, -20, "laugh", talk=False), A("s_mayor", -4, -4, 10, "bigHappy", talk=False)], med(.4, 0, side=.5, dist=10.5), crowds=FEW(29))
S("laughs", 406, "field", [A("kid", -1.8, -4, 12, "bigHappy", clips=[HOLD]), A("gary", 2, -4.2, -12, "happyArcs", clips=[("wave", 408)], talk=False)], med(0, -4, side=.8, dist=11.2), vfx=[props(*LAMP(-1.42, 2.55, -2.1, 1.05), *HOUSE(-12, -30, lit=False), *HOUSE(12, -32, lit=False))], lookOverrides=DAWN)
STOMP2 = [("footUp", 412), ("rest", 414), ("footUp", 415), ("rest", 416)]
S("susan", 412, "plaza", [A("susan", -1.5, -.2, 10, "smug", clips=STOMP2, look=[0, .04], talk=False), A("ruby", .9, 2.9, 0, "deadpan", xf=[{"f": 0, "y": -.2, "pitch": -90}], contactShadow=0, talk=False)], cam([0, 2.3, -.4], [1.8, 8.4, 7.6], push=.08, shake=shake(.3, 60)), crowds=FEW(31))
S("fun", 417, "plaza", [A("susan", 0, 0, 5, "laugh", talk=False)], close(0, 0, dist=7.6), crowds=FEW(32), sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR and a["character"] != "shade":
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/shadow.wav", "names": ["Gary", "Ruby", "Ruby's", "Susan", "Nightlight"], "sfx": ["Pop"], "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
