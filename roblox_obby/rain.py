#!/usr/bin/env python3
"""Historia 3D: IT RAINS SOMETHING DIFFERENT EVERY DAY.

  python3 rain.py prep --voice VOZ.onnx
  python3 rain.py render        (reanudable; HC_PREVIEW=1 vista previa; HC_ONLY=escenas)
  python3 rain.py encode
"""
import json, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import huss_counter as hc

hc.WORK = os.environ.get("HC_WORK", "/tmp/claude-0/-home-user-videos-iaa/ff2cc793-9d09-5acb-b247-6c15a06ec93f/scratchpad/rain")
hc.OUT = os.path.join(HERE, "rain.mp4")
hc.FPS = 20
FPS, RES = hc.FPS, hc.RES
SAMPLES = 7

SCRIPT = [
    ("In this town, it rains something different every day.", "aerial", None),
    ("On Monday, it rained pizza. Everybody brought a plate.", "pizza", None),
    ("One guy tried to catch them with his mouth.", "pizza_b", None),
    ("On Tuesday, it rained basketballs. I finally made a dunk.", "balls", None),
    ("On Wednesday, it rained rubber ducks. The pool turned yellow.", "ducks", None),
    ("On Thursday, it rained gold coins. Grandma used her umbrella... upside down.", "coins", None),
    ("The bank had to close. Everybody was already rich.", "coins_b", None),
    ("On Friday, it rained cats and dogs. Literally.", "pets", None),
    ("I caught a cat. I named him Huss.", "pets_b", None),
    ("Then the weather man said: on Saturday... it will rain [HUSS]", "weather", None),
    ("Nobody knew what that meant.", "shrug", None),
    ("Grandma bought a helmet. Just in case.", "helmet", None),
    ("On Saturday morning, the sky turned purple.", "purple", None),
    ("And from every cloud, we heard:", "sky_huss", "crowd", 6),
    ("Everybody ran inside. Except me.", "run_in", None),
    ("The weather man hid behind his own map.", "hide", None),
    ("I climbed to the top of the clock tower, looked up at the sky... and said:", "answer", "solo", 6),
    ("The clouds stopped. They smiled. And they said: finally! Someone answered!", "smile", None),
    ("Now every Saturday, I talk to the sky.", "talk", None),
    ("We talk about everything. Football. Pizza. Grandma's helmet.", "talk_b", None),
    ("Honestly? Best friend I ever had.", "talk", None),
    ("And it rains whatever I want.", "want", None),
    ("Today, I asked for more pizza.", "end", None),
]

