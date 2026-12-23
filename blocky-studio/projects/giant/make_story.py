"""Writes story.json for "Don't Wake The Giant". usage: python projects/giant/make_story.py"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "helpers.py")).read())
HERE = os.path.dirname(os.path.abspath(__file__))
# ---- looks and places
MOON = {"sky": {"top": "#0e1738", "horizon": "#40528c", "gradientHeight": 0.5, "haze": "#5a6ca4", "hazeHeight": 0.05, "cloudLight": "#5a6a9c", "cloudDark": "#1c2648", "cloudCover": 0.3, "cloudScale": 1.2, "cloudSeed": 3},
        "fog": {"color": "#3a4a7c", "density": 0.0022}, "post": {**NIGHT_POST, "grade": {**NIGHT_POST["grade"], "gain": [1.0, 0.99, 1.02]}},
        "lights": {"hemi": {"sky": "#7f92cc", "ground": "#39364e", "intensity": 1.6}, "key": {"color": "#ffeedd", "intensity": 2.5, "from": [0.4, 0.6, 0.8], "shadow": True}}}
GRASS = {"dark": "#5c7a3c", "light": "#86a552", "straw": "#a8bd6a"}
NGRASS = {"dark": "#2c4236", "light": "#4a6a4c", "straw": "#6a8a5a"}
DH = {"wall": "#cfc4b2", "roof": "#a04a3c", "window": "#5a6a80", "windowGain": 1, "lit": 0}
SUN = {"sky": {"top": "#2f86ea", "horizon": "#9fd8ff", "gradientHeight": 0.55, "haze": "#d4efff", "hazeHeight": 0.05, "cloudLight": "#ffffff", "cloudDark": "#c4dcf6", "cloudCover": 0.4, "cloudScale": 1.1, "cloudSeed": 5},
       "fog": {"color": "#bfe4ff", "density": 0.0012}, "lights": {"hemi": {"sky": "#f4f2ff", "ground": "#c0b094", "intensity": 1.3}, "key": {"color": "#fff0cf", "intensity": 3.1, "from": [0.62, 0.66, 0.5], "shadow": True}},
       "post": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.12, "radius": 0.6, "threshold": 0.97}, "ao": {"radius": 1.4, "intensity": 1.0}, "grade": {"saturation": 1.12, "contrast": 1.04, "lift": [0, 0, 0], "gain": [1, 1, 1], "gamma": 1, "vignette": 0}}}
def PLACE(kind, look, over, lit=0, focus=(0, 0, -12), extent=44): return dict(set="village", setParams={"kind": kind, "lit": lit}, look=look, lookOverrides=over, shadow={"focus": list(focus), "extent": extent})
SCENES["field"] = PLACE("field", "DAY_SUN", SUN, focus=(0, 0, -14), extent=52)
SCENES["fieldN"] = PLACE("field", "NIGHT_EMBER", MOON, .7, focus=(0, 0, -14), extent=52)
SCENES["beach"] = PLACE("beach", "DAY_SUN", SUN, extent=36)
SCENES["street"] = PLACE("street", "DAY_SUN", SUN)
SCENES["night"] = PLACE("street", "NIGHT_EMBER", MOON, .7)
SCENES["plaza"] = PLACE("plaza", "DAY_SUN", SUN)
INDOOR = {"lights": {"hemi": {"sky": "#fff2e2", "ground": "#b08a6a", "intensity": 1.5}, "key": {"color": "#ffeccc", "intensity": 2.3, "from": [-0.5, 0.75, 0.7], "shadow": True}}}
SCENES["kitchen"] = PLACE("room", "INTERIOR_NEUTRAL", INDOOR, focus=(-1, 3, -4), extent=22)
SCENES["barn"] = PLACE("barn", "INTERIOR_NEUTRAL", INDOOR, focus=(-1, 3, -4), extent=22)
DRESS.clear()
B = lambda x, y, z, w, h, d, col, **k: dict(shape="box", pos=[x, y, z], size=[w, h, d], color=col, **k)
C = lambda x, y, z, r, h, col, **k: dict(shape="cyl", pos=[x, y, z], size=[r, h], color=col, **k)
WC = ["#ffd98a", "#ffc9b2", "#cfe6f5", "#fff1d6", "#f7c0cc", "#cfeccb"]; RC = ["#e2553d", "#4f7fb8", "#d9663a", "#3f8f86", "#c8483a"]; ST = ["timber", "plaster", "brick", "siding", "timber"]
def HOUSE(x, z, w=9, h=7.5, d=8, wall=None, roof=None, lit=True, jump=0, style=None, floors=2):   # a whole textured house
    n = abs(int(x * 7 + z * 3)); return [dict(shape="house", x=x, z=z, w=w * 1.3, d=d * 1.1, floors=floors, seed=n % 97, style=style or ST[n % 5], color=wall or WC[n % 6], roof=roof or RC[n % 5], lit=.75 if lit else 0, jump=jump)]
def TREE(x, z, s=1): return [dict(shape="tree", x=x, z=z, s=s, seed=abs(int(x * 3 + z)))]
HUT = lambda x, z: [dict(shape="house", x=x, z=z, w=11, d=8, floors=1, seed=7, style="hut", color="#d89a62", roof="#5fae4a", door="#c8432f", shutter="#2fa36b", awning=None, lit=.8), dict(shape="barrel", x=x + 7, z=z + 3), dict(shape="bush", x=x - 6.6, z=z + 4, seed=3), dict(shape="bush", x=x + 6.4, z=z + 5.4, s=.8, seed=5)]
def BED(x, z, col="#d8503a", sleeper=False):   # headboard far from the camera
    k = [B(x, .9, z, 5, .7, 7.6, "#7a4e2e"), B(x, 1.5, z, 4.8, .7, 7.2, "#f2eee4"), B(x, 2.6, z - 3.8, 5.2, 4.6, .4, "#6a4024"), B(x, 2.9, z - 2.7, 3.6, 2.2, 1.1, "#ffffff", rotX=-38)]
    return k + ([B(x, 2.62, z + 1.2, 4.7, 3.3, .5, col, rotX=-66), *[B(x + q, 2.66, z + 1.22, .45, 3.32, .5, "#f0e4c8", rotX=-66) for q in (-1.5, 0, 1.5)], B(x, 1.95, z + 2.9, 4.9, .5, 1.6, col), B(x, 3.2, z - .32, 4.74, .5, .58, "#f6f2ea", rotX=-66)] if sleeper else [B(x, 1.95, z + 1.4, 4.9, .5, 4.4, col)])
def ZZZ(x, y, z, s=1, col="#ffffff"):
    out = []
    for k, (dx, dy, q) in enumerate([(0, 0, .7), (1.7, 1.6, 1), (3.8, 3.6, 1.35)]):
        u = s * q; cx, cy = x + dx * s, y + dy * s
        out += [B(cx, cy + .5 * u, z, u, .2 * u, .15, col, glow=.5), B(cx, cy - .5 * u, z, u, .2 * u, .15, col, glow=.5), B(cx, cy, z, 1.2 * u, .2 * u, .15, col, glow=.5, rotZ=45)]
    return out
def LIE(ch, x, z, face="sleep", **kw):  # propped up in the bed at (x, z)
    return A(ch, x, z + 2.0, 0, face, xf=[{"f": 0, "y": 1.75, "pitch": -66}], contactShadow=0, **kw)
def BEDCAM(x=0, z=-4, push=.1, near=False, shake=None):
    return cam([x, 3.0 if near else 2.8, z - 1.7], [x + 1.2, 7.4, z + 4.4] if near else [x + 2.6, 8.4, z + 7.4], push=push, shake=shake)
SC = 14
def GL(x=66, z=-170, face="sleep", y=26, roll=90, **kw): return A("giant", x, z, 0, face, scale=SC, trees=True, contactShadow=0, xf=kw.pop("xf", [{"f": 0, "y": y, "roll": roll}]), **kw)
def GS(x=0, z=-120, face="tired", clips=(), **kw): return A("giant", x, z, 0, face, scale=SC, contactShadow=0, clips=[("sit", -990), *clips], **kw)
def GT(x=0, z=-90, face="tired", clips=(), **kw): return A("giant", x, z, 0, face, scale=SC, contactShadow=0.4, clips=clips, **kw)
def Q(t, at_=0, **k): return {"type": t, "at": at_, **k}
def pick(*ks): return list(ks)
DUST = lambda x, z, n=16, s=9: STEAM((x, 1, z), n, s, "#b8b0a4", .5)
def snd(cue, *x): MANUAL_SFX[cue] = list(x)
def shake(a=.35, n=60, f=0): return [{"f0": f, "f1": f + n, "ampDeg": [a, a], "mode": "random"}]
LATEIN = {"lights": {"hemi": {"sky": "#ffe4c4", "ground": "#a87a5a", "intensity": 1.45}, "key": {"color": "#ffd8a0", "intensity": 2.0, "from": [0.5, 0.7, 0.7], "shadow": True}}}
OH = lambda **k: props(*HOUSE(-7, -17, **k))   # Otto's house

# ==== A. the law
snd(0, Q("transition"), Q("groan", 20, gain=-8)); snd(10, Q("whoosh_air")); snd(17, Q("pop_b", 20)); snd(26, Q("pop_soft_in")); snd(32, Q("bark", 6, gain=-10)); snd(36, Q("pop_c")); snd(40, Q("click")); snd(45, Q("riser", 0, lead=1.84, gain=-4))
S("world", 0, "field", [GL(44, -160)], cam([6, 20, -160], [10, 10, 36], push=.12, whip=-14), vfx=[props(*HOUSE(-9, -44, lit=False), *HOUSE(8, -52, lit=False), *HOUSE(24, -48, lit=False), *HOUSE(-26, -56, lit=False))], crowds=[crowd([-14, -40, 16, -16], 22, "water", 0, 0, 3, walk=.5, walkDir=90, bothWays=True)], sound="whoosh")
S("asleep", 7, "field", [GL(62, -80)], cam([3, 25, -80], [-4, 14, -14], push=.12), vfx=[props(*ZZZ(-11, 31, -58, 1.6))])
S("beach", 10, "beach", [A("girl", -2, -6, 15, "bigHappy", clips=[("cheerLoop", -1000)]), A("boy", 3, -8, -15, "laugh")], cam([0, 4, -7], [3, 5, 8], push=.2, whip=8), vfx=[{"type": "water", "pos": [0, .1, -110], "size": [400, 180]}, props(C(6, 4, -10, .15, 8, "#f0ece0"), dict(shape="cyl", pos=[6, 8.2, -10], size=[.2, 1.6, 4], color="#e8503a"), C(-6, .7, -5, .7, 1.4, "#e8503a"), B(6, .3, -7, 2.4, .2, 5, "#3a8ac8"))], dress=False)
S("foot", 17, "field", [A("kid", -4.5, -4, 10, "deadpan", clips=[("pointUp", 19)]), A("giant", 6, -58, -90, "sleep", scale=11, trees=True, contactShadow=0, xf=[{"f": 0, "y": 22, "roll": 90}])], cam([-1, 6.5, -6], [1, 3.4, 12], push=.1), vfx=[props(*HOUSE(-14, -40, lit=False), *HOUSE(30, -44, lit=False))], sound="hit")
S("whispers", 22, "street", [A("girl", -1.8, -6, 50, "eyesClosedTalk", clips=[HELD("handUpQuick")]), A("boy", 1.8, -6, -50, "blank", faces=[(25, "happyArcs")])], med(0, -6, side=.6, dist=11.5), crowds=TOWN(2))
FUR = lambda items: [{**q, "tex": "plaster", "round": .22} for q in items]
HORSE = lambda x, z: FUR([B(x, 4, z, 5.6, 2.4, 2, "#8a5a38"), B(x + 3, 6, z, 1.2, 3, 1.3, "#8a5a38", rotZ=-20), B(x + 4, 7.3, z, 2.4, 1.2, 1.2, "#8a5a38"), B(x + 2.7, 6.7, z, .5, 3, .5, "#2a1a14", rotZ=-20), B(x - 3, 3.8, z, .5, 2.6, .5, "#2a1a14", rotZ=-15), C(x + 4.3, 7.6, z + .62, .16, .1, "#0c0a0e", rotX=90)] + 
    [B(x + a, 1.8, z + b, .75, 2.6, .75, "#7a4c2e") for a in (-2.2, 2.2) for b in (-.6, .6)] + [B(x + a + .25, .35, z + b, 1.5, .7, 1, "#f07ab0") for a in (-2.2, 2.2) for b in (-.6, .6)] + [B(x + a + .75, .8, z + b, .5, .4, .5, "#ffffff") for a in (-2.2, 2.2) for b in (-.6, .6)])
S("slippers", 26, "street", [A("baker", -4.2, -5, 60, "happyArcs", clips=[HELD("reachForward")])], cam([1.2, 4.1, -6], [4.2, 5.2, 11], push=.1, whip=7), vfx=[props(*HORSE(1, -7))], crowds=TOWN(5))
DOG = lambda x, z: FUR([B(x, 1.5, z, 3, 1.5, 1.5, "#c89050"), B(x + 1.9, 2.5, z, 1.5, 1.5, 1.5, "#c89050"), B(x + 1.5, 3.4, z - .5, .4, .8, .4, "#7a4a24"), B(x + 1.5, 3.4, z + .5, .4, .8, .4, "#7a4a24"), B(x - 1.7, 2.5, z, .35, 1.4, .35, "#c89050", rotZ=25)] + [B(x + a, .4, z + b, .45, .9, .45, "#a87038") for a in (-1.1, 1.1) for b in (-.5, .5)])
DOGP = lambda x, z: DOG(x, z) + [B(x + 3.3, 2.4, z, 1.1, 2.4, 3, "#f4f2ff", rotZ=8), C(x + 2.1, 2.8, z + .77, .14, .08, "#0c0a0e", rotX=90)]
S("dogs", 32, "street", [A("boy", -3.6, -7, 35, "nervous", talk=False)], cam([.6, 3.2, -5], [2.2, 4, 7.2], push=.1, shake=shake(.2, 30)), vfx=[props(*DOGP(-.6, -4.5))], crowds=TOWN(6))
S("babies", 36, "kitchen", [A("baby", 0, -4, 0, "scream", faces=[(38, "scream")], scale=.62, blink=False), A("girl", -3.6, -6, 25, "worried", talk=False)], cam([0, 3.1, -4], [.6, 4, 5], push=.08, shake=shake(.15, 40)), vfx=[props(B(0, .45, -2.6, 5.6, .9, .1, "#0a0a0c"), *[B(-1.9 + i * .95, .47, -2.52, .65, .13, .04, "#ffffff", glow=.6) for i in range(5)])])
SIGN = [C(-2.6, 3, -7, .2, 6, "#5a4030"), C(4.6, 3, -7, .2, 6, "#5a4030"), B(1, 6.2, -7, 9, 4.4, .4, "#f0e6cc"), B(1, 6.2, -7.1, 9.6, 5, .3, "#b03a2c")]
S("rule", 40, "street", [A("mayor", 0, -5, 8, "angryTalk", clips=[("pointUp", 42)])], close(0, -5, dist=8.2), crowds=TOWN(7), sound="hit")
S("dont", 45, "field", [A("mayor", -2, -3, 10, "angryTalk", clips=[HELD("handUpQuick")]), GL(66, -90, "sleep", talk=False)], cam([1, 7.2, -4], [2.4, 3.2, 12], push=.1), sound="hit")
# ==== B. the odd part
snd(49, Q("whoosh_quick")); snd(54, Q("groan", 14)); snd(60, Q("transition"), Q("rumble", 8, gain=-6)); snd(75, Q("groan", 4, gain=2))
S("weird", 49, "street", [A("kid", 0, -5, 10, "smug", clips=[("shrugOut", 51)])], med(0, -5, whip=9), crowds=TOWN(8), sound="whoosh")
S("groaning", 54, "fieldN", [GL(62, -80, "sleepGroan", talk=[58, 59])], cam([3, 25, -80], [-2, 10, -16], push=.12, shake=shake(.25, 60, 14)))
S("rolls", 60, "fieldN", [GL(62, -110, "sleepGroan", talk=[62, 63], xf=[{"f": 0, "y": 26, "roll": 90}, {"f": 26, "y": 30, "roll": 78}, {"f": 40, "y": 26, "roll": 100}, {"f": 60, "y": 27, "roll": 88}])], cam([8, 18, -110], [0, 7, 16], push=.1, shake=shake(.4, 60, 10)), vfx=[props(*HOUSE(-10, -36), *HOUSE(12, -40)), DUST(4, -60, 14, 14)])
S("quieter", 67, "street", [A("mayor", 0, -4, 5, "angryTalk", clips=[HELD("handUpQuick")])], cam([0, 4.2, -5], [1.6, 4.6, 9], push=.16), crowds=[crowd([-8, -26, 12, -8], 34, "water", 0, 0, 9, mood="worried"), crowd([-8, -26, 12, -8], 20, "fire", 0, 0, 10, mood="worried")])
S("worse", 75, "fieldN", [GL(62, -74, "sleepGroan", talk=True)], cam([2, 26, -74], [6, 12, -20], push=.1, shake=shake(.6, 40)), sound="hit")
# ==== C. the narrator
snd(78, Q("pop_soft")); snd(80, Q("snore", 6)); snd(82, Q("snore", 0), Q("glass", 16)); snd(86, Q("pop_c")); snd(92, Q("snore", 0, gain=3)); snd(96, Q("transition")); snd(102, Q("whoosh_air"))
BEDK = [*BED(0, -4, sleeper=True), *ZZZ(1.5, 5.6, -5.4, .5)]
S("me", 78, "kitchen", [A("kid", 0, -3, 5, "blank", faces=[(80, "deadpan")])], close(0, -3))
S("cracks", 82, "kitchen", [LIE("kid", 0, -4, faces=[(83, "eyesClosedTalk")])], BEDCAM(push=.1, shake=shake(.5, 50)), vfx=[props(*BED(0, -4, sleeper=True), *ZZZ(1.5, 5.6, -5.4, .5), *[B(-12 + (i * 3.7) % 9, 4 + (i * 2.3) % 6, -7 + (i * 1.9) % 5, .35 + (i % 3) * .2, .5, .06, "#bfe0f4", rotZ=i * 40, rotY=i * 25, glow=.25) for i in range(16)])])
S("cold", 86, "kitchen", [A("kid", 0, -3.5, 8, "worried", faces=[(91, "disgust")])], med(0, -3.5, side=1.5, dist=9.5, ty=4.3), vfx=[props(B(.06, 4.42, -2.87, .26, .24, .2, "#e8503a", glow=.2), C(3.4, 1.2, -4, 1, 2.4, "#8a6a48"), C(3.4, 2.7, -4, .5, .7, "#ffffff"), *[B(-3 + i * 1.3, .2, -1.5 + (i % 2), .7, .35, .7, "#ffffff", rotY=i * 30) for i in range(5)])])
S("loud", 92, "street", [A("girl", -2.5, -6, 0, "scream", clips=[HELD("coverEars")], talk=False), A("boy", 2, -6.5, 0, "nervous", clips=[HELD("coverEars")], talk=False)], med(0, -6, side=1, shake=shake(.5, 40)), crowds=TOWN(9, mood="panic"), sound="hit")
BARNX = HOUSE(4, -26, 13, 10, 12, "#e8503c", "#6a7488", lit=False, style="barn")
S("moved", 96, "field", [A("mayor", 3.5, -14, -90, "neutralTalk", clips=[("walk", -1000)], to=[-4, -14]), A("boy", -4.5, -14, -90, "nervous", clips=[("walk", -1000)], to=[-12, -14])], cam([0, 4, -14], [3, 5.5, 5], push=.05, to=[-6, 5.5, 5], pan=[-8, 4, -14]), vfx=[{**props(*BED(-.5, -14)), "follow": 0}])
S("barn", 101, "field", [A("kid", -6, -10, 30, "deadpan", talk=False)], cam([0, 6, -22], [-5, 5, 16], push=.18, whip=8), vfx=[props(*BARNX)], sound="whoosh")
S("miles", 104, "barn", [A("kid", 0, -3, 8, "deadpan", faces=[(106, "blank")])], med(0, -3, side=2, dist=10, ty=4), vfx=[props(*BED(3, -7))])
# ==== D. Otto, the nickname
snd(109, Q("transition")); snd(116, Q("pop_b")); snd(124, Q("click")); snd(127, Q("pop_c")); snd(131, Q("crowd_cheer", 0, dur="shot", gain=-6))
S("otto", 109, "plaza", [A("otto", 0, 0, 8, "smug", talk=False)], med(0, 0, whip=8, dist=11), crowds=[crowd([-14, -20, 14, -8], 26, "water", 0, 0, 11, mood="calm", walk=.4, walkDir=90, bothWays=True)], sound="whoosh")
CHIPS = props(B(0, 3.0, 1.75, 1.5, 2, .7, "#e8382c"), B(0, 3.05, 2.12, 1.1, .8, .06, "#ffd23a"))
S("chips", 116, "plaza", [A("otto", 0, 0, 0, "happyArcs", faces=[(119, "mouthSmall"), (121, "happyArcs"), (123, "mouthSmall")], clips=[HELD("holdFront")], talk=False)], cam([0, 4.1, 0], [1.4, 4.5, 9.2], push=.1), vfx=[CHIPS], crowds=[crowd([-12, -16, 12, -7], 18, "fire", 0, 0, 12)])
S("noone", 124, "plaza", [A("girl", -3, -1, -20, "blank", talk=False, look=[-.04, 0]), A("otto", 0, 0, 0, "smug", talk=False, clips=[HELD("holdFront")]), A("boy", 3, -1, 20, "blank", talk=False, look=[.04, 0])], med(0, 0, side=.5, dist=12), vfx=[CHIPS], crowds=[crowd([-12, -16, 12, -7], 18, "fire", 0, 0, 12)])
S("calls", 127, "plaza", [A("otto", -2, 0, 50, "laugh", clips=[HELD("reachForward")]), A("kid", 2.4, 0, -40, "deadpan", talk=False)], med(0, 0, side=.5, dist=11.5), crowds=[crowd([-12, -18, 12, -7], 24, "water", 0, 0, 13, mood="cheer")], sound="hit")
S("everyone", 131, "plaza", [A("kid", 0, 0, 5, "deadpan", faces=[(134, "worried")], talk=False)], cam([0, 4.3, 0], [1, 5.6, 13], push=.22), crowds=[crowd([-10, -12, 10, -3], 30, "water", 0, .2, 14, mood="cheer"), crowd([-10, -12, 10, -3], 18, "fire", 0, .2, 15, mood="cheer")])
# ==== E. Grandpa
snd(136, Q("transition"), Q("snore", 12, gain=-3)); snd(139, Q("whoosh_quick")); snd(149, Q("pop_soft_in")); snd(162, Q("transition")); snd(168, Q("clock_tick", 0, gain=-8))
S("gpsnore", 136, "barn", [LIE("grandpa", 0, -4, faces=[(137, "eyesClosedTalk")])], BEDCAM(push=.1), vfx=[props(*BED(0, -4, "#3a6aa8", True), *ZZZ(1.5, 5.6, -5.4, .5))], lookOverrides=LATEIN)
S("hut", 139, "fieldN", [GL(66, -62, "sleepSmile"), A("grandpa", 7.5, -14, -20, "happyArcs", clips=[("wave", 142)], talk=False)], cam([2, 15, -40], [5, 7, 20], push=.12, whip=-9), vfx=[props(*HUT(1, -24)), props(*ZZZ(-5, 29, -38, 1.3))])
S("onething", 149, "barn", [A("grandpa", -2, -4, 40, "dotSmile"), A("kid", 2, -4, -40, "blank", scale=.8, talk=False)], med(0, -4, side=.5, dist=10.5, ty=4), lookOverrides=LATEIN)
S("saying", 154, "barn", [A("grandpa", -1, -4, 15, "dotSmile", faces=[(158, "happyArcs")])], cam([-1, 4.7, -4], [.5, 4.8, 4], push=.05), lookOverrides=LATEIN)
S("lost", 162, "fieldN", [A("kid", 5, -10, 200, "blank", talk=False)], cam([2, 5.5, -20], [6.5, 5, 6], push=.15), vfx=[props(*HOUSE(0, -24, 8, 6.5, 7, lit=False, style="hut", floors=1))])
S("meant", 168, "fieldN", [A("kid", 0, -8, 10, "worried", faces=[(172, "blank")], look=[0, -.04])], close(0, -8), vfx=[props(*HOUSE(-8, -26, 8, 6.5, 7, lit=False, style="hut", floors=1))])
# ==== F. the spoon
snd(175, Q("clock_tick", 0, gain=-6), Q("riser", 60, gain=-4)); snd(182, Q("spoon", 0, gain=4), Q("bell_pop")); snd(183, Q("riser_burst", 24, lead=2, gain=-2)); snd(187, Q("rumble", 0, gain=3), Q("groan", 10)); snd(193, Q("rumble", 0), Q("whoosh_air", 6))
NIN = {"lights": {"hemi": {"sky": "#b4b8ea", "ground": "#8a6a5c", "intensity": 1.65}, "key": {"color": "#ffd8a0", "intensity": 2.5, "from": [.5, .7, .6], "shadow": True}}}
S("night", 175, "kitchen", [A("otto", 0, -5, 0, "happyArcs", faces=[(179, "hollowShock")], clips=[HELD("reachForward")], talk=False)], cam([0, 3.9, -4], [1.2, 5.2, 6.8], push=.14), vfx=[props(*DINNER(0, -2.4))], setParams={"lit": 1}, lookOverrides=NIN)
SPOON = [B(-.3, .16, 0, 3.0, .16, .34, "#d4dbe4", rotY=22, glow=.12), dict(shape="cyl", pos=[1.45, .2, -.72], size=[.72, .2, .55], color="#e4eaf2", glow=.15)]
S("clink", 182, "kitchen", [A("otto", -1, -5, 10, "hollowShock", talk=False)], cam([0, 2.7, -3], [1.2, 3.6, 7.6], push=.1, shake=IMPACT(0)), vfx=[props(*SPOON)], sound="hit", setParams={"lit": 1}, lookOverrides=NIN)
S("eye", 183, "fieldN", [GL(62, -70, "sleep", faces=[(185, "oneEye")], talk=False)], cam([3, 25, -70], [2, 18, -30], push=.12, shake=IMPACT(fr(185) - fr(183))), sound="hit")
UP = fr(193) - fr(187)
S("satup", 187, "fieldN", [A("giant", 60, -130, 0, "oneEye", faces=[(190, "tired")], scale=SC, trees=True, contactShadow=0, clips=[("rest", -1000), ("sit", 189)], xf=[{"f": 6, "y": 26, "roll": 90}, {"f": UP - 10, "y": 0, "roll": 0}], path=[{"f": 6, "pos": [60, -130]}, {"f": UP - 10, "pos": [2, -130]}], talk=False)], cam([2, 24, -130], [4, 6, 14], push=.1, shake=shake(.6, 80)), vfx=[props(*HOUSE(-11, -38), *HOUSE(12, -42)), DUST(0, -80, 18, 20)], crowds=[crowd([-10, -30, 12, -12], 16, "water", 180, 0, 16, mood="panic")])
S("trees", 193, "fieldN", [GS(0, -84, "tired", talk=False)], cam([0, 38, -84], [12, 16, -14], push=.1, shake=shake(.4, 50)), vfx=[props(*[dict(shape="tree", x=-26 + i * 8.5, y=34 - (i * 11) % 26, z=-70 + (i % 3) * 4, s=1.15, seed=i, rotZ=i * 47 + 20, rotX=i * 31) for i in range(7)]), DUST(0, -60, 14, 16)])
# ==== G. everyone fails
snd(198, Q("whoosh_short")); snd(209, Q("pop_b")); snd(214, Q("transition")); snd(219, Q("groan", 0, gain=-3), Q("boom", 20)); snd(227, Q("pop_c"), Q("whoosh_quick", 20)); snd(236, Q("splash", 8)); snd(240, Q("rumble", 0, gain=2), Q("riser_fear", 40, lead=3.5, gain=-6))
S("mayorran", 198, "night", [A("mayor", 2, -26, 0, "nervous", clips=[("runLeaning", -1000)], to=[2, -14], talk=False)], track([2, 4.2, -26], [4.5, 5, -13], [0, 0, 12]), crowds=SIDES(17, "worried", .3))
S("please", 204, "fieldN", [A("mayor", 0, -4, 15, "worried", clips=[("handUpQuick", 204)]), GS(4, -110, "tired", talk=False)], cam([1.5, 9.5, -5], [2, 2.6, 11], push=.08), vfx=[props(*HOUSE(-13, -36))])
S("couldnt", 209, "fieldN", [GS(0, -84, "tiredBlank", faces=[(211, "tired")], look=[0, .04], talk=False, clips=[("lookDown", 210)])], cam([0, 44, -84], [8, 24, -32], push=.12))
S("choir", 214, "fieldN", [A("girl", -3, -4, 0, "bigHappy", talk=True), A("boy", 0, -3.4, 0, "mouthSmall", talk=True), A("baker2", 3, -4, 0, "bigHappy", talk=True), GS(0, -120, "tired", talk=False)], cam([0, 9, -4], [1.5, 4, 13], push=.1), crowds=[crowd([-9, -10, 9, -6], 16, "water", 0, 0, 18, mood="cheer")])
S("hill", 219, "fieldN", [GS(0, -120, "tiredFrown", clips=[HELD("coverEars")], talk=False)], cam([0, 32, -120], [6, 7, 8], push=.12, shake=IMPACT(20)), vfx=[props(dict(shape="cyl", pos=[0, 66, -120], size=[8, 18, 30], color="#4f7a3e"), *[q for i in range(6) for q in [dict(shape="cyl", pos=[-20 + 8 * i, 66 + 7 * (1 - abs(i - 2.5) / 2.5), -106], size=[.2, 10, 3], color="#3d6636")]], B(0, 57, -120, 52, 3, 48, "#7a5a3c"), *HOUSE(-12, -38), *HOUSE(13, -42))])
BK = lambda x, z, y=0: [dict(shape="cyl", pos=[x, y + .9, z], size=[1, 1.8, .75], color="#c08048", tex="wood"), C(x, y + 1.35, z, .97, .16, "#5a6478"), C(x, y + 1.82, z, .88, .08, "#fffdf4")]
S("bakers", 227, "night", [A("baker", 0, -6, 0, "neutralTalk", clips=[("walk", -1000)], to=[0, -1.5]), A("baker2", 4, -9, 0, "nervous", clips=[("walk", -1000)], to=[4, -4.5], talk=False)], cam([1.5, 3.4, -5], [3.5, 6.5, 11], push=.12), vfx=[props(*[q for i in range(7) for j in range(5) for q in BK(-7.5 + i * 2.6, -11 - j * 2.8)])], crowds=[crowd([-8, -60, 12, -28], 24, "fire", 0, 0, 19, mood="worried")])
S("drank", 236, "fieldN", [GS(0, -84, "tiredBlank", clips=[("drink", -4)], talk=False)], cam([0, 38, -84], [10, 16, -14], push=.1), vfx=[props(dict(shape="cyl", pos=[0, 44, -58], size=[9, 14, 6.5], color="#c08048", rotX=-50, tex="wood"), dict(shape="cyl", pos=[0, 44 + 4.6 * .643, -58 - 4.6 * .766], size=[8.9, 1.1, 8.5], color="#5a6478", rotX=-50), dict(shape="cyl", pos=[0, 44 - 4.6 * .643, -58 + 4.6 * .766], size=[7.7, 1.1, 7.3], color="#5a6478", rotX=-50))])
S("stoodup", 240, "fieldN", [GT(0, -110, "tiredFrown", clips=[("sit", -990), ("rest", 5)], talk=False)], cam([0, 20, -110], [5, 3, 12], push=.1, pan=[0, 42, -110], shake=shake(.7, 60)), vfx=[props(*HOUSE(-12, -34), *HOUSE(13, -38)), DUST(0, -80, 16, 18)], crowds=[crowd([-9, -26, 9, -10], 16, "fire", 180, 0, 20, mood="panic")], sound="hit")
# ==== H. the foot, the reframe
snd(243, Q("riser", 0, gain=0)); snd(247, Q("boom", 0, gain=-4)); snd(253, Q("crowd_panic", 0, dur="shot", gain=2)); snd(260, Q("whoosh_quick")); snd(264, Q("pop_soft")); snd(280, Q("bell_pop")); snd(289, Q("clock_tick", 0, gain=-10)); snd(293, Q("transition", 0, gain=-4))
S("lifted", 243, "fieldN", [GT(0, -44, "tiredFrown", clips=[("footUp", 4)], talk=False)], cam([0, 26, -40], [26, 5, 52], push=.06, pan=[-2, 33, -40], shake=shake(.3, 40)), vfx=[OH()], crowds=[crowd([2, -20, 16, -8], 14, "water", 180, 0, 21, mood="panic")])
S("above", 247, "fieldN", [GT(0, -44, "tiredFrown", clips=[("footUp", -200)], talk=False), A("otto", -1.5, -7, 170, "scream", clips=[HELD("armsUp")], talk=False)], cam([-6, 12, -16], [5, 3.2, 9], push=.12), vfx=[OH()], sound="hit")
S("ran", 253, "night", [A("kid", 0, -6, 180, "blank", talk=False)], cam([0, 4.5, -8], [2, 5.4, 6.5], push=.1), crowds=[crowd([-8, -60, -2.5, 6], 30, "fire", 0, 0, 22, mood="panic", run=True, walk=1, walkDir=0), crowd([2.5, -60, 12, 6], 34, "water", 0, 0, 23, mood="panic", run=True, walk=1, walkDir=0)])
S("looking", 257, "fieldN", [A("kid", 0, -5, 8, "blank", look=[0, -.05], clips=[HELD("lookUp")])], cam([0, 4.6, -5], [1.2, 4.2, 3.2], push=.05), vfx=[props(*HOUSE(9, -28))])
S("red", 264, "fieldN", [GT(0, -44, "tired", talk=False)], cam([0, 64, -44], [3, 58, -16], push=.1))
S("tired", 268, "fieldN", [GT(0, -44, "tiredFrown", faces=[(271, "tired")], talk=False, look=[0, .03])], cam([0, 62, -44], [-12, 52, -4], push=.12))
S("hadnt", 274, "fieldN", [A("kid", -.6, 1, 176, "blank", talk=False), GT(4, -80, "tired", talk=False, look=[-.02, .04])], cam([0, 26, -60], [1, 2.4, 15], push=.06, fov=60), vfx=[props(*HOUSE(-15, -36))])
S("understood", 280, "fieldN", [A("kid", 0, -5, 8, "blank", faces=[(283, "bigHappy")])], close(0, -5, whip=7), vfx=[props(*HOUSE(9, -28))], sound="whoosh")
S("never", 284, "kitchen", [A("otto", -1, -5, 10, "blank", talk=False)], cam([0, 2.6, -3], [-1, 3.8, 7.4], push=.14), vfx=[props(*SPOON)], setParams={"lit": 1}, lookOverrides=NIN)
S("quiet", 289, "night", [], cam([0, 5, -30], [2, 5, 10], push=.15), sound="hit")
S("somebody", 293, "barn", [A("grandpa", -1, -4, 15, "dotSmile", faces=[(297, "happyArcs")])], cam([-1, 4.7, -4], [.5, 4.8, 4], push=.05), lookOverrides=LATEIN)
# ==== I. the act
snd(301, Q("whoosh_air")); snd(311, Q("pop_b")); snd(315, Q("snore", 6, gain=-9)); snd(319, Q("groan", 0, gain=-3)); snd(335, Q("pop_soft")); snd(341, Q("riser", 60, gain=-6)); snd(348, Q("snore", 0, gain=6), Q("boom")); snd(349, Q("glass", 0, gain=3)); snd(351, Q("boom", 0)); snd(353, Q("pop_soft")); snd(356, Q("rumble", 0, gain=-4)); snd(367, Q("rumble", 0, gain=1)); snd(372, Q("boom", 0, gain=6))
PIL = {**props(B(0, 3, -28.4, 2.6, 1.7, .9, "#ffffff")), "follow": 0}
S("pillow", 301, "fieldN", [A("kid", 2, -30, 0, "neutralTalk", clips=[("runLeaning", -1000), ("holdFront", -999)], to=[2, -10], talk=False)], track([2, 4, -30], [5, 4.6, -16.5], [0, 0, 20]), vfx=[PIL])
S("tohut", 307, "fieldN", [A("kid", 9, -4, None, "worried", clips=[("runLeaning", -1000)], to=[4, -16], talk=False), GT(-4, -90, "tiredFrown", talk=False)], cam([1, 18, -30], [8, 4, 12], push=.08, fov=58), vfx=[props(*HUT(1, -24))])
S("pretend", 311, "barn", [LIE("kid", 0, -4, face="sleep", faces=[(315, "smug"), (317, "eyesClosedTalk")])], BEDCAM(push=.1), vfx=[props(*BED(0, -4, "#3a6aa8", True))], setParams={"lit": 1}, lookOverrides=NIN)
S("frowned", 319, "fieldN", [GT(0, -44, "tired", faces=[(321, "tiredFrown")], talk=False, clips=[HELD("lookDown")])], cam([0, 60, -38], [6, 44, -6], push=.1), sound="hit")
S("fake", 323, "fieldN", [GT(0, -44, "tiredFrown", talk=False, look=[.03, .04], clips=[HELD("shrugOut")])], cam([0, 50, -44], [-14, 26, 14], push=.14))
S("closed", 328, "barn", [LIE("kid", 0, -4, face="blank", faces=[(332, "sleep")], talk=False)], BEDCAM(near=True, push=.05), vfx=[props(*BED(0, -4, "#3a6aa8", True))], setParams={"lit": 1}, lookOverrides=NIN)
S("hadcold", 335, "barn", [LIE("kid", 0, -4, face="disgust", faces=[(339, "sleep")], talk=False)], BEDCAM(push=.12), vfx=[props(*BED(0, -4, "#3a6aa8", True), *[B(-6 + i * 1.5, .2, -.8 + (i % 2), .7, .35, .7, "#ffffff", rotY=i * 30) for i in range(7)])], setParams={"lit": 1}, lookOverrides=NIN)
S("thought", 341, "fieldN", [A("grandpa", -2.2, -10, 35, "dotSmile", talk=False), A("kid", 2, -10, -30, "bigHappy", scale=.8, talk=False)], med(0, -10, side=.5, dist=11, ty=4), vfx=[props(*HUT(-1, -26))], lookOverrides={"post": LATE_POST, "lights": LATE["lights"], "sky": DUSK["sky"], "fog": {"color": "#d8a8a0", "density": .003}})
S("slept", 345, "barn", [LIE("kid", 0, -4, face="sleepSmile", talk=False)], BEDCAM(near=True, push=.05), vfx=[props(*BED(0, -4, "#3a6aa8", True), *ZZZ(1.5, 5.6, -5.4, .5))], setParams={"lit": 1}, lookOverrides=NIN)
S("honk", 348, "barn", [LIE("kid", 0, -4, face="scream", talk=False)], BEDCAM(near=True, push=.1, shake=shake(1.1, 40)), vfx=[props(*BED(0, -4, "#3a6aa8", True), *ZZZ(1.5, 5.6, -5.4, .5)), STEAM((-3, 4, -2.5), 8, 1.5, "#ffffff", .4)], sound="hit", setParams={"lit": 1}, lookOverrides=NIN)
S("windows", 349, "fieldN", [], cam([-7, 4.5, -14], [-4, 4.4, 1], push=.12, shake=shake(.9, 40)), vfx=[OH(), props(*[B(-13 + (i * 2.9) % 12, 2 + (i * 1.7) % 6, -12 + (i * 1.3) % 5, .3 + (i % 3) * .2, .5, .06, "#cfe8f8", rotZ=i * 40, rotY=i * 25, glow=.4) for i in range(26)])])
S("roofs", 351, "fieldN", [], cam([0, 7, -30], [6, 6, 8], push=.12, shake=shake(.9, 40)), vfx=[props(*HOUSE(-10, -30, jump=3.2), *HOUSE(3, -36, jump=4), *HOUSE(16, -30, jump=2.6))], sound="hit")
S("blinked", 353, "fieldN", [GT(0, -44, "tired", faces=[(355, "sleep")], talk=False)], cam([0, 64, -44], [3, 58, -16], push=.1))
DN = fr(356)
S("footdown", 356, "fieldN", [GT(4, -44, "tiredBlank", faces=[(361, "sleepSmile")], clips=[("footUp", -200), ("footDown", 357)], talk=False)], cam([-2, 16, -30], [18, 6, 28], push=.1), vfx=[props(*HOUSE(-14, -17))])
S("next", 363, "fieldN", [A("otto", -4, -5, 170, "blank", talk=False), GT(9, -34, "sleepSmile", talk=False)], cam([0, 9, -20], [-6, 4, 12], push=.1), vfx=[props(*HOUSE(-9, -20)), DUST(4, -18, 10, 5)])
DD = fr(372) - fr(367)
S("down", 367, "fieldN", [A("giant", 0, -130, 0, "sleepSmile", scale=SC, trees=True, contactShadow=0, talk=False, clips=[("rest", -1000)], xf=[{"f": 0, "y": 0, "roll": 0}, {"f": DD, "y": 26, "roll": 90}], path=[{"f": 0, "pos": [0, -130]}, {"f": DD, "pos": [52, -130]}])], cam([4, 28, -130], [2, 6, 16], push=.08, pan=[4, 20, -130]), vfx=[props(*HOUSE(-11, -38), *HOUSE(12, -42))])
S("boom", 372, "fieldN", [GL(62, -110, "sleepSmile", talk=False)], cam([4, 18, -110], [2, 6, 16], push=.1, shake=[{"f0": 0, "f1": 20, "ampDeg": [1.2, 1.2], "mode": "alt", "decay": .85}]), vfx=[props(*HOUSE(-11, -36, jump=1.5), *HOUSE(12, -40, jump=1.5)), DUST(0, -60, 24, 22)], sound="hit")
# ==== J. morning and coda
snd(373, Q("transition"), Q("snore", 30, gain=-10)); snd(385, Q("click")); snd(387, Q("pop_b", 20)); snd(396, Q("crowd_cheer", 0, dur="shot")); snd(406, Q("bark", 0), Q("bark", 22, gain=2)); snd(410, Q("pop_c")); snd(415, Q("money")); snd(419, Q("whoosh_quick")); snd(426, Q("spoon", 4), Q("bell_pop", 24))
PJ = lambda s, m="stunned": [crowd([-11, -18, 11, -5], 26, "water", 0, 0, s, mood=m), crowd([-11, -18, 11, -5], 18, "fire", 0, 0, s + 1, mood=m)]
WARM = {**SUN, "sky": {**SUN["sky"], "horizon": "#ffe0b8", "haze": "#fff0d8"}, "lights": {"hemi": {"sky": "#fff4e8", "ground": "#c8b090", "intensity": 1.3}, "key": {"color": "#ffe6b4", "intensity": 3.0, "from": [0.6, 0.6, 0.6], "shadow": True}}}
MORN = WARM
S("morning", 373, "field", [A("mayor", -3, -3, 5, "blank", talk=False), A("girl", 3, -3, -5, "blank", talk=False), GL(66, -120, "sleepSmile", talk=False)], cam([0, 10, -8], [5, 6, 20], push=.14, whip=-8), crowds=PJ(30), lookOverrides=MORN, sound="whoosh")
S("staring", 380, "field", [A("kid", 0, -4, 5, "blank", talk=False)], med(0, -4, side=1.5, dist=10), vfx=[props(*HUT(-3, -20))], lookOverrides=MORN)
S("nobodyw", 385, "field", [A("mayor", 0, -3, 5, "deadpan", faces=[(386, "blank")], talk=False)], close(0, -3), crowds=PJ(30), lookOverrides=MORN)
S("ottowalk", 387, "field", [A("otto", -7, -4, 90, "worried", faces=[(391, "dotSmile")], clips=[("walk", -1000), ("holdFront", -999)], path=[{"u": 0, "pos": [-8, -4]}, {"u": .55, "pos": [-2.4, -4]}, {"u": 1, "pos": [-2.3, -4]}], talk=False), A("kid", 2.4, -4, -60, "blank", faces=[(393, "bigHappy")], talk=False)], med(0, -4, side=.5, dist=13.5), vfx=[{**props(B(-6.2, 3.0, -4, 1.2, 1.5, 2.4, "#e8b83a"), B(-6.2, 3.0, -4, 1.24, .3, 2.44, "#d8503a")), "follow": 0}, props(*HUT(3, -24))], crowds=[crowd([-12, -18, 12, -9], 26, "water", 0, 0, 30, mood="calm")], lookOverrides=MORN)
S("loudest", 396, "street", [A("kid", 0, -5, 5, "bigHappy", clips=[("armsUp", 401)]), A("girl", -4, -7, 15, "laugh", clips=[HELD("cheerLoop")], talk=False), A("boy", 4, -7, -15, "bigHappy", clips=[HELD("cheerLoop")], talk=False)], med(0, -5, side=1, dist=14, whip=8), crowds=TOWN(33, cheer=.6, mood="cheer"), sound="whoosh", lookOverrides=WARM)
S("bark2", 406, "street", [A("boy", -4, -7, 30, "laugh", talk=False)], cam([.3, 3, -5], [1.8, 3.6, 5.5], push=.12, shake=shake(.3, 40)), vfx=[props(*DOG(-1.2, -4.5), C(.9, 2.8, -3.72, .14, .08, "#0c0a0e", rotX=90), B(1.7, 2.1, -4.5, .5, .5, .8, "#5a2a20"))], crowds=TOWN(34, mood="cheer"), lookOverrides=WARM)
S("anymore", 410, "field", [GL(66, -90, "sleepSmile", talk=False), A("kid", 0, -4, 5, "smug")], cam([1, 5.6, -5], [2.4, 3.4, 12.5], push=.08), lookOverrides=WARM)
S("doctor", 415, "field", [A("kid", 0, -4, 5, "smug", faces=[(418, "bigHappy")], clips=[("shrugOut", 417)])], close(0, -4, dist=8.6), vfx=[props(C(0, 5.2, -3.3, .34, .1, "#b8c6d6", rotX=90), B(0, 4.98, -3.4, 1.25, .14, .1, "#2a2a30"), *HOUSE(8, -26, lit=False), *HUT(-10, -28))], lookOverrides=WARM)
S("still", 419, "kitchen", [A("otto", 0, -5.5, 0, "worried", faces=[(424, "deadpan")], talk=False), A("mayor", 4.2, -6.5, -40, "angryFrown", talk=False)], cam([.8, 4, -5], [1.4, 5, 6.6], push=.1), vfx=[props(*DINNER(0, -2.8))], lookOverrides=LATEIN)
S("spoons", 426, "kitchen", [A("otto", -1.6, -5, 15, "nervous", look=[.05, .04], talk=False)], cam([.6, 3.7, -4], [1.2, 4.8, 7.2], push=.1), vfx=[props(C(2.6, 1.3, -4, 1.2, 2.6, "#8a6a48"), B(2.6, 4.2, -4, 2.6, 3, 2.2, "#cfe4f0"), B(2.6, 5.75, -4, 2.8, .25, 2.4, "#3a3a42"), B(2.6, 2.7, -4, 2.8, .25, 2.4, "#3a3a42"), B(2.6, 4.1, -2.85, .5, 2.2, .14, "#f4f6fa", glow=.3), dict(shape="cyl", pos=[2.6, 5.0, -2.8], size=[.42, .14], color="#f4f6fa", rotX=90, glow=.3), B(2.6, 3.2, -2.75, .9, .8, .3, "#e8b83a"))], sound="hit", lookOverrides=LATEIN)

for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR and a["character"] != "giant":
            a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 1080, "height": 1920, "audio": "audio/giant.wav", "names": ["Otto", "Otto's", "Grandpa", "Grandpa's", "Chainsaw", "Doctor"], "sfx": ["Honk", "Clink", "Boom"], "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
