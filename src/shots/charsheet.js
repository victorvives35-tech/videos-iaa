// Character sheet program: used to check Mango's design and expressions.
import { THREE, mesh, geo, toon, group, V3, kf, clamp } from '../engine/core.js';
import { Hero, EXPR, GEST } from '../engine/hero.js';

const names = Object.keys(EXPR);
const gest = ['rest', 'hips', 'shrug', 'up', 'pointL', 'wave', 'think', 'holdBoth', 'pointFwd', 'cheeks', 'balance', 'reachUpR'];
export const shots = [0, 1, 2].map((k) => ({
  id: 'sheet' + k, start: k, end: k + 1,
  build(S) {
    S.stage.look({ skyTop: 0x6c5ce7, skyBottom: 0xa29bfe, shadeCol: 0x8f86c9 });
    S.stage.light([0.5, 0.8, 0.6], [0, 0.6, 0], 5);
    mesh(geo.plane(40, 40), toon(0x8d83e8), { parent: S.scene, rot: [-Math.PI / 2, 0, 0], cast: false });
    const hs = [];
    const n = k === 0 ? 1 : 6;
    for (let i = 0; i < n; i++) { const h = new Hero({ seed: i + 1 }); S.scene.add(h.root); hs.push(h); }
    return { hs };
  },
  update(S, t, st) {
    if (k === 0) {
      const h = st.hs[0]; h.reset(0.2).express('happy'); h.p.yaw = 0.35; h.p.lookX = -0.4; h.gesture('wave'); h.apply();
      S.stage.cam([0.2, 1.05, 3.6], [0, 0.78, 0], 30);
    } else {
      st.hs.forEach((h, i) => {
        h.reset(0.2); const idx = (k - 1) * 6 + i;
        h.express(names[idx % names.length]); h.gesture(gest[idx % gest.length]);
        h.p.x = (i % 3 - 1) * 1.25; h.p.z = i < 3 ? 0 : -1.6; h.p.y = i < 3 ? 0 : 0; h.p.yaw = (1 - i % 3) * 0.25; h.p.blink = 0;
        h.apply();
        const [x, y] = S.stage.project(h.headWorld(0, 0.62, 0));
        S.ov.label({ text: names[idx % names.length], x, y, size: 40, t: 1, t0: 0 });
      });
      S.stage.cam([0, 1.7, 6.2], [0, 0.85, -0.6], 30);
    }
  },
}));
