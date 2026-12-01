import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Captions, FPS, Label, ProgressBar, Scene, Sfx, VoiceTrack, Vignette, clamp, ease, fontFamily, getScenes, lerp, mixColor, wordTime} from './common';

const {scenes, total} = getScenes('ocean');
export const OCEAN_FRAMES = total;
const S = Object.fromEntries(scenes.map((s) => [s.id, s])) as Record<string, Scene>;
const TARGET: Record<string, number> = {hook: 3, d40: 40, d332: 332, d828: 828, d2000: 2000, d3800: 3800, d10900: 10935, end: 10935};

// world mapping depth(m) -> px
const Y = (d: number) => (d < 0 ? d * 40 : 3000 * Math.log10(1 + d / 10) + 0.12 * d);

const depthAt = (t: number) => {
  if (t < S.hook.start + 1.2) return interpolate(t, [0, S.hook.start + 1.2], [-14, -14], clamp);
  let d = -14;
  scenes.forEach((sc, i) => {
    const prev = i === 0 ? -14 : TARGET[scenes[i - 1].id];
    const t0 = i === 0 ? S.hook.start + 1.2 : sc.start - 0.25;
    const dur = i === 0 ? 1.4 : Math.min(2.6, sc.dur * 0.55);
    if (t >= t0) d = interpolate(t, [t0, t0 + dur], [prev, TARGET[sc.id]], {...clamp, easing: ease});
  });
  return d;
};

const STOPS: [number, string][] = [[-1, '#1fa2d6'], [0, '#1fa2d6'], [40, '#127bb0'], [200, '#0a4f80'], [600, '#062c4e'], [1000, '#031a30'], [2000, '#020f1f'], [4000, '#01070f'], [11000, '#000307']];
const colorAt = (d: number) => {
  for (let i = 1; i < STOPS.length; i++) if (d <= STOPS[i][0]) return mixColor(STOPS[i - 1][1], STOPS[i][1], (d - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]));
  return STOPS[STOPS.length - 1][1];
};
const zone = (d: number) => d < 200 ? 'SUNLIGHT ZONE' : d < 1000 ? 'TWILIGHT ZONE' : d < 4000 ? 'MIDNIGHT ZONE' : d < 6000 ? 'ABYSSAL ZONE' : 'HADAL ZONE';

const CY = 900; // screen y of camera depth

const Diver: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <g transform={`rotate(${Math.sin(frame / 20) * 3})`}>
      <rect x={-70} y={-48} width={150} height={34} rx={17} fill="#e8c547" />
      <ellipse cx={0} cy={0} rx={120} ry={36} fill="#0b2233" />
      <circle cx={-140} cy={-6} r={34} fill="#0b2233" />
      <rect x={-172} y={-22} width={40} height={22} rx={8} fill="#7fd0ff" opacity={0.8} />
      <path d={`M100,-10 L220,${-30 + Math.sin(frame / 6) * 18} L300,${-50 + Math.sin(frame / 6) * 30} L290,${-10 + Math.sin(frame / 6) * 30} L210,${10 + Math.sin(frame / 6) * 12} Z`} fill="#0b2233" />
      <path d={`M100,15 L220,${30 - Math.sin(frame / 6) * 18} L300,${40 - Math.sin(frame / 6) * 30} L290,${70 - Math.sin(frame / 6) * 30} L210,${50 - Math.sin(frame / 6) * 12} Z`} fill="#0b2233" />
      <path d="M-100,20 L-170,60 L-150,70 L-80,35 Z" fill="#0b2233" />
    </g>
    {new Array(8).fill(0).map((_, i) => { const ph = (frame / 40 + i / 8) % 1; return <circle key={i} cx={-170 + Math.sin(ph * 12 + i) * 10} cy={-40 - ph * 420} r={6 + i % 3 * 4} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - ph} />; })}
  </g>
);

const Fish: React.FC<{frame: number; n: number; seed: string; color: string}> = ({frame, n, seed, color}) => (
  <g>{new Array(n).fill(0).map((_, i) => {
    const x = ((random(seed + i) * 1400 - frame * (2 + random(seed + 'v' + i) * 2)) % 1400 + 1400) % 1400 - 160;
    const y = random(seed + 'y' + i) * 260 + Math.sin(frame / 10 + i) * 8;
    const s = 0.6 + random(seed + 's' + i) * 0.8;
    return <g key={i} transform={`translate(${x},${y}) scale(${s})`}><ellipse cx={0} cy={0} rx={34} ry={13} fill={color} /><path d={`M30,0 L58,${-14 + Math.sin(frame / 3 + i) * 4} L58,${14 + Math.sin(frame / 3 + i) * 4} Z`} fill={color} /></g>;
  })}</g>
);

