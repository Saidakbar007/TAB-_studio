// Коробка: настоящая 3D-форма из картона, внутри фото пончиков и макарон с толщиной теста.
(() => {
  const sc = $('#scene3'), view = $('#boxView'); let box = CFG.boxes[1], fill = store.get('box', null) || ['d-raspb', 'd-mint', 'd-lemon'], open = 0, goal = 1, rx = 52, rz = -24, vx = 0, vz = 0, drag = null, u = 100, busy = false, seenOnce = false;
  const all = Object.values(CFG.flavors).flat(), F = id => all.find(f => f.id === id), max = () => box.cols * box.rows;
  fill = Array.isArray(fill) ? fill.filter(id => CFG.flavors.donut.some(f => f.id === id)).slice(0, 6) : [];
  const price = () => fill.reduce((a, id) => a + F(id).price, 0) * (1 - box.off / 100);
  function build() {
    const vw = view.clientWidth, vh = view.clientHeight, w = box.cols, h = box.rows; u = Math.min(vw / (w + 1.35), vh / (h + 2.35), 210); const pad = u * .12, W = w * u + pad * 2, H = h * u + pad * 2, D = u * (box.kind === 'mac' ? .55 : .46);
    sc.style.cssText = `--W:${W}px;--H:${H}px;--D:${D}px;--u:${u}px;--pad:${pad}px`;
    sc.innerHTML = `<i class="sh"></i><i class="f bot"></i><i class="f n"></i><i class="f s"></i><i class="f w"></i><i class="f e"></i><div class="in"></div><div class="lid"><i class="f top"><b>MURABBO</b></i><i class="f under"></i><i class="f lf"></i><i class="f ll"></i><i class="f lr"></i></div>`; items(-1); pose();
  }
  function items(fresh) {
    const t = box.kind === 'mac' ? 7 : 5, th = u * (box.kind === 'mac' ? .3 : .24);
    $('.in', sc).innerHTML = Array.from({ length: max() }, (_, i) => { const id = fill[i], x = i % box.cols, y = i / box.cols | 0; return `<div class="cell" style="left:${x * u + u * .06}px;top:${y * u + u * .06}px">${id ? `<div class="it${i === fresh ? ' new' : ''}" data-i="${i}">${Array.from({ length: t }, (_, k) => `<img src="img/${id}${k < t - 1 ? '-u' : ''}.webp" alt="" draggable="false" style="transform:translateZ(${(th * k / (t - 1)).toFixed(1)}px) scale(${k < t - 1 ? (.93 + .05 * Math.sin(Math.PI * (k + 1) / t)).toFixed(3) : 1})">`).join('')}</div>` : ''}</div>` }).join('');
  }
  function pose() { sc.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`; const l = $('.lid', sc); if (l) l.style.transform = `rotateX(${(open * 118).toFixed(2)}deg)` }
  function ui() {
    $('#boxKinds').innerHTML = CFG.boxes.map(b => `<button type="button" data-b="${b.id}" aria-pressed="${b === box}">${L(b.name)}${b.off ? `, −${b.off}%` : ''}</button>`).join('');
    $('#flav').innerHTML = CFG.flavors[box.kind].map(f => { const n = fill.filter(x => x === f.id).length; return `<div class="fl"><button type="button" data-f="${f.id}" ${fill.length >= max() ? 'aria-disabled="true"' : ''}><img src="img/${f.id}.webp" alt=""><span>${L(f.name)}</span><small>${money(f.price)}</small></button>${n ? `<button type="button" class="less" data-less="${f.id}" aria-label="${T('box.del')}: ${esc(L(f.name))}">−${n > 1 ? '' : ''}</button><b class="cnt">${n}</b>` : ''}</div>` }).join('');
    const left = max() - fill.length; $('#boxCount').textContent = T('box.count', { a: fill.length, b: max() }); $('#boxPrice').textContent = money(price()); const b = $('#boxAdd'); b.textContent = left ? T('box.more', { n: left }) : T('add'); b.disabled = !!left; store.set('box', box.kind === 'donut' ? fill : null);
  }
  const put = id => { if (fill.length >= max() || busy) return false; fill.push(id); goal = 1; items(fill.length - 1); ui(); return true };
  $('#boxKinds').onclick = e => { const b = e.target.closest('[data-b]'); if (!b || busy) return; const n = CFG.boxes.find(x => x.id === b.dataset.b); if (n === box) return; fill = n.kind === box.kind ? fill.slice(0, n.cols * n.rows) : []; box = n; open = calm ? 1 : .25; goal = 1; build(); ui(); $(`[data-b=${n.id}]`).focus() };
  $('#flav').onclick = e => { const f = e.target.closest('[data-f]'), l = e.target.closest('[data-less]'); if (busy) return; if (f) { put(f.dataset.f); $(`[data-f="${f.dataset.f}"]`)?.focus({ preventScroll: true }) } if (l) { fill.splice(fill.lastIndexOf(l.dataset.less), 1); items(-1); ui(); ($(`[data-less="${l.dataset.less}"]`) || $(`[data-f="${l.dataset.less}"]`)).focus({ preventScroll: true }) } };
  $('#boxMix').onclick = async () => { if (busy) return; if (fill.length >= max()) { fill = []; items(-1) } const list = CFG.flavors[box.kind]; let k = Math.random() * list.length | 0; while (put(list[k++ % list.length].id)) if (!calm) await new Promise(r => setTimeout(r, 130)) };
  $('#boxAdd').onclick = async () => {
    if (busy || fill.length < max()) return; busy = true; goal = 0; const cnt = {}; fill.forEach(id => cnt[id] = (cnt[id] || 0) + 1); const note = [0, 1].map(l => Object.entries(cnt).map(([id, n]) => F(id).name[l] + (n > 1 ? ' × ' + n : '')).join(', '));
    Cart.add({ key: 'box-' + box.id + JSON.stringify(cnt), img: fill[0], name: [0, 1].map(l => `${TXT['box.name'][l]}: ${box.name[l]}`), note, price: price() });
    await new Promise(r => setTimeout(r, calm ? 200 : 1900)); fill = []; busy = false; goal = 1; items(-1); ui();
  };
  view.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, rz, rx, e.pointerType === 'touch']; view.setPointerCapture(e.pointerId) });
  view.addEventListener('pointermove', e => { if (!drag) return; rz = drag[2] - (e.clientX - drag[0]) * .35; if (!drag[4]) rx = clamp(drag[3] - (e.clientY - drag[1]) * .25, 25, 68); vz = 0 });
  for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => drag = null);
  part(view, (dt, now) => {
    const r = view.getBoundingClientRect(), near = r.top < innerHeight * .72; if (near) seenOnce = true;
    open = lerp(open, seenOnce ? goal : 0, 1 - Math.exp(-dt * (calm ? 30 : 3.6)));
    if (!drag) { rz = lerp(rz, -20 + (calm ? 0 : Math.sin(now * .5) * 9 + clamp((r.top + r.height / 2) / innerHeight - .5, -1, 1) * 26), 1 - Math.exp(-dt * 1.6)); rx = lerp(rx, 50, 1 - Math.exp(-dt * 1.2)) } pose();
  });
  new ResizeObserver(build).observe(view); onLang.push(ui);
})();
