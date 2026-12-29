// Общие мелочи: язык, деньги, движение, прокрутка к разделу.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('murabbo.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('murabbo.' + k, JSON.stringify(v)) } catch { } } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let lang = store.get('lang', 'ru') === 'uz' ? 1 : 0;
const L = a => a[lang].replace(/ʻ/g, '‘');               // в плакатном шрифте нет знака ʻ, рисуем его похожим ‘
const T = (k, o = {}) => L(TXT[k]).replace(/\{(\w)\}/g, (_, n) => o[n]);
const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0' + T('sum');
const onLang = [];                                         // функции, которые перерисовывают текст
function setLang(n) {
  lang = n; store.set('lang', n ? 'uz' : 'ru'); document.documentElement.lang = n ? 'uz' : 'ru';
  $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === (n ? 'uz' : 'ru')));
  onLang.forEach(f => f());
}

// Движение: если в системе выключены эффекты, начинаем спокойно, но человек может включить всё кнопкой.
const sysCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let calm = store.get('calm', sysCalm);

// Один общий цикл кадров. Каждая часть сама говорит, видна ли она.
const parts = [];
let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  for (const p of parts) if (p.on) p.tick(dt, now / 1000);
  requestAnimationFrame(frame);
}
function part(el, tick) {
  const p = { on: false, tick, el };
  new IntersectionObserver(e => { p.on = e[e.length - 1].isIntersecting }, { rootMargin: '80px' }).observe(el);
  parts.push(p); return p;
}

// Плавная прокрутка точно к цели. Цель пересчитывается каждый кадр, свайп или колесо сразу отменяют.
let goId = 0;
const stopGo = () => { goId++ };
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, stopGo, { passive: true, capture: true }));
function goTo(target, done) {
  const id = ++goId, from = scrollY, y = typeof target === 'function' ? target : () => target.getBoundingClientRect().top + scrollY;
  const far = Math.abs(y() - from); if (far < 2) { done?.(); return }
  const T0 = performance.now(), dur = calm ? 1 : clamp(500 + far * .16, 650, 1500);
  (function step() {
    if (id !== goId) return;
    const t = clamp((performance.now() - T0) / dur), e = t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
    scrollTo({ top: Math.round(lerp(from, y(), e)), behavior: 'instant' });
    if (t < 1) requestAnimationFrame(step); else done?.();
  })();
}
// К закреплённым экранам едем к их началу, к остальным так, чтобы заголовок встал сразу под шапкой.
// «Адрес» ведёт к самому адресу, а не к расписанию печи над ним: на телефоне к заголовку, на компьютере к ряду с фото зала.
const landing = e => { if (e.querySelector('.stage')) return e.getBoundingClientRect().top + scrollY; const y = Math.min(...[...e.children].filter(c => !c.matches(innerWidth < 760 || innerWidth / innerHeight < .8 ? '.drip,.oven,.room' : '.drip,.oven')).map(c => c.getBoundingClientRect().top)); return Math.min(y + scrollY - 96, document.documentElement.scrollHeight - innerHeight) };
const goSection = id => { const e = document.getElementById(id); if (e) goTo(id === 'hero' ? () => 0 : () => landing(e), () => { try { history.replaceState(null, '', '#' + id) } catch { } }) };

// Картинка через fetch и blob: только так её можно отдать в WebGL внутри песочницы.
const imgs = {};
const loadImg = u => imgs[u] ??= fetch(u).then(r => { if (!r.ok) throw Error(u); return r.blob() }).then(b => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b) }));

let toastT;
function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200) }
