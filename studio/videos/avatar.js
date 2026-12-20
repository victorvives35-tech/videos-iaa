export default async function ({ core }) {
  const { THREE, setup, person, box, pose } = core;
  const { renderer, scene, camera } = setup({ sky: 0xffc93c, sun: [8, 14, 16] });
  const h = person(scene, { shirt: 0x17a39a, pants: 0x2a3550, vest: 0xffd21f, hat: 0xff7a1a }); h.rotation.y = -Math.PI / 2 + 0.35;
  pose(h, { armR: [0, 0, 0], armL: [-2.6, 0, 0] });
  return { duration: 1, noCaptions: true, update() { camera.position.set(2.2, 2.2, 6.0); camera.fov = 30; camera.updateProjectionMatrix(); camera.lookAt(0, 1.75, 0); renderer.render(scene, camera); } };
}
