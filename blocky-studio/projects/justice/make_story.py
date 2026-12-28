"""Writes story.json and dance.json for "In This Town, Everybody Does The Orange Justice". usage: python projects/justice/make_story.py
Dance music runs in segments (SEG); every dancer reads the same beat clock, so the whole town moves together."""
import os
_D = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_D, "..", "undo", "make_story.py"), encoding="utf-8").read().split("\n# ==== A.")[0])
shots.clear(); MANUAL_SFX.clear()
BEAT = 1800 / 152
gar = lambda over, focus, ext, **p: LANE(over, focus, ext, garden=True, **p)
SAD = {**GREY, "post": {**GREY["post"], "grade": {**GREY["post"]["grade"], "saturation": .78}}}
SCENES = {"road": gar(SUN, (0, 0, -4), 50), "home": gar(SUN, (-11, 0, -12), 44), "tree": gar(SUN, (12, 0, -16), 46), "court": gar(SUN, (0, 0, -4), 46), "sad": gar(SAD, (12, 0, -16), 46), "mem": gar(MEM, (4, 0, -8), 48), "gold": gar(GOLD, (12, 0, -14), 52), "goldC": gar(GOLD, (0, 0, -5), 50),
          "class": ROOM("classroom", L("#f4fff8", "#c8a070", 1.35, "#fff2dc", 2.4, [-.5, .7, .7])), "kit": ROOM("kitchen", L("#fff8ea", "#d8a888", 1.35, "#fff2dc", 2.4, [-.4, .7, .75]))}
_P, _S = P, S
def P(ch, *a, **k):
    k.setdefault("btn", None); k.setdefault("scale", {"ollie": .84, "ana": .84, "ben": .84, "baby": .46}.get(ch, 1)); return _P(ch, *a, **k)
def WALK(ch, x0, z0, x1, z1, n, face="smile", clip="walk2", **k): return P(ch, x0, z0, None, face, clips=[clip], path=[{"f": 0, "pos": [x0, z0]}, {"f": n, "pos": [x1, z1]}], **k)
B = lambda **k: {"type": "board", **k}
TREE = lambda **k: {"type": "orangeTree", **k}
SW = []                       # caption-only entries: a blank caption, or a place for a shot to start inside a pause
wend = lambda i: W[i]["end"] * 30
def mark(frame, text=""):
    """a cue at an absolute frame inside a pause"""
    a = max(i for i in range(len(W)) if fr(i) <= frame and wend(i) <= frame + 1); SW.append({"afterWord": a, "text": text, "delay": round(frame / 30 - W[a]["end"], 4)}); return len(SW) - 1
STARTS = {}
def S(id, cue, scene, actors, camera, vfx=(), tree=None, **k):
    """cue = word index, or ("f", absolute frame)"""
    vfx = list(vfx)
    if SCENES[scene]["set"] == "lane" and tree is not False: vfx.append(TREE(**(tree or {})))
    if isinstance(cue, tuple):
        MANUAL_SFX.setdefault(-cue[1], []); _S(id, -cue[1], scene, actors, camera, vfx=vfx, **k); s = shots[-1]; del s["cue"]; s["cueSound"] = mark(cue[1])
    else: _S(id, cue, scene, actors, camera, vfx=vfx, **k)
f0 = lambda cue: cue[1] if isinstance(cue, tuple) else (0 if cue == 0 else fr(cue))
SEG = {"hook": 0, "vance": fr(191), "try": fr(207), "big": round(wend(248)) + 9, "last": fr(325)}
D = lambda ch, x, z, seg, cue, yaw=0, face="grin", bad=False, off=0, **k: P(ch, x, z, yaw, face, clips=[("orangeBad" if bad else "orange", SEG[seg] - f0(cue) - off)], **k)
beat = lambda seg, n: ("f", round(SEG[seg] + n * BEAT))
DOGGY = lambda x, z, yaw=20, s=.42, hop=False, **k: {"type": "pet", "kind": "dog", "x": x, "z": z, "yaw": yaw, "s": s, "tongue": True, **({"hop": BEAT, "hopH": .9} if hop else {}), **k}
DESK = [b_(0, 1.6, 0, 6.4, 3.2, 2, "#8a4a22", .1), b_(0, 3.3, 0, 7, .3, 2.5, "#b8682e", .08), b_(0, 1.6, 1.04, 5.4, 2.2, .1, "#ff8a1e", .04), o_(0, 1.6, 1.1, .72, "#ffb04a", squash=[1, 1, .3]), b_(0, 2.32, 1.2, .5, .2, .1, "#4ac04a", .04)]
GAVEL = [b_(0, .3, 0, .16, 1.1, .16, "#c8874a", .03), dict(shape="cyl", pos=[0, .85, 0], size=[.26, .8], color="#8a4a22", tex="flat", rotX=90)]
JZ = -9.4
def COURT(face="calm", clips=("relax",), **k): return P("judge", 0, JZ - 1.6, 0, face, clips=list(clips), xf=[{"f": 0, "y": 1.9}], hold=[hold(GAVEL, "R", (0, -.8, .2), (-60, 0, 0), 1.2)], **k)
BENCHV = [RIG(DESK, x=0, z=JZ), B(text="ORANGE COURT", x=0, y=9.4, z=JZ - 1.2, w=9.4, h=1.7, bg="#ff7a1a", fg="#ffffff", edge="#ffffff", rim=.2), RIG([b_(s * 4.8, 4.7, 0, .3, 9.4, .3, "#8a4a22") for s in (-1, 1)], x=0, z=JZ - 1.4)]
def SEATS(face="calm", skip=(), clips=("relax",), z=-5.4, gz=0):
    q = [("bell", -5.2, 0, 34), ("mail", -7.0, -1.8, 40), ("ana", -4.6, -2.8, 26), ("dentist", 5.3, 0, -34), ("driver", 7.1, -1.8, -40), ("ben", 4.7, -2.8, -26), ("cook", -8.8, .4, 46), ("baby", 6.4, 1.6, -40)]
    return [P(c, x, z + dz, y, face, clips=list(clips)) for c, x, dz, y in q if c not in skip]
