"""Writes story.json for "Goodnight, House". usage: python projects/house/make_story.py
Places and small props come from the giant, statue, words and sky stories; the living houses are the "alive" effect."""
import os, re
_D = os.path.dirname(os.path.abspath(__file__))
_src = lambda p: open(os.path.join(_D, "..", p, "make_story.py"), encoding="utf-8").read().split("\n# ==== A.")[0]
exec(_src("giant"))
HERE = _D
def _take(p, *names):
    t = _src(p)
    for n in names: exec(re.search(r"^(?:def %s\(|%s = ).*\n(?:[ \t]+.*\n)*" % (n, n), t, re.M).group(0), globals())
_take("statue", "DUCK", "FENCE"); _take("words", "NIN", "WARM", "STARS", "TOWNH"); _take("sky", "CL")
SCENES["fieldW"] = PLACE("field", "DAY_SUN", SUN, focus=(0, 10, -24), extent=70)
SCENES["fieldNW"] = PLACE("field", "NIGHT_EMBER", WARM, .8, focus=(0, 10, -24), extent=70)
GREY = {**SUN, "sky": {**SUN["sky"], "top": "#141c34", "horizon": "#46567a", "haze": "#5a6a8a", "cloudLight": "#4a5674", "cloudDark": "#161c30", "cloudCover": .85}, "fog": {"color": "#3e4c6c", "density": .0052},
        "lights": {"hemi": {"sky": "#8fa2d4", "ground": "#444a5c", "intensity": 1.6}, "key": {"color": "#dfe6ff", "intensity": 2.1, "from": [.35, .6, .75], "shadow": True}}}
SCENES["storm"] = PLACE("field", "NIGHT_EMBER", GREY, .5, focus=(0, 10, -24), extent=70)
DAWN = {**SUN, "sky": {**SUN["sky"], "top": "#4a9af0", "horizon": "#ffe0a8", "haze": "#fff0c8", "cloudLight": "#fff4e0", "cloudDark": "#ffd0b0"}, "fog": {"color": "#ffe8c4", "density": .0016},
        "lights": {"hemi": {"sky": "#fff0e0", "ground": "#b0a084", "intensity": 1.35}, "key": {"color": "#ffe2a8", "intensity": 3.1, "from": [.7, .5, .55], "shadow": True}}}
SCENES["dawn"] = PLACE("field", "DAY_SUN", DAWN, focus=(0, 10, -24), extent=70)
KINDS = {"a": dict(house=dict(color="#ffd98a", roof="#e2553d", style="plaster", seed=3), shoes="#3a8aff"), "b": dict(house=dict(color="#ffb8c8", roof="#4f7fb8", style="siding", seed=8), shoes="#ffd23a"),
         "c": dict(house=dict(color="#b8e0f8", roof="#d9663a", style="plaster", seed=12), shoes="#ff5a4a"), "d": dict(house=dict(color="#cfeccb", roof="#3f8f86", style="siding", seed=21), shoes="#ff8ac0"),
         "baker": dict(house=dict(color="#ffc9a2", roof="#3f8f86", style="plaster", seed=5), shoes="#ffffff"),
         "mayor": dict(house=dict(color="#fff1d6", roof="#5a4ac0", style="plaster", seed=9, w=14, floors=3), monocle=True, bow=[0, 13.0, 5.3], bowColor="#5a4ac0", shoes="#22242c", legs="#22242c"),
         "school": dict(house=dict(color="#ffffff", roof="#4f7fb8", style="brick", seed=4, w=15), lid="#c8705a", sign=True, shoes="#ffd23a", legs="#3a4a7a"),
         "old": dict(kind="old"), "nice": dict(kind="old", scarf=True, fixed=True), "light": dict(kind="lighthouse")}
def AL(k, x=0, z=-20, mood="open", yaw=0, look=(0, 0), **kw):   # a living house
    m = kw.pop("moods", None) or [[0, mood, *look]]; q = {"type": "alive", **KINDS[k], "x": x, "z": z, "moods": [[fr(a[0][0]) - fr(a[0][1]) if isinstance(a[0], tuple) else a[0], *a[1:]] for a in m], **kw}
    if "path" not in kw or "yawed" in kw: q["yaw"] = yaw
    q.pop("yawed", 0); return q
