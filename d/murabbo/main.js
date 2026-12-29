// Сборка: навигация, стекающая глазурь между разделами, часы выпечки, зал в объёме, переключатель движения.
(() => {
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'), l = e.target.closest('[data-lang]'); if (g) { e.preventDefault(); goSection(g.dataset.go) } if (l) setLang(l.dataset.lang === 'uz' ? 1 : 0) });

  // Меню на телефоне и планшете: те же разделы крупно
  const nav = $('#nav');
  const navIn = () => {
    $('#navOpen').setAttribute('aria-label', T('nav.open'));
    const links = $$('header nav a').map(a => `<a href="${a.getAttribute('href')}" data-go="${a.dataset.go}">${a.textContent}</a>`).join('');
    const langs = ['ru', 'uz'].map((l, i) => `<button type="button" data-lang="${l}" aria-pressed="${i === lang}">${l.toUpperCase()}</button>`).join('');
    nav.innerHTML = `<button type="button" class="x" data-x aria-label="${T('close')}"></button>${links}<div class="lang" role="group">${langs}</div>`;
  };
  $('#navOpen').onclick = () => { navIn(); nav.showModal() }; onLang.push(navIn);
  nav.addEventListener('click', e => { if (e.target === nav || e.target.closest('[data-x],[data-go]')) nav.close() });

  // Глазурь: край раздела стекает на следующий, длина капель зависит от прокрутки.
  const drops = $$('.drip').map((s, k) => {
    const n = 9, r = i => { const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }, p = $('path', s), a = Array.from({ length: n }, (_, i) => ({ w: .7 + r(i) * .7, l: .25 + r(i + 20) * .75, d: r(i + 40) })), sum = a.reduce((x, y) => x + y.w, 0); let was = -1;
    s.setAttribute('viewBox', '0 0 1000 100');
    part(s.parentElement, () => {
      const t = calm ? 1 : clamp((innerHeight - s.parentElement.getBoundingClientRect().top) / (innerHeight * .9)); if (Math.abs(t - was) < .002) return; was = t; let x = 0, d = 'M0,0';
      for (const o of a) { const w = o.w / sum * 1000, e = ease(clamp(t * 1.5 - o.d * .5)), y = 10 + e * 88 * o.l, q = w * .5; d += ` C${x + w * .1},${12 + e * 4} ${x + w * .18},${y} ${x + q},${y} C${x + w * .82},${y} ${x + w * .9},${12 + e * 4} ${x + w},8`; x += w }
      p.setAttribute('d', d + ' L1000,0 Z');
    }); return s;
  });

  // Часы выпечки по ташкентскому времени
  function oven() {
    const s = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit' }), [h, m] = s.split(':').map(Number), now = h + m / 60, a = CFG.open, b = CFG.close, X = t => ((t - a) / (b - a) * 100).toFixed(2);
    $('#oven').innerHTML = CFG.oven.map(o => `<div class="or"><span>${L(o.name)}</span><div class="ot">${o.at.map(t => `<i style="left:${X(t)}%;width:${(o.len / (b - a) * 100).toFixed(2)}%;background:${o.c}">${t}:00</i>`).join('')}${now >= a && now <= b ? `<u style="left:${X(now)}%"></u>` : ''}</div></div>`).join('');
    const hot = CFG.oven.filter(o => o.at.some(t => now >= t && now < t + o.len)).map(o => L(o.name).toLowerCase()), nx = CFG.oven.flatMap(o => o.at.map(t => [t, L(o.name).toLowerCase()])).filter(q => q[0] > now).sort((p, q) => p[0] - q[0])[0];
    $('#ovenNow').textContent = now < a || now >= b ? T('oven.closed', { t: s }) : hot.length ? T('oven.now', { x: hot.join(', '), t: s }) : nx ? T('oven.next', { x: nx[1], h: nx[0], t: s }) : T('oven.closed', { t: s });
  }
  onLang.push(oven); setInterval(oven, 30000);

  // Зал: одно фото и карта глубины, камера чуть обходит кресла
  const room = $('#room'), cv = $('#roomGl'); let gl = null, md = null, tx = 0, x = 0;
  new IntersectionObserver(async (e, o) => {
    if (!e.some(a => a.isIntersecting)) return; o.disconnect(); if (/[?&]nogl/.test(location.search)) return;
    try { const [c, n] = await Promise.all([loadImg('img/room.webp'), loadImg('img/room-n.webp')]); gl = GLX.make(cv); if (!gl) return; md = gl.add(c, n); cv.addEventListener('fallback', () => { gl = null; cv.hidden = true }) } catch { gl = null }
  }, { rootMargin: '60%' }).observe(room);
  room.addEventListener('pointermove', e => { const r = room.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1 });
  part(room, (dt, now) => {
    const r = room.getBoundingClientRect(), p = clamp((r.top + r.height / 2) / innerHeight, -.2, 1.2) - .5; x = lerp(x, tx, 1 - Math.exp(-dt * 4));
    if (!gl || !md) { $('img', room).style.transform = calm ? '' : `scale(1.12) translateY(${(p * -5).toFixed(2)}%)`; return }
    gl.size(2); gl.clear(); const t = calm ? 0 : 1; gl.draw(md, { x: gl.w / 2, y: gl.h / 2, s: Math.max(gl.h, gl.w / md.ar) * 1.24, rx: p * -.16 * t, ry: (x * .1 + Math.sin(now * .4) * .05) * t, rz: 0, a: 1, d: .3 });
  });

  // Кнопка движения видна тем, у кого анимация выключена в системе или на сайте
  const mb = $('#motion'), mt = () => { mb.hidden = !(sysCalm || calm); mb.textContent = T(calm ? 'm.on' : 'm.off'); document.documentElement.classList.toggle('calm', calm) };
  mb.onclick = () => { calm = !calm; store.set('calm', calm); mt() }; onLang.push(mt);

  $('#credits').textContent = `Pexels. ${CFG.photos}. Video: ${CFG.videos}.`;
  setLang(lang); requestAnimationFrame(frame);
  const h = location.hash.slice(1); if (h && document.getElementById(h) && h !== 'hero') addEventListener('load', () => setTimeout(() => goSection(h), 60));
  if (!('scrollRestoration' in history)) return; if (!h) history.scrollRestoration = 'auto';
})();