BOOTS = lambda c="#ff7a1a": [q for s in (-1, 1) for q in (b_(s * .55, .16, .2, .8, .32, 1.35, c, .1), b_(s * .55, .85, -.12, .72, 1.3, .72, c, .1), b_(s * .55, 1.42, -.12, .8, .2, .8, "#ffffff", .05), b_(s * .55, .02, .2, .84, .1, 1.4, "#7a3408", .03))]
ORANGE = lambda r=.42: [o_(0, 0, 0, r, "#ff8a1e"), o_(.12, r * .98, 0, .1, "#4ac04a", squash=[1.8, .5, 1])]

# ==== A. everybody
snd(0, Q("pop"), Q("crowd_cheer", 0, -10))
S("hook", 0, "road", [D("mail", 0, .4, "hook", 0, face="excited"), D("bell", -3.6, -2.6, "hook", 0, face="joy"), D("dentist", 3.6, -2.6, "hook", 0), D("ana", -1.9, -5.4, "hook", 0, face="joy"), D("driver", 2.4, -6, "hook", 0), D("cook", -6.6, -6, "hook", 0), D("ben", 6.4, -6, "hook", 0, face="laughing")], KK([(0, (0, 3.4, -.6), 10, -6, 4), (.4, (0, 3.4, -1.4), 14, 0, 6), (1, (0, 3.4, -2.4), 17, 6, 8)]))
c = beat("hook", 8) if SEG["hook"] + 8 * BEAT > wend(7) + 4 else ("f", round(wend(7)) + 8)
S("hook2", c, "road", [D("ollie", 0, 1.6, "hook", c, face="calm", bad=True), D("bell", -3.4, -.6, "hook", c, face="joy"), D("mail", 3.4, -.6, "hook", c, face="excited"), D("dentist", -1.7, -3.6, "hook", c), D("cook", 2.0, -3.8, "hook", c)], KK([(0, (0, 2.8, 0), 13, 10, 5), (1, (0, 2.8, .4), 10.6, 0, 4)]), sound="hit")
S("mean", 8, "road", [P("ollie", 0, 1.8, 0, "smile", clips=["shrug2"], talk=True), D("driver", -3.4, -4, "hook", 8), D("ana", 3.2, -4, "hook", 8, face="joy")], K(0, 3.3, 1.4, 7.6, -6, 3), sound="hit")
S("mailman", 12, "road", [D("mail", 0, 0, "hook", 12, face="excited")], K(0, 3.1, 0, 8.8, 14, 0, push=.08), sound="hit")
S("dentist", 14, "class", [D("dentist", 0, -3, "hook", 14, face="grin")], K(0, 3.2, -3, 8.8, -12, 1, push=.08), sound="hit")
snd(16, Q("bark", fd(18, 16), 2))
S("dog", 16, "road", [D("ben", -2.9, -1.4, "hook", 16, face="joy")], K(-.6, 2.2, 0, 10, 4, 5), vfx=[DOGGY(1.3, -.2, 8, .5, hop=True, moods=[[0, "happy"]]), SG("note", 3.0, 4.4, -.4, 6, s=.4)], sound="hit")
# ==== B. the law
S("nopolice", 20, "court", [P("ollie", 0, 1.6, 0, "stern", clips=["shakeNo", ("shrug2", fd(26, 20))], talk=True)], K(0, 3.4, 1.4, 7.4, 8, 3), vfx=BENCHV, sound="whoosh")
S("nojail", 26, "home", [P("baby", -10.4, -9.4, 6, "grin", clips=["wave2"]), P("driver", -13, -10.4, 30, "calm", clips=["hips"])], KK([(0, (-11.4, 2.8, -10), 9.6, -8, 5), (1, (-11.2, 2.6, -10), 8.4, 0, 5)]), vfx=[RIG([b_(i * .8 - 3.2, 2.6, 0, .16, 5.2, .16, "#6a7288") for i in range(9)] + [b_(0, y, 0, 6.8, .22, .22, "#6a7288") for y in (.4, 5.1)], x=-11.4, z=-8.2, tilts=[[0, 0], [8, 0], [22, 0]], path=[[0, -11.4, 0, -8.2], [8, -11.4, 0, -8.2], [22, -11.4, 9, -8.2]])], sound="hit")
S("problem", 30, "road", [P("bell", -2.0, 0, 62, "angry", clips=["fistShake"]), P("driver", 2.0, 0, -62, "furious", clips=["yell"])], K(0, 3.6, 0, 11.6, 0, 3), vfx=[SG("anger", -2.6, 6.4, -.4, 4, s=.4), SG("anger", 2.8, 6.6, -.4, 9, s=.4)], sound="whoosh")
snd(36, Q("hit", 0, 0) if False else Q("bell_pop", 2, 0))
SEG["law"] = fr(36)
S("theydance", 36, "road", [D("bell", -2.3, 0, "law", 36, face="grit"), D("driver", 2.3, 0, "law", 36, face="grit"), P("ollie", 0, -4.6, 0, "excited", clips=["clap2"])], KK([(0, (0, 3.2, 0), 13, -8, 4), (1, (0, 3.2, 0), 11.8, 4, 3)]), sound="hit")
S("bestwins", 38, "court", [COURT("proud", ["handUp"]), D("bell", -2.0, -2, "law", 38, face="joy"), D("driver", 2.3, -2.2, "law", 38, face="worried")], KK([(0, (0, 5, -6), 15, 0, 2), (1, (0, 5.4, -8), 11.4, 0, 0)]), vfx=BENCHV, sound="hit")
snd(44, Q("camera_shutter", fd(50, 44), 0))
S("parking", 44, "road", [P("bell", -.4, 1.6, 8, "proud", clips=["hips"]), P("driver", -5, 1.0, 40, "sad", clips=["headDown"])], KK([(0, (0, 3.2, .8), 11.4, -10, 6), (1, (0, 3.2, .8), 9.8, 0, 5)]), vfx=[RIG([b_(0, 2.6, 0, .24, 5.2, .24, "#8a94a8")], x=2.8, z=.6), B(text="MRS BELL|ONLY", x=2.8, y=5.4, z=.7, w=3.4, h=2.0, bg="#3a78d8", fg="#ffffff", edge="#ffffff", at=fd(50, 44))], sound="whoosh")
q = fd(57, 52); snd(52, Q("pop_b", q, 2), Q("crowd_cheer", fd(58, 52), -8))
S("babywins", 52, "road", [D("baby", -1.4, 1.0, "law", 52, face="sly"), P("dentist", 1.9, -.6, -30, "smile", faces=[(q, "shock")], clips=["hips", ("cheeks", q)])], KK([(0, (-.3, 2.4, 0), 8.6, 10, 4), (1, (-.5, 2.2, .2), 7.4, 0, 3)]), vfx=[SG("star", -2.8, 4.2, .4, fd(58, 52), s=.4)], sound="hit")
S("greatest", 60, "mem", [D("grampsY", 0, 1, "law", 60, face="proud"), P("bell", -4.6, -3.4, 20, "love", clips=["clap2"]), P("mail", 4.6, -3.4, -20, "excited", clips=["clap2"]), P("grandma", 2.4, -5, -10, "love", clips=["cheeks"])], KK([(0, (0, 3.4, 0), 14, 10, 5), (1, (0, 3.3, .6), 9.4, -2, 1)]), sound="whoosh")
snd(69, Q("crowd_cheer", 0, -12))
CUPS = [q for i in range(5) for q in (c_(i * 1.5 - 3, .3 + (2 - abs(i - 2)) * .5, 0, .5, .2, "#7a4a2a"), dict(shape="cyl", pos=[i * 1.5 - 3, .95 + (2 - abs(i - 2)) * .5, 0], size=[.52, 1.0, .24], color="#ffc83a", tex="flat"), o_(i * 1.5 - 3, 1.5 + (2 - abs(i - 2)) * .5, 0, .28, "#ff8a1e"))]
S("fifty", 69, "mem", [P("grampsY", 0, -.6, 0, "proud", clips=["hips", ("handUp", fd(75, 69))], faces=[(fd(75, 69), "wink")])], K(0, 3.3, 0, 8.8, 6, 4), vfx=[RIG(CUPS, x=0, y=.1, z=1.4), B(text="50 WINS|0 LOSSES", x=0, y=7.0, z=-1.4, w=5.6, h=2.0, bg="#ff7a1a", fg="#ffffff", edge="#ffd23a", at=5)], sound="hit")
S("grandma", 77, "sad", [P("gramps", 12, -14.6, 0, "sad", clips=["headDown"], still=True)], KK([(0, (12, 6, -17), 21, -8, 6), (1, (12, 5, -16), 18, -2, 6)]), tree=dict(petals=26), sound="whoosh")
snd(81, Q("pop_soft", fd(84, 81), -2))
S("hungup", 81, "sad", [P("gramps", 9.4, -14.0, 40, "sad", clips=["offer"], still=True)], KK([(0, (11, 3.4, -14.4), 9.4, 10, 5), (1, (12, 3.4, -15), 7.6, 4, 4)]), vfx=[RIG([b_(0, 2.2, 0, .3, 4.4, .3, "#8a5a34"), b_(0, 4.2, .3, 2.4, .2, .5, "#8a5a34")], x=12.6, z=-15.2), RIG(BOOTS(), x=12.6, y=2.5, z=-14.6, s=.85, tilts=[[0, 9], [12, -7], [24, 5], [36, -2], [50, 0]])])
S("neverdanced", 88, "sad", [P("gramps", 12, -13.4, 0, "sad", faces=[(fd(91, 88), "teary")], clips=["relax"], still=True)], K(12, 4.4, -13.4, 5.6, 6, 1, push=.16), tree=dict(petals=26))
GSIT = lambda f, **k: P("gramps", 12, -17.0, 0, f, clips=["sitDown"], xf=[{"f": 0, "y": .15}], still=True, **k)
S("satunder", 93, "sad", [GSIT("sad")], KK([(0, (12, 3.6, -17), 11, -12, 4), (1, (12, 6, -18), 19, 4, 8)]), tree=dict(petals=40), sound="whoosh")
snd(103, Q("groan", fd(109, 103), -4))
SEG["bad"] = fr(105)
S("andme", 103, "home", [P("ollie", -11.4, -10, 0, "flat", clips=["point"], talk=True)], K(-11.4, 3.5, -10, 6, 8, 2), sound="hit")
S("lawnchair", 105, "home", [D("ollie", -11.4, -10, "bad", 105, face="cringe", bad=True), P("ana", -14.6, -12, 26, "horror", clips=["cheeks"]), P("ben", -8.2, -12, -26, "laughing", clips=["lol"])], KK([(0, (-11.4, 3, -10), 10.4, -6, 4), (1, (-11.4, 3, -10), 8.8, 4, 3)]), sound="hit")
# ==== C. Mr. Vance
snd(112, Q("thunder", 2, -12))
S("vance", 112, "tree", [WALK("vance", 2, -11.4, 8.6, -11.4, fd(117, 112) + 6, face="sly")], KK([(0, (3.4, 4, -11.4), 10, 20, 0), (1, (8.6, 4.2, -11.4), 8.6, 6, 0)]), sound="whoosh")
S("wanted", 117, "tree", [P("vance", 9.0, -12.0, 40, "suspicious", clips=["hips", ("point", fd(120, 117))]), GSIT("worried", gaze=[[0, -20, 0]])], KK([(0, (11, 5, -15), 17, -10, 5), (1, (11, 6, -15), 19, -2, 5)]), sound="hit")
snd(123, Q("splash", 4, 2))
POOL = [b_(0, .3, 0, 8, .5, 6, "#e8f4fa", .1), b_(0, .5, 0, 7.2, .2, 5.2, "#2ac0f0", .03), dict(shape="cyl", pos=[1.8, .7, .6], size=[1.0, .3], color="#ff7ab8", tex="flat"), dict(shape="cyl", pos=[1.8, .74, .6], size=[.5, .3], color="#2ac0f0", tex="flat"), b_(-3.4, 1.6, 0, .4, 2.4, 1.2, "#ffffff", .05), b_(-2.4, 2.7, 0, 2.6, .2, 1.2, "#ffd23a", .05)]
S("pool", 123, "tree", [P("vance", 12, -13.4, 0, "love", clips=["cheeks"])], KK([(0, (12, 3.6, -14), 13, 8, 12), (1, (12, 3.8, -14), 11.4, 0, 10)]), tree=False, vfx=[RIG(POOL, x=12, z=-17.6, scales=[[0, .1], [6, 1.1], [10, 1]])], sound="hit")
S("saidno", 127, "tree", [P("gramps", 13.6, -13.8, -50, "stern", clips=["shakeNo", ("crossed", 1)]), P("vance", 10.2, -13.4, 54, "sly", clips=["hips"])], K(12, 4.2, -13.6, 9.6, 4, 3), sound="hit")
S("smiled", 130, "tree", [P("vance", 10.4, -12.6, 20, "calm", faces=[(fd(133, 130), "sly")], clips=["hips", ("point", fd(137, 130))], talk=[137, 139])], KK([(0, (10.4, 4.4, -12.6), 7.4, -12, 2), (1, (10.4, 4.5, -12.6), 5.4, 0, 0)]), sound="hit")
S("looked", 140, "tree", [P("gramps", 12, -13.4, 8, "worried", faces=[(fd(145, 140), "sad")], clips=["relax"], gaze=[[0, 0, 6], [fd(143, 140), 30, 14]], still=True)], KK([(0, (12.6, 4, -13.6), 8.6, -4, 2), (1, (12.8, 3.8, -13.8), 7.6, 4, 3)]), vfx=[RIG([b_(0, 2.2, 0, .3, 4.4, .3, "#8a5a34"), b_(0, 4.2, .3, 2.4, .2, .5, "#8a5a34")], x=15.0, z=-14.8), RIG(BOOTS(), x=15.0, y=2.5, z=-14.2, s=.75)], sound="whoosh")
S("shaking", 146, "tree", [P("gramps", 12, -13.4, 0, "dread", clips=["shiver"], gaze=[[0, 0, 22]])], K(12, 3.5, -12.8, 5.2, -4, 16, push=.1))
S("illdoit", 151, "tree", [P("ollie", 12, -11.4, 0, "worried", faces=[(fd(154, 151), "grit")], clips=["relax", ("handUp", fd(154, 151))], talk=[154, 156]), P("gramps", 14.6, -14, -30, "gasp", clips=["cheeks"]), P("vance", 9.0, -14, 30, "suspicious", clips=["crossed"])], KK([(0, (12, 3.8, -12), 11, 6, 3), (1, (12, 3.4, -11.6), 6.6, 0, 1)]), sound="hit")
# ==== D. practice
S("threedays", 157, "home", [P("ollie", -11.4, -10, 0, "horror", clips=["cheeks"], talk=True)], K(-11.4, 3.5, -10, 6.2, -8, 2), vfx=[B(text="3 DAYS", x=-11.4, y=6.6, z=-10.6, w=4, h=1.2, bg="#26202e", fg="#ff8a1e", edge="#ffffff", at=3)], sound="hit")
SEG["prac"] = fr(161); snd(161, Q("glass", fd(165, 161), -4))
S("kitchen", 161, "kit", [D("ollie", -.6, -3.6, "prac", 161, face="grit", bad=True), P("cook", 3.4, -6.4, -34, "horror", clips=["cheeks"])], KK([(0, (0, 3.2, -4), 11, -6, 5), (1, (0, 3.2, -4), 9.4, 2, 4)]), sound="whoosh")
S("inclass", 166, "class", [D("ollie", 0, -3.2, "prac", 166, face="grit", bad=True), P("ana", -3.2, -6.4, 24, "gasp", clips=["cheeks"]), P("ben", 3.2, -6.4, -24, "laughing", clips=["lolPoint"])], KK([(0, (0, 3.2, -3), 11, 8, 5), (1, (0, 3.2, -3), 9.6, 0, 4)]), sound="hit")
q = fd(173, 170); r = fd(176, 170); snd(170, Q("glass", q, 2), Q("glass", q + 9, 0), Q("groan", r, 0))
LAMP = [c_(0, .1, 0, .7, .2, "#ffd23a"), c_(0, 1.5, 0, .1, 2.8, "#ffd23a"), dict(shape="cyl", pos=[0, 3.2, 0], size=[1.0, 1.2, .6], color="#ff8a6a", tex="flat")]
S("broke", 170, "kit", [P("ollie", 0, -4, 0, "gasp", faces=[(q + 9, "cringe"), (r, "ouch")], clips=["flinch", ("shrug2", q + 12), ("shiver", r)])], K(0, 3.2, -4, 9.2, 4, 4, shake=IMPACT(q)), vfx=[RIG(LAMP, x=-3.0, z=-4.4, tilts=[[0, 0], [q - 6, 0], [q + 2, 86]]), RIG(LAMP, x=3.0, z=-4.4, tilts=[[0, 0], [q + 3, 0], [q + 11, -86]]), SG("!", 1.9, 6.2, -4.4, r, s=.35)], sound="hit")
# ==== E. court day
snd(177, Q("crowd_cheer", 0, -6), Q("bell_pop", 4, -2))
S("saturday", 177, "court", [COURT("stern", ["hips"]), *SEATS("excited", clips=("clap2",)), P("ollie", 2.4, 1, 180, "worried", clips=["relax"]), P("vance", -2.4, 1, 180, "calm", clips=["hips"])], KK([(0, (0, 7, -8), 34, -16, 17), (1, (0, 4.6, -5), 20, -2, 10)]), vfx=BENCHV, sound="whoosh")
S("vfirst", 187, "court", [P("vance", 0, 1.8, 0, "sly", clips=["hips"]), *SEATS("suspicious", clips=("crossed",), skip=("cook", "baby"))], KK([(0, (0, 3.8, 1), 10, 8, 3), (1, (0, 4, 1.4), 7.4, 0, 2)]), vfx=BENCHV, sound="whoosh")
S("vperfect", 191, "court", [D("vance", 0, 1.8, "vance", 191, face="sly"), *SEATS("gasp", clips=("cheeks",), skip=("cook",))], KK([(0, (0, 3.3, 1), 11.4, -8, 3), (1, (0, 3.3, 1), 10, 6, 3)]), vfx=BENCHV, sound="hit")
c = ("f", round(wend(194)) + 14); mark(round(wend(194)) + 13, " ")
S("vperfect2", c, "court", [D("vance", 0, 1.8, "vance", c, face="proud"), COURT("gasp", ["cheeks"])], KK([(0, (0, 3.6, .6), 9.6, 26, -1), (1, (0, 3.4, 1), 9.2, 12, 0)]), vfx=BENCHV)
S("mistake", 195, "court", [D("vance", 0, 1.8, "vance", 195, face="flat")], K(0, 3.5, 1.8, 7.8, -8, 2), vfx=BENCHV, sound="hit")
S("sweat", 198, "court", [P("vance", 0, 1.8, 0, "bored", faces=[(fd(201, 198), "sly")], clips=["relax", ("hips", 6)]), P("ollie", 3.2, -.6, -30, "horror", clips=["cheeks"])], K(.5, 4.1, 1.4, 7.4, 4, 1), vfx=BENCHV, sound="hit")
snd(202, Q("riser_fear", 0, -8))
S("myturn", 202, "court", [P("ollie", 0, 1.8, 0, "worried", clips=["relax"], still=True), COURT("stern", ["hips"]), *SEATS("calm", skip=("cook", "baby"))], KK([(0, (0, 4.4, -2), 17, 0, 9), (1, (0, 3.2, 1.4), 8.4, 0, 3)]), vfx=BENCHV, sound="whoosh")
S("moves", 207, "court", [D("ollie", 0, 1.8, "try", 207, face="nervous", faces=[(fd(212, 207), "smile")]), *SEATS("excited", skip=("cook", "vance"), clips=("clap2",))], KK([(0, (0, 2.9, 1.4), 10, -6, 4), (1, (0, 2.9, 1.4), 8.6, 5, 3)]), vfx=BENCHV, sound="hit")
snd(217, Q("skid", 2, 0))
S("forgot", 217, "court", [P("ollie", 0, 1.8, 0, "smile", faces=[(3, "shock"), (fd(220, 217), "dread")], clips=[("orange", SEG["try"] - fr(217)), ("relax", 4)], still=True)], KK([(0, (0, 3.3, 1.8), 8, 4, 3), (1, (0, 3.5, 1.8), 4.8, 0, 1)]), vfx=BENCHV)
S("nobody", 222, "court", [*SEATS("cringe", skip=("cook", "baby"), clips=("relax",)), P("ollie", 0, 1.8, 0, "teary", clips=["headDown"], still=True)], KK([(0, (0, 3.6, -3), 13, 0, 7), (1, (0, 3.6, -3), 14.4, 0, 9)]), vfx=BENCHV)
S("heard", 226, "court", [P("ollie", 0, 1.8, 0, "teary", faces=[(fd(230, 226), "wonder")], clips=["relax"], gaze=[[0, 0, 12], [fd(231, 226), 44, 0]], still=True)], K(0, 3.6, 1.8, 5.2, -4, 1, push=.14), vfx=BENCHV)
snd(233, Q("boom", 1, 0), Q("boom", 1 + round((wend(233) - fr(233)) + 10), -2))
STEP = up_ = None
S("boots", 233, "court", [WALK("grampsO", 1.6, -4.6, .8, .6, 60, face="stern")], KK([(0, (1.5, .75, -3.4), 4.2, -8, 3), (1, (1.0, .75, -1), 3.8, 4, 3)]), sound="hit")
S("grandpa", 234, "court", [WALK("grampsO", 1.8, -3.4, 1.5, 0, 40, face="proud"), P("ollie", -1.6, 1.4, 70, "gasp", clips=["cheeks"]), *SEATS("shock", skip=("cook", "baby", "mail", "driver"), clips=("cheeks",))], KK([(0, (0, 2.6, -1), 12, -6, 2), (1, (.4, 3.7, 0), 9.6, 2, 1)]), vfx=BENCHV, sound="hit")
snd(238, Q("bell_pop", fd(242, 238), 1))
S("orange", 238, "court", [P("grampsO", 0, .8, 0, "proud", faces=[(fd(242, 238), "wink")], clips=["hips"])], KK([(0, (0, 1.4, .8), 7.4, 8, 2), (1, (0, 4.2, .8), 6.6, 0, 1)]), vfx=[*BENCHV, SG("star", -2.2, 6, .2, fd(242, 238), s=.4), SG("star", 2.3, 5.6, .2, fd(242, 238) + 3, s=.35)], sound="hit")
S("follow", 243, "court", [P("grampsO", 1.5, .8, -24, "smile", clips=["relax", ("pat", 0)], talk=[246, 248], gaze=[[0, -16, 12]]), P("ollie", -1.3, 1.4, 34, "teary", faces=[(fd(246, 243), "smile")], clips=["relax"], gaze=[[0, 20, -14]])], K(.1, 3.5, 1, 8.2, 2, 2), vfx=BENCHV, sound="hit")
# ==== F. the dance
def DUO(cue, fo="calm", fg="proud", **k): return [D("ollie", -2.1, 1.8, "big", cue, face=fo, **k), D("grampsO", 2.1, .9, "big", cue, face=fg)]
c = ("f", SEG["big"]); mark(SEG["big"] - 1, " ")
S("duo1", c, "court", [*DUO(c, "worried"), *SEATS("wonder", skip=("cook",))], KK([(0, (0, 3.2, 1), 13, -10, 4), (1, (0, 3.2, 1), 11.4, 0, 4)]), vfx=BENCHV, sound="hit")
c = beat("big", 4); S("duo2", c, "court", DUO(c, "smile"), KK([(0, (0, 3.2, 1.2), 10.4, 20, 1), (1, (0, 3.2, 1.2), 10.4, 8, 1)]), vfx=BENCHV)
c = beat("big", 8)
if f0(c) < fr(249) - 12: S("duo3", c, "court", [D("ollie", 0, 1.8, "big", c, face="excited")], K(0, 2.8, 1.8, 8, -8, 2), vfx=BENCHV, sound="hit")
S("gotit", 249, "court", [*DUO(249, "joy", "joy"), *SEATS("excited", skip=("cook",), clips=("clap2",))], KK([(0, (0, 3.3, 1), 12.6, 12, 5), (1, (0, 3.3, 1), 10.6, 0, 3)]), vfx=BENCHV, sound="hit")
S("right", 257, "court", [D("ollie", 0, 1.8, "big", 257, face="excited"), D("grampsO", 3.2, -2.6, "big", 257, face="joy")], K(.3, 2.9, 1.4, 8.4, 6, 1), vfx=[*BENCHV, SG("star", -2.4, 5.2, .8, fd(260, 257), s=.4)], sound="hit")
snd(261, Q("crowd_cheer", 0, -8))
S("belldances", 261, "court", [D("bell", -1.2, .4, "big", 261, face="joy"), D("grampsO", 3.0, -2.4, "big", 261), D("ollie", -4.6, -2.4, "big", 261, face="joy")], K(-.4, 3.2, 0, 10, -10, 3), vfx=BENCHV, sound="hit")
S("maildances", 266, "court", [D("mail", .4, .6, "big", 266, face="excited"), D("bell", -3.2, -2.2, "big", 266, face="joy"), D("ana", 3.6, -2.2, "big", 266, face="joy")], K(.2, 3.2, 0, 10, 10, 3), vfx=BENCHV, sound="hit")
def TOWN(cue, seg="big", skip=(), judge=True, dx=0, dz=0, face=("joy", "excited", "grin", "laughing")):
    q = [("ollie", -1.6, 2.2), ("grampsO", 1.7, 1.8), ("bell", -4.6, -.4), ("mail", 4.8, -.4), ("ana", -1.6, -1.8), ("ben", 1.8, -2), ("dentist", -7.4, -3), ("cook", 7.6, -3), ("driver", -4.4, -4.4), ("baby", 4.6, -3.4)]
    return [D(c, x + dx, z + dz, seg, cue, face=face[i % len(face)]) for i, (c, x, z) in enumerate(q) if c not in skip] + ([D("judge", 0, JZ - 1.6, seg, cue, face="joy", xf=[{"f": 0, "y": 2.4}])] if judge else [])