def ease(u): u = max(0., min(1., u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return tuple(x + (y - x) * u for x, y in zip(a, b))

def render():
    import bpy
    from mathutils import Vector
    import world3d as w
    tl = json.load(open(os.path.join(hc.WORK, "timeline.json")))
    segs, total = tl["segs"], tl["total"]
    preview = os.environ.get("HC_PREVIEW")
    fdir = os.path.join(hc.WORK, "preview" if preview else "frames"); os.makedirs(fdir, exist_ok=True)
    only = set(int((s["start"] + (s["dur"] + .2) * float(os.environ.get("HC_AT", ".6"))) * FPS) for s in segs
               if not os.environ.get("HC_ONLY") or s["scene"] in os.environ["HC_ONLY"].split(",")) if preview else None

    w.reset(); env = w.setup_scene((270, 480) if preview else RES, 4 if preview else SAMPLES); tower = w.build_city()
    cam = env["cam"]
    C = {}
    C["me"] = w.Char("me", (40, 90, 210), (40, 90, 210), hat="huss", jersey="HUSS", counter=False)
    C["gran"] = w.Char("gran", (175, 95, 165), (120, 70, 120), bun=True, glasses=True, counter=False)
    C["wman"] = w.Char("wman", (60, 70, 160), (40, 40, 60), hair=(230, 190, 80), counter=False)
    pal = [((235, 130, 60), (40, 50, 90), (35, 25, 20)), ((60, 190, 180), (50, 60, 100), (120, 70, 40)),
           ((150, 90, 220), (40, 40, 60), (20, 20, 20)), ((120, 200, 90), (70, 50, 40), (200, 60, 40)),
           ((250, 210, 70), (60, 60, 140), (240, 200, 120)), ((230, 80, 110), (40, 40, 50), (60, 40, 20)),
           ((255, 150, 40), (30, 40, 80), (90, 60, 30)), ((90, 160, 250), (240, 120, 60), (140, 90, 40))]
    NPC = []
    for i, (t_, l_, h_) in enumerate(pal):
        n = f"n{i}"; C[n] = w.Char(n, t_, l_, hair=h_, counter=False, scale=.75 if i == 7 else 1.0); NPC.append(n)

    GOLD = (255, 200, 50)
    rnd = random.Random(7)
    # ---- objetos que llueven (pools)
    def pool_of(n, make):
        return [make(q) for q in range(n)]
    def mk_slice(q):
        e = w.empty(f"sl{q}")
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.75, depth=.12); o = bpy.context.object; o.parent = e
        o.data.materials.append(w.mat((240, 185, 80), .6))
        for k in range(2):
            w.box(f"pep{q}{k}", (.22, .22, .06), (-.15 + k * .3, .05 * k, .07), (200, 40, 40), .05, e)
        return e
    def mk_ball(q):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.55, segments=16, ring_count=8); o = bpy.context.object
        o.data.materials.append(w.mat((240, 120, 40), .6)); return o
    def mk_duck(q):
        e = w.empty(f"dk{q}")
        w.box(f"dkb{q}", (.9, .7, .6), (0, 0, .3), (255, 215, 40), .25, e)
        w.box(f"dkh{q}", (.5, .5, .5), (.35, 0, .8), (255, 215, 40), .2, e)
        w.box(f"dkk{q}", (.3, .25, .12), (.65, 0, .75), (255, 140, 30), .04, e)
        return e
    def mk_coin(q):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=.32, depth=.08, rotation=(math.radians(90), 0, 0)); o = bpy.context.object
        o.data.materials.append(w.mat(GOLD, .2, emit=1.2)); return o
    def mk_pet(q):
        e = w.empty(f"pet{q}")
        cat = q % 2 == 0
        col = [(240, 160, 60), (90, 90, 95), (250, 250, 245), (150, 100, 60)][q % 4]
        w.box(f"pb{q}", (1.2, .7, .6), (0, 0, .5), col, .15, e)
        w.box(f"ph{q}", (.6, .6, .55), (.75, 0, .9), col, .12, e)
        if cat:
            for s_ in (-1, 1):
                bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.15, depth=.3, location=(.75, s_ * .18, 1.3)); o = bpy.context.object
                o.parent = e; o.data.materials.append(w.mat(col, .6))
        else:
            for s_ in (-1, 1): w.box(f"pe{q}{s_}", (.18, .1, .4), (.7, s_ * .33, .8), (110, 70, 40), .05, e)
        for s_ in (-1, 1): w.box(f"pey{q}{s_}", (.08, .05, .1), (1.06, s_ * .14, .98), (20, 20, 20), .02, e)
        return e
    slices = pool_of(26, mk_slice); balls = pool_of(22, mk_ball); ducks = pool_of(40, mk_duck)
    coins = pool_of(40, mk_coin); pets = pool_of(16, mk_pet)
    plates = []
    for q in range(6):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.5, depth=.06); p = bpy.context.object
        p.data.materials.append(w.mat((250, 250, 250), .3)); plates.append(p)
    umbrella = w.empty("umb")
    w.box("umbp", (.1, .1, 2.2), (0, 0, -1.1), (90, 60, 40), .02, umbrella)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=1.8, depth=.9, location=(0, 0, .45), rotation=(math.radians(180), 0, 0))
    o = bpy.context.object; o.parent = umbrella; o.data.materials.append(w.mat((90, 170, 255), .5))
    coinpile = w.empty("coinpile")
    for q in range(12):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.3, depth=.08, location=(rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), .45 + q * .03))
        c_ = bpy.context.object; c_.parent = coinpile; c_.data.materials.append(w.mat(GOLD, .2, emit=1.2))
    board = w.empty("board")
    w.box("bdf", (4.4, .2, 2.8), (0, 0, 3.6), (25, 30, 45), .05, board)
    w.box("bdl", (.15, .15, 2.4), (-1.6, 0, 1.2), (60, 60, 70), .02, board)
    w.box("bdr", (.15, .15, 2.4), (1.6, 0, 1.2), (60, 60, 70), .02, board)
    days = [("MON", "PIZZA"), ("TUE", "BALLS"), ("WED", "DUCKS"), ("THU", "COINS"), ("FRI", "PETS"), ("SAT", "HUSS?")]
    for q, (dd, ww) in enumerate(days):
        tt = w.text(f"bdt{q}", f"{dd}  {ww}", .32, (255, 90, 90) if dd == "SAT" else (255, 230, 120), (0, -.12, 4.6 - q * .36), board, .01, emit=2.0)
        tt.rotation_euler = (math.radians(90), 0, 0)
    pointer = w.box("pointer", (.08, .08, 1.6), (0, 0, 0), (240, 240, 240), .02)
    # nube parlante
    tcloud = w.empty("tcloud")
    for q, (dx, dz, r) in enumerate([(0, 0, 4.2), (-4, -.6, 3.2), (4, -.4, 3.4), (-2, 1.8, 3.0), (2.2, 1.6, 3.2)]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=18, ring_count=9, location=(dx, 0, dz)); o = bpy.context.object
        bpy.ops.object.shade_smooth(); o.parent = tcloud; o.scale[1] = .75
        o.data.materials.append(w.mat((235, 225, 255), .9, emit=.4, name="tcloudm"))
    c_eyes = [w.box(f"tce{s_}", (.6, .3, 1.0), (s_ * 1.3, -3.25, .8), (40, 30, 70), .1, tcloud) for s_ in (-1, 1)]
    c_mouth = w.box("tcm", (1.8, .3, .4), (0, -3.25, -.8), (40, 30, 70), .1, tcloud)
    conf = [w.box(f"conf{q}", (.18, .05, .28), (0, 0, -50), rnd.choice(w.HOUSE_COLS + [(255, 80, 120), (80, 200, 255)]), 0) for q in range(50)]
    helmet = w.box("helmet", (1.6, 1.5, .7), (0, 0, 0), (255, 210, 40), .25)
    closed = w.empty("closed")
    w.box("clb", (4.0, .2, 1.4), (0, 0, 0), (220, 40, 40), .1, closed)
    ct = w.text("clt", "CLOSED", .8, (255, 255, 255), (0, -.12, 0), closed, .02, emit=1.5); ct.rotation_euler = (math.radians(90), 0, 0)
    props = [helmet, closed] + slices + balls + ducks + coins + pets + plates + [umbrella, coinpile, board, pointer, tcloud] + conf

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
    def rain(pool, T, center, spread, h=14, speed=(5, 8), floor=.3, spin=True, n=None, seed=0):
        for q, o in enumerate(pool[:n] if n else pool):
            r = random.Random(q + seed)
            x = center[0] + r.uniform(-spread[0], spread[0]); y = center[1] + r.uniform(-spread[1], spread[1])
            z = h - ((T * r.uniform(*speed) + r.uniform(0, h)) % h)
            show(o, (x, y, max(floor, z)), (T * 2 + q, q * .7, T * 1.5 + q) if spin else (0, 0, q))
    def settle(pool, center, spread, z, n, seed=3):
        for q, o in enumerate(pool[:n]):
            r = random.Random(q + seed)
            show(o, (center[0] + r.uniform(-spread[0], spread[0]), center[1] + r.uniform(-spread[1], spread[1]), z), (0, 0, r.uniform(0, 6)))
    def confetti(T, center, h=12, spread=(8, 6)):
        for q, o in enumerate(conf):
            r = random.Random(q)
            o.hide_render = False
            o.location = (center[0] + r.uniform(-spread[0], spread[0]), center[1] + r.uniform(-spread[1], spread[1]),
                          h - ((T * r.uniform(2, 4) + r.uniform(0, h)) % h))
            o.rotation_euler = (T * 3 + q, q, T * 2)
    def hide_all():
        for ch in C.values(): ch.pose(visible=False)
        hide_props()
    def put(name, loc, yaw=None, face="smile", arms="down", walk=0., t=0., head_yaw=0., jump=0., face_cam=False, z=.18):
        ch = C[name]
        if face_cam:
            dx, dy = cam.location.x - loc[0], cam.location.y - loc[1]
            yaw = math.degrees(math.atan2(dx, -dy))
        ch.pose((loc[0], loc[1], z), yaw if yaw is not None else 0, walk=walk, t=t, arms=arms, face=face, head_yaw=head_yaw, jump=jump)
    def hand(name, side="R"):
        bpy.context.view_layer.update()
        h = C[name].handR if side == "R" else C[name].handL
        return tuple(h.matrix_world.translation)
    def face_to(x, y, tx, ty): return math.degrees(math.atan2(tx - x, -(ty - y)))
    def hit_of(seg, T):
        hits = seg["hits"]
        if not hits or T < hits[0] - .02: return -1, 0.
        k = max(i for i, h in enumerate(hits) if T >= h - .02)
        return k, max(0., 1 - (T - hits[k] + .02) / .18)
    def shake(e, a, T): return (e[0] + a * math.sin(T * 47), e[1], e[2] + a * math.cos(T * 53))
    def sky_day(): w.set_sky(env, (25, 130, 255), (160, 225, 255), (1, .95, .88), 5.0, 1.0); w.set_night(0)
    def sky_cloudy(): w.set_sky(env, (110, 130, 170), (190, 200, 220), (.9, .9, 1), 3.0, .9); w.set_night(0)
    def sky_purple(k=1.):
        w.set_sky(env, lerp((25, 130, 255), (90, 40, 170), k), lerp((160, 225, 255), (230, 120, 220), k),
                  lerp((1, .95, .88), (.9, .6, 1), k), 5 - 2.5 * k, 1 - .3 * k); w.set_night(.6 * k)
    def traffic(T):
        for i, c in enumerate(w.MOVING_CARS):
            sp = 7 + i * 2; L = 160
            if i % 2: c.location = (-2.0, (-20 + T * sp + i * 50) % L - 20, 0); c.rotation_euler = (0, 0, math.radians(180))
            else: c.location = (2.0, 140 - ((T * sp + i * 60) % L), 0); c.rotation_euler = (0, 0, 0)
    def park_cars(away=False):
        for i, c in enumerate(w.MOVING_CARS): c.location = (200 + i * 10, 0, 0)

    TY = 145.0
    BX, BY = -13.2, 42.0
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
        hide_all(); sky_day(); traffic(T)
        tower["minute"].rotation_euler = (0, T * 1.5, 0)

        if sc == "aerial":
            v = ease(u)
            w.look_at(cam, lerp((-40, -60, 90), (3, -4, 9), v), lerp((0, 70, 0), (0, 22, 5), v))
            mix = [slices, balls, ducks, coins]
            for q in range(10):
                pool = mix[q % 4]
                r = random.Random(q)
                o = pool[q // 4]
                show(o, (r.uniform(-12, 12), r.uniform(5, 45), 30 - ((T * 6 + r.uniform(0, 30)) % 30)), (T * 2 + q, q, T))
        elif sc == "pizza":
            w.look_at(cam, lerp((2, 2, 4), (2, 4, 4.5), ease(u)), (-1, 16, 5))
            for i, nm in enumerate(NPC[:6]):
                x = [-7.4, 7.4, -3.5, 3.6, -6.5, 6.8][i]; y = 10 + i * 2.8
                put(nm, (x, y), face_cam=True, face="laugh", arms="hold_up", t=T + i)
                hx, hy, hz = hand(nm); show(plates[i], (hx, hy, hz + .1))
            rain(slices, T, (0, 16), (9, 8), 16, (4, 6), seed=1)
        elif sc == "pizza_b":
            gx, gy = 2.5, 11
            w.look_at(cam, (5.5, 6, 4.2), (gx, gy, 5))
            put("n4", (gx, gy), face_cam=True, face="laugh", arms="out", t=T, jump=abs(math.sin(T * 3)) * .3)
            bpy.context.view_layer.update()
            mouth = C["n4"].head.matrix_world @ Vector((0, -.7, .4))
            v = (T * .9) % 1
            show(slices[0], (mouth.x, mouth.y, mouth.z + 6 * (1 - v)), (math.radians(90), 0, T * 3))
            rain(slices[1:], T, (0, 18), (8, 7), 14, (4, 6), seed=1)
        elif sc == "balls":
            cx, cy = 19, 22
            hx, hy = cx, cy + 9.2
            w.look_at(cam, (cx + 6, cy - 7, 5.5), (cx, cy + 5, 4.5))
            rain(balls, T, (cx, cy + 2), (6, 8), 14, (5, 8), floor=.55, seed=2)
            v = min(1, max(0, (u - .35) / .35))
            # mate: salta hacia la canasta y se cuelga
            mx = cx + (hx - cx) * ease(v) * .85; my = cy + 3 + (hy - .9 - cy - 3) * ease(v)
            jz = .18 + 3.6 * math.sin(min(1, v) * math.pi / 2) if v > 0 else .18
            put("me", (mx, my), face_to(mx, my, hx, hy + 2) if v < 1 else face_to(mx, my, cam.location.x, cam.location.y),
                face="yell" if 0 < v < 1 else "laugh", arms="up", t=T, z=jz, walk=1.2 if v == 0 else 0)
            if u > .7: confetti(T, (cx, cy + 6), 10)
        elif sc == "ducks":
            px, py = 18, 44
            w.look_at(cam, lerp((27, 37, 10), (26, 38, 9), ease(u)), (px - 1, py, .8))
            fill = ease(min(1, u / .7))
            settle(ducks, (px, py), (5.2, 3.6), .45, int(10 + 30 * fill))
            rain(ducks[30:], T, (px, py), (5, 3.5), 12, (5, 7), floor=.45, seed=4)
            put("me", (13.5, 38.6), face_cam=True, face="laugh" if u > .5 else "shock", arms="up", t=T)
            put("n2", (24.6, 47.5), face_to(24.6, 47.5, px, py), face="shock", arms="shade", t=T)
        elif sc == "coins":
            w.look_at(cam, lerp((-4, 35, 5), (-6, 37.5, 5.2), ease(u)), (BX, BY, 5.5))
            put("gran", (BX, BY), face_cam=True, face="laugh", arms="hold_up", t=T, z=1.3)
            hx, hy, hz = hand("gran")
            show(umbrella, (hx, hy, hz + 2.2), (0, 0, T))
            show(coinpile, (hx, hy, hz + 2.2 + .1 - .45), None)
            rain(coins, T, (BX + 3, BY), (5, 5), 14, (5, 8), floor=.6, seed=5)
            for i, nm in enumerate(NPC[:3]):
                x = -8.5 + i * 1.6; y = 45 + i * 1.2
                put(nm, (x, y), face_to(x, y, BX, BY), face="laugh", arms="hold_up", t=T + i)
        elif sc == "coins_b":
            w.look_at(cam, lerp((-3, 36, 5), (-5, 38, 5.2), ease(u)), (BX, BY, 5))
            show(closed, (BX + 1.8, BY, 6.2), (0, 0, math.radians(90)))
            settle(coins, (BX + 5, BY), (4, 5), .25, 40)
            for i, nm in enumerate(NPC[:5]):
                x = -10.5 + (i % 3) * 1.6; y = 44.5 + (i // 3) * 2.6
                put(nm, (x, y), face_cam=True, face="laugh", arms="up", t=T + i, jump=abs(math.sin(T * 5 + i)) * .6)
        elif sc == "pets_b":
            w.look_at(cam, (1.2, 5.2, 4.8), (.4, 9, 5.2))
            put("me", (.4, 9), face_cam=True, face="laugh", arms="hold_up", t=T)
            hx, hy, hz = hand("me"); show(pets[0], (hx - .6, hy, hz + .2), (0, 0, math.radians(-90)))
            rain(pets[1:], T, (0, 18), (8, 6), 14, (3, 5), floor=.18, seed=6)
        elif sc == "pets":
            w.look_at(cam, lerp((1, 0, 4.5), (1, 3, 4.5), ease(u)), (0, 18, 4))
            rain(pets, T, (0, 16), (8, 7), 14, (4, 6), floor=.18, seed=6)
            for i, nm in enumerate(NPC[:5]):
                x = [-6, 6, -3, 3, 0][i]; y = 12 + (T * 4 + i * 5) % 12
                put(nm, (x, 26 - (y - 12)), 0, face="shock", arms="panic", walk=1.7, t=T * 1.8 + i)
            put("me", (2, 9), face_cam=True, face="laugh", arms="hold_up", t=T)
            hx, hy, hz = hand("me"); show(pets[0], (hx - .6, hy, hz + .2), (0, 0, math.radians(90)))
        elif sc == "weather":
            sky_cloudy()
            wx, wy = 4, 12
            w.look_at(cam, lerp((1, 4, 4.8), (1.5, 5.5, 4.8), ease(u)), (wx - 1.5, wy + .5, 4.4))
            show(board, (wx - 3.2, wy + 1.2, .18), (0, 0, math.radians(15)))
            put("wman", (wx, wy), face_cam=True, face="smile" if u < .6 else "shock", arms="point", t=T)
            hx, hy, hz = hand("wman"); show(pointer, (hx - .5, hy, hz + .1), (0, math.radians(70), 0))
        elif sc == "shrug":
            sky_cloudy()
            w.look_at(cam, (0, 3, 5.5), (0, 15, 4.5))
            for i, nm in enumerate(NPC[:6]):
                x = -6 + (i % 3) * 6; y = 12 + (i // 3) * 3.5
                put(nm, (x + (i // 3) * 1.5, y), face_cam=True, face="flat", arms="shrug", t=T + i)
            put("me", (0, 9), face_cam=True, face="flat", arms="shrug", t=T)
        elif sc == "helmet":
            sky_cloudy()
            w.look_at(cam, lerp((-1, 4, 4.6), (-1.3, 5, 4.7), ease(u)), (-2, 9.5, 5.6))
            put("gran", (-2, 9.5), face_cam=True, face="smile", arms="down", t=T)
            bpy.context.view_layer.update()
            hp = C["gran"].head.matrix_world @ Vector((0, 0, 1.45 + 2.5 * (1 - ease(min(1, u * 2)))))
            show(helmet, tuple(hp), (0, 0, C["gran"].root.rotation_euler[2]))
        elif sc == "hide":
            sky_purple(1)
            wx, wy = 4, 12
            w.look_at(cam, (8.5, 5, 4.5), (wx - 2, wy + 1, 3.5))
            show(board, (wx - 3.2, wy + 1.2, .18), (0, 0, math.radians(15)))
            peek = abs(math.sin(T * 2.5))
            put("wman", (wx - 3.0, wy + 2.4 + .0), face_cam=True, face="shock", arms="panic", t=T, jump=-1.2 + .9 * peek)
            show(tcloud, (0, 40, 22), scale=1.2)
        elif sc in ("purple", "sky_huss", "run_in"):
            sky_purple(ease(u) if sc == "purple" else 1)
            cl = (0, 40, 22)
            if sc == "purple":
                w.look_at(cam, (0, -2, 3), (0, 30, 14))
                show(tcloud, (0, 40, 30 - 8 * ease(u)), scale=1.4)
                for i, nm in enumerate(NPC[:6]):
                    x = [-7, 7, -3, 3, -5, 5][i]; y = 8 + i * 2.5
                    put(nm, (x, y), face_to(x, y, 0, 40), face="shock", arms="shade", t=T + i)
            elif sc == "sky_huss":
                s_ = 1.4 + .25 * hit
                w.look_at(cam, shake((0, -2, 3), .2 * hit, T), (0, 30, 14))
                show(tcloud, (0, 40, 22), scale=s_)
                c_mouth.scale = (1, 1, 1 + 4 * hit)
                for i, nm in enumerate(NPC[:6]):
                    x = [-7, 7, -3, 3, -5, 5][i]; y = 8 + i * 2.5
                    put(nm, (x, y), face_to(x, y, 0, 40), face="shock", arms="panic" if hit > .1 else "shade", t=T + i, jump=.4 * hit)
            else:
                w.look_at(cam, (8, 0, 6), (-6, 16, 3))
                show(tcloud, (0, 40, 22), scale=1.4); c_mouth.scale = (1, 1, 1)
                for i, nm in enumerate(NPC[:6]):
                    side = -1 if i % 2 == 0 else 1
                    run = ease(min(1, u * 1.4))
                    x = side * (6.5 + 7 * run); y = 10 + i * 3
                    put(nm, (x, y), 90 * side, face="shock", arms="panic", walk=1.7, t=T * 1.8 + i)
                put("me", (0, 11), face_to(0, 11, 0, 40), face="flat", t=T)
        elif sc == "answer":
            sky_purple(1)
            if T < (seg["hits"][0] if seg["hits"] else 1e9) - 1.2:
                # sube a la torre (plano corto) y mira al cielo
                v = ease(u * 1.6)
                z = 1 + 22 * v
                w.look_at(cam, (6, TY - 14, z + 2), (0, TY - 3, z + 2.5))
                put("me", (0, TY - 3.1 if z < 22.5 else TY - 3.0), 180 if z < 22.5 else 0, face="yell", arms="climb" if z < 22.5 else "shade",
                    t=T, z=min(23, z))
                show(tcloud, (-26, TY - 3, 38), (0, 0, math.radians(90)), scale=1.6)
            else:
                w.look_at(cam, shake((13 + 1.5 * ease(u), TY - 3, 30), .3 * hit, T), (-11, TY - 3, 32))
                put("me", (0, TY - 3.0), face_to(0, TY - 3, -26, TY - 3), face="yell" if hit > .2 else "flat",
                    arms="up" if hit > .1 else "out", t=T, z=23)
                show(tcloud, (-26, TY - 3, 38), (0, 0, math.radians(90)), scale=1.6 - .15 * hit)
                for e in c_eyes: e.scale = (1, 1, 1 + .6 * hit)
        elif sc == "smile":
            k2 = ease(u)
            sky_purple(1 - k2)
            w.look_at(cam, (14, TY - 3, 30), (-11, TY - 3, 32))
            show(tcloud, (-26, TY - 3, 38), (0, 0, math.radians(90)), scale=1.6)
            for e in c_eyes: e.scale = (1, 1, .35 if u > .3 else 1)  # ojos sonrientes
            c_mouth.scale = (1.4 if u > .3 else 1, 1, 1.6 if u > .55 else 1)
            put("me", (0, TY - 3.0), face_to(0, TY - 3, -26, TY - 3), face="shock" if u < .3 else "laugh", arms="up" if u > .55 else "down", t=T, z=23)
        elif sc == "talk":
            w.look_at(cam, lerp((4, 6, 3), (4, 8, 3.5), ease(u)), (0, 14, 6))
            show(tcloud, (0, 40, 24), scale=1.2); c_mouth.scale = (1.3, 1, 1 + .6 * abs(math.sin(T * 6)))
            for e in c_eyes: e.scale = (1, 1, .35)
            put("me", (0, 11), face_to(0, 11, 0, 40), face="laugh" if int(T * 3) % 2 else "smile", arms="out", t=T)
        elif sc == "talk_b":
            w.look_at(cam, lerp((-4, 5, 3), (-4, 7, 3.5), ease(u)), (0, 14, 6))
            show(tcloud, (0, 40, 24), scale=1.2); c_mouth.scale = (1.3, 1, 1 + .6 * abs(math.sin(T * 5)))
            for e in c_eyes: e.scale = (1, 1, .35)
            put("me", (0, 11), face_to(0, 11, 0, 40), face="laugh", arms="out" if int(T * 2) % 2 else "wave", t=T)
            put("gran", (-3.5, 12.5), face_to(-3.5, 12.5, 0, 40), face="laugh", arms="wave", t=T)
            bpy.context.view_layer.update()
            hp = C["gran"].head.matrix_world @ Vector((0, 0, 1.45)); show(helmet, tuple(hp), (0, 0, C["gran"].root.rotation_euler[2]))
        elif sc in ("want", "end"):
            w.look_at(cam, lerp((5, 3, 5), (4, 5, 4.6), ease(u)), (0, 13, 4.5))
            show(tcloud, (0, 40, 24), scale=1.2)
            for e in c_eyes: e.scale = (1, 1, .35)
            pool = slices if sc == "end" else [balls, ducks, coins, slices][int(u * 4) % 4]
            rain(pool, T, (0, 14), (8, 6), 14, (4, 6), floor=.3, seed=9)
            put("me", (0, 11), face_cam=True, face="laugh", arms="hold_up" if sc == "end" else "up", t=T, jump=abs(math.sin(T * 4)) * .5)
            if sc == "end":
                hx, hy, hz = hand("me"); show(plates[0], (hx, hy, hz + .1))
                for i, nm in enumerate(NPC[:4]):
                    x = [-5, -2.5, 2.5, 5][i]; y = 15
                    put(nm, (x, y), face_cam=True, face="laugh", arms="hold_up", t=T + i)
                    hx, hy, hz = hand(nm); show(plates[i + 1], (hx, hy, hz + .1))

        env["scene"].render.filepath = path
        bpy.ops.render.render(write_still=True)
        if fi % 20 == 0: print(f"frame {fi}/{n_frames}", flush=True)

if __name__ == "__main__":
    hc.SCRIPT = SCRIPT
    mode = sys.argv[1]
    if mode == "prep": hc.prep(sys.argv[sys.argv.index("--voice") + 1])
    elif mode == "render": render()
    elif mode == "encode": hc.encode()
