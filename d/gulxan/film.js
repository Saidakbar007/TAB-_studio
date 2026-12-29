// Дирижёр фильма на первом экране: по прокрутке и времени считает, где что находится.
// Рисуют два слоя: flat (обычные картинки, видно сразу и на любом компьютере) и scene.js (WebGL, подменяет flat, когда загрузится).
{
  const $ = i => document.getElementById(i), film = $('film'), stage = $('stage');
  let calm = Calm.now; // меньше самостоятельного движения, прокрутка работает как у всех
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const out3 = x => 1 - (1 - clamp(x)) ** 3;

  // слои блюда: имя, высота, толщина, x, y, z, насколько отлетает, поворот
  const DISH = [['plate', 5.6, .42, 0, 0, -.25, -1, 0], ...[[0, -1.72, -.5, .1], [1, -.95, -1.62, .5], [2, .25, -1.9, -.4], [0, 1.35, -1.42, 1.9], [2, 1.92, -.35, 2.6], [1, 1.86, .72, 2.2]].map(([k, x, y, r]) => ['mush' + k, .92, .34, x, y, .02, .45, r]),
    ['steak', 3, .5, .02, -.1, .1, 1.15, .95], ['tomato', 1.75, .5, -.45, 1.25, .42, 2.3, -.12], ['rosemary', .95, .22, .15, -.45, .66, 3.2, .1], ['garlic', .5, .24, .62, .42, .66, 2.75, -.2]];
  let W = 1, H = 1, port = false, vw = 1, lift = .28;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

  // p: прокрутка 0..1, t: секунды, i: секунды от начала вступления, b: вспышка огня 0..1
  function pose(p, t, i, b) {
    const S = { p, t, port, vw, ptr }, live = calm ? .3 : 1, px = ptr.x, py = ptr.y;
    const out = step(.17, .30, p), skOut = step(.48, .57, p), di = step(.52, .62, p), cool = step(.54, .64, p), low = step(.24, .34, p) * (1 - step(.48, .58, p));
    const q = calm ? .22 : 1, fall = out3((i - .25) / 1.7), rise = out3(i / 1.4), idle = 1 - step(.02, .16, p);
    S.low = low; S.calm = cool; S.out = out;
    S.cam = [px * .5, .15 - low * 1.25 + py * .3, 10 - low * .7, px * .12, low * .25];
    S.word = { w: port ? vw * 1.02 : Math.min(vw * 1.06, 14), up: p * 6 - (1 - rise) * 2.6 * q, k: (1 - step(.15, .25, p)) * rise };
    const turn = p / .2;
    S.steak = { x: mix(port ? .1 : 1.35, port ? -1.5 : -4.2, out), y: mix(port ? lift : -.72, 1.6, out) + Math.sin(t * 1.1) * .11 * live + (1 - fall) * 5.4 * q, z: mix(.4, 5.2, out),
      rx: -.12 + py * .16 + Math.sin(t * .8) * .06 * live + out * .5, ry: -.22 + turn * .66 + Math.sin(t * .8) * (.12 + .32 * idle) * live + px * .3 - (1 - fall) * 6.6 * q, rz: .16 - turn * .12 + Math.sin(t * .55) * .04 * live - out * .7,
      s: port ? mix(.6, .8, out) : 1, a: (1 - step(.8, 1, out)) * (calm ? step(.1, .9, i) : 1) };
    S.fire = { back: (1 - low * .15) * (1 - cool * .82) * (.35 + .65 * rise + b * .5), side: .55 * (1 - cool) * rise, front: .62 * (1 - cool) * rise + b * .5, coal: mix(.75, 1.25, low) * (1 - cool * .55), smoke: (1 - out) * .9 + cool * .5 + low * .5 + step(.86, .94, p) * .55,
      wipe: Math.max(step(.2, .255, p) * (1 - step(.255, .33, p)) + step(.49, .54, p) * (1 - step(.54, .62, p)), b), wipeY: -4 + (p < .42 ? step(.2, .33, p) * 3.4 : step(.49, .62, p) * 3.6) + (p < .1 ? b * 1.2 : 0), rush: p * 6 + (1 - rise) * -3 - b * .6, spark: (1 - cool * .5) * (1 + b) };
    const X = port ? [-1.02, -.05, .86] : [.1, 1.75, 3.4];
    S.sk = [0, 1, 2].map(n => { const a = step(.25 + n * .025, .36 + n * .025, p); return { on: a > 0 && skOut < 1, s: port ? .66 : 1, x: X[n], y: mix(8.6, [.95, 1.05, .35][n] + (port ? .75 : -.75), a) + skOut * 9 + Math.sin(t * .8 + n) * .05 * live, z: [-.5, .1, .7][n],
      rx: 0, ry: (1 - a) * -2.2 + mix(-.55, .55, step(.3, .52, p)) * (n % 2 ? -1 : 1) + Math.sin(t * .7 + n * 2) * .2 * live + px * .35, rz: [.03, -.02, .02][n] + Math.sin(t * .7 + n) * .02 * live }; });
    const ex = step(.60, .69, p) * (1 - step(.80, .90, p)), end = step(.80, .92, p);
    S.dish = { on: di > .01, x: port ? 0 : mix(.35, 1.75, end), y: mix(-6, mix(port ? -.05 : -.35, port ? .95 : 0, end), di) - ex * (port ? .75 : .95), rx: mix(mix(-.7, -1.08, ex), -.52, end) + py * .1 + Math.sin(t * .6) * .03 * live,
      s: (port ? .60 - ex * .06 : .92 - ex * .14) * mix(1, port ? 1 : 1.02, end), rz: mix(-1, 0, step(.52, .72, p)) + end * .42 + Math.sin(t * .4) * .08 * live + px * .22,
      L: DISH.map(([, , , x, y, z, gap, r], n) => { const late = 1 - step(.53 + n * .004, .62 + n * .003, p); return { x: x * (1 + ex * .12), y: y * (1 + ex * .12), z: z + ex * gap * (port ? 1 : 1.06) + late * (n ? 2.5 + n * .5 : 0), rz: r + ex * (n % 2 ? .16 : -.12), rx: ex * .07 * Math.sin(t * .8 + n) * live }; }) };
    S.salt = clamp((p - .80) / .17); S.steam = step(.86, .94, p); S.tags = step(.665, .70, p) * (1 - step(.79, .82, p)); return S;
  }

  // ---------- подписи с выносками ----------
  const tags = [...document.querySelectorAll('#tags li')], lines = [...document.querySelectorAll('#lines line')], dots = [...document.querySelectorAll('#lines circle')];
  // слой блюда и точка на нём
  const MARK = [[9, 1.2, 0, 0], [8, 1.25, .55, .3], [10, 0, .1, .2], [7, -1, -.9, .3], [2, 0, -.2, .2], [0, 2.3, -1.2, .2]];
  // на телефоне подпись стоит прямо над своей деталью или под ней, поэтому линии не пересекаются; чеснок там пропущен
  const MARKP = [[9, 1.1, 0, 0], [8, -1.15, .1, .3], null, [7, -.48, 1, .3], [2, 0, -.2, .2], [0, 2.1, -1.2, .2]], SIDE = [1, 0, 0, 0, 0, 1];
  function tagsAt(k, at) {
    $('tags').style.opacity = $('lines').style.opacity = k; $('tags').style.visibility = k > .02 ? 'visible' : 'hidden'; if (k < .02) return;
    const TY = port ? [.185, .235, 0, .45, .90, .90] : [.20, .40, .38, .57, .62, .76];
    (port ? MARKP : MARK).forEach((m, i) => { const el = tags[i]; el.style.visibility = m ? 'inherit' : 'hidden'; lines[i].style.display = dots[i].style.display = m ? '' : 'none'; if (!m) return; const [sx, sy] = at(...m), right = port ? !!SIDE[i] : i % 2 === 0, ty = H * TY[i], ax = port ? (right ? W - 16 : 16) : (right ? W * .80 : W * .24);
      el.style.transform = `translate(${ax}px,${ty}px) translate(${right ? (port ? '-100%' : '0') : (port ? '0' : '-100%')},-50%)`; el.style.textAlign = right !== port ? 'left' : 'right';
      const bw = el.offsetWidth, L0 = right ? ax - bw : ax, over = port && sx > L0 && sx < L0 + bw, ex = over ? sx : port ? (right ? ax - bw - 6 : ax + bw + 6) : (right ? ax - 14 : ax + 14), l = lines[i]; l.setAttribute('x1', ex); l.setAttribute('y1', over ? ty + Math.sign(sy - ty) * (el.offsetHeight / 2 + 5) : ty); l.setAttribute('x2', sx); l.setAttribute('y2', sy); dots[i].setAttribute('cx', sx); dots[i].setAttribute('cy', sy); });
  }
  const acts = [...document.querySelectorAll('.act')].map(e => [e, ...e.dataset.at.split(',').map(Number)]);
  function texts(p, i) { for (const [e, a, b, c, d] of acts) { const o = (a < 0 ? step(.5, 1.5, i) : step(a, b, p)) * (1 - step(c, d, p)); e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = `translateY(${(1 - o) * (p < (b + c) / 2 ? 26 : -26)}px)`; } }

  // ---------- запасной слой: те же движения средствами CSS ----------
  const flat = (() => {
    const box = $('flat'), mk = (src, h, par = box) => { const e = new Image(); e.alt = ''; e.dataset.src = src; e.h = h; par.append(e); return e; };
    const word = $('fword'), vid = [...box.querySelectorAll('video')], steak = mk('steak', 4.1), sk = [mk('sk1', 7.4), mk('sk2', 7.4), mk('sk3', 5.3)], dish = document.createElement('div'); dish.className = 'dish'; box.append(dish);
    const L = DISH.map(d => mk(d[0], d[1], dish)); let U = 1;
    const imgs = [steak, ...sk, ...L]; steak.src = '3d/steak.webp';
    const T = (e, o, pre = '') => { e.style.transform = `${pre}translate3d(${o.x * U}px,${-o.y * U}px,${(o.z || 0) * U}px) rotateX(${-(o.rx || 0)}rad) rotateY(${o.ry || 0}rad) rotateZ(${-(o.rz || 0)}rad) scale(${o.s ?? 1})`; };
    return { ready: steak.decode().catch(() => {}), vid, rest() { for (const e of imgs) e.src ||= `3d/${e.dataset.src}.webp`; },
      size() { U = H / 6.3; box.style.perspective = 10 * U + 'px'; for (const e of imgs) e.style.height = e.h * U + 'px'; },
      draw(S) {
        word.style.opacity = S.word.k; word.style.transform = `translateY(${-S.word.up * U * .8}px)`;
        T(steak, S.steak, 'translate(-50%,-50%) '); steak.style.opacity = S.steak.a; steak.style.visibility = S.out < .999 ? 'visible' : 'hidden';
        sk.forEach((e, n) => { e.style.visibility = S.sk[n].on ? 'visible' : 'hidden'; if (S.sk[n].on) T(e, S.sk[n], 'translate(-50%,-50%) '); });
        dish.style.visibility = S.dish.on ? 'visible' : 'hidden';
        if (S.dish.on) { const D = S.dish; dish.style.transform = `translate3d(${D.x * U}px,${-D.y * U}px,0) rotateX(${-D.rx}rad) scale3d(${D.s},${D.s},${D.s}) rotateZ(${-D.rz}rad)`; L.forEach((e, n) => { e.style.visibility = 'inherit'; T(e, D.L[n], 'translate(-50%,-50%) '); }); }
        vid[0].style.opacity = Math.min(1, S.fire.back); vid[1].style.opacity = Math.min(1, S.fire.front + S.fire.wipe * .8);
        tagsAt(S.tags, n => { const r = L[n].getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; });
      } };
  })();

  // ---------- цикл ----------
  let gl = null, cur = 0, on = true, raf = 0, last = 0, t0 = 0, burst = -9, sum = 0, cnt = 0, bad = 0, hold = false;
  const goal = () => clamp(-film.getBoundingClientRect().top / Math.max(1, film.offsetHeight - H * 2));
  // меню наезжает на закреплённую сцену: она темнеет и уходит в глубину
  let shade = -1; const under = () => { const k = clamp(1 - (film.getBoundingClientRect().bottom - H) / H); if (k !== shade) { shade = k; stage.style.setProperty('--cover', k); } };
  function render(p, t) { const i = t0 ? t - t0 : 0, k = (t - burst) / 1.5, b = k > 0 && k < 1 ? Math.sin(Math.PI * Math.sqrt(k)) * .9 : 0, S = pose(p, t, i, calm ? b * .5 : b); texts(p, i); gl ? (gl.draw(S), tagsAt(S.tags, gl.point)) : flat.draw(S); }
  function frame(now) {
    raf = 0; if (!on || document.hidden || hold) return; const ms = last ? now - last : 16, dt = Math.min(.05, ms / 1000); last = now;
    if (gl && ms < 1000) { sum += ms; if (++cnt === 40) { const a = sum / cnt; sum = cnt = 0; if (a > 26 && !gl.slower() && a > 70 && ++bad > 1) drop('слишком медленно'); } }
    cur += (goal() - cur) * (1 - Math.exp(-dt * 7)); ptr.x += (ptr.tx - ptr.x) * dt * 4; ptr.y += (ptr.ty - ptr.y) * dt * 4;
    under(); try { render(cur, now / 1000); } catch (e) { if (!gl) throw e; drop(e); } raf = requestAnimationFrame(frame);
  }
  const go = () => { if (!raf && on && !hold) { last = 0; raf = requestAnimationFrame(frame); } };
  const play = () => [...flat.vid, ...(gl?.videos || [])].forEach((v, i) => { if (i < 2 && gl) v.pause(); else v.play()?.catch(() => {}); });
  function drop(why) { console.warn('3D выключено, работает запасная анимация:', why); gl = null; document.body.classList.remove('gl'); document.body.classList.add('no3d'); flat.rest(); play(); }
  function size() { W = stage.clientWidth; H = stage.clientHeight; port = W / H < .9; vw = 6.3 * W / H; $('fword').classList.toggle('two', port); flat.size(); gl?.size(W, H);
    lift = clamp(4.5 - document.querySelector('.hero').offsetTop / (H / 6.3), .28, 1.15); } // на телефоне стейк поднимается, чтобы не лежать под заголовком

  size(); const ro = new ResizeObserver(() => { size(); if (hold) render(cur, 9); }); for (const e of [stage, document.querySelector('.hero')]) ro.observe(e);
  cur = goal(); play();
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, play, { passive: true, once: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { play(); go(); } else [...flat.vid, ...(gl?.videos || [])].forEach(v => v.pause()); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { play(); go(); } });
  const begin = () => { if (t0) return; t0 = performance.now() / 1000; document.body.classList.add('go'); go(); };
  Promise.race([flat.ready, new Promise(r => setTimeout(r, 2500))]).then(begin);
  // кнопка «Включить анимацию»: вступление играет заново, уже в полную силу
  const fx = $('fx'); fx.hidden = !Calm.reduce; fx.onclick = () => Calm.set(Calm.now, true);
  addEventListener('calm', () => { calm = Calm.now; ptr.tx = ptr.ty = 0; if (!calm) t0 = burst = performance.now() / 1000; play(); go(); });
  window.Film = { DISH, clamp, get size() { return [W, H]; }, draw(p, t = 9) { hold = true; t0 = -9; cur = p; under(); render(p, t); }, drop, get gl() { return !!gl; } };
  const flag = n => location.search.includes(n);
  (flag('flat') ? Promise.reject(new Error('выключено вручную')) : import(new URL('scene.js', document.baseURI).href).then(m => m.start(window.Film, flag('hold')))).then(g => {
    gl = g; g.lost = drop; g.size(W, H); if (!hold) burst = performance.now() / 1000; document.body.classList.add('gl'); play(); go();
  }).catch(drop);
  setTimeout(() => flat.rest(), 3500);
}
