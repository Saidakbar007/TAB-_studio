// Торт: надпись, цвет крема и вес сразу видны на фото и в цене.
const CAKE_TOP = [565, 372, 1, .84, -4];   // центр верхушки на фото, сжатие и поворот
(() => {
  const C = CFG.cake; let col = 0, fil = 0, own = false; const inp = $('#cakeText'), g = $('#cakeG8'), d = $('#cakeDate'), G = $('#cakeG');
  const day = n => { const x = new Date(Date.now() + n * 864e5), z = v => String(v).padStart(2, '0'); return `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}` };
  d.min = day(2); d.value = day(3); d.max = day(90);
  const kg = () => Math.max(1, Math.round(g.value * C.kgPerGuest * 2) / 2), price = () => kg() * (C.perKg + C.fills[fil].add);
  function lines(s) { const w = s.trim().replace(/(\d) +(?=\S)/g, '$1\u00a0').split(/ +/), out = ['']; for (const x of w) { const k = out.length - 1; (out[k] + ' ' + x).trim().length > 12 && out[k] ? out.push(x) : out[k] = (out[k] + ' ' + x).trim() } return out.slice(0, 4) }
  // Верх торта на фото виден сверху и чуть сбоку: надпись сжата и повёрнута так же, как сам торт.
  function word() {
    G.replaceChildren(); const ls = lines(inp.value), n = ls.length, fs = Math.min(128, 330 / n * 1.0); const [x, y, sx, sy, r] = CAKE_TOP;
    G.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`);
    ls.forEach((t, i) => { for (const c of ['a', 'b']) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.textContent = t; e.setAttribute('class', c); e.setAttribute('text-anchor', 'middle'); e.setAttribute('font-size', fs); e.setAttribute('y', (i - (n - 1) / 2) * fs * .98 + fs * .32 + (c === 'a' ? 5 : 0)); G.append(e); if (c === 'a') continue; } });
    const w = Math.max(...$$('text', G).map(t => t.getComputedTextLength?.() || 0)); if (w > 560) $$('text', G).forEach(t => { t.setAttribute('font-size', fs * 560 / w) });
  }
  function draw() {
    $('#cakeCols').innerHTML = C.colors.map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${i === col}"><i style="background:${c.c}"></i>${L(c.name)}</button>`).join('');
    $('#cakeFill').innerHTML = C.fills.map((c, i) => `<button type="button" data-l="${i}" aria-pressed="${i === fil}">${L(c.name)}</button>`).join(''); sums();
  }
  function sums() { $('#cakeGn').textContent = g.value; $('#cakeKg').textContent = T('cake.kg', { n: String(kg()).replace('.', ',') }); $('#cakePrice').textContent = money(price()); $('#tint').style.backgroundColor = C.colors[col].c; g.style.setProperty('--v', (g.value - g.min) / (g.max - g.min) * 100 + '%') }
  $('#cakeForm').addEventListener('click', e => { const c = e.target.closest('[data-c]'), l = e.target.closest('[data-l]'); if (c) { col = +c.dataset.c; draw(); $(`[data-c="${col}"]`).focus(); if (!calm) $('#cakePic').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04) rotate(1.5deg)' }, { transform: 'none' }], { duration: 450, easing: 'ease-out' }) } if (l) { fil = +l.dataset.l; draw(); $(`[data-l="${fil}"]`).focus() } });
  g.oninput = sums; inp.oninput = () => { own = true; word() };
  $('#cakeForm').onsubmit = e => { e.preventDefault(); const f = C.fills[fil], c = C.colors[col], dt = d.value.split('-').reverse().join('.'); Cart.add({ key: 'cake-' + Date.now(), img: 'cake-s', name: TXT['cake.name'], note: [0, 1].map(l => `«${inp.value.trim()}», ${f.name[l]}, ${l ? 'krem' : 'крем'}: ${c.name[l].toLowerCase()}, ${String(kg()).replace('.', ',')} ${l ? 'kg' : 'кг'}, ${dt}`), price: price() }) };
  onLang.push(() => { if (!own) inp.value = L(TXT['cake.def']); draw(); word() }); document.fonts?.load('40px Pacifico', 'Сж').then(word).catch(() => { });
})();
