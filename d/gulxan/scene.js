// Объёмный слой фильма: настоящие фото, превращённые в предметы с рельефом. Где что стоит, решает film.js.
// У каждого предмета две картинки: name.webp (фото) и name-n.webp (глубина и рельеф).
import * as THREE from './lib/three.module.min.js';

const canvas = document.getElementById('gl'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;

// Файлы читаем через fetch: так виден настоящий прогресс, а WebGL получает «чистую» картинку.
const SIZE = 4.3e6; let got = 0;
const bar = document.getElementById('load');
async function blob(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!r.body) return r.blob();
  const rd = r.body.getReader(), parts = [];
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; bar.style.setProperty('--p', clamp(got / SIZE)); }
  return new Blob(parts, { type: url.endsWith('mp4') ? 'video/mp4' : 'image/webp' });
}
async function tex(url) {
  const im = new Image(); im.src = URL.createObjectURL(await blob(url)); await im.decode();
  const t = new THREE.Texture(im); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const videos = [];
async function video(url) {
  const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', '');
  v.src = URL.createObjectURL(await blob(url));
  await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(ok, 6000); v.load(); }); v.play().catch(() => {});
  const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; videos.push(v); return t;
}

// Огонь не должен ломать сцену: если видео не открылось, вместо него чёрная текстура
const softVideo = u => video(u).catch(() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; });

