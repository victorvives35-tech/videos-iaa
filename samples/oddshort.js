// Short vertical: 5 niveles rápidos (fácil → imposible).
import { createRenderer, levelList } from './odd.js';
export const W = 1080, H = 1920;
export async function init(g, params) {
  const seed = Number(params.get('cfg') || 1);
  const levels = levelList({ 'FÁCIL': 1, 'MEDIO': 2, 'DIFÍCIL': 1, 'IMPOSIBLE': 1 },
    { 'FÁCIL': { cols: 6, rows: 8 }, 'MEDIO': { cols: 7, rows: 9 }, 'DIFÍCIL': { cols: 8, rows: 11 }, 'IMPOSIBLE': { cols: 9, rows: 12 } }, seed);
  const r = createRenderer(W, H, { levels, seed, intro: 2.2, tierCard: 0, reveal: 2.0, gap: 0.4, outro: 3.5, timeScale: 0.62 });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