const Jelly: React.FC<{frame: number; x: number; y: number; s: number; c: string; i: number}> = ({frame, x, y, s, c, i}) => {
  const p = Math.sin(frame / 12 + i) * 0.08;
  return (
    <g transform={`translate(${x},${y + Math.sin(frame / 30 + i) * 20}) scale(${s})`} style={{filter: `drop-shadow(0 0 18px ${c})`}}>
      <path d={`M-60,0 Q-60,${-80 - p * 200} 0,${-80 - p * 200} Q60,${-80 - p * 200} 60,0 Q30,${-12} 0,0 Q-30,-12 -60,0 Z`} fill={c} opacity={0.55} />
      {[-40, -15, 15, 40].map((tx, k) => <path key={k} d={`M${tx},0 q${10 * Math.sin(frame / 8 + k)},40 0,80 q${-10 * Math.sin(frame / 8 + k)},40 0,80`} stroke={c} strokeWidth={4} fill="none" opacity={0.6} />)}
    </g>
  );
};

const Whale = () => (
  <g>
    <path d="M0,60 Q0,0 80,0 L330,0 Q420,0 470,40 Q560,90 680,95 L760,55 L742,110 L775,165 L680,128 Q560,140 420,170 Q300,195 200,185 L60,172 Q0,162 0,120 Z" fill="#1b2b3d" stroke="#4a6a8a" strokeWidth={3} />
    <path d="M18,150 L190,162" stroke="#0d1620" strokeWidth={6} />
    <path d="M230,178 Q250,240 305,222 Q285,196 270,180 Z" fill="#16222f" />
    <circle cx={150} cy={95} r={7} fill="#8fb3d9" />
  </g>
);
const Squid: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <path d="M0,0 Q120,-50 260,-20 L300,0 L260,20 Q120,50 0,0 Z" fill="#7a2e2e" opacity={0.85} />
    {new Array(8).fill(0).map((_, k) => <path key={k} d={`M0,${(k - 3.5) * 4} q-80,${(k - 3.5) * 14 + Math.sin(frame / 7 + k) * 20} -180,${(k - 3.5) * 22} q-60,10 ${-100 - (k % 2) * 80},${Math.sin(frame / 9 + k) * 30}`} stroke="#7a2e2e" strokeWidth={k < 2 ? 5 : 8} fill="none" opacity={0.85} />)}
    <circle cx={40} cy={-4} r={10} fill="#e8d36a" />
  </g>
);
const Titanic = () => (
  <g>
    <path d="M0,40 L40,110 L520,110 L560,40 L540,30 L20,30 Z" fill="#3a2418" stroke="#7a4a2a" strokeWidth={3} />
    <path d="M40,110 L520,110" stroke="#5b0f0f" strokeWidth={14} />
    <rect x={70} y={6} width={380} height={24} fill="#2e2a26" />
    {[110, 200, 290, 380].map((x, i) => <path key={i} d={`M${x},6 L${x + 6},-60 L${x + 46},-60 L${x + 40},6 Z`} fill={i === 0 ? '#3d2c20' : '#2a1d14'} opacity={i === 0 ? 1 : 0.35} transform={i === 0 ? '' : `rotate(${8 + i * 3},${x + 20},6)`} />)}
    {new Array(14).fill(0).map((_, i) => <circle key={i} cx={60 + i * 32} cy={55} r={5} fill="#1a110c" />)}
  </g>
);

