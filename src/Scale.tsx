import React, {useEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Captions, FPS, Label, ProgressBar, Scene, Sfx, Stars, VoiceTrack, Vignette, clamp, ease, fontFamily, getScenes, wordTime} from './common';
import {Globe} from './Globe';

const {scenes, total} = getScenes('scale');
export const SCALE_FRAMES = total;
const S = Object.fromEntries(scenes.map((s) => [s.id, s])) as Record<string, Scene>;

// bodies (km)
const R = {sun: 696350, jup: 69911, earth: 6371, moon: 1737, betel: 700 * 696350};
const X: Record<string, number> = {sun: 0};
X.jup = -(R.sun + 60000 + R.jup);
X.earth = X.jup - R.jup - 30000 - R.earth;
X.moon = X.earth - R.earth - 5000 - R.moon;
const span = (a: number, b: number, pad: number) => ({cx: (a + b) / 2, W: (b - a) * pad});
const CAM: Record<string, {cx: number; W: number}> = {
  hook: {cx: X.earth, W: R.earth * 2 * 1.7},
  moon: span(X.moon - R.moon, X.earth + R.earth, 1.25),
  jupiter: span(X.moon - R.moon, X.jup + R.jup, 1.12),
  sun: span(X.moon - R.moon, R.sun, 1.1),
  betel: {cx: 0, W: 1.05e9},
};
const ORBITS = [{n: 'MERCURY', a: 57.9e6, c: '#b7b0a8', ang: 200}, {n: 'VENUS', a: 108.2e6, c: '#e8c98a', ang: 320}, {n: 'EARTH', a: 149.6e6, c: '#4aa3ff', ang: 60}, {n: 'MARS', a: 227.9e6, c: '#ff7a4a', ang: 150}, {n: 'JUPITER', a: 778.5e6, c: '#e0b27a', ang: 115}];

const camAt = (t: number) => {
  let cx = CAM.hook.cx, lw = Math.log(CAM.hook.W * 0.75);
  const order = ['hook', 'moon', 'jupiter', 'sun', 'betel'];
  order.forEach((id, i) => {
    const sc = S[id];
    const prev = i === 0 ? {cx: CAM.hook.cx, W: CAM.hook.W * 0.75} : CAM[order[i - 1]];
    const t0 = i === 0 ? 0 : sc.start - 0.15;
    const dur = i === 0 ? S.hook.dur + 0.4 : id === 'betel' ? 3.0 : id === 'sun' ? 2.4 : 1.6;
    if (t >= t0) {
      const k = interpolate(t, [t0, t0 + dur], [0, 1], {...clamp, easing: ease});
      lw = Math.log(prev.W) + (Math.log(CAM[id].W) - Math.log(prev.W)) * k;
      // keep the zoom anchored: pan follows zoom progress in log space
      cx = prev.cx + (CAM[id].cx - prev.cx) * k;
    }
  });
  return {cx, W: Math.exp(lw)};
};

