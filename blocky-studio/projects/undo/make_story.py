"""Writes story.json for "In This Town, You Only Get One Undo". usage: python projects/undo/make_story.py
The acting (elbows, knees, moving faces), Cherry Lane and the rewind are new in this one."""
import os, re, math
_D = os.path.dirname(os.path.abspath(__file__))
_src = lambda p: open(os.path.join(_D, "..", p, "make_story.py"), encoding="utf-8").read().split("\n# ==== A.")[0]
exec(open(os.path.join(_D, "helpers.py"), encoding="utf-8").read())
HERE = _D; W = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]; DRESS = {}
def _take(p, *names):
    t = _src(p)
    for n in names: exec(re.search(r"^(?:def %s\(|%s = ).*\n(?:[ \t]+.*\n)*" % (n, n), t, re.M).group(0), globals())
_take("giant", "SUN"); _take("house", "DAWN")
POST = {"toneMapping": "none", "exposure": 1, "bloom": {"strength": .22, "radius": .6, "threshold": .95}, "ao": {"radius": 1.3, "intensity": 1.0}, "grade": {"saturation": 1.1, "contrast": 1.03, "lift": [0, 0, 0], "gain": [1.02, 1, .97], "gamma": 1, "vignette": .08}}
L = lambda sky, ground, hi, key, ki, frm: {"hemi": {"sky": sky, "ground": ground, "intensity": hi}, "key": {"color": key, "intensity": ki, "from": frm, "shadow": True}}
GREY = {**SUN, "sky": {**SUN["sky"], "top": "#6a7488", "horizon": "#b8c0cc", "haze": "#c4cad4", "cloudLight": "#d8dce4", "cloudDark": "#8a92a4", "cloudCover": .75}, "lights": L("#d0d8e8", "#8a8a98", 1.35, "#e8ecf8", 2.0, [.3, .8, .5]), "post": {**POST, "grade": {**POST["grade"], "saturation": .62, "vignette": .22}}}
GOLD = {**SUN, "sky": {**SUN["sky"], "top": "#5a8ae8", "horizon": "#ffcf98", "haze": "#ffe4b8", "cloudLight": "#fff0dc", "cloudDark": "#f8b8a0"}, "fog": {"color": "#ffe0b8", "density": .0022}, "lights": L("#fff0e4", "#c09a80", 1.2, "#ffdcaa", 3.0, [-.5, .6, .75]), "post": POST}
MEM = {**GOLD, "post": {**POST, "grade": {**POST["grade"], "saturation": .72, "gain": [1.08, 1, .86], "vignette": .3}}}
LANE = lambda over, focus=(0, 0, -8), extent=46, look="DAY_SUN", **p: dict(set="lane", setParams=p, look=look, lookOverrides=over, shadow={"focus": list(focus), "extent": extent})
ROOM = lambda kind, lights, **p: dict(set="indoor", setParams={"kind": kind, **p}, look="INTERIOR_NEUTRAL", lookOverrides={"lights": lights, "post": POST}, shadow={"focus": [0, 3, -4], "extent": 26})
SCENES = {"home": LANE(SUN, (-11, 0, -12)), "road": LANE(SUN, (3, 0, -6), 54), "crane": LANE(SUN, (9, 0, -16), 40), "grey": LANE(GREY, (6, 0, -8), 50), "greyC": LANE(GREY, (9, 0, -14), 34), "gold": LANE(GOLD, (0, 0, -8), 54), "gold40": LANE(GOLD, (12, 0, -14), 44, balls=42), "mem": LANE(MEM, (3, 0, -8), 46, balls=0), "dawn": LANE(DAWN, (0, 0, -8), 60),
          "salon": ROOM("salon", L("#fff0f4", "#d8a0b0", 1.35, "#fff2e0", 2.3, [.4, .7, .75])), "school": ROOM("school", L("#f4f6ff", "#c8b890", 1.35, "#fff2dc", 2.3, [-.4, .7, .75])), "class": ROOM("classroom", L("#f4fff8", "#c8a070", 1.35, "#fff2dc", 2.4, [-.5, .7, .7])), "bistro": ROOM("bistro", L("#d0a8c8", "#5a3040", 1.15, "#ffd8a8", 2.3, [.3, .6, .8]))}
fd = lambda w, c: fr(w) - fr(c)          # frames between two words
END = lambda i, c: round(W[i]["end"] * 30) - fr(c)
GR, OFF = "#35e06a", "#8a8e98"
CUR = [0]
def P(ch, x, z, yaw=0, face="calm", faces=(), clips=(), btn=GR, **kw):
    kw.setdefault("talk", False)
    if ch.startswith(("kid", "tot")): kw.setdefault("scale", .82 if ch != "tot" else .52)
    elif ch in ("girl", "boy", "boyB"): kw.setdefault("scale", .84)
    c0, rest = [], []
    for c in clips: c0.append((c, -990) if isinstance(c, str) else (c[0], c[1] if c[1] >= 0 else c[1])) 
    a = {"character": ch, "pos": [x, z], "faces": [{"f": 0, "v": face}] + [{"f": f, "v": v} for f, v in faces], "clips": [{"clip": c, "at": -10 if f == -990 else f} for c, f in c0]}
    if yaw is not None: a["yaw"] = yaw
    if btn: a["button"] = btn if isinstance(btn, list) else [[0, btn]]
    a.update(kw); return a
def K(x, y, z, d, az=0, el=6, **kw):
    """camera looking at (x, y, z) from distance d; az 0 = from +z, el = degrees above"""
    a, e = math.radians(az), math.radians(el); return cam([x, y, z], [x + math.sin(a) * math.cos(e) * d, y + math.sin(e) * d, z + math.cos(a) * math.cos(e) * d], **kw)
def KK(keys, shake=None, fov=47):
    """free camera: [(u, target, d, az, el), ...]"""
    o = []
    for u, (x, y, z), d, az, el in keys:
        a, e = math.radians(az), math.radians(el); o.append({"u": u, "pos": [x + math.sin(a) * math.cos(e) * d, y + math.sin(e) * d, z + math.cos(a) * math.cos(e) * d], "target": [x, y, z], **({"ease": "sine"} if u else {})})
    return {"fov": fov, "keys": o, **({"shake": shake} if shake else {})}
