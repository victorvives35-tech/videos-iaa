import React from 'react';
import {AbsoluteFill, Audio, delayRender, continueRender, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import timingsJson from './timings.json';

const fontCss = `@font-face{font-family:'MontX';font-weight:800;src:url(${staticFile('fonts/montserrat-800.woff2')}) format('woff2');}
@font-face{font-family:'MontX';font-weight:900;src:url(${staticFile('fonts/montserrat-900.woff2')}) format('woff2');}`;
if (typeof document !== 'undefined' && !document.getElementById('montx')) {
  const st = document.createElement('style'); st.id = 'montx'; st.innerHTML = fontCss; document.head.appendChild(st);
  const h = delayRender('font');
  Promise.all([document.fonts.load('900 40px MontX'), document.fonts.load('800 40px MontX')]).then(() => continueRender(h));
}
export const fontFamily = 'MontX, Inter, sans-serif';
export const FPS = 30;
const LEAD = 0.4; // s before first line
const GAP = 0.35; // s between lines
const TAIL = 1.2;

export type Word = {w: string; s: number; e: number};
export type Scene = {id: string; text: string; dur: number; words: Word[]; from: number; frames: number; start: number};

export const getScenes = (vid: keyof typeof timingsJson) => {
  let t = LEAD;
  const scenes: Scene[] = (timingsJson[vid] as any[]).map((s) => {
    const sc = {...s, start: t, from: Math.round(t * FPS), frames: Math.round((s.dur + GAP) * FPS)};
    t += s.dur + GAP;
    return sc;
  });
  return {scenes, total: Math.round((t + TAIL) * FPS)};
};

export const sceneAt = (scenes: Scene[], frame: number) => {
  let idx = 0;
  scenes.forEach((s, i) => { if (frame >= s.from) idx = i; });
  return idx;
};

// absolute time (s) of first word containing `needle` in scene
export const wordTime = (sc: Scene, needle: string) => {
  const w = sc.words.find((x) => x.w.toLowerCase().includes(needle.toLowerCase()));
  return sc.start + (w ? w.s : 0);
};

export const ease = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixColor = (c1: string, c2: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], Math.max(0, Math.min(1, t))))).join(',')})`;
};

export const VoiceTrack: React.FC<{vid: keyof typeof timingsJson}> = ({vid}) => {
  const {scenes} = getScenes(vid);
  return <>{scenes.map((s) => (
    <Sequence key={s.id} from={s.from} durationInFrames={Math.round(s.dur * FPS) + 5}>
      <Audio src={staticFile(`audio/${vid}_${s.id}.mp3`)} />
    </Sequence>))}</>;
};

export const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.6}) => (
  <Sequence from={Math.max(0, Math.round(at * FPS))} durationInFrames={90}><Audio src={staticFile(`sfx/${src}`)} volume={volume} /></Sequence>
);

// TikTok-style captions: chunks of up to 3 words, active word highlighted
export const Captions: React.FC<{scenes: Scene[]; y?: number; accent?: string}> = ({scenes, y = 1290, accent = '#FFD43B'}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks: {words: (Word & {abs: number; end: number})[]}[] = [];
  scenes.forEach((sc) => {
    let cur: any[] = [];
    sc.words.forEach((w, i) => {
      cur.push({...w, abs: sc.start + w.s, end: sc.start + w.e});
      const punct = /[.,?!…:;]$/.test(w.w);
      if (cur.length >= 3 || punct || i === sc.words.length - 1) { chunks.push({words: cur}); cur = []; }
    });
  });
  const ci = chunks.findIndex((c, i) => t >= c.words[0].abs - 0.05 && (i === chunks.length - 1 || t < chunks[i + 1].words[0].abs - 0.05));
  if (ci < 0) return null;
  const ch = chunks[ci];
  const last = ch.words[ch.words.length - 1];
  if (t > last.end + 0.8) return null;
  const local = frame - Math.round((ch.words[0].abs - 0.05) * FPS);
  const pop = spring({frame: local, fps: FPS, config: {damping: 12, stiffness: 220, mass: 0.6}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center'}}>
      <div style={{position: 'absolute', top: y, width: 980, textAlign: 'center', transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`, opacity: pop,
        fontFamily, fontWeight: 900, fontSize: 84, lineHeight: 1.08, letterSpacing: -1, textTransform: 'uppercase'}}>
        {ch.words.map((w, i) => {
          const active = t >= w.abs - 0.03 && (i === ch.words.length - 1 || t < ch.words[i + 1].abs - 0.03);
          const ws = spring({frame: frame - Math.round(w.abs * FPS), fps: FPS, config: {damping: 10, stiffness: 300}});
          return <span key={i} style={{display: 'inline-block', margin: '0 20px', color: active ? accent : 'white',
            transform: `scale(${active ? 1 + 0.12 * ws : 1}) translateY(${active ? -4 : 0}px)`,
            WebkitTextStroke: '10px black', paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.6)'}}>{w.w.replace(/[,;:]$/, '')}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Stars: React.FC<{n?: number; seed?: string; drift?: number; opacity?: number}> = ({n = 260, seed = 's', drift = 0, opacity = 1}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1080} height={1920}>
        {new Array(n).fill(0).map((_, i) => {
          const x = (random(seed + 'x' + i) * 1080 + drift * frame * (0.3 + random(seed + 'z' + i))) % 1080;
          const y = random(seed + 'y' + i) * 1920;
          const r = Math.pow(random(seed + 'r' + i), 3) * 2.6 + 0.6;
          const tw = 0.55 + 0.45 * Math.sin(frame / 9 + random(seed + 'p' + i) * 20);
          const hue = random(seed + 'h' + i);
          const col = hue < 0.15 ? '#ffd9b0' : hue < 0.3 ? '#bcd4ff' : '#ffffff';
          return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={tw * (0.35 + 0.65 * random(seed + 'o' + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: 'none'}} />
);

export const ProgressBar: React.FC<{total: number; color?: string}> = ({total, color = '#FFD43B'}) => {
  const frame = useCurrentFrame();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${(frame / total) * 100}%`, background: color, boxShadow: `0 0 20px ${color}`}} />;
};

// Big title / label card
export const Label: React.FC<{text: string; sub?: string; at: number; out?: number; y?: number; color?: string; size?: number}> = ({text, sub, at, out = 1e9, y = 230, color = '#FFD43B', size = 92}) => {
  const frame = useCurrentFrame();
  const f = frame - Math.round(at * FPS);
  if (f < 0 || frame > out * FPS + 12) return null;
  const s = spring({frame: f, fps: FPS, config: {damping: 14, stiffness: 160}});
  const o = interpolate(frame, [out * FPS, out * FPS + 12], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center', opacity: s * o, transform: `translateY(${(1 - s) * -40}px)`, fontFamily}}>
      <div style={{fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1, textShadow: `0 0 40px ${color}66, 0 6px 0 rgba(0,0,0,.5)`}}>{text}</div>
      {sub && <div style={{marginTop: 16, fontWeight: 800, fontSize: 44, color: 'white', opacity: 0.92, letterSpacing: 2, textTransform: 'uppercase', textShadow: '0 4px 12px rgba(0,0,0,.8)'}}>{sub}</div>}
    </div>
  );
};

export const Shake: React.FC<{at: number; dur?: number; amp?: number; children: React.ReactNode}> = ({at, dur = 0.6, amp = 28, children}) => {
  const frame = useCurrentFrame();
  const f = frame / FPS - at;
  const k = f >= 0 && f < dur ? Math.pow(1 - f / dur, 2) * amp : 0;
  const dx = k * (random('sx' + frame) - 0.5) * 2, dy = k * (random('sy' + frame) - 0.5) * 2;
  return <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px)`}}>{children}</AbsoluteFill>;
};

export const Flash: React.FC<{at: number; color?: string; dur?: number}> = ({at, color = 'white', dur = 0.35}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame / FPS - at, [0, 0.03, dur], [0, 0.85, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o}} /> : null;
};
