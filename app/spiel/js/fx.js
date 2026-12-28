'use strict';
/* Lichteffekte mit WebGL. Das unbeleuchtete Bild wird statt der einfachen Lichtkarte durch drei Shader geschickt und landet wieder auf derselben Zeichenfläche. Ohne WebGL bleibt alles wie vorher */
const FXN = ['Aus', 'Sparsam', 'Voll'], FXKEY = 'cinder-fx'; let fxLv = 2, fxAuto = 1, fxGL = null, fxBad = 0, fxSlow = 0, fxT0 = 0, fxWarm = 0, wetK = 0;
try { const v = localStorage.getItem(FXKEY); if (v !== null && v !== '') { fxLv = clamp(+v | 0, 0, 2); fxAuto = 0; } } catch (e) { }
function setFx(v, auto) { fxLv = v; fxSlow = fxWarm = 0; if (!auto) { fxAuto = 0; try { localStorage.setItem(FXKEY, v); } catch (e) { } } }
ACT.fx = () => { setFx((fxLv + 2) % 3); panel(); };

/* ---------- Was der Shader über das Bild wissen muss: Lichter, Hindernisse, Wasser ---------- */
let fxL = [], fxAmb = '#ffffff', fxS = [], fxC = []; const fxOn = () => fxLv > 0 && !fxBad;
function fxWrap(g) { if (g.fxw) return; g.fxw = 1; const di = g.drawImage, fr = g.fillRect; g.drawImage = function (s, x, y, w, h, ...r) { const i = LIGHT.indexOf(s); if (i >= 0 && fxOn()) { fxL.push([x + w / 2, y + h / 2, w / 2, i, g.globalAlpha]); return; } return di.call(g, s, x, y, w, h, ...r); }; g.fillRect = function (x, y, w, h) { if (w >= VW && g.globalCompositeOperation === 'source-over') { fxL = []; fxAmb = g.fillStyle; } return fr.call(g, x, y, w, h); }; }
fxWrap(lg); const resizeFx = resize; resize = function () { resizeFx(); fxWrap(lg); };
const shadowFx = shadow; shadow = function (x, y, w, h) { if (w > 9 && fxS.length < 260 && fxOn()) fxS.push(x, y, w); return shadowFx(x, y, w, h); };
const castFx = cast; cast = function (s, x, y, a, b, c, d, fx) { if (a === undefined && fxC.length < 700 && fxOn()) fxC.push(s, x, y); return castFx(s, x, y, a, b, c, d, fx); };
const fxG = new Map(); function fxGreen(s) { let c = fxG.get(s); if (!c) { let g; [c, g] = cvp(Math.max(1, s.width >> 1), Math.max(1, s.height >> 1)); g.imageSmoothingEnabled = true; g.drawImage(hdOf(s), 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#00ff00'; g.fillRect(0, 0, c.width, c.height); fxG.set(s, c); } return c; }
let OC = null, og = null;
/* Rot: wirft Schatten. Grün: steht aufrecht und liegt nicht selbst im Schatten. Blau: Wasser */
function fxMask(cx, cy) {
  const w = VW >> 1, h = VH >> 1; if (!OC || OC.width !== w || OC.height !== h) [OC, og] = cvp(w, h); og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.fillStyle = '#000'; og.fillRect(0, 0, w, h); og.setTransform(w / VW, 0, 0, h / VH, -cx * w / VW, -cy * h / VH); const over = !MN && !HL && !inRoom && !ZG, x0 = Math.floor(cx / T), y0 = Math.floor(cy / T), x1 = x0 + VW / T + 2, y1 = y0 + VH / T + 2;
  if (over) {
    og.fillStyle = '#0000ff'; if (!winter()) for (let y = Math.max(cy, -48 * T) - 4; y < cy + VH + 4; y += 4) { const X = creekX(y); if (X > cx - 30 && X < cx + VW + 30 && !onBridge(Math.floor(y / T))) og.fillRect(X - 18, y, 36, 4.5); } if (cy < -40 * T && !winter()) { og.beginPath(); og.ellipse(LAKE.x * T, LAKE.y * T, LAKE.rx * T - 5, LAKE.ry * T - 3, 0, 0, 7); og.fill(); }
    for (let i = 0; i < fxC.length; i += 3) { const s = fxC[i], x = fxC[i + 1], y = fxC[i + 2], q = s.width; if (x + q < cx || x - q > cx + VW || y < cy - 6 || y - s.height > cy + VH) continue; og.drawImage(fxGreen(s), x - q / 2, y - s.height, q, s.height); } og.fillStyle = '#ff0000'; for (let i = 0; i < fxC.length; i += 3) { const s = fxC[i], x = fxC[i + 1], y = fxC[i + 2], q = s.width; if (q > 70) og.fillRect(x - q * .44, y - 15, q * .88, 8); else if (q > 20) { og.beginPath(); og.ellipse(x, y - 3, q * .2, 3, 0, 0, 7); og.fill(); } }
  }
  if (HL || MN && !MN.wood) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { let v; if (HL) { if (x < 0 || y < 0 || x >= HL.w || y >= HL.h) v = 1; else { const q = HL.map[HI(x, y)]; v = q === 0 || q === 2; } } else v = x < 0 || y < 0 || x >= W || y >= HT || !MN.m[TI(x, y)]; if (v) { og.fillStyle = '#ffff00'; og.fillRect(x * T, y * T, 16.5, 16.5); } }
  for (let i = 0; i < fxS.length; i += 3) { const x = fxS[i], y = fxS[i + 1], q = fxS[i + 2]; if (x < cx - 40 || x > cx + VW + 40 || y < cy - 10 || y > cy + VH + 50) continue; const h = q > 26 ? 17 : 15; og.fillStyle = '#00ff00'; og.beginPath(); og.ellipse(x, y - h + 1, q * .44, h, 0, 0, 7); og.fill(); } og.fillStyle = '#ff0000'; for (let i = 0; i < fxS.length; i += 3) { og.beginPath(); og.ellipse(fxS[i], fxS[i + 1] - 1, fxS[i + 2] * .34, 2.6, 0, 0, 7); og.fill(); }
  fxS = []; fxC = [];
}

/* ---------- Shader ---------- */
const FXV = 'attribute vec2 a;varying vec2 v;uniform float uF;void main(){v=a;gl_Position=vec4(a.x*2.-1.,uF>.5?1.-a.y*2.:a.y*2.-1.,0.,1.);}';
const FXH = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform vec2 uR,uC;uniform float uT;\nfloat hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.71);}\nfloat ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}\nfloat fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}\n';
/* Erster Durchgang: Licht mit weichen Schatten, in halber Auflösung */
const fxFL = full => FXH + `#define N 28\nuniform vec3 uA;uniform vec4 uL[N];uniform sampler2D uO;uniform float uCo;
void main(){vec2 q=v*uR;vec3 l=uA;float fac=texture2D(uO,v).g;for(int i=0;i<N;i++){vec4 g=uL[i];if(g.z<1.)continue;vec2 d=g.xy-q;d.y*=1.18;float r=length(d);if(r>g.z*1.12)continue;float k=1.-r/(g.z*1.12);k=k*k*(1.6-.6*k);float ty=floor(g.w*.5);k*=g.w-ty*2.;
${full ? `float s=0.,L=length(g.xy-q);if(L>14.&&fac<.5){float j=hs(floor(q+uC))*.8;for(int n=0;n<11;n++){float t=(float(n)+j)/11.*(L-11.)+4.;if(t>L-11.)break;s+=texture2D(uO,(q+(g.xy-q)/L*t)/uR).r;}s=clamp(s*.62,0.,.82);}k*=1.-s;` : ''}
vec3 c=ty<.5?vec3(1.,.72,.4):ty<1.5?vec3(.5,.58,.86):vec3(.5,.36,.18);l+=c*k*uCo;}gl_FragColor=vec4(l*.5,1.);}`;
/* Zweiter Durchgang: helle Stellen herausziehen und weich zeichnen */
const FXB = FXH + 'uniform sampler2D uS,uLt;uniform float uTh;void main(){vec3 c=texture2D(uS,v).rgb*texture2D(uLt,v).rgb*2.;float m=max(c.r,max(c.g,c.b)),s=m-min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uTh,uTh+.3,m*(.62+s*.62)),1.);}';
const FXU = FXH + 'uniform sampler2D uS;uniform vec2 uD;void main(){vec3 c=texture2D(uS,v).rgb*.227;for(int i=1;i<5;i++){float f=float(i);float w=i==1?.194:i==2?.122:i==3?.054:.016;c+=(texture2D(uS,v+uD*f).rgb+texture2D(uS,v-uD*f).rgb)*w;}gl_FragColor=vec4(c,1.);}';
/* Dritter Durchgang: Wasserton, nasser Boden (ohne Spiegelungen), Nebel, Staub, Hitze, Farbstimmung */
const fxFC = full => FXH + `uniform sampler2D uS,uO,uLt,uB;uniform vec3 uFc,uDc,uSh,uHi,uSu;uniform float uFo,uDu,uHe,uCl,uWe,uBl,uSa,uCn,uSun,uSx;
void main(){vec2 w=uC+v*uR,u=v;${full ? 'if(uHe>0.){float h=ns(vec2(w.x*.09,w.y*.16+uT*3.2))-.5;u.x+=h*uHe*2.4/uR.x;}' : ''}vec4 o=texture2D(uO,v);vec3 c=texture2D(uS,u).rgb,l=texture2D(uLt,v).rgb*2.;vec3 am=clamp(l,0.,1.3);
if(uWe>.02)c*=1.-.14*uWe*(1.-o.g);
if(uCl>0.)c*=1.-uCl*smoothstep(.46,.66,fb(w*.0042+vec2(uT*.016,uT*.006)));
vec3 e=c*l;float lum=clamp(dot(am,vec3(.33)),0.,1.);
if(uFo>0.){float f=fb(vec2(w.x*.0075+uT*.045,w.y*.013-uT*.012));f=smoothstep(.28,.78,f);e=mix(e,uFc*(.28+.72*am),f*uFo);}
if(uDu>0.){float f=fb(vec2(w.x*.006-uT*.24,w.y*.021+uT*.03));f=smoothstep(.45,.85,f);e=mix(e,uDc*am,f*uDu);}
if(uSun>0.){float s=uSx>0.?v.x:1.-v.x;float ry=fb(vec2((w.y*1.5+(uSx>0.?w.x:-w.x)*.55)*.018,uT*.03));e+=uSu*uSun*s*s*(.05+.2*smoothstep(.42,.75,ry));e*=1.+uSun*(s-.5)*.16;}
e+=texture2D(uB,v).rgb*uBl;
float y=dot(e,vec3(.299,.587,.114));e=mix(vec3(y),e,uSa);e=mix(e*uSh,e*uHi,smoothstep(.08,.62,y));e=max(e,0.);e=e/(1.+max(max(e.r,max(e.g,e.b))-.82,0.)*.7);e=mix(e,e*e*(3.-2.*clamp(e,0.,1.)),uCn);
e+=(hs(gl_FragCoord.xy+fract(uT)*61.)-.5)*.012;gl_FragColor=vec4(e,1.);}`;
function fxInit(full) {
  const c = document.createElement('canvas'); c.raw = 1; const g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) return null; c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (fxGL && fxGL.c === c) { fxGL = null; fxBad = 1; } }); c.addEventListener('webglcontextrestored', () => { fxGL = null; fxBad = 0; });
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, vs = sh(g.VERTEX_SHADER, FXV), pr = f => { const o = g.createProgram(); g.attachShader(o, vs); g.attachShader(o, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(o, 0, 'a'); g.linkProgram(o); if (!g.getProgramParameter(o, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(o)); const L = {}; return { o, u: n => n in L ? L[n] : L[n] = g.getUniformLocation(o, n) }; };
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const tx = near => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, near ? g.NEAREST : g.LINEAR], [g.TEXTURE_MAG_FILTER, near ? g.NEAREST : g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }, fbo = () => { const t = tx(), f = g.createFramebuffer(); return { t, f, w: 0, h: 0 }; };
  return { c, g, full, S: tx(1), O: tx(), L: fbo(), L2: fbo(), B1: fbo(), B2: fbo(), pL: pr(fxFL(full)), pB: full ? pr(FXB) : null, pU: full ? pr(FXU) : null, pC: pr(fxFC(full)) };
}
const rgb1 = k => { const q = k[0] === '#' ? hex(k) : k.match(/[\d.]+/g).map(Number); return [q[0] / 255, q[1] / 255, q[2] / 255]; };
/* Stimmung je nach Ort, Uhrzeit und Wetter */
function fxMood(cx, cy) {
  const t = S ? seaLight(S.t) : 12, bump = (a, b, c) => clamp(1 - Math.abs(t - a) / b, 0, 1) * c, m = { fo: 0, fc: [.62, .66, .7], du: 0, dc: [.86, .62, .4], he: 0, cl: 0, we: 0, bl: .8, sa: 1.06, cn: .32, sun: 0, sx: 1, su: [1, .55, .28], sh: [.93, .97, 1.08], hi: [1.05, 1.005, .94], co: 1.15, ex: 1.06 };
  if (HL) { const k = hk(), c = rgb1(THEME[HL.th].glow); m.bl = 1.35; m.sa = 1.16; m.cn = .42; m.co = 1.05; m.he = k === 'wasser' ? 0 : .8; m.fo = .3; m.fc = [c[0] * .42 + .06, c[1] * .42 + .05, c[2] * .42 + .06]; m.sh = [.9 + c[0] * .22, .9 + c[1] * .16, .92 + c[2] * .2]; m.hi = [1.06, 1, .93]; return m; }
  if (inRoom) { m.bl = .75; m.fo = .07; m.fc = [.9, .7, .46]; m.co = .95; return m; }
  if (MN && !MN.wood) { const q = Math.min(2, (MN.n - 1) / 10 | 0); m.bl = 1; m.co = 1.2; m.ex = 1.25; m.fo = [.12, .24, .16][q]; m.fc = [[.6, .48, .34], [.32, .5, .56], [.56, .26, .16]][q]; m.he = q === 2 ? .7 : 0; m.sh = [[.98, .95, .98], [.86, .98, 1.1], [1.06, .9, .92]][q]; return m; }
  const day = clamp(Math.min(t - 6.5, 18.5 - t) / 1.5, 0, 1), nt0 = t > 12 ? clamp((t - 19.2) / 2, 0, 1) : clamp((6.2 - t) / 1.8, 0, 1), nt = nt0 * nt0 * (3 - 2 * nt0), ml = (a, b) => a.map((v, i) => v + (b[i] - v) * nt), w = winter(), wet = w ? 0 : wetK; m.sun = (bump(18.3, 1.7, 1) || bump(6.5, 1.3, .8)) * (1 - rainK * .8); m.sx = t > 12 ? -1 : 1; m.su = t > 12 ? [.9, .48, .26] : [1, .68, .48]; m.fo = bump(6.4, 2, .34) + bump(20.6, 1.6, .14) + nt * .13 + rainK * .24; m.we = wet; m.cl = .2 * day * (1 - rainK); m.sun *= .8; m.ex = 1.06 + m.sun * .12 + nt * .24; m.sh = ml(m.sh, [.86, .95, 1.12]); m.hi = ml(m.hi, [1.08, 1.02, .9]); m.fc = ml(m.fc, [.42, .5, .68]); m.sa -= m.sun * .12 + nt * .04; m.bl = .55 + m.sun * .2 + nt * .6;
  if (w) { m.sh = [.92, .98, 1.1]; m.hi = [1, 1.01, 1.03]; m.sa = .96; m.fo += .08; m.bl *= .7; } if (ZG) { m.sun *= .45; m.du = w ? .16 : .34; if (w) m.dc = [.82, .86, .9]; m.cl = 0; return m; } if (MN) { m.fo += .24 + bump(6.4, 2, .1); m.fc = ml([.6, .7, .62], [.36, .46, .52]); m.sun *= .7; return m; }
  const ty = (cy + VH / 2) / T, tx = (cx + VW / 2) / T, red = ty < -4 && ty > -37 || ty > -62 && ty < -36 && tx > MX(66), fr = ty < -70; if (fr) { m.fo += .22; m.fc = [.74, .82, .9]; m.sh = [.88, .97, 1.13]; m.hi = [1, 1.02, 1.05]; } else if (!w) { m.du = (red ? .34 : tx > 79 ? .2 : .1) * (1 - rainK) * (.4 + .6 * day); m.he = day * (red ? .75 : tx > 79 ? .4 : 0) * (sea() === 3 ? 1.3 : .8) * (1 - rainK) * clamp((t - 9) / 2, 0, 1); } return m;
}
let fxMs = 0; function fxRun(cx, cy) {
  const full = fxLv > 1; if (!fxGL || fxGL.full !== full) { fxGL = fxInit(full); if (!fxGL) { fxBad = 1; return false; } }
  const G = fxGL, g = G.g, w = VW * 2, h = VH * 2; if (G.c.width !== w || G.c.height !== h) { G.c.width = w; G.c.height = h; } const size = (o, a, b) => { if (o.w === a && o.h === b) return; o.w = a; o.h = b; g.bindTexture(g.TEXTURE_2D, o.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, a, b, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, o.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.t, 0); }; g.activeTexture(g.TEXTURE0); size(G.L, VW, VH); if (full) { size(G.L2, VW, VH); size(G.B1, VW >> 1, VH >> 1); size(G.B2, VW >> 1, VH >> 1); }
  fxMask(cx, cy); const up = (t, c) => { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c); }; up(G.S, canvas); up(G.O, OC); const M = fxMood(cx, cy);
  const use = (P0, to) => { g.useProgram(P0.o); g.bindFramebuffer(g.FRAMEBUFFER, to ? to.f : null); g.viewport(0, 0, to ? to.w : w, to ? to.h : h); g.uniform1f(P0.u('uF'), to ? 0 : 1); g.uniform2f(P0.u('uR'), VW, VH); g.uniform2f(P0.u('uC'), cx, cy); g.uniform1f(P0.u('uT'), time % 900); }, tex = (P0, n, i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(P0.u(n), i); }, go = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  const N = 28, L = fxL.filter(l => l[0] > -l[2] && l[0] < VW + l[2] && l[1] > -l[2] && l[1] < VH + l[2]).map(l => [...l, Math.hypot(l[0] - VW / 2, l[1] - VH / 2) - l[2]]).sort((a, b) => a[5] - b[5]), cut = L.length > N ? L[N][5] : 1e9, A = new Float32Array(N * 4); L.length = Math.min(N, L.length); /* Gibt es mehr Lampen als Plätze, blenden die fernsten weich aus */ L.forEach((l, i) => A.set([l[0], l[1], l[2], l[3] * 2 + clamp((cut - l[5]) / 45, 0, 1) * Math.min(1, l[4])], i * 4)); let k = L.length; for (const f of flash) if (k < N && !HL && !inRoom && !MN && !ZG) A.set([f.x - cx, f.y - cy, 105, 5], 4 * k++);
  use(G.pL, G.L); g.uniform3fv(G.pL.u('uA'), rgb1(fxAmb).map((v, i) => v * M.ex + (i === 2 ? .02 : .01))); g.uniform4fv(G.pL.u('uL'), A); g.uniform1f(G.pL.u('uCo'), M.co); tex(G.pL, 'uO', 0, G.O); go();
  /* Schattenkanten glätten */ if (full) for (const [a, b, x, y] of [[G.L, G.L2, .8, 0], [G.L2, G.L, 0, .8]]) { use(G.pU, b); tex(G.pU, 'uS', 0, a.t); g.uniform2f(G.pU.u('uD'), x / a.w, y / a.h); go(); }
  if (full) { use(G.pB, G.B1); tex(G.pB, 'uS', 0, G.S); tex(G.pB, 'uLt', 1, G.L.t); g.uniform1f(G.pB.u('uTh'), HL ? .5 : .62); go(); for (const [a, b, x, y] of [[G.B1, G.B2, 1.4, 0], [G.B2, G.B1, 0, 1.4], [G.B1, G.B2, 2.6, 0], [G.B2, G.B1, 0, 2.6]]) { use(G.pU, b); tex(G.pU, 'uS', 0, a.t); g.uniform2f(G.pU.u('uD'), x / a.w, y / a.h); go(); } }
  const P0 = G.pC; use(P0, null); tex(P0, 'uS', 0, G.S); tex(P0, 'uO', 1, G.O); tex(P0, 'uLt', 2, G.L.t); tex(P0, 'uB', 3, full ? G.B1.t : G.O); const f1 = (n, v) => g.uniform1f(P0.u(n), v), f3 = (n, v) => g.uniform3fv(P0.u(n), v); f3('uFc', M.fc); f3('uDc', M.dc); f3('uSh', M.sh); f3('uHi', M.hi); f3('uSu', M.su); f1('uFo', M.fo); f1('uDu', M.du); f1('uHe', calm ? 0 : M.he); f1('uCl', M.cl); f1('uWe', M.we); f1('uBl', full ? M.bl * .55 : 0); f1('uSa', M.sa); f1('uCn', M.cn); f1('uSun', M.sun); f1('uSx', M.sx); go(); g.activeTexture(g.TEXTURE0);
  ctx.drawImage(G.c, cx, cy, VW, VH); return true;
}
const lightMapFx = lightMap; lightMap = function (cx, cy) {
  if (!fxOn()) { fxS = []; fxC = []; return lightMapFx(cx, cy); } const now = performance.now(), d = Math.min(.2, (now - fxT0) / 1000); wetK = rainK > .1 ? Math.min(1, wetK + d * .12) : Math.max(0, wetK - d * .016);
  /* Von selbst herunterschalten, wenn das Gerät nicht mitkommt */ if (fxAuto && !document.hidden && d < .2) { fxWarm++; if (fxWarm > 60) fxSlow += ((d > .036 ? 1 : 0) - fxSlow) * .012; if (fxWarm > 240 && fxSlow > .6) { setFx(fxLv - 1, 1); toast(fxLv ? 'Die Lichteffekte laufen jetzt sparsamer, damit das Spiel flüssig bleibt.' : 'Die Lichteffekte sind aus, damit das Spiel flüssig bleibt. Im Menü kannst du sie wieder einschalten.'); } } fxT0 = now;
  let ok = false; try { ok = fxRun(cx, cy); } catch (e) { fxBad = 1; console.warn('Effekte aus:', e.message); } if (!ok) { fxS = []; fxC = []; lg.globalCompositeOperation = 'lighter'; for (const [x, y, r, i] of fxL) lg.drawImage(LIGHT[i], x - r, y - r, r * 2, r * 2); lightMapFx(cx, cy); }
};
