// Начало: пять десертов. Прокрутка выбирает десерт, а сам переход всегда доигрывается до конца пружиной,
// поэтому экран не застревает между двумя состояниями.
const Hero = (() => {
  const S = CFG.scenes, stage = $('#stage'), hero = $('#hero'), cv = $('#gl'), N = S.length;
  let W = 1, H = 1, step = 1, v = 0, vel = 0, idx = -1, intro = 0, frac = 0, px = 0, py = 0, tx = 0, ty = 0, gl = null, phone = false, cx = 0, cy = 0, size = 0, still = 0;
  $('#floods').innerHTML = S.map(s => `<i style="background:${s.bg}"></i>`).join('');
  const floods = $$('#floods i');
  $('#objs').innerHTML = S.map((s, i) => `<img src="img/${s.id}.webp" alt="${esc(s.name[0])}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} draggable="false">`).join('');
  const objs = $$('#objs img'), models = [];
  const rnd = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(77);

  // Ягоды, лимоны и орехи вокруг: b позади десерта, f впереди (крупнее и размытее).
  const POS = [[.12, .3, -.5], [.86, .24, -.6], [.345, .84, -.2], [.8, .7, -.3], [.67, .12, -.9], [.35, .14, -.8], [.03, .4, .7], [.95, .5, .9], [.62, .9, .5]];
  const PH = [[.1, .2, -.5], [.9, .17, -.6], [.08, .5, -.2], [.93, .46, -.3], [.6, .1, -.9], [.3, .15, -.7], [-.02, .33, .7], [1.04, .3, .8], [.98, .5, .3]];
  const bits = [];
  Pack.add('img/bits.webp', 'blue-f blue leaf-f leaf lem-f lem lem2-f lem2 m0-f m0 m1-f m1 m2-f m2 m3-f m3 pist-f pist rasp-f rasp rasp2-f rasp2 straw-f straw straw2-f straw2'.split(' ').map(n => 'b-' + n));
  S.forEach((s, i) => POS.forEach((p, k) => {
    const im = new Image(), f = p[2] > 0; im.alt = ''; im.decoding = 'async'; Pack.into(im, 'b-' + s.bits[k % s.bits.length] + (f ? '-f' : ''));
    (f ? $('#bitsF') : $('#bitsB')).append(im);
    bits.push({ im, i, k, z: p[2], r: rnd() * 6.3, sp: (rnd() - .5) * 2, ph: rnd() * 6.3, sc: .75 + rnd() * .5, vis: true });
  }));

  function text() {
    $('#words').innerHTML = S.map(s => `<div style="color:${s.ink}">${[...L(s.word)].map(c => `<span>${c}</span>`).join('')}</div>`).join('');
    $('#says').innerHTML = S.map((s, i) => `<article style="color:${s.ink};--bg:${s.bg}"><${s.h1 ? 'h1' : 'h2'}>${esc(L(s.name))}</${s.h1 ? 'h1' : 'h2'}><p>${esc(L(s.say))}</p><div class="buy"><b>${money(s.price)}</b><button type="button" class="btn" data-scene="${i}">${T('add')}</button></div></article>`).join('');
    $('#picks').innerHTML = S.map((s, i) => `<button type="button" data-pick="${i}" aria-label="${esc(L(s.name))}"><img src="img/${s.id}-s.webp" alt=""></button>`).join('');
    idx = -1; fit(); setIdx(Math.round(clamp(v, 0, N - 1)));
  }
  let zone = 1e9, words = [], dens = 0, slow = 0, cnt = 0;
  function fit() {
    W = stage.clientWidth; H = stage.clientHeight; phone = W < 760 || W / H < .8; step = H * .85;
    hero.style.height = H + step * (N - 1) + H * .35 + 'px';
    cx = W * .5; cy = H * (phone ? .395 : .46); size = Math.min(H * (phone ? .42 : .66), W * (phone ? .86 : .46));
    words = $$('#words div').map(d => {
      d.style.fontSize = '100px'; const w = d.scrollWidth || 500, fs = Math.min(W * .95 / w * 100, H * (phone ? .26 : .62)); d.style.fontSize = fs + 'px';
      d.style.top = (phone ? H * (sysCalm || calm ? .185 : .165) : H * .43) + 'px'; return { d, sp: $$('span', d) };
    });
    const pos = phone ? PH : POS, u = Math.min(W, H * 1.2);
    bits.forEach(b => { const p = pos[b.k]; b.x = p[0] * W; b.y = p[1] * H; b.s = u * (b.z > 0 ? .17 + b.z * .1 : .125 + b.z * .045) * b.sc * (phone ? 1.25 : 1); b.im.style.width = b.s + 'px'; b.im.style.margin = `${-b.s / 2}px 0 0 ${-b.s / 2}px` });
    zone = Math.min(...$$('#says article').map(a => a.offsetTop));
    if (gl) gl.size(dens || (phone ? 2 : 1.75));
  }
  function setIdx(n) {
    if (n === idx) return; idx = n;
    $$('#says article').forEach((a, i) => { a.classList.toggle('on', i === n); a.inert = i !== n; a.classList.toggle('past', i < n) });
    $$('#picks button').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    stage.style.setProperty('--ink', S[n].ink); $('meta[name=theme-color]').content = S[n].bg;
  }
  const go = i => goTo(() => hero.offsetTop + i * step);

  function tick(dt, now) {
    // слабый телефон: если кадры идут медленно, снижаем чёткость 3D, а не плавность
    if (gl && now > 3 && (!dens || dens > 1)) { cnt++; slow += dt > .03; if (cnt >= 90) { if (slow > 55) { dens = dens ? Math.max(1, dens - .4) : 1.4; fit() } cnt = slow = 0 } }
    const raw = clamp((scrollY - hero.offsetTop) / step, 0, N - 1), goal = Math.round(raw); frac = lerp(frac, clamp(raw - goal, -.5, .5), 1 - Math.exp(-dt * 12));
    const om = calm ? 14 : 6.4; vel += (om * om * (goal - v) - 2 * om * vel) * dt; vel = clamp(vel, -4.2, 4.2); v += vel * dt; if (Math.abs(goal - v) < .0005 && Math.abs(vel) < .005) { v = goal; vel = 0 }
    if (objs[0].complete && objs[0].naturalWidth || (still += dt) > 1.2) intro = Math.min(1, intro + dt / (calm ? .3 : 1.5));
    const io = 1 - (1 - intro) ** 4;
    px = lerp(px, tx, 1 - Math.exp(-dt * 5)); py = lerp(py, ty, 1 - Math.exp(-dt * 5));
    setIdx(goal);

    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
    floods.forEach((f, i) => { const p = i ? clamp(v - i + 1) : 1, cov = i < N - 1 && v >= i + 1; f.style.visibility = p > 0 && !cov ? 'visible' : 'hidden'; f.style.clipPath = p < 1 ? `circle(${ease(clamp(p * 1.15 - .08)) * R}px at ${cx}px ${cy + H * .1 * (1 - p)}px)` : 'none' });

    words.forEach(({ d, sp }, i) => {
      const q = v - i, vis = Math.abs(q) < .98; d.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
      const n = sp.length; sp.forEach((s, k) => {
        const lag = (k / (n - 1 || 1) - .5) * .3, o = clamp(Math.abs(q) * 1.5 - .1 + lag * Math.sign(q)), e = calm ? 0 : o * o * (q > 0 ? -1 : 1), w = i ? 0 : (1 - clamp(intro * 1.6 - k * .08)) ** 3 * .5;
        s.style.transform = `translate3d(0,${((e + w) * 115).toFixed(2)}%,0) rotate(${((e + w) * 16).toFixed(2)}deg)`; s.style.opacity = clamp(1.25 - o * 1.4) * (w > .49 ? 0 : 1);
      });
    });

    if (gl) gl.clear();
    S.forEach((s, i) => {
      const q = v - i, a = Math.abs(q), im = objs[i], on = a < .97; im.style.visibility = on && !(gl && models[i]) ? 'visible' : 'hidden'; if (!on) return;
      const t = calm ? 0 : 1, sg = Math.sign(q), e = q > 0 ? q ** 1.6 : -(a ** 1.35), wob = Math.sin(now * .9 + i) * .13 * t;
      const m = models[i], ar = m ? m.ar : im.naturalWidth / im.naturalHeight || 1;
      let x = cx + px * -14 - e * W * .1 * t, y = cy + py * -10 - e * H * 1.02 * t + Math.sin(now * 1.1 + i) * 5 * t;
      let ry = wob + px * .34 + frac * .75 * t + e * 1.15 * t, rx = -py * .22 + Math.cos(now * .7 + i) * .05 * t, rz = e * -.7 * t, sc = 1 - a * .3 * t;
      if (i === 0) { x -= (1 - io) * (W * .5 + size) * t; rz += -(1 - io) * 5.2 * t + (now * .12 + frac * 1.6) * t; if (!t) sc *= .9 + .1 * io }
      const al = calm ? clamp(1.4 - a * 2) * io : clamp((1 - a) * 6), hh = size * s.size * Math.min(1, 1.12 / ar) * sc;
      if (gl && m) gl.draw(m, { x, y, s: hh, rx, ry, rz, a: al, d: s.id === 'donut' ? .2 : .34, sh: s.ink === '#FFFFFF' ? [.02, .04, .3] : [.15, .02, .1] });
      else { im.style.height = size + 'px'; im.style.opacity = al; im.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) perspective(1100px) rotateX(${-rx}rad) rotateY(${ry}rad) rotateZ(${-rz}rad) scale(${hh / size})` }
    });

    bits.forEach(b => {
      const q = v - b.i, a = Math.abs(q), on = a < .95; if (on !== b.vis) { b.vis = on; b.im.style.visibility = on ? 'visible' : 'hidden' } if (!on) return;
      const k = 1 + b.z * .6, bi = b.i ? 1 : 1 - (1 - clamp(intro * 1.4 - .35)) ** 3, t = calm ? 0 : 1;
      const x = lerp(cx, b.x, bi) - px * (18 + b.z * 26) + q * b.sp * W * .12 * t, y = lerp(cy, b.y, bi) - q * H * 1.15 * k * t - frac * H * .2 * k * t - py * (12 + b.z * 18) + Math.sin(now * .8 + b.ph) * (7 + b.z * 4) * t;
      // на телефоне к тексту не подпускаем: у его верхней границы ягоды растворяются
      b.im.style.opacity = (calm ? clamp(1.3 - a * 2) : 1) * (phone ? clamp((zone - y - b.s * .42) / (H * .05)) : 1);
      b.im.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(b.r + (now * .16 * b.sp + q * 2.6 * b.sp) * t).toFixed(3)}rad) scale(${(.2 + .8 * bi).toFixed(3)})`;
    });
  }

  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1 } }, { passive: true });
  stage.addEventListener('click', e => { const p = e.target.closest('[data-pick]'), b = e.target.closest('[data-scene]'); if (p) go(+p.dataset.pick); if (b) { const s = S[b.dataset.scene]; Cart.add({ key: 'h-' + s.id, img: s.id + '-s', name: s.name, price: s.price }) } });
  new ResizeObserver(fit).observe(stage); onLang.push(text); document.fonts?.load('100px "Dela Gothic One"', 'MURABBO ЯГОДЫ').then(fit); document.fonts?.addEventListener?.('loadingdone', fit);
  part(hero, tick);
  if (!/[?&]nogl/.test(location.search)) try {
    gl = GLX.make(cv); if (gl) cv.addEventListener('fallback', () => { gl = null; cv.hidden = true });
    // первый десерт сразу, остальные по очереди, чтобы не дёргать начало
    (async () => { for (let i = 0; i < N && gl; i++) { try { const [c, n] = await Promise.all([loadImg(`img/${S[i].id}.webp`), loadImg(`img/${S[i].id}-n.webp`)]); if (gl) { models[i] = gl.add(c, n); fit() } } catch (e) { console.warn('фото без объёма', S[i].id) } } })();
  } catch { gl = null }
  return { go, get v() { return v }, get gl() { return !!gl }, get step() { return step }, tick };
})();
