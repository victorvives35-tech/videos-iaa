#!/usr/bin/env python3
"""Historia 3D: MAYOR FOR A DAY — búsqueda de la llave dorada por todo el pueblo.

Usa world3d.py (ciudad 3D) y el pipeline de huss_counter.py (audio, subtítulos, codificación).
  python3 mayor_day.py prep --voice VOZ.onnx
  python3 mayor_day.py render        (reanudable; HC_PREVIEW=1 para vista previa)
  python3 mayor_day.py encode
"""
import json, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import huss_counter as hc

hc.WORK = os.environ.get("HC_WORK", "/tmp/claude-0/-home-user-videos-iaa/ff2cc793-9d09-5acb-b247-6c15a06ec93f/scratchpad/md")
hc.OUT = os.path.join(HERE, "mayor_day.mp4")
FPS, RES = hc.FPS, hc.RES

SCRIPT = [
    ("In this town, once a year, the mayor hides a golden key somewhere in town.", "aerial", None),
    ("Whoever finds it becomes mayor for one whole day!", "mayor_key", None),
    ("This year, everybody was looking.", "search", None),
    ("People dug holes in their gardens.", "dig", None),
    ("People climbed trees.", "tree", None),
    ("One guy even checked under his own hat. A pigeon flew out.", "hat", None),
    ("I checked the pool. Only floaties... and one very surprised duck.", "pool", None),
    ("At the basketball court, I made the best shot of my life.", "court", None),
    ("But no key.", "court_b", None),
    ("At the pizza shop, I ate eleven slices. For research.", "pizza", None),
    ("At the arcade, I lost all my money. Game over.", "arcade", None),
    ("Then I saw grandma at the bank... with a golden key around her neck!", "bank", None),
    ("I ran up the stairs and said:", "bank_huss", "solo", 3),
    ("She said: sweetie, that's my house key.", "bank_b", None),
    ("Then, the clock tower started to glow.", "glow", None),
    ("The key was inside the clock! So I climbed. And climbed. And climbed.", "climb", None),
    ("The whole town was watching from below.", "below", None),
    ("At the very top, I grabbed the key... and screamed:", "top", "solo", 6),
    ("I was mayor for one day!", "mayor_me", None),
    ("My first law: everybody has to say it at breakfast.", "law1", "crowd", 6),
    ("My second law: free pizza. Forever.", "law2", None),
    ("My third law: grandma has to come to every pool party.", "law3", None),
    ("At midnight, the real mayor came back. He looked at the town... and said:", "end", "deep", 3),
]

