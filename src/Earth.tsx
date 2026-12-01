import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Captions, FPS, Flash, Label, ProgressBar, Scene, Sfx, Shake, Stars, VoiceTrack, Vignette, clamp, ease, fontFamily, getScenes, wordTime} from './common';
import {Globe} from './Globe';

const {scenes, total} = getScenes('earth');
export const EARTH_FRAMES = total;
const S = Object.fromEntries(scenes.map((s) => [s.id, s])) as Record<string, Scene>;
const STOP_T = wordTime(S.speed, 'stops');
const ATM_T = wordTime(S.fly, 'atmosphere');

// angular speed (deg/s) of the globe through the video
const omega = (t: number) => {
  if (t < S.speed.start) return 14;
  if (t < STOP_T) return interpolate(t, [S.speed.start, S.speed.start + 2.5, STOP_T], [14, 140, 160], clamp);
  if (t < STOP_T + 0.25) return interpolate(t, [STOP_T, STOP_T + 0.25], [160, 0], clamp);
  if (t >= S.end.start) return 10;
  return 0;
};
const rotAt = (frame: number) => { let r = 20; for (let f = 0; f < frame; f++) r += omega(f / FPS) / FPS; return r; };

const fadeIn = (frame: number, from: number) => interpolate(frame, [from, from + 10], [0, 1], clamp);

const Part: React.FC<{sc: Scene; next?: Scene; children: React.ReactNode}> = ({sc, next, children}) => {
  const frame = useCurrentFrame();
  const start = sc.id === 'hook' ? 0 : sc.from;
  const end = next ? next.from + 10 : total;
  if (frame < start || frame >= end) return null;
  return <AbsoluteFill style={{opacity: sc.id === 'hook' ? 1 : fadeIn(frame, sc.from)}}>{children}</AbsoluteFill>;
};

const Gauge: React.FC<{value: number; max: number}> = ({value, max}) => {
  const a0 = -210, a1 = 30, cx = 540, cy = 470, R = 250;
  const ang = (v: number) => ((a0 + (a1 - a0) * (v / max)) * Math.PI) / 180;
  const pt = (v: number, r: number) => [cx + Math.cos(ang(v)) * r, cy + Math.sin(ang(v)) * r];
  const arc = (v: number) => { const [x0, y0] = pt(0, R), [x1, y1] = pt(v, R); return `M${x0},${y0} A${R},${R} 0 ${ang(v) - ang(0) > Math.PI ? 1 : 0} 1 ${x1},${y1}`; };
  const [nx, ny] = pt(value, R - 40);
  return (
    <svg width={1080} height={800} style={{position: 'absolute', top: 0}}>
      <defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#38d9a9" /><stop offset=".6" stopColor="#ffd43b" /><stop offset="1" stopColor="#ff4d4f" /></linearGradient>
        <filter id="gl"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <path d={arc(max * 0.9999)} stroke="#ffffff22" strokeWidth={34} fill="none" strokeLinecap="round" />
      {value > 1 && <path d={arc(value)} stroke="url(#gg)" strokeWidth={34} fill="none" strokeLinecap="round" filter="url(#gl)" />}
      {new Array(11).fill(0).map((_, i) => { const v = (i / 10) * max; const [x0, y0] = pt(v, R - 40), [x1, y1] = pt(v, R - 70); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeOpacity={0.6} strokeWidth={5} />; })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#ff4d4f" strokeWidth={12} strokeLinecap="round" filter="url(#gl)" />
      <circle cx={cx} cy={cy} r={22} fill="#fff" />
      <text x={cx} y={cy + 150} textAnchor="middle" fontFamily={fontFamily} fontWeight={900} fontSize={130} fill="#fff" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,.5))'}}>{Math.round(value).toLocaleString('en-US')}</text>
      <text x={cx} y={cy + 215} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={48} fill="#ffd43b" letterSpacing={6}>KM/H</text>
    </svg>
  );
};

