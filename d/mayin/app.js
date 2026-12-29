// Общий цикл, плавные переходы к разделам, язык.
{
  const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  window.SNAP = false; window.STILL = false; try { STILL = localStorage.getItem('mayin-still') === '1'; } catch (e) {}
  let raf = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, pp = 0;
  const place = $('#place'), mirror = $('.mirror'), mimg = $('.mirror img'), before = $('.before'), info = $('.info'), curtain = $('#curtain');

  function placeFrame(dt) {
    const H = place.firstElementChild.clientHeight, W = innerWidth, r = place.getBoundingClientRect(); if (r.top > H * 1.1 || r.bottom < -50) { if (SNAP) pp = clamp(-r.top / (r.height - H), -1, 1); return false; }
    const goal = clamp(-r.top / (r.height - H), -1, 1); pp = SNAP || STILL ? goal : pp + (goal - pp) * (1 - Math.exp(-dt * 9)); const busy = Math.abs(goal - pp) > 3e-4; if (!busy) pp = goal;
    const t = STILL ? 1 : sm(.06, .62, pp), v = Math.min(W, H) * (W < H ? 1.35 : 1), g = t * t * .4 + t * .6, a = v * .2 + (W * .78 - v * .2) * g, b = v * .3 + (H * .86 - v * .3) * g, cy = H * (.57 - .07 * g);
    mirror.style.clipPath = t >= .999 ? 'none' : `ellipse(${a}px ${b}px at 50% ${cy}px)`;
    // в начале овал совпадает с настоящим зеркалом на фото, потом камера отъезжает на весь зал
    const iw = Math.max(W, H * 1.533), ih = iw / 1.533, s0 = Math.max(v * .3 / (ih * .3), v * .2 / (iw * .115)), s = s0 + (1 - s0) * g, mx = iw * .119, my = ih * .34;
    const x0 = W / 2 - mx * s0, y0 = H * .57 - my * s0, x1 = (W - iw) * .1, y1 = (H - ih) / 2; mimg.style.width = iw + 'px'; mimg.style.height = ih + 'px';
    mimg.style.transform = `translate3d(${Math.min(x0 + (x1 - x0) * g, Math.max(0, W / 2 - a))}px,${Math.min(y0 + (y1 - y0) * g, Math.max(0, cy - b))}px,0) scale(${s})`;
    before.style.opacity = 1 - sm(.12, .34, pp); before.style.transform = `translateY(${-sm(.05, .4, pp) * 60}px)`;
    const q = STILL ? 1 : sm(.6, .8, pp); info.style.opacity = q; info.style.transform = `translateY(${(1 - q) * 90}px)`; info.style.visibility = q ? '' : 'hidden'; return busy;
  }
  function loop(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = false;
    px += (tx - px) * (1 - Math.exp(-dt * 5)); py += (ty - py) * (1 - Math.exp(-dt * 5)); if (Math.abs(tx - px) + Math.abs(ty - py) > .002) busy = true;
    Film.point(px, py); Journal.point(px, py);
    for (const f of [Film.frame, Journal.frame, placeFrame]) try { if (f(dt)) busy = true; } catch (e) { console.error(e); }
    SNAP = false; if (busy) kick(); else last = 0;
  }
  window.kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', kick, { passive: true });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches)
    addEventListener('pointermove', e => { if (STILL) { tx = ty = 0; return; } tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });

  // плавная прокрутка; любое касание или колесо сразу отдаёт управление человеку
  let glide = 0, moving = false; const stop = () => { cancelAnimationFrame(glide); glide = 0; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, stop, { passive: true }));
  window.scrollGlide = y => {
    stop(); y = clamp(y, 0, document.documentElement.scrollHeight - innerHeight); const a = scrollY, d = y - a; if (Math.abs(d) < 2) return; if (STILL) return scrollTo(0, y);
    const T0 = clamp(500 + Math.abs(d) / innerHeight * 420, 600, 1700), t0 = performance.now();
    const step = t => { const k = clamp((t - t0) / T0), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, a + d * e); glide = k < 1 ? requestAnimationFrame(step) : 0; }; glide = requestAnimationFrame(step);
  };
  // прокрутка остановилась посреди перелистывания: мягко доводим страницу до ближайшего разворота
  let idle = 0, held = false, y0 = scrollY, dir = 1;
  const settle = () => { if (glide || held || moving || STILL) return; const y = Journal.rest(dir) ?? Film.rest(dir); if (y != null) scrollGlide(y); }, arm = () => { clearTimeout(idle); idle = setTimeout(settle, 220); };
  addEventListener('scroll', () => { if (scrollY !== y0) dir = Math.sign(scrollY - y0); y0 = scrollY; arm(); }, { passive: true });
  addEventListener('touchstart', () => { held = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(n => addEventListener(n, e => { held = e.touches.length > 0; arm(); }, { passive: true }));
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') held = true; }, { passive: true }); addEventListener('pointerup', () => { held = false; arm(); }, { passive: true });

  const targets = { top: () => 0, color: () => Film.target(), journal: () => Journal.target(), place: () => place.offsetTop + (place.offsetHeight - innerHeight) * .88, book: () => $('#book').offsetTop };
  window.goTo = async id => {
    const f = targets[id]; if (!f) return; const y = f();
    if (STILL || Math.abs(y - scrollY) < innerHeight * 3.2 || !curtain.animate) return scrollGlide(y);
    if (moving) return; moving = true; stop(); curtain.style.visibility = 'visible';                       // далёкий раздел: красная страница закрывает экран и открывает уже нужное место
    const o = { duration: 520, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }, done = a => Promise.race([a.finished, new Promise(r => setTimeout(r, 900))]);
    const a1 = curtain.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], o); await done(a1);
    scrollTo(0, f()); SNAP = true; kick(); await new Promise(r => setTimeout(r, 160)); scrollTo(0, f()); SNAP = true; kick();
    const a2 = curtain.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { ...o, duration: 640 }); await done(a2); curtain.style.visibility = ''; a1.cancel(); a2.cancel(); moving = false;
  };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); menu(false); goTo(a.hash.slice(1)); });

  // меню на телефоне
  const burger = $('#burger'), mbox = $('#menu');
  function menu(on) { if (on === mbox.classList.contains('open')) return; mbox.classList.toggle('open', on); mbox.inert = !on; burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', T(on ? 'close' : 'menu')); if (on) stop(); }
  burger.onclick = () => menu(!mbox.classList.contains('open')); addEventListener('keydown', e => { if (e.key === 'Escape' && mbox.classList.contains('open')) { menu(false); burger.focus(); } });
  addEventListener('resize', () => innerWidth > 860 && menu(false));
  const still = () => { document.documentElement.classList.toggle('still', STILL); document.querySelectorAll('.motion').forEach(b => b.textContent = T(STILL ? 'motionOn' : 'motionOff')); };
  document.querySelectorAll('.motion').forEach(b => b.onclick = () => { STILL = !STILL; try { localStorage.setItem('mayin-still', STILL ? '1' : '0'); } catch (e) {} still(); kick(); });

  // язык
  const ru = {}; document.querySelectorAll('[data-t]').forEach(e => ru[e.dataset.t] = e.textContent);
  function lang(l) {
    LANG = l; document.documentElement.lang = l; document.querySelectorAll('[data-t]').forEach(e => e.textContent = l === 'ru' ? ru[e.dataset.t] : UZ[e.dataset.t] || ru[e.dataset.t]);
    $('#lang').textContent = l === 'ru' ? 'UZ' : 'RU'; $('#lang').setAttribute('aria-label', l === 'ru' ? 'O‘zbekcha' : 'Русский'); $('#addr').textContent = L(CFG.address); $('#tel').textContent = CFG.phone; $('#tel').href = 'tel:' + CFG.phone.replace(/\s/g, ''); $('#fcont').textContent = L(CFG.address) + ', ' + CFG.phone.replace(/ /g, '\u00a0');
    try { localStorage.setItem('mayin-lang', l); } catch (e) {} burger.setAttribute('aria-label', T(mbox.classList.contains('open') ? 'close' : 'menu')); $('#mcont').textContent = $('#fcont').textContent; still(); Booking.lang(); Film.lang(); Journal.lang(); kick();
  }
  $('#lang').onclick = () => lang(LANG === 'ru' ? 'uz' : 'ru');

  let w0 = 0, h0 = 0; const size = () => { const h = $('.film .stage').clientHeight; if (innerWidth === w0 && h === h0) return; w0 = innerWidth; h0 = h; Film.size(); Journal.size(); Booking.size(); kick(); };
  new ResizeObserver(size).observe($('.film .stage')); addEventListener('resize', size);
  let l0 = 'ru'; try { l0 = localStorage.getItem('mayin-lang') || 'ru'; } catch (e) {}
  size(); lang(l0 === 'uz' ? 'uz' : 'ru'); Film.load(); kick();
  document.fonts?.ready.then(() => { w0 = 0; size(); });
  const secs = ['color', 'journal', 'place'], io = () => { const y = scrollY + innerHeight * .5, j = $('#journal').offsetTop, p = place.offsetTop, b = $('#book').offsetTop, n = y >= b ? '' : y >= p ? 'place' : y >= j + innerHeight * .5 ? 'journal' : y >= innerHeight * 2 ? 'color' : ''; document.body.classList.toggle('infilm', y < j + innerHeight * .4); secs.forEach(s => $(`nav a[href="#${s}"]`).classList.toggle('on', s === n)); };
  addEventListener('scroll', io, { passive: true }); io();
  if (targets[location.hash.slice(1)]) { const f = targets[location.hash.slice(1)]; requestAnimationFrame(() => { scrollTo(0, f()); SNAP = true; kick(); }); }
}