export async function start(Film, anyGpu) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !anyGpu });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0x0a0706);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 60);
  const U = { time: { value: 0 }, fire: { value: 1 }, firePos: { value: new THREE.Vector3(0, -3, 2) }, cool: { value: .35 }, wob: { value: 0 } };

  // ---------- объёмный предмет ----------
  const VERT = `uniform sampler2D dm; uniform float thick, side, back; varying vec2 vUv; varying vec3 vP; varying mat3 vM;
    void main(){ vUv=uv; float d=texture2D(dm,uv).b; vec3 p=position; p.z+=side>0.? d*thick : -d*thick*back;
      vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vM=mat3(modelMatrix); gl_Position=projectionMatrix*viewMatrix*w; }`;
  // в файле рельефа каналы: R = nx, G = ny, B = глубина
  const FRAG = `uniform sampler2D map, dm; uniform float side, time, fire, cool, alpha, gain, gloss; uniform vec3 firePos; varying vec2 vUv; varying vec3 vP; varying mat3 vM;
    void main(){ vec4 c=texture2D(map,vUv); float a=c.a*alpha; if(a<.04) discard;
      vec4 t=texture2D(dm,vUv); vec2 e=(t.rg-.5)*2.; vec3 n=normalize(vM*vec3(e*1.15,sqrt(max(.04,1.-dot(e,e)))*side));
      vec3 V=normalize(cameraPosition-vP); vec3 toF=firePos-vP; float df=length(toF); toF/=df;
      float fl=.86+.14*sin(time*11.+vP.x*2.)*sin(time*7.3+1.7)+.06*sin(time*23.);
      float att=1./(1.+df*df*.045);
      float key=max(dot(n,normalize(vec3(-.35,.75,.8))),0.);
      float wf=max(dot(n,toF)*.75+.25,0.);
      vec3 H=normalize(toF+V); float lum=dot(c.rgb,vec3(.3,.6,.1));
      float sp=pow(max(dot(n,H),0.),26.)*(.25+lum)*gloss; vec3 H2=normalize(normalize(vec3(-.35,.75,.8))+V);
      float sp2=pow(max(dot(n,H2),0.),34.)*(.2+lum)*gloss;
      float rim=pow(1.-max(dot(n,V),0.),3.);
      vec3 col=c.rgb*(.30+key*(.62+cool)) + c.rgb*vec3(1.,.50,.20)*wf*fl*fire*att*1.9;
      col+=vec3(1.,.55,.22)*sp*fl*fire*att*1.3+vec3(1.,.93,.86)*sp2*.35+c.rgb*vec3(1.,.4,.12)*rim*fire*fl*.9;
      float pk=max(col.r,max(col.g,col.b)); if(pk>.62) col*=(.62+.38*(1.-exp(-(pk-.62)/.38)))/pk;
      col*=gain; if(side<0.) col*=.5;
      gl_FragColor=vec4(col,a); }`;
  function relief(map, dm, h, thick, o = {}) {
    const im = map.image, w = h * im.width / im.height, g = new THREE.PlaneGeometry(w, h, o.sx || 110, o.sy || 130), G = new THREE.Group();
    for (const side of o.flat ? [1] : [-1, 1]) {
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide,
        uniforms: { ...U, map: { value: map }, dm: { value: dm }, thick: { value: thick }, side: { value: side }, back: { value: o.back ?? .5 }, alpha: { value: 1 }, gain: { value: o.gain || 1 }, gloss: { value: o.gloss ?? 1 } } });
      G.add(new THREE.Mesh(g, m));
    }
    G.fade = a => { G.visible = a > .01; for (const c of G.children) c.material.uniforms.alpha.value = a; };
    G.order = n => { for (const c of G.children) c.renderOrder = n; return G; };
    G.w = w; G.h = h; return G;
  }

  // ---------- огонь, угли, искры, дым ----------
  function flame(map, w, h, o = {}) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: o.test ?? true, blending: THREE.AdditiveBlending,
      uniforms: { map: { value: map }, k: { value: 1 }, flip: { value: o.flip ? 1 : 0 }, warm: { value: o.warm || 0 }, time: U.time, wob: U.wob },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map; uniform float k,flip,warm,time,wob; varying vec2 vUv; void main(){ vec2 u=vUv; float w=wob*vUv.y; u.x+=w*(sin(vUv.y*9.-time*7.)*.05+sin(vUv.y*21.-time*12.+vUv.x*6.)*.022); u.y*=1.+wob*.16*sin(time*5.+vUv.x*8.); if(flip>.5)u.x=1.-u.x;
        vec3 c=max(texture2D(map,u).rgb-.045,0.)*1.05; float l=dot(c,vec3(.4,.5,.1)); c=mix(c,vec3(1.15*pow(l,.9),.62*pow(l,2.1),.22*pow(l,5.)),warm);
        c.g=min(c.g,c.r*.70); c.b=min(c.b,c.r*.34); float e=smoothstep(0.,mix(.16,.3,warm),vUv.x)*smoothstep(1.,mix(.84,.66,warm),vUv.x)*smoothstep(1.,mix(.72,.5,warm),vUv.y)*smoothstep(0.,.10,vUv.y); gl_FragColor=vec4(c*e*k,1.);}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.k = v => { m.uniforms.k.value = v; q.visible = v > .01; }; q.renderOrder = o.order ?? 5; return q;
  }
  const N = innerWidth < 700 ? 260 : 520, sp = new Float32Array(N * 3), sr = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { sp[i * 3] = (Math.random() - .5) * 13; sp[i * 3 + 1] = Math.random() * 10; sp[i * 3 + 2] = Math.random() * 9 - 4; sr.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('r', new THREE.BufferAttribute(sr, 4)); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: U.time, px: { value: 1 }, k: { value: 1 }, rush: { value: 0 } },
    vertexShader: `attribute vec4 r; uniform float time,px,rush; varying float a,b; void main(){ vec3 p=position; float s=.5+r.x*1.3;
      float y=mod(p.y+time*s+rush*(4.+r.y*7.),10.); p.x+=sin(y*1.3+r.z*20.+time*.6)*.35*(1.+r.w)+sin(time*3.+r.x*40.)*.05; p.y=y-4.6; p.z+=sin(y*.9+r.x*9.)*.5;
      vec4 v=modelViewMatrix*vec4(p,1.); float z=-v.z; float blur=abs(z-10.)*.10; a=(1.-y/10.)*smoothstep(0.,.8,y)*(.45+.55*sin(time*(6.+r.y*9.)+r.z*30.)); a/=1.+blur*blur*5.; b=blur;
      gl_PointSize=px*(.022+r.w*r.w*.05+blur*.07)*10./z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float k; varying float a,b; void main(){ float d=length(gl_PointCoord-.5)*2.; float e=smoothstep(1.,mix(.0,.75,min(b*2.,1.)),d); vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.82,.45),e*max(0.,1.-b*2.)); gl_FragColor=vec4(c*e*a*k*1.5,1.);} ` });
  const sparks = new THREE.Points(sg, sm); sparks.frustumCulled = false; sparks.renderOrder = 20; scene.add(sparks);
  const smoke = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, k: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float time,k; varying vec2 vUv; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){ vec2 p=vUv*vec2(3.,2.2)-vec2(0.,time*.16); float w=fb(p+fb(p*1.3+time*.05)*1.6); float e=smoothstep(.0,.35,vUv.x)*smoothstep(1.,.65,vUv.x)*smoothstep(0.,.3,vUv.y)*smoothstep(1.,.5,vUv.y);
      float s=smoothstep(.42,.85,w)*e; gl_FragColor=vec4(vec3(.75,.68,.64),s*k*.34);} ` }));
  smoke.renderOrder = 6; scene.add(smoke);

  // ---------- загрузка ----------
  const T = 'steak sk1 sk2 sk3 plate tomato rosemary garlic mush0 mush1 mush2'.split(' ');
  const [fA, fB, coalT, ...pairs] = await Promise.all([softVideo('3d/fireA.mp4'), softVideo('3d/fireB.mp4'), softVideo('3d/coal.mp4'), ...T.map(n => Promise.all([tex(`3d/${n}.webp`), tex(`3d/${n}-n.webp`)]))]);
  const A = Object.fromEntries(T.map((n, i) => [n, pairs[i]]));
  await Promise.race([document.fonts.load('400 200px Gloock', 'GULXAN'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

  // слово за предметом
  function word(txt) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; const F = 'Gloock, "Playfair Display", Georgia, serif';
    x.font = `400px ${F}`; const s = 400 * 1960 / x.measureText(txt).width; x.font = `${s}px ${F}`; const m = x.measureText(txt), h = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 40);
    c.height = h; x.font = `${s}px ${F}`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(txt, 1024, m.actualBoundingBoxAscent + 20);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    const M = new THREE.Mesh(new THREE.PlaneGeometry(1, h / 2048), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: t }, k: { value: 1 }, time: U.time },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map; uniform float k,time; varying vec2 vUv; void main(){ float a=texture2D(map,vUv).a; float f=.92+.08*sin(time*9.+vUv.x*5.)*sin(time*5.7);
        vec3 c=mix(vec3(1.,.42,.12)*1.05*f,vec3(.97,.92,.85),smoothstep(-.05,.62,vUv.y)); gl_FragColor=vec4(c,a*k);}` }));
    M.ratio = h / 2048; M.renderOrder = 1; scene.add(M); return M;
  }
  const W1 = word('GULXAN'), W2 = word('GUL'), W3 = word('XAN');

  const steak = relief(...A.steak, 4.1, .95, { gain: 1.12 }).order(8); const steakP = new THREE.Group(); steakP.add(steak); scene.add(steakP);
  const skew = ['sk1', 'sk2', 'sk3'].map((n, i) => { const o = relief(...A[n], i === 2 ? 5.3 : 7.4, [.62, .7, .8][i], { sx: 50, sy: 200, gain: [1.5, 1.35, 1.1][i] }).order(8 + i); scene.add(o); return o; });
  const backF = flame(fA, 9.4, 6.6, { order: 2 }), backF2 = flame(fA, 7.6, 5.4, { flip: 1, order: 2 }), frontF = flame(fA, 6.4, 3.4, { flip: 1, order: 14 }), wipe = flame(fB, 19, 13, { warm: 1, test: false, order: 30 });
  scene.add(backF, backF2, frontF, wipe);
  const coal = flame(coalT, 15, 11, { order: 0 }); coal.rotation.x = -1.28; coal.position.set(0, -3.1, -1.5); scene.add(coal);

  // тарелка по слоям: каждый слой лежит в плоскости XY, слои расходятся по Z
  const dish = new THREE.Group(), tilt = new THREE.Group(); tilt.add(dish); scene.add(tilt);
  const O = { plate: { gain: 1.55, gloss: .8, flat: true }, steak: { gain: 1.12 }, tomato: { gain: 1.1, back: .15 }, rosemary: { gain: 1.3, back: .15 }, garlic: { sx: 40, sy: 40, back: .15 } };
  const L = Film.DISH.map(([n, h, thick], i) => { const m = relief(...A[n], h, thick, { sx: 90, sy: 90, ...(O[n] || { sx: 40, sy: 40, back: .2, gain: 1.25 }) }).order(8 + i); dish.add(m); return m; });

  // тени под едой и крупинки соли
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), sgr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); sgr.addColorStop(0, 'rgba(0,0,0,1)'); sgr.addColorStop(.55, 'rgba(0,0,0,.75)'); sgr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sgr; sx.fillRect(0, 0, 128, 128);
  const shT = new THREE.CanvasTexture(sc), shade = L.map((m, i) => { if (!i) return null; const q = new THREE.Mesh(new THREE.PlaneGeometry(m.w * 1.32, m.h * 1.4), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, depthTest: false })); q.renderOrder = 8.5; dish.add(q); return q; });
  const SN = 420, sa = new Float32Array(SN * 3), sb = new Float32Array(SN * 2); for (let i = 0; i < SN; i++) { const r = Math.sqrt(Math.random()) * 1.7, a = Math.random() * 6.283; sa.set([Math.cos(a) * r, Math.sin(a) * r, .55 + Math.random() * .25], i * 3); sb.set([Math.random(), Math.random()], i * 2); }
  const sgm = new THREE.BufferGeometry(); sgm.setAttribute('position', new THREE.BufferAttribute(sa, 3)); sgm.setAttribute('r', new THREE.BufferAttribute(sb, 2));
  const salt = new THREE.Points(sgm, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { k: { value: 0 }, px: sm.uniforms.px, time: U.time },
    vertexShader: 'attribute vec2 r; uniform float k,px,time; varying float a; void main(){ float t=clamp(k*2.1-r.x*1.05,0.,1.); vec3 p=position; float f=1.-t*t; p.z+=f*4.2; p.xy+=vec2(sin(r.y*40.+t*9.),cos(r.x*50.+t*8.))*.12*f; a=smoothstep(0.,.12,t)*(t<1.?1.:.5+.3*sin(time*3.+r.y*60.)); vec4 v=modelViewMatrix*vec4(p,1.); gl_PointSize=px*(.012+r.y*.02)*10./-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: 'varying float a; void main(){ vec2 q=abs(gl_PointCoord-.5); if(max(q.x,q.y)>.42) discard; gl_FragColor=vec4(1.,.97,.92,a*.9); }' })); salt.frustumCulled = false; salt.renderOrder = 28; dish.add(salt);

  // ---------- размер ----------
  let W = 1, H = 1, q = 1; const vh = 6.3;
  function size(w, h) {
    W = w || W; H = h || H; cam.aspect = W / H; cam.updateProjectionMatrix();
    const r = Math.max(.75, Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))) * q); gl.setPixelRatio(r); gl.setSize(W, H, false); sm.uniforms.px.value = H * r / vh;
  }

  // ---------- кадр ----------
  const v = new THREE.Vector3(), put = (o, s) => { o.position.set(s.x, s.y, s.z || 0); o.rotation.set(s.rx || 0, s.ry || 0, s.rz || 0); if (s.s) o.scale.setScalar(s.s); };
  let vt = 0, vc = 0;
  function draw(S) {
    const { t, port, low, calm } = S, F = S.fire; U.time.value = t;
    if (++vc % 45 === 0) { const c = videos[0]?.currentTime ?? 0; U.wob.value = c === vt ? 1 : 0; vt = c; }
    cam.position.set(S.cam[0], S.cam[1], S.cam[2]); cam.lookAt(S.cam[3], S.cam[4], 0);
    const w = S.word, w2 = w.w * 1.12; W1.visible = !port && w.k > 0; W2.visible = W3.visible = port && w.k > 0;
    W1.scale.setScalar(w.w * 1.16); W1.position.set(0, .95 + w.up, -2); W2.scale.setScalar(w2 * .94); W3.scale.setScalar(w2); W2.position.set(0, 2.2 + w.up, -2); W3.position.set(0, 2.2 - w2 * .40 + w.up, -2);
    for (const x of [W1, W2, W3]) x.material.uniforms.k.value = w.k;
    steakP.visible = S.out < .999; put(steakP, S.steak); steak.fade(S.steak.a);
    backF.position.set(port ? 0 : 1.2, -.55, -1.4); backF.k(F.back); backF.scale.setScalar(port ? .82 : 1);
    backF2.position.set(port ? -1.2 : -3.6, -1.1, -2.6); backF2.k(F.side); frontF.position.set(port ? .5 : 1.6, -2.35, 1.7); frontF.k(F.front);
    coal.k(F.coal); smoke.position.set(mix(.4, S.dish.on ? S.dish.x : .4, S.steam), .9, mix(-.6, 1.6, S.steam)); smoke.renderOrder = S.steam > 0 ? 29 : 6; smoke.material.uniforms.k.value = F.smoke; wipe.k(F.wipe * 1.05); wipe.position.set(0, F.wipeY, 1.5);
    sm.uniforms.rush.value = F.rush; sm.uniforms.k.value = F.spark;
    U.firePos.value.set(1.2 * Math.sin(t * .7), -3, mix(1.6, 3.2, calm)); U.fire.value = 1 - calm * .62; U.cool.value = .3 + calm * .38;
    skew.forEach((o, i) => { o.visible = S.sk[i].on; if (o.visible) put(o, S.sk[i]); });
    tilt.visible = S.dish.on; if (S.dish.on) { const D = S.dish; put(tilt, { x: D.x, y: D.y, rx: D.rx, s: D.s }); dish.rotation.z = D.rz; L.forEach((m, i) => { const s = D.L[i]; put(m, s); if (i) { const up = Math.max(0, s.z - Film.DISH[i][5]), q = shade[i]; q.position.set(s.x - .05 - up * .06, s.y - .09 - up * .1, -.2); q.rotation.z = s.rz; q.scale.setScalar(1 + up * .25); q.material.opacity = .8 / (1 + up * 2.6); } });
      salt.visible = S.salt > 0; salt.material.uniforms.k.value = S.salt; }
    gl.render(scene, cam);
  }
  const api = { draw, size, videos, lost() {}, slower() { if (q <= .55) return false; q *= .82; size(); return true; },
    point(n, x, y, z) { v.set(x, y, z).applyMatrix4(L[n].matrixWorld).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; } };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); api.lost('видеокарта сбросила картинку'); });
  size(...Film.size); gl.compile(scene, cam); return api;
}
