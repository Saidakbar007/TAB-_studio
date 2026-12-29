// Первый экран: кадры настоящего видео с вырезанным фоном на обычном canvas (без WebGL).
// Если кадры не загрузились, остаётся картинка-постер, а выбор цвета работает как обычно.
window.Film = (() => {
  const $ = s => document.querySelector(s), W0 = 1120, H0 = 880;
  const N = 104, REST = 56, FPS = 25;                 // REST: кадр, на котором девушка замирает до прокрутки
  const sec = $('#top'), stage = $('.film .stage'), cv = $('#girl'), cx = cv.getContext('2d'), poster = $('#poster'), word = $('#word');
  const intro = $('.intro'), picker = $('.picker'), hint = $('#hint');
  const small = Math.min(innerWidth, innerHeight) < 600;
  const fr = Array(N), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  let W = 0, H = 0, D = 1, narrow = false, hi = 0, hp = 0, p = 0, idx = 0, playing = true, wait = 0, drawn = '', mx = 0, my = 0;
  let sel = CFG.shades[0], from = sel, dye = 1, wordW = 1, wordTxt = '', wordAt = '';
  const shadeImg = {}, tmp = document.createElement('canvas'); tmp.width = W0; tmp.height = H0; const tx = tmp.getContext('2d');

  const load = (src, cb) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { i.ok = true; cb && cb(i); kick(); }); i.src = src; return i; };
  function loadAll() {
    const order = [], seen = new Set(), add = i => { if (!seen.has(i)) { seen.add(i); order.push(i); } };
    add(0); add(REST); for (let i = 0; i <= REST; i += 2) add(i); for (let i = REST; i < N; i += 6) add(i); add(N - 1); for (let i = 0; i < N; i++) add(i);
    Pack.add(small ? 'img/m.webp' : 'img/f.webp', order);
    let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { fr[i] = im; kick(); next(); }); }; im.onerror = next; Pack.into(im, i); };
    for (let i = 0; i < 6; i++) next();
    CFG.shades.forEach(s => shadeImg[s.id] = load('img/s/' + s.id + '.webp'));
  }
  const near = i => { for (let d = 0; d < N; d++) { if (fr[i - d]) return fr[i - d]; if (fr[i + d]) return fr[i + d]; } return null; };

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
    narrow = W / H < 1.12; stage.classList.toggle('narrow', narrow); hi = intro.offsetHeight; hp = picker.offsetHeight; drawn = ''; fitWord();
  }
  function setWord(s) { const t = LANG === 'ru' ? s.wru : s.wuz; if (t === wordTxt) return; wordTxt = t; word.innerHTML = [...t].map((c, i) => `<i style="--i:${i}">${c}</i>`).join(''); fitWord(); }
  let capTop = 12;
  function fitWord() { wordW = word.offsetWidth || 300; wordAt = ''; cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.font = '100px Prata, serif'; const m = cx.measureText('M'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; if (a) capTop = (100 - a - d) / 2 + a - m.actualBoundingBoxAscent; cx.restore(); }

  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), lerpC = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`; };
  const range = () => sec.offsetHeight - 2 * H;       // последний экран закрывает журнал

  function box() {                                    // где стоит девушка
    const t = sm(.5, .68, p);
    if (narrow) {
      const floor = H - Math.max(hi * (1 - sm(.12, .4, p)), hp * sm(.5, .66, p)), top = 60 + W * .17, room = floor - top;
      let h = Math.max(room, 200); h = Math.min(h, W * 1.42); const w = h * W0 / H0;
      return [W * .5 - w * mix(.53, .49, sm(.05, .45, p)) + mx * 6, floor - h + 3, w, h];
    }
    const h = Math.min(H * 1.0 - 8, W * .82) * mix(1, 1.04, t), w = h * W0 / H0;
    return [W * mix(.6, .64, t) - w * .5 + mx * 14, H - h + 1, w, h];
  }
  function paint(im, b) { cx.drawImage(im, b[0], b[1], b[2], b[3]); }

  function frame(dt) {
    let busy = false;
    const r = sec.getBoundingClientRect(), goal = clamp(-r.top / range(), 0, 1.4);
    if (r.bottom < -H * .2) return false;
    p = SNAP || STILL ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - p) > 2e-4) busy = true; else p = goal;
    // вступление идёт само, без прокрутки
    if (playing) {
      busy = true; const nx = Math.min(REST, idx + dt * FPS * (goal > .02 ? 2.5 : 1));
      if (fr[Math.round(nx)] || (wait += dt) > 1.2 && near(Math.round(nx))) idx = nx;
      if (STILL) idx = REST; if (idx >= REST || SNAP) playing = false;
    }
    const turn = STILL ? +(p > .25) : clamp((p - .03) / .45); const fi = playing ? idx : REST + (N - 1 - REST) * turn ** 1.6;
    if (STILL) dye = 1; if (dye < 1) { dye = Math.min(1, dye + dt / .85); busy = true; }
    const k = sm(.44, .54, p), b = box(), i = Math.round(fi), im = near(i) || shadeImg.natural?.ok && shadeImg.natural;
    const key = [i, !!fr[i], b.map(v => v.toFixed(1)), k.toFixed(3), dye.toFixed(3), sel.id, D, W].join();
    if (key !== drawn && im) {
      drawn = key; poster.style.display = 'none'; cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
      const nat = shadeImg.natural;
      if ((i >= N - 1 || im === nat) && nat.ok) {
        const a = shadeImg[from.id].ok ? shadeImg[from.id] : nat, c = shadeImg[sel.id].ok ? shadeImg[sel.id] : nat;
        if (k < 1) { paint(nat, b); if (sel.id !== 'natural') sweep(c, k, b); }
        else if (dye < 1) { paint(a, b); sweep(c, dye, b); } else paint(c, b);
      } else paint(im, b);
    } else if (!im) { poster.style.cssText = `left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`; busy = busy || !fr.some(Boolean) && wait < 6; }
    // фон и слово
    const e = dye * dye * (3 - 2 * dye), base = CFG.shades[0], st = stage.style, mixTo = f => lerpC(base[f], lerpHex(from[f], sel[f], e), k);
    st.setProperty('--sbg', mixTo('bg')); st.setProperty('--sink', mixTo('ink')); st.setProperty('--sword', mixTo('word'));
    setWord(k > .5 ? sel : base);
    const ww = narrow ? W * .94 : W * .94, sc = Math.min(ww / wordW, (narrow ? H * .3 : H - mix(hi, hp, sm(.36, .54, p)) - 172) / 72), out = sm(1, 1.3, p);
    const wa = `translate3d(${(W - wordW * sc) / 2 - mx * 22}px,${60 + (narrow ? 12 : 18) - sc * capTop - my * 8 - out * 80}px,0) scale(${sc})`;
    if (wa !== wordAt) word.style.transform = wordAt = wa;
    // тексты
    const o = sm(.05, .3, p), q = sm(.52, .66, p);
    intro.style.transform = narrow ? `translateY(${sm(.12, .4, p) * 100}%)` : `translateY(${-o * 60}px)`; intro.style.opacity = narrow ? 1 : 1 - o; intro.style.visibility = (narrow ? p > .4 : o >= 1) ? 'hidden' : '';
    picker.style.transform = narrow ? `translateY(${(1 - sm(.5, .66, p)) * 100}%)` : `translateY(${(1 - q) * 70}px)`; picker.style.opacity = narrow ? 1 : q; picker.style.visibility = q <= 0 ? 'hidden' : ''; picker.inert = q < .5;
    hint.style.opacity = 1 - sm(0, .08, p);
    return busy;
  }
  const lerpHex = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(mix(v, hex(b)[i], t)).toString(16).padStart(2, '0')).join('');
  function sweep(im, t, b) {                          // краска идёт от корней к концам
    const y = mix(-.25, 1, t) * H0 * .8, g = tx.createLinearGradient(0, y, W0 * .06, y + H0 * .2);
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W0, H0); tx.drawImage(im, 0, 0, W0, H0);
    g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); tx.globalCompositeOperation = 'destination-in'; tx.fillStyle = g; tx.fillRect(0, 0, W0, H0);
    // старый цвет под новым гасим той же маской, чтобы края волос не темнели
    cx.save(); cx.globalCompositeOperation = 'destination-out'; const y0 = b[1] + y / H0 * b[3], g2 = cx.createLinearGradient(b[0], y0, b[0] + b[2] * .06, y0 + b[3] * .2);
    g2.addColorStop(0, '#000'); g2.addColorStop(1, '#0000'); cx.fillStyle = g2; cx.fillRect(b[0], b[1], b[2], b[3]); cx.globalCompositeOperation = 'lighter'; cx.drawImage(tmp, b[0], b[1], b[2], b[3]); cx.restore();
  }
  function pick(s) {
    if (s === sel && dye >= 1) return; from = dye < .5 ? from : sel; sel = s; dye = 0;
    label(); kick();
  }
  function label() {
    const it = ITEM[sel.service];
    $('#shades').innerHTML || ($('#shades').innerHTML = CFG.shades.map(s => `<button type="button" role="radio" data-id="${s.id}" style="--d:${s.dot}"></button>`).join(''));
    document.querySelectorAll('#shades button').forEach((b, i) => { const s = CFG.shades[i]; b.textContent = L(s); b.setAttribute('aria-checked', s === sel); b.tabIndex = s === sel ? 0 : -1; });
    $('#sdesc').textContent = LANG === 'ru' ? sel.dru : sel.duz; $('#sprice').textContent = money(it.price); $('#smin').textContent = L(it) + ', ' + dur(it.min);
  }
  $('#shades').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(CFG.shades.find(s => s.id === b.dataset.id)); });
  $('#shades').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = CFG.shades.length, s = CFG.shades[(CFG.shades.indexOf(sel) + d + n) % n]; pick(s); $(`#shades [data-id=${s.id}]`).focus(); });
  $('#sbook').addEventListener('click', () => { Booking.add(sel.service, sel); goTo('book'); });
  return { size, frame, load: loadAll, lang() { label(); setWord(p > .5 ? sel : CFG.shades[0]); hi = intro.offsetHeight; hp = picker.offsetHeight; drawn = ''; },
    point(x, y) { mx = x; my = y; }, target: () => sec.offsetTop + range() * .84,
    rest(dir) { const q = scrollY / range(); return q > .38 && q < .7 ? range() * (dir > 0 ? .72 : .3) : null; }, debug: () => ({ idx, p, loaded: fr.filter(Boolean).length }) };
})();
