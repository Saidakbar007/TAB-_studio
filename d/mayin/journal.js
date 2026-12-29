// Журнал: страницы гнутся по полоскам через CSS 3D. На узком экране он листается снизу вверх, как настенный календарь.
window.Journal = (() => {
  const $ = s => document.querySelector(s), sec = $('#journal'), stage = $('#journal .stage'), scene = $('.scene'), book = $('#book3d'), tabs = $('#tabs'), head = $('.jhead'), nav = $('.jnav');
  const S = 8, LEAD = .7, FLIP = .66, G = CFG.groups, K = G.length, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  let vert = false, PW = 0, PH = 0, x = -9, cur = -1, strips = [], left, right, bend, mx = 0, my = 0, H = 0, shown = -2;
  const photo = n => `<img src="img/${n}.webp" alt="" draggable="false">`;
  const list = g => `<h3>${L(g)}</h3>` + g.items.map(i => `<button type="button" data-s="${i.id}" class="${Booking.has(i.id) ? 'on' : ''}"><span>${L(i)}<small>${dur(i.min)}</small></span><span class="pr">${money(i.price)}</span></button>`).join('');
  // листы: [лицо, оборот]; последняя страница лежит неподвижно
  const face = (cls, html) => `<div class="face ${cls}">${html}</div>`;
  const front = i => i === 0 ? face('cover', photo('cover') + `<b>Mayin</b><p>${T('cover')}</p>`) : face('list', list(G[i - 1]));
  const back = i => face('ph', photo(G[i].id));

  function build() {
    book.innerHTML = '<div class="under ul"></div><div class="under"></div>' + `<div class="pg l"></div><div class="pg r"></div><div class="bend" inert aria-hidden="true"></div>`;
    left = book.children[2]; right = book.children[3]; bend = book.children[4]; strips = []; let host = bend; const w = PW / S, h = PH / S;
    for (let k = 0; k < S; k++) {
      const e = document.createElement('div'); e.className = 'strip';
      e.style.cssText = vert ? `width:${PW}px;height:${h}px;top:${k ? h : 0}px;transform-origin:50% 0` : `width:${w}px;height:${PH}px;left:${k ? w : 0}px;transform-origin:0 50%`;
      e.innerHTML = '<div class="sl f"></div><div class="sl b"></div>'; host.append(e); host = e; strips.push(e);
    }
    cur = -1; shown = -2;
  }
  function fill(i) {                                  // i: лист, который сейчас переворачивается
    if (i === cur) return; cur = i; const w = PW / S, h = PH / S, F = front(i), B = back(i);
    strips.forEach((e, k) => {
      const [f, b] = e.children; f.innerHTML = F + '<u></u>'; b.innerHTML = B + '<u></u>';
      f.firstChild.style.cssText = vert ? `left:0;top:${-k * h}px` : `top:0;left:${-k * w}px`;
      b.firstChild.style.cssText = vert ? `left:0;top:${-(PH - (k + 1) * h)}px` : `top:0;left:${-(PW - (k + 1) * w)}px`;
    });
  }
  function size() {
    H = stage.clientHeight; const W = stage.clientWidth, v = W / H < 1.05; vert = v; stage.classList.toggle('vert', v); stage.classList.toggle('tiny', v && H < 830); const bw = scene.clientWidth, bh = scene.clientHeight;
    if (v) { PW = Math.min(bw - 32, 560); PH = Math.floor((bh - 26) / 2); PH = Math.min(PH, PW * 1.05); }
    else { PH = Math.min(bh - 34, 760); PW = Math.min(PH * .78, (bw - 80) / 2); PH = Math.min(PH, PW * 1.36); }
    PW = Math.round(PW / S) * S; PH = Math.round(PH / S) * S; stage.style.setProperty('--W', PW + 'px'); stage.style.setProperty('--H', PH + 'px'); build();
  }
  const unit = () => (sec.offsetHeight - H) / (LEAD + K);
  const at = k => k <= 0 ? .35 : LEAD + (k - 1) + FLIP + .16;      // где журнал лежит раскрытым на развороте k
  const hexs = ['#ffffff', ...G.map(g => g.bg)], rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));

  function frame(dt) {
    const r = sec.getBoundingClientRect(); if (r.top > H * 1.1 || r.bottom < -H * .3) { if (SNAP) x = -r.top / unit(); return false; }
    const goal = -r.top / unit(); if (x < -5 || SNAP || STILL) x = goal; x += (goal - x) * (1 - Math.exp(-dt * 9)); const busy = Math.abs(goal - x) > 4e-4; if (!busy) x = goal;
    const y = clamp(x - LEAD, 0, K), k = Math.min(K - 1, Math.floor(y)), f = y >= K ? 1 : clamp((y - k) / FLIP), pr = STILL ? Math.round(f) : f * f * (3 - 2 * f), open = k + pr;
    fill(k);
    const turning = pr > .001 && pr < .999, li = pr >= .999 ? k : k - 1, ri = pr <= .001 ? k : k + 1;
    const state = li + ':' + ri; if (state !== shown) { shown = state; left.innerHTML = li >= 0 ? back(li) : ''; right.innerHTML = front(ri); left.style.visibility = li >= 0 ? '' : 'hidden'; }
    bend.style.visibility = turning ? '' : 'hidden';
    if (turning) {
      const s = Math.sin(Math.PI * pr), curl = 62 * s, base = 180 * pr + curl * .55, d = curl * 1.15 / (S - 1); let a = base, p0 = 0; const dir = vert ? 180 : 90, bdir = vert ? 0 : 270, col = (o, q) => `rgba(42,12,24,${(o * q).toFixed(3)})`;
      strips.forEach((e, i) => {
        const rot = i ? -d : base; if (i) a -= d; e.style.transform = vert ? `rotateX(${rot}deg)` : `rotateY(${-rot}deg)`;
        const sh = Math.sin(clamp(a, 0, 180) * Math.PI / 180); e.children[0].lastChild.style.background = `linear-gradient(${dir}deg,${col(p0, .34)},${col(sh, .34)})`; e.children[1].lastChild.style.background = `linear-gradient(${bdir}deg,${col(p0, .24)},${col(sh, .24)})`; p0 = sh;
      });
    }
    const o = sm(k === 0 ? pr : 1), t = 1 - sm((x + .75) / (.75 + LEAD * .8)), sh = -(1 - o) * 50;
    book.style.transform = `translateY(${t * 10}vh) rotateX(${t * 58 + (vert ? 0 : 5) - my * 3}deg) rotateZ(${-t * 26}deg) rotateY(${mx * 5}deg) scale(${1 - t * .12}) ` + (vert ? `translateY(${sh / 2}%)` : `translateX(${sh / 2}%)`);
    book.firstChild.style.opacity = k ? 1 : clamp((pr - .93) / .06); const seen = sm((x + .42) / .34); head.style.opacity = nav.style.opacity = seen;
    const c0 = rgb(hexs[Math.floor(open)]), c1 = rgb(hexs[Math.min(K, Math.floor(open) + 1)]), m = open % 1; stage.style.background = `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * m))})`;
    const n = Math.round(open); if (stage.dataset.n != n) { stage.dataset.n = n; mark(n); }
    return busy;
  }
  // страница застыла на полпути: куда её довести (null, если журнал уже лежит ровно)
  function rest(dir) {
    const g = -sec.getBoundingClientRect().top / unit(), y = g - LEAD; if (y <= 0 || y >= K) return null;
    const k = Math.floor(y), f = (y - k) / FLIP; if (f < .02 || f >= 1) return null;
    const fwd = dir > 0 ? f > .15 : f > .85; return sec.offsetTop + (LEAD + k + (fwd ? FLIP + .05 : -.03)) * unit();
  }
  function mark(n) {
    [...tabs.children].forEach((b, i) => { b.classList.toggle('on', i === n - 1); b.setAttribute('aria-pressed', i === n - 1); });
    $('#prev').disabled = n < 1; $('#next').disabled = n >= K; $('#jpos').textContent = n < 1 ? T('flip') : `${L(G[n - 1])}, ${n} / ${K}`;
  }
  const y = k => sec.offsetTop + at(k) * unit(), now = () => +stage.dataset.n || 0;
  tabs.innerHTML = G.map((g, i) => `<button type="button" data-k="${i + 1}"></button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) scrollGlide(y(+b.dataset.k)); });
  $('#prev').onclick = () => scrollGlide(y(now() - 1)); $('#next').onclick = () => scrollGlide(y(now() + 1));
  book.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) Booking.toggle(b.dataset.s); else if (now() < 1) scrollGlide(y(1)); });
  return { size, frame, rest, target: () => y(1), point(a, b) { mx = a; my = b; }, lang() { [...tabs.children].forEach((b, i) => b.textContent = L(G[i])); build(); mark(now()); },
    sync(id, on) { book.querySelectorAll(`[data-s="${id}"]`).forEach(b => b.classList.toggle('on', on)); } };
})();