const Hook = () => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 2.4 * FPS], [0.35, 1], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <Stars drift={0.2} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(-60px) scale(${s})`}}>
        <Globe id="h" size={820} rot={rotAt(frame)} />
      </AbsoluteFill>
      <Label at={0.1} text="WHAT IF EARTH" sub="" y={150} color="#fff" size={96} />
      <Label at={0.35} text="STOPPED SPINNING?" y={255} size={96} />
    </AbsoluteFill>
  );
};

const Speed = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const v = t < STOP_T ? interpolate(t, [S.speed.start + 0.3, S.speed.start + 3.2], [0, 1670], {...clamp, easing: ease}) : 1670;
  const stopped = t >= STOP_T;
  return (
    <AbsoluteFill>
      <Stars drift={stopped ? 0 : 1.5} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>
        <div style={{marginBottom: -280, filter: stopped ? 'none' : `blur(${Math.min(2.5, omega(t) / 60)}px)`}}><Globe id="s" size={1000} rot={rotAt(frame)} tilt={8} /></div>
      </AbsoluteFill>
      <Gauge value={v} max={2000} />
      {stopped && <Label at={STOP_T} text="FULL STOP" y={760} color="#ff4d4f" size={110} />}
    </AbsoluteFill>
  );
};

const EMOJI = ['🧍', '🚗', '🏠', '🌳', '🐄', '🚌', '🧍‍♀️', '🏢', '🚲', '🐕'];
const Fly = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS - S.fly.start;
  const atm = interpolate(frame / FPS, [ATM_T, ATM_T + 1.8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(#0b1d4a 0%, #3c7fd6 45%, #9fd3ff 70%)'}} />
      <AbsoluteFill style={{background: 'black', opacity: atm}}><Stars n={200} opacity={atm} seed="fly" /></AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fae4a" /><stop offset="1" stopColor="#1f4f22" /></linearGradient></defs>
        <ellipse cx={540} cy={2900} rx={2600} ry={1900} fill="url(#gr)" />
        <ellipse cx={540} cy={2900} rx={2600} ry={1900} fill="none" stroke="#9fd3ff" strokeOpacity={0.5 * (1 - atm)} strokeWidth={30} style={{filter: 'blur(14px)'}} />
        {/* wind streaks */}
        {new Array(40).fill(0).map((_, i) => {
          const y = 150 + random('wy' + i) * 1000; const sp = 1400 + random('ws' + i) * 1600;
          const x = ((t * sp + random('wx' + i) * 2000) % 2200) - 600;
          const on = interpolate(t, [0.2, 0.8], [0, 1], clamp);
          return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke="white" strokeOpacity={0.35 * on} strokeWidth={3 + random('ww' + i) * 4} strokeLinecap="round" />;
        })}
      </svg>
      {EMOJI.map((e, i) => {
        const t0 = 0.6 + i * 0.38;
        const k = Math.max(0, t - t0);
        const x0 = 70 + (i % 5) * 200 + (i > 4 ? 90 : 0), y0 = 1000 + (i % 2) * 30 + (i > 4 ? 70 : 0);
        const x = x0 + 420 * k * k + 120 * k, y = y0 - 380 * k + 40 * k * k;
        return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 120 + (i % 3) * 20, transform: `rotate(${k * (220 + i * 40)}deg)`, filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.4))'}}>{e}</div>;
      })}
      <Label at={S.fly.start + 0.2} text="→ EAST →" y={250} size={110} color="#fff" out={ATM_T - 0.45} />
      <Label at={ATM_T} text="ATMOSPHERE" sub="flung away too" y={250} size={100} color="#7fd0ff" />
    </AbsoluteFill>
  );
};

const Ocean = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame / FPS, [S.ocean.start + 1.0, S.ocean.start + 6.0], [0, 1], {...clamp, easing: ease});
  const sup = wordTime(S.ocean, 'supercontinent');
  const arrows = (dir: 1 | -1) => new Array(3).fill(0).map((_, i) => {
    const ph = ((frame / 20 + i / 3) % 1);
    return <div key={i} style={{position: 'absolute', left: 540 - 40, top: 820 - dir * (250 + ph * 180), fontSize: 80, color: '#7fd0ff', opacity: Math.sin(ph * Math.PI) * p, transform: `rotate(${dir > 0 ? 0 : 180}deg)`, fontFamily, fontWeight: 900}}>▲</div>;
  });
  return (
    <AbsoluteFill>
      <Stars />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: 'translateY(-120px)'}}>
        <Globe id="o" size={860} rot={rotAt(frame)} tilt={0} oceanShift={p} />
      </AbsoluteFill>
      {arrows(1)}{arrows(-1)}
      <Label at={S.ocean.start + 0.2} text="OCEANS → POLES" y={110} size={88} color="#7fd0ff" out={sup - 0.2} />
      <Label at={sup} text="ONE SUPERCONTINENT" y={110} size={84} color="#ffd43b" />
    </AbsoluteFill>
  );
};

const Day = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const center = -rotAt(frame);
  const aa = interpolate(t, [S.day.start + 0.3, S.day.start + S.day.dur + 0.2], [-40, 220], {...clamp, easing: ease});
  const rad = (aa * Math.PI) / 180;
  const sx = 540 + Math.sin(rad) * 620, sy = 820 - Math.cos(rad) * 90, behind = Math.cos(rad) < 0;
  const month = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][Math.min(11, Math.floor(interpolate(t, [S.day.start + 0.3, S.day.start + S.day.dur], [0, 11.99], clamp)))];
  const sun = (
    <div style={{position: 'absolute', left: sx - 150, top: sy - 150, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, #fff7d6 0%, #ffd43b 30%, #ff9f1c 55%, rgba(255,120,0,0) 72%)', transform: `scale(${behind ? 0.8 : 1.1})`, filter: 'blur(1px)'}} />
  );
  return (
    <AbsoluteFill>
      <Stars />
      {behind && sun}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: 'translateY(-140px)'}}>
        <Globe id="d" size={780} rot={-center} tilt={12} sunLon={center + aa} />
      </AbsoluteFill>
      {!behind && sun}
      <Label at={S.day.start + 0.1} text="1 DAY = 1 YEAR" y={110} size={100} />
      <div style={{position: 'absolute', top: 1110, width: 1080, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 64, color: '#fff', opacity: 0.9, letterSpacing: 10}}>{month}</div>
      <Label at={wordTime(S.day, 'six')} text="☀ 6 MONTHS LIGHT" y={240} size={56} color="#ffd43b" out={wordTime(S.day, 'then') - 0.5} />
      <Label at={wordTime(S.day, 'then') + 0.05} text="☾ 6 MONTHS NIGHT" y={240} size={56} color="#9fb7ff" />
    </AbsoluteFill>
  );
};

const Mag = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = interpolate(t, [S.mag.start + 1.2, S.mag.start + 4.2], [1, 0.15], {...clamp, easing: ease});
  const cx = 600, cy = 820, R = 190;
  const lines: string[] = [];
  [1.6, 2.2, 3.0, 4.0].forEach((L) => {
    const lm = Math.acos(Math.sqrt(1 / L));
    [1, -1].forEach((side) => {
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const lat = -lm + (2 * lm * i) / 60; const r = L * R * Math.cos(lat) ** 2;
        d += `${i ? 'L' : 'M'}${cx + side * r * Math.cos(lat)},${cy - r * Math.sin(lat)}`;
      }
      lines.push(d);
    });
  });
  const Rm = R * (1.4 + 2.6 * s);
  const hitBand = 1 - s;
  const parts = new Array(130).fill(0).map((_, i) => {
    const y0 = cy + (random('py' + i) - 0.5) * 1100;
    const x = ((t * (900 + random('pv' + i) * 500) + random('px' + i) * 1400) % 1400) - 200;
    const dy0 = y0 - cy;
    let y = y0, alive = true, hit = false;
    if (Math.abs(dy0) < R * hitBand) {
      const xs = cx - Math.sqrt(R * R - dy0 * dy0);
      if (x > xs) { alive = false; hit = x < xs + 120; }
    } else {
      const bump = Math.exp(-(((x - cx + Rm * 0.3) / (Rm * 0.9)) ** 2));
      y = y0 + Math.sign(dy0) * Math.max(0, Rm - Math.abs(dy0)) * bump * 1.1;
    }
    return {x, y, alive, hit, dy0, i};
  });
  return (
    <AbsoluteFill>
      <Stars />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><filter id="mg" filterUnits="userSpaceOnUse" x="-200" y="0" width="1500" height="1920"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <circle cx={-260} cy={cy} r={300} fill="#ffb020" opacity={0.9} style={{filter: 'blur(40px)'}} />
        {lines.map((d, i) => <path key={i} d={d} fill="none" stroke="#6ee7ff" strokeWidth={5} strokeOpacity={0.85 * s} strokeDasharray="22 16" strokeDashoffset={-frame * 3} filter="url(#mg)" />)}
        {parts.map((p) => p.alive ? <line key={p.i} x1={p.x - 110} y1={p.y} x2={p.x} y2={p.y} stroke="#ffd166" strokeWidth={7} strokeLinecap="round" filter="url(#mg)" /> : null)}
      </svg>
      <div style={{position: 'absolute', left: cx - R * 1.5, top: cy - R * 1.5}}><Globe id="m" size={R * 2} rot={rotAt(frame)} tilt={15} glow={0.8} /></div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {parts.map((p) => p.hit ? <circle key={p.i} cx={cx - Math.sqrt(R * R - p.dy0 * p.dy0)} cy={cy + p.dy0} r={16} fill="#ffd166" opacity={0.7} style={{filter: 'blur(6px)'}} /> : null)}
      </svg>
      <Label at={S.mag.start + 0.1} text="MAGNETIC SHIELD" y={110} size={90} color="#6ee7ff" />
      <div style={{position: 'absolute', top: 245, width: 1080, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 56, color: s < 0.5 ? '#ff4d4f' : '#fff'}}>{Math.round(s * 100)}%</div>
      <div style={{position: 'absolute', left: 30, top: 1120, fontFamily, fontWeight: 800, fontSize: 36, color: '#ffd166', letterSpacing: 3}}>SOLAR WIND →</div>
    </AbsoluteFill>
  );
};

const End = () => {
  const frame = useCurrentFrame();
  const sc = spring({frame: frame - S.end.from, fps: FPS, config: {damping: 20}});
  return (
    <AbsoluteFill>
      <Stars drift={0.2} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(-120px) scale(${0.85 + 0.15 * sc})`}}>
        <Globe id="e" size={800} rot={rotAt(frame)} />
      </AbsoluteFill>
      <Label at={S.end.start + 0.1} text="KEEP SPINNING 🌍" y={140} size={86} color="#fff" />
    </AbsoluteFill>
  );
};

