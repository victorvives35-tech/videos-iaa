(() => {
  const ph = (c, col = '#2b3a7a') => { const L5 = SET.gym(c.T, { broken: c.i > 9 ? 1 : 0, angle: c.i > 10 ? 'door' : 'floor' }); const p = L5.at.stand;
    L5.add(G(p[0], p[1], 1, 0, O5(q => ({ expr: 'worried', armL: 'up', armR: 'up' }), c)) + G(p[0] + 420, p[1], 1, 0, person(RIG.merge(CHAD5, { expr: 'smug', armR: 'point', itemR: G(0, 0, 1, 30, swatter()) }), c)));
    return shot(c, [[0, ...CAM.wide()]], L5); };
  const ART = {}; for (const s of EP.scenes) ART[s.id] = ph;
  ART.chose = c => choseCard(c, { word: 'GYM', icon: G(0, 0, 2.6, 0, dumbbell(0, 0, 1, 0)), wordAt: c.w('gym!') });
  const V = { a: { word: 'CRACK', sub: 'CHAD POPS THEM BACK', draw: c => O5({ expr: 'scared', armL: 'up', armR: 'up' }, c) }, b: { word: 'YOGA', sub: "ZOE'S HOT CLASS. SAME HOODIE", draw: c => O5({ expr: 'love', armL: 'up', armR: 'up' }, c) } };
  ART.choice = c => voteSplit(c, { ...V, k: c.t / .4 }); ART.optA = c => voteSplit(c, { ...V, lit: 1 }); ART.optB = c => voteSplit(c, { ...V, lit: 2 }); ART.outro = c => voteSplit(c, V);
  ART.$bars = c => c.id === 'hook' || c.id === 'day' ? [{ label: 'SWEAT', icon: 'drop', k: .8, text: '99', col: '#6fd3ff' }] : c.id === 'flylift' ? [{ label: 'FLY LVL', icon: 'fly', k: 1, text: '99', col: '#9be564' }, { label: 'OTIS LVL', icon: 'arm', k: .04, text: '1' }] : [];
  window.ART = ART;
})();
