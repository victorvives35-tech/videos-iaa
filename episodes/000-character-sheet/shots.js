const views = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const faces = ['happy', 'serious', 'surprised', 'angry'];
export default {
  cast: {},
  videos: {
    sheet: [
      { set: 'studio', from: 0, to: 4, run(S, t) { const r = S.chars.rix; r.place(0, 0, 0, views[Math.floor(t)]); r.set({ aR: { sx: 1.25, sz: 0.45, el: 0.3 }, blink: false }); S.cam([0, 1.6, 9.5], [0, 1.45, 0], 26); } },
      { set: 'studio', from: 4, to: 8, run(S, t) { const r = S.chars.rix; r.place(0, 0, 0, 0); r.expr(faces[Math.floor(t)]); r.set({ aR: { sx: 1.25, sz: 0.45, el: 0.3 }, blink: false }); S.cam([0, 1.9, 6], [0, 1.75, 0], 26); } },
    ],
  },
};
