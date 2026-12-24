"""Writes story.json for "Never Look Up". usage: python projects/sky/make_story.py
Places, houses and small props come from the giant, statue and words stories."""
import os, re
_D = os.path.dirname(os.path.abspath(__file__))
_src = lambda p: open(os.path.join(_D, "..", p, "make_story.py"), encoding="utf-8").read().split("\n# ==== A.")[0]
exec(_src("giant"))
HERE = _D
def _take(p, *names):   # single definitions from another story's helper section
    t = _src(p)
    for n in names: exec(re.search(r"^(?:def %s\(|%s = ).*\n(?:[ \t]+.*\n)*" % (n, n), t, re.M).group(0), globals())
_take("statue", "DUCK", "SCHOOL", "HILL", "FENCE")
_take("words", "NIN", "WARM", "STARS", "TOWNH", "HOME", "BAKERY", "BREAD")
SCENES["fieldW"] = PLACE("field", "DAY_SUN", SUN, focus=(0, 10, -30), extent=80)
SCENES["fieldNW"] = PLACE("field", "NIGHT_EMBER", WARM, .8, focus=(0, 10, -30), extent=80)
# the sky has come off: black space over a sunny town
VOID = {**SUN, "sky": {**SUN["sky"], "top": "#06061a", "horizon": "#3a2a6a", "haze": "#8a5ab0", "cloudLight": "#1a1436", "cloudDark": "#0a081c", "cloudCover": 0}, "fog": {"color": "#4a3a7a", "density": .0014},
        "lights": {"hemi": {"sky": "#c4b8f4", "ground": "#8a7a8a", "intensity": 1.45}, "key": {"color": "#fff0d4", "intensity": 2.7, "from": [.45, .7, .7], "shadow": True}}}
DUSK = {**SUN, "sky": {**SUN["sky"], "top": "#5a4a9a", "horizon": "#ff9a5a", "haze": "#ffc07a", "cloudLight": "#ffc0a0", "cloudDark": "#a06a9a"}, "fog": {"color": "#e8a080", "density": .0013},
        "lights": {"hemi": {"sky": "#f4c0b8", "ground": "#8a6a64", "intensity": 1.4}, "key": {"color": "#ffc080", "intensity": 2.9, "from": [.7, .4, .5], "shadow": True}}}
SCENES["void"] = PLACE("field", "DAY_SUN", VOID, focus=(0, 10, -30), extent=80)
SCENES["voidS"] = PLACE("street", "DAY_SUN", VOID)
SCENES["dusk"] = PLACE("field", "DAY_SUN", DUSK, focus=(0, 10, -30), extent=80)
CL = lambda x, y, z, s=8, seed=1: dict(shape="cloud", x=x, y=y, z=z, s=s, seed=seed)
MO = lambda x, y, z, s=8: dict(shape="meteor", x=x, y=y, z=z, s=s, hot=0, moon=1)
def SKY(z=-150, y=0, w=150, d=70, night=False):   # the underside sits on the giant's palms (y 84): a thick blue slab, clouds hanging from it
    c = "#24306a" if night else "#4aa6ff"
    z -= d / 2 - 1; return [B(0, y + 95 + i * 20, z - i * .2, w * 1.6, 20, d, q, glow=.6) for i, q in enumerate([c, "#419cf8", "#3892f2", "#2f86ea"] if not night else [c] * 4)] + [*[CL(-66 + i * 14.5, y + 83 + (i * 37 % 5), z + d / 2 + 1 - (i * 23 % 5), 17 + (i * 13 % 8), i + 2) for i in range(10)], *[CL(-54 + i * 21, y + 79.5, z + d / 2 - 12 - (i * 17 % 9), 15 + (i * 7 % 6), i + 31) for i in range(6)]]
def GG(z=-150, face="blank", clips=("holdSky",), x=0, scale=14, **kw):   # the neighbour
    return A("sky", x, z, kw.pop("yaw", 0), face, faces=kw.pop("faces", ()), scale=scale, talk=kw.pop("talk", False), contactShadow=0, clips=[c if isinstance(c, tuple) else (c, -1000) for c in clips], **kw)
def HAT(x, z, y=5.25, col="#f2cf7a", band="#e2483a", s=1.0, tilt=0):
    col = {"#f2cf7a": "#fff2c0", "#e8bd62": "#ffe6a0", "#f8dfa0": "#fffbe0", "#d8a850": "#ffd98a", "#3a4a7a": "#6a86e0", "#e2483a": "#ff7a6a"}.get(col, col)
    return [dict(shape="cyl", pos=[x, y, z], size=[1.85 * s, .14, 1.95 * s], color=col, tex="hay", rotX=tilt), dict(shape="cyl", pos=[x, y + .5 * s, z - tilt * .008], size=[.66 * s, .9 * s, .86 * s], color=col, tex="hay", rotX=tilt), dict(shape="cyl", pos=[x, y + .2 * s, z], size=[.87 * s, .24 * s, .9 * s], color=band, tex="flat", rotX=tilt)]
HC = [("#f2cf7a", "#e2483a"), ("#e8bd62", "#3a7ad8"), ("#f8dfa0", "#3aa86a"), ("#d8a850", "#8a4ac0")]
def hats(*pos, y=5.25): return [q for i, (x, z) in enumerate(pos) for q in HAT(x, z, y, *HC[i % 4])]
def hatted(cs): return [{**c, "hats": True} for c in cs]
DN = lambda ch, x, z, yaw=0, face="blank", **kw: A(ch, x, z, yaw, face, clips=[*kw.pop("clips", []), HELD("lookDown")], talk=kw.pop("talk", False), **kw)   # eyes on the ground, like everybody
def UP(ch, x, z, yaw=0, face="mouthSmall", **kw): return A(ch, x, z, yaw, face, clips=[*kw.pop("clips", []), HELD("lookUp")], talk=False, **kw)
FONT = {"H": "10001 10001 10001 11111 10001 10001 10001", "I": "111 010 010 010 010 010 111", "!": "1 1 1 1 1 0 1", "P": "11110 10001 10001 11110 10000 10000 10000", "L": "10000 10000 10000 10000 10000 10000 11111", "E": "11111 10000 10000 11110 10000 10000 11111", "A": "01110 10001 10001 11111 10001 10001 10001", "S": "01111 10000 10000 01110 00001 00001 11110",
        "D": "11110 10001 10001 10001 10001 10001 11110", "O": "01110 10001 10001 10001 10001 10001 01110", "N": "10001 11001 11001 10101 10011 10011 10001", "'": "1 1 0 0 0 0 0", "T": "11111 00100 00100 00100 00100 00100 00100", "W": "10001 10001 10001 10101 10101 11011 10001", "V": "10001 10001 10001 10001 10001 01010 00100", "Y": "10001 10001 01010 00100 00100 00100 00100", "U": "10001 10001 10001 10001 10001 10001 01110", "C": "01111 10000 10000 10000 10000 10000 01111", "K": "10001 10010 10100 11000 10100 10010 10001"}
