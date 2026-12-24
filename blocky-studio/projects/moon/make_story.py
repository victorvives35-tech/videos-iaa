"""Writes story.json for "We Have To Feed The Moon". usage: python projects/moon/make_story.py
Places and small props come from the giant, statue, words, sky and house stories; the moon and its food are the "moon", "food" and "feed" effects."""
import os, re
_D = os.path.dirname(os.path.abspath(__file__))
_src = lambda p: open(os.path.join(_D, "..", p, "make_story.py"), encoding="utf-8").read().split("\n# ==== A.")[0]
exec(_src("giant"))
HERE = _D
def _take(p, *names):
    t = _src(p)
    for n in names: exec(re.search(r"^(?:def %s\(|%s = ).*\n(?:[ \t]+.*\n)*" % (n, n), t, re.M).group(0), globals())
_take("statue", "FENCE"); _take("words", "NIN", "WARM", "STARS", "TOWNH"); _take("sky", "CL"); _take("house", "DAWN", "FIREP", "FL", "SHK", "UP")
SCENES["fieldW"] = PLACE("field", "DAY_SUN", SUN, focus=(0, 10, -24), extent=70)
SCENES["fieldNW"] = PLACE("field", "NIGHT_EMBER", WARM, .8, focus=(0, 10, -24), extent=70)
SCENES["top"] = PLACE("field", "NIGHT_EMBER", WARM, .8, focus=(0, 38, -12), extent=34)
SCENES["dawn"] = PLACE("field", "DAY_SUN", DAWN, focus=(0, 10, -24), extent=70)
SCENES["dawnT"] = PLACE("field", "DAY_SUN", DAWN, focus=(0, 38, -12), extent=34)
DARK = {**MOON, "sky": {**MOON["sky"], "top": "#060918", "horizon": "#1a2244", "haze": "#1e264a", "cloudLight": "#141a30", "cloudDark": "#080b18"}, "fog": {"color": "#0c1124", "density": .004},
        "lights": {"hemi": {"sky": "#6a7cb8", "ground": "#22222e", "intensity": 1.7}, "key": {"color": "#b4c2f0", "intensity": 1.9, "from": [.35, .6, .8], "shadow": True}}}
SCENES["dark"] = PLACE("field", "NIGHT_EMBER", DARK, .5, focus=(0, 10, -24), extent=70)
SCENES["darkT"] = PLACE("field", "NIGHT_EMBER", DARK, .5, focus=(0, 38, -12), extent=34)
def MN(x=4.6, y=40, z=-70, R=13, k=1, mood="open", mouth="smile", look=(0, 0), **kw):   # the moon
    return {"type": "moon", "x": x, "y": y, "z": z, "R": R, "k": k, "moods": kw.pop("moods", [[0, mood, *look]]), "mouths": kw.pop("mouths", [[0, mouth]]), "roll": kw.pop("roll", -12 if k < .5 else 0), "gain": kw.pop("gain", .36 if k >= 0 else .56), **kw}
def BABY(x, y, z, R=2, **kw): return MN(x, y, z, R, kw.pop("k", 1), roll=0, curl=True, color="#ffeeb8", gain=kw.pop("gain", .22), **kw)
BABYD = lambda *a, **k: BABY(*a, gain=.5, **k)   # the little one in the dark
def FD(kind, x, y, z, s=1, **kw): return {"type": "food", "kind": kind, "x": x, "y": y, "z": z, "s": s, **kw}
def FEED(kind, frm, to, n=1, **kw): return {"type": "feed", "kind": kind, "from": list(frm), "to": list(to), "n": n, **kw}
def LAD(x=0, z=-58, h=38, w=1.5, y0=0):
    sp, th = (2.3, .2) if z == -8 else (1.5, .34)
    return [*[dict(shape="box", pos=[x + s * w, y0 + h / 2, z], size=[.42, h, .5], color="#c8874a", tex="wood", round=.08) for s in (-1, 1)], *[dict(shape="box", pos=[x, y0 + 1 + i * sp, z + .1], size=[w * 2, th, th], color="#e0a860", tex="wood", round=.08) for i in range(int((h - 1) / sp))]]
