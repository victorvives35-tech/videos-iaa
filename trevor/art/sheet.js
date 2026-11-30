const L = require('./lib'); const C = require('./chars');
const S = {};
S.sheet = () => ({ layers: [{ name: 'all', svg: L.wrap(L.full('#3a2a20') +
  `<g transform="translate(260,330) scale(1.7)">${C.trevorHead({ age: 'adult', expr: 'angry' })}</g>` +
  `<g transform="translate(620,330) scale(1.7)">${C.trevorHead({ age: 'adult', expr: 'crazy' })}</g>` +
  `<g transform="translate(980,330) scale(1.7)">${C.trevorHead({ age: 'adult', expr: 'sad' })}</g>` +
  C.trevor(1400, 1200, { k: 1.4, expr: 'crazy', big: true }) + C.trevor(1800, 1200, { k: 1.0, age: 'young', expr: 'neutral' }) + C.trevor(2050, 1200, { k: 1.0, age: 'kid', expr: 'angry', clean: true, shirt: '#5a7aa8', shirtS: '#4a6a98' }) +
  C.MICHAEL(300, 1200, 0.9) + C.FRANKLIN(520, 1200, 0.9) + C.RON(740, 1200, 0.9) + C.WADE(940, 1200, 0.9) + C.LESTER(1140, 1200, 0.8)) }] });
module.exports = S;
