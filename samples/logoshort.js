// Short vertical: 6 logos en 3 segundos cada uno.
import { createRenderer } from './logo.js';
export const W = 1080, H = 1920;
export async function init(g, params) {
  const logos = await (await fetch('/logos.json')).json();
  const r = createRenderer(W, H, { logos, perTier: { 'FÁCIL': 2, 'MEDIO': 2, 'DIFÍCIL': 1, 'IMPOSIBLE': 1 }, seed: Number(params.get('cfg') || 1),
    intro: 2.2, tierCard: 0, reveal: 1.9, gap: 0.3, outro: 3.5, timeScale: 0.75 });
  return { r, dur: r.plan.dur };
}
export function frame(g, t, f, st, ev) { st.r.frame(g, t, f, ev); }