PLAT = lambda y=34, z=-8, x=-1: [dict(shape="box", pos=[x, y - .3, z], size=[9, .6, 5], color="#c8874a", tex="wood", round=.1), dict(shape="box", pos=[x, y - 1, z + 2.2], size=[9.2, .8, .4], color="#a8683a", tex="wood"), *[B(x + a, y + 1.4, z - 2.3, .35, 3, .35, "#a8683a", tex="wood") for a in (-4.2, -1.4, 1.4, 4.2)], B(x, y + 2.8, z - 2.3, 9, .35, .4, "#e0a860", tex="wood"), *LAD(x + 2.6, z + 2.7, 14, y0=y - 14)]
PUFF = lambda y=24, z=-24: [CL(-40 + i * 13 + (j % 2) * 6, y + j * .9 + (i * 5 + j * 3) % 4 - 2, z - j * 13, 15 + (i * 7 + j) % 5, i * 5 + j + 1) for j in range(5) for i in range(7)] + [CL(-90 + i * 22, y + 7 + i % 3, z - 90, 30, i + 40) for i in range(9)]   # a carpet of clouds
SKYP = lambda *x: props(*PLAT(), *PUFF(), *STARS(), *x)
T = lambda ch, x, z=-8, yaw=0, face="blank", **kw: A(ch, x, z, yaw, face, xf=kw.pop("xf", [{"f": 0, "y": 34}]), contactShadow=0, talk=kw.pop("talk", False), **kw)   # somebody on the platform
TC = lambda push=.06, **k: cam([.7, 40.4, -12], [-.5, 39.4, 6], push=push, **k)   # the view from the top
TM = dict(x=2.7, y=45.6, z=-28, R=5.6)
def LADDER(x=0, z=-58, h=32): return props(*LAD(x, z, h), dict(shape="box", pos=[x, h, z + .4], size=[7, .6, 5], color="#a8683a", tex="wood", round=.1), *STARS(-170, 40))
def CLIMB(ch, y0, y1, n, x=0, z=-9.1, face="blank", **kw): return A(ch, x, z, 0, face, clips=[("climb", -1000)], xf=[{"f": 0, "y": y0}, {"f": n, "y": y1}], contactShadow=0, talk=False, **kw)
def DOG(x, z, col="#d8925a", s=1, up=28, yaw=0):
    p = lambda a, b, c: [x + a * s, b * s, z + c * s]; R_ = lambda a, b, c, w, h, d, q, r=.2, **k: dict(shape="box", pos=p(a, b, c), size=[w * s, h * s, d * s], color=q, tex="plaster", round=r * s, **k)
    return [R_(0, 1.5, -.3, 1.5, 2.2, 1.7, col, .4, rotX=-14), R_(0, 1.5, .55, .9, 1.5, .3, "#fff0d8", .12, rotX=-14), *[R_(a, .7, .6, .46, 1.4, .5, col, .15) for a in (-.45, .45)], *[R_(a, .2, .85, .56, .4, .7, "#fff0d8", .12) for a in (-.45, .45)], R_(0, 3.3, .1, 1.7, 1.5, 1.5, col, .35, rotX=-up), R_(0, 3.35, 1.0, .85, .65, .8, "#fff0d8", .2, rotX=-up), R_(0, 3.78, 1.28, .36, .28, .26, "#22202a", .1), *[R_(a, 3.95, .72, .22, .3, .12, "#17141f", .05, rotX=-up) for a in (-.42, .42)], *[R_(a, 3.6, -.3, .32, 1.3, .8, "#7a4a2a", .14, rotZ=-a * 14) for a in (-1.0, 1.0)], R_(.2, 1.4, -1.5, .4, 1.6, .4, col, .18, rotX=-40), R_(0, 2.45, .25, 1.3, .3, 1.3, "#e2382e", .1)]
UMB = lambda x, y, z: [C(x, y, z, .1, 4.4, "#7a4a2a"), dict(shape="cyl", pos=[x, y + 2.4, z], size=[3.1, 1.3, .3], color="#ff5a6a", tex="flat")]
FAR = (4.6, 34.6, -57)   # the far moon's mouth
RAINB = lambda n=16, every=4, f0=0, z=-14, s=1, w=9: FEED(["broccoli", "carrot", "broccoli"], (0, 30, z), (0, .9, z), n, f0=f0, every=every, dur=20, sf=[w, 0, 8], st=[w, 0, 8], stay=True, s=s, twist=2)

HIGH = lambda: props(*PUFF(), *STARS())

