// Shared colour palette (display-space hex). Use these names so every set and prop feels like the same film.
export const C = {
  // the AI
  mint: 0x63f5e1, mintD: 0x2fbfae, navy: 0x141a33, panel: 0x2a2d45, panelL: 0x3a3f63,
  // Mango (reserved: nobody else is orange + teal)
  mango: 0xff9a3c, teal: 0x18b7a6,
  // neutrals
  white: 0xffffff, cream: 0xfbf7ef, paper: 0xfff6e6, sand: 0xf3c9a0, grey: 0xc9ced8, steel: 0xb8c2d0, greyD: 0x8d97a8, charcoal: 0x3a3a48, ink: 0x1d1420,
  // warm
  red: 0xe8453c, coral: 0xef6f6c, salmon: 0xffb4a8, pink: 0xff8fb3, orange: 0xf08a52, terracotta: 0xe8743b, yellow: 0xffd166, gold: 0xffc83d,
  // cool
  green: 0x3fae6a, grass: 0x6fcf6a, lime: 0xa8d672, sky: 0x9fdcff, skyD: 0x4f8fe8, blue: 0x3d5afe, periwinkle: 0x6f7fd9, indigo: 0x3d3a8c, purple: 0x9b5de5, lilac: 0xc9c0f2,
  // materials
  wood: 0x9a6240, woodD: 0x84512f, woodL: 0xdba56f, brick: 0xc9654a, asphalt: 0x4a4f63, concrete: 0xcfd3dc, glass: 0xbfe9ff,
};
export const css = (hex) => '#' + hex.toString(16).padStart(6, '0');