def PAINT(text, z, c=.75, col="#ffffff", x=0):   # one painted line on the ground, readable from above
    gl = [FONT[ch].split() if ch != " " else ["000"] * 7 for ch in text]; w = sum(len(g[0]) + 1 for g in gl) - 1; out = []; px = -w / 2
    for g in gl:
        for r, row in enumerate(g):
            for m in re.finditer("1+", row): n = len(m.group(0)); out.append(B(x + (px + m.start() + n / 2) * c, .42, z + r * c, n * c + .06, .5, c + .06, col, glow=.5))
        px += len(g[0]) + 1
    return out
BUCKET = lambda x, z, col="#ffffff": [dict(shape="cyl", pos=[x, .7, z], size=[.75, 1.4, .6], color="#9aa4b4", tex="flat"), dict(shape="cyl", pos=[x, 1.38, z], size=[.68, .1], color=col), dict(shape="cyl", pos=[x + .5, .1, z + .7], size=[.8, .08], color=col)]
BRUSH = lambda x, y, z, col="#ffffff": [C(x, y, z, .12, 4.4, "#c89058", rotX=24), B(x, y - 2.0, z - .9, 1.5, .5, .5, "#8a5a34", rotX=24), B(x, y - 2.4, z - 1.06, 1.5, .5, .5, col, rotX=24)]
FEAR = [dict(shape="cyl", pos=[0, 7, -.05], size=[2.5, .3], color="#e2382e", tex="flat", rotX=90), dict(shape="cyl", pos=[0, 7, .02], size=[2.05, .3], color="#ffffff", tex="flat", rotX=90), B(0, 6.6, .24, .5, 2.2, .12, "#22242c"), B(-.42, 7.55, .24, .46, 1.5, .12, "#22242c", rotZ=-42), B(.42, 7.55, .24, .46, 1.5, .12, "#22242c", rotZ=42), B(0, 7, .36, .5, 4.3, .12, "#e2382e", rotZ=45), C(0, 2.4, -.3, .17, 5, "#8a94a4")]
def MIR(x, z, w=8, d=10): return [B(x, .5, z, w, .5, d, "#a8d8ff", glow=.5), *[B(x + s * (w / 2 + .35), .6, z, .7, 1.1, d + 1.4, "#e8b83a", tex="flat") for s in (-1, 1)], *[B(x, .6, z + s * (d / 2 + .35), w + 1.4, 1.1, .7, "#e8b83a", tex="flat") for s in (-1, 1)]]
RUNH = lambda m="panic": [crowd([-12, -30, 12, -6], 34, "fire", 0, 0, 14, mood=m, walk=.9, walkDir=90, bothWays=True, run=True), crowd([-12, -24, 12, -4], 16, "water", 0, 0, 9, mood=m, walk=.9, walkDir=20, bothWays=True, run=True)]
TW = lambda lit=False: [*HOUSE(-16, -36, lit=lit), *HOUSE(-3, -46, lit=lit), *HOUSE(12, -40, lit=lit), *HOUSE(27, -44, lit=lit), *HOUSE(-30, -46, lit=lit)]
FULL = lambda x=0, y=6, zc=20, ty=46: cam([0, ty, -150], [x, y, zc], push=.05)   # the whole neighbour, sky included
KH = ("#f2cf7a", "#e2483a"); LH = ("#f8dfa0", "#ff7ab8")

