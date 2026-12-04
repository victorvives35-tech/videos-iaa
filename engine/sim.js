import * as THREE from 'three';

// Debris physics driven by *simulated* time. Simulated time can stop, run backwards or
// creep; the hero lives in real time. Forward steps integrate; backward steps replay a
// recorded history, so a rewind retraces exactly what happened.

const STRIDE = 10; // p3 v3 rot3 rest1
const G = 9.8;

export class Sim {
  constructor(bodies, tl, { s0 = -0.38, aimAt = 0.7 } = {}) {
    this.bodies = bodies; this.tl = tl; this.s0 = s0; this.aimAt = aimAt;
    this.dt = 1 / 240;
    this.dummy = new THREE.Object3D();
    this._q = new THREE.Quaternion(); this._lie = new THREE.Quaternion(); this._e = new THREE.Euler(); this._c = new THREE.Vector3();
    this.reset();
  }

  reset() {
    const n = this.bodies.length;
    this.state = new Float32Array(n * STRIDE);
    this.bodies.forEach((b, i) => {
      let p = b.p, v = b.v;
      if (b.aim) {
        // launch from aim.from with the velocity that passes through aim.q at simT = aimAt
        const T = this.aimAt - this.s0, g = G * b.gk, f = b.aim.from, q = b.aim.q;
        p = [f[0], f[1], f[2]];
        v = [(q[0] - f[0]) / T, (q[1] - f[1] + 0.5 * g * T * T) / T, (q[2] - f[2]) / T];
      }
      const o = i * STRIDE;
      this.state.set([p[0], p[1], p[2], v[0], v[1], v[2], 0, 0, 0, 0], o);
    });
    this.simT = this.s0;
    this.t = 0;
    this.hist = [];
    this.lastGrav = 1;
    // pre-roll: the blast already happened a moment before the video starts
    while (this.simT < 0) { const d = Math.min(this.dt, -this.simT); this._integrate(d, 1); this.simT += d; this._record(); }
    this.simT = 0;
  }

  _record() { this.hist.push({ s: this.simT, d: this.state.slice() }); }

  _integrate(dS, grav) {
    const st = this.state;
    const float = 1 - grav;
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i], o = i * STRIDE;
      let rest = st[o + 9];
      if (rest && float < 0.01) continue;
      let vx = st[o + 3], vy = st[o + 4], vz = st[o + 5];
      vy -= G * b.gk * grav * dS;
      if (float > 0.01) {
        rest = 0;
        vy += float * b.lift * dS * 1.6;
        const damp = Math.exp(-float * 1.6 * dS);
        vx *= damp; vz *= damp; vy = vy * damp + (1 - damp) * b.lift * 0.6;
      }
      const dr = Math.exp(-b.drag * dS);
      vx *= dr; vy *= dr; vz *= dr;
      let x = st[o] + vx * dS, y = st[o + 1] + vy * dS, z = st[o + 2] + vz * dS;
      const spin = float > 0.01 ? 0.35 : 1;
      st[o + 6] += b.av[0] * dS * spin; st[o + 7] += b.av[1] * dS * spin; st[o + 8] += b.av[2] * dS * spin;
      const floor = b.r;
      if (y < floor) {
        y = floor;
        if (float < 0.01) {
          if (vy < -2.2) { if (this.onHit && !b.inst) this.onHit(b, -vy); vy = -vy * 0.28; vx *= 0.55; vz *= 0.55; }
          else { vx = vy = vz = 0; rest = 1; }
        } else vy = Math.max(vy, 0);
      }
      st[o] = x; st[o + 1] = y; st[o + 2] = z; st[o + 3] = vx; st[o + 4] = vy; st[o + 5] = vz; st[o + 9] = rest;
    }
  }

  _rewindTo(s) {
    const h = this.hist;
    if (!h.length) return;
    s = Math.max(s, h[0].s);
    let lo = 0, hi = h.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (h[mid].s <= s) lo = mid; else hi = mid - 1; }
    const a = h[lo], b = h[Math.min(lo + 1, h.length - 1)];
    const f = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
    const st = this.state;
    for (let k = 0; k < st.length; k++) st[k] = a.d[k] + (b.d[k] - a.d[k]) * ((k % STRIDE) === 9 ? 0 : f);
    // forget the future we just undid
    h.length = lo + 1;
    this.simT = s;
  }

  advanceTo(t) {
    if (t < this.t - 1e-6) this.reset();
    while (this.t < t - 1e-9) {
      const nt = Math.min(t, this.t + this.dt);
      const target = this.tl.simTime(nt);
      const grav = this.tl.gravity(nt);
      const dS = target - this.simT;
      if (dS > 1e-7) { this._integrate(dS, grav); this.simT = target; this._record(); }
      else if (dS < -1e-7) this._rewindTo(target);
      this.t = nt;
    }
  }

  // hero = world position of the hero: loose debris is nudged out of the corridor between
  // the hero's face and the camera, so it never blocks the face in frontal shots.
  apply(hero = null) {
    const st = this.state, d = this.dummy;
    const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    const touched = new Set();
    const sT = this.simT;
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i], o = i * STRIDE;
      let x = st[o], y = st[o + 1], z = st[o + 2];
      let rx = st[o + 6], ry = st[o + 7], rz = st[o + 8];
      if (b.flutter && !st[o + 9]) {
        x += Math.sin(sT * 5 + i) * 0.08; z += Math.cos(sT * 4 + i * 1.3) * 0.06;
        rx += Math.sin(sT * 6 + i) * 0.6;
      }
      if (hero && b.inst) {
        const dx = x - hero.x, dz = z - hero.z;
        const w = sm(0.1, 0.4, dz) * (1 - sm(3.2, 3.8, dz)) * sm(0.6, 0.9, y) * (1 - sm(2.3, 2.6, y));
        if (w > 0) {
          const ax = Math.abs(dx), sg = dx > 0.001 ? 1 : dx < -0.001 ? -1 : (i % 2 ? 1 : -1);
          if (ax < 0.8) x = hero.x + sg * (ax + (0.8 - ax) * w);
        }
      }
      if (b.inst) {
        d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.set(b.s[0], b.s[1], b.s[2]); d.updateMatrix();
        b.inst.setMatrixAt(b.index, d.matrix); touched.add(b.inst);
      } else if (b.kind === 'npc') {
        // tumble around the body centre; near the ground, ease into lying face up
        const q = this._q.setFromEuler(this._e.set(rx, ry, rz));
        const g = 1 - sm(0, 1.4, y - b.r);
        if (g > 0) {
          this._lie.setFromEuler(this._e.set(-Math.PI / 2 + 0.12, 0.9 + i * 2.1, 0, 'YXZ')); // lie face up, then turn
          q.slerp(this._lie, g);
        }
        const c = this._c.set(0, b.centerY || 0, 0).applyQuaternion(q);
        b.obj.quaternion.copy(q);
        b.obj.position.set(x - c.x, y - g * (b.r - 0.34) - c.y, z - c.z);
      } else {
        b.obj.position.set(x, y - (b.centerY || 0), z); b.obj.rotation.set(rx, ry, rz);
      }
    }
    for (const im of touched) im.instanceMatrix.needsUpdate = true;
  }
}