Q = lambda type, at=0, gain=0, **k: {"type": type, "at": at, "gain": gain, **k}
def snd(cue, *q): MANUAL_SFX.setdefault(cue, []).extend(q)
SHK = lambda a, n=40, f=0: [{"f0": f, "f1": f + n, "ampDeg": [a, a], "mode": "alt", "decay": .9}]
SG = lambda kind, x, y, z, at=0, **k: {"type": "sign", "kind": kind, "x": x, "y": y, "z": z, "at": at, **k}
DOG = lambda x, z, yaw=90, s=.4, **k: {"type": "pet", "kind": "dog", "x": x, "z": z, "yaw": yaw, "s": s, "tongue": True, **k}
SQ = lambda path, **k: {"type": "squirrel", "path": path, **k}
TR = lambda path, **k: {"type": "truck", "path": path, **k}
RIG = lambda items, **k: {"type": "rig", "items": [dict(i) for i in items], **k}
RW = lambda at=0, **k: {"type": "rewind", "at": at, "real": True, **k}
BURST = lambda at, frm, **k: {"type": "burst", "at": at, "from": list(frm), **k}
DOOR = lambda open_, **k: {"type": "door", "x": 6.55, "y": .95, "z": -25.0, "w": 3.3, "h": 6.2, "open": open_, **k}
b_ = lambda x, y, z, w, h, d, c, r=.05, **k: dict(shape="box", pos=[x, y, z], size=[w, h, d], color=c, tex="flat", round=r, **k)
c_ = lambda x, y, z, r, h, c, **k: dict(shape="cyl", pos=[x, y, z], size=[r, h], color=c, tex="flat", **k)
o_ = lambda x, y, z, r, c, **k: dict(shape="ball", pos=[x, y, z], size=[r], color=c, tex="flat", **k)
def BALLI(r=.6, c="#e2263a"): return [o_(0, 0, 0, r, c), dict(shape="cyl", pos=[0, 0, 0], size=[r * 1.012, r * .34], color="#ffffff", tex="flat"), dict(shape="cyl", pos=[0, 0, 0], size=[r * 1.02, r * .1], color=c, tex="flat")]
CAKE = [c_(0, -.12, 0, 1.15, .14, "#dfe4ec")] + [q for i, (r, h, y) in enumerate(((.95, .75, .3), (.7, .65, 1.0), (.46, .55, 1.58))) for q in [c_(0, y, 0, r, h, "#fffaf4"), c_(0, y - h / 2 + .08, 0, r + .04, .14, "#ff9ac4")] + [o_(math.sin(a * .785) * r, y + h / 2, math.cos(a * .785) * r, .09, "#ff9ac4") for a in range(8)]] + [b_(-.12, 2.12, 0, .16, .46, .16, "#26407a"), b_(.14, 2.1, 0, .2, .42, .2, "#ffffff"), o_(-.12, 2.44, 0, .1, "#e8b088"), o_(.14, 2.42, 0, .1, "#e8b088")]
CONE = [dict(shape="cyl", pos=[0, .1, 0], size=[.05, .9, .26], color="#e0a050", tex="hay", rotX=180), o_(0, .62, 0, .32, "#ff9ac4"), o_(0, 1.0, 0, .25, "#fff6ea")]
PLATE = [c_(0, 0, 0, .7, .08, "#ffffff"), o_(0, .12, 0, .5, "#f6d98a"), o_(0, .4, 0, .26, "#d83a20"), o_(.1, .56, .06, .17, "#8a3a22")]
SCIS = [b_(0, .4, 0, .1, 1.1, .06, "#dfe4ec", rotZ=14), b_(0, .4, .05, .1, 1.1, .06, "#c4ccd8", rotZ=-14), dict(shape="cyl", pos=[-.2, -.2, 0], size=[.17, .08], color="#ff5a8a", tex="flat", rotX=90), dict(shape="cyl", pos=[.2, -.2, 0], size=[.17, .08], color="#ff5a8a", tex="flat", rotX=90)]
RING = [b_(0, 0, 0, .6, .34, .6, "#c8304a", .08), b_(0, .36, -.28, .6, .6, .1, "#c8304a", .05), c_(0, .3, 0, .16, .06, "#ffd23a", rotX=90), o_(0, .5, 0, .13, "#a8f0ff")]
hold = lambda items, hand="R", at=(0, 0, 0), rot=(0, 0, 0), s=1, **k: {"hand": hand, "items": [dict(i) for i in items], "at": list(at), "rot": list(rot), "s": s, **k}
def WALK(ch, x0, z0, x1, z1, n, face="smile", clip="walk2", btn=GR, **k): return P(ch, x0, z0, None, face, clips=[clip], path=[{"f": 0, "pos": [x0, z0]}, {"f": n, "pos": [x1, z1]}], btn=btn, **k)
XTRA = ["granny", "jogger", "girl", "boy", "mail", "lady", "boyB"]
def LIFE(n=100, skip=(), z=5.6):
    """neighbours passing by in the back of a shot"""
    q = [c for c in XTRA if c not in skip]; return [WALK(q[0], -16, z, 6, z, n * 5, btn=OFF), WALK(q[1], 22, z + .8, -22, z + .8, n * 4, btn=OFF, clip="run2" if q[1] == "jogger" else "walk2")]
HX, HZ = -11.4, -11.6      # the pavement in front of the hero's house

