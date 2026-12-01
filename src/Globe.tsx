import React, {useMemo} from 'react';
import {geoOrthographic, geoPath, geoGraticule10, geoCircle} from 'd3-geo';
import {feature} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import {mixColor} from './common';

const LAND: any = feature(land50 as any, (land50 as any).objects.land);
const GRAT = geoGraticule10();

type Props = {
  size: number; rot: number; tilt?: number; id: string;
  oceanShift?: number; // 0..1 oceans migrate to poles
  sunLon?: number | null; // longitude of subsolar point (null = no night)
  glow?: number;
};

export const Globe: React.FC<Props> = ({size, rot, tilt = 18, id, oceanShift = 0, sunLon = null, glow = 1}) => {
  const r = size / 2;
  const proj = useMemo(() => geoOrthographic().scale(r).translate([r, r]).clipAngle(90), [r]);
  proj.rotate([rot, -tilt, 0]);
  const path = geoPath(proj);
  const landPath = path(LAND) || '';
  const sea = mixColor('#1b6fb3', '#a8814f', oceanShift);
  const capR = oceanShift * 38;
  const capN = capR > 0.5 ? path(geoCircle().center([0, 90]).radius(capR)()) : null;
  const capS = capR > 0.5 ? path(geoCircle().center([0, -90]).radius(capR)()) : null;
  const night = sunLon !== null ? path(geoCircle().center([sunLon + 180, 0]).radius(90)()) : null;
  const pad = size * 0.25;
  return (
    <svg width={size + pad * 2} height={size + pad * 2} viewBox={`${-pad} ${-pad} ${size + pad * 2} ${size + pad * 2}`} style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={id + 'atm'} cx="50%" cy="50%" r="50%">
          <stop offset="64%" stopColor="#5fb8ff" stopOpacity={0.55 * glow} />
          <stop offset="74%" stopColor="#3a8dff" stopOpacity={0.22 * glow} />
          <stop offset="100%" stopColor="#1a4cff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'ocean'} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={mixColor('#3fa4e8', '#d2a868', oceanShift)} />
          <stop offset="100%" stopColor={sea} />
        </radialGradient>
        <linearGradient id={id + 'land'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8eef0" /><stop offset="14%" stopColor="#7aa35a" />
          <stop offset="40%" stopColor="#4f8a3c" /><stop offset="50%" stopColor="#b59a5e" />
          <stop offset="60%" stopColor="#4f8a3c" /><stop offset="86%" stopColor="#7aa35a" /><stop offset="100%" stopColor="#e8eef0" />
        </linearGradient>
        <radialGradient id={id + 'shade'} cx="32%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="45%" stopColor="#fff" stopOpacity={0} />
          <stop offset="80%" stopColor="#000" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.75} />
        </radialGradient>
        <clipPath id={id + 'clip'}><circle cx={r} cy={r} r={r} /></clipPath>
        <filter id={id + 'blur'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={size * 0.018} /></filter>
      </defs>
      <circle cx={r} cy={r} r={r * 1.22} fill={`url(#${id}atm)`} />
      <g clipPath={`url(#${id}clip)`}>
        <circle cx={r} cy={r} r={r} fill={`url(#${id}ocean)`} />
        <path d={path(GRAT) || ''} fill="none" stroke="#fff" strokeOpacity={0.07} strokeWidth={1.5} />
        <path d={landPath} fill={`url(#${id}land)`} stroke="#2e5e2a" strokeWidth={1} />
        {capN && <path d={capN} fill="#1d78c2" stroke="#7fd0ff" strokeWidth={3} strokeOpacity={0.6} />}
        {capS && <path d={capS} fill="#1d78c2" stroke="#7fd0ff" strokeWidth={3} strokeOpacity={0.6} />}
        {night && <path d={night} fill="#020617" fillOpacity={0.82} filter={`url(#${id}blur)`} />}
        <circle cx={r} cy={r} r={r} fill={`url(#${id}shade)`} />
        <circle cx={r} cy={r} r={r - 2} fill="none" stroke="#9fd6ff" strokeOpacity={0.5 * glow} strokeWidth={size * 0.012} filter={`url(#${id}blur)`} />
      </g>
    </svg>
  );
};
