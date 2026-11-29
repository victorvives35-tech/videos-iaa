// Time warp for action beats: real time t -> scene time τ.
// Slow-motion approach, hit-stop at contact, slowed follow-through, then normal speed.
// RI = real time of contact (sync audio/onomatopoeia to it). SI = scene time of contact (use it in scene logic).
export function makeWarp(RI, {pre = 0.6, slow = 0.3, stop = 0.12, post = 0.5, postRate = 0.45} = {}) {
  const A = RI - pre, SI = A + pre * slow;
  const tau = t => {
    if (t < A) return t;
    if (t < RI) return A + (t - A) * slow;
    if (t < RI + stop) return SI;
    if (t < RI + stop + post) return SI + (t - RI - stop) * postRate;
    return SI + post * postRate + (t - RI - stop - post);
  };
  return {tau, SI, RI, slowFrom: A, lag: (RI - SI) + stop + post * (1 - postRate)};
}
// vignette + motion streak overlay for slow-mo moments
export function slowmoOverlay(fx, W, H, k) {
  if (k <= 0) return;
  const g = fx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,10,30,${0.55 * k})`);
  fx.fillStyle = g; fx.fillRect(0, 0, W, H);
}
