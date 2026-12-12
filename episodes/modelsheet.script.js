// Model sheet: not an episode. A test reel for engine/rig.js (expressions, acting helpers, locomotion, mannerisms, lip-sync).
// Render with: node engine/render.js modelsheet sheet 0.5   |   node engine/render.js modelsheet strip 30.0-30.4
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'modelsheet', day: 0, daysLeft: 30, glow: [0, 0], lead: 0,
  vox: { ms_a: ['otis', 'Okay. So this is me talking. Hello!'], ms_b: ['zoe', 'Whoa, your mouth moves now!'], ms_c: ['otis', 'I KNOW. It is AMAZING.'] },
  scenes: ['faces1', 'faces2', 'faces3', 'morph', 'acts1', 'acts2', 'acts3', 'acts4', 'acts5', 'acts6', 'acts7', 'hands', 'turn', 'walk', 'manner', 'cat', 'talk']
    .map(id => ({ id, nohud: 1, say: id })),
};
