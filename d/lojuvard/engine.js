// Стена изразцов: экран разбит на восьмиконечные звёзды и кресты. При смене снимка каждый
// изразец переворачивается в объёме, на обороте у него следующий снимок. Без библиотек.
{
const PHOTO = `
uniform sampler2D C0, D0, C1, D1, H; uniform vec4 R0, R1, RA; uniform vec4 W0, W1; uniform vec2 F0, F1;
uniform vec2 view; uniform float arch0, arch1, wall;
vec3 shot(sampler2D C, sampler2D D, vec4 r, vec4 w, vec2 f, float arch, vec2 s){
  vec2 p = s * view, u = (p - r.xy) / r.zw, k = u;
  for (int i = 0; i < 5; i++) { float d = textureLod(D, k, 0.).r; k = f + (u - f - w.xy * (d - .35)) / (1. + w.z * (d - .2)); }
  vec3 c = texture(C, k).rgb;
  if (arch > .5) { // арка на переднем плане, ниже кадра кладка отражается
    vec2 q = (p - RA.xy) / RA.zw; q.y = q.y > 1. ? 2. - q.y : q.y;
    vec4 a = texture(H, q); c = mix(c, a.rgb, a.a);
  }
  return c;
}`;
const FACE = `#version 300 es
precision highp float; in vec2 s; out vec4 o; uniform float fade, dim;
${PHOTO}
void main(){ vec3 c = shot(C0, D0, R0, W0, F0, arch0, s);
  if (fade > 0.) c = mix(c, shot(C1, D1, R1, W1, F1, arch1, s), fade); o = vec4(mix(c, vec3(.04, .1, .34), dim), 1.); }`;
const FACEV = `#version 300 es
in vec2 p; out vec2 s; void main(){ s = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
const TILEV = `#version 300 es
in vec4 v; in vec2 n2; in vec4 i; // v: xy, сторона (1 лицо, -1 оборот, 0 торец), край; i: центр, тип, случайность
uniform float T, asp, th, span; uniform vec2 org;
out vec2 s; out vec3 nrm; out float side, edge, act, kind, rnd, half1;
void main(){
  vec2 dir = i.xy - org; float dist = length(dir), a0 = atan(dir.y, dir.x);
  float a = floor(a0 / .7853982 + .5) * .7853982 + 1.5707963; vec2 ax = vec2(cos(a), sin(a)), px = vec2(-ax.y, ax.x);
  float t = clamp((T * (span + .62) - dist * span / max(.01, uMax) - i.w * .1) / .5, 0., 1.);
  float e = t * t * t * (t * (t * 6. - 15.) + 10.), an = e * 3.14159265;
  act = sin(an); half1 = e;
  vec2 l = v.xy; float z = (v.z > .5 ? .5 : v.z < -.5 ? -.5 : n2.x > 5. ? -.5 : .5) * th;
  float c = cos(an), sn = sin(an), m = dot(l, px), q = dot(l, ax);
  vec3 P = vec3(ax * q + px * (m * c + z * sn), z * c - m * sn);
  vec2 N2 = n2.x > 5. ? n2 - 10. : n2; vec3 N = abs(v.z) > .5 ? vec3(0., 0., v.z) : vec3(N2, 0.);
  float nm = dot(N.xy, px), nq = dot(N.xy, ax);
  nrm = vec3(ax * nq + px * (nm * c + N.z * sn), N.z * c - nm * sn);
  P.xy *= 1. - .05 * act; P.z += act * (.3 + .25 * i.w) - th * .5; P.xy += i.xy;
  vec2 rest = i.xy + (v.z < -.5 || (v.z == 0. && e > .5) ? ax * q - px * m : l); // оборот ложится зеркально
  s = vec2(rest.x / asp * .5 + .5, .5 - rest.y * .5);
  side = v.z; edge = v.w; kind = i.z; rnd = i.w;
  float w = 1. - P.z / 3.2; gl_Position = vec4(P.x / asp, P.y, -P.z * .25 * w, w);
}`.replace('uniform float T,', 'uniform float uMax, T,');
const TILEF = `#version 300 es
precision highp float; in vec2 s; in vec3 nrm; in float side, edge, act, kind, rnd, half1; out vec4 o; uniform float time;
${PHOTO}
void main(){
  vec3 n = normalize(nrm), tur = vec3(.03, .6, .62), lap = vec3(.07, .17, .55), c; float g = act;
  if (side > .5 && wall > .5) {
    float r = smoothstep(.02, .0, abs(edge - .62) - .025), core = 1. - smoothstep(.3, .33, edge);
    c = kind < .5 ? mix(mix(tur, vec3(.96, .98, .97), r), lap, core) : mix(mix(vec3(.95, .97, .96), tur, r), vec3(.95, .7, .2), core * step(edge, .2));
    c *= .93 + .1 * rnd; g = 1.;
    float sw = fract(time * .42) * 3.4 - .7 - (s.x + 1. - s.y) * .9; c += .5 * exp(-sw * sw * 40.) * (.4 + .6 * rnd); // блик по глазури, пока грузятся снимки
  } else if (side > .5) c = shot(C0, D0, R0, W0, F0, arch0, s);
  else if (side < -.5) c = shot(C1, D1, R1, W1, F1, arch1, s);
  else { c = kind < .5 ? tur : lap; // пока изразец лежит, торец не виден
    if (act < .08) c = mix(half1 > .5 ? shot(C1, D1, R1, W1, F1, arch1, s) : wall > .5 ? c * .5 : shot(C0, D0, R0, W0, F0, arch0, s), c, act / .08); }
  vec3 h = normalize(vec3(-.35, .55, .9));
  float df = .5 + .5 * max(n.z, 0.) + .12 * n.y, sp = pow(max(dot(n, h), 0.), 26.);
  vec3 lit = c * df + vec3(.8, .97, 1.) * sp * .6;
  c = mix(c, lit, smoothstep(0., .25, act)) ;
  c *= 1. - .5 * smoothstep(.93, 1., edge) * smoothstep(0., .2, g) * step(.5, abs(side));
  o = vec4(c, 1.);
}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

window.createWall = (canvas, scenes, opt = {}) => {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const small = Math.min(innerWidth, innerHeight) < 700 || innerWidth < 800;
  const prog = (v, f, at) => {
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const S = gl.createShader(t); gl.shaderSource(S, s); gl.compileShader(S);
      if (!gl.getShaderParameter(S, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(S)); gl.attachShader(P, S);
    }
    at.forEach((a, i) => gl.bindAttribLocation(P, i, a)); gl.linkProgram(P);
    const u = {}; for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(P, i).name; u[n] = gl.getUniformLocation(P, n); }
    return { P, u };
  };
  const face = prog(FACEV, FACE, ['p']), tile = prog(TILEV, TILEF, ['v', 'n2', 'i']);
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Контуры: звезда {8/2} и крест между четырьмя звёздами, радиус 1
  const K = Math.SQRT1_2 / Math.cos(Math.PI / 8), pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const star = [...Array(16)].map((_, k) => pol(k % 2 ? K : 1, k * Math.PI / 8)), cross = [];
  for (const [cx, cy, a] of [[-1, -1, 0], [1, -1, Math.PI / 2], [1, 1, Math.PI], [-1, 1, Math.PI * 1.5]])
    for (let k = 4; k > 0; k--) { const p = pol(k % 2 ? K : 1, a + k * Math.PI / 8); cross.push([cx + p[0], cy + p[1]]); }
  const mesh = L => {
    const o = [];
    L.forEach((a, i) => {
      const b = L[(i + 1) % L.length]; let nx = b[1] - a[1], ny = a[0] - b[0]; const q = Math.hypot(nx, ny); nx /= q; ny /= q;
      if (nx * (a[0] + b[0]) + ny * (a[1] + b[1]) < 0) { nx = -nx; ny = -ny; }
      for (const z of [1, -1]) o.push(R * .017, R * .029, z, 0, 0, 0, ...a, z, 1, 0, 0, ...b, z, 1, 0, 0);
      const f = [nx, ny], k = [nx + 10, ny + 10]; // +10: задняя кромка торца
      o.push(...a, 0, 1, ...f, ...b, 0, 1, ...f, ...b, 0, 1, ...k, ...a, 0, 1, ...f, ...b, 0, 1, ...k, ...a, 0, 1, ...k);
    });
    return new Float32Array(o);
  };
  let sets = [], W = 0, H = 0, vw = 1, vh = 1, R = 0, cap = small ? 1.75 : 2;
  const build = () => {
    const asp = vw / vh; R = clamp(opt.size || (asp < 1 ? .15 : .2), .05, asp);
    const I = [[], []], nx = Math.ceil(asp / R / 2) + 1, ny = Math.ceil(1 / R / 2) + 1;
    for (let y = -ny; y <= ny; y++) for (let x = -nx; x <= nx; x++) { I[0].push(x * 2 * R, y * 2 * R, 0, Math.random()); I[1].push((x * 2 + 1) * R, (y * 2 + 1) * R, 1, Math.random()); }
    sets.forEach(s => { gl.deleteVertexArray(s.v); s.b.forEach(b => gl.deleteBuffer(b)); });
    sets = [star, cross].map((L, k) => {
      const v = gl.createVertexArray(), m = mesh(L.map(p => [p[0] * R, p[1] * R])); gl.bindVertexArray(v);
      const b = buf(m); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
      const c = buf(new Float32Array(I[k])); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2, 1);
      return { v, b: [b, c], n: m.length / 6, k: I[k].length / 4 };
    });
  };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const k = Math.min(devicePixelRatio || 1, cap, Math.sqrt(3.4e6 / (w * h))), old = vw / vh;
    vw = w; vh = h; const a = Math.round(w * k), b = Math.round(h * k);
    if (a !== W || b !== H) { canvas.width = W = a; canvas.height = H = b; if (!sets.length || Math.abs(old - w / h) > .01) build(); api.onsize?.(); }
  };
  const tex = src => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const dot = tex(new ImageData(1, 1)), S = {}, wait = {}; let archT = null;
  const get = async f => { const r = await fetch('img/' + f + '.webp'); if (!r.ok) throw Error(f); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none' }); };
  const load = n => wait[n] ||= (async () => {
    const q = small ? '-m' : '', [c, d, a] = await Promise.all([get(n + q), get(n + '-d'), scenes[n].arch ? get('arch' + q) : 0]);
    if (a) archT = tex(a); S[n] = { ar: c.width / c.height, c: tex(c), d: tex(d) };
    for (const b of [c, d, a]) b?.close?.();
  })().catch(e => { delete wait[n]; throw e; });

  const st = { cur: opt.wall ? '' : Object.keys(scenes)[0], next: null, T: 0, want: null, org: [0, 0], px: 0, py: 0 };
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || dot); };
  const slot = (u, k, n, t, time) => {
    const s = S[n], d = scenes[n]; gl.uniform1f(u['arch' + k], s && d.arch ? 1 : 0); bind(k * 2, s?.c); bind(k * 2 + 1, s?.d); if (!s) return;
    const f = window.fitShot(d, s.ar, vw, vh, t), g = d.go ?? .22;
    gl.uniform4f(u['R' + k], f.x, f.y, f.w, f.w / s.ar); gl.uniform2f(u['F' + k], ...(d.to || [.5, .5]));
    gl.uniform4f(u['W' + k], (st.px + Math.sin(time * .45) * .35) * (d.par ?? .03), (st.py + Math.cos(time * .33) * .3) * -(d.par ?? .03) * .6, g * t, 0);
    if (d.arch) gl.uniform4f(u.RA, f.ax - st.px * vw * .008, f.ay, f.aw, f.aw * f.aar);
  };
  const back = (time, prog) => { // между изразцами просвечивает следующий снимок
    const u = face.u; gl.useProgram(face.P); ['C0', 'D0', 'C1', 'D1', 'H'].forEach((n, i) => gl.uniform1i(u[n], i)); bind(4, archT); gl.uniform2f(u.view, vw, vh); slot(u, 0, st.next, prog(st.next), time);
    gl.uniform1f(u.fade, 0); gl.uniform1f(u.dim, .8 - .35 * st.T); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const draw = (time, prog) => {
    if (!W) size(); if (W && st.next && st.cur !== undefined && !opt.still()) { gl.viewport(0, 0, W, H); back(time, prog); }
    if (!W) size(); if (!W || gl.isContextLost()) return false;
    gl.viewport(0, 0, W, H); const flat = !opt.still() ? 0 : 1, idle = !st.next && st.cur, P = idle || (flat && st.cur) ? face : tile, u = P.u;
    gl.useProgram(P.P); ['C0', 'D0', 'C1', 'D1', 'H'].forEach((n, i) => gl.uniform1i(u[n], i)); bind(4, archT); gl.uniform2f(u.view, vw, vh);
    if (st.cur) slot(u, 0, st.cur, prog(st.cur), time); if (st.next) slot(u, 1, st.next, prog(st.next), time);
    if (P === face) { gl.uniform1f(u.dim, 0); gl.disable(gl.DEPTH_TEST); gl.uniform1f(u.fade, st.next ? st.T * st.T * (3 - 2 * st.T) : 0); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return !!S[st.cur]; }
    gl.enable(gl.DEPTH_TEST); gl.clearColor(.05, .11, .36, 1); gl.clear(st.next ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const asp = vw / vh, o = st.org; let far = 0, near = 1e9;
    for (const x of [-asp, asp]) for (const y of [-1, 1]) far = Math.max(far, Math.hypot(x - o[0], y - o[1]));
    gl.uniform1f(u.wall, st.cur ? 0 : 1); gl.uniform1f(u.T, st.T); gl.uniform1f(u.asp, asp); gl.uniform1f(u.th, R * .34); gl.uniform1f(u.uMax, far); gl.uniform1f(u.span, 1); gl.uniform2f(u.org, ...o); gl.uniform1f(u.time, time);
    for (const s of sets) { gl.bindVertexArray(s.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.n, s.k); }
    return true;
  };
  // Переход идёт по времени, а не по колёсику, поэтому не застревает на полпути
  const step = dt => {
    if (st.next) { st.T += dt / (opt.still() ? .7 : opt.time || 1.5) * (st.want && st.want !== st.next ? 2.4 : 1); if (st.T >= 1) { st.cur = st.next; st.next = null; st.T = 0; if (st.want === st.cur) st.want = null; } }
    if (!st.next && st.want && st.want !== st.cur && S[st.want]) { st.next = st.want; st.want = null; st.T = 0; st.org = st.norg || [0, 0]; }
  };
  const to = (n, org) => { if (n === (st.want || st.next || st.cur)) return; st.want = n === st.next ? null : n; st.norg = org; };
  const api = { gl, st, draw, load, to, step, size, has: n => !!S[n], cut: n => { st.cur = n; st.next = st.want = null; st.T = 0; }, slow: () => { if (cap > 1) { cap = Math.max(1, cap * .7); size(); } } };
  new ResizeObserver(size).observe(canvas); size(); return api;
};

// Где лежит снимок на экране (в пикселях). Общая для WebGL и для запасного режима без него.
const HOLE = { x: .5025, l: .2875, r: .7185, t: .463 }, ARCH = 1910 / 2600;
window.fitShot = (d, ar, W, H, t) => {
  const e = t * t * (3 - 2 * t);
  if (!d.arch) {
    const z = 1.06 + (d.zoom ?? .1) * e, w = Math.max(W, H * ar) * z, h = w / ar, tall = W / H < 1, at = (tall && d.atM) || d.at || [.5, .5];
    return { w, x: clamp(W / 2 - at[0] * w, W - w, 0), y: clamp(H / 2 - at[1] * h, H - h, 0) };
  }
  const tall = W < H, m = tall ? 1.33 : 1, w0 = Math.max(W * 1.02, H / ARCH / m), k = Math.exp(Math.log(3.5) * (t * .75 + e * .25)), aw = w0 * k, ah = w0 * ARCH;
  const an = tall ? H * .8 : H, top0 = ah >= H ? H - ah : 0, ax = W / 2 - HOLE.x * aw, ay = an - (an - top0) * k;
  const hl = Math.max(0, ax + HOLE.l * aw), ht = Math.max(0, ay + HOLE.t * aw * ARCH);
  const w = Math.max(W, H * ar) * (1.02 + .1 * e), h = w / ar, q = clamp(t * 1.25, 0, 1), s = q * q * (3 - 2 * q), end = d.at;
  const u = .235 + ((tall ? .3 : end[0]) - .235) * s, dome = ht + H * .075 - .145 * h; // купол стоит в проёме
  return { w, x: clamp(W / 2 - u * w, W - w, hl - 2), y: clamp(dome + (H / 2 - end[1] * h - dome) * s, H - h, ht - 2), ax, ay, aw, aar: ARCH };
};
}
