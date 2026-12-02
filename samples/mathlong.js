// Vídeo largo horizontal: 40 preguntas (10 por dificultad).
import { createRenderer } from './math.js';
export const W = 1920, H = 1080;
export async function init(g, params) {
  const r = createRenderer(W, H, { perTier: { 'FÁCIL': 10, 'MEDIO': 10, 'DIFÍCIL': 10, 'IMPOSIBLE': 10 }, seed: Number(params.get('cfg') || 1) });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
