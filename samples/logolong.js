// Vídeo largo horizontal: 60 logos (15 por dificultad).
import { createRenderer } from './logo.js';
export const W = 1920, H = 1080;
export async function init(g, params) {
  const logos = await (await fetch('/logos.json')).json();
  const r = createRenderer(W, H, { logos, perTier: { 'FÁCIL': 15, 'MEDIO': 15, 'DIFÍCIL': 15, 'IMPOSIBLE': 15 }, seed: Number(params.get('cfg') || 1) });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