# ==== A. the rule
snd(0, Q("pop_soft")); snd(6, Q("pop", 6)); snd(9, Q("pop_soft")); snd(12, Q("click", 4), Q("click", 14), Q("click", 24)); snd(18, Q("whoosh_quick")); snd(20, Q("bell_pop", fr(23) - fr(20))); snd(25, Q("whoosh_short"), Q("pop_c", fr(30) - fr(25))); snd(31, Q("riser_fear", 0, gain=-6)); snd(40, *[Q("pop_b", i * 6) for i in range(5)]); snd(46, Q("bell_pop", 8)); snd(49, Q("pop_soft"), Q("bell_pop", fr(54) - fr(49)))
S("town", 0, "fieldNW", [A("kid", -1.7, -6, 5, "neutralTalk")], cam([1, 21, -60], [-.6, 4.6, 9], push=.02, whip=-8), vfx=[MN(mood="happy", mouth="smile"), LADDER()], sound="whoosh")
S("feed", 6, "fieldNW", [], cam([4.6, 38, -70], [1, 30, -28], push=.08), vfx=[MN(mouth="wide", look=(0, -.4)), FEED("pizza", (-6, 22, -36), FAR, 2, every=9, dur=16, s=2, arc=4), props(*STARS(-170, 40))], sound="hit")
S("kidding", 9, "fieldNW", [A("kid", -1.6, -4, 8, "deadpan", talk=False)], cam([1.6, 11, -30], [-.4, 5, 5], push=.03), vfx=[MN(6, 25, -46, 8, mood="happy", mouth="chew"), props(*STARS())])
S("somebody", 12, "fieldNW", [CLIMB("teacher", 3, 10, 56)], cam([0, 9.6, -9], [2.6, 5, 3], push=.02, to=[2.6, 11, 3]), vfx=[props(*LAD(0, -8, 34), *STARS())])
S("long", 18, "fieldNW", [A("teacher", 0, -57.6, 180, "blank", clips=[("climb", -1000)], xf=[{"f": 0, "y": 19}, {"f": 30, "y": 22}], contactShadow=0, talk=False), UP("boy", -1.4, -5, 175)], cam([1, 21.5, -60], [-.4, 4.6, 9], push=.02), vfx=[MN(look=(-.5, -.8), mouth="smile"), LADDER()], sound="whoosh")
S("spoon", 20, "top", [T("teacher", -2.4, face="bigHappy", clips=[HELD("reachForward")])], TC(), vfx=[MN(**TM, look=(-.6, -.6), mouth="o"), SKYP(), FD("spoon", 1.2, 37.6, -5.6, .72, rot=[0, 12, 4])], sound="hit")
OM = fr(30) - fr(25)
S("mouth", 25, "top", [], cam([2.7, 44.6, -28], [1, 42.6, -10], push=.1), vfx=[MN(**TM, moods=[[0, "open", -.4, -.6], [OM + 6, "happy"]], mouths=[[0, "smile"], [8, "o"], [14, "open"], [OM - 4, "wide"], [OM + 12, "chew"]]), FD("spoon", -4, 41, -19, .6, path=[[8, -5, 40, -17], [OM + 8, 1.4, 43.2, -21.4]], show=[0, OM + 12]), HIGH()], sound="hit")
S("thin", 31, "fieldNW", [], cam([4.6, 40, -70], [2, 30, -18], push=.05), vfx=[MN(phases=[[4, 1], [fr(39) - fr(31) + 6, -.5]], moods=[[0, "sleepy"], [22, "sad", 0, -.4]], mouths=[[0, "sad"]], roll=-10), props(*STARS(-170, 40))], sound="whoosh")
S("eats", 40, "fieldNW", [], cam([4.6, 38.4, -70], [2, 29, -20], push=.05), vfx=[MN(k=-.5, phases=[[6, -.5], [fr(48) - fr(40), .85]], moods=[[0, "open", 0, -.6]], mouths=[[0, "eat"]], roll=0), FEED(["pancakes", "pizza", "soup"], (-9, 20, -34), (7, 35.6, -60), 9, every=5, dur=13, s=2.0, arc=5, sf=[3, 1, 0]), props(*STARS(-170, 40))], sound="hit")
S("round", 46, "fieldNW", [], cam([4.6, 40, -70], [6, 33, -22], push=.06, shake=IMPACT(8)), vfx=[MN(k=.85, phases=[[3, .85], [10, 1]], scales=[[4, 1], [9, 1.16], [14, 1.1]], mood="happy", mouth="chew", roll=0), props(*STARS(-170, 40))], sound="hit")
S("full", 49, "fieldNW", [A("grandpa", 0, -5, 0, "smug", clips=[("shrugOut", 53)], talk=False)], cam([1.4, 11.2, -30], [.5, 5, 5], push=.03), vfx=[MN(5.6, 26, -46, 8.4, moods=[[0, "sleepy"], [24, "sleep"]]), props(*STARS())])
# ==== B. nothing spicy
snd(56, Q("pop", 6), Q("spoon", 10)); snd(59, Q("pop_b", 4), Q("pop_b", 10), Q("pop_b", 16)); snd(62, Q("click")); snd(67, Q("hiss", 0, gain=-3), Q("fire", 0, dur="shot", gain=-3)); snd(72, Q("riser", fr(77) - fr(72), lead=.8, gain=-6)); snd(78, Q("riser_fear", 0, gain=-1), Q("hiss", 8)); snd(82, Q("boom", fr(84) - fr(82), gain=6), Q("fire", fr(84) - fr(82), gain=4), Q("groan", 0)); snd(85, Q("pop_soft"), Q("bell_pop", fr(90) - fr(85), gain=-3))
TMC = lambda **k: cam([2.7, 45, -28], [1.6, 43, -9.5], push=.08, **k)
S("soup", 56, "top", [], TMC(), vfx=[MN(**TM, moods=[[0, "open", 0, -.6], [20, "happy"]], mouths=[[0, "open"], [20, "chew"]]), FEED("soup", (-1.2, 39.5, -18), (2.7, 43.6, -23), 1, dur=18, arc=1.6, s=1.1), HIGH()], sound="hit")
S("pancakes", 59, "top", [], TMC(), vfx=[MN(**TM, moods=[[0, "happy"]], mouths=[[0, "eat"]]), FEED("pancakes", (6, 39.5, -18), (2.7, 43.6, -23), 4, every=6, dur=12, arc=1.6, s=1), HIGH()], sound="hit")
S("onerule", 62, "fieldNW", [A("mayor", 0, -5, 0, "angryTalk", clips=[("handUpQuick", 65)])], cam([1, 9.6, -28], [.6, 5, 5], push=.03), vfx=[MN(5.4, 23.4, -46, 7.6, look=(-.6, -.7)), props(*STARS())], sound="hit")
S("spicy", 67, "top", [], cam([0, 37.2, -7], [.6, 39, -1], push=.1), vfx=[FD("chili", 0, 36, -7, 1.05, spin=.8), SKYP(), *[{"type": "flame", "pos": [a, 36.6, -7.2 + b], "size": q} for a, b, q in ((-.6, 0, .7), (.5, .1, .8), (0, -.4, 1.0))], STEAM((0, 38, -7.6), 8, 2.4, "#ff9a7a", .3)], sound="hit")
CH = fr(77) - fr(72)
S("chili", 72, "top", [T("baker", -2.4, face="bigHappy", yaw=20, clips=[HELD("reachForward")])], TC(), vfx=[MN(**TM, moods=[[0, "open", -.6, -.6]], mouths=[[0, "open"], [CH + 2, "chew"]]), SKYP(), FEED("chili", (-.6, 38.2, -8.4), (2.7, 44.2, -23), 1, f0=14, dur=CH - 12, arc=2.4, s=.9), {**FD("chili", -.6, 38.2, -8.4, .9), "show": [0, 14]}])
S("red", 78, "top", [], TMC(shake=SHK(.5, 40, 10)), vfx=[MN(**TM, heat=[[4, 0], [fr(81) - fr(78), 1]], moods=[[0, "open"], [8, "scared"]], mouths=[[0, "chew"], [10, "sad"]], shake=.12, shakeFrom=10), STEAM((-1, 49, -27), 10, 3, "#ffffff", .5), STEAM((6.4, 49, -27), 10, 3, "#ffffff", .5), HIGH()], sound="hit")
BU = fr(84) - fr(82)
S("burp", 82, "top", [T("baker", -2.4, yaw=165, face="blank")], TC(push=.03, shake=SHK(1.3, 30, BU)), vfx=[MN(**TM, heat=[[0, 1]], moods=[[0, "scared", -.4, -.4]], mouths=[[0, "o"], [BU, "wide"]], shake=.1), SKYP(), *[{"type": "flame", "pos": [2.4 - i * .8, 42.4 - i * 1.0, -21 + i * 2.6], "size": 3.2 + i * .75, "show": [BU + i, 9999]} for i in range(5)]])
S("bald", 85, "top", [T("bald", -.8, face="deadpan", faces=[(90, "blank")])], cam([-.4, 39.2, -8], [.2, 39.3, -.6], push=.06), vfx=[SKYP(), STEAM((-.8, 41, -8.2), 8, 1.6, "#5a5a66", .5), MN(3.6, 46.4, -34, 4.6, mood="sad", mouth="o", look=(-.6, -.8))], sound="hit")
# ==== C. thinner and thinner
snd(93, Q("transition", 0, gain=-4)); snd(99, *[Q("pop_b", i * 4) for i in range(10)]); snd(105, Q("groan", 0, gain=-4)); snd(108, *[Q("pop_c", i * 3, gain=-3) for i in range(14)], Q("whoosh_air", 0)); snd(113, Q("groan", 0, gain=-2)); snd(117, Q("bell_pop", fr(124) - fr(117))); snd(125, Q("pop_soft"), Q("clock_tick", 0, dur="shot")); snd(130, Q("riser_fear", 0)); snd(136, Q("pop", fr(142) - fr(136)), Q("boom", fr(142) - fr(136), gain=2)); snd(143, Q("rumble", 0, dur="shot", gain=-2)); snd(148, Q("bark", 0), Q("bark", 22, gain=-3), Q("bark", 40, gain=-6)); snd(155, Q("pop_soft")); snd(158, Q("whoosh_quick")); snd(162, Q("crowd_panic", 0, dur="shot", gain=-4))
S("lastmonth", 93, "fieldNW", [UP("kid", -1.6, -5, 10, "worried")], cam([1.2, 10.8, -30], [-.4, 5, 5], push=.03), vfx=[MN(5.6, 25.4, -46, 8, k=.7, phases=[[20, .7], [50, .45]], mood="sleepy", mouth="sad"), props(*STARS())], sound="whoosh")
S("ten", 99, "fieldNW", [], cam([3.6, 32, -66], [0, 14, -14], push=.04), vfx=[MN(k=.45, mood="open", look=(0, -.6), mouth="eat"), FEED("pizza", (-5, 6, -30), (6, 35, -58), 10, every=4, dur=17, s=1.9, arc=6, sf=[2, 0, 0]), LADDER()], sound="hit")
S("thinner", 105, "fieldNW", [], cam([6.4, 40, -70], [3, 34, -24], push=.06), vfx=[MN(k=.4, phases=[[4, .4], [20, .02]], mood="sad", mouth="sad", look=(0, -.5)), props(*STARS(-170, 40))], sound="hit")
S("fifty", 108, "fieldNW", [], cam([2, 24, -60], [0, 6, 7], push=.03), vfx=[MN(k=0, mood="open", look=(0, -.6), mouth="eat"), FEED("pizza", (0, 7, -18), (9, 35, -60), 50, every=1, dur=22, s=1.7, arc=7, sf=[9, 0, 7], st=[1.5, 1.5, 0], twist=2), LADDER()], crowds=[crowd([-9, -26, 9, -9], 40, "fire", 180, .9, 11)], sound="whoosh")
S("eventhinner", 113, "fieldNW", [], cam([8.4, 40, -70], [5, 35, -30], push=.06), vfx=[MN(k=0, phases=[[4, 0], [22, -.34]], mood="sad", mouth="sad", look=(0, -.5), tears=20), props(*STARS(-170, 40))], sound="hit")
S("cake", 117, "top", [T("mayor", -2.2, face="smug", yaw=14, clips=[HELD("presentPlate")])], TC(), vfx=[MN(**TM, k=-.34, mood="open", look=(-.8, -.7), mouth="o"), SKYP(), FD("cake", .7, 38.4, -7, 1.15, spin=.7)], sound="hit")
S("wedding", 125, "plaza", [A("bride", -1.5, -6, 8, "hollowShock", talk=False), A("groom", 1.7, -6, -8, "angryFrown", talk=False)], cam([0, 4.8, -6], [.6, 5, 4.6], push=.08), vfx=[props(dict(shape="cyl", pos=[0, 1.3, -3.2], size=[1.5, .2], color="#ffffff"), C(0, .65, -3.2, .2, 1.3, "#ffffff"), dict(shape="cyl", pos=[0, 1.44, -3.2], size=[1.0, .06], color="#e8e0d0"))], crowds=[crowd([-9, -20, 9, -9], 26, "water", 0, 0, 22, mood="stunned")], sound="hit")
S("shrinking", 130, "fieldNW", [UP("girl", -1.8, -6, 170), UP("fireman", 1.4, -6, 186)], cam([4, 23, -60], [-.4, 4.8, 8], push=.03), vfx=[MN(k=-.34, phases=[[0, -.34], [44, -.66]], mood="sleepy", mouth="sad"), LADDER()])
GO = fr(142) - fr(136)
S("gone", 136, "fieldNW", [], cam([5, 38, -70], [1, 26, -16], push=.05, shake=IMPACT(GO)), vfx=[{**MN(k=-.66, scales=[[GO - 8, 1], [GO, .05]], mood="sad", mouth="sad"), "show": [0, GO]}, LADDER()])
S("dark", 143, "dark", [UP("grandma", -1.8, -5, 10, "worried"), A("boy", 1.7, -5, -10, "hollowShock", talk=False)], cam([0, 7, -20], [.5, 5, 5], push=.04), crowds=[crowd([-9, -26, 9, -10], 26, "water", 0, 0, 31, mood="stunned")], sound="hit")
S("dogs", 148, "dark", [], cam([0, 5.2, -10], [1, 3.4, 2.4], push=.06), vfx=[props(*DOG(-2.6, -9, "#d8925a", 1.15), *DOG(.4, -10.4, "#e8e0d0", 1.35), *DOG(3.0, -8.6, "#8a6a5a", .95), *STARS(-150, 60)[:0])])
S("mayoryell", 155, "dark", [A("mayor", 0, -5, 0, "angryTalk", clips=[HELD("armsUp")])], cam([0, 5.2, -5], [.8, 5, 4.6], push=.08), crowds=[crowd([-9, -24, 9, -9], 34, "fire", 0, 0, 32, mood="stunned")], sound="hit")
S("greedy", 158, "dark", [A("mayor", -.4, -5, 12, "scream", clips=[HELD("pointUp")], talk=False)], cam([0, 5.2, -5], [-.8, 3.6, 1.4], push=.06), sound="hit")
S("nofood", 162, "dark", [A("butcher", -2.3, -6, 8, "angryFrown", talk=False), A("groom", 0, -6.6, 0, "angryTalk", talk=False), A("teacher", 2.3, -6, -8, "angryFrown", talk=False)], cam([0, 5.4, -7], [.8, 5, 4.6], push=.06), crowds=[crowd([-9, -24, 9, -10], 34, "water", 0, .8, 33)], sound="hit")
# ==== D. the climb
snd(165, Q("riser_fear", 0, gain=-6)); snd(172, Q("spoon", 6), Q("bell_pop", fr(176) - fr(172), gain=-4)); snd(177, *[Q("click", i * 10) for i in range(3)]); snd(180, *[Q("click", i * 10, gain=-3) for i in range(5)], Q("whoosh_air", 0, gain=2)); snd(183, Q("drip", 4), Q("whoosh_air", 0)); snd(186, Q("pop_soft", 10)); snd(190, Q("whoosh_short"), Q("bell_pop", fr(193) - fr(190))); snd(194, Q("clock_tick", 0, dur="shot")); snd(203, Q("pop_soft")); snd(209, Q("pop_c", 6)); snd(214, Q("riser", fr(220) - fr(214), gain=-2)); snd(221, Q("riser_fear", 0, gain=-3)); snd(229, Q("bell_pop", 2)); snd(232, Q("pop")); snd(236, Q("splash", 4, gain=-4), Q("pop_b", fr(243) - fr(236)))
BOWL = lambda x, y, z, s=.62, **k: FD("soup", x, y, z, s, **k)
S("myturn", 165, "dark", [UP("kid", -1.4, -7, 168)], cam([.6, 15, -34], [-.6, 4.4, 5], push=.04), vfx=[props(*LAD(1.6, -20, 60, 1.6))])
S("mysoup", 172, "dark", [A("kid", 0, -5, 0, "worried", faces=[(176, "mouthSmall")], clips=[HELD("holdFront")], talk=False)], cam([0, 4.5, -4.6], [.6, 5.6, 2.6], push=.08), vfx=[BOWL(0, 3.3, -2.9, .7)], sound="hit")
S("climbed", 177, "dark", [CLIMB("kid", 1.4, 5.6, 34, face="worried")], cam([0, 7, -9], [2.4, 4.6, 1.6], push=.02, to=[2.4, 8.4, 1.6]), vfx=[props(*LAD(0, -8, 40))])
S("thousand", 180, "darkT", [CLIMB("kid", 27, 31.5, 50, z=-9.2, face="nervous")], cam([0, 26, -9.6], [2.6, 46, -3.4], push=.06), vfx=[props(*LAD(0, -8, 44), *TOWNH(True))], sound="whoosh")
S("inthedark", 183, "darkT", [CLIMB("kid", 30, 33, 32, face="hollowShock")], cam([0, 36.4, -9], [.8, 35.6, -2.2], push=.03, to=[.8, 37.6, -2.2]), vfx=[props(*LAD(0, -8, 48))], sound="hit")
S("attop", 186, "darkT", [T("kid", -1, z=-6.2, face="mouthSmall", xf=[{"f": 0, "y": 28.6}, {"f": 22, "y": 34}], clips=[HELD("reachForward")])], cam([-.6, 38, -7], [.6, 39.4, 1.6], push=.06), vfx=[SKYP()])
TK = dict(k=-.6, halo=.5)
S("found", 190, "darkT", [T("kid", -2.4, yaw=170)], TC(), vfx=[MN(**TM, **TK, mood="sleepy", mouth="sad"), SKYP(), BOWL(-3.4, 38, -9.4)], sound="hit")
S("fingernail", 194, "darkT", [], cam([5.4, 45.6, -28], [4.4, 44, -14.5], push=.12), vfx=[MN(**TM, **TK, moods=[[0, "sleep"], [26, "sleepy", 0, -.5]], mouth="sad"), HIGH()])
S("isaid", 201, "darkT", [T("kid", -.6, yaw=6, face="worried", talk=True, clips=[HELD("holdFront")])], cam([-.4, 39, -8], [.2, 39.6, -.6], push=.05), vfx=[SKYP(), BOWL(-.6, 37.4, -6, .6)], sound="hit")
S("where", 203, "darkT", [T("kid", -2.4, yaw=158, clips=[HELD("shrugOut")])], TC(), vfx=[MN(**TM, **TK, mood="sad", mouth="sad", look=(-.7, -.7)), SKYP()])
S("looked", 209, "darkT", [], cam([5.4, 45.8, -28], [3.6, 44.4, -17], push=.08), vfx=[MN(**TM, **TK, moods=[[0, "sad", .6, -.4], [12, "open", -.7, -.6]], mouths=[[0, "o"]]), HIGH()], sound="hit")
TU = fr(221) - fr(214)
S("turned", 214, "darkT", [T("kid", -2.4, yaw=170)], TC(push=.03), vfx=[MN(**TM, **TK, mood="open", mouth="o", yaws=[[6, 0], [TU, 160]]), SKYP()])
AN = fr(228) - fr(221)
BP = dict(x=3.4, y=43.6, z=-22)
S("behind", 221, "darkT", [T("kid", -2.6, yaw=165)], TC(push=.08), vfx=[MN(**{**TM, "x": 5}, **TK, yaw=160), BABYD(**BP, R=1.7, path=[[8, 6.4, 41, -31], [AN, 3.0, 43.4, -23]], mood="open", look=(-.6, -.5), mouth="o"), SKYP()])
S("tiny", 229, "darkT", [], cam([3, 43.6, -22], [2, 43, -13.5], push=.08), vfx=[BABYD(3, 43.6, -22, 1.9, moods=[[0, "open", -1, 0], [12, "open", 0, 0]], mouth="none", pacifier=True), HIGH()], sound="hit")
S("ababy", 232, "darkT", [T("kid", -1, yaw=8, face="hollowShock", faces=[(235, "bigHappy")])], cam([-.8, 39.1, -8], [0, 39.5, -1.2], push=.05), vfx=[SKYP()], sound="hit")
S("pizzaface", 236, "darkT", [], cam([3, 43.5, -22], [3.8, 43, -15.4], push=.12), vfx=[BABYD(3, 43.6, -22, 1.9, mood="happy", mouth="chew", sauce=True), FD("pizza", 4.7, 42.0, -20.2, .55, rot=[0, -15, 20]), HIGH()])
# ==== E. every single bite
snd(244, Q("bell_pop", 0, gain=-6)); snd(248, *[Q("pop_b", 6 + i * 9) for i in range(6)]); snd(255, Q("groan", 4, gain=-6)); snd(261, Q("spoon", 10), Q("bell_pop", fr(266) - fr(261))); snd(267, Q("drip", 8), Q("drip", 18), Q("drip", 30)); snd(273, Q("spoon", 8), Q("bell_pop", fr(282) - fr(273))); snd(283, *[Q("click", i * 8) for i in range(4)]); snd(287, Q("whoosh_short")); snd(291, Q("clock_tick", 0, dur="shot")); snd(295, Q("fire", 10, dur="shot"), Q("pop", 10)); snd(302, Q("pop_b", 6), Q("pop_b", 14), Q("pop_b", 22)); snd(307, Q("pop_soft"), Q("bell_pop", fr(314) - fr(307)))
PAIRM = lambda **k: MN(5, 46, -28, 5.4, k=-.6, halo=.5, **k)
S("notgreedy", 244, "darkT", [], cam([4.4, 45, -26], [3, 43.8, -8], push=.08), vfx=[PAIRM(mood="sad", look=(-.9, -.6), mouth="smile"), BABYD(3.2, 43.6, -24, 1.7, mood="happy", look=(1, .5), mouth="smile"), HIGH()], sound="hit")
S("everybite", 248, "darkT", [], cam([4.0, 44.4, -26], [2, 43.4, -7], push=.05), vfx=[MN(6.2, 46.4, -28, 5, k=-.5, halo=.5, moods=[[0, "open", -.6, -.6]], mouths=[[0, "o"]]), BABYD(1.8, 42.6, -23, 1.8, mood="happy", mouth="eat", sauce=True), FEED("pizza", (13, 41, -22), (8.6, 45.4, -25), 6, every=9, dur=9, s=.75), FEED("pizza", (8.6, 45.4, -25), (1.8, 42, -21.2), 6, f0=9, every=9, dur=12, s=.75, arc=2.2), HIGH()])
S("amonth", 255, "darkT", [], cam([8.6, 45.2, -28], [7.4, 43.8, -14.8], push=.1), vfx=[MN(6.2, 46.4, -28, 5, k=-.62, halo=.45, moods=[[0, "sleepy", 0, -.6]], mouth="sad"), HIGH()], sound="hit")
S("gavesoup", 261, "darkT", [T("kid", -2.4, yaw=160, clips=[HELD("reachForward")])], TC(), vfx=[PAIRM(moods=[[0, "open", -.7, -.7]], mouths=[[0, "o"]]), BABYD(2.2, 42.6, -21, 1.4, mood="open", look=(-.9, -.6), mouth="o"), SKYP(), BOWL(-1.4, 38.6, -10, .9, path=[[6, -2.2, 37.4, -10], [30, -.6, 40.4, -14]])])
S("cry", 267, "darkT", [], cam([8.2, 46, -28], [6.6, 44.8, -15.6], push=.1), vfx=[MN(5, 46.4, -28, 5.4, k=-.5, halo=.6, moods=[[0, "open", -.4, -.4], [12, "sad", -.2, -.3]], mouths=[[0, "o"], [14, "smile"]], tears=12), HIGH()], sound="hit")
FS = fr(282) - fr(273)
S("firstspoon", 273, "darkT", [], cam([4.2, 44.4, -26], [2, 43.6, -7.5], push=.06), vfx=[MN(5.4, 46.6, -28, 5, k=-.5, halo=.55, mood="sad", look=(-1, -.8), mouth="smile", tears=1), BABYD(1.6, 42.4, -23, 1.8, moods=[[0, "open", .6, .2], [FS, "happy"]], mouths=[[0, "open"], [FS, "chew"]]), FD("spoon", 0, 0, 0, .36, path=[[6, 7, 44.6, -21], [FS, 1.9, 42.0, -20.6]], rot=[0, 180, 0], show=[0, FS + 4]), HIGH()])
S("climbdown", 283, "dark", [CLIMB("kid", 9, 1.5, 34, face="worried")], cam([0, 7, -9], [2.4, 6.4, 1.6], push=.02, to=[2.4, 4.6, 1.6]), vfx=[props(*LAD(0, -8, 40))], sound="whoosh")
S("told", 287, "dark", [A("kid", 0, -6, 180, "blank", clips=[HELD("armsUp")], talk=False)], cam([0, 5.6, -12], [.8, 6, 4], push=.06), crowds=[crowd([-9, -26, 9, -11], 44, "water", 0, 0, 41, mood="stunned")], sound="hit")
S("noword", 291, "dark", [A("mayor", 0, -5, 0, "hollowShock", faces=[(293, "worried")], talk=False)], cam([0, 5, -5], [.6, 5, 3.4], push=.08), crowds=[crowd([-9, -24, 9, -9], 34, "fire", 0, 0, 42, mood="stunned")], sound="hit")
S("oven", 295, "barn", [A("bald", 1.8, -5.6, -30, "happyArcs", clips=[HELD("reachForward")], talk=False)], cam([0, 4.6, -7], [-.6, 5.4, 4.4], push=.08), vfx=[props(*FIREP(-1, -9.4)), *[{**q, "show": [10, 9999]} for q in FL(-1, -9.4)], FD("bread", -.6, 3.2, -4, .8, rot=[0, 20, 0], bob=.1), FD("bread", -2.2, 1.0, -4, .8, rot=[0, -20, 0])], setParams={"lit": 1}, lookOverrides=LATEIN, sound="hit")
S("teacherp", 302, "kitchen", [A("teacher", 0, -6, 0, "bigHappy", clips=[HELD("presentPlate")], talk=False)], cam([0, 4.9, -5], [.8, 5.4, 4], push=.08), vfx=[FD("pancakes", -1.9, 5.2, -4, .62), FD("pancakes", 1.9, 5.2, -4, .62), FEED("pancakes", (0, 9, -4.6), (0, 6.6, -5.4), 3, every=9, dur=10, s=.4, stay=True)], sound="hit")
S("mayorcake", 307, "dark", [A("mayor", 0, -6, 0, "worried", clips=[HELD("holdFront")], talk=False), A("bride", -2.6, -7.4, 25, "angryFrown", talk=False), A("groom", 2.6, -7.4, -25, "angryFrown", talk=False)], cam([0, 4.9, -5], [.6, 5.2, 4], push=.07), vfx=[FD("halfcake", .3, 2.9, -3.6, .5, rot=[0, -28, 0])], lookOverrides=WARM, sound="hit")
# ==== F. the biggest moon
snd(318, *[Q("click", i * 6) for i in range(8)], Q("crowd_cheer", 0, dur="shot", gain=-4)); snd(325, *[Q("pop_b", i * 5, gain=-2) for i in range(8)]); snd(330, Q("transition"), Q("bell_pop", 10)); snd(334, Q("riser", fr(342) - fr(334), gain=-1)); snd(338, Q("rumble", 0, dur="shot", gain=3), Q("boom", fr(342) - fr(338), gain=2), Q("crowd_cheer", fr(342) - fr(338), gain=1)); snd(347, Q("bell_pop", fr(351) - fr(347))); snd(353, Q("whoosh_air", 0, gain=-3)); snd(357, Q("bell_pop", 6)); snd(364, Q("pop_soft")); snd(368, Q("riser_fear", 0, gain=-6), Q("pop", fr(375) - fr(368))); snd(376, Q("splash", 8), Q("pop_c", 12), Q("pop_c", 18)); snd(381, Q("whoosh_air", 0, gain=-2), Q("pop", fr(389) - fr(381))); snd(390, *[Q("pop_b", i * 5) for i in range(5)]); snd(393, Q("bell_pop", fr(394) - fr(393)))
WHO = ["kid", "baker", "teacher", "fireman", "girl", "butcher", "mayor"]
S("wholetown", 318, "dark", [CLIMB(("kid", "bald", "teacher", "fireman", "girl")[i], 17.5 - i * 5.8, 20.5 - i * 5.8, 60, face=("bigHappy", "laugh", "happyArcs", "bigHappy", "laugh")[i]) for i in range(4)], cam([0, 13, -9], [5, 8, 11], push=.04), vfx=[props(*LAD(0, -8, 50))], lookOverrides=WARM, sound="whoosh")
SU = fr(330) - fr(325)
S("fedboth", 325, "top", [T("kid", -2.8, yaw=165, clips=[HELD("cheerLoop")]), T("bald", -.2, z=-7, yaw=178, clips=[HELD("cheerLoop")])], TC(push=.03), vfx=[MN(**TM, k=-.5, phases=[[0, -.5], [SU, .5]], mood="happy", mouth="eat", roll=0), BABY(-2.4, 44.6, -24, 1.7, mood="happy", mouth="eat"), FEED(["pizza", "pancakes", "soup", "bread"], (0, 38, -10), (4, 44.4, -23), 12, every=4, dur=12, s=.7, arc=1.5, sf=[3, 0, 0]), FEED(["pancakes", "pizza"], (-2, 38, -10), (-2.4, 43.8, -22), 6, every=8, dur=12, s=.6, arc=1), SKYP()], sound="hit")
S("sunup", 330, "dawnT", [], cam([.9, 42.6, -26], [-1, 41, 4], push=.05), vfx=[MN(3.2, 45.4, -28, 5.6, k=1, moods=[[0, "happy"], [22, "sleepy"], [34, "sleep"]], mouth="smile", halo=.15, gain=.15), BABY(-3.6, 42, -25, 1.8, mood="sleep", mouth="none", halo=.1, gain=.15, pacifier=True), props(*PUFF())], sound="whoosh")
S("nextnight", 334, "fieldNW", [UP("grandma", -1.8, -5, 172), UP("boy", 1.5, -5, 186)], cam([0, 17, -60], [-.3, 4.6, 7], push=.02), vfx=[MN(0, 0, -120, 34, path=[[0, 0, -20, -120], [fr(338) - fr(334) + 30, 0, 26, -120]], mood="sleep", mouth="smile", halo=.5), props(*STARS(-200, 60))])
S("biggest", 338, "fieldNW", [], cam([0, 26, -120], [0, 9, 2], push=.05, shake=SHK(.3, 40)), vfx=[MN(0, 34, -120, 32, path=[[0, 0, 22, -120], [fr(342) - fr(338) + 8, 0, 38, -120]], moods=[[0, "sleepy"], [fr(341) - fr(338), "happy"]], mouths=[[0, "smile"], [fr(341) - fr(338), "open"]], halo=.55), props(*STARS(-200, 60))], crowds=[crowd([-13, -44, 13, -16], 60, "fire", 180, .9, 51)], sound="whoosh")
S("twomoons", 347, "fieldNW", [A("kid", 0, -5, 0, "bigHappy", clips=[HELD("armsUp")], talk=False)], cam([.4, 11.6, -30], [.4, 5, 5.4], push=.03), vfx=[MN(5, 27, -46, 7.6, mood="happy", mouth="smile"), BABY(-7, 23.4, -42, 2.8, mood="happy", mouth="smile"), props(*STARS())], sound="hit")
S("bright", 353, "night", [A("girl", 0, -8, 0, "worried", faces=[(357, "happyArcs")], clips=[("walk", -1000)], to=[.4, -3], talk=False)], cam([.2, 7.4, -14], [1.4, 4, 5.4], push=.03), vfx=[MN(3.6, 25, -44, 7.6, mood="open", look=(-.4, -.8), mouth="smile", halo=.8, gain=.42), props(*STARS())])
S("walkhome", 359, "night", [], cam([3.6, 26, -44], [2, 21, -14], push=.06), vfx=[MN(3.6, 25, -44, 7.6, moods=[[0, "open", -.3, -.6], [16, "open", 0, 0, 1]], mouth="smile", halo=.8, gain=.42), props(*STARS())], sound="hit")
S("littleone", 364, "top", [], cam([0, 43.5, -22], [.8, 42.9, -14.6], push=.08), vfx=[BABY(0, 43.6, -22, 1.9, moods=[[0, "open", 1, 0], [14, "open", -1, 0], [24, "open", 0, 0]], mouth="none", pacifier=True), HIGH()], sound="whoosh")
VG = fr(375) - fr(368)
S("vegetables", 368, "top", [T("bald", -2.4, yaw=150, clips=[HELD("reachForward")])], cam([.2, 41, -16], [-.6, 40, 2], push=.06), vfx=[BABY(1.7, 43.2, -18, 2.2, moods=[[0, "open", -.7, -.5], [VG - 20, "scared", -.7, -.5]], mouths=[[0, "o"], [VG - 20, "sad"]]), FD("broccoli", 0, 0, 0, .72, path=[[4, -1.6, 38.8, -10.4], [VG, .5, 41.2, -14.6]]), SKYP()])
S("notwell", 376, "top", [], cam([0, 43.5, -22], [-.6, 42.8, -14], push=.05, shake=SHK(.5, 20, 8)), vfx=[BABY(0, 43.8, -22, 2, moods=[[0, "sad"], [8, "angry"]], mouths=[[0, "sad"], [8, "wide"]], shake=.05), FEED(["broccoli", "carrot"], (0, 43, -20.2), (0, 40.6, -11), 8, f0=8, every=4, dur=13, s=.55, st=[4, 1.5, 0], arc=1, twist=2), HIGH()], sound="hit")
HD = fr(389) - fr(381)
S("green", 381, "fieldW", [A("mayor", 0, -5, 0, "smug", faces=[(389, "hollowShock")], talk=False)], cam([0, 4.9, -5], [.7, 5.2, 4.6], push=.06, shake=IMPACT(HD)), vfx=[FEED("broccoli", (.2, 24, -5), (0, 6.2, -5), 1, f0=HD - 16, dur=16, s=.8, stay=True, twist=0), props(*TOWNH())])
S("notrain", 390, "fieldW", [A("teacher", -1.7, -5.5, 10, "worried", clips=[HELD("holdFront")], talk=False), A("fireman", 2, -7, -10, "scream", clips=[HELD("armsUp")], talk=False)], cam([0, 6.6, -9], [.6, 5.4, 6], push=.05), vfx=[RAINB(26, 2, -14, -12, .9), props(*UMB(-1.7, 4.8, -4.2), *TOWNH())], sound="whoosh")
S("broccoli", 393, "fieldW", [A("mayor", 0, -5, 0, "deadpan", talk=False)], cam([0, 4.9, -5], [.5, 5.3, 4], push=.06), vfx=[FD("broccoli", 0, 6.2, -5, .8), RAINB(12, 7, -6, -14, 1), props(*TOWNH())], sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if a.get("blink") is not False and len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/words.wav", "names": [], "sfx": ["Boom"], "endHoldFrames": 44, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