PATH = lambda *p: [{"f": a, "x": b, "z": c} for a, b, c in p]
RAIN = lambda n=2600: {"type": "rain", "count": n, "box": [50, 36, 40], "centre": [0, 16, -23], "length": 4.5}
def BOLT(x, z, f0, y=44, s=1): return {**props(*[B(x + (a + b) / 2 * s, y - i * 5.2 * s - 2.6 * s, z, .9 * s, 6.4 * s, .3, "#f4f8ff", glow=1, rotZ=(a - b) * -9) for i, (a, b) in enumerate([(0, 3), (3, -1), (-1, 3.4), (3.4, 0), (0, 3), (3, 1)])]), "show": [f0, f0 + 7]}
DARKC = lambda y=30, z=-52: [dict(shape="cyl", pos=[-34 + i * 13, y + (i * 7 % 6), z - (i * 5 % 11)], size=[8.5 + i % 3, 7], color="#2a3350", tex="flat") for i in range(0)]
SHOES = lambda x, y, z, s=1: [q for a in (-1, 1) for q in (dict(shape="box", pos=[x + a * .75 * s, y + .4 * s, z], size=[1.0 * s, .8 * s, 1.9 * s], color="#ff5a4a", tex="plaster", round=.3 * s), dict(shape="box", pos=[x + a * .75 * s, y + .06 * s, z], size=[1.1 * s, .24 * s, 2.0 * s], color="#ffffff", tex="flat", round=.1), dict(shape="box", pos=[x + a * .75 * s, y + .85 * s, z - .45 * s], size=[.8 * s, .5 * s, .8 * s], color="#ff5a4a", tex="plaster", round=.2 * s), B(x + a * .75 * s, y + .82 * s, z + .25 * s, .7 * s, .08, .12 * s, "#ffffff", tex="flat"))]
def LOO(x, z, s=1): return [dict(shape="cyl", pos=[x, .9 * s, z], size=[.75 * s, 1.8 * s, .55 * s], color="#ffffff", tex="flat"), dict(shape="cyl", pos=[x, 1.95 * s, z + .1 * s], size=[1.15 * s, .5 * s, .9 * s], color="#ffffff", tex="flat"), dict(shape="cyl", pos=[x, 2.26 * s, z + .1 * s], size=[1.18 * s, .16 * s], color="#e8f0f8", tex="flat"), dict(shape="box", pos=[x, 3.2 * s, z - 1.15 * s], size=[2.3 * s, 2.3 * s, .9 * s], color="#ffffff", tex="flat", round=.2 * s), dict(shape="box", pos=[x, 4.4 * s, z - 1.15 * s], size=[2.5 * s, .3 * s, 1.1 * s], color="#ffd23a", tex="flat", round=.1), B(x + .7 * s, 3.9 * s, z - .66 * s, .5 * s, .16 * s, .16 * s, "#ffc83a", tex="flat")]
HEART = lambda x, y, z, s=1: [dict(shape="cyl", pos=[x + a * .42 * s, y + .3 * s, z], size=[.56 * s, .4], color="#ff4a7a", tex="flat", rotX=90) for a in (-1, 1)] + [B(x, y - .1 * s, z, 1.0 * s, 1.0 * s, .4, "#ff4a7a", tex="flat", rotZ=45)]
CASE = lambda x, z, c="#a9683a": [dict(shape="box", pos=[x, 1.3, z], size=[2.6, 2.2, 1.1], color=c, tex="plaster", round=.2), B(x, 2.6, z, .9, .18, .2, "#3a2a20"), *[B(x + a, 1.3, z + .57, .25, 2.2, .06, "#ffd98a") for a in (-.8, .8)]]
FIREP = lambda x, z: [B(x, 3.4, z, 8, 6.8, 1.6, "#b8503a", tex="brick"), B(x, 2.6, z + .7, 4.8, 4.4, .6, "#1c1418", tex="flat"), B(x, 6.9, z + .2, 9, .6, 2.4, "#7a4e2e"), *[dict(shape="cyl", pos=[x + a, .7 + b, z + 1.2], size=[.36, 3.2], color="#7a4e2e", rotZ=90, rotY=c) for a, b, c in ((0, 0, 8), (.1, .6, -10))]]
FL = lambda x, z: [{"type": "flame", "pos": [x + a, 1.2, z + 1.3], "size": s} for a, s in ((-.8, 1.5), (.2, 2.1), (1, 1.4))]
SHK = lambda a, n=40, f=0: [{"f0": f, "f1": f + n, "ampDeg": [a, a], "mode": "alt", "decay": .9}]
UP = lambda ch, x, z, yaw=0, face="mouthSmall", **kw: A(ch, x, z, yaw, face, clips=[*kw.pop("clips", []), HELD("lookUp")], talk=False, **kw)
G4 = [("a", -14, -34), ("b", 0, -40), ("c", 14, -35)]