def ease(u): u = max(0., min(1., u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return tuple(x + (y - x) * u for x, y in zip(a, b))

# ======================================================================= render
def render():
    import bpy
    import world3d as w
    tl = json.load(open(os.path.join(hc.WORK, "timeline.json")))
    segs, total = tl["segs"], tl["total"]
    preview = os.environ.get("HC_PREVIEW")
    fdir = os.path.join(hc.WORK, "preview" if preview else "frames"); os.makedirs(fdir, exist_ok=True)
    only = set(int((s["start"] + (s["dur"] + .2) * float(os.environ.get("HC_AT", ".6"))) * FPS) for s in segs
               if not os.environ.get("HC_ONLY") or s["scene"] in os.environ["HC_ONLY"].split(",")) if preview else None

    w.reset(); env = w.setup_scene((270, 480) if preview else RES, 4 if preview else 9); tower = w.build_city()
    cam = env["cam"]
    C = {}
    C["me"] = w.Char("me", (40, 90, 210), (40, 90, 210), hat="huss", jersey="HUSS", counter=False)
    C["gran"] = w.Char("gran", (175, 95, 165), (120, 70, 120), bun=True, glasses=True, counter=False)
    C["mayor"] = w.Char("mayor", (25, 25, 30), (25, 25, 30), tophat=True, counter=False)
    pal = [((235, 130, 60), (40, 50, 90), (35, 25, 20)), ((60, 190, 180), (50, 60, 100), (120, 70, 40)),
           ((150, 90, 220), (40, 40, 60), (20, 20, 20)), ((120, 200, 90), (70, 50, 40), (200, 60, 40)),
           ((250, 210, 70), (60, 60, 140), (240, 200, 120)), ((230, 80, 110), (40, 40, 50), (60, 40, 20)),
           ((255, 150, 40), (30, 40, 80), (90, 60, 30)), ((90, 160, 250), (240, 120, 60), (140, 90, 40))]
    NPC = []
    for i, (t_, l_, h_) in enumerate(pal):
        n = f"n{i}"; C[n] = w.Char(n, t_, l_, hair=h_, counter=False, scale=.75 if i == 7 else 1.0); NPC.append(n)
    C["hatguy"] = w.Char("hatguy", (120, 80, 50), (60, 50, 40), counter=False)

    GOLD = (255, 200, 50)
    def gold(name, size, loc, parent): return w.box(name, size, loc, GOLD, .03, parent, rough=.15, emit=1.5)
    # --- utilería
    me_head = C["me"].head
    tophat = [w.box("me_brim", (1.7, 1.6, .1), (0, 0, 1.55), (20, 20, 25), .03, me_head),
              w.box("me_top", (1.1, 1.0, 1.1), (0, 0, 2.1), (20, 20, 25), .05, me_head),
              w.box("me_band", (1.12, 1.02, .2), (0, 0, 1.7), (190, 30, 40), .02, me_head)]
    key = w.empty("key")
    bpy.ops.mesh.primitive_torus_add(major_radius=.45, minor_radius=.12, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    kr = bpy.context.object; kr.parent = key; kr.data.materials.append(w.mat(GOLD, .15, emit=1.5))
    gold("keyshaft", (.18, .14, 1.3), (0, 0, -1.05), key); gold("keytooth", (.4, .14, .18), (.25, 0, -1.55), key)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.55); ball = bpy.context.object; ball.data.materials.append(w.mat((240, 120, 40), .6))
    duck = w.empty("duck")
    w.box("duckb", (.9, .7, .6), (0, 0, .3), (255, 215, 40), .25, duck)
    w.box("duckh", (.5, .5, .5), (.35, 0, .8), (255, 215, 40), .2, duck)
    w.box("duckbk", (.3, .25, .12), (.65, 0, .75), (255, 140, 30), .04, duck)
    excl = w.text("excl", "!", 1.3, (255, 60, 60), (0, 0, 2.2), duck, .1, emit=1.0); excl.rotation_euler = (math.radians(90), 0, 0)
    slice_ = w.empty("slice")
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.55, depth=.08, location=(0, 0, 0)); sl = bpy.context.object
    sl.parent = slice_; sl.data.materials.append(w.mat((240, 190, 80), .6))
    plates = []
    for q in range(11):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.45, depth=.06); p = bpy.context.object
        p.data.materials.append(w.mat((250, 250, 250), .3)); plates.append(p)
    coins = []
    for q in range(10):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.18, depth=.05, rotation=(math.radians(90), 0, 0)); c_ = bpy.context.object
        c_.data.materials.append(w.mat(GOLD, .2, emit=1.0)); coins.append(c_)
    gameover = w.text("gameover", "GAME OVER", .22, (255, 60, 60), (0, 0, 0), None, .01, emit=4.0)
    shovel = w.empty("shovel")
    w.box("shh", (.12, .12, 2.2), (0, 0, 0), (150, 100, 60), .02, shovel)
    w.box("shb", (.55, .1, .6), (0, 0, -1.3), (170, 170, 185), .04, shovel)
    hole = w.empty("hole")
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1.1, depth=.06); hh = bpy.context.object; hh.parent = hole
    hh.data.materials.append(w.mat((70, 45, 25), .95))
    w.box("dirtpile", (1.4, 1.0, .6), (1.6, .4, .2), (120, 80, 45), .3, hole)
    hat_ = w.empty("lhat")
    w.box("lh_brim", (1.7, 1.6, .1), (0, 0, 0), (20, 20, 25), .03, hat_)
    w.box("lh_top", (1.1, 1.0, 1.1), (0, 0, .55), (20, 20, 25), .05, hat_)
    w.box("lh_band", (1.12, 1.02, .2), (0, 0, .15), (190, 30, 40), .02, hat_)
    pigeon = w.empty("pigeon")
    w.box("pgb", (.9, .5, .5), (0, 0, 0), (150, 150, 165), .2, pigeon)
    w.box("pgh", (.4, .35, .4), (.5, 0, .3), (130, 130, 150), .15, pigeon)
    pw = [w.box(f"pgw{e}", (.6, .8, .08), (0, e * .55, .1), (120, 120, 140), .04, pigeon) for e in (-1, 1)]
    pizza_boxes = []
    for q in range(10):
        pb = w.box(f"pbox{q}", (2.0, 2.0, .3), (0, 0, -50), (235, 205, 150), .03)
        pt = w.text(f"pboxt{q}", "PIZZA", .32, (200, 40, 40), (0, 0, .14), pb, .01); pizza_boxes.append(pb)
    tables = []
    for q in range(3):
        t_ = w.empty(f"btab{q}")
        w.box(f"btt{q}", (3.2, 1.8, .15), (0, 0, 1.4), (250, 250, 250), .03, t_)
        w.box(f"btl{q}", (.2, .2, 1.3), (0, 0, .7), (90, 90, 100), .02, t_)
        for k in range(3):
            w.box(f"bowl{q}{k}", (.55, .55, .25), (-1 + k, 0, 1.6), [(255, 120, 120), (120, 200, 255), (255, 220, 90)][k], .1, t_)
        tables.append(t_)
    drops = []
    for q in range(40):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.18, segments=8, ring_count=6); dd = bpy.context.object
        dd.data.materials.append(w.mat((150, 220, 255), .05, emit=.4)); drops.append(dd)
    conf = []
    rnd = random.Random(5)
    for q in range(70):
        conf.append(w.box(f"conf{q}", (.18, .05, .28), (0, 0, -50), rnd.choice(w.HOUSE_COLS + [(255, 80, 120), (80, 200, 255)]), 0))
    dirt = [w.box(f"dirt{q}", (.2, .2, .2), (0, 0, -50), (110, 75, 40), .05) for q in range(14)]
    props = ([key, ball, duck, slice_, shovel, hole, hat_, pigeon, gameover] + plates + coins + pizza_boxes + tables + drops + conf + dirt + tophat)
    face_mat = tower["face"].data.materials[0]

    def hide_props():
        for o in props:
            o.hide_render = True
            for c in o.children_recursive: c.hide_render = True
    def show(o, loc=None, rot=None, scale=None):
        o.hide_render = False
        for c in o.children_recursive: c.hide_render = False
        if loc is not None: o.location = loc
        if rot is not None: o.rotation_euler = rot
        if scale is not None: o.scale = (scale, scale, scale)
    def confetti(T, center, h=12, spread=(8, 6)):
        for q, o in enumerate(conf):
            r = random.Random(q)
            x = center[0] + r.uniform(-spread[0], spread[0]); y = center[1] + r.uniform(-spread[1], spread[1])
            z = h - ((T * r.uniform(2, 4) + r.uniform(0, h)) % h)
            o.hide_render = False; o.location = (x, y, z); o.rotation_euler = (T * 3 + q, q, T * 2)
    hat_on = [False]
    cap_objs = [bpy.data.objects[n] for n in ("me_cap", "me_peak", "me_H")]
    def hide_all():
        for ch in C.values(): ch.pose(visible=False)
        hide_props()
    def put(name, loc, yaw=None, face="smile", arms="down", walk=0., t=0., head_yaw=0., jump=0., face_cam=False, z=.18):
        ch = C[name]
        if face_cam:
            dx, dy = cam.location.x - loc[0], cam.location.y - loc[1]
            yaw = math.degrees(math.atan2(dx, -dy))
        ch.pose((loc[0], loc[1], z), yaw if yaw is not None else 0, walk=walk, t=t, arms=arms, face=face, head_yaw=head_yaw, jump=jump)
        if name == "me":
            for o in tophat: o.hide_render = not hat_on[0]
            for o in cap_objs: o.hide_render = hat_on[0]
    def hand(name, side="R"):
        bpy.context.view_layer.update()
        h = C[name].handR if side == "R" else C[name].handL
        return tuple(h.matrix_world.translation)
    def head_top(name):
        bpy.context.view_layer.update()
        return tuple(C[name].head.matrix_world @ __import__("mathutils").Vector((0, 0, 1.3)))
    def face_to(x, y, tx, ty): return math.degrees(math.atan2(tx - x, -(ty - y)))
    def hit_of(seg, T):
        hits = seg["hits"]
        if not hits or T < hits[0] - .02: return -1, 0.
        k = max(i for i, h in enumerate(hits) if T >= h - .02)
        return k, max(0., 1 - (T - hits[k] + .02) / .18)
    def shake(e, a, T): return (e[0] + a * math.sin(T * 47), e[1], e[2] + a * math.cos(T * 53))
    def sky_day(): w.set_sky(env, (25, 130, 255), (160, 225, 255), (1, .95, .88), 5.0, 1.0); w.set_night(0)
    def sky_gold(): w.set_sky(env, (50, 110, 230), (255, 190, 130), (1, .8, .6), 4.5, 1.0); w.set_night(.3)
    def sky_night(): w.set_sky(env, (20, 20, 70), (90, 50, 130), (.6, .6, 1), 1.2, .5); w.set_night(1)
    def clock_glow(a):
        f = tower["face"]
        f.data.materials[0] = w.mat((255, 235, 140), .3, emit=6 * a, name=f"clockglow{round(a, 1)}") if a > .02 else face_mat
    def clock_hands(T):
        tower["minute"].rotation_euler = (0, T * 1.5, 0); tower["hour"].rotation_euler = (0, T * 1.5 / 12 + 1, 0)
    def traffic(T):
        for i, c in enumerate(w.MOVING_CARS):
            sp = 7 + i * 2; L = 160
            if i % 2:   # sube (+Y)
                c.location = (-2.0, (-20 + T * sp + i * 50) % L - 20, 0); c.rotation_euler = (0, 0, math.radians(180))
            else:       # baja (-Y)
                c.location = (2.0, 140 - ((T * sp + i * 60) % L), 0); c.rotation_euler = (0, 0, 0)
    def street_walkers(T, names, y0=12, spread=40, arms="down", face="smile", speed=2.4):
        lanes = (-7.6, 7.6, -7.0, 7.2, -8.2, 8.0, -6.8, 6.9)
        for i, nm in enumerate(names):
            y = y0 + (i * 9.3 + 6) % spread - (T * speed) % spread
            put(nm, (lanes[i % len(lanes)], y), 0, face=face, arms=arms, walk=1.0, t=T + i)

    TY = 145.0
    BX, BY = -13.2, 42.0   # escalones del banco
    n_frames = int(total * FPS)
    for fi in range(n_frames):
        if only is not None and fi not in only: continue
        path = os.path.join(fdir, f"f{fi:05d}.png")
        if os.path.exists(path) and not preview: continue
        T = fi / FPS
        seg = segs[0]
        for s in segs:
            if T >= s["start"] - .05: seg = s
        t = max(0., T - seg["start"]); dur = seg["dur"] + .2; u = min(1., t / dur)
        sc = seg["scene"]; k, hit = hit_of(seg, T)
        hide_all(); sky_day(); clock_glow(0); clock_hands(T); traffic(T)
        hat_on[0] = sc in ("mayor_me", "law1", "law2", "law3")

        if sc == "aerial":
            v = ease(u)
            w.look_at(cam, lerp((-40, -60, 90), (3, -4, 7), v), lerp((0, 70, 0), (0, 22, 5), v))
            street_walkers(T, NPC)
        elif sc == "mayor_key":
            w.look_at(cam, lerp((-3, 36, 4.5), (-6, 39, 5.2), ease(u)), (BX, BY, 6.0))
            put("mayor", (BX, BY), face_cam=True, face="laugh", arms="hold_up", t=T, z=1.3)
            hx, hy, hz = hand("mayor"); show(key, (hx, hy, hz + 1.0), (0, 0, T * 2.5))
        elif sc == "search":
            w.look_at(cam, lerp((1, 2, 2.2), (1, 6, 2.8), ease(u)), (0, 20, 5))
            for i, nm in enumerate(NPC[:6]):
                x = [-7.5, 7.4, -3.2, 3.6, -8, 7.8][i]; y = 11 + i * 3.5
                put(nm, (x, y), face_cam=True, face="flat", arms="shade", t=T, head_yaw=50 * math.sin(T * 1.6 + i))
        elif sc == "dig":
            dx, dy = -12.2, -9.5
            w.look_at(cam, lerp((-5.5, -16, 5.0), (-6.2, -15.2, 4.6), ease(u)), (dx, dy, 1.8))
            put("n3", (dx - .9, dy + 1.6), face_to(dx - .9, dy + 1.6, dx, dy), face="angry", arms="dig", t=T)
            hl, hr = hand("n3", "L"), hand("n3", "R")
            show(shovel, ((hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2 - .4), (math.radians(25), 0, 0))
            show(hole, (dx, dy, .05))
            for q, o in enumerate(dirt):
                ph = ((T * 1.6 + q * .13) % 1)
                o.hide_render = False
                o.location = (dx + .8 + ph * 2.0 + .3 * math.sin(q), dy + .4 * math.cos(q * 2), .2 + 3 * ph - 3.4 * ph * ph)
            put("n1", (dx + 2.6, dy + 2.4), face_to(dx + 2.6, dy + 2.4, dx, dy), face="shock", arms="shade", t=T)
        elif sc == "tree":
            tx, ty = 10.8, 6.5
            w.look_at(cam, lerp((1.5, 12.5, 4), (2.5, 11.5, 5.5), ease(u)), (tx, ty, 5))
            zc = 1.0 + 3.2 * ease(u)
            put("n4", (tx - .75, ty + .2), -90, face="yell", arms="climb", t=T, z=zc)
            put("n5", (tx - 2.6, ty - 2.5), face_to(tx - 2.6, ty - 2.5, tx, ty), face="shock", arms="shade", t=T)
        elif sc == "hat":
            gx, gy = 8.0, 7.0
            w.look_at(cam, (2.8, 12.5, 4.6), (gx, gy, 4.9))
            lift = ease(min(1, u / .45))
            put("hatguy", (gx, gy), face_cam=True, face="shock" if u > .45 else "flat", arms="lift_hat" if lift > .05 else "down", t=T)
            ht = head_top("hatguy")
            if lift < .05: show(hat_, (ht[0], ht[1], ht[2] - .1))
            else:
                hx, hy, hz = hand("hatguy"); show(hat_, (hx, hy, hz + .3))
            if u > .45:
                v = (u - .45) / .55
                show(pigeon, (ht[0] - 1.5 * v, ht[1] + 2 * v, ht[2] + .3 + 4 * v), (0, 0, math.radians(120)))
                for e, o in zip((-1, 1), pw): o.rotation_euler = (e * .8 * math.sin(T * 30), 0, 0)
        elif sc == "pool":
            px, py = 18, 44
            w.look_at(cam, lerp((25, 30, 8), (24, 31.5, 7), ease(u)), (16.5, 41, 2.2))
            put("me", (15, 38.8), face_to(15, 38.8, px + 1.5, py + .5) if u < .55 else face_to(15, 38.8, cam.location.x, cam.location.y),
                face="shock" if u > .55 else "smile", t=T,
                arms="shade" if u < .55 else "up", head_yaw=0)
            surprised = u > .55
            jz = abs(math.sin(T * 10)) * .8 if surprised else 0
            show(duck, (px + 1.5 + math.sin(T) * .5, py + .5, .45 + jz), (0, 0, T * (6 if surprised else 1)))
            excl.hide_render = not surprised
        elif sc in ("court", "court_b"):
            cx, cy = 19, 22
            hx, hy, hz = cx, cy + 9.2, 6.2
            sx, sy = cx - 1, cy + 1
            if sc == "court":
                w.look_at(cam, (cx + 6, cy - 8, 6.5), (cx - 1, cy + 5, 4))
                v = min(1, max(0, (u - .25) / .45))
                put("me", (sx, sy), face_to(sx, sy, hx, hy), face="laugh" if v >= 1 else "smile",
                    arms="up" if 0 < v < .3 or v >= 1 else "out", t=T, jump=1.0 * math.sin(min(1, v * 3) * math.pi) if v < .34 else 0)
                if v <= 0: hx2, hy2, hz2 = hand("me"); show(ball, (hx2, hy2, hz2 + .4))
                elif v < 1:
                    show(ball, (sx + (hx - sx) * v, sy + (hy - sy) * v, 6 + (hz - 6) * v + 6 * math.sin(v * math.pi)))
                else:
                    show(ball, (hx, hy, max(.6, hz - (u - .7) * 25))); confetti(T, (cx, cy + 4), 9)
            else:
                w.look_at(cam, (sx + 2, sy - 5.5, 4.6), (sx, sy, 5.2))
                put("me", (sx, sy), face_cam=True, face="sad", arms="shrug", t=T)
                show(ball, (sx - 2.5, sy + 2 + u, .6))
        elif sc == "pizza":
            tx, ty = -9.0, 13.5
            w.look_at(cam, lerp((-3.5, 7.5, 4.8), (-4.3, 8.5, 4.5), ease(u)), (tx + .2, ty + 1, 3.6))
            put("me", (tx + .3, ty + 1.7), face_to(tx + .3, ty + 1.7, tx + 1.5, ty - 2), face="laugh" if int(T * 3) % 2 else "smile",
                arms="eat", t=T)
            hx, hy, hz = hand("me"); show(slice_, (hx, hy, hz + .2), (math.radians(80), 0, T))
            n_pl = 1 + min(10, int(u * 12))
            for q in range(n_pl):
                show(plates[q], (tx + .3, ty - .2, 1.45 + q * .07))
        elif sc == "arcade":
            ax, ay = -9.4, 24.6
            w.look_at(cam, lerp((-4.8, 15.0, 6.0), (-5.4, 16.2, 5.4), ease(u)), (ax + .9, ay + .3, 3.0))
            lost = u > .6
            put("me", (ax + 1.9, ay), -90, face="sad" if lost else "laugh", arms="shrug" if lost else "dig", t=T * 2)
            if not lost:
                for q, o in enumerate(coins):
                    ph = (T * 1.5 + q * .1) % 1
                    show(o, (ax + 1.6 - 1.0 * ph, ay + .2 * math.sin(q), 3.0 + 1.0 * math.sin(ph * math.pi)), (0, T * 5 + q, math.radians(90)))
            else:
                show(gameover, (ax + .62, ay, 2.35), (math.radians(90), 0, math.radians(90)))
                for q, o in enumerate(coins[:3]): show(o, (ax + 1.9 + .5 * q, ay - 1, .2), (0, 0, 0))
        elif sc == "bank":
            w.look_at(cam, lerp((-3, 37, 5), (-8.5, 40.5, 5.5), ease(u)), (BX, BY, 5.6))
            put("gran", (BX, BY), face_cam=True, face="smile", t=T, z=1.3)
            bpy.context.view_layer.update()
            g = C["gran"].torso.matrix_world.translation
            yaw = C["gran"].root.rotation_euler[2]
            show(key, (g.x + .62 * math.sin(yaw), g.y - .62 * math.cos(yaw), g.z + .3), (0, 0, yaw))
            if u > .5: put("me", (-6.5, 45), face_to(-6.5, 45, BX, BY), face="shock", t=T)
        elif sc in ("bank_huss", "bank_b"):
            put("gran", (BX, BY), face_to(BX, BY, -11.6, 44.6), face="shock" if (sc == "bank_huss" and k >= 0) else ("laugh" if sc == "bank_b" else "smile"),
                arms="hold_up" if sc == "bank_b" else "down", t=T, z=1.3)
            if sc == "bank_huss":
                run = min(1, t / max(.1, seg["hits"][0] - seg["start"] - .1)) if seg["hits"] else 1
                x = -5.5 + (-11.6 + 5.5) * ease(run); y = 46 - 1.4 * ease(run)
                z = .18 + max(0, min(.75, (-x - 11.6 + .75)))
                w.look_at(cam, shake(lerp((-3, 38.5, 5), (-5, 39.5, 5.5), ease(u)), .15 * hit, T), (-11.5, 43.5, 5.3))
                put("me", (x, y), face_to(x, y, BX, BY) if run >= 1 else face_to(x, y, -11.6, 44.6),
                    face="yell" if hit > .2 else "smile", arms="out" if hit > .1 else ("down"), walk=1.4 if run < 1 else 0, t=T * 1.6, z=z)
                bpy.context.view_layer.update()
                g = C["gran"].torso.matrix_world.translation; yaw = C["gran"].root.rotation_euler[2]
                show(key, (g.x + .62 * math.sin(yaw), g.y - .62 * math.cos(yaw), g.z + .3), (0, 0, yaw))
            else:
                w.look_at(cam, (-6.8, 47.5, 5.8), (-12.4, 41.5, 5.2))
                put("me", (-11.4, 39.6), face_to(-11.4, 39.6, BX, BY), face="sad", t=T, z=.6)
                hx, hy, hz = hand("gran"); show(key, (hx, hy, hz + 1.0), (0, 0, math.radians(90)))
                if u > .55:
                    # casita de la abuela al fondo con la puerta abriéndose
                    pass
        elif sc == "glow":
            clock_glow(ease(u)); sky_gold()
            v = ease(u)
            w.look_at(cam, lerp((2, 60, 5), (3, 108, 14), v), (0, TY, 18))
            put("me", (2, 70 + 40 * v), 180, face="shock", walk=1.4, t=T * 1.5)
        elif sc == "climb":
            clock_glow(1); sky_gold()
            z = 1 + 19 * ease(u)
            w.look_at(cam, (5, TY - 12, z - 2), (0, TY - 2.6, z + 2.5))
            put("me", (0, TY - 3.1), 180, face="yell", arms="climb", t=T, z=z)
        elif sc == "below":
            clock_glow(1); sky_gold()
            w.look_at(cam, (0, TY - 4, 31), (0, TY - 40, 0))
            for i, nm in enumerate(NPC):
                x = -6 + (i % 4) * 4; y = TY - 24 - (i // 4) * 4
                put(nm, (x, y), face_to(x, y, 0, TY), face="shock", arms="shade" if i % 2 else "up", t=T + i,
                    jump=abs(math.sin(T * 4 + i)) * .4)
            put("gran", (0, TY - 20), face_to(0, TY - 20, 0, TY), face="laugh", arms="wave", t=T)
        elif sc == "top":
            clock_glow(1); sky_gold()
            ang = math.radians(-150 + 70 * ease(u))
            r = 16 if k < 0 else 12
            eye = (r * math.sin(ang), TY + r * math.cos(ang), 30)
            w.look_at(cam, shake(eye, .3 * hit, T), (0, TY - 3.0, 26))
            grabbed = k >= 0 or u > .45
            put("me", (0, TY - 3.0), face_cam=True, face="yell" if hit > .2 else ("laugh" if grabbed else "smile"),
                arms="hold_up" if grabbed else "reach", t=T, z=23)
            hx, hy, hz = hand("me")
            if grabbed: show(key, (hx, hy, hz + 1.0), (0, 0, T * 2))
            else: show(key, (0, TY - 3.0, 23 + 7.6 + .2 * math.sin(T * 3)), (0, 0, T * 2.5))
        elif sc == "mayor_me":
            w.look_at(cam, lerp((-2, 34, 4), (-5, 38, 5), ease(u)), (BX, BY, 5.6))
            hat_on[0] = u > .15
            put("me", (BX, BY), face_cam=True, face="laugh", arms="up", t=T, z=1.3, jump=abs(math.sin(T * 5)) * .5)
            if hat_on[0]:
                s_ = min(1, (u - .15) * 6)
                for o in tophat: o.scale = (s_, s_, s_)
            for i, nm in enumerate(NPC[:6]):
                x = -9.5 + (i % 3) * 1.8; y = 45 + (i // 3) * 2.6
                put(nm, (x, y), face_to(x, y, BX, BY), face="laugh", arms="up", t=T + i, jump=abs(math.sin(T * 5 + i)) * .5)
            confetti(T, (BX - 1, BY + 6), 12)
        elif sc == "law1":
            for o in tophat: o.scale = (1, 1, 1)
            w.look_at(cam, shake((0, 1.5, 7.5), .2 * hit, T), (0, 15, 2.5))
            for q, tb in enumerate(tables): show(tb, (-4 + q * 4, 12 + (q % 2) * 2, .18))
            for i, nm in enumerate(NPC):
                q = i % 3; side = -1 if i < 3 else 1
                x = -4 + q * 4 + (.0 if i < 6 else 1.2); y = 12 + (q % 2) * 2 + side * 1.6
                if i >= 6: continue
                put(nm, (x, y), face_to(x, y, x, 12 + (q % 2) * 2), face="yell" if hit > .2 else "smile",
                    arms="up" if hit > .1 else "eat", t=T + i, jump=.5 * hit)
            put("me", (5.2, 9.5), face_cam=True, face="yell" if hit > .2 else "laugh", arms="up", t=T, jump=.6 * hit)
        elif sc == "law2":
            for o in tophat: o.scale = (1, 1, 1)
            w.look_at(cam, lerp((4.5, 2, 8), (3.5, 4, 7), ease(u)), (-3, 16, 3))
            for q, pb in enumerate(pizza_boxes):
                r = random.Random(q)
                x = r.uniform(-8, 4); y = r.uniform(10, 22)
                x = r.uniform(-9, 5); y = r.uniform(8, 18); zz = 11 - ((T * r.uniform(4, 6) + r.uniform(0, 9)) % 9)
                show(pb, (x, y, zz), (r.uniform(-.3, .3), r.uniform(-.3, .3), T + q))
            for i, nm in enumerate(NPC[:6]):
                x = -7 + (i % 3) * 2.6; y = 12 + (i // 3) * 3.5
                put(nm, (x, y), face_cam=True, face="laugh", arms="up", t=T + i, jump=abs(math.sin(T * 4 + i)) * .5)
            put("me", (-2, 9.5), face_cam=True, face="laugh", arms="eat", t=T)
            hx, hy, hz = hand("me"); show(slice_, (hx, hy, hz + .2), (math.radians(80), 0, T))
        elif sc == "law3":
            for o in tophat: o.scale = (1, 1, 1)
            px, py = 18, 44
            w.look_at(cam, lerp((10, 30, 9.5), (11, 31.5, 8.5), ease(u)), (px, py, 1.5))
            jumpu = min(1, max(0, (u - .3) / .3))
            if jumpu <= 0:
                put("gran", (16, 38.7), face_cam=True, face="laugh", arms="up", t=T, jump=abs(math.sin(T * 6)) * .6)
            elif jumpu < 1:
                gx = 16 + 2 * jumpu; gy = 38.7 + 5 * jumpu
                put("gran", (gx, gy), face_cam=True, face="yell", arms="cannonball", t=T, z=.4 + 5 * math.sin(jumpu * math.pi) - 1.5 * jumpu)
            else:
                sp = (u - .6) / .4
                for q, dd in enumerate(drops):
                    a = q / len(drops) * 6.283
                    r = 1 + 4 * sp
                    show(dd, (18 + r * math.cos(a), 43.7 + r * math.sin(a), .4 + 4 * sp * (1 - sp) * (1 + (q % 3) * .5)))
                put("gran", (18, 43.7), face_cam=True, face="laugh", arms="up", t=T, z=-1.2 + .8 * min(1, sp * 2))
            for i, nm in enumerate(NPC[:4]):
                x = [24.8, 25, 13, 20][i]; y = [41, 46, 49.6, 49.6][i]
                put(nm, (x, y), face_cam=True, face="laugh" if jumpu < 1 else "shock", arms="up", t=T + i, jump=abs(math.sin(T * 5 + i)) * .6)
            put("me", (11, 40), face_cam=True, face="laugh", arms="wave", t=T)
            show(duck, (px - 3 + math.sin(T) * .5, py + 2, .45), (0, 0, T))
            excl.hide_render = True
        elif sc == "end":
            sky_night()
            w.look_at(cam, shake((0, 3, 4.6), .2 * hit, T), (0, 9, 5.8))
            put("mayor", (0, 9), face_cam=True, face="yell" if hit > .2 else "flat", arms="out" if hit > .1 else "down", t=T)
            for i, nm in enumerate(NPC[:4]):
                x = [-5, -3, 3, 5][i]
                put(nm, (x, 14), face_cam=True, face="shock" if k >= 0 else "smile", arms="up" if hit > .1 else "down", t=T + i)

        env["scene"].render.filepath = path
        bpy.ops.render.render(write_still=True)
        if fi % 24 == 0: print(f"frame {fi}/{n_frames}", flush=True)

if __name__ == "__main__":
    hc.SCRIPT = SCRIPT
    mode = sys.argv[1]
    if mode == "prep": hc.prep(sys.argv[sys.argv.index("--voice") + 1])
    elif mode == "render": render()
    elif mode == "encode": hc.encode()