CONF = lambda n=60, **k: [BURST(2, (s * 6, 1, 0), n=n, v=.5, g=.008, size=1.2, colors=["#ff8a1e", "#ffd23a", "#ffffff", "#4ac06a"], **k) for s in (-1, 1)]
snd(269, Q("crowd_cheer", 0, -2))
S("everybody", 269, "court", TOWN(269), KK([(0, (0, 3.6, -1), 15, 0, 5), (1, (0, 4, -2), 21, -6, 12)]), vfx=[*BENCHV, *CONF()], sound="hit")
e = wend(270); b0 = math.ceil((e + 16 - SEG["big"]) / BEAT / 2) * 2; mark(round(e) + 12, " ")
c = beat("big", b0); S("town1", c, "court", TOWN(c), KK([(0, (0, 3.6, -1), 19, -22, 7), (1, (0, 3.6, -1), 17, 14, 6)]), vfx=BENCHV, sound="hit")
c = beat("big", b0 + 4); S("town2", c, "court", [D("baby", 0, 2.6, "big", c, face="joy"), D("mail", -2.8, -.6, "big", c, face="excited"), D("bell", 2.8, -.6, "big", c, face="joy"), D("dentist", 0, -3.4, "big", c)], KK([(0, (0, 2, 2), 8.6, 6, 4), (1, (0, 2.6, 1), 11, 0, 4)]), vfx=[*BENCHV, DOGGY(-1.9, 3.0, 10, .42, hop=True, moods=[[0, "happy"]])], sound="hit")
c = beat("big", b0 + 7); S("town3", c, "court", DUO(c, "laughing", "laughing") + [D("ana", -4.8, -2.6, "big", c, face="joy"), D("ben", 4.8, -2.6, "big", c, face="joy")], KK([(0, (0, 3.2, 1), 11, -14, 0), (1, (0, 3.2, 1), 9.6, -4, 0)]), vfx=BENCHV, sound="hit")
c = beat("big", b0 + 10)
if f0(c) < fr(271) - 20: S("town4", c, "court", TOWN(c), KK([(0, (0, 4, -2), 18, 8, 8), (1, (0, 6, -3), 27, 0, 18)]), vfx=[*BENCHV, *CONF(50)], sound="hit")
# ==== G. the verdict
snd(271, Q("boom", 2, -4))
S("judge", 271, "court", [COURT("stern", ["hips"], gaze=[[0, -14, 14]]), P("vance", -1.8, -2.4, 150, "calm", clips=["crossed"])], KK([(0, (0, 5.4, -9), 11.6, 14, -2), (1, (0, 6, -10), 8.4, 6, -4)]), vfx=BENCHV, sound="whoosh")
S("yours", 277, "court", [COURT("calm", ["hips"], talk=[279, 281])], K(0, 6.4, JZ - 1.4, 6, -6, -3), vfx=BENCHV, sound="hit")
S("alone", 282, "court", [P("vance", 0, 1.8, 0, "calm", faces=[(fd(286, 282), "sad")], clips=["relax"], still=True)], KK([(0, (0, 4, 1.8), 6.4, 0, 2), (1, (0, 4, 0), 17, 0, 12)]), vfx=BENCHV)
q = fd(293, 287); snd(287, Q("boom", q, 2))
S("notjustice", 287, "court", [COURT("stern", ["handUp"], faces=[(q, "proud")], talk=[287, 293])], K(0, 6.8, JZ - 1.4, 9.6, 4, -4, shake=IMPACT(q)), vfx=BENCHV, sound="hit")
snd(294, Q("crowd_cheer", fd(297, 294), -6))
S("stayed", 294, "tree", [P("ollie", 10.4, -12.4, 12, "joy", clips=["jump2"]), P("grampsO", 13.6, -12.6, -12, "joy", clips=["hug"])], KK([(0, (12, 6, -16), 20, 8, 3), (1, (12, 5.6, -16), 17.6, 0, 3)]), tree=dict(petals=30), sound="whoosh")
S("stoodthere", 298, "goldC", [P("vance", 0, 1.8, -10, "sad", clips=["headDown"], still=True)], K(0, 3.8, 1.4, 8.6, 12, 4, push=.12), sound="hit")
S("asked", 304, "goldC", [P("vance", 0, 1.8, 6, "sad", faces=[(fd(310, 304), "teary")], clips=["relax"], still=True, talk=[307, 312], gaze=[[0, 10, 12], [fd(309, 304), 0, 2]])], K(0, 4.4, 1.8, 4.9, -6, 1, push=.16))
q = fd(316, 313); snd(313, Q("pop_soft", q, 3))
S("picked", 313, "gold", [P("grampsO", 12, -14.6, 0, "smile", clips=["handUp", ("offer", q + 8)], hold=[hold(ORANGE(), "R", (0, -1.0, .1), s=1.15, **{"from": q})])], KK([(0, (12, 5.6, -15), 9.6, -10, 0), (1, (12, 4.6, -14.6), 7.8, 0, 2)]), tree=dict(petals=20), sound="whoosh")
S("gave", 319, "gold", [P("grampsO", 13.7, -12.6, -62, "soft", clips=["offer"], hold=[hold(ORANGE(), "R", (0, -1.0, .2), s=1.15)]), P("vance", 10.2, -12.6, 62, "gasp", faces=[(fd(323, 319), "moved")], clips=["relax", ("offer", fd(322, 319))])], K(12, 4.1, -12.6, 8.6, 0, 2), vfx=[SG("heart", 12, 7.0, -13, fd(323, 319), s=.4)], tree=dict(petals=20), sound="hit")
# ==== H. Sundays
def PARK(cue, skip=(), lone=False, face=("joy", "grin", "excited", "smile")):
    q = [("ollie", 9.0, -8.4), ("grampsO", 12.2, -8.8), ("vance", 5.8, -10.4), ("bell", 3.0, -8.2), ("ana", 7.4, -12.6), ("ben", 18.6, -10.4), ("mail", 21.0, -8.2), ("baby", 6.0, -6.6), ("judge", 10.6, -12.4), ("dentist", 21.6, -12.4), ("cook", 2.6, -12.4)]
    return [D(c, x, z, "last", cue, face="joy" if c == "vance" else face[i % 4]) for i, (c, x, z) in enumerate(q) if c not in skip]
