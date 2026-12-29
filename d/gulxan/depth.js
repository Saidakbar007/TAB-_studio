// «Живое фото»: снимок и карта глубины. Камера чуть обходит предмет, ближнее закрывает дальнее.
// const v = LivePhoto(canvas, { fire: 1 }); v.set('img/hall.webp', 'img/hall-d.webp'); новый снимок сменяет старый волной от ближнего к дальнему.
window.LivePhoto = function (cv, opt = {}) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return { set() {}, stop() {}, play() {} };
  const calm = () => window.Calm?.now ? .4 : 1;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 u; void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 u; uniform sampler2D a,d,a0,d0; uniform vec2 cov,cov0,sh; uniform float zoom,m,time,fire,had;
    float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
    vec3 look(sampler2D A,sampler2D D,vec2 q,vec2 s,out float dep){ float n=26.,h=1.; vec2 c=q+s*(h-.45); float dd=texture2D(D,c).r;
      for(int i=0;i<26;i++){ if(dd>=h) break; h-=1./n; c=q+s*(h-.45); dd=texture2D(D,c).r; }
      float h0=h+1./n; for(int i=0;i<4;i++){ float k=(h+h0)*.5; if(texture2D(D,q+s*(k-.45)).r>=k) h=k; else h0=k; } c=q+s*(h-.45); dep=h;
      if(fire>0.){ vec3 w=(texture2D(A,c).rgb*2.+texture2D(A,c+vec2(.012,.02)).rgb+texture2D(A,c-vec2(.012,-.02)).rgb+texture2D(A,c+vec2(0.,.035)).rgb)/5.;
        float f=smoothstep(.32,.62,w.r)*smoothstep(.10,.34,w.r-w.b*.75)*smoothstep(.72,.45,c.y)*fire; vec2 z=vec2(ns(vec2(c.x*13.,c.y*9.+time*2.6))-.5,ns(vec2(c.x*11.+7.,c.y*8.+time*3.1))-.5);
        c+=z*vec2(.034,.05)*f; vec3 r=texture2D(A,c).rgb; return r*(1.+f*.22*(ns(vec2(time*6.,c.x*4.))-.4)); }
      return texture2D(A,c).rgb; }
    void main(){ vec2 g=vec2(u.x,1.-u.y)-.5, s=sh*vec2(1.,-1.); float d1,d2; vec3 x=look(a,d,g*cov/zoom+.5,s,d1); if(m<1.){ vec3 o=had>.5?look(a0,d0,g*cov0/(1.09+m*.12)+.5,s,d2):vec3(.04,.03,.02); if(had<.5)d2=.5;
        float w=smoothstep(0.,.35,m*1.7-(1.-d2)*.75-ns(g*7.)*.25); vec3 e=vec3(1.,.42,.12)*smoothstep(.0,.5,w)*smoothstep(1.,.5,w)*.5; x=mix(o,x,w)+e; } gl_FragColor=vec4(x,1.); }`));
  gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['a', 'd', 'a0', 'd0', 'cov', 'cov0', 'sh', 'zoom', 'm', 'time', 'fire', 'had']) U[n] = gl.getUniformLocation(P, n);
  const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  let A = { a: mk(), d: mk(), ar: 1, has: false }, B = { a: mk(), d: mk(), ar: 1, has: false };
  const im = async url => { const i = new Image(); i.src = URL.createObjectURL(await (await fetch(url)).blob()); await i.decode(); URL.revokeObjectURL(i.src); return i; };
  let on = false, raf = 0, job = 0, t0 = 0, mx = 0, my = 0, x = 0, y = 0, amp = .045, scale = 1, last = 0, sum = 0, cnt = 0;
  const cov = (c, ar) => [c > ar ? 1 : c / ar, c > ar ? ar / c : 1];
  function draw(t) {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / Math.max(1, w * h))) * scale; if (!w || !A.has) return; if (cv.width !== (w * r | 0) || cv.height !== (h * r | 0)) { cv.width = w * r | 0; cv.height = h * r | 0; }
    gl.viewport(0, 0, cv.width, cv.height); const c = w / h, m = Math.min(1, (t - t0) / (B.has ? 1.5 : .9)); x += (mx - x) * .06; y += (my - y) * .06;
    [[A.a, 'a'], [A.d, 'd'], [B.a, 'a0'], [B.d, 'd0']].forEach(([tx, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(U[n], i); });
    gl.uniform2f(U.cov, ...cov(c, A.ar)); gl.uniform2f(U.cov0, ...cov(c, B.ar)); gl.uniform2f(U.sh, (Math.sin(t * .6) * .8 * calm() + x) * amp, (Math.cos(t * .47) * .4 * calm() + y * .7) * amp);
    gl.uniform1f(U.zoom, 1.09 + (1 - m) ** 3 * .14); gl.uniform1f(U.m, m); gl.uniform1f(U.had, B.has ? 1 : 0); gl.uniform1f(U.time, t); gl.uniform1f(U.fire, (opt.fire || 0) * calm()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const loop = n => { raf = 0; if (!on || document.hidden) return; if (last && n - last < 300) { sum += n - last; if (++cnt === 40) { if (sum / 40 > 28 && scale > .5) scale *= .8; sum = cnt = 0; } } last = n; draw(n / 1000); raf = requestAnimationFrame(loop); };
  const play = () => { on = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', () => { if (on && !document.hidden) play(); });
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = 1 - (e.clientY - b.top) / b.height * 2; }, { passive: true }); cv.addEventListener('pointerleave', () => { mx = my = 0; });
  return { play, stop() { on = false; }, clear() { A.has = B.has = false; }, async set(a, d, k = .045) {
    const j = ++job; try { const [I, D] = await Promise.all([im(a), im(d)]); if (j !== job) return; [A, B] = [B, A]; amp = k; A.ar = I.width / I.height;
      [[A.a, I], [A.d, D]].forEach(([t, i]) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); });
      A.has = true; t0 = performance.now() / 1000; cv.classList.add('on'); draw(t0); } catch (e) { console.warn('Живое фото недоступно:', e); } } };
};
