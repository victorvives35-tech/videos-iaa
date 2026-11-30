const L = require('./lib'); const C = require('./chars');
module.exports = { sheet: () => ({ layers: [{ name: 'all', svg: L.wrap(L.full('#2a3a3a') +
  `<g transform="translate(260,330) scale(1.5)">${C.rickHead({ expr: 'smug' })}</g><g transform="translate(600,330) scale(1.5)">${C.rickHead({ expr: 'angry' })}</g><g transform="translate(940,330) scale(1.5)">${C.rickHead({ expr: 'sad' })}</g>` +
  C.rick(1350, 1200, { k: 1.25, expr: 'smug', prop: C.portalGun(120, -430, 0.7) }) + C.portal(1850, 650, 220) + C.MORTY(1700, 1200, 1) +
  C.BETH(150, 1200, 0.8) + C.SUMMER(330, 1200, 0.8) + C.JERRY(520, 1200, 0.8) + C.birdperson(720, 1200, 0.8) + C.squanchy(900, 1200, 0.7) + C.meeseeks(1050, 1200, 0.8) + C.pickleRick(2080, 1000, 0.5) + C.DIANE(1980, 1200, 0.6)) }] }) };
