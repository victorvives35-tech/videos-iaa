// Short vertical: 6 preguntas rápidas.
import { createRenderer } from './math.js';
export const W = 1080, H = 1920;
export async function init(g, params) {
  const r = createRenderer(W, H, { perTier: { 'FÁCIL': 2, 'MEDIO': 2, 'DIFÍCIL': 1, 'IMPOSIBLE': 1 }, seed: Number(params.get('cfg') || 1),
    intro: 2.4, tierCard: 0, reveal: 2.4, gap: 0.3, outro: 3.5, timeScale: 0.6 });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
