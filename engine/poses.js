// Arm pose presets shared by all episodes. sx = swing forward (0 down, 1.57
// forward, 3.1 up), sz = away from the body, el = elbow bend.
export const ARM = {
  rest: { sx: 0.12, sz: 0.2, el: 0.25 },
  hold: { sx: 1.25, sz: 0.45, el: 0.3 },      // magnifier / prop held up beside the face
  inspect: { sx: 1.0, sz: 0.1, el: 0.55 },    // magnifier held out in front
  point: { sx: 1.5, sz: 0.05, el: 0.0 },      // straight at something
  up: { sx: 2.75, sz: 0.55, el: 0.15 },       // arm in the air
  hip: { sx: -0.25, sz: 0.75, el: 1.5 },
  chin: { sx: 0.9, sz: -0.25, el: 2.1 },      // thinking
  low: { sx: 0.6, sz: 0.2, el: 0.2 },         // prop near the ground (use with lean)
};
export const mixArm = (a, b, k) => ({ sx: a.sx + (b.sx - a.sx) * k, sz: a.sz + (b.sz - a.sz) * k, el: a.el + (b.el - a.el) * k });