const BurjPanel: React.FC<{p: number}> = ({p}) => {
  const H = 820, base = 1220, w = 150;
  const top = base - H;
  const tiers = [[1, 0], [0.82, 0.22], [0.64, 0.42], [0.47, 0.58], [0.32, 0.72], [0.2, 0.82]];
  return (
    <g opacity={p}>
      <line x1={140} y1={top} x2={940} y2={top} stroke="#7fd0ff" strokeWidth={4} strokeDasharray="16 12" />
      <text x={150} y={top - 18} fontFamily={fontFamily} fontWeight={800} fontSize={34} fill="#7fd0ff">SURFACE</text>
      <g transform={`translate(0,${(1 - p) * 400})`}>
        {tiers.map(([sw, h0], i) => { const hh = (i < 5 ? tiers[i + 1][1] : 0.92) - h0; return <rect key={i} x={540 - (w * sw) / 2} y={base - (h0 + hh) * H} width={w * sw} height={hh * H} fill="#c9d6e3" opacity={0.92 - i * 0.04} />; })}
        <rect x={536} y={top} width={8} height={0.08 * H} fill="#c9d6e3" />
        {new Array(40).fill(0).map((_, i) => <line key={i} x1={540 - w / 2 + 6} x2={540 + w / 2 - 6} y1={base - i * 18} y2={base - i * 18} stroke="#5a7a9a" strokeWidth={2} opacity={i * 18 < 0.22 * H ? 0.6 : 0} />)}
      </g>
      <line x1={760} y1={top} x2={760} y2={base} stroke="#ffd43b" strokeWidth={5} />
      <line x1={740} y1={top} x2={780} y2={top} stroke="#ffd43b" strokeWidth={5} /><line x1={740} y1={base} x2={780} y2={base} stroke="#ffd43b" strokeWidth={5} />
      <text x={790} y={(top + base) / 2} fontFamily={fontFamily} fontWeight={900} fontSize={64} fill="#ffd43b">828 m</text>
    </g>
  );
};

const EverestPanel: React.FC<{p: number; frame: number}> = ({p, frame}) => {
  const top = 310, bot = 1110, H = bot - top; // 10,935 m
  const ev = (8849 / 10935) * H * Math.min(1, p * 1.4);
  const wy = top + Math.sin(frame / 8) * 3;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <rect x={120} y={top} width={840} height={H} fill="#03122a" opacity={0.85} rx={20} />
      <path d={`M120,${wy} Q330,${wy - 12} 540,${wy} T960,${wy}`} stroke="#7fd0ff" strokeWidth={5} fill="none" />
      <path d={`M300,${bot} L${540},${bot - ev} L780,${bot} Z`} fill="#6b6f7a" />
      <path d={`M${540 - 60 * (ev / H)},${bot - ev + 60 * (ev / H) * 1.8} L540,${bot - ev} L${540 + 60 * (ev / H)},${bot - ev + 60 * (ev / H) * 1.8} Z`} fill="#f4f7fb" />
      <path d={`M120,${bot} L960,${bot}`} stroke="#c9a46a" strokeWidth={8} />
      <text x={540} y={bot - 30} textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize={44} fill="#fff">EVEREST 8,849 m</text>
      {p > 0.7 && <>
        <line x1={850} y1={top + 8} x2={850} y2={bot - ev} stroke="#ffd43b" strokeWidth={5} strokeDasharray="10 8" />
        <text x={835} y={(top + bot - ev) / 2 + 20} textAnchor="end" fontFamily={fontFamily} fontWeight={900} fontSize={50} fill="#ffd43b">+2,086 m</text>
      </>}
    </g>
  );
};