const Planet: React.FC<{kind: 'moon' | 'jup' | 'sun' | 'betel'; x: number; r: number; frame: number}> = ({kind, x, r, frame}) => {
  const y = 860;
  if (x + r < -200 || x - r > 1280 || r < 0.2) return null;
  const id = kind + 'g';
  if (kind === 'moon') return (
    <g><defs><radialGradient id={id} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#e6e6e6" /><stop offset="1" stopColor="#5a5a5a" /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      {[[-.3, -.2, .18], [.25, .1, .14], [-.05, .35, .1], [.35, -.35, .08], [-.4, .25, .07]].map(([a, b, c], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={c * r} fill="#000" opacity={0.18} />)}
    </g>);
  if (kind === 'jup') return (
    <g><defs><clipPath id="jc"><circle cx={x} cy={y} r={r} /></clipPath>
      <radialGradient id={id} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity={0.25} /><stop offset=".5" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient></defs>
      <filter id="jb"><feGaussianBlur stdDeviation={Math.max(0.5, r * 0.025)} /></filter>
      <g clipPath="url(#jc)"><g filter="url(#jb)">
        {[['#e9d8bf', -1, .3], ['#c58e5b', -.72, .16], ['#ecdcc4', -.56, .2], ['#b06f45', -.36, .14], ['#f1e2cb', -.22, .22], ['#c4875a', 0, .12], ['#ead9c0', .12, .2], ['#a8653e', .32, .15], ['#e6d2b5', .47, .22], ['#c29270', .69, .14], ['#ddc8aa', .83, .3]].map(([c, a, h], i) => <rect key={i} x={x - r} y={y + (a as number) * r} width={2 * r} height={(h as number) * r + 1} fill={c as string} />)}
        </g><ellipse cx={x + r * 0.3} cy={y + r * 0.38} rx={r * 0.17} ry={r * 0.1} fill="#b8432a" opacity={0.9} />
        <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      </g></g>);
  if (kind === 'sun') return (
    <g><defs><radialGradient id={id} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fffbe6" /><stop offset=".55" stopColor="#ffd34d" /><stop offset=".9" stopColor="#ff9a1f" /><stop offset="1" stopColor="#ff7a00" /></radialGradient>
      <radialGradient id={id + 'c'} cx="50%" cy="50%" r="50%"><stop offset=".45" stopColor="#ffb02e" stopOpacity={0.6} /><stop offset="1" stopColor="#ff7a00" stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={Math.max(r, 3) * 1.9 + 14} fill={`url(#${id}c)`} />
      <circle cx={x} cy={y} r={Math.max(r, 3)} fill={`url(#${id})`} />
      {r > 60 && new Array(26).fill(0).map((_, i) => { const a = random('sa' + i) * Math.PI * 2, d = Math.sqrt(random('sd' + i)) * 0.85 * r; return <circle key={i} cx={x + Math.cos(a + frame / 400) * d} cy={y + Math.sin(a + frame / 400) * d} r={r * (0.05 + random('sr' + i) * 0.08)} fill="#fff3b0" opacity={0.18 + 0.12 * Math.sin(frame / 10 + i)} />; })}
    </g>);
  return (
    <g><defs><radialGradient id={id} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd9a0" /><stop offset=".5" stopColor="#ff6a2a" /><stop offset=".85" stopColor="#c0261a" stopOpacity={0.85} /><stop offset="1" stopColor="#7a0f0f" stopOpacity={0.55} /></radialGradient>
      <radialGradient id={id + 'c'} cx="50%" cy="50%" r="50%"><stop offset=".6" stopColor="#ff3d1f" stopOpacity={0.35} /><stop offset="1" stopColor="#ff3d1f" stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r * 1.45} fill={`url(#${id}c)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      {new Array(14).fill(0).map((_, i) => { const a = random('ba' + i) * Math.PI * 2 + frame / 300, d = Math.sqrt(random('bd' + i)) * 0.7 * r; return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={r * (0.12 + random('br' + i) * 0.15)} fill={random('bc' + i) > 0.5 ? '#ffb070' : '#a01a10'} opacity={0.25} style={{filter: `blur(${Math.min(30, r * 0.05)}px)`}} />; })}
    </g>);
};

const Tag: React.FC<{x: number; y: number; text: string; o?: number}> = ({x, y, text, o = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={34} fill="#fff" opacity={o} letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 6}}>{text}</text>
);

const Galaxy: React.FC<{scale: number; rot: number; opacity: number; marker: number}> = ({scale, rot, opacity, marker}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stars = useMemo(() => {
    const arr: [number, number, number, string][] = [];
    const g = (s: string) => { const u = random(s + 'a') || 1e-6, v = random(s + 'b'); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    for (let i = 0; i < 16000; i++) {
      const p = random('g' + i);
      if (p < 0.22) { // bulge / bar
        const x = g('bx' + i) * 0.16, y = g('by' + i) * 0.07; const a = 0.5;
        arr.push([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), 1 + random('s' + i) * 1.6, `rgba(255,${210 + Math.floor(random('c' + i) * 40)},150,`]);
      } else {
        const arm = Math.floor(random('arm' + i) * 4); const major = arm % 2 === 0;
        const r = 0.12 + Math.pow(random('r' + i), major ? 0.9 : 1.2) * 0.88;
        const th = Math.log(r / 0.12) / Math.tan(0.24) + arm * Math.PI / 2 + 0.5 + g('t' + i) * (major ? 0.22 : 0.3) * (1.1 - r * 0.4);
        const jr = r + g('j' + i) * 0.03;
        const hue = random('h' + i);
        const col = hue < 0.05 ? 'rgba(255,120,170,' : hue < 0.6 ? 'rgba(180,205,255,' : 'rgba(255,245,230,';
        arr.push([jr * Math.cos(th), jr * Math.sin(th), 0.8 + random('s' + i) * (major ? 1.8 : 1.2), col]);
      }
    }
    for (let i = 0; i < 4000; i++) { const r = Math.sqrt(random('d' + i)) * 1.05, th = random('dt' + i) * 7; arr.push([r * Math.cos(th), r * Math.sin(th), 0.7, 'rgba(200,210,255,']); }
    return arr;
  }, []);
  useEffect(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 1080, 1920);
    const Rpx = 500 * scale, cx = 540, cy = 820;
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rpx * 0.45);
    core.addColorStop(0, 'rgba(255,240,200,0.95)'); core.addColorStop(0.25, 'rgba(255,200,130,0.45)'); core.addColorStop(1, 'rgba(120,100,200,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, Rpx * 0.45, 0, Math.PI * 2); ctx.fill();
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rpx * 1.1);
    halo.addColorStop(0, 'rgba(90,110,200,0.25)'); halo.addColorStop(1, 'rgba(40,40,120,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, Rpx * 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (const [x, y, s, col] of stars) {
      const X = (x * cr - y * sr) * Rpx + cx, Y = (x * sr + y * cr) * Rpx * 0.92 + cy;
      if (X < -5 || X > 1085 || Y < -5 || Y > 1925) continue;
      ctx.fillStyle = col + '0.75)'; const ss = s * Math.min(3, Math.max(1, scale * 0.6));
      ctx.fillRect(X - ss / 2, Y - ss / 2, ss, ss);
    }
    ctx.globalCompositeOperation = 'source-over';
  }, [scale, rot, stars]);
  // sun location in galaxy (~26,000 ly from center of ~50,000 ly radius)
  const sx = 0.52 * Math.cos(rot + 2.2), sy = 0.52 * Math.sin(rot + 2.2);
  const mx = 540 + sx * 500 * scale, my = 820 + sy * 500 * scale * 0.92;
  return (
    <AbsoluteFill style={{opacity}}>
      <canvas ref={ref} width={1080} height={1920} />
      {marker > 0 && <svg width={1080} height={1920} style={{position: 'absolute', top: 0}}>
        <circle cx={mx} cy={my} r={18 + 6 * Math.sin(marker * 8)} fill="none" stroke="#ffd43b" strokeWidth={5} opacity={marker} />
        <line x1={mx} y1={my - 24} x2={mx} y2={my - 120} stroke="#ffd43b" strokeWidth={4} opacity={marker} />
        <text x={mx} y={my - 135} textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize={40} fill="#ffd43b" opacity={marker} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 6}}>YOU ARE HERE</text>
      </svg>}
    </AbsoluteFill>
  );
};

const DeepField: React.FC<{o: number; frame: number}> = ({o, frame}) => (
  <AbsoluteFill style={{opacity: o}}>
    <svg width={1080} height={1920}>
      {new Array(140).fill(0).map((_, i) => {
        const x = random('fx' + i) * 1080, y = random('fy' + i) * 1920; const s = 4 + Math.pow(random('fs' + i), 3) * 40;
        const hue = random('fh' + i); const c = hue < 0.3 ? '#ffd9a8' : hue < 0.6 ? '#b8ccff' : hue < 0.8 ? '#ffb0d0' : '#ffffff';
        const k = interpolate(o, [random('fd' + i) * 0.6, random('fd' + i) * 0.6 + 0.3], [0, 1], clamp);
        return <ellipse key={i} cx={x} cy={y} rx={s * k} ry={s * (0.35 + random('fr' + i) * 0.6) * k} transform={`rotate(${random('fa' + i) * 180 + frame * 0.05},${x},${y})`} fill={c} opacity={0.75} style={{filter: `blur(${s / 8}px)`}} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const ScaleVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {cx, W} = camAt(t);
  const px = (km: number) => (km / W) * 1080;
  const sx = (km: number) => 540 + px(km - cx);
  const tPut = wordTime(S.betel, 'put');
  const bt = [tPut, wordTime(S.betel, 'mercury'), wordTime(S.betel, 'venus'), wordTime(S.betel, 'earth'), wordTime(S.betel, 'mars')];
  const betR = interpolate(t, [...bt, bt[4] + 1.6], [0, 57.9e6, 108.2e6, 149.6e6, 227.9e6, R.betel], clamp);
  const orbitO = interpolate(t, [S.betel.start + 1.0, S.betel.start + 2.4], [0, 1], clamp);
  const gStart = S.galaxy.start - 0.2;
  const solarO = interpolate(t, [gStart, gStart + 0.7], [1, 0], clamp);
  const gO = interpolate(t, [gStart + 0.1, gStart + 0.9], [0, 1], clamp);
  const gScale = interpolate(t, [gStart, gStart + 3.4], [9, 1], {...clamp, easing: ease}) * interpolate(t, [S.end.start, S.end.start + 2.6], [1, 0.12], {...clamp, easing: ease});
  const marker = interpolate(t, [gStart + 3.0, gStart + 3.5, S.end.start, S.end.start + 0.5], [0, 1, 1, 0], clamp);
  const deep = interpolate(t, [S.end.start + 0.8, S.end.start + 3.2], [0, 1], clamp);
  const zoomOut = interpolate(t, [gStart, gStart + 0.7], [1, 0.05], clamp);
  const earthR = px(R.earth);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #0b1030 0%, #02030a 70%)'}}>
      <Stars n={320} />
      {solarO > 0 && <AbsoluteFill style={{opacity: solarO, transform: `scale(${zoomOut})`}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {/* orbits */}
          {orbitO > 0 && ORBITS.map((o) => {
            const r = px(o.a), swallowed = betR > o.a; const a = (o.ang * Math.PI) / 180;
            const ox = sx(0) + Math.cos(a) * r, oy = 860 + Math.sin(a) * r;
            return <g key={o.n} opacity={orbitO}>
              <circle cx={sx(0)} cy={860} r={r} fill="none" stroke={o.c} strokeOpacity={0.55} strokeWidth={3} strokeDasharray="10 10" />
              {!swallowed && <><circle cx={ox} cy={oy} r={9} fill={o.c} /><Tag x={ox} y={oy - 22} text={o.n} /></>}
            </g>;
          })}
          {betR > 0 && <Planet kind="betel" x={sx(0)} r={px(betR)} frame={frame} />}
          {orbitO > 0 && ORBITS.map((o) => { const r = px(o.a), a = (o.ang * Math.PI) / 180; const k = interpolate(betR, [o.a * 0.98, o.a * 1.15], [0, 1], clamp); return k > 0 && k < 1 ? <circle key={o.n} cx={sx(0) + Math.cos(a) * r} cy={860 + Math.sin(a) * r} r={20 + 80 * k} fill="#fff4c0" opacity={1 - k} style={{filter: 'blur(6px)'}} /> : null; })}
          <Planet kind="sun" x={sx(0)} r={px(R.sun)} frame={frame} />
          <Planet kind="jup" x={sx(X.jup)} r={px(R.jup)} frame={frame} />
          <Planet kind="moon" x={sx(X.moon)} r={px(R.moon)} frame={frame} />
          {t < S.betel.start + 1 && <>
            {t < S.sun.start && earthR < 260 && earthR > 2 && <Tag x={sx(X.earth)} y={860 + Math.max(earthR, 4) + 50} text="EARTH" o={interpolate(earthR, [2, 8], [0, 1], clamp)} />}
            {t < S.jupiter.start && px(R.moon) > 2 && px(R.moon) < 260 && <Tag x={sx(X.moon)} y={860 + px(R.moon) + 50} text="MOON" o={interpolate(px(R.moon), [2, 6], [0, 1], clamp)} />}
            {px(R.jup) > 3 && px(R.jup) < 400 && <Tag x={sx(X.jup)} y={860 + px(R.jup) + 50} text="JUPITER" />}
          </>}
          {betR > R.sun * 50 && <Tag x={sx(0)} y={860 - px(betR) * 0.5} text="BETELGEUSE" o={interpolate(betR, [R.sun * 50, R.sun * 150], [0, 1], clamp)} />}
        </svg>
        {earthR > 0.4 && <div style={{position: 'absolute', left: sx(X.earth) - earthR * 1.5, top: 860 - earthR * 1.5}}><Globe id="se" size={Math.max(1, earthR * 2)} rot={-20 - frame * 0.4} tilt={20} glow={earthR > 10 ? 1 : 0} /></div>}
      </AbsoluteFill>}
      {gO > 0 && <Galaxy scale={gScale} rot={-0.3 - t * 0.02} opacity={gO} marker={marker} />}
      {deep > 0 && <DeepField o={deep} frame={frame} />}
      <Label at={0.2} out={S.moon.start - 0.2} text="EARTH" sub="12,742 km wide" y={140} size={100} />
      <Label at={S.moon.start + 0.1} out={S.jupiter.start - 0.2} text="MOON" sub="3,474 km wide" y={140} size={100} color="#e6e6e6" />
      <Label at={S.jupiter.start + 0.1} out={S.sun.start - 0.2} text="JUPITER" sub="11× Earth" y={140} size={100} color="#e9b98a" />
      <Label at={S.sun.start + 0.1} out={S.betel.start - 0.2} text="THE SUN" sub="109× Earth" y={140} size={100} color="#ffcf3f" />
      <Label at={S.betel.start + 0.1} out={S.galaxy.start - 0.3} text="BETELGEUSE" sub="≈700× the Sun" y={140} size={100} color="#ff6a3d" />
      <Label at={S.galaxy.start + 0.3} out={S.end.start - 0.2} text="MILKY WAY" sub="100,000+ light-years" y={140} size={100} color="#b8ccff" />
      <Label at={S.end.start + 0.6} text="1 OF BILLIONS" y={140} size={100} color="#fff" />
      <Vignette strength={0.6} />
      <Captions scenes={scenes} y={1360} />
      <ProgressBar total={total} color="#ffcf3f" />
      <VoiceTrack vid="scale" />
      <Audio src={staticFile('sfx/pad.mp3')} volume={0.25} />
      {scenes.slice(1).map((s) => <Sfx key={s.id} at={s.start - 0.3} src="whoosh.mp3" volume={0.4} />)}
      {bt.slice(1).map((b, i) => <Sfx key={i} at={b} src="pop.mp3" volume={0.35} />)}
      <Sfx at={gStart} src="boom.mp3" volume={0.6} />
    </AbsoluteFill>
  );
};
