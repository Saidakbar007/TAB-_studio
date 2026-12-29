// Настоящая съёмка кофе: прокрутка листает кадры. Фон вырезан, поэтому стакан стоит прямо на цвете.
(() => {
  const N = 63, sec = $('#coffee'), cv = $('#cof'), x = cv.getContext('2d'), fr = []; let cur = 0, shown = -1, H = 1, started = false;
  const order = [0, N - 1]; for (const s of [8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!order.includes(i)) order.push(i);
  Pack.add('img/cof.webp', order);
  async function load() {
    if (started) return; started = true; let k = 0;
    const work = async () => { while (k < order.length) { const i = order[k++]; try { const b = await Pack.blob(i); fr[i] = self.createImageBitmap ? await createImageBitmap(b) : await new Promise((o, n) => { const m = new Image(); m.onload = () => o(m); m.onerror = n; m.src = URL.createObjectURL(b) }); shown = -1 } catch { } } };
    for (let j = 0; j < 4; j++) work();
  }
  new IntersectionObserver((e, o) => { if (e.some(a => a.isIntersecting)) { load(); o.disconnect() } }, { rootMargin: '150% 0px' }).observe(sec); setTimeout(load, 5000);
  const text = () => { $('#cofSteps').innerHTML = CFG.coffee.steps.map(s => `<li>${esc(L(s))}</li>`).join(''); const m = CFG.menu.find(m => m.id === CFG.coffee.id); $('#cofBuy').textContent = `${T('add')}, ${money(m.price)}`; shown = -1 };
  onLang.push(text);
  $('#cofBuy').onclick = () => { const m = CFG.menu.find(m => m.id === CFG.coffee.id); Cart.add({ key: m.id, img: m.img, name: m.name, price: m.price }) };
  part(sec, dt => {
    const r = sec.getBoundingClientRect(), run = r.height - innerHeight, p = clamp(-r.top / run), pin = clamp(1 - r.top / innerHeight);
    cur += (p * (N - 1) - cur) * (1 - Math.exp(-dt * 9));
    let i = Math.round(cur); if (!fr[i]) { let d = 1; while (d < N && !fr[i - d] && !fr[i + d]) d++; i = fr[i - d] ? i - d : fr[i + d] ? i + d : -1 }
    cv.style.transform = calm ? 'none' : `translate3d(0,${((1 - ease(pin)) * 18).toFixed(2)}%,0) rotate(${((1 - ease(pin)) * -7 + (p - .5) * 2).toFixed(2)}deg)`;
    if (i >= 0 && i !== shown) { const f = fr[i]; if (cv.width !== f.width) { cv.width = f.width; cv.height = f.height } x.clearRect(0, 0, cv.width, cv.height); x.drawImage(f, 0, 0); shown = i }
    $$('#cofSteps li').forEach((l, k) => l.classList.toggle('on', p >= k * .33 - .02));
    sec.style.setProperty('--p', p.toFixed(4));
  });
})();
