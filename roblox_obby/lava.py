#!/usr/bin/env python3
"""Historia 3D: THE FLOOR IS LAVA (cada viernes a mediodía).

  python3 lava.py prep --voice VOZ.onnx
  python3 lava.py render        (reanudable; HC_PREVIEW=1 vista previa; HC_ONLY=escenas)
  python3 lava.py encode
"""
import json, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import huss_counter as hc

hc.WORK = os.environ.get("HC_WORK", "/tmp/claude-0/-home-user-videos-iaa/ff2cc793-9d09-5acb-b247-6c15a06ec93f/scratchpad/lava")
hc.OUT = os.path.join(HERE, "lava.mp4")
hc.FPS = 20
FPS, RES = hc.FPS, hc.RES
SAMPLES = 7

SCRIPT = [
    ("In this town, every Friday at noon... the floor is lava.", "aerial", None),
    ("Nobody knows why. It's just the rules.", "rules", None),
    ("When the big clock hits twelve, the alarm goes off.", "clock", None),
    ("And everybody has ten seconds to get off the ground!", "panic", None),
    ("People jumped on cars.", "cars", None),
    ("People stood on benches.", "benches", None),
    ("One guy balanced on a fire hydrant. On one foot.", "hydrant", None),
    ("A kid used a pogo stick. He's still bouncing.", "pogo", None),
    ("Grandma was already on the roof of the bank. With a lawn chair. She was ready since Monday.", "gran_roof", None),
    ("Me? I was too slow. I climbed onto the pizza shop roof... just in time.", "me_roof", None),
    ("Then the lava came. Bubbling. Everywhere.", "lava", None),
    ("And this time... it kept rising. Higher. And higher.", "rise", None),
    ("Over the cars. Over the benches. Almost to my feet.", "rise_b", None),
    ("Grandma didn't care. She ordered a pizza.", "gran_calm", None),
    ("I had one idea left. I looked down at the lava and said:", "huss", "solo", 6),
    ("The lava froze! The whole town became one giant ice rink!", "ice", None),
    ("Everybody went skating. Grandma did a triple spin.", "skate", None),
    ("The fire hydrant guy finally put his foot down.", "foot", None),
    ("The bakery made ice pizza. It was terrible. Everybody loved it.", "icepizza", None),
    ("The mayor said: this is our new tradition!", "tradition", None),
    ("But next Friday... the floor is jelly.", "jelly", None),
    ("Grandma already bought a helmet. And a trampoline.", "jelly_b", None),
    ("See you next Friday.", "jelly", None),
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
    C["mayor"] = w.Char("mayor", (25, 25, 30), (25, 25, 30), tophat=True, counter=False)
    pal = [((235, 130, 60), (40, 50, 90), (35, 25, 20)), ((60, 190, 180), (50, 60, 100), (120, 70, 40)),
           ((150, 90, 220), (40, 40, 60), (20, 20, 20)), ((120, 200, 90), (70, 50, 40), (200, 60, 40)),
           ((250, 210, 70), (60, 60, 140), (240, 200, 120)), ((230, 80, 110), (40, 40, 50), (60, 40, 20)),
           ((255, 150, 40), (30, 40, 80), (90, 60, 30)), ((90, 160, 250), (240, 120, 60), (140, 90, 40))]
    NPC = []
    for i, (t_, l_, h_) in enumerate(pal):
        n = f"n{i}"; C[n] = w.Char(n, t_, l_, hair=h_, counter=False, scale=.75 if i == 7 else 1.0); NPC.append(n)

    # ---- suelo de lava / hielo / gelatina
    floor = w.box("lavafloor", (90, 200, 1.0), (0, 60, -1), (255, 90, 20), 0, rough=.4, emit=2.5)
    M_LAVA = w.mat((255, 90, 20), .4, emit=2.5, name="lava")
    M_ICE = w.mat((170, 220, 255), .05, name="ice")
    M_JELLY = w.mat((120, 230, 90), .15, emit=.4, name="jelly")
    bubbles = []
    for q in range(40):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.5, segments=12, ring_count=6); b = bpy.context.object
        b.data.materials.append(w.mat((255, 170, 40), .3, emit=4.0, name="bubble")); bubbles.append(b)
    chair = w.empty("chair")
    w.box("chs", (1.4, 1.4, .15), (0, 0, .7), (60, 170, 230), .03, chair)
    w.box("chb", (1.4, .15, 1.3), (0, .7, 1.3), (60, 170, 230), .03, chair)
    for sx in (-1, 1):
        for sy in (-1, 1): w.box(f"chl{sx}{sy}", (.1, .1, .7), (sx * .6, sy * .6, .35), (240, 240, 240), .02, chair)
    shades = w.box("shades", (1.3, .1, .3), (0, 0, 0), (15, 15, 20), .03, rough=.1)
    drink = w.empty("drink")
    w.box("dk1", (.3, .3, .5), (0, 0, 0), (255, 150, 60), .06, drink)
    w.box("dk2", (.05, .05, .5), (.08, 0, .4), (255, 255, 255), .01, drink)
    alarm = w.empty("alarm")
    for q in range(2):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.8, segments=12, ring_count=6, location=((-1.5 + 3 * q), 0, 0))
        o = bpy.context.object; o.parent = alarm; o.data.materials.append(w.mat((255, 40, 40), .3, emit=6.0, name="alarmlight"))
    pogo = w.empty("pogo")
    w.box("pg1", (.15, .15, 2.4), (0, 0, 1.2), (220, 40, 40), .03, pogo)
    w.box("pg2", (1.0, .2, .12), (0, 0, .5), (40, 40, 50), .03, pogo)
    w.box("pg3", (.9, .15, .12), (0, 0, 2.3), (40, 40, 50), .03, pogo)
    slice_ = w.empty("slice")
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.6, depth=.1); sl = bpy.context.object
    sl.parent = slice_; sl.data.materials.append(w.mat((200, 230, 255), .1, name="icepizza"))
    pbox = w.box("pbox", (1.6, 1.6, .25), (0, 0, 0), (235, 205, 150), .03)
    helmet = w.box("helmet", (1.6, 1.5, .7), (0, 0, 0), (255, 210, 40), .25)
    tramp = w.empty("tramp")
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=2.2, depth=.15, location=(0, 0, 1.0)); o = bpy.context.object
    o.parent = tramp; o.data.materials.append(w.mat((30, 30, 40), .6))
    bpy.ops.mesh.primitive_torus_add(major_radius=2.25, minor_radius=.15, location=(0, 0, 1.05)); o = bpy.context.object
    o.parent = tramp; o.data.materials.append(w.mat((60, 160, 255), .5))
    for q in range(4):
        a_ = q * 1.5708; w.box(f"tl{q}", (.12, .12, 1.0), (2 * math.cos(a_), 2 * math.sin(a_), .5), (180, 180, 190), .02, tramp)
    props = [chair, shades, drink, alarm, pogo, slice_, pbox, helmet, tramp] + bubbles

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
    def set_floor(z, kind="lava", T=0.):
        floor.hide_render = z < -.3
        floor.location = (0, 60, z - .5)
        floor.data.materials[0] = {"lava": M_LAVA, "ice": M_ICE, "jelly": M_JELLY}[kind]
        if kind == "jelly":
            floor.scale = (1, 1, 1 + .25 * math.sin(T * 6))
        else:
            floor.scale = (1, 1, 1)
    def bubbles_at(T, center, spread, z, n=40):
        for q, b in enumerate(bubbles[:n]):
            r = random.Random(q)
            ph = (T * r.uniform(.6, 1.2) + r.uniform(0, 1)) % 1
            show(b, (center[0] + r.uniform(-spread[0], spread[0]), center[1] + r.uniform(-spread[1], spread[1]), z + ph * .2),
                 scale=.2 + 1.1 * math.sin(ph * math.pi))
    def hide_all():
        for ch in C.values(): ch.pose(visible=False)
        hide_props()
    def put(name, loc, yaw=None, face="smile", arms="down", walk=0., t=0., head_yaw=0., jump=0., face_cam=False, z=.18):
        ch = C[name]
        if face_cam:
            dx, dy = cam.location.x - loc[0], cam.location.y - loc[1]
            yaw = math.degrees(math.atan2(dx, -dy))
        ch.pose((loc[0], loc[1], z), yaw if yaw is not None else 0, walk=walk, t=t, arms=arms, face=face, head_yaw=head_yaw, jump=jump)
    def one_foot(name, t):
        ch = C[name]; ch.legL.rotation_euler = (math.radians(-70), 0, 0); ch.legR.rotation_euler = (0, 0, 0)
        ch.root.rotation_euler[1] = .12 * math.sin(t * 3)
    def face_to(x, y, tx, ty): return math.degrees(math.atan2(tx - x, -(ty - y)))
    def hit_of(seg, T):
        hits = seg["hits"]
        if not hits or T < hits[0] - .02: return -1, 0.
        k = max(i for i, h in enumerate(hits) if T >= h - .02)
        return k, max(0., 1 - (T - hits[k] + .02) / .18)
    def shake(e, a, T): return (e[0] + a * math.sin(T * 47), e[1], e[2] + a * math.cos(T * 53))
    def sky_day(): w.set_sky(env, (25, 130, 255), (160, 225, 255), (1, .95, .88), 5.0, 1.0); w.set_night(0)
    def sky_lava(k=1.): w.set_sky(env, lerp((25, 130, 255), (150, 60, 40), k), lerp((160, 225, 255), (255, 150, 80), k),
                                  lerp((1, .95, .88), (1, .6, .4), k), 5 - 1.5 * k, 1.0)
    def sky_ice(): w.set_sky(env, (90, 170, 255), (220, 240, 255), (.95, .97, 1), 5.0, 1.1)
    def traffic_stop():
        for i, c in enumerate(w.MOVING_CARS): c.location = (200 + i * 10, 0, 0)
    def traffic(T):
        for i, c in enumerate(w.MOVING_CARS):
            sp = 7 + i * 2; L = 160
            if i % 2: c.location = (-2.0, (-20 + T * sp + i * 50) % L - 20, 0); c.rotation_euler = (0, 0, math.radians(180))
            else: c.location = (2.0, 140 - ((T * sp + i * 60) % L), 0); c.rotation_euler = (0, 0, 0)

    TY = 145.0
    BANK_ROOF = (-21.5, 42, 10.2)
    PIZZA_ROOF = (-13.5, 18.5, 5.2)
    # personas subidas a cosas (posición fija durante la lava)
    PERCH = {"n0": ((-4.0, 3.0), 2.45), "n1": ((4.0, 20.0), 2.45), "n2": ((-9.0, 14.0), 1.05), "n3": ((9.0, 14.0), 1.05),
             "n4": ((-6.2, 8.0), 1.27), "n5": ((-4.0, 58.0), 2.45)}

    def perched(T, names=None, faces="shock", arms="out"):
        for nm in (names or PERCH):
            (x, y), z = PERCH[nm]
            put(nm, (x, y), face_to(x, y, cam.location.x, cam.location.y), face=faces, arms=arms, t=T + hash(nm) % 7, z=z)
            if nm == "n4": one_foot(nm, T)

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
        hide_all(); sky_day(); set_floor(-1)
        tower["minute"].rotation_euler = (0, 0, 0); tower["hour"].rotation_euler = (0, 0, 0)
        lava_scenes = ("lava", "rise", "rise_b", "huss")
        if sc in ("aerial", "clock"): traffic(T)
        else: traffic_stop()

        if sc == "aerial":
            v = ease(u)
            w.look_at(cam, lerp((-40, -60, 90), (3, -4, 9), v), lerp((0, 70, 0), (0, 22, 5), v))
            for i, nm in enumerate(NPC):
                y = 12 + (i * 9.3 + 6) % 40 - (T * 2.4) % 40
                put(nm, ((-7.6, 7.6, -7.0, 7.2, -8.2, 8.0, -6.8, 6.9)[i], y), 0, walk=1.0, t=T + i)
            tower["minute"].rotation_euler = (0, -.3 + .3 * u, 0)
        elif sc == "rules":
            w.look_at(cam, lerp((1.5, 3, 4.2), (1.5, 4.5, 4.4), ease(u)), (0, 14, 4.5))
            for i, nm in enumerate(NPC[:5]):
                x = [-6.5, 6.5, -2.8, 3.2, 0][i]; y = 10 + i * 2.8
                put(nm, (x, y), face_cam=True, face="flat", arms="shrug", t=T + i)
        elif sc == "clock":
            ring = u > .45
            w.look_at(cam, shake((3, TY - 22, 16), .25 if ring else 0, T), (0, TY - 2.6, 18))
            tower["minute"].rotation_euler = (0, -.25 * (1 - min(1, u / .45)), 0)
            if ring:
                show(alarm, (0, TY - 2.8, 21.2), (0, 0, 0))
                for c in alarm.children: c.hide_render = int(T * 6) % 2 == 0
        elif sc == "panic":
            sky_lava(.3)
            w.look_at(cam, lerp((0, -2, 3.2), (0, 1, 3.6), ease(u)), (0, 18, 4))
            for i, nm in enumerate(NPC):
                side = -1 if i % 2 == 0 else 1
                x = side * (2 + (i % 4) * 1.5) + 1.5 * math.sin(T * 3 + i); y = 8 + i * 2.6
                put(nm, (x, y), face_to(x, y, x + side * 5, y), face="shock", arms="panic", walk=1.7, t=T * 1.8 + i)
            show(alarm, (0, 30, 9), (0, 0, 0))
            for c in alarm.children: c.hide_render = int(T * 6) % 2 == 0
            put("me", (1, 6), face_cam=True, face="shock", arms="panic", t=T, walk=1.0)
        elif sc == "cars":
            sky_lava(.4)
            w.look_at(cam, (2.5, -6, 4.5), (-3, 6, 3))
            v = ease(min(1, u * 1.5))
            (x, y), z = PERCH["n0"]
            put("n0", (x + 2.5 * (1 - v), y - 1.5 * (1 - v)), face_to(x, y, 2.5, -6), face="yell", arms="up", t=T,
                z=.18 + (z - .18) * v, jump=1.2 * math.sin(v * math.pi))
            put("n7", (-4.0, 3.0 - 1.2), face_to(-4, 1.8, 2.5, -6), face="laugh", arms="up", t=T, z=2.45)
        elif sc == "benches":
            sky_lava(.5)
            w.look_at(cam, (-3, 7, 4), (-9, 14.5, 2.5))
            put("n2", PERCH["n2"][0], face_to(-9, 14, -3, 7), face="shock", arms="out", t=T, z=1.05, jump=.4 * abs(math.sin(T * 4)))
            put("n6", (-9.0, 15.4), face_to(-9, 15.4, -3, 7), face="yell", arms="up", t=T + 1, z=1.05)
        elif sc == "hydrant":
            sky_lava(.6)
            w.look_at(cam, lerp((-1.5, 3, 3.5), (-2, 4, 3.8), ease(u)), (-6.2, 8, 3.4))
            put("n4", (-6.2, 8.0), face_to(-6.2, 8, -1.5, 3), face="flat", arms="out", t=T, z=1.27)
            one_foot("n4", T)
        elif sc == "pogo":
            sky_lava(.6)
            x, y = 1.5, 11
            w.look_at(cam, (5, 4, 4.5), (x, y, 4))
            hop = abs(math.sin(T * 5)) * 2.2
            put("n7", (x, y), face_cam=True, face="laugh", arms="out", t=T, z=.18 + 1.6 + hop)
            show(pogo, (x, y - .1, hop + .18), (0, 0, 0))
        elif sc == "gran_roof":
            sky_lava(.6)
            bx, by, bz = BANK_ROOF
            w.look_at(cam, lerp((-10, 34, 14), (-11, 36, 13), ease(u)), (bx, by, bz + 2))
            show(chair, (bx + 2, by, bz), (0, 0, math.radians(-100)))
            put("gran", (bx + 2.2, by - .2), -100, face="smile", arms="down", t=T, z=bz + .55)
            C["gran"].legL.rotation_euler = (math.radians(-90), 0, 0); C["gran"].legR.rotation_euler = (math.radians(-90), 0, 0)
            bpy.context.view_layer.update()
            hp = C["gran"].head.matrix_world @ Vector((0, -.66, .78))
            show(shades, tuple(hp), (0, 0, C["gran"].root.rotation_euler[2]))
            hr = tuple(C["gran"].handR.matrix_world.translation); show(drink, (hr[0], hr[1], hr[2] + .3))
        elif sc == "me_roof":
            sky_lava(.8)
            px, py, pz = PIZZA_ROOF
            v = ease(min(1, u / .7))
            w.look_at(cam, lerp((-3, 10, 4), (-4, 11, 6), ease(u)), (px, py, pz))
            if v < 1:
                x = -7 + (px + 1.5 + 7) * v; z = .18 + (pz - .18) * min(1, max(0, (v - .4) / .6))
                put("me", (x, py - 1), face_to(x, py - 1, px, py), face="yell", arms="climb" if v > .4 else "panic", t=T * 1.6,
                    walk=1.4, z=z)
            else:
                put("me", (px + 1.5, py - 1), face_to(px + 1.5, py - 1, -3, 10), face="laugh", arms="up", t=T, z=pz)
        elif sc == "gran_calm":
            sky_lava(1); set_floor(4.0, "lava")
            bx, by, bz = BANK_ROOF
            w.look_at(cam, (-9, 33, 15), (bx, by, bz + 1))
            bubbles_at(T, (-14, 38), (6, 6), 4.0, n=20)
            show(chair, (bx + 2, by, bz), (0, 0, math.radians(-100)))
            put("gran", (bx + 2.2, by - .2), -100, face="laugh", arms="eat", t=T, z=bz + .55)
            C["gran"].legL.rotation_euler = (math.radians(-90), 0, 0); C["gran"].legR.rotation_euler = (math.radians(-90), 0, 0)
            bpy.context.view_layer.update()
            hp = C["gran"].head.matrix_world @ Vector((0, -.66, .78))
            show(shades, tuple(hp), (0, 0, C["gran"].root.rotation_euler[2]))
            hr = tuple(C["gran"].handR.matrix_world.translation); show(slice_, (hr[0], hr[1], hr[2] + .2), (math.radians(80), 0, T))
            show(pbox, (bx + 3.5, by + 1.5, bz + .15), (0, 0, .3))
        elif sc in lava_scenes:
            lv = {"lava": .5 + .3 * ease(u), "rise": .8 + 1.8 * ease(u), "rise_b": 2.6 + 2.2 * ease(u), "huss": 4.8}[sc]
            sky_lava(1)
            set_floor(lv, "lava")
            px, py, pz = PIZZA_ROOF
            if sc == "lava":
                w.look_at(cam, lerp((0, 0, 5), (0, 3, 5.5), ease(u)), (0, 18, 1.5))
                bubbles_at(T, (0, 14), (8, 9), lv)
                perched(T)
            elif sc in ("rise", "rise_b"):
                w.look_at(cam, lerp((6, 4, 7), (5, 6, 7.5), ease(u)), (-6, 16, 3))
                bubbles_at(T, (-4, 14), (8, 8), lv)
                perched(T, [n for n in PERCH if PERCH[n][1] > lv - .3], faces="yell", arms="up")
                put("me", (px + 1.5, py - 1), face_to(px + 1.5, py - 1, 6, 4), face="shock", arms="panic", t=T, z=pz)
            else:
                lvk = 4.8 if k < 0 else 4.8
                eye = shake((-6.5, 13, 8.5), .25 * hit, T)
                w.look_at(cam, eye, (px + 1.5, py - 1, 6.5))
                put("me", (px + 1.5, py - 1), face_to(px + 1.5, py - 1, -3, 12), face="yell" if hit > .2 else "flat",
                    arms="out" if hit > .1 else "down", t=T, z=pz)
                bubbles_at(T, (px + 3, py - 3), (5, 5), lv, n=20)
                if k >= 0:  # la lava se va enfriando con cada HUSS
                    cool = (k + 1) / 6
                    floor.data.materials[0] = w.mat(lerp((255, 90, 20), (170, 220, 255), cool), .4 - .35 * cool,
                                                    emit=2.5 * (1 - cool), name=f"cool{k}")
        elif sc in ("foot", "icepizza"):
            sky_ice(); set_floor(2.0, "ice")
            if sc == "foot":
                w.look_at(cam, (-2, 3, 5), (-6.2, 8, 4.3))
                (x, y), z = PERCH["n4"]
                down = ease(min(1, u / .5))
                put("n4", (x, y), face_to(x, y, -2, 3), face="laugh" if down > .9 else "flat", arms="up" if down > .9 else "out", t=T, z=2.0)
                if down < .9: one_foot("n4", T)
            else:
                w.look_at(cam, (-3.5, 10, 6.5), (-9, 14, 5))
                put("me", (-8, 13), face_to(-8, 13, -3.5, 10), face="laugh" if int(T * 3) % 2 else "flat", arms="eat", t=T, z=2.0)
                bpy.context.view_layer.update()
                hr = tuple(C["me"].handR.matrix_world.translation); show(slice_, (hr[0], hr[1], hr[2] + .2), (math.radians(80), 0, T))
                put("n5", (-10, 15.5), face_to(-10, 15.5, -3.5, 10), face="laugh", arms="eat", t=T + 2, z=2.0)
        elif sc in ("ice", "skate", "tradition"):
            sky_ice(); set_floor(2.0, "ice")
            iz = 2.0
            if sc == "ice":
                w.look_at(cam, lerp((25, -20, 30), (12, -5, 14), ease(u)), (0, 25, 2))
                for i, nm in enumerate(NPC):
                    x = (-6, 6, -3, 3, -7, 7, 0, 2)[i]; y = 6 + i * 3
                    put(nm, (x, y), face_cam=True, face="laugh", arms="up", t=T + i, z=iz)
                put("me", (0, 4), face_cam=True, face="laugh", arms="up", t=T, z=iz)
            elif sc == "skate":
                w.look_at(cam, lerp((0, -2, 5.5), (1, 1, 5.5), ease(u)), (0, 14, 3))
                for i, nm in enumerate(NPC[:6]):
                    a = T * .8 + i * 1.05; r = 5.5
                    x, y = r * math.cos(a), 14 + r * math.sin(a) * .7
                    put(nm, (x, y), math.degrees(a) + 180, face="laugh", arms="out", t=T + i, z=iz)
                spin = ease(min(1, u / .7)) * 3 * 360
                put("gran", (0, 14), spin, face="laugh", arms="up", t=T, z=iz, jump=1.2 * math.sin(min(1, u / .7) * math.pi))
                put("me", (3, 9), face_cam=True, face="laugh", arms="out", t=T, z=iz)
            else:
                w.look_at(cam, lerp((0, 3, 5.5), (0, 4.5, 5.6), ease(u)), (0, 10, 5.6 + iz))
                put("mayor", (0, 10), face_cam=True, face="laugh", arms="up", t=T, z=iz)
                for i, nm in enumerate(NPC[:4]):
                    x = [-4, -2, 2, 4][i]
                    put(nm, (x, 14), face_cam=True, face="laugh", arms="up", t=T + i, z=iz, jump=abs(math.sin(T * 4 + i)) * .6)
        elif sc == "jelly_b":
            sky_day(); set_floor(1.0, "jelly", T)
            w.look_at(cam, (3, 4, 5), (0, 12, 6))
            show(tramp, (0, 12, .4 + .25 * math.sin(T * 6)))
            bounce = abs(math.sin(T * 2.5)) * 5
            put("gran", (0, 12), face_cam=True, face="laugh", arms="up", t=T, z=1.6, jump=bounce)
            bpy.context.view_layer.update()
            hp = C["gran"].head.matrix_world @ Vector((0, 0, 1.45)); show(helmet, tuple(hp), (0, 0, C["gran"].root.rotation_euler[2]))
            put("me", (3.5, 9), face_cam=True, face="shock", arms="up", t=T, z=1.0, jump=abs(math.sin(T * 3)) * 2)
        elif sc == "jelly":
            sky_day(); set_floor(1.0, "jelly", T)
            w.look_at(cam, lerp((0, 0, 4), (0, 2, 4.5), ease(u)), (0, 14, 5))
            for i, nm in enumerate(NPC):
                x = (-6, 6, -3, 3, -7, 7, 0, 2)[i]; y = 8 + i * 2.5
                bounce = abs(math.sin(T * 3 + i)) * 4
                put(nm, (x, y), face_cam=True, face="yell" if bounce > 2 else "laugh", arms="up", t=T + i, z=1.0, jump=bounce)
            put("me", (0, 6), face_cam=True, face="shock" if u < .5 else "laugh", arms="panic" if u < .5 else "up", t=T, z=1.0,
                jump=abs(math.sin(T * 3)) * 3)

        env["scene"].render.filepath = path
        bpy.ops.render.render(write_still=True)
        if fi % 20 == 0: print(f"frame {fi}/{n_frames}", flush=True)

if __name__ == "__main__":
    hc.SCRIPT = SCRIPT
    mode = sys.argv[1]
    if mode == "prep": hc.prep(sys.argv[sys.argv.index("--voice") + 1])
    elif mode == "render": render()
    elif mode == "encode": hc.encode()
