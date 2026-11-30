// usage: node render_svg.js scenes_module outdir [only_ids...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [mod, out, ...only] = process.argv.slice(2);
  const scenes = require(path.resolve(mod));
  fs.mkdirSync(out, { recursive: true });
  const fontCss = `@font-face{font-family:Anton;src:url(file://${path.resolve(__dirname, '../../alcatraz/fonts/Anton-Regular.ttf')})}@font-face{font-family:Montserrat;src:url(file://${path.resolve(__dirname, '../../alcatraz/fonts/Montserrat.ttf')});font-weight:100 900}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2208, height: 1242 } });
  const manifest = fs.existsSync(path.join(out, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'))) : {};
  for (const [id, fn] of Object.entries(scenes)) {
    if (only.length && !only.includes(id)) continue;
    const sc = fn();
    manifest[id] = { camera: sc.camera || {}, layers: [] };
    for (let i = 0; i < sc.layers.length; i++) {
      const L = sc.layers[i];
      const file = `${id}_${i}_${L.name}.png`;
      await page.setContent(`<html><head><style>${fontCss}html,body{margin:0;background:transparent}</style></head><body>${L.svg}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(out, file), omitBackground: true, clip: { x: 0, y: 0, width: 2208, height: 1242 } });
      manifest[id].layers.push({ file, ...(L.anim || {}) });
    }
    console.log('rendered', id, sc.layers.length);
  }
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
  await browser.close();
})();
