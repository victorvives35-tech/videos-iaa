// YouTube thumbnail (one still):  node src/render/still.cjs src/shots/thumb.js build/thumb "thumb@1"
import { mesh, geo, toon, glow, W, H } from '../engine/core.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import * as ui from '../engine/ui.js';
const PI = Math.PI;

export const shots = [{ id: 'thumb', start: 0, end: 2,
  build(S) {
    const R = { hero: cast('mango') }; S.scene.add(R.hero.root);
    mesh(geo.plane(60, 30), toon(0x151b3d, { rim: 0, flat: 1 }), { parent: S.scene, pos: [0, 6, -5], cast: false });
    mesh(geo.plane(60, 60), toon(0x10142c, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
    R.g1 = glow(0x63f5e1, 7, 0.5, { pos: [-2.6, 1.0, -3.5] }); S.scene.add(R.g1);
    R.g2 = glow(0xff8a3c, 5, 0.28, { pos: [1.2, 1.5, -3.2] }); S.scene.add(R.g2);
    return R;
  },
  update(S, t, R) {
    const h = R.hero;
    S.stage.look({ skyTop: 0x0c1030, skyBottom: 0x1a2150, lightCol: 0xfff1de, shadeCol: 0x4a3a86, skyCol: 0x5a6ab0, groundCol: 0x10142c, rimCol: 0x63f5e1, rim: 1.15, fogNear: 60, fogFar: 120 });
    S.stage.light([-0.55, 0.5, 1], [0, 1, 0], 2.5);
    h.reset(t).idle(t, 0.2); h.mood([[0, 'shock']], t); h.p.yaw = -0.3; h.p.lookX = -0.62; h.p.lookY = -0.12; h.p.sweat = 1; h.p.lean = 0.04; h.apply();
    const hc = h.headWorld(0, 0.02, 0);
    S.stage.cam([hc.x - 0.56, hc.y + 0.03, hc.z + 2.35], [hc.x - 0.5, hc.y - 0.01, hc.z], 26);
    for (const sd of [-1, 1]) {                                                    // the smiley, reflected in both eyes
      const e = S.stage.project(h.headWorld(sd * 0.158, 0.035, 0.4)), q = S.stage.project(h.headWorld(sd * 0.158 + 0.15, 0.035, 0.4)), r = Math.hypot(q[0] - e[0], q[1] - e[1]);
      S.ov.add((c) => { c.save(); c.globalAlpha = 0.92; drawAIFace(c, e[0] - r * 0.18, e[1], r * 0.5); c.restore(); });
    }
    S.ov.add((c) => {
      const g = c.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, 'rgba(9,11,30,0.78)'); g.addColorStop(1, 'rgba(9,11,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 1100, H);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.font = `900 236px ${FONT}`;
      for (const [txt, y, col] of [['it asked', 372, '#ffffff'], ['nicely.', 612, '#63f5e1']]) {
        c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.strokeStyle = '#0b0e24'; c.lineWidth = 26; c.strokeText(txt, 92, y);
        c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(txt, 92, y);
      }
      ui.drawAIButton(c, 500, 842, 800, { label: 'let AI handle it?', glow: 1, hover: 1 });
    });
    ui.cursor(S, 1, { path: [[0, 792, 868], [2, 792, 868]], size: 1.5 });
    S.ov.add((c) => { const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(4,5,14,0)'); g.addColorStop(1, 'rgba(4,5,14,0.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  } }];
export const END = 2;