# ==== A. the rule
snd(0, Q("pop"), Q("crowd_cheer", 0, -14))
S("hook", 0, "home", [P("kid", HX, -10, 0, "excited", faces=[(fd(4, 0), "grin")], clips=["jump2", ("wristUp", fd(4, 0))], gaze=[[fd(4, 0), 0, 4]], talk=True), WALK("granny", -19, -12.6, -7, -12.6, 260, btn=OFF), WALK("mail", -3, 5, -18, 5, 200, btn=OFF), P("mom", HX + 3.2, -13.4, -10, "smile", clips=["wave2"])], KK([(0, (HX, 5, -14), 26, 16, 16), (.55, (HX, 3.4, -10), 9.5, 6, 5), (1, (HX, 3.3, -10), 8.6, 2, 4)]))
S("wrist", 5, "home", [P("kid", 0, 0, 0, "sly", clips=["wristUp"], talk=True)], K(.62, 3.0, .9, 4.2, 14, 6, push=.12), vfx=[SG("star", 2.0, 4.8, -.4, 5, s=.35)], sound="hit", setParams={}, shadow={"focus": [0, 0, 0], "extent": 12})
n = fd(10, 7); snd(7, Q("click", 6, 4))
S("press", 7, "home", [P("kid", HX, -10, 0, "grin", clips=["wristUp", ("pressIt", 1)], press=[7], btn=[[0, GR], [7, OFF]], gaze=[[0, 10, 14]])], K(HX + .2, 2.95, -9.4, 5.2, 8, 28), vfx=[{"type": "flash", "x": HX + .3, "y": 2.8, "z": -9, "at": 7, "R": 2.4, "color": "#9affc0"}], sound="hit")
N = fd(17, 10); h = round(N * .46)     # the ice cream falls, and un-falls
snd(10, Q("pop_soft", round(h * .5), 2), Q("whoosh_quick", h, 2))
S("tenseconds", 10, "road", [P("girl", -2.2, 5.4, 25, "love", faces=[(round(h * .42), "shock"), (round(h * .8), "sob")], clips=["offer", ("flinch", round(h * .45))], btn=GR), P("boy", 2.0, 5.2, -22, "smile", faces=[(round(h * .5), "laughing")], clips=["hips", ("lolPoint", round(h * .55))])], K(-.4, 2.6, 5.4, 10.5, 4, 6), vfx=[RIG(CONE, path=[[0, -1.45, 3.15, 6.9], [round(h * .4), -1.45, 3.15, 6.9], [round(h * .72), -1.0, .55, 7.5]], pitches=[[0, 0], [round(h * .4), 0], [round(h * .72), 165]], s=1.25), RW(h, until=round(h * 1.85))], time=[[0, 0], [h, h], [round(h * 1.85), 4], [N + 40, 8]], sound="whoosh")
S("one", 17, "home", [P("kid", HX, -10, 0, "stern", clips=["handUp"], gaze=[[0, 0, 0]], talk=True)], K(HX, 3.6, -10, 6.4, -14, 2), sound="hit")
S("life", 19, "road", [P("tot", -3.1, 5.4, 12, "excited", clips=["jump2"]), P("kid", -1.15, 5.4, 6, "grin", clips=["wristUp"]), P("mom", .95, 5.2, -4, "smile", clips=["showWrist"]), P("granny", 3.0, 5.2, -12, "joy", clips=["wristUp"])], KK([(0, (-1.3, 2.9, 5.4), 11.5, 10, 5), (1, (1.2, 3.5, 5.2), 12.5, -6, 5)]), sound="whoosh")
S("nobody", 23, "road", [P("kid", 0, 6.8, 0, "starry", clips=["cheeks", ("shrug2", fd(25, 23))], talk=True), P("boy", -2.4, 4, 14, "flat", clips=["scratch"], gaze=[[0, 24, 0], [20, -20, 0]]), P("lady", 2.5, 3.8, -14, "think", clips=["think2"]), P("mail", .2, 2.0, 0, "bored", clips=["hips"], gaze=[[0, 20, -8]])], K(0, 3.6, 5.4, 11.5, 0, 6), vfx=[SG("?", -2.4, 6.2, 4, 4), SG("?", 2.5, 7.0, 3.8, 9), SG("?", .2, 7.2, 2, 14)], sound="hit")
S("onlyyou", 27, "road", [P("kid", 0, 6.8, 0, "wink", clips=["point"], talk=True)], K(0, 3.5, 6.8, 5.2, 8, 3), sound="hit")
# ==== B. how people waste it
snd(29, Q("groan", 4, -4))
S("waste", 29, "road", [P("mail", -2.7, 5.2, 12, "cringe", clips=["shrug2"], btn=OFF), P("lady", -.9, 4.4, 4, "sad", clips=["showWrist"], btn=OFF), P("uncle", 1.1, 4.4, -4, "nervous", clips=["scratch"], btn=OFF), P("jogger", 2.8, 5.4, -14, "sob", clips=["sobbing"], btn=OFF)], KK([(0, (-.5, 3.9, 5), 14, 8, 5), (1, (.5, 3.9, 5), 12.6, -5, 5)]), sound="whoosh")
snd(33, Q("pop_b", 2)); snd(37, Q("click", fd(39, 37) - 4, 3))
S("salon", 33, "salon", [P("teacherBad", 0, -5, 0, "gasp", faces=[(12, "horror"), (fd(36, 33), "sob")], clips=["hips", ("cheeks", 8)]), P("stylist", 3.2, -6.4, -26, "proud", clips=["hips", ("wave2", 14)], hold=[hold(SCIS, "R", (0, -.4, .1))])], KK([(0, (0, 4.6, -5), 6.0, -8, 0), (1, (.6, 4.2, -5.4), 12.5, 4, 5)], shake=IMPACT(8)), vfx=[SG("!", -2, 7.6, -5.4, 9)], sound="hit")
N = fd(40, 37); p = fd(39, 37)
S("haircut", 37, "salon", [P("teacherBad", 0, -5, 0, "furious", clips=["wristUp", ("pressIt", p - 9)], press=[p - 3], btn=[[0, GR], [p - 3, OFF]])], K(0.1, 4.0, -4.6, 7, 8, 24, shake=IMPACT(p - 3)), vfx=[{"type": "flash", "x": 0, "y": 4.4, "z": -3.6, "at": p - 3, "R": 5, "color": "#9affc0"}], sound="hit")
N = fd(44, 40)
snd(40, Q("whoosh_quick", 0))
S("mailwalk", 40, "road", [WALK("mail", -7, 4.9, 1.2, 4.9, fd(47, 40) + 10, face="proud", clip="walk2", hold=[hold(CAKE, "both", (0, -.55, 2.0), s=.95)]), WALK("granny", 9, 6.4, -8, 6.4, 300, btn=OFF), WALK("boyB", 12, 1.6, -12, 1.6, 200, clip="run2")], KK([(0, (-6.4, 3.9, 5), 11, 24, 4), (1, (-2.4, 3.9, 5), 10, 10, 4)]), sound="whoosh")
p = fd(46, 44); snd(44, Q("splash", p + 5, 3), Q("pop", p + 4, 3))
S("sneeze", 44, "road", [P("mail", 0, 5, 14, "worried", faces=[(3, "presneeze"), (p + 1, "sneeze"), (p + 16, "shock")], clips=["carryBox", ("achoo", p - 14)], hold=[hold(CAKE, "both", (0, -.55, 2.0), s=.95, until=p + 4)], wear=[["cake", "#ffffff", p + 5]])], K(.3, 4.0, 5.6, 8.4, -10, 5, shake=IMPACT(p + 3)), vfx=[BURST(p + 4, (0.5, 3.6, 7.2), n=70, v=.3, size=1.6)], sound="hit")
q = fd(51, 47); snd(47, Q("whoosh_quick", q - 4, 2), Q("drip", 6))
S("cake", 47, "road", [P("mail", 0, 5, 6, "flat", clips=["carryBox"], wear=[["cake", "#ffffff", 0]], gaze=[[0, 0, 4], [12, 18, 0]]), P("lady", -3, 2.6, 22, "gasp", clips=["cheeks"]), P("uncle", 3.1, 2.8, -24, "horror", clips=["cheeks"])], K(0, 4.4, 5, 7.8, 6, 3), vfx=[BURST(0, (0, 4.6, 6.4), n=16, v=.05, g=.004, size=1)], sound="hit")
p = fd(54, 53) + 4; snd(53, Q("bell_pop", fd(57, 53), 0))
S("uncle", 53, "bistro", [P("uncle", -1.9, -4.4, 62, "nervous", faces=[(fd(56, 53), "love")], clips=[("kneel", 6), ("offer", fd(56, 53))], hold=[hold(RING, "R", (0, -.75, .3), (-60, 0, 0), 1.15)], gaze=[[0, 0, -14]]), P("lady", 1.9, -4.6, -62, "smile", faces=[(fd(57, 53), "gasp")], clips=["relax", ("cheeks", fd(57, 53))], gaze=[[0, 0, 12]])], KK([(0, (0, 3.8, -4.4), 13.5, -6, 6), (1, (0, 3.9, -4.4), 11, 4, 4)]), vfx=[SG("heart", -1.6, 6.6, -4.4, fd(56, 53), s=.5, rise=.02), SG("heart", .4, 7.6, -5, fd(58, 53), s=.4, rise=.02)], sound="whoosh")
snd(62, Q("crowd_cheer", 2, -10))
S("laughs", 62, "bistro", [P("lady", 1.4, -4.6, -24, "laughing", clips=["lol", ("lolPoint", 12)]), P("uncle", -1.7, -4.0, 50, "cringe", clips=["kneel", ("offer", -30)], hold=[hold(RING, "R", (0, -.75, .3), (-60, 0, 0), 1.15)], gaze=[[0, 0, -12]])], K(.2, 4.1, -4.4, 9.6, 6, 0, shake=SHK(.12, 60)), sound="hit")
S("nine", 65, "bistro", [P("uncle", 0, -4, 10, "nervous", faces=[(8, "horror")], clips=["shiver"], btn=GR), ], K(0, 4.3, -4, 5.2, -10, 4, push=.2), vfx=[SG("anger", -2, 6.4, -5, 3, s=.4)], sound="hit")
p = 8; snd(67, Q("click", p, 4), Q("whoosh_quick", p + 3, 1))
S("intime", 67, "bistro", [P("uncle", -1.6, -4.2, 20, "horror", faces=[(p + 5, "nervous"), (p + 14, "proud")], clips=["wristUp", ("mash", 0), ("relax", p + 7), ("scratch", p + 12)], press=[p], btn=[[0, GR], [p, OFF]], gaze=[[0, 0, 12], [p + 14, -24, -10]]), P("lady", 2.0, -4.8, -40, "calm", faces=[(p + 14, "suspicious")], clips=["think2"])], K(0, 4.2, -4.4, 9.4, 4, 4), vfx=[{"type": "flash", "x": -1.2, "y": 3.2, "z": -3, "at": p, "R": 5, "color": "#9affc0"}, SG("note", -2.6, 6.8, -4.4, p + 14, s=.45), SG("?", 2.2, 7.2, -4.8, p + 16, s=.5)], sound="hit")
# ==== C. saving it
S("mom", 73, "home", [P("mom", HX + 1.5, -11, -32, "soft", faces=[(fd(78, 73), "stern")], clips=["hips", ("leanIn", fd(77, 73)), ("nodYes", fd(79, 73))], gaze=[[0, 0, 14]], talk=[78, 83]), P("kid", HX - 1.6, -10.4, 40, "calm", faces=[(fd(78, 73), "wonder")], clips=["relax"], gaze=[[0, 0, -16]]), WALK("jogger", -22, 5, 6, 5, 180, clip="run2", btn=OFF)], KK([(0, (HX, 3.7, -11), 11.5, 12, 5), (1, (HX, 3.7, -11), 9.6, -4, 4)]), sound="whoosh")
S("matters", 80, "home", [P("mom", HX + .2, -11.4, -4, "smile", clips=["crouch"], talk=True, gaze=[[0, 0, 4]]), P("kid", HX - 1.8, -9.6, 140, "wonder", clips=["relax"])], K(HX - .4, 3.0, -11, 7.4, 8, 6), vfx=[SG("heart", HX + 1.6, 5.2, -11.6, 6, s=.45)], sound="hit")
S("did", 84, "home", [P("kid", HX, -10, 0, "proud", clips=["crossed", ("wristUp", fd(86, 84))], talk=True)], K(HX, 3.4, -10, 5.8, -8, 2), vfx=[SG("star", HX + 1.7, 5.2, -10.4, 6, s=.35)], sound="hit")
p = fd(96, 87)
S("classmom", 87, "class", [P("kid", 0, -1.8, 14, "smile", faces=[(p, "horror"), (p + 12, "cringe")], clips=["relax", ("handUp", 8), ("cheeks", p + 6)], talk=True, gaze=[[0, 10, -12]]), P("girl", -2.7, .2, 26, "calm", faces=[(p + 4, "laughing")], clips=["relax", ("lolPoint", p + 6)]), P("boy", 2.8, .2, -30, "bored", faces=[(p + 4, "laughing")], clips=["cheeks", ("lol", p + 5)]), P("teacher", 1.6, -7.6, -16, "smile", faces=[(p + 2, "gasp")], clips=["hips", ("cheeks", p + 3)], btn=OFF)], KK([(0, (0, 3.6, -2), 13, 8, 5), (.7, (0, 3.5, -2), 10, 0, 4), (1, (0, 3.4, -1.8), 8.6, -3, 3)], shake=IMPACT(p + 2)), sound="hit")
snd(87, Q("crowd_cheer", p + 4, -12))
S("wave", 97, "road", [P("kid", -1.0, 6.2, 4, "grin", faces=[(12, "excited")], clips=["relax", ("wave2", 6)], talk=True), P("boyB", 1.9, .6, 4, "joy", clips=["wave2"], btn=OFF)], K(0, 3.5, 5.6, 9.2, 2, 4), sound="whoosh")
q = fd(108, 104)
S("notme", 104, "road", [P("kid", -1.3, 6.2, 8, "excited", faces=[(q - 2, "shock"), (q + 8, "cringe")], clips=["wave2", ("scratch", q + 5)], gaze=[[0, 24, 0], [q - 2, 24, -4], [q + 9, -20, 8]]), P("boyB", 1.7, .8, 10, "laughing", clips=["wave2", ("hug", q + 8)], btn=OFF), P("girl", 2.8, 11, None, "excited", clips=["panicRun", ("hug", q + 6)], path=[{"f": 0, "pos": [2.9, 9.6]}, {"f": q + 6, "pos": [2.0, 2.5]}])], KK([(0, (.2, 3.4, 5), 11, 2, 5), (.5, (.2, 3.4, 5), 10, 0, 5), (1, (-1.0, 3.5, 6), 6.4, -4, 3)]), sound="hit")
p = fd(118, 111); N = fd(122, 111); st = lambda f: 7.2 - .72 * f
snd(111, Q("boom", p + 14, -5), Q("whoosh_short", p, 2), Q("pop_b", p + 22, 0), Q("crowd_panic", p + 6, -10))
S("stairs", 111, "school", [P("kidPack", 0, -9.6, 0, "proud", faces=[(p - 4, "shock"), (p + 6, "ouch")], clips=["carryLow", ("tumble", p)], hold=[hold(PLATE, "both", (0, .55, 1.7), until=p + 4)], xf=[{"f": 0, "y": 6.2}, {"f": p, "y": 6.2}, {"f": p + 8, "y": 6.0, "pitch": 120}, {"f": p + 20, "y": 2.6, "pitch": 380}, {"f": p + 32, "y": .5, "pitch": 450}], path=[{"f": 0, "pos": [0, -9.8]}, {"f": p, "pos": [0, -9.2]}, {"f": p + 32, "pos": [0, .4]}]), P("girl", -3.2, -.2, 40, "smile", faces=[(p + 5, "gasp")], clips=["hips", ("flinch", p + 10)]), P("boy", 3.2, -.4, -40, "calm", faces=[(p + 5, "shock")], clips=["crossed", ("cheeks", p + 8)])], KK([(0, (0, 9, -9.4), 9, 0, -6), (.5, (0, 7.6, -7), 12, 4, 0), (1, (0, 3.2, 0), 12, 0, 8)], shake=SHK(.6, 20, p + 28)), vfx=[RIG(PLATE, path=[[0, 0, -40, 0], [p + 3, 0, -40, 0], [p + 4, 0, 9.4, -7], [p + 20, 1, 13, -3], [p + 40, .3, 6, 0]], tilts=[[p + 4, 0], [p + 40, 400]])], sound="hit")
snd(122, Q("pop_soft", 6, 3), Q("drip", 24))
q = fd(128, 122)
S("school", 122, "school", [P("kidPack", 0, 1.2, 0, "flat", faces=[(q, "cringe")], clips=["sitDown"], wear=[["spaghetti", "#ffffff", 0]], gaze=[[0, 0, 0], [q - 10, 0, -14], [q + 6, 14, 0]], talk=[128, 129]), P("girl", -2.7, -1.6, 24, "laughing", clips=["lolPoint"]), P("boy", 2.7, -1.6, -26, "laughing", clips=["lol"]), P("boyB", -1.1, -3.6, 8, "laughing", clips=["lolPoint"]), P("teacher", 1.5, -4.2, -10, "horror", clips=["cheeks"], btn=OFF)], KK([(0, (0, 3.4, -.6), 13, 0, 8), (.62, (0, 3, 0), 11.6, 0, 6), (.72, (0, 2.5, 1.2), 5.4, 5, 5), (1, (0, 2.5, 1.2), 5.2, 5, 5)]), vfx=[BURST(0, (0, 5, 1), n=24, shape="string", colors=["#f6d98a"], v=.16, size=1)], sound="hit")
# ==== D. Mr. Crane
snd(130, Q("thunder", fd(134, 130) - 3, -4), Q("riser_fear", 0, -8))
S("crane", 130, "greyC", [P("crane", 8.2, -20, 0, "stern", clips=["hips"], btn=OFF)], KK([(0, (8.2, 7, -24), 17, -12, -4), (.62, (8.2, 5.4, -20), 11, -6, -10), (1, (8.2, 5.0, -20), 7.4, 0, -10)]), sound="whoosh")
S("meanest", 138, "greyC", [P("crane", 8.2, -20, 0, "angry", faces=[(fd(140, 138), "furious")], clips=["crossed"], btn=OFF, gaze=[[0, 0, 0]])], K(8.2, 5.0, -20, 4.9, 10, -6, push=.2, shake=IMPACT(0)), vfx=[SG("anger", 10.1, 6.9, -20.4, 6, s=.42)], sound="hit")
bird = lambda x, y, z, i: SQ([[0, x, y, z]], color="#5ab4f0", s=.5)
PIG = lambda x, y, z, k: {"type": "pet", "kind": "chicken", "x": x, "y": y, "z": z, "yaw": 20 * k, "s": .28, "color": ["#7ac0ff", "#ffb0d0", "#ffe07a"][k % 3], "path": [[0, x, y, z], [14 + k * 3, x, y, z], [44 + k * 3, x + 5 * (k - 1), y + 9, z + 2]], "flutter": 1.2}
snd(143, Q("crowd_panic", 8, -14)); 
S("birds", 143, "crane", [P("crane", 9.2, -11.4, -46, "furious", clips=["yell"], btn=OFF, talk=True, gaze=[[0, 0, -20]])], KK([(0, (7.8, 5.0, -11.4), 10.5, 10, -4), (1, (7.6, 5.4, -11.4), 9.6, 4, -5)], shake=SHK(.16, 60)), vfx=[PIG(4.9, 6.35, -11.2, 0), PIG(6.0, 6.35, -11.2, 1), PIG(7.1, 6.35, -11.2, 2), props(b_(6.0, 6.2, -11.2, 3.6, .24, .3, "#8a5a34"), b_(4.6, 3.1, -11.2, .3, 6.2, .3, "#8a5a34"))], sound="hit")
S("sun", 148, "crane", [P("crane", 8.4, -10.4, 14, "furious", clips=["fistShake"], btn=OFF, talk=True, gaze=[[0, 0, -26]])], KK([(0, (8.4, 5.2, -10.4), 8.4, -18, -14), (1, (8.4, 5.4, -10.4), 7.4, -10, -16)], shake=SHK(.16, 60)), vfx=[SG("anger", 10.3, 7.4, -10.6, 4, s=.45)], sound="hit")
N = fd(161, 153); p = fd(158, 153)
snd(153, Q("pop_soft", 4), Q("pop_soft", 14, -2), Q("pop_soft", 24, -4))
S("ball", 153, "road", [P("boy", -1.6, -14.6, 30, "excited", faces=[(p, "horror")], clips=[("point", 0), ("cheeks", p)]), P("girl", 1.5, -14.8, -10, "joy", faces=[(p, "gasp")], clips=["jump2", ("flinch", p)])], KK([(0, (0, 3, -13.6), 12.5, 10, 9), (1, (.6, 2.2, -10), 12.5, 4, 12)]), vfx=[RIG(BALLI(.72, "#3a8af0"), path=[[0, -.6, 3, -13.4], [10, -.2, .9, -12.4], [18, .2, 2.2, -11.6], [27, .6, .9, -10.6], [N, 1.2, .75, -8.6]], pitches=[[0, 0], [N, 700]])], sound="whoosh")
p = 7; snd(161, Q("whoosh_short", 0, 3), Q("boom", fd(164, 161), -5))
S("tookit", 161, "road", [P("crane", 1.2, -8.8, 0, "furious", faces=[(fd(164, 161), "sly")], clips=["crouch", ("offer", 3), ("crossed", 200)], btn=OFF, hold=[hold(BALLI(.72, "#3a8af0"), "R", (0, -1.1, .2))], talk=[164, 164]), P("boy", -1.9, -13, 26, "teary", faces=[(12, "sob")], clips=["cheeks", ("sobbing", 14)]), P("girl", 3.5, -13, -22, "sad", faces=[(16, "sob")], clips=["headDown"])], KK([(0, (1.1, 4.4, -9), 6.4, -14, 0), (1, (.9, 4.1, -9.6), 9.4, 4, 4)], shake=IMPACT(0)), sound="hit")
snd(165, Q("camera_shutter", 0, -4), Q("pop_soft", fd(167, 165), 2))
S("fortyone", 165, "crane", [P("crane", 13.8, -15.9, 20, "proud", clips=["hips"], btn=OFF), P("kid", 24.5, -14.0, -70, "shock", clips=["cheeks"])], KK([(0, (18.6, 2.4, -17.6), 9, -14, 6), (1, (18.2, 3.2, -17.4), 13.5, -2, 9)]), vfx=[RIG(BALLI(.62, "#3a8af0"), path=[[0, 18, 10, -17.6], [10, 18, 5.6, -17.6], [15, 18.3, 6.7, -17.6], [22, 18.4, 5.8, -17.6]])], sound="whoosh")
S("greybutton", 171, "crane", [P("crane", 8.2, -12.9, 0, "suspicious", faces=[(fd(176, 171), "stern")], clips=["showWrist", ("crossed", fd(179, 171))], btn=OFF, gaze=[[0, 6, 14], [fd(176, 171), 0, 0]])], KK([(0, (8.6, 3.5, -11.7), 5.6, 10, 36), (.45, (8.6, 3.5, -11.7), 5.2, 8, 36), (.62, (8.2, 4.8, -12.8), 6, -6, 2), (1, (8.2, 4.8, -12.8), 5.6, -6, 2)]), sound="hit")
GATE = lambda f, z=-13: P("crane", 9.4, z - .8, -42, f, btn=OFF)
S("asked", 181, "crane", [P("kid", 6.6, -12.0, 60, "wonder", clips=["tilt", ("pointL", fd(185, 181))], talk=True, gaze=[[0, 0, -20]]), P("crane", 9.6, -13.6, -58, "suspicious", clips=["hips"], btn=OFF, gaze=[[0, 0, 20]])], KK([(0, (8.1, 3.9, -12.6), 12, 10, 6), (1, (8.1, 3.9, -12.6), 10.4, 0, 4)]), vfx=[SG("?", 5.6, 5.6, -12.2, fd(186, 181), s=.5)], sound="whoosh")
snd(190, Q("clock_tick", 4, 2), Q("clock_tick", 34, 2))
S("stare", 190, "crane", [P("crane", 8.4, -13, -14, "suspicious", faces=[(fd(194, 190), "sad")], clips=["crossed"], btn=OFF, still=True, gaze=[[0, 0, 8], [fd(194, 190), 0, 12]])], K(8.4, 4.8, -13, 5.6, 4, 0, push=.4), sound="hit")
S("annoying", 198, "crane", [P("crane", 8.4, -13, -14, "stern", faces=[(fd(201, 198), "angry")], clips=["crossed", ("leanIn", fd(201, 198) - 2)], btn=OFF, talk=[201, 202], gaze=[[0, 0, 10]]), P("kid", 6.9, -10.9, 160, "calm", clips=["relax"])], K(8.1, 4.5, -12.8, 7.6, 12, 4), sound="hit")
p = fd(207, 203); snd(203, Q("boom", p, 0), Q("thunder", p, -14))
S("door", 203, "crane", [P("kid", 8.2, -22.6, 180, "calm", clips=["relax", ("flinch", p)], xf=[{"f": 0, "y": 1}], gaze=[[0, 0, -14]]), P("crane", 8.2, -26.6, 0, "angry", clips=["crossed"], btn=OFF, xf=[{"f": 0, "y": 1}])], KK([(0, (8.2, 4.5, -24), 9.5, 26, 8), (1, (8.2, 4.4, -24), 8.4, 18, 6)], shake=IMPACT(p)), vfx=[DOOR([[0, -100], [p - 7, -96], [p, 0]])], sound="hit")
# ==== E. Pickle
S("dog", 208, "gold", [P("crane", 8.6, -11.8, -50, "stern", faces=[(fd(211, 208), "love")], clips=["crouch", ("pat", fd(211, 208))], btn=OFF, gaze=[[0, 0, 12]])], KK([(0, (7.6, 3.2, -11.4), 10, 10, 6), (1, (7.5, 3, -11.4), 8.4, 0, 5)]), vfx=[DOG(6.7, -10.6, 40, .5, moods=[[0, "open"], [16, "happy"]]), SG("heart", 7.4, 5.8, -11, fd(212, 208), s=.5, rise=.02), SG("heart", 9.8, 6.8, -11.6, fd(214, 208), s=.4, rise=.02)], sound="whoosh")
snd(216, Q("bark", fd(219, 216), 2))
S("pickle", 216, "gold", [], KK([(0, (6.7, 2, -10.4), 5.6, 22, 6), (1, (6.7, 2, -10.4), 4.9, 10, 4)]), vfx=[DOG(6.7, -10.6, 14, .5, moods=[[0, "open"], [fd(219, 216), "happy"]], nod=[[fd(219, 216), 0], [fd(219, 216) + 4, -18], [fd(219, 216) + 9, 0]]), SG("star", 8.3, 4, -10.8, fd(219, 216), s=.35)], sound="hit")
N = fd(227, 220)
S("slow", 220, "gold", [WALK("mail", -9, 4.6, 12, 4.6, N + 6, face="proud", clip="walk2", btn=OFF), WALK("granny", -4.5, 6.0, 7, 6.0, N + 6, face="joy", clip="shuffle", btn=OFF)], KK([(0, (.2, 1.5, 7.4), 9, 6, 7), (1, (.6, 1.5, 7.4), 8, 0, 7)]), vfx=[DOG(0, 7.4, 90, .42, path=[[0, -.6, 0, 7.4], [N, .5, 0, 7.4]], march=52, moods=[[0, "sleepy"]]), {"type": "snail", "path": [[0, -2.2, 0, 9], [N, 2.4, 0, 9]]}], sound="whoosh")
# ==== F. Saturday
CROSS = 4.0; PZ = -4.6
snd(227, Q("bell_pop", 6, -6))
S("saturday", 227, "dawn", [P("kid", -6.4, -10.6, 60, "smile", clips=["relax", ("wave2", 10)]), P("crane", 6.4, -12.4, -30, "bored", clips=["hips"], btn=OFF), WALK("jogger", -20, 5.4, 10, 5.4, 170, clip="run2", btn=OFF), WALK("granny", 14, 6, -4, 6, 380, btn=OFF)], KK([(0, (0, 7, -14), 34, -24, 20), (1, (1.4, 4, -10), 21, -8, 11)]), vfx=[DOG(4.4, -10.8, 30, .42), TR([[0, -90, 0, -6.2], [90, -60, 0, -6.2]]), SQ([[0, 3.4, 0, -13], [fd(230, 227), 3.2, 0, -11]], nut=True)], sound="whoosh")
N = fd(236, 230)
S("squirrel", 230, "road", [], KK([(0, (CROSS, 1.4, -11), 8, 40, 9), (1, (CROSS - .4, 1.2, 1), 8.6, 14, 9)]), vfx=[SQ([[0, CROSS, 0, -12.4], [N, CROSS - .4, 0, 2.6]], nut=True, s=1.0), DOG(5.4, -11.6, 0, .42)], sound="hit")
N = fd(241, 236)
S("after", 236, "road", [P("crane", 8.8, -13.2, -30, "calm", faces=[(8, "gasp"), (20, "horror")], clips=["relax", ("point", 14)], btn=OFF, talk=False)], KK([(0, (CROSS + .6, 2.4, -9.6), 10.5, 10, 7), (1, (CROSS, 2.2, -5.6), 10, 0, 6)]), vfx=[DOG(CROSS, -10, 0, .46, path=[[0, CROSS + .4, 0, -10.6], [N, CROSS, 0, -5.4]], march=13, moods=[[0, "happy"]]), SQ([[0, CROSS - .3, 0, -2], [18, CROSS - .4, 0, 5]], nut=True)], sound="whoosh")
N = fd(245, 241); snd(241, Q("rumble", 0, 3), Q("riser_burst", 0, -8))
S("truck", 241, "road", [P("kid", -4.0, -10.9, 80, "horror", clips=["flinch"], gaze=[[0, -20, 0]])], KK([(0, (-26, 3.6, -6), 20, 84, -1), (1, (-14, 3.6, -6), 16, 82, -1)], shake=SHK(.3, 60)), vfx=[TR([[0, -54, 0, -5.6], [N, -22, 0, -5.6]])], sound="hit")
N = fd(249, 245); snd(245, Q("skid", 0, 2), Q("whoosh_quick", 0, 3))
S("brakes", 245, "road", [P("kid", -5.4, -10.9, 60, "horror", faces=[(12, "shock")], clips=["flinch", ("cheeks", 12)], gaze=[[0, 10, 0]])], KK([(0, (-4.8, 3.2, -9.5), 9, 36, 4), (1, (-4.9, 3.3, -10.4), 6.4, 28, 3)], shake=SHK(.5, 60)), vfx=[TR([[0, -32, 0, -5.2], [round(N * .75), -1, 0, -5.2], [N, 3, 0, -5.2]], brake=0)], sound="hit")
S("silence", 249, "grey", [P("kid", -5, -10.9, 20, "horror", clips=["relax"], still=True, gaze=[[0, 0, 0]])], K(-5, 3.6, -10.9, 5.4, 8, 2, push=.5), motionBlur="off")
S("silence2", 251, "grey", [P("kid", -4.6, -11.2, 80, "horror", clips=["relax"], still=True), P("crane", 11.0, -11.2, -60, "horror", clips=["cheeks"], btn=OFF, still=True)], KK([(0, (5, 2, -7), 29, 0, 30), (1, (5, 2, -7), 25, 2, 26)]), vfx=[TR([[0, 4, 0, -5.2]], brake=-14), SQ([[0, 4, 0, 6]], yaw=180, nut=True), props(b_(8.6, .1, -8.4, .3, .1, 3.4, "#e2382e", rotY=40), c_(9.8, .12, -7.4, .4, .12, "#e2382e"))])
p = 8; snd(255, Q("rain_light", 0, -6, dur="shot"), Q("boom", p + 4, -9))
S("knees", 255, "grey", [P("crane", 9.4, -8.6, -36, "horror", faces=[(p, "sob")], clips=["relax", ("kneelBoth", p - 2), ("headDown", p + 6)], btn=OFF)], KK([(0, (9.2, 3.8, -8.6), 9.6, -18, 5), (1, (9.2, 2.8, -8.6), 7.6, -8, 4)]), vfx=[TR([[0, .5, 0, -5.2]], brake=-40), {"type": "rain", "count": 900, "box": [30, 22, 24], "centre": [8, 9, -18]}])
MASH = [f for f in range(3, 200, 9)]
rain = {"type": "rain", "count": 900, "box": [30, 22, 24], "centre": [8, 9, -18]}
snd(261, *[Q("click", f, 2) for f in (4, 13, 22)], Q("rain_light", 0, -6, dur="shot"))
S("pressed", 261, "grey", [P("crane", 9.4, -8.6, -20, "sob", clips=["kneelBoth", "mash"], btn=OFF, press=MASH, gaze=[[0, 6, 10]])], K(9.6, 2.9, -7.8, 5.6, -12, 14), vfx=[rain])
snd(265, *[Q("click", f, 3) for f in (4, 13, 22, 31)], Q("rain_light", 0, -6, dur="shot"))
S("again", 265, "grey", [P("crane", 9.4, -8.6, -20, "sob", clips=["kneelBoth", "mash"], btn=OFF, press=MASH)], K(9.4, 3.2, -8.6, 4.6, 6, -4, push=.2, shake=SHK(.1, 60)), vfx=[rain])
snd(269, *[Q("click", f, 4) for f in (4, 13)], Q("rain_light", 0, -6, dur="shot"))
S("again2", 269, "grey", [P("crane", 9.4, -8.6, -20, "sob", clips=["kneelBoth", "mash"], btn=OFF, press=MASH), P("kid", -3.4, -11, 70, "teary", clips=["relax"])], KK([(0, (4, 3, -9.5), 21, -4, 10), (1, (4, 3, -9.5), 23, -4, 14)]), vfx=[rain, TR([[0, 0, 0, -3.6]], brake=-60)])
S("butgrey", 273, "grey", [P("crane", 9.4, -8.6, -20, "sob", clips=["kneelBoth", "showWrist"], btn=OFF, still=True)], K(9.6, 2.3, -7.1, 3.6, -14, 44, push=.1), vfx=[rain])
S("mine", 277, "grey", [P("kid", -3.4, -10.6, 30, "teary", clips=["relax", ("showWrist", 6)], gaze=[[0, 24, 0], [8, 8, 16]])], KK([(0, (-3.4, 3.4, -10.6), 7, 24, 3), (1, (-3.3, 3.2, -10.4), 5.6, 16, 5)]), vfx=[dict(rain, centre=[-3, 9, -21])])
S("saved", 281, "grey", [P("kid", -3.4, -10.6, 30, "teary", clips=["showWrist"], still=True)], K(-2.5, 2.5, -9.6, 3.5, 24, 46, push=.1), vfx=[dict(rain, centre=[-3, 9, -21])])
p = fd(289, 287); snd(287, Q("click", p + 5, 8), Q("riser", 0, -6))
S("think", 287, "grey", [P("kid", -3.4, -10.6, 20, "sad", faces=[(p - 2, "grit")], clips=["showWrist", ("pressIt", p)], press=[p + 6], btn=[[0, GR], [p + 6, OFF]])], KK([(0, (-3.0, 3.0, -9.9), 6, 14, 22), (1, (-2.9, 2.9, -9.7), 4.8, 12, 30)], shake=IMPACT(p + 5)), vfx=[dict(rain, centre=[-3, 9, -21]), {"type": "flash", "x": -2.8, "y": 2.7, "z": -8.8, "at": p + 6, "R": 3, "color": "#9affc0"}], sound="hit")
# ---- the rewind: everything that happened, backwards
G = fr(291) - round(W[290]["end"] * 30); g1, g2 = round(G * .1), round(G * .62)
WORDS = [{"afterWord": 290, "text": "Rewind", "delay": g1 / 30}, {"afterWord": 290, "text": "", "delay": g2 / 30}]
MANUAL_SFX[-1] = [Q("rewind", 0, 3)]
S("rewind1", -1, "road", [P("crane", 9.4, -8.6, -36, "sob", clips=[("relax", 0), ("kneelBoth", 172), ("mash", 178)], btn=OFF, faces=[(140, "horror"), (172, "sob")], path=[{"f": 0, "pos": [9.2, -12.6]}, {"f": 140, "pos": [9.2, -12.6]}, {"f": 170, "pos": [9.4, -8.6]}]), P("kid", -5, -11, 70, "smile", clips=["relax", ("flinch", 100)], faces=[(100, "horror")])], KK([(0, (4, 2.5, -7), 21, 14, 20), (1, (3, 3, -8), 25, -16, 15)]), vfx=[RW(0), TR([[0, -70, 0, -5.2], [120, -4, 0, -5.2], [138, 4, 0, -5.2]], brake=112), DOG(CROSS, -10, 0, .46, path=[[0, 5.4, 0, -11.6], [40, 5.4, 0, -11.6], [120, CROSS, 0, -5.4]], march=13, show=[0, 122]), SQ([[0, CROSS, 0, -13], [20, CROSS, 0, -13], [70, CROSS, 0, 6]])], time=[[0, 190], [g2 - g1, 60], [g2 - g1 + 30, 0]], cueSound=0)
MANUAL_SFX[-2] = []
S("rewind2", -2, "road", [P("crane", 9.2, -13.2, -30, "calm", faces=[(60, "horror")], clips=["relax", ("point", 60)], btn=OFF)], KK([(0, (4.4, 2.2, -8), 9, 20, 8), (1, (4.8, 2.4, -10.6), 10, -8, 6)]), vfx=[RW(-10), DOG(CROSS, -10, 0, .46, path=[[0, 5.4, 0, -11.6], [80, CROSS, 0, -5.4]], march=13), SQ([[0, CROSS, 0, -13], [60, CROSS - .4, 0, 3]])], time=[[0, 76], [fr(291) - round(W[290]["end"] * 30) - g2, 0]], cueSound=1)
for s in shots[-2:]: s.pop("cue")
# ==== G. ten seconds
snd(291, Q("clock_tick", 2, 4), Q("clock_tick", 14, 4))
S("ten", 291, "dawn", [P("kid", -4.6, -10.9, 30, "shock", faces=[(10, "grit")], clips=["relax", ("leanIn", 10)], btn=OFF, gaze=[[0, 0, 0], [7, 24, 0]])], K(-4.6, 3.5, -10.9, 5.4, 34, 2, push=.3, shake=IMPACT(0)), sound="hit")
N = fd(296, 293)
S("again_sq", 293, "dawn", [], KK([(0, (CROSS, 1.3, -10), 7, 36, 9), (1, (CROSS, 1.2, -4), 8, 16, 9)]), vfx=[SQ([[0, CROSS, 0, -12], [N, CROSS - .2, 0, -1]], nut=True, s=1.0), DOG(5.6, -11.4, 0, .42, moods=[[0, "happy"]])], sound="hit")
N = fd(300, 296); snd(296, Q("whoosh_air", 0, 2))
S("sodidi", 296, "dawn", [P("kid", -12, -10.6, None, "grit", clips=["run2"], btn=OFF, path=[{"f": 0, "pos": [-12.5, -10.8]}, {"f": N, "pos": [-1.5, -8.4]}], gaze=[[0, 0, 0]])], KK([(0, (-11.8, 2.8, -10.4), 8.4, 40, 4), (1, (-1.6, 2.8, -8.4), 7.6, 26, 3)], shake=SHK(.15, 60)), sound="whoosh")
N = fd(303, 300); p = max(4, N - 14); snd(300, Q("whoosh_short", p, 4))
S("grab", 300, "dawn", [P("kid", -2.6, -7.8, None, "furious", clips=["run2", ("dive", p)], btn=OFF, path=[{"f": 0, "pos": [-3.4, -7.6]}, {"f": p, "pos": [.4, -6.2]}, {"f": N + 4, "pos": [3.4, -6]}], xf=[{"f": 0, "y": 0}, {"f": p, "y": 0}, {"f": p + 7, "y": 1.6, "pitch": 74}, {"f": N + 6, "y": .8, "pitch": 86}])], KK([(0, (1.2, 2, -6.2), 11, 8, 6), (1, (4.0, 1.5, -5.8), 9.4, 0, 6)], shake=SHK(.3, 40)), vfx=[DOG(CROSS + 1.2, -5.6, 0, .46, moods=[[0, "open"], [p, "scared"]]), TR([[0, -46, 0, -5.2], [N, -22, 0, -5.2]])], sound="hit")
N = fd(310, 303); snd(303, Q("rumble", 0, 5), Q("whoosh_air", 4, 5), Q("whoosh_quick", 10, 4))
S("past", 303, "dawn", [P("kid", 4.6, -11.2, 12, "horror", faces=[(round(N * .55), "shock"), (round(N * .75), "happyCry")], clips=["sitBack", "crouchHug", "sitDown"], btn=OFF, gaze=[[0, -20, 0], [16, 24, 0]])], KK([(0, (4.4, 2.5, -10), 13, 10, 10), (.45, (4.4, 2.4, -10), 12, 4, 9), (1, (4.6, 2.3, -11), 6.6, 0, 6)], shake=SHK(1.0, 24, 4)), vfx=[DOG(4.7, -9.7, 20, .4, moods=[[0, "scared"], [round(N * .7), "happy"]]), TR([[0, -20, 0, -4.4], [round(N * .5), 22, 0, -4.4], [N, 90, 0, -4.4]]), BURST(8, (4, .6, -8.6), n=30, shape="paper", colors=["#ffffff", "#8ed048", "#ffd23a"], v=.3, dx=.12, size=1)], sound="whoosh")
snd(310, Q("clock_tick", 10, 0), Q("clock_tick", 40, 0))
CREW = lambda f: [P("granny", 1.2, -14.2, 14, f, clips=["think2"], btn=OFF), P("jogger", 3.3, -14.8, 4, f, clips=["hips"], btn=OFF), P("mail", 5.6, -14.8, -6, f, clips=["crossed"], btn=OFF), P("lady", 7.8, -14.2, -16, f, clips=["scratch"], btn=OFF)]
S("nobodyclap", 310, "dawn", CREW("flat"), KK([(0, (2.6, 4.2, -14.4), 8.6, 8, 3), (1, (6.4, 4.2, -14.4), 8.6, -6, 3)]), sound="hit")
snd(316, Q("bark", fd(323, 316), 2), Q("pop_b", fd(321, 316), 0))
S("tackle", 316, "dawn", [P("kid", 4.4, -10.4, 14, "cringe", faces=[(fd(320, 316), "nervous")], clips=["sitDown", "crouchHug", ("sitDown", -5)], btn=OFF, gaze=[[0, 0, 0], [14, 24, -8], [30, -20, -8]])] + CREW("suspicious"), KK([(0, (4.5, 3.4, -12), 15.5, 2, 6), (1, (4.5, 3.2, -11.6), 13, -2, 5)]), vfx=[DOG(4.7, -8.9, 30, .42, moods=[[0, "happy"]], nod=[[0, 0], [10, 14], [20, -10], [30, 14], [40, -10], [50, 10]]), SG("?", 1.2, 6.9, -14.2, 6, s=.5), SG("?", 3.4, 7.4, -14.8, 10, s=.5), SG("?", 5.7, 7.4, -14.8, 14, s=.5), SG("?", 7.9, 7, -14.2, 18, s=.5)], sound="whoosh")
# ==== H. the ball
S("looking", 324, "gold", [P("crane", 7.4, -11.4, -36, "suspicious", faces=[(fd(328, 324), "dread"), (fd(331, 324), "shock")], clips=["hips", ("relax", fd(328, 324))], btn=OFF, gaze=[[0, 0, 10], [fd(328, 324), 0, 18]])], K(7.3, 4.6, -11.2, 5.8, -14, 0, push=.3), sound="hit")
S("mygrey", 332, "gold", [P("kid", 4.2, -10, 24, "sad", clips=["showWrist"], btn=OFF, still=True)], K(5.1, 2.5, -9.1, 3.6, 20, 46, push=.12), sound="hit")
S("noyell", 335, "gold", [P("crane", 7.0, -11, -60, "dread", faces=[(fd(337, 335), "teary")], clips=["relax", ("crouch", 8)], btn=OFF, gaze=[[0, 0, 12]]), P("kid", 4.0, -10, 70, "nervous", clips=["flinch", ("relax", 16)], btn=OFF, gaze=[[0, 0, -12]])], KK([(0, (5.6, 3.6, -10.6), 10.4, 4, 5), (1, (5.6, 3.4, -10.6), 8.8, -2, 4)]), vfx=[DOG(2.2, -11.8, 60, .38)], sound="whoosh")
N = fd(341, 338)
S("inside", 338, "gold", [P("crane", 8.2, -13, None, "teary", clips=["walk2"], btn=OFF, path=[{"f": 0, "pos": [8.2, -14]}, {"f": N + 10, "pos": [8.2, -20.5]}]), P("kid", 6.6, -11, 170, "worried", clips=["relax"], btn=OFF)], KK([(0, (7.8, 4, -14), 12, 6, 7), (1, (7.9, 4.2, -17), 13, 2, 7)]), vfx=[DOOR([[0, -100]])], sound="whoosh")
q = fd(346, 341); snd(346, Q("bell_pop", 0, -2))
RB = BALLI(.52, "#e2263a")
S("cameback", 341, "gold", [P("crane", 8.4, -12.4, -20, "teary", clips=["carryLow", ("offerLow", q - 6)], btn=OFF, hold=[hold(RB, "both", (0, 1.0, 1.9))], gaze=[[0, 0, 12], [q, 0, 6]])], KK([(0, (8.3, 4.2, -12.2), 9, -10, 3), (.5, (8.2, 4, -12.2), 7.6, -8, 4), (1, (7.8, 3.0, -10.8), 5.2, -8, 9)]), sound="hit")
S("three", 350, "gold", [P("crane", 8.6, -11.4, -56, "teary", clips=["kneel", "offerLow", "kneel"], btn=OFF, hold=[hold(RB, "both", (0, 1.2, 2.2))], talk=[350, 352], gaze=[[0, 0, 0]]), P("kid", 5.8, -10.4, 62, "wonder", clips=["relax"], btn=OFF, gaze=[[0, 0, 4]])], KK([(0, (7.3, 3.2, -10.8), 10, 6, 4), (1, (7.3, 3.2, -10.8), 8.6, 0, 4)]), vfx=[DOG(4.4, -12.6, 60, .38)], sound="whoosh")
# seven years earlier
N = fd(362, 355); snd(355, Q("whoosh_air", 0, -2), Q("rumble", round(N * .4), 2))
S("memory", 355, "mem", [P("tot", 1, -13.2, None, "excited", clips=["run2"], path=[{"f": 0, "pos": [.6, -13.4]}, {"f": N, "pos": [3.6, -5.6]}], btn=GR), P("craneY", 9, -12.6, -50, "smile", faces=[(12, "gasp"), (24, "horror")], clips=["relax", ("point", 22)], btn=GR)], KK([(0, (2.4, 2, -12), 9, 10, 8), (1, (4.2, 2.4, -7.4), 12, -6, 8)]), vfx=[RIG(BALLI(.5), path=[[0, 1.6, 1.4, -11], [10, 2.2, .6, -9.6], [18, 2.8, 1.2, -8.2], [28, 3.4, .55, -6.6], [N, 5, .5, -2]], pitches=[[0, 0], [N, 800]]), TR([[0, -60, 0, -5.4], [N, -3.6, 0, -5.4]])], sound="hit")
S("ballface", 362, "gold", [P("kid", 0, -10, 6, "wonder", faces=[(fd(365, 362), "dread")], clips=["carryLow"], btn=OFF, hold=[hold(RB, "both", (0, .75, 1.35))], gaze=[[0, 0, 18], [fd(365, 362), 0, -4]], talk=False)], K(0, 3.4, -10, 5.6, 6, 6, push=.3), sound="hit")
p = fd(369, 366); snd(366, Q("click", p, 6))
S("used", 366, "mem", [P("craneY", 8.4, -11.6, -20, "horror", faces=[(p - 6, "furious")], clips=["wristUp", ("pressIt", p - 6)], press=[p], btn=[[0, GR], [p, OFF]])], KK([(0, (8.5, 4.2, -11.2), 7, -12, 18), (1, (8.6, 3.8, -10.9), 5.8, -8, 26)], shake=IMPACT(p)), vfx=[{"type": "flash", "x": 8.8, "y": 3.4, "z": -9.6, "at": p, "R": 7, "color": "#9affc0"}], sound="hit")
S("itwasme", 371, "gold", [P("kid", 5.6, -10.4, 20, "dread", faces=[(6, "teary"), (fd(373, 371) + 6, "sob")], clips=["carryLow"], btn=OFF, hold=[hold(RB, "both", (0, .75, 1.35))], talk=True, still=True)], K(5.6, 3.6, -10.4, 5.0, 14, 2, push=.6))
N = fd(380, 374); p = 14
S("why", 374, "gold", [P("crane", 7.6, -11, -60, "moved", faces=[(p + 6, "happyCry")], clips=["crouch", ("crouchHug", p)], btn=OFF), P("kid", 4.6, -10.4, None, "sob", faces=[(p + 8, "happyCry")], clips=["run2", ("hug", p - 2)], btn=OFF, path=[{"f": 0, "pos": [3.6, -9.9]}, {"f": p, "pos": [5.75, -10.55]}])], KK([(0, (6.4, 3.5, -10.8), 10.5, 8, 5), (.5, (6.6, 3.2, -10.8), 8.6, 2, 4), (1, (6.6, 3.4, -10.8), 12, -8, 7)]), vfx=[DOG(3.0, -12.2, 70, .38, hop=16, hopH=.6), RIG(BALLI(.52), path=[[0, 4.4, .6, -8.4], [30, 5.2, .52, -7.8]], pitches=[[0, 0], [30, 120]]), SG("heart", 6.4, 7, -11, p + 10, s=.6, rise=.02)], sound="whoosh")
# ==== I. now
S("neither", 380, "gold", [P("kid", -1.4, 6.2, 8, "grin", clips=["relax", ("wristUp", fd(383, 380))], btn=OFF, talk=True), P("crane", 1.4, 6.0, -8, "smile", faces=[(fd(386, 380), "joy")], clips=["relax", ("wristUp", fd(384, 380))], btn=OFF)], KK([(0, (0.1, 4.1, 6), 11.4, -8, 4), (1, (0.1, 4.0, 6), 10.4, 6, 3)]), vfx=[DOG(3.4, 4.6, -20, .4)], sound="hit")
BENCH = [b_(0, 1.55, 0, 7, .3, 1.7, "#c8874a"), b_(0, 3.0, -.95, 7, 1.0, .25, "#c8874a"), b_(-3, .75, 0, .35, 1.5, 1.5, "#4a5066"), b_(3, .75, 0, .35, 1.5, 1.5, "#4a5066")]
SITK = lambda f, **k: P("kid", -1.6, -10.2, 8, f, btn=OFF, xf=[{"f": 0, "y": .6}], hold=[hold(CONE, "R", (0, -.75, .3), (-60, 0, 0), 1.1)], **k)
SITC = lambda f, **k: P("crane", 1.3, -10.4, -8, f, btn=OFF, xf=[{"f": 0, "y": .15}], hold=[hold(CONE, "L", (0, -.75, .3), (-60, 0, 0), 1.1)], **k)
snd(388, Q("crowd_cheer", 0, -20))
S("bench", 388, "gold", [SITK("smile", clips=["sitDown", ("offer", fd(391, 388))], faces=[(fd(391, 388), "joy")]), SITC("soft", clips=["sitDown"], gaze=[[0, 0, 0], [fd(391, 388), -20, 8]]), WALK("jogger", -14, -13, 14, -13, 190, clip="run2", btn=OFF)], KK([(0, (0, 3.6, -10), 17, 22, 9), (1, (0, 3.4, -10), 11.5, 4, 5)]), vfx=[RIG(BENCH, z=-10.4), DOG(3.7, -9.4, -14, .42)], sound="whoosh")
S("together", 393, "gold", [SITK("happyCry", clips=["sitDown", "offer"], gaze=[[0, 20, 0]]), SITC("moved", clips=["sitDown"], gaze=[[0, -20, 6]])], K(-.1, 3.7, -10.2, 7.6, 0, 3), vfx=[RIG(BENCH, z=-10.4), SG("heart", 0, 6.6, -10.4, 3, s=.5)], sound="hit")
N = fd(404, 397); snd(397, Q("pop_soft", 6, 2), Q("pop_soft", 18, 0), Q("pop_soft", 28, -2))
p = fd(401, 397)
S("comes", 397, "gold", [P("kid", -1.7, -9.6, 6, "suspicious", faces=[(p, "sly")], clips=["hips", ("leanIn", p)], btn=OFF, gaze=[[0, -20, 8], [p + 6, 0, 14]]), P("crane", 1.5, -9.8, -6, "suspicious", faces=[(p, "sly")], clips=["hips", ("leanIn", p)], btn=OFF, gaze=[[0, -20, 8], [p + 6, 0, 16]])], KK([(0, (0, 3.7, -9.8), 11.4, 4, 5), (1, (0, 3.6, -9.8), 8.6, 0, 6)]), vfx=[RIG(BALLI(.66, "#ffd23a"), path=[[0, -7, 2.4, -3], [8, -4.6, .66, -4.4], [15, -3, 1.8, -5.2], [24, -1.6, .66, -6.2], [N, .1, .66, -7.4]], tilts=[[0, 0], [N, -700]]), DOG(3.9, -10.6, -14, .42)], sound="whoosh")
S("ours", 404, "gold", [P("kid", -1.0, -9.4, 16, "sly", faces=[(8, "grin")], clips=["crouch", ("carryLow", 2)], btn=OFF, talk=True), P("crane", 1.7, -9.6, -18, "sly", faces=[(8, "grin")], clips=["crouch", ("offer", 2)], btn=OFF, talk=True)], K(.2, 3.6, -9.4, 8.2, 0, 2, shake=IMPACT(0)), vfx=[RIG(BALLI(.7, "#ffd23a"), x=.45, y=2.0, z=-7.3, scales=[[0, .7], [5, 1.15], [9, 1]])], sound="hit")
snd(406, Q("pop", 8, 3), Q("bell_pop", 14, 0))
S("fortytwo", 406, "gold40", [P("crane", 14.4, -15.4, 24, "proud", clips=["hips", ("nodYes", 14)], btn=OFF), P("kid", 16.4, -14.8, 10, "sly", faces=[(16, "wink")], clips=["crossed"], btn=OFF)], KK([(0, (17.2, 3.4, -16.4), 11, -6, 5), (1, (17.0, 3.6, -16.4), 14.5, 2, 7)]), vfx=[RIG(BALLI(.66, "#ffd23a"), path=[[0, 18.6, 12, -17.6], [8, 18.6, 7.0, -17.6], [14, 18.6, 8.2, -17.6], [22, 18.6, 7.1, -17.6]]), DOG(20.2, -14.4, -24, .42)], sound="hit")

for s in shots:
    if s["set"] == "lane":
        k = s["camera"]["keys"]; far = any(abs(q["pos"][0] - q["target"][0]) > abs(q["pos"][2] - q["target"][2]) or q["pos"][2] < q["target"][2] or q["pos"][2] > 11 for q in k)
        if not far: s["setParams"] = {**s["setParams"], "front": False}     # the houses behind the camera are not needed
    if s["id"].split("_", 1)[1] not in ("past", "rewind1", "brakes"): s["motionBlur"] = "off"
story = {"width": 1080, "height": 1920, "audio": "audio/words.wav", "names": ["Pickle", "Crane", "Saturday"], "soundWords": WORDS, "endHoldFrames": 44, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1); print(len(shots), "shots")
