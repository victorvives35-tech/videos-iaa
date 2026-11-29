#!/usr/bin/env python3
"""Historia 3D: NO GRAVITY SUNDAY (cada domingo a las tres se apaga la gravedad).

  python3 gravity.py prep --voice VOZ.onnx
  python3 gravity.py render        (reanudable; HC_PREVIEW=1 vista previa; HC_ONLY=escenas)
  python3 gravity.py encode
"""
import json, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import huss_counter as hc

hc.WORK = os.environ.get("HC_WORK", "/tmp/claude-0/-home-user-videos-iaa/ff2cc793-9d09-5acb-b247-6c15a06ec93f/scratchpad/gravity")
hc.OUT = os.path.join(HERE, "gravity.mp4")
hc.FPS = 20
FPS, RES = hc.FPS, hc.RES
SAMPLES = 7

SCRIPT = [
    ("In this town, every Sunday at three... gravity takes one hour off.", "aerial", None),
    ("Everybody knows the rule. Hold on to something heavy.", "rules", None),
    ("The clock hits three. The bell rings.", "clock", None),
    ("And slowly... everything starts to float.", "float", None),
    ("Cars float away like balloons.", "cars", None),
    ("The pool water lifted up in one giant bubble. With the swimmers still inside!", "pool", None),
    ("The giant pizza flew right off the pizza shop.", "pizza", None),
    ("Grandma didn't panic. She kept knitting. Upside down.", "gran", None),
    ("The mayor tried to give a speech. He floated away in the middle of a sentence.", "mayor", None),
    ("Me? I was eating a slice of pizza. It floated right out of my hand.", "slice", None),
    ("Then my feet left the ground. Higher. And higher. Over the rooftops.", "up", None),
    ("I went so high I could touch the clouds.", "clouds", None),
    ("But this time, the hour ended... and gravity did not come back.", "stuck", None),
    ("Four o'clock. Five. Six. The whole town was stuck in the sky.", "night", None),
    ("Everybody looked at me. I took a deep breath and said:", "look", None),
    ("", "huss", "solo", 6),
    ("Gravity came back. All at once!", "fall", None),
    ("Every car landed in its parking spot. Grandma landed in her chair. Still knitting.", "land", None),
    ("The pool water splashed back in. Swimmers included.", "splash", None),
    ("And my pizza slice? It landed right in my mouth.", "mouth", None),
    ("Now the whole town calls me the Gravity Guy.", "hero", None),
    ("But next Sunday, the mayor wants to try double gravity.", "double", None),
    ("Grandma is already lifting weights. See you next Sunday.", "weights", None),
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
    C["sw"] = w.Char("sw", (255, 220, 60), (255, 90, 120), hair=(40, 30, 20), counter=False, scale=.6)

    # ---- objetos que flotan
    PCARS = [(o, tuple(o.location), tuple(o.rotation_euler)) for o in bpy.data.objects if o.name.startswith("pcar") and o.parent is None]
    BENCH = [(o, tuple(o.location), tuple(o.rotation_euler)) for o in bpy.data.objects
             if o.name.startswith("bench") and o.parent is None and -20 < o.location.y < 70]
    pizzaE = w.empty("pizzaE", (-11.0, 16, 7.6))
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.parent is None and o.name.startswith("Cylinder") and \
                (Vector(o.location) - Vector((-11.0, 16, 7.6))).length < 2.6:
            mw = o.matrix_world.copy(); o.parent = pizzaE; o.matrix_parent_inverse = pizzaE.matrix_world.inverted(); o.matrix_world = mw
    poolwater = bpy.data.objects["poolwater"]

    # ---- props
    wm = bpy.data.materials.new("water_bubble"); wm.use_nodes = True
    bs = wm.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = ((60 / 255) ** 2.2, (190 / 255) ** 2.2, (240 / 255) ** 2.2, 1)
    bs.inputs["Roughness"].default_value = .05; bs.inputs["Alpha"].default_value = .4
    bpy.ops.mesh.primitive_uv_sphere_add(radius=3.6, segments=32, ring_count=16); bubble = bpy.context.object
    bpy.ops.object.shade_smooth(); bubble.data.materials.append(wm)
    drops = []
    for q in range(24):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.35, segments=10, ring_count=6); d = bpy.context.object
        d.data.materials.append(wm); drops.append(d)
    chair = w.empty("chair")
    w.box("chs", (1.4, 1.4, .15), (0, 0, .7), (170, 110, 60), .03, chair)
    w.box("chb", (1.4, .15, 1.6), (0, .7, 1.45), (170, 110, 60), .03, chair)
    for sx in (-1, 1):
        w.box(f"chl{sx}", (.12, 1.6, .12), (sx * .6, 0, .08), (140, 90, 50), .05, chair)
        for sy in (-1, 1): w.box(f"chlg{sx}{sy}", (.1, .1, .7), (sx * .6, sy * .6, .4), (140, 90, 50), .02, chair)
    yarn = w.empty("yarn")
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.35, segments=12, ring_count=8); o = bpy.context.object; o.parent = yarn
    o.data.materials.append(w.mat((230, 60, 90), .9))
    w.box("needle1", (.05, .05, 1.0), (.25, 0, .5), (220, 220, 230), .01, yarn, rough=.2)
    w.box("knit", (.7, .1, .5), (0, 0, .55), (230, 60, 90), .05, yarn)
    slice_ = w.empty("slice")
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.65, depth=.12); sl = bpy.context.object
    sl.parent = slice_; sl.data.materials.append(w.mat((245, 190, 70), .6))
    for q in range(3):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.1, depth=.14, location=(.2 * math.cos(q * 2.1), .2 * math.sin(q * 2.1), .02))
        o = bpy.context.object; o.parent = slice_; o.data.materials.append(w.mat((190, 40, 40), .6))
    podium = w.empty("podium")
    w.box("pod1", (2.2, 1.4, 2.6), (0, 0, 1.3), (120, 70, 40), .06, podium)
    w.box("pod2", (2.6, 1.6, .2), (0, 0, 2.7), (90, 50, 30), .04, podium)
    t = w.text("podt", "MAYOR", .45, (255, 210, 60), (0, -.72, 1.8), podium, .02); t.rotation_euler = (math.radians(90), 0, 0)
    w.box("mic", (.08, .08, .8), (.4, -.4, 3.1), (40, 40, 45), .01, podium)
    dumb = w.empty("dumb")
    w.box("db_bar", (3.2, .15, .15), (0, 0, 0), (180, 180, 190), .02, dumb, rough=.2)
    for sx in (-1, 1): w.box(f"db{sx}", (.4, 1.0, 1.0), (sx * 1.5, 0, 0), (30, 30, 35), .1, dumb)
    alarm = w.empty("alarm")
    for q in range(2):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.8, segments=12, ring_count=6, location=((-1.5 + 3 * q), 0, 0))
        o = bpy.context.object; o.parent = alarm; o.data.materials.append(w.mat((255, 220, 60), .3, emit=6.0, name="bell"))
    props = [bubble, chair, yarn, slice_, podium, dumb, alarm] + drops

    def hide_props():
        for o in props:
            o.hide_render = True
            for c in o.children_recursive: c.hide_render = True
    def show(o, loc=None, rot=None, scale=None):
        o.hide_render = False
        for c in o.children_recursive: c.hide_render = False
        if loc is not None: o.location = loc
        if rot is not None: o.rotation_euler = rot
        if scale is not None: o.scale = scale if isinstance(scale, tuple) else (scale, scale, scale)
    def hide_all():
        for ch in C.values(): ch.pose(visible=False)
        hide_props()
    def put(name, loc, yaw=None, face="smile", arms="down", walk=0., t=0., head_yaw=0., jump=0., face_cam=False, z=.18):
        ch = C[name]
        if face_cam:
            dx, dy = cam.location.x - loc[0], cam.location.y - loc[1]
            yaw = math.degrees(math.atan2(dx, -dy))
        ch.pose((loc[0], loc[1], z), yaw if yaw is not None else 0, walk=walk, t=t, arms=arms, face=face, head_yaw=head_yaw, jump=jump)
    def tumble(name, T, a=.25):
        r = C[name].root; r.rotation_euler[0] = a * math.sin(T * 1.3 + hash(name) % 5); r.rotation_euler[1] = a * math.cos(T * 1.1 + hash(name) % 3)
    def swim_legs(name, T):
        ch = C[name]; s = math.sin(T * 6)
        ch.legL.rotation_euler = (.5 * s, 0, 0); ch.legR.rotation_euler = (-.5 * s, 0, 0)
    def face_to(x, y, tx, ty): return math.degrees(math.atan2(tx - x, -(ty - y)))
    def hit_of(seg, T):
        hits = seg["hits"]
        if not hits or T < hits[0] - .02: return -1, 0.
        k = max(i for i, h in enumerate(hits) if T >= h - .02)
        return k, max(0., 1 - (T - hits[k] + .02) / .18)
    def shake(e, a, T): return (e[0] + a * math.sin(T * 47), e[1], e[2] + a * math.cos(T * 53))
    def sky_day(): w.set_sky(env, (25, 130, 255), (160, 225, 255), (1, .95, .88), 5.0, 1.0); w.set_night(0)
    def sky_eve(k):
        w.set_sky(env, lerp((25, 130, 255), (60, 40, 130), k), lerp((160, 225, 255), (255, 150, 100), k),
                  lerp((1, .95, .88), (1, .6, .4), k), 5 - 2.5 * k, 1 - .3 * k); w.set_night(k * .8)
    def traffic_stop():
        for i, c in enumerate(w.MOVING_CARS): c.location = (200 + i * 10, 0, 0)
    def traffic(T):
        for i, c in enumerate(w.MOVING_CARS):
            sp = 7 + i * 2; L = 160
            if i % 2: c.location = (-2.0, (-20 + T * sp + i * 50) % L - 20, 0); c.rotation_euler = (0, 0, math.radians(180))
            else: c.location = (2.0, 140 - ((T * sp + i * 60) % L), 0); c.rotation_euler = (0, 0, 0)
    def float_world(h, T):
        for i, (o, b, r0) in enumerate(PCARS + BENCH):
            r = random.Random(i); hh = h * r.uniform(.6, 1.4)
            wob = (math.sin(T * 1.2 + i) * .4) if h > .05 else 0
            o.location = (b[0], b[1], b[2] + hh + wob)
            k = min(1, h / 4)
            o.rotation_euler = (r0[0] + k * .35 * math.sin(T * .7 + i), r0[1] + k * .3 * math.cos(T * .6 + i * 2), r0[2] + k * r.uniform(-.6, .6))
    def pizza_float(h, T):
        pizzaE.location = (-11.0, 16, 7.6 + h); pizzaE.rotation_euler = (min(1, h / 3) * .5 * math.sin(T), 0, min(1, h / 3) * T * .8)

    TY = 145.0
    POOL = (18.0, 44.0)
    # gente flotando en el cielo (x, y, z)
    SKY = {"n0": (-6, 24, 13), "n1": (6, 26, 16), "n2": (-3, 34, 19), "n3": (4, 36, 12), "n4": (-8, 38, 17),
           "n5": (8, 32, 20), "n6": (-1, 40, 23), "gran": (-5, 30, 21), "mayor": (3, 30, 24)}
    ME_SKY = (0, 26, 15)

    def sky_people(T, cam_xy, faces="sad", arms="out", drop=0., names=None, at_me=False):
        for nm in (names or SKY):
            x, y, z = SKY[nm]
            tx, ty = (ME_SKY[0], ME_SKY[1]) if at_me else cam_xy
            put(nm, (x, y), face_to(x, y, tx, ty), face=faces, arms=arms, t=T + hash(nm) % 7, z=max(.18, z - drop + .4 * math.sin(T * 1.3 + x)))
            tumble(nm, T, .15)
            swim_legs(nm, T + x)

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
        hide_all(); sky_day(); float_world(0, T); pizza_float(0, T)
        poolwater.hide_render = False
        tower["minute"].rotation_euler = (0, 0, 0); tower["hour"].rotation_euler = (0, math.radians(90), 0)
        if sc in ("aerial", "rules", "clock"): traffic(T)
        else: traffic_stop()

        if sc == "aerial":
            v = ease(u)
            w.look_at(cam, lerp((-40, -60, 90), (3, -4, 9), v), lerp((0, 70, 0), (0, 22, 5), v))
            for i, nm in enumerate(NPC[:5]):
                y = 12 + (i * 9.3 + 6) % 40 - (T * 2.4) % 40
                put(nm, ((-7.6, 7.6, -7.0, 7.2, -8.2)[i], y), 0, walk=1.0, t=T + i)
            tower["hour"].rotation_euler = (0, math.radians(75 + 15 * u), 0)
        elif sc == "rules":
            w.look_at(cam, lerp((2.5, 1, 5.2), (2, 2.5, 5.4), ease(u)), (-7, 13, 2.8))
            # abrazados a cosas pesadas: banco, hidrante, farola
            put("n0", (-8.2, 13.0), face_to(-8.2, 13, -1, 4), face="flat", arms="out", t=T)
            put("n1", (-6.2, 9.0), face_to(-6.2, 9, -6.2, 8), face="flat", arms="out", t=T + 1)
            put("n2", (-8.3, 16.4), face_to(-8.3, 16.4, -9, 14.5), face="smile", arms="out", t=T + 2)
            put("gran", (-4.6, 11.5), face_to(-4.6, 11.5, -1, 4), face="smile", arms="out", t=T + 3)
            C["gran"].root.location.z = .18
        elif sc == "clock":
            ring = u > .35
            w.look_at(cam, shake((3, TY - 22, 16), .25 if ring else 0, T), (0, TY - 2.6, 18))
            tower["minute"].rotation_euler = (0, -.3 * (1 - min(1, u / .35)), 0)
            if ring:
                show(alarm, (0, TY - 2.8, 21.2), (0, 0, 0))
                for c in alarm.children: c.hide_render = int(T * 6) % 2 == 0
        elif sc == "float":
            h = 3.5 * ease(u)
            float_world(h, T)
            w.look_at(cam, lerp((1, -6, 3.5), (1, -5, 5), ease(u)), (-1, 12, 3 + h * .5))
            for i, nm in enumerate(NPC[:6]):
                x = (-7.5, 7.5, -3, 3.5, -6.5, 6)[i]; y = 6 + i * 3
                hh = h * (.5 + .25 * i)
                put(nm, (x, y), face_to(x, y, 1, -6), face="shock" if hh > .5 else "smile", arms="panic" if hh > .5 else "down",
                    t=T + i, z=.18 + hh)
                if hh > .5: tumble(nm, T, .2); swim_legs(nm, T + i)
        elif sc == "cars":
            h = 4 + 10 * ease(u)
            float_world(h, T)
            w.look_at(cam, (6, -9, 2.5), (-1, 12, 9 + h * .3))
            for nm, x, y in (("n3", -2, 12), ("n6", 3, 18)):
                put(nm, (x, y), face_to(x, y, 6, -9), face="laugh", arms="up", t=T, z=6 + h * .6); tumble(nm, T); swim_legs(nm, T)
        elif sc == "pool":
            v = ease(min(1, u / .8))
            px, py = POOL
            w.look_at(cam, lerp((25, 30, 12), (24, 31, 13), ease(u)), (px, py, 3 + 4 * v))
            cz = .5 + 7.5 * v
            poolwater.hide_render = v > .05
            show(bubble, (px, py, cz), scale=(1, 1, max(.12, v)) if v < 1 else 1)
            if v > .4:
                put("n7", (px - .9, py), face_to(px, py, 25, 30), face="shock", arms="cannonball", t=T, z=cz - 1.8)
                tumble("n7", T, .35)
                put("sw", (px + 1.0, py + .4), face_to(px, py, 25, 30), face="laugh", arms="up", t=T, z=cz - 1.6)
                swim_legs("sw", T); tumble("sw", T, .3)
        elif sc == "pizza":
            h = 9 * ease(u)
            pizza_float(h, T)
            w.look_at(cam, (1.5, 2, 3), (-10, 16, 8 + h * .6))
            put("n5", (-8, 14.5), face_to(-8, 14.5, -11, 16), face="shock", arms="reach", t=T)
        elif sc == "gran":
            float_world(6, T)
            gx, gy, gz = -2, 28, 6 + .5 * math.sin(T)
            w.look_at(cam, (-5, 18.5, 6.5), (gx, gy, gz + 2.2))
            put("gran", (gx, gy), face_to(gx, gy, -5, 18.5), face="smile", arms="dig", t=T * .5)
            r = C["gran"].root
            r.rotation_euler = (0, math.pi, r.rotation_euler[2])
            r.location = (gx, gy, gz + 5.6)
            bpy.context.view_layer.update()
            hr = C["gran"].handR.matrix_world.translation; hl = C["gran"].handL.matrix_world.translation
            show(yarn, tuple((hr + hl) / 2), (math.pi, 0, r.rotation_euler[2] + math.sin(T * 6) * .2))
            show(chair, (gx + 2.5, gy + 1.5, gz + 2.5), (math.pi + .3 * math.sin(T), .4, T * .5))
        elif sc == "mayor":
            h = 12 * ease(max(0, (u - .3) / .7))
            w.look_at(cam, (0, 19, 4.5 + h * .45), (0, 30, 4 + h * .75))
            show(podium, (0, 28, .18), (0, 0, 0))
            put("mayor", (0, 29.5), face_cam=True, face="smile" if h < .3 else "shock", arms="wave" if h < .3 else "panic",
                t=T, z=.18 + h)
            if h > .3: tumble("mayor", T, .3); swim_legs("mayor", T)
            for i, nm in enumerate(NPC[:4]):
                x = (-4, -1.5, 1.5, 4)[i]
                put(nm, (x, 23), face_to(x, 23, 0, 29.5), face="smile" if h < .3 else "shock", arms="down" if h < .3 else "panic",
                    t=T + i, z=.18)
        elif sc == "slice":
            mx, my = 1.5, 12
            w.look_at(cam, (4.5, 6, 4.6), (mx, my, 4.2))
            fly = ease(max(0, (u - .45) / .55))
            put("me", (mx, my), face_to(mx, my, 4.5, 6), face="smile" if fly < .05 else "shock",
                arms="eat" if fly < .05 else "reach", t=T)
            bpy.context.view_layer.update()
            hr = tuple(C["me"].handR.matrix_world.translation)
            if fly < .05: show(slice_, (hr[0], hr[1], hr[2] + .2), (math.radians(80), 0, 0))
            else: show(slice_, (mx + .9, my - .4, 3.2 + 6 * fly), (math.radians(80) + T * 2, T, T))
        elif sc == "up":
            float_world(3 + 10 * ease(u), T)
            z = .18 + 22 * ease(u)
            mx, my = 0, 20
            w.look_at(cam, (mx + 7, my - 12, z + 5 + 3 * ease(u)), (mx, my, z + 2))
            put("me", (mx, my), face_to(mx, my, mx + 7, my - 12), face="shock" if u < .5 else "laugh",
                arms="panic" if u < .5 else "out", t=T, z=z)
            tumble("me", T, .15); swim_legs("me", T)
        elif sc == "clouds":
            mx, my, mz = 4, 11, 39.5
            w.look_at(cam, lerp((-5, -2, 43), (-4, 0, 43.5), ease(u)), (mx + 2, my + 4, mz + 4))
            put("me", (mx, my), face_to(mx, my, -5, -2), face="laugh", arms="reach", t=T, z=mz + .3 * math.sin(T * 2))
            tumble("me", T, .1); swim_legs("me", T)
        elif sc in ("stuck", "night"):
            float_world(14, T)
            if sc == "stuck":
                sky_eve(.25 * u)
                w.look_at(cam, lerp((30, -18, 34), (24, -10, 30), ease(u)), (0, 32, 14))
                sky_people(T, (24, -10), faces="flat" if u < .5 else "sad")
                put("me", ME_SKY[:2], face_to(0, 26, 24, -10), face="sad", arms="out", t=T, z=ME_SKY[2]); tumble("me", T, .1)
            else:
                kk = .25 + .75 * ease(u)
                sky_eve(kk)
                tower["hour"].rotation_euler = (0, math.radians(120 + 60 * ease(u)), 0)
                w.look_at(cam, (9, TY - 40, 14), (0, TY - 2.6, 17))
                for i, nm in enumerate(NPC[:5]):
                    x = (-9, 9, -6, 7, -4)[i]; y = TY - 12 - i * 1.5; z = (10, 15, 21, 25, 26)[i]
                    put(nm, (x, y), face_to(x, y, 9, TY - 40), face="sad", arms="out", t=T + i, z=z + .4 * math.sin(T + i))
                    tumble(nm, T, .15); swim_legs(nm, T + i)
        elif sc in ("look", "huss"):
            sky_eve(1); float_world(14, T)
            mx, my, mz = ME_SKY
            if sc == "look":
                w.look_at(cam, lerp((9, 12, 20), (6, 16, 18.5), ease(u)), (0, 28, 17))
                sky_people(T, (0, 0), faces="sad", at_me=True)
                put("me", (mx, my), face_cam=True, face="flat" if u < .6 else "closed", arms="down", t=T, z=mz)
                if u > .6: C["me"].torso.scale = (1.05, 1.1, 1.05)
            else:
                drop = (k + 1) * .5 if k >= 0 else 0
                eye = shake((0, 15.5, 18.2 - drop), .3 * hit, T)
                w.look_at(cam, eye, (0, 26, 18.5 - drop))
                sky_people(T, (0, 0), faces="shock", at_me=True, drop=drop, arms="up" if hit > .2 else "out")
                put("me", (mx, my), face_cam=True, face="yell" if hit > .2 else "flat",
                    arms="out" if hit > .1 else "down", t=T, z=mz - drop)
        elif sc == "fall":
            sky_day()
            v = min(1, u / .55)
            g = 1 - v * v
            float_world(14 * g, T)
            land = u > .55
            eye = (0, -4, 9) if not land else shake((0, -4, 9), .5 * max(0, 1 - (u - .55) / .2), T)
            w.look_at(cam, eye, (0, 22, 5 + 6 * g))
            for i, nm in enumerate(NPC[:6]):
                x = (-7, 7, -3, 3.5, -5, 5)[i]; y = 10 + i * 3
                put(nm, (x, y), face_to(x, y, 0, -4), face="shock" if not land else "laugh", arms="panic" if not land else "up",
                    t=T + i, z=.18 + (10 + i * 2) * g)
            put("me", (0, 14), face_to(0, 14, 0, -4), face="yell" if not land else "laugh", arms="panic" if not land else "up",
                t=T, z=.18 + 16 * g)
        elif sc == "land":
            gx, gy = -2.5, 27
            w.look_at(cam, lerp((2, 19, 4.2), (1.5, 20, 4.0), ease(u)), (gx, gy, 3.2))
            show(chair, (gx, gy, .18), (0, 0, math.radians(face_to(gx, gy, 2, 19)) + math.pi))
            put("gran", (gx, gy - .2), face_to(gx, gy, 2, 19), face="smile", arms="dig", t=T * .5, z=.6)
            C["gran"].legL.rotation_euler = (math.radians(-90), 0, 0); C["gran"].legR.rotation_euler = (math.radians(-90), 0, 0)
            bpy.context.view_layer.update()
            hr = C["gran"].handR.matrix_world.translation; hl = C["gran"].handL.matrix_world.translation
            yp = (hr + hl) / 2; show(yarn, (yp[0], yp[1], yp[2] - 1.1), (0, 0, C["gran"].root.rotation_euler[2] + math.sin(T * 6) * .2))
        elif sc == "splash":
            px, py = POOL
            v = ease(min(1, u / .3))
            w.look_at(cam, (25, 31, 12), (px, py, 1.5))
            if v < 1:
                show(bubble, (px, py, 8 - 7.5 * v), scale=(1, 1, 1 - .85 * v))
            else:
                sp = min(1, (u - .3) / .5)
                for q, d in enumerate(drops):
                    a = q / len(drops) * 6.283
                    r = 1 + 7 * sp
                    show(d, (px + r * math.cos(a), py + r * math.sin(a) * .7, .5 + 6 * sp * (1 - sp) * 2), scale=1 - .7 * sp)
            for nm, dx, dy in (("n7", -1.5, 0), ("sw", 1.5, .8)):
                put(nm, (px + dx, py + dy), face_to(px + dx, py + dy, 25, 31), face="laugh", arms="up", t=T, z=-1.6 + .2 * math.sin(T * 3))
        elif sc == "mouth":
            mx, my = 1.5, 12
            w.look_at(cam, (4.2, 6.5, 5.2), (mx, my, 4.6))
            v = min(1, u / .45)
            bpy.context.view_layer.update()
            if v < 1:
                put("me", (mx, my), face_to(mx, my, 4.2, 6.5), face="shock", arms="down", t=T)
                show(slice_, (mx, my - .4, 4.9 + 7 * (1 - v * v)), (math.radians(80), T * 3, 0))
            else:
                put("me", (mx, my), face_to(mx, my, 4.2, 6.5), face="laugh" if int(T * 4) % 2 else "closed", arms="eat", t=T)
                bpy.context.view_layer.update()
                hr = tuple(C["me"].handR.matrix_world.translation); show(slice_, (hr[0], hr[1], hr[2] + .2), (math.radians(80), 0, 0))
        elif sc == "hero":
            w.look_at(cam, lerp((0, 0, 4.6), (0, 2, 4.8), ease(u)), (0, 14, 4.6))
            put("me", (0, 12), face_cam=True, face="laugh", arms="up", t=T, jump=abs(math.sin(T * 3)) * 1.2)
            for i, nm in enumerate(NPC):
                x = (-5, 5, -3, 3, -6.5, 6.5, -1.5, 1.5)[i]; y = (16, 16, 18, 18, 19, 19, 21, 21)[i]
                put(nm, (x, y), face_cam=True, face="laugh", arms="up", t=T + i, jump=abs(math.sin(T * 4 + i)) * .8)
        elif sc == "double":
            w.look_at(cam, lerp((0, 21, 4.8), (0, 22.5, 4.8), ease(u)), (0, 29, 4.6))
            show(podium, (0, 28, .18), (0, 0, 0))
            put("mayor", (0, 29.5), face_cam=True, face="laugh", arms="wave", t=T)
            for i, nm in enumerate(NPC[:3]):
                x = (-4, 4, -2.5)[i]
                put(nm, (x, 25), face_to(x, 25, 0, 29.5), face="shock", arms="panic" if u > .5 else "down", t=T + i)
        elif sc == "weights":
            gx, gy = 0, 12
            v = .5 + .5 * math.sin(T * 3)
            w.look_at(cam, lerp((2.5, 1.5, 5.2), (2, 2.5, 5.2), ease(u)), (gx, gy, 5))
            put("gran", (gx, gy), face_cam=True, face="yell" if v > .5 else "angry", arms="up", t=0, jump=0)
            C["gran"].armL.rotation_euler = (0, math.radians(110 + 60 * v), 0)
            C["gran"].armR.rotation_euler = (0, -math.radians(110 + 60 * v), 0)
            bpy.context.view_layer.update()
            hr = C["gran"].handR.matrix_world.translation; hl = C["gran"].handL.matrix_world.translation
            show(dumb, tuple((hr + hl) / 2), (0, 0, C["gran"].root.rotation_euler[2]))
            put("me", (3.5, 15), face_cam=True, face="shock", arms="down", t=T)

        env["scene"].render.filepath = path
        bpy.ops.render.render(write_still=True)
        if fi % 20 == 0: print(f"frame {fi}/{n_frames}", flush=True)

if __name__ == "__main__":
    hc.SCRIPT = SCRIPT
    mode = sys.argv[1]
    if mode == "prep": hc.prep(sys.argv[sys.argv.index("--voice") + 1])
    elif mode == "render": render()
    elif mode == "encode": hc.encode()
