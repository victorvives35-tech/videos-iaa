// #183 nada — sky, sea and the giant wave (procedural shaders; every colour given in sRGB hex)
import {THREE, M} from '/lib/lib.js';
import {rnd} from '/lib/toonkit.js';
export const C3 = h => new THREE.Color(h);
const NOISE = `
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s/.9375; }
float rg(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*(1.-abs(2.*vn(p)-1.)); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s/.875; }`;

// ---------------- sky dome with painted clouds
export function makeSky(scene) {
  const U = {t: {value: 0}, top: {value: C3('#1c63c9')}, mid: {value: C3('#63b3f2')}, low: {value: C3('#ffe2b0')}, cl: {value: C3('#ffffff')}, cs: {value: C3('#b9c6e6')}, cover: {value: 0.5}, sunD: {value: new THREE.Vector3(-0.5, 0.35, -0.8).normalize()}, sunC: {value: C3('#fff0c0')}, sunS: {value: 1}, dark: {value: 1}};
  const m = new THREE.ShaderMaterial({uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `uniform float t,cover,sunS,dark; uniform vec3 top,mid,low,cl,cs,sunD,sunC; varying vec3 d; ${NOISE}
    void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(low,mid,smoothstep(0.,.16,y)); c=mix(c,top,smoothstep(.12,.75,y));
      vec2 q=v.xz/(y+.16); float n=fb(q*1.5+vec2(t*.02,0.)), n2=fb(q*1.5+vec2(t*.02,0.)+sunD.xz*.22); float k=smoothstep(cover,cover+.2,n)*smoothstep(.015,.14,y); vec3 cc=mix(cl,cs,smoothstep(-.02,.2,n2-n+.05*(n-.5))); cc=mix(cc,low,.35*(1.-smoothstep(0.,.3,y))); c=mix(c,cc,k*.92);
      float s=max(dot(v,sunD),0.); c+=sunC*sunS*(smoothstep(.9988,.9993,s)*6.+pow(s,220.)*.9+pow(s,12.)*.28); gl_FragColor=vec4(c*dark,1.); }`});
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; o.userData.paloShadow = true; scene.add(o); o.visible = false;   // paloShadow: keeps it out of the AO pass
  o.set = p => { for (const k in p) { const u = U[k]; if (u.value?.isColor) u.value.set(p[k]); else if (u.value?.isVector3) u.value.set(...p[k]).normalize(); else u.value = p[k]; } }; o.U = U; return o;
}