# ==== A. the rule
snd(0, Q("pop_soft")); snd(7, Q("riser", 6, lead=.8, gain=-5), Q("pop", 6)); snd(11, Q("pop_c", 4)); snd(14, Q("click")); snd(18, Q("pop_b", 6)); snd(24, Q("pop")); snd(29, Q("pop"), Q("pop_b", fr(34) - fr(29))); snd(39, Q("bark", fr(41) - fr(39), gain=-8), Q("pop_c")); snd(45, Q("riser_fear", 0, gain=-3)); snd(52, Q("boom", 5, gain=4), Q("rumble", 3, gain=2), Q("glass", 9, gain=-6))
S("town", 0, "street", [DN("girl", -1.9, -5, 15, "blank"), DN("butcher", 2, -5.6, -15, "blank")], cam([0, 5.0, -5], [1.4, 5.0, 8.6], push=.1, whip=-8), vfx=[props(*hats((-1.9, -4.8), (2, -5.4)))], crowds=hatted(TOWN(2)), sound="whoosh")
S("sign", 7, "plaza", [DN("boy", 3.1, -1.2, -20, "worried")], cam([.6, 6, 0], [-.6, 4.6, 11], push=.1), vfx=[props(*FEAR, *HAT(3.0, -1.0, 5.25, *HC[1]))], crowds=[{**crowd([-12, -24, 12, -8], 24, "water", 0, 0, 3), "hats": True}], sound="hit")
S("why", 11, "plaza", [A("girl", -1.9, 0, 15, "blank", clips=[("shrugOut", 12)], talk=False), A("boy", 1.9, 0, -15, "blank", clips=[("shrugOut", 12)], talk=False)], cam([0, 5, 0], [.8, 5, 9.4], push=.1), vfx=[props(*hats((-1.9, 0), (1.9, 0)))], crowds=[{**crowd([-12, -24, 12, -8], 24, "water", 0, 0, 5), "hats": True}])
S("rule", 14, "plaza", [A("mayor", 0, 0, 0, "angryTalk", clips=[("handUpQuick", 14)])], cam([0, 5.2, 0], [-.6, 5, 7.6], push=.08), vfx=[props(*HAT(0, 0, 5.25, "#3a4a7a", "#ffd23a"))], crowds=[{**crowd([-12, -24, 12, -8], 24, "fire", 0, 0, 6), "hats": True}], sound="hit")
S("hats", 18, "plaza", [], cam([0, 4, -10], [3, 15, 9], push=.12), crowds=[{**crowd([-13, -26, 13, 0], 50, "water", 0, 0, 7, walk=.6, walkDir=90, bothWays=True), "hats": True}, {**crowd([-13, -26, 13, 0], 30, "fire", 0, 0, 8, walk=.6, walkDir=0, bothWays=True), "hats": True}], sound="whoosh")
S("baker", 24, "street", [A("baker", 0, -4, 5, "bigHappy", clips=[HELD("holdFront")], talk=False)], cam([0, 5.0, -4], [1.2, 5, 5.4], push=.08), vfx=[props(*BREAD(0, 2.9, -2.2), *HAT(0, -4, 5.25, "#ffffff", "#e2483a"))], crowds=hatted(TOWN(4)), sound="hit")
HW2 = fr(34) - fr(29)
S("mayorhat", 29, "plaza", [A("mayor", 0, 0, -5, "smug", talk=False)], cam([0, 5.9, 0], [1, 5.2, 8.4], push=.08), vfx=[props(*HAT(0, 0, 5.25, "#3a4a7a", "#ffd23a")), {**props(*HAT(0, 0, 6.2, "#e2483a", "#ffffff", .8)), "lift": [HW2 - 8, 6, HW2, 0]}], crowds=[{**crowd([-12, -24, 12, -8], 24, "fire", 0, 0, 6), "hats": True}])
S("duck", 39, "fieldW", [], cam([0, 2.6, -2], [1.6, 3.0, 6.4], push=.1), vfx=[props(*DUCK(0, -2, 1.25), *HAT(0, -1.35, 3.0, "#f2cf7a", "#3a7ad8", .75), *FENCE(-10), *TREE(-9, -14))], sound="hit")
S("lookup", 45, "street", [A("boy", 0, -5, 0, "nervous", clips=[("lookUp", 48)], faces=[(48, "mouthSmall")], talk=False)], cam([0, 4.7, -5], [.6, 4.4, 1.8], push=.08), vfx=[props(*HAT(0, -5.3, 5.3, *HC[1]))], crowds=hatted(TOWN(3)))
S("falls", 52, "fieldW", [], cam([0, 17, -36], [3, 5, 14], push=.05, shake=[{"f0": 6, "f1": 36, "ampDeg": [1.1, 1.1], "mode": "alt", "decay": .88}]), vfx=[props(*TW()), {**props(*[CL(-22 + i * 11, 36 + (i * 7 % 6), -42 - (i * 5 % 9), 13, i + 3) for i in range(5)]), "lift": [0, 12, 8, -8]}], crowds=[{**crowd([-12, -26, 12, -10], 26, "water", 0, 0, 11, mood="stunned"), "hats": True}], sound="hit")
# ==== B. Max, and the weird part
FL = fr(77) - fr(74)
snd(57, Q("pop_c")); snd(62, Q("transition")); snd(69, Q("riser", fr(74) - fr(69), lead=.9, gain=-3)); snd(74, Q("whoosh_air", 0), Q("boom", FL, gain=5), Q("glass", FL + 2)); snd(81, Q("crowd_cheer", 0, dur="shot", gain=-3)); snd(88, Q("bell_pop", 4)); snd(92, Q("transition", 0, gain=-3)); snd(97, Q("snore", 4, gain=-6)); snd(105, Q("riser_fear", 0, gain=-4)); snd(111, Q("groan", 0, gain=3), Q("rumble", 0, gain=1)); snd(112, Q("pop_soft")); snd(119, Q("whoosh_air", 0, gain=-8)); snd(125, Q("groan", 0, gain=6), Q("boom", 4))
S("fake", 57, "street", [A("kid", 0, -5, 0, "deadpan", talk=False)], cam([0, 4.9, -5], [.8, 4.8, 2.2], push=.08, whip=8), vfx=[props(*HAT(0, -5, 5.25, *KH))], crowds=hatted(TOWN(8)), sound="whoosh")
S("max", 62, "fieldW", [A("max", 0, -4, 0, "smug", clips=[("lookUp", 69)], faces=[(69, "bigHappy")], talk=False)], cam([0, 5, -4], [1.2, 4.6, 4.8], push=.1), vfx=[props(*SCHOOL(0, -26)), {**props(*HAT(0, -4, 5.25, *HC[2])), "lift": [fr(69) - fr(62), 0, fr(69) - fr(62) + 8, -8]}], sound="hit")
S("cloud", 74, "fieldW", [], cam([0, 7.5, -26], [4, 5, 5], push=.06, shake=[{"f0": FL, "f1": FL + 26, "ampDeg": [1.2, 1.2], "mode": "alt", "decay": .88}]), vfx=[props(*SCHOOL(0, -26), *TREE(-14, -28, 1.1)), {**props(CL(0, 11.5, -24, 21, 5), CL(-6, 10.5, -23, 11, 8), CL(7, 10.5, -23, 11, 9)), "lift": [0, 34, FL, 0]}, DUST(0, -20, 20, 7)], sound="hit")
S("noclass", 81, "fieldW", [A("girl", -2.2, -6, 10, "laugh", clips=[HELD("cheerLoop")], talk=False), A("boy", 2.2, -6, -10, "bigHappy", clips=[HELD("cheerLoop")], talk=False)], cam([0, 6.4, -8], [1.4, 4.8, 5.4], push=.1), vfx=[props(*SCHOOL(0, -28), CL(0, 11.5, -26, 21, 5), *hats((-2.2, -6), (2.2, -6)))], crowds=[{**crowd([-10, -18, 10, -10], 16, "fire", 0, .9, 12), "hats": True}])
S("hero", 88, "plaza", [A("max", 0, -1, 0, "smug", xf=[{"f": 0, "y": 2}], clips=[HELD("armsUp")], contactShadow=0, talk=False)], cam([0, 6.2, -1], [1, 4.4, 9], push=.1), vfx=[props(B(0, 1, -1, 3.6, 2, 3, "#ffffff", tex="block"), B(0, 1.1, .56, .4, 1.2, .1, "#ffd23a", tex="flat"), dict(shape="cyl", pos=[0, 4.7, -.38], size=[.42, .12], color="#ffd23a", tex="flat", rotX=90), B(0, 5.3, -.42, .3, .9, .05, "#e2483a", tex="flat"))], crowds=[{**crowd([-11, -20, 11, -5], 36, "water", 0, .9, 13), "hats": True}], sound="hit")
S("weird", 92, "fieldNW", [], cam([0, 9, -40], [3, 6, 8], push=.12), vfx=[props(*TW(True), *STARS())])
S("asleep", 97, "fieldNW", [], cam([0, 11, -30], [-3, 9, 8], push=.14), vfx=[props(*HOME(-8, -26), *BAKERY(8, -28), *ZZZ(-9, 17, -20, .8), *ZZZ(7, 18, -22, .8), *STARS())])
S("hear", 105, "barn", [LIE("kid", 0, -4, "blank", faces=[(108, "nervous")], talk=False)], BEDCAM(near=True), vfx=[props(*BED(0, -4, "#3a6aa8", True))], setParams={"lit": 1}, lookOverrides=NIN)
S("breath", 111, "fieldNW", [], cam([0, 14, -26], [3, 3.4, 5], push=.06, shake=shake(.35, 60)), vfx=[props(*HOME(0, -26), *STARS()), {**props(CL(-5, 27, -26, 9, 4), CL(6, 30, -28, 11, 6)), "lift": [0, 7, 22, -3]}], sound="hit")
S("grandma", 112, "barn", [A("grandma", 1.6, -4, -10, "happyArcs", clips=[("shrugOut", 115)]), A("kid", -2, -4.6, 35, "worried", talk=False)], cam([0, 4.9, -4], [.8, 5.0, 6], push=.1), setParams={"lit": 1}, lookOverrides=NIN)
S("windsaid", 119, "fieldNW", [], cam([0, 12, -26], [-3, 4, 7], push=.12), vfx=[props(*HOME(0, -26), *STARS(), CL(-7, 27, -30, 10, 4))])
S("ow", 125, "fieldNW", [UP("kid", 0, -5, 0, "hollowShock")], cam([0, 6, -5], [.8, 3.6, 3.4], push=.08, shake=shake(.6, 40)), vfx=[props(*HOME(0, -24), *STARS())], sound="hit")
# ==== C. the mirror
snd(128, Q("bell_pop", fr(134) - fr(128))); snd(135, Q("click")); snd(139, Q("pop_soft_in", fr(145) - fr(139))); snd(147, Q("whoosh_short", 0), Q("glass", 10, gain=-10)); snd(155, Q("riser", fr(159) - fr(155), lead=1.0, gain=-3)); snd(160, Q("bell_pop", 0, gain=-3), Q("boom", fr(163) - fr(160), gain=-1)); snd(165, Q("boom", 0, gain=6), Q("rumble", 0, dur="shot", gain=3)); snd(169, Q("rumble", 0, dur="shot", gain=-2)); snd(176, Q("whoosh_air")); snd(183, Q("pop_soft")); snd(190, Q("riser_burst", 0, gain=-3), Q("bell_pop", fr(195) - fr(190)))
S("idea", 128, "fieldW", [A("luna", 0, -4, 0, "smug", clips=[("pointUp", 134)], faces=[(134, "bigHappy")], talk=False)], cam([0, 4.9, -4], [1, 4.8, 3.4], push=.1, whip=8), vfx=[props(*HAT(0, -4, 5.25, *LH), *TOWNH())], sound="whoosh")
S("cantup", 135, "fieldW", [DN("kid", -1.9, -4, 15, "deadpan"), DN("luna", 1.9, -4, -15, "blank")], cam([0, 4.8, -4], [.6, 5, 5.4], push=.08), vfx=[props(*HAT(-1.9, -3.8, 5.25, *KH), *HAT(1.9, -3.8, 5.25, *LH), *TOWNH())])
S("candown", 139, "fieldW", [DN("kid", -2, -4, 20, "blank", faces=[(145, "mouthSmall")]), DN("luna", 2, -4, -20, "smug", clips=[("reachForward", 143)])], cam([0, 3.4, -3], [-1, 6.4, 6], push=.1), vfx=[props(*HAT(-2, -3.8, 5.25, *KH), *HAT(2, -3.8, 5.25, *LH), *TOWNH())])
S("mirror", 147, "fieldW", [DN("luna", 3.2, -11.5, -20, "bigHappy", clips=[("armsUp", 151)]), DN("kid", -3.2, -11.5, 20, "blank")], cam([0, 3, -7], [2.4, 9, 7.6], push=.08), vfx=[props(*HAT(3.2, -11.3, 5.25, *LH), *HAT(-3.2, -11.3, 5.25, *KH), *TOWNH()), {**props(*MIR(0, -4), CL(-2, .75, -6, 2.4, 3), CL(2, .75, -2.6, 2.8, 5)), "lift": [0, 9, 9, 0]}], sound="hit")
S("into", 155, "fieldW", [DN("kid", 0, -6, 0, "blank", faces=[(159, "mouthSmall")], look=[0, .05])], cam([0, 4.7, -6], [.3, 3.2, .8], push=.12), vfx=[props(*HAT(0, -5.8, 5.3, *KH), *TOWNH())])
S("back", 160, "fieldW", [A("sky", 0, -.2, 0, "blank", xf=[{"f": 0, "y": .72, "pitch": -90}], scale=1.25, contactShadow=0, clips=[HELD("holdSky")], faces=[(163, "bigHappy")], talk=False)], cam([0, .5, -4.4], [.4, 13, -1.8], push=.14), vfx=[props(*MIR(0, -4.4, 7.4, 10.4), CL(-2.6, .5, -8.2, 2.6, 3), CL(2.4, .5, -8.4, 2.8, 5), CL(0, .5, -8.8, 2.6, 7))], sound="hit")
S("giant", 165, "fieldW", [GG()], FULL(4), vfx=[props(*SKY(), *TW())], sound="hit")
S("standing", 169, "fieldW", [GG(-110, "blank")], cam([0, 26, -110], [-5, 5, 8], push=.1, pan=[0, 34, -110]), vfx=[props(*SKY(-110), *TW())], crowds=[{**crowd([-14, -26, 14, -8], 30, "water", 0, 0, 15, walk=.4, walkDir=90, bothWays=True), "hats": True}])
S("arms", 176, "fieldW", [GG(-150, "blank")], cam([0, 68, -150], [-12, 40, -72], push=.08), vfx=[props(*SKY())])
S("crush", 183, "fieldW", [GG(-150, "worried")], cam([0, 63.5, -150], [5, 58, -98], push=.1), vfx=[props(*SKY())], sound="hit")
S("holding", 190, "fieldW", [GG(-150, "dotSmile")], cam([0, 48, -150], [-22, 14, 14], push=.08, rise=5), vfx=[props(*SKY(), *TW())], sound="whoosh")
# ==== D. so happy that he waves
WV = fr(219) - fr(213)
snd(196, Q("bell_pop", 4)); snd(201, Q("transition", 0, gain=-6)); snd(206, Q("pop_soft")); snd(213, Q("whoosh_quick", WV), Q("boom", WV + 5, gain=3)); snd(220, Q("rumble", 0, dur="shot", gain=3)); snd(228, Q("whoosh_quick")); snd(234, Q("pop_c")); snd(238, Q("clock_tick", 0, dur="shot")); snd(252, Q("whoosh_air", 4)); snd(255, Q("riser", 14, lead=.8, gain=-3)); snd(258, Q("bell_pop", 2)); snd(265, Q("whoosh_quick", 4), Q("rumble", 6, gain=2)); snd(268, Q("whoosh_quick", 0), Q("boom", 12, gain=7), Q("glass", 14))
S("understood", 196, "fieldW", [DN("kid", 0, -5, 0, "blank", faces=[(200, "mouthSmall")])], cam([0, 4.8, -5], [.8, 4.7, 1.8], push=.08, whip=7), vfx=[props(*HAT(0, -4.8, 5.25, *KH), *TOWNH())], sound="whoosh")
S("alone", 201, "dusk", [GG(-150, "worried")], cam([0, 63, -150], [-6, 60, -92], push=.09), vfx=[props(*SKY())])
S("somebody", 206, "fieldW", [UP("boy", 1.8, -6, 180, "blank"), GG(-150, "worried", faces=[(212, "bigHappy")])], cam([0, 36, -150], [-1.4, 4, 8], push=.012), vfx=[props(*SKY(), *TW())])
S("waves", 213, "fieldW", [GG(-150, "bigHappy", ("holdSky", ("waveBig", 218)))], cam([0, 66, -150], [8, 50, -76], push=.05, shake=[{"f0": WV + 4, "f1": WV + 34, "ampDeg": [.9, .9], "mode": "alt", "decay": .9}]), vfx=[{**props(*SKY()), "lift": [WV, 0, WV + 8, -7]}], sound="hit")
S("cant", 220, "fieldW", [GG(-150, "nervous", ("waveBig",))], cam([0, 47, -150], [6, 6, 18], push=.05, shake=shake(.5, 60)), vfx=[props(*TW()), {**props(*SKY()), "lift": [4, -7, 46, -26]}])
S("ran", 228, "street", [A("kid", 0, -12, 0, "scream", clips=[("runLeaning", -1000)], to=[1, 1], talk=False)], cam([0, 4.4, -6], [1, 5, 8.6], push=.02), crowds=[{**q, "hats": True} for q in SIDES(6)], sound="whoosh")
S("mistake", 234, "plaza", [A("kid", 0, 0, 0, "deadpan", talk=False)], cam([0, 4.7, 0], [.6, 4.8, 6.6], push=.08), vfx=[props(*HAT(0, 0, 5.25, *KH))], crowds=[{**crowd([-12, -22, 12, -7], 30, "water", 0, 0, 12, mood="stunned"), "hats": True}], sound="hit")
S("people", 238, "plaza", [A("kid", 0, -13, 0, "worried", xf=[{"f": 0, "y": 2.4}], contactShadow=0, clips=[("pointUp", 247)]) ], cam([0, 5.4, -12], [1.2, 8.8, 5.4], push=.12), vfx=[props(B(0, 1.2, -13, 3.6, 2.4, 3, "#c8904a", tex="wood"), *HAT(0, -13, 7.65, *KH))], crowds=[{**crowd([-9, -10, 9, -1], 26, "fire", 180, 0, 26), "hats": True}])
S("theylook", 252, "plaza", [], cam([0, 4, -8], [1, 17, 6], push=.12), crowds=[crowd([-11, -20, 11, 1], 60, "water", 0, 0, 21, mood="stunned", tip=42)], vfx=[{**props(*hats((-5, -6), (-1.5, -9), (3, -5), (5.4, -10), (.6, -2), (-3.8, -12), y=5.4)), "lift": [0, 0, 14, -5.2]}], sound="hit")
S("all", 255, "plaza", [UP("girl", -2.6, -2, 8), UP("mayor", 0, -3.4, 0), UP("baker", 2.7, -2, -8)], cam([0, 4.6, -2.6], [.6, 3.6, 7], push=.12), crowds=[crowd([-11, -20, 11, -6], 40, "fire", 0, 0, 22, mood="stunned", tip=30)])
S("faces", 258, "fieldW", [GG(-150, "mouthSmall", faces=[(262, "bigHappy")])], cam([0, 63.5, -150], [-4, 60, -98], push=.12), vfx=[props(*SKY())], sound="hit")
S("hewaved", 265, "fieldW", [GG(-150, "bigHappy", ("holdSky", ("waveBig", 266))), ], cam([0, 47, -150], [-5, 5, 18], push=.05, shake=shake(.35, 60)), vfx=[props(*TW()), {**props(*SKY()), "lift": [fr(267) - fr(265), 0, fr(267) - fr(265) + 20, -10]}], crowds=[crowd([-14, -26, 14, -8], 30, "water", 180, 0, 15, tip=30)])
S("bothhands", 268, "fieldW", [GG(-150, "laugh", ("waveBoth",))], cam([0, 46, -150], [5, 5, 18], push=.04, shake=[{"f0": 6, "f1": 60, "ampDeg": [1.3, 1.3], "mode": "alt", "decay": .95}]), vfx=[props(*TW()), {**props(*SKY()), "lift": [4, -10, 34, -62]}], sound="hit")
# ==== E. the sky comes down
MF = fr(284) - fr(276)
snd(271, *[Q("boom", 6 + i * 9, gain=-2) for i in range(4)], Q("crowd_panic", 0, dur="shot", gain=-2)); snd(276, Q("riser_fear", 0, gain=1), Q("boom", MF, gain=9), Q("rumble", MF, gain=6), Q("glass", MF + 3)); snd(287, Q("pop", 4)); snd(290, Q("crowd_panic", 0, dur="shot", gain=4), Q("whoosh_quick")); snd(291, Q("rumble", 0, dur="shot", gain=2)); snd(299, Q("transition"), Q("spoon", 10)); snd(308, Q("splash", 4, gain=-3)); snd(314, Q("splash", 0, gain=-4), Q("splash", 16, gain=-4)); snd(320, Q("bell_pop")); snd(321, Q("pop"), Q("pop_b", fr(322) - fr(321)), Q("pop_c", fr(323) - fr(321)))
S("clouds", 271, "void", [], cam([0, 11, -30], [2, 5, 10], push=.06, shake=shake(.6, 70)), vfx=[props(*TW(), *STARS()), *[{**props(CL(-15 + i * 9.5, 15 + (i % 2) * 3 - (3 if i == 1 else 0), -34 - (i % 2) * 4, 14, i + 3)), "lift": [i * 8 - 4, 40, i * 8 + 9, 0]} for i in range(4)]], crowds=RUNH(), sound="hit")
S("moon", 276, "void", [], cam([0, 13, -34], [-3, 5, 12], push=.05, shake=[{"f0": MF, "f1": MF + 40, "ampDeg": [1.6, 1.6], "mode": "alt", "decay": .92}]), vfx=[props(*BAKERY(0, -34, False), *HOUSE(-19, -42, lit=False), *HOUSE(19, -40, lit=False), *STARS()), {**props(MO(0, 24, -34, 10)), "lift": [2, 48, MF, 0]}, DUST(0, -26, 20, 9)], crowds=[crowd([-12, -24, 12, -10], 20, "water", 180, 0, 27, mood="stunned", tip=25)], sound="whoosh")
S("mayorrun", 287, "void", [A("mayor", 0, -5, 0, "scream", clips=[("armsUp", 289)], talk=False)], cam([0, 5.4, -5], [.8, 4.8, 3.6], push=.1), vfx=[props(*HAT(0, -5, 5.25, "#3a4a7a", "#ffd23a"), *HAT(0, -5, 6.2, "#e2483a", "#ffffff", .8), *BAKERY(7, -34, False), MO(7, 24, -34, 10), *STARS())], crowds=[crowd([-12, -30, 12, -12], 30, "fire", 0, 0, 14, mood="panic", walk=.9, walkDir=90, bothWays=True, run=True)], sound="hit")
S("run", 290, "voidS", [A("butcher", 0, -9, 0, "scream", clips=[("runLeaning", -1000)], to=[1, 2], talk=False)], cam([0, 4.4, -5], [1, 5, 8.6], push=.02, shake=shake(.4, 30)), crowds=SIDES(6, "panic", 1, True), sound="whoosh")
S("where", 291, "void", [], cam([0, 9, -30], [-3, 14, 12], push=.1, shake=shake(.3, 90)), vfx=[props(*TW(), *STARS()), {**props(B(0, 34, -50, 160, 5, 70, "#4aa6ff", glow=.6), *[CL(-40 + i * 13, 30, -18 - (i * 7 % 9), 15, i + 3) for i in range(7)]), "lift": [0, 4, 60, -5]}], crowds=[crowd([-14, -30, 14, -4], 40, "fire", 0, 0, 14, mood="panic", walk=.95, walkDir=90, bothWays=True, run=True), crowd([-14, -30, 14, -4], 24, "water", 0, 0, 9, mood="panic", walk=.95, walkDir=90, bothWays=True, run=True)])
S("paint", 299, "void", [A("kid", 0, -9, 0, "grittedAngry", clips=[("runLeaning", -1000)], to=[.6, 0], talk=False)], cam([0, 4.8, -6], [1.6, 5, 9.6], push=.03), vfx=[props(*SCHOOL(-3, -30), CL(-3, 12, -28, 18, 5), *BUCKET(3.4, -5), *BUCKET(4.6, -7, "#ffd23a"), *BUCKET(-3.8, -6, "#ff5a6a"), *BUCKET(-4.8, -8, "#5ac0ff"), *STARS())], sound="whoosh")
S("wrote", 308, "void", [DN("kid", 0, -5, 0, "blank", clips=[HELD("holdFront")])], cam([0, 3.6, -4], [2, 7.2, 5.4], push=.1), vfx=[props(*BRUSH(0, 2.6, -2.9), *BUCKET(3, -5), B(-1, .3, -2.4, 6, .4, 1.6, "#dfe4ea", glow=.5), *TOWNH())])
S("biggest", 314, "void", [A("kid", 6.6, -9, -90, "blank", talk=False)], cam([0, 0, -8], [3, 26, 8], push=.06), vfx=[props(*PAINT("H", -12, 1.25, x=-4.4), *BUCKET(8.4, -7)), {**props(*PAINT("I", -12, 1.25, x=1.6)), "show": [fr(317) - fr(314), 9999]}])
TOPV = lambda y=62, z=-12: cam([0, 0, z], [0, y, z + 14], push=.05)
WHO = [crowd([-17, -32, -14, 2], 8, "fire", 90, 0, 3, tip=30), crowd([14, -32, 17, 2], 8, "water", -90, 0, 4, tip=30)]
S("hi", 320, "void", [UP("kid", 0, 1, 180, "blank")], cam([0, 0, -7], [0, 32, 4], push=.05), vfx=[props(*PAINT("HI!", -12, 1.35, "#ffe25a"))], sound="hit")
S("dontwave", 321, "void", [UP("kid", 0, 8, 180, "blank")], TOPV(66, -8), vfx=[props(*PAINT("HI!", -31, .8, "#ffe25a"), *PAINT("PLEASE", -23.5, .8)), {**props(*PAINT("DON'T", -16, .8, "#ff6a5a")), "show": [fr(322) - fr(321), 9999]}, {**props(*PAINT("WAVE", -8.5, .8)), "show": [fr(323) - fr(321), 9999]}], crowds=WHO)
# ==== F. oops
PU = fr(342) - fr(335)
snd(324, Q("clock_tick", 0, dur="shot")); snd(327, Q("pop_soft")); snd(332, Q("pop_c", fr(334) - fr(332))); snd(335, Q("riser", PU, lead=1.8, gain=0), Q("rumble", 0, gain=3), Q("bell_pop", PU + 2)); snd(343, Q("transition", 0, gain=-6)); snd(349, Q("whoosh_air", 0, gain=-6)); snd(355, Q("drip", 8)); snd(359, Q("splash", 4, gain=-4)); snd(365, Q("pop"), Q("pop_b", fr(366) - fr(365)), Q("pop_c", fr(367) - fr(365))); snd(368, Q("bell_pop", fr(370) - fr(368)))
S("read", 324, "void", [GG(-150, "blank", ("rest", "lookDown"), look=[0, .05])], cam([0, 61, -146], [3, 50, -92], push=.08), vfx=[props(*STARS(-260, 20))], sound="hit")
S("hands", 327, "void", [GG(-150, "blank", ("holdFront", "lookDown"), look=[0, .05], faces=[(331, "mouthSmall")])], cam([0, 54, -140], [-6, 88, -66], push=.06), vfx=[props(*STARS(-260, 20))])
S("oops", 332, "void", [GG(-150, "nervous", ("rest",), faces=[(334, "mouthSmall")])], cam([0, 63.5, -150], [2, 61, -104], push=.1), vfx=[props(*STARS(-260, 20))], sound="hit")
S("pushed", 335, "fieldW", [GG(-150, "grittedAngry", ("holdSky",), faces=[(342, "bigHappy")])], cam([0, 47, -150], [-5, 5, 18], push=.05, shake=shake(.5, PU)), vfx=[props(*TW()), {**props(*SKY()), "lift": [0, -34, PU, 0]}], crowds=[crowd([-14, -26, 14, -8], 30, "water", 180, 0, 15, tip=30)])
S("sad", 343, "fieldW", [GG(-150, "worried", faces=[(347, "cry")])], cam([0, 63.5, -150], [5, 60, -100], push=.1), vfx=[props(*SKY())])
S("hundred", 349, "dusk", [GG(-190, "worried")], cam([0, 44, -190], [16, 12, 24], push=.08), vfx=[props(*SKY(-190, 0, 190), *HILL(-24, -90, 26, 12), *TREE(9, -40, 1.3))], sound="whoosh")
S("nobodyhi", 355, "dusk", [A("kid", 0, -5, 0, "worried", clips=[HELD("lookUp")], talk=False)], cam([0, 4.9, -5], [.8, 4, 1.8], push=.08), vfx=[props(*TOWNH())])
S("onemore", 359, "fieldW", [DN("kid", 0, -5, 0, "bigHappy", clips=[HELD("holdFront")])], cam([0, 3.6, -4], [-2, 7.2, 5.4], push=.1), vfx=[props(*BRUSH(0, 2.6, -2.9, "#ffe25a"), *BUCKET(-3, -5, "#ffe25a"), B(1, .3, -2.4, 6, .4, 1.6, "#ffe25a", glow=.5), *TOWNH())])
S("youcan", 365, "fieldW", [UP("kid", 0, 3, 180, "blank")], TOPV(56, -9), vfx=[props(*PAINT("YOU", -26, .95)), {**props(*PAINT("CAN", -17.5, .95)), "show": [fr(366) - fr(365), 9999]}, {**props(*PAINT("WINK", -9, .95, "#ffe25a")), "show": [fr(367) - fr(365), 9999]}], crowds=WHO, sound="hit")
S("did", 368, "fieldW", [GG(-150, "blank", faces=[(370, "wink")], blink=False)], cam([0, 63.5, -150], [-2, 61, -106], push=.1), vfx=[props(*SKY())])
# ==== G. the best neighbour
ACH = fr(429) - fr(428)
snd(371, Q("crowd_cheer", 0, dur="shot", gain=2), Q("whoosh_air", 4)); snd(377, Q("transition", 0, gain=-4)); snd(383, Q("crowd_cheer", 0, dur="shot", gain=1)); snd(390, *[Q(("pop", "pop_b", "pop_c")[i % 3], fr(w) - fr(390)) for i, w in enumerate((392, 394, 396, 398))]); snd(400, Q("clock_tick", 0, dur="shot"), Q("snore", 6, gain=-4)); snd(405, Q("bell_pop", 4)); snd(412, Q("pop_c")); snd(416, Q("drip", 14)); snd(421, Q("riser_fear", 0, gain=0)); snd(427, Q("whoosh_short", 0, gain=-3)); snd(428, Q("riser", ACH, lead=.6, gain=0)); snd(429, Q("boom", 1, gain=10), Q("rumble", 1, gain=7), Q("glass", 6), Q("crowd_panic", 8, gain=2))
HTH = [(-6 + (i * 37 % 13), -20 + (i * 23 % 14)) for i in range(12)]
S("nohats", 371, "plaza", [A("kid", -2, -3, 8, "bigHappy", clips=[HELD("armsUp")], talk=False), A("luna", 2, -3, -8, "laugh", clips=[HELD("armsUp")], talk=False)], cam([0, 7, -5], [1, 5, 8], push=.08), vfx=[{**props(*hats((-2, -3), (2, -3), *HTH, y=5.6)), "lift": [0, 0, 26, 11]}], crowds=[crowd([-11, -22, 11, -7], 40, "fire", 0, .95, 30)], sound="hit")
S("morning", 377, "fieldW", [UP("girl", -2.8, -5, 8, "happyArcs"), UP("grandma", 0, -6, 0, "bigHappy"), UP("fireman", 2.8, -5, -8, "bigHappy")], cam([0, 5, -6], [.8, 3.8, 5], push=.12), crowds=[crowd([-12, -24, 12, -9], 36, "water", 0, 0, 31, tip=28)], vfx=[props(*TOWNH())])
S("wewave", 383, "fieldW", [A("kid", -1.9, -5, 180, "blank", clips=[HELD("cheerLoop")], talk=False), A("luna", 2, -5, 180, "blank", clips=[HELD("cheerLoop")], talk=False), GG(-150, "happyArcs")], cam([0, 40, -150], [1, 4.4, 8], push=.05), vfx=[props(*SKY(), *TW())], crowds=[crowd([-14, -28, 14, -10], 34, "fire", 180, .95, 32)], sound="whoosh")
S("winks", 390, "fieldW", [GG(-150, "dotSmile", faces=[(392, "wink"), (393, "dotSmile"), (394, "wink"), (395, "dotSmile"), (396, "wink"), (397, "dotSmile"), (398, "wink"), (399, "happyArcs")], blink=False)], cam([0, 63.5, -150], [4, 60, -100], push=.08), vfx=[props(*SKY())])
S("hours", 400, "dusk", [A("mayor", 0, -5, 0, "sleep", blink=False, talk=False), GG(-150, "wink", blink=False)], cam([0, 30, -100], [1.4, 4.6, 6], push=.05, pan=[0, 34, -100]), vfx=[props(*SKY(), *TW(True), *ZZZ(2.4, 7, -5, .5))], crowds=[crowd([-12, -24, 12, -9], 26, "water", 0, 0, 33, mood="sleep")])
S("best", 405, "fieldW", [GG(-150, "bigHappy")], cam([0, 48, -150], [-10, 6, 20], push=.09), vfx=[props(*SKY(), *TW()), props(*BAKERY(6, -26, False))], crowds=[crowd([-14, -22, 14, -8], 26, "fire", 180, .9, 34)], sound="hit")
S("problem", 412, "fieldW", [A("kid", 0, -5, 0, "bigHappy", faces=[(415, "nervous")], talk=False)], cam([0, 4.8, -5], [.8, 4.8, 1.8], push=.08, whip=8), vfx=[props(*TOWNH())], sound="whoosh")
NOSE = props(dict(shape="cyl", pos=[0, 63.4, -140.6], size=[1.7, 1.4, 2.0], color="#ff4a3a", tex="flat", rotX=90), dict(shape="box", pos=[0, 56.6, -146], size=[15, 3.4, 17], color="#e2483a", tex="plaster", round=1.2), dict(shape="box", pos=[4.6, 50, -140.6], size=[4, 13, 1.8], color="#e2483a", tex="plaster", round=.8), *[B(4.6, 45 + i * 3.4, -139.6, 4.05, 1.1, .3, "#ffffff", tex="flat") for i in range(3)])
S("cold", 416, "fieldW", [GG(-150, "sleepGroan")], cam([0, 62, -150], [-4, 59, -96], push=.08), vfx=[props(*SKY()), NOSE], sound="hit")
S("about", 421, "fieldW", [UP("kid", -1.9, -5, 10, "nervous"), UP("luna", 1.9, -5, -10, "hollowShock")], cam([0, 5, -5], [.6, 3.8, 4.4], push=.1), vfx=[props(*TOWNH()), {**props(*HAT(-1.9, -5.2, 5.35, *KH), *HAT(1.9, -5.2, 5.35, *LH)), "lift": [fr(425) - fr(421) - 6, 7, fr(425) - fr(421) + 2, 0]}], crowds=[crowd([-12, -24, 12, -9], 36, "water", 0, 0, 31, tip=28, mood="stunned")])
S("ah", 427, "fieldW", [GG(-150, "preSneeze")], cam([0, 63, -150], [3, 60, -100], push=.08), vfx=[props(*SKY()), NOSE])
S("ahh", 428, "fieldW", [GG(-150, "preSneeze", ("holdSky", "lookUp"))], cam([0, 64, -150], [-2, 58, -108], push=.1, shake=shake(.4, 40)), vfx=[props(*SKY()), NOSE], sound="hit")
S("achoo", 429, "fieldW", [GG(-150, "sneeze", ("waveBoth",))], cam([0, 46, -150], [4, 5, 18], push=.03, shake=[{"f0": 0, "f1": 70, "ampDeg": [1.3, 1.3], "mode": "alt", "decay": .94}]), vfx=[props(*TW()), {**props(*SKY()), "lift": [4, 0, 44, -80]}, {**props(*[q for i in range(14) for q in HAT(-9 + (i * 37 % 19), -26 + (i * 23 % 16), 5.4, *HC[i % 4])]), "lift": [2, 0, 40, 26]}, {**props(*[CL(-10 + i * 6.5, 58 + (i % 2) * 5, -134, 7, i + 3) for i in range(4)]), "lift": [0, 0, 40, -46]}], crowds=[crowd([-14, -28, 14, -8], 40, "fire", 0, 0, 35, mood="panic", walk=.9, walkDir=90, bothWays=True, run=True)], sound="hit")

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if a["character"] != "sky" and a.get("blink") is not False and len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR:
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/words.wav", "names": ["Max", "Luna"], "sfx": ["Achoo"], "endHoldFrames": 40, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
