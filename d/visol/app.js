{
  const $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, C = window.CFG;
  const RU = {}; $$('[data-t]').forEach(e => RU[e.dataset.t] = e.textContent);
  const S = { lang: 'ru', p: 'pion', n: Object.fromEntries(C.items.map(i => [i.id, i.n])), date: '', who: '', tel: '' };
  const L = { ru: { cur: 'сум', from: 'от', add: 'В смету', in: 'В смете', less: 'Меньше', more: 'Больше', pal: 'Палитра', e1: 'Укажите имя и номер телефона полностью.', e2: 'Выберите дату свадьбы.', e3: 'Добавьте в смету хотя бы одну позицию.', m: 'Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек' }, uz: { cur: 'so‘m', from: '', add: 'Hisobga qo‘shish', in: 'Hisobda', less: 'Kamaytirish', more: 'Ko‘paytirish', pal: 'Palitra', e1: 'Ism va telefon raqamini to‘liq yozing.', e2: 'To‘y sanasini tanlang.', e3: 'Hisobga kamida bitta bezak qo‘shing.', m: 'Yan Fev Mar Apr May Iyn Iyl Avg Sen Okt Noy Dek' } };
  const t = k => L[S.lang][k], tr = o => o[S.lang], num = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const total = () => C.items.reduce((s, i) => s + i.price * S.n[i.id], 0);

  // дата по умолчанию: суббота через пять месяцев
  const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth() + 5, 15); d0.setDate(d0.getDate() + (6 - d0.getDay())); S.date = iso(d0); $('wdate').min = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));

  function cards() {
    $('cards').innerHTML = C.items.map(i => `<article class="card"><div class="pic"><img src="img/${i.img}.webp" alt="" loading="lazy"></div><h3>${tr(i.name)}</h3><p>${tr(i.about)}</p><div><strong>${t('from')} ${num(i.price)} ${t('cur')}</strong><button class="line" data-add="${i.id}"></button></div></article>`).join('');
    $('pals').innerHTML = C.palettes.map(p => `<label><input type="radio" name="pal" id="p-${p.id}" value="${p.id}" ${p.id === S.p ? 'checked' : ''}><i style="background:${p.dot}"></i><b>${tr(p.name)}</b><small><span>${tr(p.about)}</span></small></label>`).join('');
    $('list').innerHTML = C.items.map(i => `<li data-i="${i.id}"><div>${tr(i.name)}<small>${num(i.price)} ${t('cur')}</small></div><div class="step"><button type="button" data-d="-1" aria-label="${t('less')}: ${tr(i.name)}">−</button><output></output><button type="button" data-d="1" aria-label="${t('more')}: ${tr(i.name)}">+</button></div><em></em></li>`).join('');
    $('faddr').textContent = tr(C.address); $('fphone').textContent = C.phone; $('fphone').href = 'tel:' + C.phone.replace(/[^+\d]/g, '');
  }
  let shown = 0, sumRaf = 0;
  function sums() {
    for (const i of C.items) {
      const n = S.n[i.id], li = document.querySelector(`[data-i=${i.id}]`), b = document.querySelector(`[data-add=${i.id}]`); li.classList.toggle('zero', !n);
      li.querySelector('output').textContent = n; li.querySelector('em').textContent = n ? num(n * i.price) : '0'; li.querySelector('[data-d="-1"]').disabled = !n; li.querySelector('[data-d="1"]').disabled = n >= i.max;
      b.textContent = n ? `${t('in')}: ${n}` : t('add'); b.setAttribute('aria-pressed', !!n);
    }
    const a = shown, z = total(), s = performance.now(); shown = z; cancelAnimationFrame(sumRaf);
    $('mini').textContent = `${num(z)} ${t('cur')}`; const run = q => { const e = root.classList.contains('still') ? 1 : Math.min(1, Math.max(0, (q - s) / 500)); $('total').textContent = `${num(Math.round((a + (z - a) * (1 - (1 - e) ** 3)) / 1e4) * 1e4)} ${t('cur')}`; if (e < 1) sumRaf = requestAnimationFrame(run); }; run(s);
    $('palname').textContent = `${t('pal')}: ${tr(C.palettes.find(p => p.id === S.p).name)}`;
  }
  function season() {
    const m = S.date ? +S.date.slice(5, 7) : 0, M = t('m').split(' ');
    $('season').innerHTML = '<span></span>' + M.map((x, i) => `<button type="button" data-m="${i + 1}" class="${i + 1 === m ? 'on' : ''}" aria-pressed="${i + 1 === m}" aria-label="${x}">${innerWidth < 600 ? i + 1 : x}</button>`).join('')
      + C.season.map(f => `<span class="${f.m.includes(m) ? 'now' : ''}">${tr(f)}</span>` + M.map((_, i) => { const k = i + 1, h = f.m.includes(k); return `<div class="${k === m ? 'on ' : ''}${h && !f.m.includes(k - 1) ? 's ' : ''}${h && !f.m.includes(k + 1) ? 'e' : ''}" style="--c:${f.c}">${h ? '<s></s>' : ''}</div>`; }).join('')).join('');
  }

  // палитра: снимки переворачиваются и показывают новые фото
  const caps = ['c1', 'c2', 'c3'], capRU = { c1: 'букет', c2: 'декор', c3: 'бутоньерка' }; let flip = 0;
  $('prints').innerHTML = caps.map((c, i) => `<figure class="print"><div><img src="img/pion-${'abc'[i]}.webp" alt=""><span></span></div><div><img alt=""><span></span></div></figure>`).join('');
  const prints = $$('.print'), pose = () => prints.forEach((p, i) => { p.style.transitionDelay = i * .09 + 's'; p.style.transform = `rotate(${['0deg', '-7deg', '6deg'][i]}) rotateY(${flip * 180}deg)`; });
  const captions = () => prints.forEach((p, i) => p.querySelectorAll('span').forEach(s => s.textContent = S.lang === 'uz' ? UZ[caps[i]] : capRU[caps[i]]));
  let job = 0;
  async function palette(id, quick) {
    if (id === S.p && !quick) return; S.p = id; root.dataset.p = id; const j = ++job, im = 'abc'.split('').map(x => `img/${id}-${x}.webp`);
    await Promise.all(im.map(async u => { const q = new Image(); q.src = u; try { await q.decode(); } catch { } })); if (j !== job) return;
    const side = quick ? flip % 2 : (flip + 1) % 2; prints.forEach((p, i) => p.children[side].firstChild.src = im[i]); if (!quick) flip++; pose(); sums();
  }

  function lang(l) {
    S.lang = l; root.lang = l; $$('[data-t]').forEach(e => e.textContent = l === 'uz' ? UZ[e.dataset.t] ?? RU[e.dataset.t] : RU[e.dataset.t]); $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    cards(); captions(); season(); sums(); $('err').textContent = ''; if (!$('done').hidden) recap(); try { localStorage.visolLang = l; } catch { }
  }

  // переходы по меню: рядом едем плавно, далеко закрываем экран лепестковым цветом и открываем уже нужный раздел
  const veil = $('veil'); let moving = false;
  const place = id => id === 'home' ? 0 : id === 'album' ? Film.at(1.95) : $(id) ? $(id).getBoundingClientRect().top + scrollY : null;
  async function go(id) {
    const y = place(id); if (y === null || moving) return; menu(false); const calm = root.classList.contains('still');
    if (calm) { scrollTo(0, y); Film.sync(); }
    else if (Math.abs(y - scrollY) < innerHeight * 1.3) scrollTo({ top: y, behavior: 'smooth' });
    else { moving = true; veil.style.visibility = 'visible'; const k = (a, b, e) => veil.animate([{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }], { duration: 620, easing: e, fill: 'forwards' }).finished;
      await k(101, 0, 'cubic-bezier(.6,0,.2,1)'); scrollTo({ top: place(id), behavior: 'instant' }); Film.sync(); await new Promise(r => setTimeout(r, 160)); await k(0, -101, 'cubic-bezier(.7,0,.25,1)'); veil.style.visibility = 'hidden'; moving = false; }
    history.replaceState(null, '', id === 'home' ? '#home' : '#' + id); const h = $(id); if (h && id !== 'home') { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
  }
  function menu(o) { document.body.classList.toggle('menu', o); $('burger').setAttribute('aria-expanded', o); }
  $('burger').onclick = () => menu(!document.body.classList.contains('menu')); addEventListener('keydown', e => e.key === 'Escape' && menu(false));

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.hash.slice(1)); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) lang(b.dataset.l);
    if (b.dataset.add) { const i = C.items.find(x => x.id === b.dataset.add); if (!S.n[i.id]) { S.n[i.id] = i.id === 'table' ? 12 : 1; sums(); } else go('quote'); }
    if (b.dataset.d) { const i = C.items.find(x => x.id === b.closest('li').dataset.i); S.n[i.id] = Math.min(i.max, Math.max(0, S.n[i.id] + +b.dataset.d)); sums(); }
    if (b.dataset.m) { const m = +b.dataset.m, y = now.getFullYear() + (m <= now.getMonth() + 1 ? 1 : 0), d = new Date(y, m - 1, 15); d.setDate(d.getDate() + (6 - d.getDay())); S.date = $('wdate').value = iso(d); season(); document.querySelector(`[data-m="${m}"]`).focus(); }
  });
  $('pals').addEventListener('change', e => palette(e.target.value));
  $('wdate').addEventListener('input', e => { S.date = e.target.value; season(); }); $('who').oninput = e => S.who = e.target.value; $('tel').oninput = e => S.tel = e.target.value;
  $('motion').onclick = () => { root.classList.remove('still', 'calm'); };
  const recap = () => $('recap').textContent = `${S.date.split('-').reverse().join('.')} · ${tr(C.palettes.find(p => p.id === S.p).name)} · ${num(total())} ${t('cur')}`;
  $('form').addEventListener('submit', e => { e.preventDefault(); const er = !total() ? 'e3' : !$('wdate').checkValidity() || !S.date ? 'e2' : S.who.trim().length < 2 || S.tel.replace(/\D/g, '').length < 9 ? 'e1' : ''; $('err').textContent = er ? t(er) : ''; if (er) return $(er === 'e2' ? 'wdate' : er === 'e1' ? (S.who.trim().length < 2 ? 'who' : 'tel') : 'err').focus(); $('ask').hidden = true; $('done').hidden = false; recap(); $('done').focus(); S.who = S.tel = $('who').value = $('tel').value = ''; });
  $('again').onclick = () => { $('done').hidden = true; $('ask').hidden = false; };
  

  function start(saved) {
    try { S.lang = localStorage.visolLang === 'uz' ? 'uz' : 'ru'; } catch { } if (saved && saved.n) for (const k of ['lang', 'p', 'n', 'date', 'who', 'tel']) if (saved[k] !== undefined) S[k] = saved[k];
    $('wdate').value = S.date; $('who').value = S.who; $('tel').value = S.tel; root.dataset.p = S.p; lang(S.lang); palette(S.p, true); if (S.lang === 'uz') Film.lang('uz');
    if (location.hash.length > 1 && place(location.hash.slice(1))) { scrollTo(0, place(location.hash.slice(1))); Film.sync(); }
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => Film.lang(b.dataset.l)));
  const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(start) : start(hot?.data);
}