S("sunday", 325, "gold", PARK(325), KK([(0, (12, 6, -14), 27, -14, 12), (1, (11.4, 5, -12), 22, -2, 8)]), tree=dict(petals=30), sound="whoosh")
S("allofus", 333, "gold", [D("vance", 9.9, -8.6, "last", 333, face="laughing"), D("ollie", 12.6, -8.0, "last", 333, face="joy"), D("bell", 7.0, -11, "last", 333, face="joy"), D("ana", 15.4, -11, "last", 333, face="grin")], K(11.4, 3.2, -9, 10, 6, 3), tree=dict(petals=20), sound="hit")
S("space", 336, "gold", [D("grampsO", 10.0, -8.8, "last", 336, face="soft"), D("ollie", 6.6, -9.4, "last", 336, face="smile"), D("mail", 18.4, -10.6, "last", 336, face="smile")], KK([(0, (11, 3.6, -9), 11.6, -6, 5), (1, (12.4, 3.2, -9), 11, 2, 5)]), vfx=[{"type": "flash", "x": 13.6, "y": 1.2, "z": -8.8, "at": fd(341, 336), "R": 3.4, "color": "#ffe8b0"}, RIG([o_(0, .3, 0, .42, "#ff8a1e"), o_(.1, .72, 0, .1, "#4ac04a")], path=[[0, 13.6, 9, -8.8], [fd(341, 336), 13.6, 9, -8.8], [fd(341, 336) + 10, 13.6, .1, -8.8]])], tree=dict(petals=34), sound="whoosh")
GHOST = dict(scale=.98)
S("forgrandma", 346, "gold", [P("grampsO", 10.6, -8.8, 40, "soft", faces=[(fd(351, 346), "moved")], clips=["relax"], still=True, gaze=[[0, 10, 6], [fd(350, 346), 0, -16]])], KK([(0, (11.4, 4, -8.8), 7.6, 8, 1), (1, (11.4, 4.2, -8.8), 6.4, 0, 0)]), vfx=[SG("heart", 13.0, 5.4, -9.2, fd(351, 346), s=.4, rise=.03)], tree=dict(petals=40))
da = SEG["last"] - fr(352)
S("swear", 352, "gold", [P("ollie", 12, -8.4, 0, "smile", faces=[(fd(356, 352), "wonder")], clips=["shrug2", ("pointL", fd(356, 352))], talk=True, gaze=[[0, 0, 0], [fd(356, 352), 20, -20]])], KK([(0, (12, 3.6, -8.6), 7, -8, 1), (1, (12, 5.4, -11), 13.6, 0, 0)]), tree=dict(petals=34, danceAt=SEG["last"], amp=.7) if False else dict(petals=34, danceAt=da, amp=.8), sound="hit")
end0 = round(wend(359)); mark(end0 + 14, " ")
n8 = math.ceil((end0 + 8 - SEG["last"]) / BEAT)
c = beat("last", n8); snd(-c[1], Q("crowd_cheer", 0, -6))
S("treedances", c, "gold", PARK(c), KK([(0, (11.6, 4.4, -11), 17, -12, 4), (.5, (12, 5, -12), 21, 0, 5), (1, (12, 6.2, -14), 27, 6, 9)]), tree=dict(petals=50, danceAt=SEG["last"] - c[1], amp=1.15), sound="hit")

