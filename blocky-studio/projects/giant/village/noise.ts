const h3 = (x: number, y: number, z: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const s = (t: number) => t * t * (3 - 2 * t), L = (a: number, b: number, t: number) => a + (b - a) * t;
const n3 = (x: number, y: number, z: number) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z); const e = (k: number) => L(L(h3(X, Y, Z + k), h3(X + 1, Y, Z + k), u), L(h3(X, Y + 1, Z + k), h3(X + 1, Y + 1, Z + k), u), v); return L(e(0), e(1), w); };
/** smooth 3D noise, 0..1 */
export const fbm3 = (x: number, y: number, z: number) => (n3(x, y, z) * 4 + n3(x * 2.1 + 7, y * 2.1, z * 2.1) * 2 + n3(x * 4.3, y * 4.3 + 3, z * 4.3)) / 7;