export const OceanVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const d = depthAt(t);
  const cam = Y(d);
  const sy = (dep: number) => Y(dep) - cam + CY; // screen y of a depth
  const bg = colorAt(Math.max(0, d));
  const bgTop = colorAt(Math.max(0, d - 60));
  const rays = interpolate(d, [0, 250], [1, 0], clamp);
  const pBurj = interpolate(t, [S.d828.start + 0.8, S.d828.start + 2.2], [0, 1], {...clamp, easing: ease}) * interpolate(t, [S.d2000.start - 0.5, S.d2000.start], [1, 0], clamp);
  const pEv = interpolate(t, [wordTime(S.d10900, 'everest') - 0.2, wordTime(S.d10900, 'everest') + 1.8], [0, 1], {...clamp, easing: ease}) * interpolate(t, [S.end.start - 0.3, S.end.start + 0.3], [1, 0], clamp);
  const press = Math.max(1, 1 + Math.max(0, d) / 10);
  const tY = (dep: number) => sy(dep);
  const floorY = sy(3800) + 95;
  const trenchY = sy(10935);
  void floorY;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${bgTop}, ${bg} 50%, ${colorAt(Math.max(0, d + 150))})`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4aa3e8" /><stop offset="1" stopColor="#cfefff" /></linearGradient>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
          <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2620" /><stop offset="1" stopColor="#07080a" /></linearGradient>
        </defs>
        {/* sky above water */}
        {sy(0) > -50 && <>
          <rect x={0} y={sy(0) - 3000} width={1080} height={3000} fill="url(#sky)" />
          <circle cx={930} cy={sy(0) - 640} r={80} fill="#fff6c8" style={{filter: 'blur(4px)'}} />
          <path d={`M0,${sy(0)} ${new Array(28).fill(0).map((_, i) => `Q${i * 40 + 20},${sy(0) + Math.sin(frame / 6 + i) * 14 - 10} ${i * 40 + 40},${sy(0)}`).join(' ')} L1080,${sy(0) + 40} L0,${sy(0) + 40} Z`} fill="#2bb4e8" />
          <path d={`M0,${sy(0)} ${new Array(28).fill(0).map((_, i) => `Q${i * 40 + 20},${sy(0) + Math.sin(frame / 6 + i) * 14 - 10} ${i * 40 + 40},${sy(0)}`).join(' ')}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.8} />
        </>}
        {/* god rays */}
        {rays > 0 && new Array(7).fill(0).map((_, i) => { const x = 80 + i * 160 + Math.sin(frame / 40 + i) * 40; const top = Math.max(-100, sy(0)); return <path key={i} d={`M${x},${top} L${x + 60},${top} L${x + 260},${top + 1500} L${x + 100},${top + 1500} Z`} fill="url(#ray)" opacity={rays * (0.5 + 0.5 * Math.sin(frame / 25 + i * 2))} />; })}
        {/* fish near surface */}
        <g transform={`translate(0,${tY(18)})`} opacity={0.8}><Fish frame={frame} n={14} seed="f1" color="#0d4f78" /></g>
        <g transform={`translate(0,${tY(140)})`} opacity={0.7}><Fish frame={frame} n={10} seed="f2" color="#073a5c" /></g>
        {/* diver */}
        <g transform={`translate(560,${tY(40)})`}><Diver frame={frame} /></g>
        {/* jellyfish twilight */}
        {[[200, 520, 1.1, '#ff7ad9'], [820, 680, 0.8, '#7affef'], [380, 900, 0.7, '#b59bff']].map(([x, dep, s, c], i) => <Jelly key={i} frame={frame} x={x as number} y={tY(dep as number)} s={s as number} c={c as string} i={i} />)}
        {/* whale + squid */}
        <g transform={`translate(${130 + Math.sin(frame / 50) * 20},${tY(2000) - 120})`}><Whale /></g>
        <g transform={`translate(${740},${tY(2000) + 170}) scale(0.9)`}><Squid frame={frame} /></g>
        {/* bioluminescence */}
        {d > 500 && new Array(60).fill(0).map((_, i) => { const dep = 600 + random('bd' + i) * 9800; const y = tY(dep); if (y < -50 || y > 1970) return null; const o = Math.max(0, Math.sin(frame / (6 + random('bf' + i) * 10) + i * 3)); return <circle key={i} cx={random('bx' + i) * 1080} cy={y} r={3 + random('br' + i) * 4} fill={random('bc' + i) > 0.5 ? '#6ffff0' : '#8fa8ff'} opacity={o} style={{filter: 'blur(1.5px)'}} />; })}
        {/* anglerfish lure ~1500 */}
        <g transform={`translate(820,${tY(1300)})`}><circle r={30} fill="#d9fff5" opacity={0.25 + 0.2 * Math.sin(frame / 7)} style={{filter: 'blur(10px)'}} /><circle r={9} fill="#e9fffb" /><path d="M0,0 Q-30,-40 -80,10" stroke="#1d2530" strokeWidth={4} fill="none" /><path d="M-80,10 Q-150,-40 -210,30 Q-150,100 -80,40 Z" fill="#141a22" /></g>
        {/* seafloor + trench */}
        <path d={(() => { const P: [number, number][] = [[-20, 3800], [560, 3800], [600, 3870], [380, 4300], [260, 5500], [200, 7500], [150, 9500], [200, 10935], [880, 10935], [900, 9500], [930, 7000], [990, 5000], [1100, 4300], [1100, 40000], [-20, 40000]];
          return 'M' + P.map(([x, dd]) => `${x},${sy(dd) + (dd === 3800 ? 95 : 0)}`).join(' L') + ' Z'; })()} fill="#2a241d" stroke="#8a7350" strokeWidth={6} strokeLinejoin="round" />
        <path d={`M200,${trenchY} L880,${trenchY}`} stroke="#c9a46a" strokeWidth={10} opacity={0.7} />
        <g transform={`translate(-10,${floorY - 112})`}><Titanic /></g>
        {/* marine snow */}
        {new Array(110).fill(0).map((_, i) => { const yy = (((random('sy' + i) * 2100 - cam * (0.6 + random('sz' + i) * 0.5) - frame * 0.6) % 2100) + 2100) % 2100 - 90; return <circle key={i} cx={random('sx' + i) * 1080 + Math.sin(frame / 30 + i) * 8} cy={yy} r={1 + random('sr' + i) * 3} fill="#fff" opacity={0.15 + random('so' + i) * 0.35} />; })}
        {/* left depth ruler */}
        {[0, 10, 20, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000].map((v) => { const y = sy(v); if (y < -40 || y > 1960) return null; return <g key={v}><line x1={0} x2={60} y1={y} y2={y} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} /><text x={70} y={y + 10} fontFamily={fontFamily} fontWeight={800} fontSize={28} fill="#fff" opacity={0.6}>{v.toLocaleString('en-US')}m</text></g>; })}
        {/* overlays */}
        {pBurj > 0.01 && <BurjPanel p={pBurj} />}
        {pEv > 0.01 && <EverestPanel p={pEv} frame={frame} />}
        {/* right mini-map (linear) */}
        <g transform="translate(1020,380)">
          <rect x={-10} y={0} width={20} height={760} rx={10} fill="#ffffff22" />
          <rect x={-10} y={0} width={20} height={Math.max(0, (Math.max(0, d) / 11000) * 760)} rx={10} fill="#7fd0ff" />
          <circle cx={0} cy={(Math.max(0, d) / 11000) * 760} r={18} fill="#ffd43b" stroke="#000" strokeWidth={4} />
        </g>
      </svg>
      {/* HUD */}
      <div style={{position: 'absolute', top: 70, width: 1080, textAlign: 'center', fontFamily, color: 'white'}}>
        <div style={{fontWeight: 900, fontSize: 150, letterSpacing: -4, lineHeight: 1, textShadow: '0 8px 0 rgba(0,0,0,.4), 0 0 40px rgba(0,0,0,.5)'}}>{d <= 0 ? '0' : `-${Math.round(d).toLocaleString('en-US')}`}<span style={{fontSize: 80}}> m</span></div>
        <div style={{fontWeight: 800, fontSize: 38, letterSpacing: 6, color: '#7fd0ff', marginTop: 8, textShadow: '0 2px 10px rgba(0,0,0,.9), 0 0 3px #000'}}>{zone(Math.max(0, d))} · {press < 10 ? press.toFixed(1) : Math.round(press).toLocaleString('en-US')} ATM</div>
      </div>
      <Label at={S.d332.start + 0.2} text="SCUBA WORLD RECORD" y={1120} size={60} out={S.d828.start - 0.2} />
      <Label at={S.d3800.start + 0.4} text="RMS TITANIC" y={1120} size={70} out={S.d10900.start - 0.1} />
      <Label at={S.d10900.start + 1.2} text="MARIANA TRENCH" y={1160} size={62} color="#ff6b6b" out={S.end.start + 1} />
      <Vignette strength={0.7} />
      <Captions scenes={scenes} y={1330} />
      <ProgressBar total={total} color="#7fd0ff" />
      <VoiceTrack vid="ocean" />
      <Audio src={staticFile('sfx/pad.mp3')} volume={0.18} />
      <Audio src={staticFile('sfx/rumble.mp3')} volume={(f) => interpolate(f / FPS, [S.d828.start, S.d10900.start], [0.05, 0.5], clamp)} />
      <Sfx at={S.hook.start + 1.1} src="whoosh.mp3" volume={0.7} />
      {scenes.slice(1).map((s) => <Sfx key={s.id} at={s.start - 0.3} src="whoosh.mp3" volume={0.3} />)}
      <Sfx at={S.d10900.start + 1.0} src="boom.mp3" volume={0.7} />
    </AbsoluteFill>
  );
};
void lerp; void spring;