for s in shots:
    if s["set"] == "lane":
        k = s["camera"]["keys"]; far = any(q["pos"][2] > 12.5 or q["pos"][2] < q["target"][2] for q in k)
        s["setParams"] = {**s["setParams"], "front": False}
    s["motionBlur"] = "off"
END_HOLD = 150
story = {"width": 1080, "height": 1920, "audio": "audio/words.wav", "names": ["Vance", "Bell", "Saturday", "Sunday", "Orange", "Justice", "Mrs", "Mr"], "soundWords": SW, "endHoldFrames": END_HOLD, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lf = lambda i: fr(i) / 30
json.dump({"end": W[-1]["end"] + END_HOLD / 30, "segments": [
    {"name": "hook", "t": 0, "until": lf(20), "level": [[0, 1], [wend(7) / 30, 1.25], [lf(8), .75]]},
    {"name": "law", "t": SEG["law"] / 30, "until": lf(77) - .15, "level": [[0, .55]]},
    {"name": "bad", "t": SEG["bad"] / 30, "until": lf(112) - .1, "level": [[0, .6]]},
    {"name": "prac", "t": SEG["prac"] / 30, "until": lf(177) - .1, "level": [[0, .55]]},
    {"name": "vance", "t": SEG["vance"] / 30, "until": lf(202) - .1, "level": [[0, .8], [wend(194) / 30, 1.35], [lf(195), .65]]},
    {"name": "try", "t": SEG["try"] / 30, "until": lf(217) + .08, "level": [[0, .7]]},
    {"name": "big", "t": SEG["big"] / 30, "until": lf(271) - .05, "level": [[0, 1.4], [lf(249), .85], [wend(260) / 30, 1.1], [lf(261), .85], [wend(270) / 30, 1.45]]},
    {"name": "last", "t": SEG["last"] / 30, "until": W[-1]["end"] + END_HOLD / 30, "level": [[0, .7], [lf(336), .45], [lf(352), .6], [wend(359) / 30, 1.4]]}],
    "quiet": [[lf(217) + .1, lf(243)]]}, open(os.path.join(HERE, "dance.json"), "w"), indent=1); print(len(shots), "shots")
