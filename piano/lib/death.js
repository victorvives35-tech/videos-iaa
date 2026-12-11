// Cartoon death package: camera punch, manga impact lines, shockwave ring, onomatopoeia, rising soul.
import {THREE, makeMesh, M, RB, clamp, easeOutBack, W, H} from '/lib/lib.js';

export function makeDeath(scene, {fx, camera, soulColor = 0xffffff}) {
  const mesh = makeMesh(scene);
  const ring = mesh(new THREE.TorusGeometry(1, 0.08, 8, 48), new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false}), 0, -50, 0, scene, false);
  ring.rotation.x = Math.PI / 2;
  // soul: ghost + halo + wings
  const soul = new THREE.Group(); scene.add(soul); soul.visible = false;
  const ghostMat = new THREE.MeshStandardMaterial({color: soulColor, emissive: 0xdfe8ff, emissiveIntensity: 0.5, transparent: true, opacity: 0.8, roughness: .4, depthWrite: false});
  mesh(new THREE.SphereGeometry(0.42, 20, 14), ghostMat, 0, 0.55, 0, soul, false);
  const tail = mesh(new THREE.ConeGeometry(0.42, 0.9, 20, 1, true), ghostMat, 0, 0.0, 0, soul, false); tail.rotation.x = Math.PI;
  [-0.14, 0.14].forEach(x => mesh(new THREE.SphereGeometry(0.06, 10, 8), M(0x111111), x, 0.62, 0.38, soul, false));
  const mouth = mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), M(0x111111), 0, 0.46, 0.4, soul, false); mouth.rotation.z = Math.PI;
  const halo = mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 28), new THREE.MeshStandardMaterial({color: 0xffd84a, emissive: 0xffc928, emissiveIntensity: 1.2}), 0, 1.12, 0, soul, false);
  halo.rotation.x = Math.PI / 2;
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); soul.add(w); w.position.set(s * 0.32, 0.45, -0.15);
    const f = mesh(new THREE.SphereGeometry(0.32, 14, 10), new THREE.MeshStandardMaterial({color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .35, transparent: true, opacity: .9}), s * 0.28, 0.05, 0, w, false);
    f.scale.set(1, 0.55, 0.15); return w; });
  const hand = mesh(new THREE.SphereGeometry(0.11, 10, 8), ghostMat, 0.45, 0.6, 0.1, soul, false);
  const baseFov = camera.fov;

  function onoma(text, q, color = '#ffd21a', at = null, sc = 1) {
    const p = clamp(q / 0.18), out = clamp((0.85 - q) / 0.2); if (out <= 0) return;
    const s = easeOutBack(p) * out * sc; fx.save(); fx.translate(at ? at[0] : W / 2, at ? at[1] : H * 0.47); fx.rotate(-0.12); fx.scale(s, s);
    // starburst
    fx.beginPath(); const n = 16; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 250 : 340 + (i % 4 ? 0 : 30);
      fx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.78); }
    fx.closePath(); fx.fillStyle = '#ff3d3d'; fx.fill(); fx.lineWidth = 14; fx.strokeStyle = '#1a1a2e'; fx.stroke();
    fx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + 0.1, r = i % 2 ? 190 : 260; fx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.78); }
    fx.closePath(); fx.fillStyle = color; fx.fill();
    fx.font = '800 150px B'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineWidth = 18; fx.strokeStyle = '#1a1a2e'; fx.lineJoin = 'round';
    fx.strokeText(text, 0, 14); fx.fillStyle = '#ffffff'; fx.fillText(text, 0, 14); fx.restore();
  }
  function burst(q) { // manga focus lines
    const a = clamp(1 - q / 0.35); if (a <= 0) return; fx.save(); fx.translate(W / 2, H * 0.5); fx.fillStyle = `rgba(10,10,20,${0.75 * a})`;
    for (let i = 0; i < 70; i++) { const ang = i / 70 * Math.PI * 2 + Math.sin(i * 12.9) * 0.03, r0 = 420 + Math.abs(Math.sin(i * 7.3)) * 300, w = 0.012 + Math.abs(Math.sin(i * 3.1)) * 0.02;
      fx.beginPath(); fx.moveTo(Math.cos(ang - w) * 1400, Math.sin(ang - w) * 1400); fx.lineTo(Math.cos(ang) * r0, Math.sin(ang) * r0); fx.lineTo(Math.cos(ang + w) * 1400, Math.sin(ang + w) * 1400); fx.fill(); }
    fx.restore();
  }
  return {
    // call every frame AFTER setCam. pos: impact point (THREE.Vector3). soulPos: where the soul starts.
    // wordAt: [x, y] canvas centre of the onomatopoeia (default: middle of the frame) so it does not cover the victim; wordScale; ring: false hides the shockwave ring.
    update(t, IMPACT, pos, {word = '¡PLAF!', color, soulStart = IMPACT + 0.6, soulPos = pos, ringSize = 3, punch = 0.16, wordAt = null, wordScale = 1, ring: showRing = true} = {}) {
      const q = t - IMPACT;
      camera.fov = baseFov * (q >= 0 ? 1 - punch * Math.exp(-q * 5) : 1); camera.updateProjectionMatrix();
      ring.position.y = -50; soul.visible = false;
      if (showRing && q >= 0 && q < 0.7) { ring.position.set(pos.x, pos.y + 0.05, pos.z); ring.scale.setScalar(0.5 + ringSize * (1 - Math.exp(-q * 6))); ring.material.opacity = 0.85 * (1 - q / 0.7); }
      if (q >= 0) { if (q < 0.06) { fx.fillStyle = 'rgba(255,255,255,0.9)'; fx.fillRect(0, 0, W, H); } burst(q); onoma(word, q, color, wordAt, wordScale); }
      const sq = t - soulStart;
      if (sq >= 0) { soul.visible = true; const f = clamp(sq / 0.4);
        soul.position.set(soulPos.x + Math.sin(sq * 2.2) * 0.25, soulPos.y + 0.4 + sq * 0.95, soulPos.z + 0.2);
        soul.scale.setScalar(0.3 + 0.7 * easeOutBack(f)); soul.rotation.z = Math.sin(sq * 2.2) * 0.12; soul.rotation.y = Math.atan2(camera.position.x - soul.position.x, camera.position.z - soul.position.z) + Math.sin(sq * 1.3) * 0.2;
        ghostMat.opacity = 0.8 * f; wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (0.4 + Math.sin(sq * 16) * 0.5));
        hand.position.set(0.48, 0.75 + Math.sin(sq * 10) * 0.1, 0.1); halo.rotation.z = sq * 2; }
    },
    soul,
  };
}
