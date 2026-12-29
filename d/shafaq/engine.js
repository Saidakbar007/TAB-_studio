// Пролёт камеры внутри фотографии. У каждого снимка есть карта глубины и дорисованный фон
// за предметами, поэтому ближние вещи сдвигаются относительно дальних по-настоящему.
const FAR = 5, TAN = .5;
const VS = `#version 300 es
in vec2 p; uniform sampler2D D; uniform vec3 cam; uniform vec2 tn, sc, of; uniform float ch;
out vec2 uv; out float dd;
void main(){
  uv = p; vec4 t = textureLod(D, p, 0.); dd = ch > .5 ? t.r : t.g;
  float z = 1. / (dd * ${(1 - 1 / FAR).toFixed(3)} + ${(1 / FAR).toFixed(3)});
  vec2 n = vec2(p.x * 2. - 1., 1. - p.y * 2.);
  vec3 w = vec3(n * tn * z, z) - cam;
  gl_Position = vec4(w.xy / tn * sc + of * w.z, w.z * 1.002 - .1, w.z);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; in float dd; out vec4 o;
uniform sampler2D C, A; uniform float ch, T, mask, fx, gain, mode, zb; uniform vec2 res, mc, box, tuv; uniform vec3 glow; uniform vec4 spot;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return n(p)*.5 + n(p*2.1+3.)*.28 + n(p*4.3+7.)*.14 + n(p*8.7)*.08; }
void main(){
  float a = 1.;
  if (ch > .5) { a = texture(A, uv).r; if (a < .02) discard; }
  vec3 rim = vec3(0.); vec2 q = (gl_FragCoord.xy / res - mc) * 2.;
  if (mask < 1.) {
    vec2 qa = q * vec2(res.x / res.y, 1.); float r = length(qa), m = 0.;
    if (mode < 1.5) { // дверной проём
      vec2 e = (abs(q) - box) * vec2(res.x / res.y, 1.); float d = max(e.x, e.y), f = .012 + mask * .16;
      m = 1. - smoothstep(-f, f * .4, d);
    } else if (mode < 2.5) { // огонь прожигает кадр
      float w = (fbm(qa * 2.6 + vec2(0., -T * .7)) - .5) * .9, e = mask * 4.2 - .35 - r - w * smoothstep(0., .5, mask + .15);
      m = smoothstep(0., .16, e);
      rim = (vec3(1., .72, .34) * exp(-pow((e - .03) / .045, 2.)) + vec3(.62, .2, .03) * exp(-max(e, 0.) * 7.)) * .8 * smoothstep(0., .12, mask) * (1. - smoothstep(.7, .95, mask));
    } else if (mode < 3.5) { // сначала проступает свет, потом всё остальное
      float l = dot(textureLod(C, uv, 5.5).rgb, vec3(.3, .6, .1)) * .7 + .6 * exp(-r * .9);
      m = smoothstep(0., .5, l - 1.3 * (1. - mask) + .5 * mask);
    } else { // сдвиг вбок
      float d = q.x * box.x; m = smoothstep(-.32, .32, d + mix(-1.35, 1.35, mask));
    }
    a *= m; if (a < .004) discard;
  }
  vec2 k = uv; vec2 s = (uv - spot.xy) / spot.zw; float m = exp(-dot(s, s) * 1.6);
  if (fx > .5 && fx < 1.5) { // пламя
    k.x += (n(vec2(uv.x * 60., uv.y * 40. + T * 5.)) - .5) * .007 * m;
    k.y += (n(vec2(uv.x * 45. + 9., uv.y * 30. + T * 6.)) - .5) * .012 * m;
  }
  vec3 c;
  if (zb > .003) { // рывок вперёд: след к точке, куда летит камера
    float j = h(gl_FragCoord.xy); c = vec3(0.);
    for (int i = 0; i < 9; i++) c += texture(C, k + (tuv - k) * zb * (float(i) + j) / 9.).rgb;
    c /= 9.;
  } else c = texture(C, k).rgb;
  if (fx > .5 && fx < 2.5) {
    float f = n(vec2(T * 3.1, 1.)) * .6 + n(vec2(T * 9., 4.)) * .4 - .5;
    float w = exp(-dot(s, s) * (fx < 1.5 ? .16 : .1));
    c *= 1. + f * (fx < 1.5 ? .42 : .3) * w * vec3(1.15, .95, .7);
  }
  if (fx > 2.5) { // пар над водой
    float up = smoothstep(.0, .06, .665 - uv.y) * smoothstep(.0, .3, uv.y - .12);
    float w = smoothstep(.06, .2, uv.x) * (1. - smoothstep(.4, .72, uv.x));
    float g = fbm(vec2(uv.x * 5. - T * .12, uv.y * 4. + T * .22) + fbm(uv * 6. + T * .1) * .9);
    c = mix(c, vec3(.93, .7, .47), smoothstep(.42, .85, g) * up * w * .5 * (1. - smoothstep(.55, .75, dd)));
  }
  c = c * gain + glow * exp(-dot(q * vec2(res.x / res.y, 1.), q * vec2(res.x / res.y, 1.)) * 1.1) + rim; o = vec4(c / max(1., max(c.r, max(c.g, c.b))), 1.) * a; // без пересвета, чтобы цвет не желтел
}`;
const PV = `#version 300 es
in vec4 q; uniform vec3 cam; uniform vec2 tn, sc, of; uniform float T, px, kind; out float al;
void main(){
  float z = .55 + q.z * 3.6; vec3 w;
  if (kind < .5) w = vec3((fract(q.x + T * .012 * (.5 + q.w) + sin(T * .4 + q.w * 40.) * .006) * 2.6 - 1.3) * tn.x * z,
           (1.2 - fract(q.y + T * (.035 + .03 * q.w)) * 2.4) * tn.y * z, z);
  else w = vec3((fract(q.x + sin(T * .1 + q.w * 30.) * .02) * 2.4 - 1.2) * tn.x * z, (fract(q.y + T * .006 * q.w) * 2.4 - 1.2) * tn.y * z, z);
  w -= cam; gl_Position = vec4(w.xy / tn * sc + of * w.z, w.z * 1.002 - .1, w.z);
  gl_PointSize = clamp(px * (kind < .5 ? .013 : .004) * (.5 + q.w) / max(w.z, .2), 1., px * .03);
  al = smoothstep(.1, .6, w.z) * (kind < .5 ? .85 : .3 + .25 * sin(T + q.w * 50.));
}`;
const PF = `#version 300 es
precision mediump float; in float al; uniform float op; uniform vec3 tint; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.15, 1., r)) * al * op; o = vec4(tint, 1.) * a; }`;
const WV = `#version 300 es
in vec2 p; uniform vec4 box; uniform float zw; uniform vec3 cam; uniform vec2 tn, sc, of; out vec2 uv;
void main(){ uv = p; vec3 w = vec3((box.xy + (p - .5) * box.zw * vec2(1., -1.)) * tn * zw, zw) - cam;
  gl_Position = vec4(w.xy / tn * sc + of * w.z, w.z * 1.002 - .1, w.z); }`;