# ==== A. the rule
RA = fr(12) - fr(9)
snd(0, Q("pop_soft")); snd(3, Q("pop_c", 4)); snd(9, Q("whoosh_quick"), Q("rumble", 0, dur="shot", gain=3)); snd(12, Q("pop_soft")); snd(15, Q("bell_pop", 4)); snd(20, Q("pop"), Q("pop_b", 12)); snd(23, *[Q("boom", i * 9, gain=-6) for i in range(3)]); snd(26, Q("drip", 8), Q("drip", 22)); snd(30, Q("click")); snd(35, Q("transition", 0, gain=-4)); snd(41, Q("bell_pop", fr(42) - fr(41), gain=-2))
S("town", 0, "fieldW", [A("kid", 0, -6, 0, "neutralTalk")], cam([0, 9.4, -30], [1.6, 5, 10], push=.06, whip=-8), vfx=[AL(k, x, z, "open", -x * 1.2, look=(-x / 20, -.3)) for k, x, z in [("a", -8.6, -27), ("c", 8.6, -28)]] + [AL("b", 0, -46, "happy")], sound="whoosh")
S("mean", 3, "fieldW", [A("butcher", -4.6, -7, 145, "angryTalk", clips=[("pointUp", 4)], talk=False)], cam([.6, 8.2, -20], [-2, 5, 6], push=.08), vfx=[AL("b", 1.6, -21, "sad", -12, look=(-.4, -.8))], sound="hit")
S("runs", 9, "fieldW", [A("butcher", -5, -12, 80, "scream", clips=[("armsUp", 10)], talk=False)], cam([1, 8, -20], [2, 6, 9], push=.05), vfx=[AL("b", path=PATH((0, -3, -21), (RA, 16, -25)), mood="scared", stride=8, leanF=.16), DUST(-2, -20, 12, 6)], sound="whoosh")
S("kidding", 12, "fieldW", [A("kid", -1.4, -4, 5, "deadpan", talk=False)], cam([0, 6.2, -8], [.8, 5, 5], push=.08), vfx=[AL("a", 4.6, -20, "open", -12, look=(-.7, -.7))])
S("alive", 15, "fieldW", [], cam([0, 9.4, -30], [2, 5, 8], push=.1), vfx=[AL("c", -8, -30, "happy", 8, hop=16, hopH=1.6), AL("d", 8, -30, "happy", -8, hop=19, hopH=1.6), AL("mayor", 0, -52, "open")], sound="whoosh")
EY = fr(23) - fr(20)
S("eyes", 20, "fieldW", [], cam([0, 13.0, -20], [1, 12.4, -1], push=.1), vfx=[AL("a", 0, -20, moods=[[0, "open", -1, 0], [EY // 3, "open", 1, 0], [2 * EY // 3, "open", 0, 0]])], sound="hit")
S("legs", 23, "fieldW", [], cam([0, 2.6, -18], [3, 1.8, -5], push=.06), vfx=[AL("d", 0, -20, march=18)], sound="hit")
S("feelings", 26, "fieldW", [A("girl", -4.2, -10.5, 150, "worried", clips=[HELD("reachForward")], talk=False)], cam([0, 8.6, -20], [1.4, 6, 4], push=.08), vfx=[AL("c", 1, -20, "sad", -5, look=(-.3, -.6), tears=1)])
S("onerule", 30, "fieldW", [A("mayor", 0, -5, 0, "angryTalk", clips=[("handUpQuick", 32)])], cam([0, 5, -5], [.8, 5, 4], push=.08), vfx=[AL("b", -6, -26, "open", 10, look=(.3, -.4)), AL("a", 8, -28, "open", -10, look=(-.3, -.4))], sound="hit")
S("night", 35, "fieldNW", [A("girl", -2, -8, 165, "blank", talk=False)], cam([0, 7.8, -20], [-1.6, 4.6, 6], push=.08), vfx=[AL("a", 1, -21, "sleepy", 0, look=(-.3, -.5), house=dict(color="#ffd98a", roof="#e2553d", style="plaster", seed=3, lit=.8)), props(*STARS())])
S("goodnight", 41, "fieldNW", [], cam([0, 12.4, -20], [-1, 11.6, .5], push=.08), vfx=[AL("a", 0, -20, moods=[[0, "happy"], [((42, 41)), "sleep"]] if 0 else [[0, "happy"], [fr(42) - fr(41) + 8, "sleep"]], house=dict(color="#ffd98a", roof="#e2553d", style="plaster", seed=3)), props(*STARS())], sound="hit")
# ==== B. the baker, the mayor, the school
snd(43, Q("pop_c", 8)); snd(47, Q("transition"), Q("bark", 40, gain=-8)); snd(59, Q("bell_pop", 2)); snd(65, *[Q("pop_b", i * 9) for i in range(4)]); snd(70, *[Q("pop", i * 9) for i in range(4)]); snd(74, Q("bell_pop", 2)); snd(77, Q("whoosh_quick"), Q("rumble", 0, dur="shot", gain=2), Q("crowd_cheer", 0, dur="shot", gain=-1)); snd(83, Q("pop_soft"))
S("forgot", 43, "fieldNW", [A("baker", -2.4, -7, 60, "sleepy", clips=[("walk", -1000)], to=[1.2, -6], talk=False)], cam([0, 7.6, -20], [1, 4.8, 5], push=.06), vfx=[AL("baker", 0, -21, moods=[[0, "open", 0, -.8], [22, "angry", 0, -.8]]), props(*STARS())], sound="hit")
S("bedfield", 47, "fieldW", [LIE("baker", 0, -4, "sleep", faces=[(52, "blank"), (56, "hollowShock")], talk=False)], cam([0, 3, -5], [2.6, 7.4, 4], push=-.35), vfx=[props(*BED(0, -4, "#3a6aa8", True), *DUCK(4.4, -3), *DUCK(5.8, -4.6, .7), *FENCE(-18), *TREE(-12, -16))], sound="whoosh")
S("fancy", 59, "fieldW", [A("mayor", -5, -9, 20, "smug", talk=False)], cam([0, 12.6, -24], [2, 4.6, 10], push=.08), vfx=[AL("mayor", 1.4, -26, "open", 0, look=(0, .4))], sound="hit")
S("fourtimes", 65, "fieldNW", [A("mayor", -2, -8, 165, "blank", clips=[("handUpQuick", 65), ("handUpQuick", 67), ("handUpQuick", 69)], talk=False)], cam([0, 11.4, -22], [-1, 4.6, 8], push=.06), vfx=[AL("mayor", 1, -25, "sleepy", 0, look=(-.2, -.5)), props(*STARS())])
S("bathrooms", 70, "kitchen", [A("mayor", 0, -7, 0, "smug", clips=[HELD("armsUp")], talk=False)], cam([0, 4.4, -5], [1, 6.2, 6.6], push=.08), vfx=[{**props(*LOO(-2.7 + i * 1.8, -3.4 + abs(i - 1.5) * .4, .62)), "show": [i * 9, 9999]} for i in range(4)], sound="hit")
S("school", 74, "fieldW", [A("teacher", -4, -9, 15, "blank", talk=False)], cam([0, 8.8, -22], [1, 5, 7], push=.08), vfx=[AL("school", 0, -23, "open", look=(1, 0))])
SR = fr(83) - fr(77)
S("monday", 77, "fieldW", [A("boy", -2.4, -4, 150, "blank", clips=[HELD("cheerLoop")], talk=False), A("girl", 2.4, -4, 200, "blank", clips=[HELD("cheerLoop")], talk=False)], cam([0, 7.4, -24], [0, 5.4, 7], push=.05), vfx=[AL("school", path=PATH((0, -9, -22), (SR, 13, -36)), mood="scared", stride=8, leanF=.14), DUST(-6, -20, 14, 6)], sound="whoosh")
S("nobodystop", 83, "fieldW", [A("teacher", 0, -5, 0, "deadpan", clips=[("wave", 84)], talk=False)], cam([0, 5, -5], [.8, 5, 4.4], push=.08), vfx=[AL("school", path=PATH((0, 6, -60), (60, 20, -90)), stride=8)], sound="hit")
# ==== C. the house nobody wants
snd(88, Q("riser_fear", 0, gain=-5)); snd(100, Q("groan", 0, gain=-3)); snd(102, Q("groan", 4, gain=-1)); snd(104, Q("pop")); snd(109, Q("pop_c"), Q("hiss", 0, gain=-10)); snd(114, *[Q("boom", i * 11, gain=-8) for i in range(4)]); snd(123, Q("pop_soft")); snd(129, Q("bell_pop", fr(134) - fr(129))); snd(135, Q("transition", 0, gain=-4)); snd(142, Q("clock_tick", 0, dur="shot")); snd(144, Q("bell_pop", fr(151) - fr(144), gain=-3)); snd(152, Q("fire", 0, dur="shot", gain=-2)); snd(159, Q("pop_soft", 10))
S("endstreet", 88, "fieldW", [A("kid", -1.8, -4, 165, "blank", talk=False)], cam([.6, 7.6, -30], [-1, 5, 7], push=.1), vfx=[AL("old", 2, -34, "sad", -4, look=(0, -.6))])
S("old", 100, "fieldW", [], cam([0, 11, -20], [-4, 5, 4], push=.1), vfx=[AL("old", 0, -20, "open", 6)], sound="hit")
S("crooked", 102, "fieldW", [], cam([0, 14, -20], [6, 9, 3], push=.08), vfx=[AL("old", 0, -20, "open", 12, tilt=.09, look=(.4, -.3))], sound="hit")
S("oneeye", 104, "fieldW", [], cam([0, 12.2, -15], [.6, 12, .4], push=.14), vfx=[AL("old", 0, -20, moods=[[0, "open", -.8, 0], [18, "open", 0, 0]])], sound="hit")
S("soup", 109, "fieldW", [A("boy", 0, -5, 10, "disgust", talk=False)], cam([0, 4.9, -6], [-.8, 5, 5.4], push=.08), vfx=[AL("old", 2.4, -26, "sad", -8, look=(-.4, -.7), smoke=0)])
S("nextto", 114, "fieldW", [], cam([0, 9, -28], [0, 6, 7], push=.05), vfx=[AL("old", 0, -28, "sad", look=(-.2, -.6)), AL("b", path=PATH((8, -10, -30), (52, -17, -31)), face=False, yawed=1, mood="angry", look=(1, 0), stride=6), AL("c", path=PATH((14, 10.4, -30), (58, 17.4, -31)), face=False, yawed=1, mood="scared", look=(-1, 0), stride=6)])
S("nomoney", 123, "fieldW", [A("kid", -1.9, -5, 10, "worried", talk=False), A("grandma", 1.9, -5, -10, "worried", clips=[("shrugOut", 126)], talk=False)], cam([0, 4.6, -5], [.8, 5, 5.4], push=.08), vfx=[props(*CASE(-4.4, -4.6), *CASE(4.4, -4.8, "#3a6aa8"), *TOWNH())])
S("guess", 129, "fieldW", [A("kid", -2.2, -7, 175, "blank", talk=False), A("grandma", 2.2, -7, 185, "blank", talk=False)], cam([0, 9.4, -20], [.6, 5, 7], push=.08), vfx=[AL("old", 0, -22, moods=[[0, "sad", 0, -.6], [fr(132) - fr(129), "open", 0, -.6]]), props(*CASE(-5, -7), *CASE(5, -7, "#3a6aa8"))], sound="hit")
S("firstnight", 135, "fieldNW", [A("kid", -2, -8, 160, "blank", clips=[("handUpQuick", 140)], talk=False)], cam([0, 8.8, -20], [-1.4, 4.6, 6.4], push=.08), vfx=[AL("old", 1, -21, "open", look=(-.3, -.7)), props(*STARS())])
S("nothing", 142, "fieldNW", [], cam([0, 12.2, -15], [-.6, 12, 1.6], push=.05), vfx=[AL("old", 0, -20, "open"), props(*STARS())], sound="hit")
S("shoes", 144, "barn", [A("kid", 0, -6, 0, "blank", faces=[(151, "bigHappy")], clips=[HELD("holdFront")], talk=False)], cam([0, 4.4, -5], [.8, 5.4, 4], push=.08), vfx=[props(*SHOES(0, 2.9, -3.8, .9)), STEAM((0, 4.6, -3.6), 8, 2.4, "#ffffff", .35)], lookOverrides=LATEIN)
S("byfire", 152, "barn", [], cam([0, 2.6, -5], [2.2, 4.4, 4.4], push=.12), vfx=[props(*FIREP(0, -8), *SHOES(0, .3, -4)), *FL(0, -8)], lookOverrides=NIN, sound="hit")
S("nobodytold", 159, "fieldW", [A("kid", -2.6, -6, 150, "blank", talk=False)], cam([0, 10, -20], [-1, 5, 6], push=.08), vfx=[AL("old", 1, -20, moods=[[0, "open", -.4, -.6], [14, "open", 1, .3]])])
# ==== D. friends
HAF = fr(190) - fr(184)
snd(165, *[Q("click", 6 + i * 9, gain=3) for i in range(4)]); snd(170, Q("whoosh_short", 0), Q("bell_pop", 12)); snd(176, Q("pop_b")); snd(184, Q("riser", HAF, lead=.8, gain=-6), Q("pop", HAF), Q("bell_pop", HAF)); snd(191, Q("thunder", 0, gain=2), Q("rain_light", 0, dur="shot")); snd(195, Q("thunder", 10, gain=4), Q("rain_heavy", 0, dur="shot", gain=-2)); snd(202, Q("thunder", 4, gain=7), Q("boom", 5, gain=4), Q("rain_heavy", 0, dur="shot", gain=-4)); snd(213, Q("rumble", 0, dur="shot", gain=4), Q("whoosh_quick")); snd(216, Q("rumble", 0, dur="shot")); snd(219, Q("rain_heavy", 0, dur="shot", gain=-1)); snd(233, Q("rain_heavy", 0, dur="shot", gain=-5)); snd(238, Q("rain_heavy", 0, dur="shot", gain=-5), Q("rumble", 0)); snd(242, Q("rain_light", 0, dur="shot"), Q("riser_fear", 0))
HAM = lambda x, y, z: [C(x, y, z, .14, 2.6, "#c89058", rotZ=-50), dict(shape="box", pos=[x - 1.1, y + 1.0, z], size=[.8, 1.5, .8], color="#7a8494", tex="flat", round=.1, rotZ=-50)]
S("fixed", 165, "fieldW", [A("kid", 3.0, -12.4, 215, "happyArcs", clips=[HELD("reachForward")], talk=False)], cam([.4, 6.8, -16], [3, 6, 3.6], push=.08), vfx=[AL("nice", 0, -20, "open", look=(.6, -.9), scarf=False), props(*HAM(2.0, 4.6, -13.4))])
S("scarf", 170, "fieldW", [A("grandma", -4.4, -11, 30, "bigHappy", clips=[HELD("armsUp")], talk=False)], cam([0, 9.4, -20], [1, 6, 5], push=.08), vfx=[AL("nice", 1, -21, moods=[[0, "open", -.4, -.7], [16, "happy"]], hop=17, hopH=.7)], sound="hit")
S("joke", 176, "fieldW", [A("kid", -2.4, -6.4, 25, "bigHappy", clips=[("shrugOut", 180)]), ], cam([0, 7.8, -14], [1, 5, 5.4], push=.08), vfx=[AL("nice", 2.2, -20, "open", -6, look=(-.4, -.8))])
S("ha", 184, "fieldW", [], cam([1.4, 13.6, -20], [-3, 10, 7], push=.08, shake=IMPACT(HAF)), vfx=[AL("nice", 0, -20, moods=[[0, "open", 0, -.3], [HAF, "happy"]], smoke=HAF)])
S("storm", 191, "storm", [UP("kid", -1.6, -5, 10, "worried")], cam([0, 6.4, -8], [1, 4.4, 5], push=.08), vfx=[AL("nice", 4, -26, "scared", -10, look=(0, 1)), RAIN(1200)], sound="whoosh")
S("biggest", 195, "storm", [], cam([0, 18, -50], [2, 5, 10], push=.06, shake=SHK(.6, 50, 10)), vfx=[RAIN(), BOLT(-6, -60, 10, 46, 1.1), BOLT(9, -58, 28, 44, 1), AL("a", -8, -40, "scared", 10, look=(0, 1)), AL("d", 9, -42, "scared", -10, look=(0, 1))])
S("thunder", 202, "storm", [], cam([0, 9.6, -28], [-1.6, 6, 6], push=.06, shake=SHK(1.1, 60, 4)), vfx=[RAIN(), BOLT(0, -60, 4, 46, 1.2), BOLT(-12, -56, 44, 44, 1), *[AL(k, x, z, "scared", -x, look=(0, .3), shake=.14) for k, x, z in (("a", -7.4, -28), ("c", 7.4, -28), ("b", 0, -44))]], sound="hit")
RN = fr(216) - fr(213)
S("ran", 213, "storm", [], cam([0, 7, -20], [0, 4.4, 10], push=.03, shake=SHK(.7, 60)), vfx=[RAIN(), *[AL(k, path=PATH((0, x, z), (RN + 6, x2, z2)), mood="scared", stride=8, leanF=.14) for k, x, z, x2, z2 in (("a", -8, -34, -7, -9), ("c", 3, -38, 5.5, -13), ("d", 14, -50, 13, -28), ("b", -3, -56, -2, -31))]], sound="whoosh")
S("allofthem", 216, "storm", [A("butcher", -2, -5, 180, "blank", clips=[HELD("armsUp")], talk=False), A("girl", 2.2, -6, 180, "blank", talk=False)], cam([0, 7, -30], [0, 6, 6], push=.04), vfx=[RAIN(), *[AL(k, path=PATH((0, x, z), (40, x * 1.4, z - 26)), mood="open", stride=8, leanF=.14) for k, x, z in (("a", -10, -26), ("c", 9, -28), ("d", 0, -36), ("mayor", 16, -44), ("b", -16, -44))]])
TOWNR = lambda mood="stunned", face=0, n=40, s=21: [crowd([-10, -24, 10, -9], n, "water", face, 0, s, mood=mood), crowd([-10, -26, 10, -10], n // 2, "fire", face, 0, s + 3, mood=mood)]
S("inrain", 219, "storm", [A("baker", -2.8, -6, 8, "worried", talk=False), A("teacher", 0, -7, 0, "nervous", talk=False), A("fireman", 2.8, -6, -8, "worried", talk=False)], cam([0, 5.4, -8], [1.4, 6, 7], push=-.2), vfx=[RAIN()], crowds=TOWNR(), sound="whoosh")
S("comeback", 233, "storm", [A("mayor", 0, -5, 0, "scream", clips=[HELD("armsUp")], talk=False)], cam([0, 5.4, -5], [.8, 5, 4], push=.08), vfx=[RAIN()], crowds=TOWNR(), sound="hit")
S("four", 238, "storm", [A("mayor", -1.6, -5, 178, "blank", clips=[HELD("reachForward")], talk=False)], cam([1, 9, -30], [-1.6, 5, 6], push=.05), vfx=[RAIN(), AL("mayor", path=PATH((0, 3, -30), (50, 10, -66)), stride=9, leanF=.12)])
S("heard", 242, "storm", [A("kid", 0, -5, 0, "worried", faces=[(246, "mouthSmall")], talk=False)], cam([0, 4.9, -5], [.6, 4.9, 2.4], push=.08), vfx=[RAIN(1600)], crowds=TOWNR())
# ==== E. boom, boom, boom
for w in (247, 248, 249): snd(w, Q("boom", 3, gain=8), Q("splash", 4, gain=-2), Q("rain_light", 0, dur="shot"))
snd(250, Q("riser_burst", 0, gain=-3), Q("rain_heavy", 0, dur="shot", gain=-5)); snd(254, *[Q("boom", i * 12, gain=1) for i in range(4)], Q("rain_heavy", 0, dur="shot", gain=-4)); snd(261, Q("rumble", 0, dur="shot", gain=2)); snd(264, Q("clock_tick", 0, dur="shot"), Q("rain_light", 0, dur="shot")); snd(268, Q("groan", 8, gain=0), Q("bell_pop", fr(272) - fr(268))); snd(273, Q("whoosh_quick"), Q("crowd_panic", 0, dur="shot", gain=-6)); snd(277, Q("pop")); snd(279, Q("pop_b")); snd(281, Q("pop_c")); snd(283, Q("bark", fr(288) - fr(283), gain=-6), Q("pop", fr(288) - fr(283)))
FOOT = lambda s: [AL("nice", path=PATH((-40, 0, -24 - s), (40, 0, -12 - s)), stride=16)]
S("boom1", 247, "storm", [], cam([1, 2, -13], [5, 1.4, -3], push=.03, shake=SHK(.8, 20, 3)), vfx=[RAIN(1600), *FOOT(0)], sound="hit")
S("boom2", 248, "storm", [A("girl", -1.8, -5, 10, "hollowShock", talk=False), A("mayor", 1.8, -5, -10, "hollowShock", talk=False)], cam([0, 5, -5], [.6, 5, 4.4], push=.04, shake=SHK(.8, 20, 3)), vfx=[RAIN(1600)], crowds=TOWNR(), sound="hit")
S("boom3", 249, "storm", [], cam([-1, 2, -13], [-5, 1.2, -4], push=.03, shake=SHK(.9, 20, 3)), vfx=[RAIN(1600), *FOOT(3)], sound="hit")
S("myhouse", 250, "storm", [], cam([0, 9.6, -22], [2, 3, 5], push=.06), vfx=[RAIN(), BOLT(-11, -60, 6, 46, 1.2), AL("nice", path=PATH((0, 0, -30), (60, 0, -20)), mood="scared", stride=10)], sound="hit")
S("walkinto", 254, "storm", [], cam([0, 8.8, -24], [-3, 4, 7], push=.04, shake=shake(.35, 90)), vfx=[RAIN(3200), AL("nice", path=PATH((0, -9, -30), (60, 7, -22)), mood="scared", look=(0, -.2), stride=9, lean=.07, shake=.05), props(*TREE(-13, -40, 1.2), *TREE(14, -42, 1.1))])
S("shaking", 261, "storm", [], cam([0, 3.6, -20], [2, 2.6, -4], push=.05), vfx=[RAIN(1600), AL("nice", 0, -22, "scared", shake=.22)], sound="hit")
S("soscared", 264, "storm", [], cam([0, 12.2, -15], [.5, 12, 1], push=.12), vfx=[RAIN(1200), AL("nice", 0, -20, moods=[[0, "scared", -.7, .2], [14, "scared", .7, .2], [26, "scared", 0, -.4]], shake=.1)])
S("opened", 268, "storm", [A("kid", -3, -5, 165, "blank", talk=False)], cam([0, 7, -20], [-.8, 4.6, 3], push=.12), vfx=[RAIN(1600), AL("nice", 0, -20, moods=[[0, "scared", 0, -.7], [24, "open", 0, -.7]], leg=1.0, open=[10, 34])], sound="hit")
S("wentin", 273, "storm", [], cam([0, 8, -22], [2, 7, 6], push=.08), vfx=[RAIN(1600), AL("nice", 0, -24, "open", look=(0, -.8), leg=1.0, open=[-20, -10])], crowds=[crowd([-1.6, -22, 1.6, 0], 22, "fire", 180, 0, 6, mood="stunned", walk=1, walkDir=180, run=True), crowd([-7, -14, 7, -2], 20, "water", 180, 0, 7, mood="stunned")], sound="whoosh")
PACK = lambda s, n=26: [crowd([-6, -11, 6, -6.4], n, ("fire", "water")[s % 2], 0, 0, 40 + s, mood="stunned")]
S("inbaker", 277, "barn", [A("baker", 0, -5, 0, "nervous", clips=[HELD("holdFront")], talk=False)], cam([0, 5, -5], [.6, 5, 2], push=.06), crowds=PACK(1), setParams={"lit": 1}, lookOverrides=NIN, sound="hit")
S("inteacher", 279, "barn", [A("teacher", -.6, -5, 8, "deadpan", talk=False), A("fireman", 1.7, -5.6, -10, "bigHappy", talk=False)], cam([0, 5, -5], [-.6, 5, 2], push=.06), crowds=PACK(2), setParams={"lit": 1}, lookOverrides=NIN, sound="hit")
S("inmayor", 281, "barn", [A("mayor", 0, -5, 0, "disgust", talk=False), A("butcher", -2.1, -5.3, 12, "bigHappy", talk=False), A("boy", 2.1, -5.3, -12, "laugh", talk=False)], cam([0, 5, -5], [.4, 5, 2.2], push=.06), crowds=PACK(3), setParams={"lit": 1}, lookOverrides=NIN, sound="hit")
DK = fr(287) - fr(283)
S("twohundred", 283, "barn", [A("kid", -2.2, -4.6, 8, "bigHappy", talk=False), A("grandma", 2.2, -4.6, -8, "happyArcs", talk=False)], cam([0, 4, -5], [1, 6.6, 6], push=.08), vfx=[{**props(*DUCK(0, -1.6, 1.1)), "show": [DK, 9999]}], crowds=[*PACK(4, 34), *PACK(5, 30)], setParams={"lit": 1}, lookOverrides=NIN)
# ==== F. the morning
snd(293, Q("rain_heavy", 0, dur="shot"), Q("thunder", 6, gain=2), Q("whoosh_air", 0, gain=4)); snd(299, Q("rain_heavy", 0, dur="shot", gain=-3), Q("rumble", 0, gain=2)); snd(304, Q("boom", 2, gain=2)); snd(307, Q("transition"), Q("bell_pop", 10)); snd(314, *[Q("boom", i * 14, gain=-10) for i in range(3)]); snd(320, Q("pop_soft", 6)); snd(322, Q("pop_c")); snd(326, Q("whoosh_short")); snd(334, Q("crowd_cheer", 6, dur="shot", gain=2)); snd(337, Q("drip", 6), Q("drip", 20), Q("drip", 34)); snd(344, Q("pop_soft"))
FLYL = lambda f=0: {**props(*TREE(0, 0, .8)), "lift": [0, 0, 1, 0]}
S("allnight", 293, "storm", [], cam([0, 9, -22], [-3, 5, 7], push=.08, shake=shake(.6, 90)), vfx=[RAIN(3600), BOLT(10, -60, 6, 46, 1.2), AL("nice", 0, -23, "sad", 0, look=(.5, -.3), leg=1.4, lean=-.06, shake=.05)], sound="hit")
S("notmove", 299, "storm", [], cam([0, 2.8, -20], [-3, 2.4, -6], push=.08, shake=shake(.3, 60)), vfx=[RAIN(2600), AL("nice", 0, -22, "angry")], sound="hit")
S("onestep", 304, "storm", [], cam([0, 12.2, -15], [.3, 11.8, .4], push=.12), vfx=[RAIN(2000), AL("nice", 0, -20, "angry", look=(0, 0))], sound="hit")
S("sun", 307, "dawn", [], cam([0, 9.6, -24], [3, 5, 6], push=.08), vfx=[AL("nice", 0, -24, moods=[[0, "sleep"], [26, "sleepy"], [40, "open"]], leg=1.0), props(*FENCE(-34))], sound="whoosh")
S("others", 314, "dawn", [A("kid", -2, -5, 170, "blank", talk=False)], cam([1, 9, -44], [-1, 6, 6], push=.05), vfx=[AL(k, path=PATH((0, x, z), (70, x * .9, z + 8)), mood="sad", look=(0, -.8), stride=5) for k, x, z in (("a", -9, -56), ("b", 1, -62), ("c", 11, -56))])
S("slowly", 320, "dawn", [], cam([0, 9.6, -30], [2, 6, 4], push=.08), vfx=[props(*TREE(-5.4, -22, 1.2), *TREE(6, -22, 1.15)), AL("a", -5.4, -32, "sad", 6, look=(.7, 0)), AL("c", 6.4, -33, "sad", -6, look=(-.7, 0))])
S("embarrassed", 322, "dawn", [], cam([0, 12.6, -24], [-1, 12, -1], push=.08), vfx=[AL("b", 0, -24, moods=[[0, "sad", 0, -1], [18, "sad", .9, -.9]])], sound="hit")
S("turned", 326, "dawn", [A("kid", -2, -5, 175, "blank", talk=False), A("grandma", 2.2, -5, 185, "blank", talk=False)], cam([0, 9, -26], [0, 6, 6], push=.06), vfx=[AL("nice", 0, -30, "open", look=(0, -.6))], crowds=[crowd([-10, -19, 10, -8], 40, "fire", 180, 0, 50)])
S("goodmorning", 334, "dawn", [A("baker", -2.7, -6, 5, "bigHappy", talk=False), A("teacher", 0, -5.4, 0, "laugh", talk=False), A("mayor", 2.7, -6, -5, "bigHappy", talk=False)], cam([0, 5.6, -7], [.8, 5.4, 5], push=.08), crowds=[crowd([-10, -20, 10, -9], 44, "water", 0, .9, 51)], sound="hit")
S("wet", 337, "dawn", [], cam([0, 11.6, -15], [.5, 11.4, 1.4], push=.1), vfx=[AL("nice", 0, -20, moods=[[0, "open", 0, -.3], [20, "sad", 0, -.3]], tears=10)])
S("justrain", 344, "dawn", [A("kid", -2, -5, 10, "smug", talk=False)], cam([0, 7.4, -12], [1, 5, 5], push=.08), vfx=[AL("nice", 2.4, -20, "sad", -6, look=(1, .6), tears=1)])
# ==== G. the lighthouse
snd(351, Q("crowd_cheer", 0, dur="shot", gain=-5)); snd(358, Q("bell_pop", 6)); snd(364, Q("pop_c")); snd(369, Q("clock_tick", 0, dur="shot")); snd(373, Q("whoosh_quick"), Q("camera_shutter", 10)); snd(379, Q("transition"), Q("splash", 6, gain=-8)); snd(385, Q("riser", fr(389) - fr(385), lead=.8, gain=-4), Q("bell_pop", fr(389) - fr(385)), Q("crowd_cheer", fr(389) - fr(385) + 2, gain=2))
S("line", 351, "fieldW", [A("butcher", 5.4, -5, 215, "bigHappy", talk=False)], cam([0, 8.4, -22], [-3, 7, 8], push=.08), vfx=[AL("nice", -2, -27, "open", 4, look=(.5, -.8)), *[props(*CASE(-1.4 + i * 1.7, -19 + i * 3.4, c)) for i, c in enumerate(("#a9683a", "#3a6aa8", "#c84a6a", "#4a9a5a"))]], crowds=[crowd([.2 + i * 1.35, -20 + i * 3, 1.0 + i * 1.35, -19.6 + i * 3], 1, ("fire", "water")[i % 2], 200, 0, 60 + i) for i in range(6)], sound="whoosh")
S("picked", 358, "fieldW", [A("kid", -2, -8, 8, "bigHappy", clips=[HELD("armsUp")], talk=False), A("grandma", 2.2, -8, -8, "happyArcs", talk=False)], cam([0, 8.2, -16], [.8, 5, 6], push=.08), vfx=[AL("nice", 0, -21, "happy", hop=18, hopH=.8), props(*HEART(-6.6, 17, -20, 1.3), *HEART(6.8, 15, -20, 1))], sound="hit")
S("mayorhouse", 364, "fieldW", [A("mayor", -1.5, -5, 8, "worried", talk=False)], cam([0, 4.6, -5], [.8, 5, 4.8], push=.08), vfx=[props(*LOO(2.2, -5), *TREE(-10, -20))], sound="whoosh")
S("nevercame", 369, "fieldW", [A("mayor", -1.5, -14, 5, "deadpan", talk=False)], cam([0, 6, -14], [2, 6, 7], push=.05), vfx=[props(*LOO(2, -14), B(0, .3, -20, 18, .5, 12, "#a88458", tex="plaster"))])
CARD = [dict(shape="box", pos=[0, 4.9, -2.4], size=[5.2, 3.7, .16], color="#ffffff", tex="flat", round=.06), B(0, 5.45, -2.3, 4.7, 2.0, .04, "#7ad0ff", tex="flat"), B(0, 4.1, -2.29, 4.7, .9, .05, "#ffe0a0", tex="flat"), B(0, 4.75, -2.28, 4.7, .5, .05, "#3a9ae8", tex="flat"), dict(shape="cyl", pos=[-1.7, 5.9, -2.26], size=[.36, .05], color="#ffd23a", tex="flat", rotX=90), B(.5, 4.95, -2.24, 1.3, 1.3, .06, "#fff1d6", tex="flat"), B(.5, 5.72, -2.23, .98, .98, .05, "#5a4ac0", tex="flat", rotZ=45), B(.5, 5.0, -2.2, 1.3, 1.24, .06, "#fff1d6", tex="flat"), B(.5, 5.25, -2.14, 1.0, .3, .06, "#17141f", tex="flat"), *[B(.5 + a * .35, 4.15, -2.2, .16, .5, .05, "#22242c", tex="flat") for a in (-1, 1)]]
S("postcard", 373, "fieldW", [A("mayor", 0, -5, 0, "blank", clips=[HELD("holdFront")], look=[0, .05], talk=False)], cam([0, 5.2, -4], [.8, 5.6, 3.4], push=.1), vfx=[props(*[{**q, "pos": [q["pos"][0] * .56, q["pos"][1] * .56 + .85, q["pos"][2]], "size": [v * .56 for v in q["size"]]} for q in CARD])], sound="hit")
S("beach", 379, "beach", [], cam([0, 12, -24], [3, 6, 9], push=.08), vfx=[AL("mayor", 0, -26, "cool", 0, shades=True, monocle=False, hop=22, hopH=.5)], sound="whoosh")
LM = fr(389) - fr(385)
S("lighthouse", 385, "beach", [], cam([0, 14, 0], [-1.5, 7, 41], push=.05), vfx=[AL("mayor", -6.8, -1, moods=[[0, "open", 1, 0], [LM, "happy"]], yaw=8, scale=.92), AL("light", 7.2, -1, moods=[[0, "open", -1, 0], [LM, "happy"]], yaw=-8, bow=[0, 10.6, 4.2]), {**props(*HEART(0, 24, 0, 1.8), *HEART(-3.4, 27, 0, 1.1), *HEART(3, 28, 0, 1.2)), "show": [LM, 9999]}], sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if a.get("blink") is not False and len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/words.wav", "names": [], "sfx": ["Boom"], "endHoldFrames": 44, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
