// Death FX v2 (on top of death.js): anime impact frames, debris, chromatic shake, daze stars, tombstone.
import {THREE, makeMesh, M, RB, clamp, easeOutBack, textTexture, W, H} from '/lib/lib.js';

export function makeDeath2(scene, {fx, renderer, debrisColor = 0x9a8a7a}) {
  const mesh = makeMesh(scene);
  // --- impact frames: whole scene drawn as black silhouettes over white, then red ---
  const black = new THREE.MeshBasicMaterial({color: 0x000000});
  let saved = null;
  function impactFrames(q) {
    const on = q >= 0 && q < 0.16;
    if (on && !saved) { saved = {bg: scene.background, fog: scene.fog}; }
    if (on) { scene.overrideMaterial = black; scene.fog = saved.fog ? new THREE.Fog(0, 1e8, 1e9) : null; scene.background = new THREE.Color(q < 0.07 ? 0xffffff : 0xff2340); }
    else if (saved) { scene.overrideMaterial = null; scene.background = saved.bg; scene.fog = saved.fog; saved = null; }
  }
  // --- debris (instanced chunks with gravity and a bounce) ---
  const ND = 60, deb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M(debrisColor, {f: true, r: .9}), ND); deb.castShadow = true; deb.frustumCulled = false; scene.add(deb);
  const DB = []; for (let i = 0; i < ND; i++) { const a = (i * 2.399) % (Math.PI * 2), r = Math.sin(i * 12.9898) * 0.5 + 0.5;
    DB.push({v: new THREE.Vector3(Math.cos(a) * (2 + r * 5), 4 + ((i * 7) % 10) * 0.8, Math.sin(a) * (2 + r * 5)), s: 0.08 + ((i * 13) % 10) / 45, w: new THREE.Vector3(i % 3, (i * 7) % 5, (i * 11) % 4)}); }
  const o = new THREE.Object3D();
  function debris(q, p, scale) { DB.forEach((d, i) => { if (q < 0) { o.position.set(0, -60, 0); } else {
      const g = 14, tq = q, y = d.v.y * tq - 0.5 * g * tq * tq; let yy = y, xz = tq;
      if (y < 0) { const t1 = 2 * d.v.y / g, r = tq - t1; yy = Math.max(0, d.v.y * 0.35 * r - 0.5 * g * r * r); xz = t1 + r * 0.4; }
      o.position.set(p.x + d.v.x * xz * scale * 0.5, p.y + yy * scale * 0.5 + d.s * scale, p.z + d.v.z * xz * scale * 0.5); }
    o.rotation.set(d.w.x * q * 6, d.w.y * q * 6, d.w.z * q * 6); o.scale.setScalar(d.s * scale); o.updateMatrix(); deb.setMatrixAt(i, o.matrix); }); deb.instanceMatrix.needsUpdate = true; }
  // --- tombstone with flowers ---
  const tomb = new THREE.Group(); scene.add(tomb); tomb.visible = false;
  const stone = M(0x8d929a, {r: .9});
  mesh(RB(1.1, 1.6, 0.25, 0.12), stone, 0, 0.8, 0, tomb); { const top = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), stone, 0, 1.55, 0, tomb); top.rotation.x = Math.PI / 2; }
  const rip = mesh(new THREE.PlaneGeometry(0.85, 0.42), new THREE.MeshStandardMaterial({map: textTexture('R.I.P.', {w: 512, h: 256, bg: '#8d929a', fg: '#2a2d33', size: 150}), roughness: .9}), 0, 1.15, 0.14, tomb, false);
  mesh(new THREE.BoxGeometry(1.6, 0.1, 0.9), M(0x6a4a2f, {r: 1}), 0, 0.03, 0.35, tomb);
  [[-0.5, 0xff4f8b], [0, 0xffc928], [0.5, 0x4fd3ff]].forEach(([x, c]) => { mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 5), M(0x2f8f3a), x, 0.25, 0.5, tomb, false); mesh(new THREE.IcosahedronGeometry(0.1, 0), M(c, {f: true}), x, 0.45, 0.5, tomb, false); });
  // --- daze stars ---
  const stars = []; for (let i = 0; i < 5; i++) stars.push(mesh(new THREE.OctahedronGeometry(0.14), M(0xffd21a, {e: 0x664400}), 0, -60, 0, scene, false));

  function chroma(q) { const a = clamp(1 - q / 0.5); if (a <= 0 || q < 0) return;
    fx.save(); fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = 0.18 * a;
    fx.drawImage(renderer.domElement, -14 * a, 0, W, H); fx.globalCompositeOperation = 'source-over'; fx.restore();
    const g = fx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(200,0,30,${0.45 * a})`); fx.fillStyle = g; fx.fillRect(0, 0, W, H); }

  return {
    // pre: call BEFORE renderer.render (impact frames + debris + tomb + stars)
    pre(t, RI, pos, {debrisScale = 1, tombAt = 1e9, tombPos = null, tombRotY = 0, starsAt = null, frames = true} = {}) {
      const q = t - RI;
      if (frames) impactFrames(q); debris(q, pos, debrisScale);
      tomb.visible = t >= tombAt; if (tomb.visible) { const u = clamp((t - tombAt) / 0.35); tomb.position.copy(tombPos || pos); tomb.position.y += (easeOutBack(u) - 1) * 1.4; tomb.rotation.set(0, tombRotY, Math.sin((t - tombAt) * 18) * 0.12 * (1 - u)); }
      stars.forEach((s, i) => { if (!starsAt) { s.position.y = -60; return; } const a = t * 4 + i / 5 * Math.PI * 2; s.position.set(starsAt.x + Math.cos(a) * 0.6, starsAt.y + Math.sin(a * 2) * 0.06, starsAt.z + Math.sin(a) * 0.6); s.rotation.y = t * 5; });
    },
    // post: call AFTER the frame is drawn (overlay on fx canvas) - used via driver hook
    post(t, RI) { chroma(t - RI); },
    reset() { if (saved) { scene.overrideMaterial = null; scene.background = saved.bg; scene.fog = saved.fog; saved = null; } },
    tomb,
  };
}
