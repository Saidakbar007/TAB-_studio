// Сцены из настоящих фотографий. Каждая сцена только рисует кадр: положение прокрутки ей передаёт app.js.
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const inout = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, outq = x => 1 - (1 - x) ** 4;
  const $ = s => document.querySelector(s), op = (el, v) => { el.style.opacity = v; el.style.visibility = v > .002 ? 'visible' : 'hidden'; };

  // Кадр с инструментом: доли от исходного снимка (3:2), чтобы предметы легли как на фото
  const TOOLS = [
    { id: 'brush', box: [.5206, 0, .3392, .4533], from: [.5, -.75, 28] },
    { id: 'scissors', box: [.3042, .5288, .3422, .4713], from: [-.1, .85, -34] },
    { id: 'razor', box: [.5719, .7721, .1853, .2279], from: [.55, .5, 60] },
  ];
  const CLIP = [.1425, .3025, .3717, .6079], CLIP_R = 1459 / 1338;
  const BLADE = [.3, -.4]; // где нож на снимке машинки, от центра, в долях ширины и высоты
  // куда разлетаются буквы: x, y в долях экрана, поворот
  const FLY = [[-.62, -.1, -16], [-.2, -.75, 9], [.2, -.8, -8], [.62, -.16, 17]];

  function film(motion) {
    const stage = $('.stage'), man = $('#man'), shop = $('#shop'), word = $('#word'), clip = $('#clipper'), glow = $('#glow'), beam = $('#beam'), dim = $('#dim'), els = TOOLS.map(t => $('#' + t.id));
    const L = [...word.children];
    let W = 0, H = 0, tall = false, f = null, intro = 0, on = false, px = 0, py = 0;

    function size() {
      W = stage.clientWidth; H = stage.clientHeight; tall = W / H < 1;
      const h = tall ? H * .56 : H, w = h * 1.5; f = tall ? { x: W * .5 - w * .335, y: H * .03, w, h } : { x: Math.max(W * .3, W - w * .93), y: 0, w, h };
      const put = (el, b) => { el.style.left = f.x + b[0] * f.w + 'px'; el.style.top = f.y + b[1] * f.h + 'px'; el.style.width = b[2] * f.w + 'px'; };
      TOOLS.forEach((t, i) => put(els[i], t.box)); put(clip, CLIP); clip.style.height = CLIP[2] * f.w * CLIP_R + 'px';
      const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    }
    // p: прокрутка сцены 0..1, cover: насколько её закрыл следующий экран
    function draw(dt, t, p, cover, mx, my) {
      const mv = motion();
      if (on && intro < 1) intro = Math.min(1, intro + dt / (p > .01 ? .8 : mv ? 2.6 : 1.2));
      const e = mv ? inout(clamp(intro / .82)) : 1, lit = mv ? smooth(.08, .72, intro) : smooth(0, 1, intro), rise = mv ? outq(clamp((intro - .12) / .8)) : 1;
      const out = smooth(.05, .38, p), lift = smooth(.05, .46, p), idle = mv ? Math.sin(t * .9) : 0, arc = mv ? Math.sin(lift * Math.PI) : 0;
      stage.style.transform = mv && cover ? `translate3d(0,${-cover * 16}%,0)` : 'none'; op(dim, cover * .7);

      shop.style.transform = `translate3d(${mx * -8}px,${my * -6}px,0) scale(${1.06 + (1 - rise) * .16 + out * .3})`; op(shop, lit * (1 - smooth(.1, .4, p)));
      man.style.transform = `translate3d(${mx * 20 - (mv ? out * W * (tall ? .3 : .22) : 0)}px,${my * 10 + (1 - rise) * H * .1 + out * H * .06}px,0) scale(${1 + (1 - rise) * .1 + out * .5})`; op(man, smooth(0, mv ? .3 : 1, intro) * (1 - smooth(.24, .42, p)));

      // машинка: проезжает по надписи, ждёт рядом, потом через весь экран летит на своё место
      const cw = CLIP[2] * f.w, ch = cw * CLIP_R, cx = f.x + CLIP[0] * f.w + cw / 2, cy = f.y + CLIP[1] * f.h + ch / 2, s0 = (tall ? .2 : .36) * H / ch;
      const buzz = mv && e > 0 && e < 1 ? Math.sin(t * 190) * 1.6 : 0, wave = e < 1 ? Math.sin(e * 9) * H * .035 : 0;
      const ax = mix(-cw * .3, tall ? W * .87 : W * .9, e) + mx * 34, ay = H * .47 + my * 20 + idle * 6 - wave + buzz;
      const X = mix(ax, cx + mx * 10, lift) - arc * W * (tall ? .06 : .14), Y = mix(ay, cy + my * 8, lift) - arc * H * .05;
      const rot = mix(mix(24, -14, smooth(.78, 1, e)) + idle * 1.6 + mx * 5, 0, lift) + arc * (tall ? 34 : 46), sc = mix(s0, 1, lift) + arc * .34;
      clip.style.transform = `translate3d(${X - cx}px,${Y - cy}px,0) rotate(${rot}deg) scale(${sc})`; op(clip, mv ? (intro > 0 ? 1 : 0) : lit);

      // надпись появляется ровно за ножом, при прокрутке буквы разлетаются
      const a = rot * Math.PI / 180, bx = BLADE[0] * cw * sc, by = BLADE[1] * ch * sc, nx = X + bx * Math.cos(a) - by * Math.sin(a), ny = Y + bx * Math.sin(a) + by * Math.cos(a);
      word.style.clipPath = e < 1 ? `inset(-30% ${clamp(1 - nx / W) * 100}% -30% 0)` : 'none'; op(word, mv ? (intro > 0 ? 1 : 0) : lit * (1 - smooth(.1, .3, p)));
      const fly = mv ? smooth(.03, .42, p) ** 1.5 : 0;
      L.forEach((el, i) => { const k = FLY[i], d = 1 + Math.abs(i - 1.5) * .4; el.style.transform = `translate3d(${k[0] * W * fly + mx * -16 * d}px,${k[1] * H * fly + my * -8 * d}px,0) rotate(${k[2] * fly}deg) scale(${1 + fly * .35})`; });
      if (fly >= 1) word.style.visibility = 'hidden';
      beam.style.transform = `translate3d(${mix(-W * .5, W * .55, e) + mx * 40}px,0,0)`; op(beam, mv ? Math.sin(clamp(intro) * Math.PI) * .9 + .25 * smooth(.6, 1, intro) * (1 - out) : 0);

      TOOLS.forEach((o, i) => {
        const q = 1 - outq(clamp((p - .3 - i * .08) / .42)), d = (i + 1) * 5, m = mv ? q : 0;
        els[i].style.transform = `translate3d(${o.from[0] * W * m + mx * d}px,${o.from[1] * H * m + my * d + (mv ? Math.sin(t * .7 + i * 2) * 3 : 0)}px,0) rotate(${o.from[2] * m}deg)`; op(els[i], mv ? (q < 1 ? 1 : 0) : 1 - q);
      });
      op(glow, smooth(.12, .36, p));
      dust(dt, p, t, mv, e > .02 && e < .97 ? nx : null, ny); px = nx; py = ny;
    }

    // срезанные волосы: летят из-под ножа и медленно оседают в луче света
    const cv = $('#dust'), c = cv.getContext('2d'), D = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random(), a: Math.random() * 6, v: Math.random() - .5, l: 5 + Math.random() * 13 })), P = [];
    const hair = (x, y, a, l) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 2, y + Math.sin(a) * l * .5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); };
    function dust(dt, p, t, mv, nx, ny) {
      const dpr = cv.width / W; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if (!mv) return; c.lineCap = 'round'; c.strokeStyle = '#f0c896';
      for (const d of D) {
        d.y += dt * .05 * d.z; d.x += Math.sin(t * .6 + d.a) * dt * .012; d.a += d.v * dt * .9; if (d.y > 1.05) { d.y = -.05; d.x = Math.random(); }
        const x = d.x * W, y = ((d.y - p * .6 * d.z) % 1.1 + 1.1) % 1.1 * H, near = Math.exp(-(((x / W - .58) * 2.4) ** 2));
        c.globalAlpha = (.1 + .5 * near) * clamp(intro * 2); c.lineWidth = .7 * d.z; hair(x, y, d.a, d.l * d.z);
      }
      if (nx !== null) for (let i = 0; i < 4 && P.length < 260; i++) P.push({ x: nx + (Math.random() - .5) * 30, y: ny + (Math.random() - .3) * H * .16, vx: 60 + Math.random() * 320, vy: -260 + Math.random() * 300, a: Math.random() * 6, w: (Math.random() - .5) * 12, l: 8 + Math.random() * 20, k: 1, z: .8 + Math.random() * 1.3 });
      c.strokeStyle = '#2a160c'; 
      for (let i = P.length; i--;) { const d = P[i]; d.vy += 620 * dt; d.vx *= 1 - dt * 1.4; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.w * dt; d.k -= dt * .5; if (d.k <= 0 || d.y > H + 30) { P.splice(i, 1); continue; } c.globalAlpha = clamp(d.k * 2); c.lineWidth = d.z; c.strokeStyle = i % 3 ? '#3a2114' : '#c99a6a'; hair(d.x, d.y, d.a, d.l); }
    }
    size();
    return { size, draw, start: () => on = true, skip: () => { on = true; intro = 1; }, replay: () => { on = true; intro = 0; P.length = 0; }, get intro() { return intro; } };
  }

  // Стрижки: v = номер причёски, дробная часть = переход между соседними
  function cuts(LOOK, motion) {
    const stage = $('.cutstage'), H = [...$('#heads').children], W = [...$('#wall').children], B = W.map(w => w.querySelector('b')), dim = $('#cutdim'), info = $('.cutinfo');
    LOOK.forEach((l, i) => H[i].style.setProperty('--dx', `${l.dx * 100}%`));
    return {
      ease: u => { const k = Math.floor(u); return k + inout(clamp((u - k - .2) / .6)); }, // у каждой причёски есть остановка
      draw(v, enter, cover, mx, my) {
        const mv = motion(), vw = stage.clientWidth, slant = Math.min(vw * .16, 190);
        stage.style.clipPath = mv && enter < 1 ? `polygon(0 ${(1 - enter) * slant}px,100% 0,100% 100%,0 100%)` : 'none';
        stage.style.transform = mv && cover ? `translate3d(0,${-cover * 16}%,0)` : 'none'; op(dim, cover * .7);
        LOOK.forEach((l, i) => {
          const d = i - v, a = Math.abs(d), h = H[i], near = a < 1;
          h.style.visibility = near ? 'visible' : 'hidden';
          if (near) {
            const s = Math.sign(d), k = a * a * .35 + a * .65, low = i === 0 ? (1 - enter) * 24 : 0;
            h.style.transform = mv ? `translate3d(calc(-50% + var(--dx) + ${s * k * vw * .85 + mx * 14}px),${low + a * 5}%,0) rotate(${s * k * 9}deg) scale(${1 - a * .12})` : 'translate(calc(-50% + var(--dx)),0)';
            h.style.opacity = mv ? 1 : clamp(1 - a * 2);
          }
          // цвет следующей причёски закрывает прежний косой шторкой
          const w = W[i], o = clamp(1 - d); w.style.visibility = o > 0 && d > -1 ? 'visible' : 'hidden';
          if (mv) w.style.clipPath = o >= 1 ? 'none' : `polygon(${(1 - o) * 118}% 0,100% 0,100% 100%,${(1 - o) * 118 - 18}% 100%)`; else { w.style.clipPath = 'none'; w.style.opacity = i ? o : 1; }
          B[i].style.transform = mv && near ? `translate3d(calc(-50% + ${d * vw * .38 - mx * 22}px),-50%,0)` : 'translate(-50%,-50%)';
        });
        const off = Math.abs(v - Math.round(v)), q = 1 - smooth(.06, .4, off); info.style.opacity = q * (mv ? smooth(.55, .95, enter) : 1);
        info.style.transform = mv ? `translate3d(${(v < Math.round(v) ? 1 : -1) * (1 - q) * 60}px,0,0)` : 'none';
      },
    };
  }

  // Последний экран: машинка ещё раз проходит по названию
  function finale(motion) {
    const box = $('.end'), word = $('.end b'), clip = $('.end img');
    return p => { const mv = motion(), w = box.clientWidth, k = mv ? p : 1, x = mix(-.12, 1.02, k); word.style.clipPath = k < 1 ? `inset(-20% ${clamp(1 - x - .035) * 100}% -20% 0)` : 'none'; clip.style.transform = `translate3d(${x * w}px,${mv ? Math.sin(k * 10) * 10 : 0}px,0) translate(-50%,-50%) rotate(24deg)`; clip.style.opacity = mv ? 1 - smooth(.9, 1, k) : 0; };
  }
  root.Scene = { film, cuts, finale, clamp, mix, smooth, inout };
})(this);
