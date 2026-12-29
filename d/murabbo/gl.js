// Объём из настоящей фотографии: сетка точек выгнута по карте глубины, свет считается по рельефу.
// Без библиотек. Если WebGL2 нет или он упал, make() вернёт null и сайт покажет те же фото обычными слоями.
const GLX = {
  make(canvas) {
    let gl; try { gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }) } catch { }
    if (!gl || gl.isContextLost()) return null;
    const VS = `#version 300 es
in vec2 P; uniform sampler2D N; uniform mat3 R; uniform vec2 S; uniform vec3 O; uniform float D,A,flat_,bias; out vec2 uv; out vec3 nr,n0;
void main(){ vec2 p=flat_>.5?(P-.5)*1.4+.5:P; uv=p; vec3 s=textureLod(N,p,0.).rgb; float z=flat_>.5?0.:(s.r-.5)*D;
 vec3 q=R*vec3((p-.5)*vec2(1.,-1.)*S,z)+O; float w=3.2-q.z; gl_Position=vec4(q.x*3.2/A,q.y*3.2,-.2*w-q.z*.05,w);
 n0=normalize(vec3((s.b-.5)*2.,(s.g-.5)*2.,.55)); nr=R*n0; }`;
    const FS = `#version 300 es
precision highp float; in vec2 uv; in vec3 nr,n0; uniform sampler2D C; uniform float a,flat_,bias; uniform vec3 sh; out vec4 o;
void main(){ if(flat_>.5){ float m=0.; for(int i=0;i<8;i++){float t=float(i)*.785;vec2 q=uv+vec2(cos(t),sin(t))*.03; vec2 b=smoothstep(vec2(0.),vec2(.03),q)*smoothstep(vec2(0.),vec2(.03),1.-q); m+=textureLod(C,q,bias).a*b.x*b.y;} o=vec4(sh,1.)*(m/8.*a); return; }
 vec4 c=texture(C,uv); if(c.a<.02)discard; c.rgb/=max(c.a,.001); vec3 L=normalize(vec3(-.45,.7,.75)),n=normalize(nr);
 float d=max(dot(n,L),0.)-max(dot(normalize(n0),L),0.); float s=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.)-pow(max(dot(reflect(-L,normalize(n0)),vec3(0.,0.,1.)),0.),26.);
 vec3 k=c.rgb*(1.+d*.95)+max(s,0.)*.22; o=vec4(clamp(k,0.,1.)*c.a,c.a)*a; }`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x };
    const P = gl.createProgram();
    try { gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)) } catch (e) { console.warn(e.message); return null }
    gl.useProgram(P);
    const U = {}; for (const n of ['N', 'C', 'R', 'S', 'O', 'D', 'A', 'a', 'flat_', 'bias', 'sh']) U[n] = gl.getUniformLocation(P, n);
    const G = 150, v = new Float32Array((G + 1) ** 2 * 2), ix = new Uint16Array(G * G * 6); let k = 0;
    for (let y = 0; y <= G; y++) for (let x = 0; x <= G; x++) { v[k++] = x / G; v[k++] = y / G } k = 0;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * (G + 1) + x; ix.set([i, i + 1, i + G + 1, i + 1, i + G + 2, i + G + 1], k); k += 6 }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(P, 'P'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1i(U.C, 0); gl.uniform1i(U.N, 1);
    const tex = (im, mip, pre) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    };
    const api = {
      dead: false, gl,
      add: (c, n) => ({ c: tex(c, true, true), n: tex(n, false, false), ar: c.width / c.height }),
      size(max = 2) { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } gl.viewport(0, 0, w, h); api.w = canvas.clientWidth; api.h = canvas.clientHeight },
      clear() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT) },
      // o: x,y центр в пикселях экрана, s высота в пикселях, rx,ry,rz поворот, a прозрачность, d глубина, sh тень
      draw(m, o) {
        if (o.a <= .003) return; const H = api.h, A = api.w / H, h = o.s / H * 2, w = h * m.ar;
        const X = (o.x / api.w * 2 - 1) * A, Y = 1 - o.y / H * 2, [cx, sx, cy, sy, cz, sz] = [Math.cos(o.rx), Math.sin(o.rx), Math.cos(o.ry), Math.sin(o.ry), Math.cos(o.rz), Math.sin(o.rz)];
        // Y * X * Z, по столбцам
        const R = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.n); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.c);
        gl.uniform2f(U.S, w, h); gl.uniform1f(U.A, A); gl.uniform1f(U.D, h * o.d); gl.uniformMatrix3fv(U.R, false, R);
        if (o.sh) { gl.depthMask(false); gl.uniform1f(U.flat_, 1); gl.uniform1f(U.bias, 4.5); gl.uniform1f(U.a, .3 * o.a); gl.uniform3f(U.sh, ...o.sh); gl.uniform3f(U.O, X + h * .06, Y - h * .1, -.02 - h * o.d * .5); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT) }
        gl.uniform1f(U.flat_, 0); gl.uniform1f(U.a, o.a); gl.uniform3f(U.O, X, Y, 0); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); gl.clear(gl.DEPTH_BUFFER_BIT);
      },
    };
    canvas.addEventListener('webglcontextlost', () => { api.dead = true; canvas.dispatchEvent(new Event('fallback')) });
    return api;
  },
};
