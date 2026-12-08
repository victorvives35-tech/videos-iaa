# Render one exported three.js frame (scene.glb + cam.json from export_glb.js) with Blender Cycles (CPU, path traced).
#   blender -b --factory-startup --python blender/cycles_frame.py -- <dir> [samples=64] [scale=100] [hdri=quattro_canti] [exposure=0]
# Lights are rebuilt from cam.json (sun + rim + hemisphere-as-world + the same Poly Haven HDRI), so only the renderer changes.
import bpy, json, math, os, sys, time
from mathutils import Matrix, Quaternion, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
D = argv[0]
SAMPLES = int(argv[1]) if len(argv) > 1 else 64
SCALE = int(argv[2]) if len(argv) > 2 else 100
HDRI = argv[3] if len(argv) > 3 else 'quattro_canti'
EXPO = float(argv[4]) if len(argv) > 4 else 0.0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
meta = json.load(open(os.path.join(D, 'cam.json')))

bpy.ops.wm.read_factory_settings(use_empty=True)
t0 = time.time()
bpy.ops.import_scene.gltf(filepath=os.path.join(D, 'scene.glb'))
print('import s', round(time.time() - t0, 1))
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA'):
        bpy.data.objects.remove(o, do_unlink=True)

# three.js sheen (Charlie, used on the characters' skin/clothes) is much subtler than Blender 4's sheen layer at weight 1:
# scale it down so the characters keep their look instead of turning milky.
for m in bpy.data.materials:
    for n in (m.node_tree.nodes if m.use_nodes else []):
        if n.type == 'BSDF_PRINCIPLED' and 'Sheen Weight' in n.inputs: n.inputs['Sheen Weight'].default_value *= 0.2
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # three.js (Y up) -> Blender (Z up)
v = lambda a: C @ Vector(a)
sc = bpy.context.scene

# camera: same position / orientation / vertical fov
cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.angle_y = math.radians(meta['cam']['fov']); cd.clip_end = 1000
cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
q = meta['cam']['quat']; Rt = Quaternion((q[3], q[0], q[1], q[2])).to_matrix()
cam.matrix_world = Matrix.Translation(v(meta['cam']['pos'])) @ (C @ Rt).to_4x4()
cd.dof.use_dof = True; cd.dof.focus_distance = meta['cam']['focus']; cd.dof.aperture_fstop = 5.6

# sun (shadow caster) + rim, same colour/intensity as the three.js rig (three r155+ intensity == Blender W/m2 irradiance)
def sun(name, d, color, strength, shadow=True, angle=1.5):
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = strength; ld.color = color[:3]; ld.angle = math.radians(angle)
    ld.cycles.cast_shadow = shadow
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o)
    o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); return o
s = meta['sun']
sun('sun', v(s['tgt']) - v(s['pos']), s['color'], s['int'])
sun('rim', -v((-14, 18, -22)), (0.81, 0.886, 1.0), 1.4, shadow=False)

# world: HDRI (same intensity as scene.environmentIntensity) + hemisphere light as a sky/ground gradient (radiance = I/pi)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes; L = nt.links; N.clear()
out = N.new('ShaderNodeOutputWorld')
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(ROOT, 'assets', 'hdri', HDRI + '.hdr'))
b1 = N.new('ShaderNodeBackground'); b1.inputs['Strength'].default_value = meta.get('envInt', 0.85); L.new(env.outputs['Color'], b1.inputs['Color'])
tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; L.new(sep.outputs['Z'], mr.inputs['Value'])
ramp = N.new('ShaderNodeValToRGB'); L.new(mr.outputs['Result'], ramp.inputs['Fac'])
h = meta.get('hemi') or {'sky': [0.87, 0.94, 1.0], 'ground': [0.42, 0.38, 0.31], 'int': 1.15}
ramp.color_ramp.elements[0].color = (*h['ground'], 1); ramp.color_ramp.elements[1].color = (*h['sky'], 1)
b2 = N.new('ShaderNodeBackground'); b2.inputs['Strength'].default_value = h['int'] / math.pi; L.new(ramp.outputs['Color'], b2.inputs['Color'])
add = N.new('ShaderNodeAddShader'); L.new(b1.outputs[0], add.inputs[0]); L.new(b2.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])

# render settings: CPU path tracing, transparent film (the stylised gradient sky is composited back from three.js).
# Ubuntu's Blender has no OpenImageDenoise, so Cycles writes noisy colour + albedo + normal passes (linear EXR -> .npy)
# and blender/post_frame.py denoises them with OIDN and applies the exact three.js ACES tone mapping.
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.use_denoising = False
cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 4; cy.caustics_reflective = cy.caustics_refractive = False
cy.sample_clamp_indirect = 8
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SCALE
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = EXPO
vl = sc.view_layers[0]; vl.cycles.denoising_store_passes = True
sc.use_nodes = True; tr = sc.node_tree; tr.nodes.clear()
rl = tr.nodes.new('CompositorNodeRLayers'); fo = tr.nodes.new('CompositorNodeOutputFile'); fo.base_path = D
fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '32'; fo.format.color_mode = 'RGBA'
fo.file_slots.clear()
for slot, sock in (('color', 'Image'), ('albedo', 'Denoising Albedo'), ('normal', 'Denoising Normal')):
    fo.file_slots.new(slot); tr.links.new(rl.outputs[sock], fo.inputs[slot])
tr.links.new(rl.outputs['Image'], tr.nodes.new('CompositorNodeComposite').inputs[0])
sc.render.filepath = os.path.join(D, 'noisy.png')
t0 = time.time(); bpy.ops.render.render(write_still=True)
print('RENDER_SECONDS', round(time.time() - t0, 1), 'samples', SAMPLES, 'scale', SCALE)
import numpy as np
for slot in ('color', 'albedo', 'normal'):
    f = os.path.join(D, f'{slot}{sc.frame_current:04d}.exr'); im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    np.save(os.path.join(D, slot + '.npy'), a.reshape(h, w, 4)[::-1]); os.remove(f)
print('PASSES_SAVED')