const WF = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D C; uniform float op; out vec4 o;
void main(){ float a = texture(C, uv).r * op * mix(1., .72, uv.y); o = vec4(vec3(1., .955, .89) * a, a); }`;

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function createStage(canvas, defs, opt = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const small = Math.min(innerWidth, screen.width) < 800;
  const prog = (v, f, attr) => {
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const S = gl.createShader(t); gl.shaderSource(S, s); gl.compileShader(S);
      if (!gl.getShaderParameter(S, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(S));
      gl.attachShader(P, S);
    }
    gl.bindAttribLocation(P, 0, attr); gl.linkProgram(P);
    const u = {}, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P, i); u[a.name] = gl.getUniformLocation(P, a.name); }
    return { P, u };
  };
  const main = prog(VS, FS, 'p'), pts = prog(PV, PF, 'q'), wordP = prog(WV, WF, 'p');
  const vao = (data, size) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); return v;
  };
  const N = small ? 230 : 340, V = new Float32Array((N + 1) * (N + 1) * 2), I = new Uint32Array(N * N * 6);
  for (let y = 0, i = 0; y <= N; y++) for (let x = 0; x <= N; x++) { V[i++] = x / N; V[i++] = y / N; }
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = y * (N + 1) + x, b = a + N + 1; I.set([a, b, a + 1, a + 1, b, b + 1], i); i += 6;
  }
  const grid = vao(V, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const quad = vao(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2);
  const PN = small ? 700 : 1500, Q = new Float32Array(PN * 4).map(() => Math.random());
  const cloud = vao(Q, 4); gl.bindVertexArray(null);

  const tex = (src, near) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const mip = !near;
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (src.close) src.close();
    return t;
  };
  const get = async f => {
    const r = await fetch('img/s/' + f); if (!r.ok) throw Error(f);
    return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  };
  const S = {}, pending = {};
  const load = name => pending[name] ||= (async () => {
    const [c, b, d, a] = await Promise.all([name + (small ? '-m' : '') + '.webp', name + '-b.webp', name + '-d.png', name + '-a.png'].map(get));
    S[name] = { ar: c.width / c.height, c: tex(c), b: tex(b), d: tex(d, true), a: tex(a) };
    dirty = true;
  })().catch(e => { delete pending[name]; console.warn('photo', e.message); });

  let W = 0, H = 0, dirty = true, cap = 2;
  const size = () => {
    const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, cap, Math.sqrt(3.2e6 / Math.max(1, r.width * r.height)));
    const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w && (w !== W || h !== H)) { canvas.width = W = w; canvas.height = H = h; dirty = true; wordBox = null; }
  };
  new ResizeObserver(size).observe(canvas);

  // Состояние снимка: in 0..1 влетаем, hold 0..1 смотрим, out 0..1 улетаем в цель.
  // aim: точка экрана, в которую к концу вылета должна прийти цель (там же лежит якорь следующего снимка).
  const eo = x => 1 - (1 - x) ** 3, ei = x => x * x * (1.6 - .6 * x);
  // где на экране точка снимка p, если она на глубине z
  const spotAt = (c, p, z) => [0, 1].map(i => { const n = i ? 1 - p[1] * 2 : p[0] * 2 - 1; return (n * c.tn[i] * z - c.cam[i]) / (z - c.cam[2]) / c.tn[i] * c.sc[i] + c.of[i]; });
  const camera = (d, ar, st, px, py, aim) => {
    const ca = W / H, tn = [TAN * ar, TAN], I = eo(st.in ?? 1), E = ei(st.out || 0), h = st.hold || 0;
    const to = [d.to[0] * 2 - 1, 1 - d.to[1] * 2], drift = d.drift ?? .1, cz = -(d.back || 0) * (1 - I) + drift * h + d.go * E;
    const arc = d.arc || [0, 0], z = 1.03 + .07 * I + (d.zin ?? .04) * h + ((d.zoom || 1.5) - 1) * E;
    const cam = [to[0] * tn[0] * cz + arc[0] * (1 - I) + px * .06, to[1] * tn[1] * cz + arc[1] * (1 - I) + py * .035, cz];
    const base = ca > ar ? [1, ca / ar] : [ar / ca, 1];
    // края снимка на переднем и дальнем плане: кадр обязан закрывать экран целиком
    const lim = [0, 1].map(i => { const f = g => [(-g * tn[i] - cam[i]) / (g - cz) / tn[i], (g * tn[i] - cam[i]) / (g - cz) / tn[i]], F = f(FAR), n = cz < .8 ? f(1) : F; return [Math.max(F[0], n[0]), Math.min(F[1], n[1])]; });
    const k = Math.max(z, ...[0, 1].map(i => 2 / (lim[i][1] - lim[i][0]) / base[i]));
    const sc = base.map(v => v * k), at = small && d.atM ? d.atM : d.at;
    const of = [0, 1].map(i => {
      const rest = -(i ? 1 - at[1] * 2 : at[0] * 2 - 1) * sc[i];
      const hit = (aim ? aim[i] : 0) - to[i] * sc[i], g = Math.min(1, (st.out || 0) * 1.15), w = g * g * (3 - 2 * g);
      return clamp(mix(rest, hit, w), 1 - lim[i][1] * sc[i], -1 - lim[i][0] * sc[i]);
    });
    return { cam, tn, sc, of };
  };
  const setCam = (u, c) => { gl.uniform3fv(u.cam, c.cam); gl.uniform2fv(u.tn, c.tn); gl.uniform2fv(u.sc, c.sc); gl.uniform2fv(u.of, c.of); };
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

  let wordTex = null, wordAr = 1, wordH = 330, wordBox = null;
  const setWord = async (text, font) => {
    try { await document.fonts.load(`200px ${font}`, text); } catch {}
    const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = `400 400px ${font}`;
    const m = x.measureText(text); c.width = Math.ceil(Math.max(m.width, m.actualBoundingBoxRight)) + 20; c.height = 305 + Math.ceil(m.actualBoundingBoxDescent) + 6; // хвост Q помещается целиком
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.font = `400 400px ${font}`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.fillText(text, 10, 305);
    wordAr = c.width / c.height; wordH = c.height; wordTex = tex(c); dirty = true;
  };

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(.07, .05, .04, 1);
  const drawScene = (name, c, st, time, o) => {
    const s = S[name], d = defs[name]; if (!s) return false;
    const u = main.u, mask = o.mask ?? 1, mc = o.mc || [0, 0];
    gl.useProgram(main.P); setCam(u, c);
    gl.uniform1i(u.C, 0); gl.uniform1i(u.D, 1); gl.uniform1i(u.A, 2);
    gl.uniform1f(u.T, time); gl.uniform1f(u.mask, mask); gl.uniform1f(u.mode, o.mode || 0); gl.uniform2f(u.mc, mc[0] * .5 + .5, mc[1] * .5 + .5); gl.uniform2f(u.res, W, H);
    gl.uniform2fv(u.box, o.box || [1, 1]); gl.uniform1f(u.zb, o.zb || 0); gl.uniform2fv(u.tuv, o.tuv || [.5, .5]); gl.uniform3fv(u.glow, o.glow || [0, 0, 0]);
    gl.uniform1f(u.fx, d.fx || 0); gl.uniform4fv(u.spot, d.spot || [0, 0, 1, 1]); gl.uniform1f(u.gain, o.gain ?? 1);
    bind(1, s.d); bind(2, s.a); gl.bindVertexArray(grid); gl.enable(gl.DEPTH_TEST);
    for (const ch of [0, 1]) {
      gl.clear(gl.DEPTH_BUFFER_BIT); bind(0, ch ? s.c : s.b); gl.uniform1f(u.ch, ch);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
    }
    const fade = mask < 1 ? mask * mask : 1;
    if (d.word && wordTex) {
      if (!wordBox) {
        const c0 = camera(d, s.ar, { in: 1 }, 0, 0), hw = small ? .9 : Math.min(.7, 1.17 * H / W), hh = hw / wordAr * W / H;
        const top = small ? 1 - d.wordYM * 2 + hh * (330 / wordH - 1) : 1 - 172 / canvas.clientHeight - hh; // на компьютере слово начинается под меню
        const inv = (v, i) => ((v - c0.of[i]) / c0.sc[i] * (d.word - c0.cam[2]) * c0.tn[i] + c0.cam[i]) / d.word / c0.tn[i];
        const mid = small ? 0 : -.2, [x0, x1, y0, y1] = [inv(-hw + mid, 0), inv(hw + mid, 0), inv(top - hh, 1), inv(top + hh, 1)];
        wordBox = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
      }
      gl.useProgram(wordP.P); setCam(wordP.u, c); const rise = 1 - eo(st.intro ?? 1); gl.uniform4f(wordP.u.box, wordBox[0], wordBox[1] - rise * wordBox[3] * .9, wordBox[2], wordBox[3]); gl.uniform1f(wordP.u.zw, d.word);
      gl.uniform1i(wordP.u.C, 0); bind(0, wordTex); gl.uniform1f(wordP.u.op, clamp(1.25 - (st.out || 0) * 2.6, 0, 1) * (small ? 1 : clamp(1.7 - (st.hold || 0) * 1.6, 0, 1)) * (1 - rise) ** .7 * .96 * fade);
      gl.depthMask(false); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
    }
    if (d.dust && !opt.still) {
      const p = pts.u; gl.useProgram(pts.P); setCam(p, c); gl.uniform1f(p.T, time); gl.uniform1f(p.px, H); gl.uniform1f(p.kind, d.dust === 'snow' ? 0 : 1);
      gl.uniform1f(p.op, fade); gl.uniform3fv(p.tint, d.dust === 'snow' ? [.96, .97, 1] : [1, .75, .42]);
      gl.depthMask(false); gl.bindVertexArray(cloud); gl.drawArrays(gl.POINTS, 0, d.dust === 'snow' ? PN : PN / 9 | 0); gl.depthMask(true);
    }
    return true;
  };
  // a, b: { name, in, hold, out }. k: насколько открылся следующий снимок.
  const draw = (a, b, k, time, px = 0, py = 0) => {
    if (!W) size(); if (!W) return false;
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const sa = S[a.name], sb = b && S[b.name]; if (!sa && !sb) return false;
    if (!sb) return drawScene(a.name, camera(defs[a.name], sa.ar, { ...a, out: Math.min(a.out || 0, .25) }, px, py), a, time, {}); // следующий снимок ещё грузится
    const d = defs[a.name], n = defs[b.name];
    if (b.side) { // номера: смена вбок
      if (sa && k < 1) drawScene(a.name, camera(d, sa.ar, a, px + b.side * k * 2.2, py), a, time, { gain: 1 - k * .35 });
      if (k > 0 || !sa) drawScene(b.name, camera(n, sb.ar, b, px - b.side * (1 - k) * 2.2, py), b, time, k < 1 && sa ? { mode: 4, mask: k, box: [b.side, 1] } : {});
      return true;
    }
    const cb = camera(n, sb.ar, b, px, py);
    if (!sa) return drawScene(b.name, cb, b, time, {});
    const T = a.out, aim = spotAt(cb, n.from || n.at, n.fromZ || 3), cut = d.cut, z = d.toZ || 3;
    const ca = camera(d, sa.ar, a, px, py, aim), mc = spotAt(ca, d.to, z), rush = T * T * (d.rush ?? .4);
    if (k < 1) {
      const warm = cut === 1 ? .55 * T : cut === 2 ? 1.1 * T * T : 0, dim = cut === 3 && !d.toDay ? Math.max(0, 1 - k * 1.5) : 1 + (cut === 3 ? k * .9 : 0);
      drawScene(a.name, ca, a, time, { gain: dim, zb: rush, tuv: d.to, mc, glow: [warm, warm * .55, warm * .2] });
    }
    if (k > 0) {
      let box = [1, 1];
      if (cut === 1) { // створка открывается, потом проём растёт до краёв экрана
        const p = z / (z - ca.cam[2]), open = Math.min(1, k / .22), g = clamp((k - .16) / .8, 0, 1), e = g * g * (3 - 2 * g);
        box = [0, 1].map(i => { const w = d.door[i] * 2 * ca.sc[i] * p; return w * (2.6 / w) ** e * (i ? 1 : open * (2 - open)); });
      }
      const left = (1 - (b.in ?? 1)) ** 2;
      drawScene(b.name, cb, b, time, { mode: cut, mask: k, mc, box, zb: left * .22, tuv: n.from || n.at, gain: 1 + left * (cut === 3 ? .5 : .2) });
    }
    return true;
  };
  const slow = () => { cap = cap > 1.5 ? 1.4 : cap > 1.2 ? 1.1 : .85; size(); }; // слабая видеокарта: меньше точек, та же плавность
  return { draw, load, setWord, size, slow, has: n => !!S[n], canvas };
}
window.createStage = createStage;
