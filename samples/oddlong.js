// Vídeo largo horizontal: 40 niveles (10 por dificultad).
import { createRenderer, levelList } from './odd.js';
export const W = 1920, H = 1080;
export async function init(g, params) {
  const seed = Number(params.get('cfg') || 1);
  const levels = levelList({ 'FÁCIL': 10, 'MEDIO': 10, 'DIFÍCIL': 10, 'IMPOSIBLE': 10 },
    { 'FÁCIL': { cols: 8, rows: 4 }, 'MEDIO': { cols: 10, rows: 5 }, 'DIFÍCIL': { cols: 12, rows: 6 }, 'IMPOSIBLE': { cols: 14, rows: 7 } }, seed);
  const r = createRenderer(W, H, { levels, seed });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