// ---------------- sea plane (y = 0 of its group) with a shoreline at z = edge; +z = towards the viewer
export function makeSeaPlane(scene) {
  const U = {t: {value: 0}, edge: {value: 1e4}, deep: {value: C3('#0a4f7d')}, shal: {value: C3('#2fb7b5')}, lo: {value: C3('#ffe2b0')}, hi: {value: C3('#3f93dc')}, sunD: {value: new THREE.Vector3(0, 0.2, -1)}, sunC: {value: C3('#fff0c0')}, spec: {value: 1}, amp: {value: 1}, fog: {value: 0.004}, fogC: {value: C3('#cfe6ee')}, sc: {value: 1}, foamK: {value: 1}, wake: {value: new THREE.Vector4(0, 0, 0, 0)}};
  const g = new THREE.PlaneGeometry(1400, 1400, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({uniforms: U, transparent: true, depthWrite: true, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform float t,edge,spec,amp,fog,sc,foamK; uniform vec3 deep,shal,lo,hi,sunD,sunC,fogC; uniform vec4 wake; varying vec3 w; ${NOISE}
    float hh(vec2 p){ return vn(p*vec2(.55,1.1)+vec2(t*.35,t*.5))*1.1+vn(p*vec2(1.7,2.9)+vec2(-t*.6,t*.9))*.5+vn(p*vec2(4.3,6.7)+vec2(t*1.1,-t*.7))*.2; }
    void main(){ vec2 p=w.xz/sc; float e=edge+(fb(vec2(w.x*.35,t*.12))-.5)*2.4+(vn(vec2(w.x*1.6,t*.3))-.5)*.5; float s=e-w.z; if(s<0.) discard;
      vec3 vd=cameraPosition-w; float D=length(vd); vd/=D; float at=amp/(1.+D*.045/sc); float E=.09+D*.0025; float a=hh(p),b=hh(p+vec2(E,0.)),c=hh(p+vec2(0.,E)); vec3 n=normalize(vec3((a-b)/E*.34*at,1.,(a-c)/E*.34*at));
      float fr=.04+.9*pow(1.-max(dot(n,vd),0.),4.); vec3 r=reflect(-vd,n); vec3 sky=mix(lo,hi,smoothstep(0.,.55,r.y));
      vec3 col=mix(deep,shal,clamp(smoothstep(6.,0.,s)*.9+smoothstep(.75,1.35,a)*.28,0.,1.)); col=mix(col,sky,clamp(fr,0.,.85));
      col+=sunC*spec*(pow(max(dot(r,sunD),0.),420.)*9.+pow(max(dot(r,sunD),0.),40.)*.22);
      float fo=smoothstep(.62,.8,rg(p*.9+vec2(0.,t*.25))+smoothstep(2.6,0.,s)*.35)*smoothstep(5.,.4,s)+smoothstep(.55,.0,s); fo+=smoothstep(.86,.95,rg(p*vec2(.35,.8)+vec2(t*.1,t*.2)))*.35*step(D,60.*sc);
      if(wake.w>0.){ vec2 q=w.xz-wake.xy; float l=length(q*vec2(1.,1.25)); fo+=(1.-smoothstep(.0,wake.z,abs(l-wake.w)))*(.45+.8*vn(p*5.)); }
      col=mix(col,vec3(.93,.98,1.),clamp(fo*foamK,0.,1.)*.92); col=mix(col,fogC,1.-exp(-D*fog)); gl_FragColor=vec4(col,smoothstep(0.,.18,s)); }`});
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); o.U = U;
  o.set = p => { for (const k in p) { const u = U[k]; if (u.value?.isColor) u.value.set(p[k]); else if (u.value?.isVector3) u.value.set(...p[k]).normalize(); else if (u.value?.isVector4) u.value.set(...p[k]); else u.value = p[k]; } }; return o;
}

// ---------------- the wave: height 1, face towards +z, x in ±XW. Scale the group.
const PROF = [[0.95, 0.0], [0.42, 0.035], [0.17, 0.15], [0.03, 0.34], [-0.03, 0.55], [0.0, 0.74], [0.11, 0.9], [0.28, 0.985], [0.46, 0.965], [0.58, 0.87], [0.62, 0.77]].map(p => new THREE.Vector3(p[0], p[1], 0));
const curve = new THREE.CatmullRomCurve3(PROF), XW = 2.0;
const n1 = (x, s) => Math.sin(x * 2.1 + s) * 0.5 + Math.sin(x * 4.7 + s * 2.3) * 0.3 + Math.sin(x * 9.3 + s * 1.7) * 0.2;
export function waveP(x, v, out = new THREE.Vector3()) {
  const lipK = 1 + 0.16 * n1(x, 1.3), p = curve.getPoint(Math.min(1, Math.max(0, v)) * (0.94 + 0.06 * n1(x, 4.1))), hK = 1 + 0.035 * n1(x * 0.8, 2.2), z = p.x > 0 && v > 0.55 ? p.x * lipK : p.x;
  return out.set(x, p.y * hK, z + 0.09 * n1(x * 0.7, 0.4) + 0.16 * x * x * 0.5);
}
export function makeWave(scene) {
  const G = new THREE.Group(); G.visible = false; scene.add(G); const NX = 150, NV = 60, pos = [], uv = [], idx = [], q = new THREE.Vector3();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NX; i++) { waveP(lerpX(i / NX), j / NV, q); pos.push(q.x, q.y, q.z); uv.push(lerpX(i / NX), j / NV); }
  function lerpX(k) { return -XW + 2 * XW * k; }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const U = {t: {value: 0}, alpha: {value: 0.62}, deep: {value: C3('#04364f')}, mid: {value: C3('#0a7d95')}, lite: {value: C3('#4fe3cf')}, sky: {value: C3('#bfe4ff')}, sunD: {value: new THREE.Vector3(-0.4, 0.7, 0.5).normalize()}, sunC: {value: C3('#fff2d0')}, k: {value: 1}, inner: {value: 0}, fogK: {value: 0}, fogC: {value: C3('#bcd8e6')}, top: {value: 1}};
  const vs = 'varying vec2 u; varying vec3 n,w; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
  const fs = `uniform float t,alpha,k,inner,fogK; uniform vec3 deep,mid,lite,sky,sunD,sunC,fogC; varying vec2 u; varying vec3 n,w; ${NOISE}
    void main(){ float v=u.y; vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; vec3 V=normalize(cameraPosition-w);
      vec2 fl=vec2(u.x*5.+.35*sin(v*7.+u.x*3.),v*5.-t*.55); float wr=fb(fl*vec2(1.,.6))-.5; vec2 q=fl+vec2(wr*1.4,wr*.8);
      float st=fb(vec2(q.x*3.4,q.y*.55)), web=rg(q*vec2(1.5,.8)), web2=rg(q*vec2(4.2,1.9)+3.7);
      float e=.03; float hx=fb(vec2((q.x+e)*3.4,q.y*.55))-st; N=normalize(N+vec3(-hx*5.5,.0,.0)+vec3(0.,(web-.5)*.35,0.));
      vec3 c=mix(deep,mid,smoothstep(.02,.62,v+wr*.35)); c=mix(c,lite,smoothstep(.45,.9,v+wr*.3)*(.55+.45*st)*smoothstep(1.03,.86,v)); c*=.72+.62*st;
      float df=clamp(dot(N,sunD)*.5+.55,0.,1.2); c*=mix(.62,1.18,df); float fr=pow(1.-abs(dot(N,V)),3.); c=mix(c,sky,fr*.42);
      vec3 H=normalize(V+sunD); c+=sunC*(pow(max(dot(N,H),0.),70.)*1.1+pow(max(dot(N,H),0.),12.)*.1);
      float fo=smoothstep(.80,.93,web)*.85+smoothstep(.84,.95,web2)*.5*smoothstep(.15,.7,v); fo*=.35+.75*smoothstep(.05,.8,v); fo+=smoothstep(.80,1.0,v+(web2-.55)*.38)*1.2; fo+=smoothstep(.13,.0,v+(web-.6)*.2)*1.1; fo=clamp(fo,0.,1.);
      vec3 F=mix(vec3(.62,.80,.90),vec3(1.05,1.08,1.1),clamp(df*.75+st*.35,0.,1.)); if(inner>.5){ gl_FragColor=vec4(c*.55*k,1.); } else { c=mix(c,F,fo); c*=k; c=mix(c,fogC,fogK); gl_FragColor=vec4(c,mix(alpha,1.,max(fo,fogK))); }
    }`;
  const front = new THREE.Mesh(geo, new THREE.ShaderMaterial({uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, side: THREE.DoubleSide})); front.renderOrder = 1; front.frustumCulled = false; G.add(front);
  const back = new THREE.Mesh(geo, new THREE.ShaderMaterial({uniforms: {...U, inner: {value: 1}}, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide, transparent: true})); back.position.set(0, -0.012, -0.15); back.scale.set(1.02, 0.985, 1); back.renderOrder = 0; back.frustumCulled = false; G.add(back);
  // foam: a sheet that wraps the lip, puffed up in the vertex shader (billowy noise) and lit with the same noise in the fragment shader
  const FX = 300, FA = 44, fp = [], fn = [], fu = [], fi = [], P0 = new THREE.Vector3(), P1 = new THREE.Vector3();
  for (let j = 0; j <= FA; j++) for (let i = 0; i <= FX; i++) { const x = lerpX(i / FX), a = j / FA, top = a < 0.62, tip = a >= 0.62 && a < 0.8, v = top ? 0.7 + 0.3 * (a / 0.62) : tip ? 1 : 1 - 0.1 * (a - 0.8) / 0.2; waveP(x, v, P0); waveP(x, Math.min(0.999, v) - 0.012, P1); const tx = waveTan(x, Math.min(1, v)), nz = tx[0], ny = tx[1]; const ang = top ? 0 : tip ? (a - 0.62) / 0.18 * Math.PI : Math.PI, c = Math.cos(ang), sn = Math.sin(ang), Nz = -ny * c + nz * sn, Ny = nz * c + ny * sn; const am = top ? 0.004 + 0.05 * Math.pow(a / 0.62, 1.3) : tip ? 0.054 : 0.054 * (1 - (a - 0.8) / 0.2); fp.push(P0.x, P0.y, P0.z); fn.push(0, Ny, Nz); fu.push(x, a, am); }
  function waveTan(x, v) { const e = 0.012, A = waveP(x, Math.min(1, v + e * 0.5), new THREE.Vector3()), B = waveP(x, Math.min(1, v + e * 0.5) - e, new THREE.Vector3()), dz = A.z - B.z, dy = A.y - B.y, l = Math.hypot(dz, dy) || 1; return [dz / l, dy / l]; }
  for (let j = 0; j < FA; j++) for (let i = 0; i < FX; i++) { const a = j * (FX + 1) + i, b = a + 1, c = a + FX + 1, d = c + 1; fi.push(a, b, d, a, d, c); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(fn, 3)); fg.setAttribute('q', new THREE.Float32BufferAttribute(fu, 3)); fg.setIndex(fi);
  const BIL = `${NOISE}\n float bl(vec2 p){ float a=.55,s=0.; for(int i=0;i<4;i++){ s+=a*abs(2.*vn(p)-1.); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }\n vec2 fq(vec3 q,float t){ return vec2(q.x*13.,q.y*6.5-t*1.15)+vec2(vn(vec2(q.x*5.,t*.4)),vn(vec2(q.x*4.+7.,q.y*3.-t*.5)))*1.2; }`;
  const F = new THREE.Mesh(fg, new THREE.ShaderMaterial({uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec3 q; uniform float t; varying vec3 vq,vn3,w; varying float h; ${BIL}\n void main(){ vq=q; h=bl(fq(q,t)); float big=.55+.9*vn(vec2(q.x*3.1+t*.3,2.)); vn3=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position+normal*q.z*(.25+2.1*h)*big,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform float t,k,fogK; uniform vec3 sunD,sunC,fogC,mid,lite; varying vec3 vq,vn3,w; varying float h; ${BIL}\n void main(){ vec2 p=fq(vq,t); float e=.05,a=bl(p),b=bl(p+vec2(e,0.)),c=bl(p+vec2(0.,e)); vec3 N=normalize(vn3),V=normalize(cameraPosition-w); vec3 T=vec3(1.,0.,0.),B=normalize(cross(N,T)); N=normalize(N-T*(b-a)/e*.85-B*(c-a)/e*.85); float edge=smoothstep(.0,.16,vq.y); if(a+edge*1.2<.42||vq.y>.985&&a<.3) discard;
      float big=vn(p*.45+1.7),df=clamp(dot(N,sunD),0.,1.)*.62+a*.5+big*.34; vec3 sh=mix(mid*.75+vec3(.12,.2,.26),vec3(.72,.88,.96),smoothstep(.1,.6,a+big*.2)); vec3 c3=mix(sh,vec3(.98,1.01,1.03),smoothstep(.42,1.12,df)); c3=mix(c3,lite*.55+.35,.35*smoothstep(.75,1.,vq.y)); c3+=sunC*.12*pow(max(dot(N,normalize(V+sunD)),0.),14.); c3*=k; gl_FragColor=vec4(mix(c3,fogC,fogK),1.); }`})); F.frustumCulled = false; F.castShadow = false; F.userData.paloShadow = true; G.add(F);
  const NS = 1700, sp = new Float32Array(NS * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const c = sc.getContext('2d'), gr = c.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  const pt = new THREE.CanvasTexture(sc), S = new THREE.Points(sg, new THREE.PointsMaterial({map: pt, color: '#f4fbff', size: 0.009, transparent: true, depthWrite: false, opacity: 0.9})); S.frustumCulled = false; S.renderOrder = 3; G.add(S);
  const NM = 150, mp = new Float32Array(NM * 3), mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); const MI = new THREE.Points(mg, new THREE.PointsMaterial({map: pt, color: '#f4fbff', size: 0.1, transparent: true, depthWrite: false, opacity: 0.2})); MI.frustumCulled = false; MI.renderOrder = 3; G.add(MI);
  const inside = new THREE.Group(); G.add(inside);
  Object.assign(G, {front, back, foam: F, spray: S, mist: MI, inside, U, col(o) { for (const n in o) { if (U[n].value.isColor) U[n].value.set(o[n]); else U[n].value.set(...o[n]).normalize(); } }, set(t, {k = 1, alpha = 0.62, fogK = 0, spray = 1, mist = 1} = {}) { U.t.value = t; U.k.value = k; U.alpha.value = alpha; U.fogK.value = fogK;
    for (let i = 0; i < NS; i++) { const u = (t * (0.5 + 0.7 * rnd(i + 3)) + rnd(i + 7)) % 1, x = -XW + 2 * XW * rnd(i), hi = i % 3 === 0; waveP(x, hi ? 0.78 : 1, q); sp[i * 3] = q.x + (rnd(i + 11) - 0.5) * 0.1; sp[i * 3 + 1] = q.y + (hi ? (0.2 * u - 0.15 * u * u) * (0.4 + rnd(i + 13)) + 0.02 : -0.55 * u * u * (0.3 + rnd(i + 15))); sp[i * 3 + 2] = q.z + (hi ? 0.24 * u : 0.02 + 0.1 * u) * (rnd(i + 17) + 0.3); } sg.attributes.position.needsUpdate = true; S.material.opacity = 0.85 * spray; S.material.size = 0.009 * G.scale.y; S.material.color.set('#f4fbff').multiplyScalar(k); S.visible = spray > 0;
    for (let i = 0; i < NM; i++) { const u = (t * (0.18 + 0.2 * rnd(i + 3)) + rnd(i + 7)) % 1, x = -XW + 2 * XW * rnd(i + 31), lo = i % 2; waveP(x, lo ? 0.03 : 0.8, q); mp[i * 3] = q.x; mp[i * 3 + 1] = lo ? 0.02 + 0.07 * u : q.y + 0.03 + 0.06 * u; mp[i * 3 + 2] = q.z + (lo ? 0.05 + 0.1 * u : -0.12 * u); } mg.attributes.position.needsUpdate = true; MI.material.size = 0.11 * G.scale.y; MI.material.opacity = 0.2 * mist; MI.material.color.set('#eaf6ff').multiplyScalar(k); MI.visible = mist > 0; }});
  return G;
}