export const EarthVideo: React.FC = () => (
  <AbsoluteFill style={{background: '#02030a'}}>
    <Shake at={STOP_T} dur={0.9} amp={40}>
      <Part sc={S.hook} next={S.speed}><Hook /></Part>
      <Part sc={S.speed} next={S.fly}><Speed /></Part>
      <Part sc={S.fly} next={S.ocean}><Fly /></Part>
      <Part sc={S.ocean} next={S.day}><Ocean /></Part>
      <Part sc={S.day} next={S.mag}><Day /></Part>
      <Part sc={S.mag} next={S.end}><Mag /></Part>
      <Part sc={S.end}><End /></Part>
    </Shake>
    <Flash at={STOP_T} color="#ff4d4f" />
    <Vignette />
    <Captions scenes={scenes} />
    <ProgressBar total={total} />
    <VoiceTrack vid="earth" />
    <Audio src={staticFile('sfx/pad.mp3')} volume={0.22} />
    <Sfx at={0} src="whoosh.mp3" volume={0.5} />
    <Sfx at={STOP_T - 0.05} src="boom.mp3" volume={0.9} />
    {scenes.slice(1).map((s) => <Sfx key={s.id} at={s.start - 0.3} src="whoosh.mp3" volume={0.35} />)}
  </AbsoluteFill>
);
