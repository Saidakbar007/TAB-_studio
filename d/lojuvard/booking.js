{
const $ = s => document.querySelector(s), t = App.t, DAY = 864e5, N = CFG.plan.length;
const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
const S = { a: today + 5 * DAY, b: today + 7 * DAY, room: 0, guests: 2, m: 0, sent: false };
const loc = () => ({ ru: 'ru-RU', uz: 'uz-Latn-UZ', en: 'en-GB' })[App.lang];
const UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], WD = { ru: 'пн вт ср чт пт сб вс', uz: 'du se ch pa ju sh ya', en: 'Mo Tu We Th Fr Sa Su' };
const fmt = d => App.lang === 'uz' ? `${new Date(d).getUTCDate()}-${UZ[new Date(d).getUTCMonth()]}` : new Date(d).toLocaleDateString(loc(), { day: 'numeric', month: 'long', timeZone: 'UTC' });
const nights = () => S.b ? Math.round((S.b - S.a) / DAY) : 0;
const plural = n => t('nights')[App.lang === 'ru' ? (n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 1 : 2) : n === 1 ? 0 : 1];
// Выдуманная занятость: блоки по четыре дня, одинаковые при каждом открытии
const taken = (r, d) => { if (r === 1 && d < today + 12 * DAY) return false; const b = Math.floor((d / DAY + r * 5) / 4), x = Math.sin(b * 12.9898 + r * 78.233) * 43758.5453; return x - Math.floor(x) < .3; };
const busy = r => { for (let d = S.a; d < (S.b || S.a + DAY); d += DAY) if (taken(r, d)) return true; return false; };
const free = id => CFG.plan.findIndex((p, i) => p === id && !busy(i + 1)) + 1;

/* календарь */
const drawCal = () => {
  const d0 = new Date(Date.UTC(now.getFullYear(), now.getMonth() + S.m, 1)), y = d0.getUTCFullYear(), m = d0.getUTCMonth(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), pad = (d0.getUTCDay() + 6) % 7;
  const name = App.lang === 'uz' ? `${UZ[m]} ${y}` : d0.toLocaleDateString(loc(), { month: 'long', timeZone: 'UTC' }) + ' ' + y, f = document.activeElement?.dataset?.d;
  $('#cal').innerHTML = `<div class="mh"><button type="button" id="mp" aria-label="${t('prev')}" ${S.m ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b>${name}</b><button type="button" id="mn" aria-label="${t('next')}" ${S.m > 10 ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="days">${WD[App.lang].split(' ').map(w => `<span>${w}</span>`).join('')}${[...Array(n)].map((_, i) => { const d = Date.UTC(y, m, i + 1), c = d === S.a ? 'in' + (S.b ? ' r' : '') : d === S.b ? 'out' : d > S.a && d < S.b ? 'mid' : ''; return `<button type="button" data-d="${d}" class="${c}" ${d < today ? 'disabled' : ''} ${i ? '' : `style="grid-column:${pad + 1}"`} aria-label="${fmt(d)}" aria-pressed="${!!c}">${i + 1}</button>`; }).join('')}</div><p id="calNote">${S.b ? `${fmt(S.a)} – ${fmt(S.b)}, ${nights()} ${plural(nights())}` : t('pick')}</p>`;
  if (f) $(`[data-d="${f}"]`)?.focus();
};
$('#cal').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'mp' || b.id === 'mn') { S.m += b.id === 'mn' ? 1 : -1; drawCal(); $('#' + b.id).focus(); return; }
  const d = +b.dataset.d; if (S.b || d <= S.a) { S.a = d; S.b = 0; } else S.b = d;
  if (S.room && busy(S.room)) S.room = free(App.room); else if (!S.room) S.room = free(App.room); all();
};

/* план двора */
const cell = i => i < 4 ? [i * 100, 0, 100, 84] : i < 7 ? [316, 84 + (i - 4) * 77.33, 84, 77.33] : i === 7 ? [270, 316, 130, 84] : i === 8 ? [0, 316, 130, 84] : [0, 84 + (11 - i) * 77.33, 84, 77.33];
const TREE = [[116, 118], [284, 118], [116, 282], [284, 282]];
const drawPlan = () => {
  const p = $('#plan'), f = document.activeElement?.closest?.('.rm')?.dataset.r;
  if (!p.children.length || p.dataset.l !== App.lang) {
    p.dataset.l = App.lang; p.innerHTML = `<svg viewBox="-4 -4 408 408"><defs><pattern id="pt" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M4 4H24V24H4Z M0 14 14 0 28 14 14 28Z" fill="none" stroke="#9fd3cf"/></pattern><clipPath id="pl"><rect x="142" y="140" width="116" height="120" rx="3"/></clipPath></defs>
    <rect width="400" height="400" fill="#fff"/><rect x="84" y="84" width="232" height="316" fill="url(#pt)"/><rect x="136" y="134" width="128" height="132" rx="5" fill="#fff"/><rect x="142" y="140" width="116" height="120" rx="3" fill="#18a5ab"/>
    <g clip-path="url(#pl)"><g class="wave" fill="none" stroke="#8fe0de" stroke-width="2">${[160, 182, 224, 246].map(y => `<path d="M130 ${y}q5-5 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0"/>`).join('')}</g></g><text x="200" y="209" style="fill:#fff;font-size:17px">${t('poolL')}</text>
    ${TREE.map(([x, y]) => `<circle cx="${x + 3}" cy="${y + 4}" r="17" fill="#14296e22"/><circle cx="${x}" cy="${y}" r="17" fill="#3f8f4f"/><circle cx="${x - 5}" cy="${y - 5}" r="9" fill="#5fae62"/>${[[7, -7], [-2, -11], [10, 3], [2, 9], [-9, 4], [1, -2]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="2.3" fill="#f6d02e"/>`).join('')}`).join('')}
    <text class="lab" x="200" y="350">${t('gate')}</text><path d="M200 392v-28m-8 8 8-8 8 8" fill="none" stroke="#101a3d" stroke-width="2.5"/>
    ${CFG.plan.map((id, i) => { const [x, y, w, h] = cell(i); return `<g class="rm" role="button" data-r="${i + 1}"><rect class="side" x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="3"/><g class="top"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="3"/><text x="${x + w / 2}" y="${y + h / 2 + 9}">${i + 1}</text></g></g>`; }).join('')}</svg>`;
  }
  p.querySelectorAll('.rm').forEach(g => { const r = +g.dataset.r, b = busy(r), s = r === S.room, k = App.type(CFG.plan[r - 1]); g.setAttribute('class', 'rm' + (b ? ' busy' : '') + (s ? ' sel' : '')); g.setAttribute('tabindex', b ? -1 : 0); g.setAttribute('aria-pressed', s); g.setAttribute('aria-disabled', b); g.setAttribute('aria-label', `${t('room')} ${r}, ${k[App.lang][0]}${b ? ', ' + t('busy') : ''}`); const c = b ? '#d5dde8' : s ? '#f6b52e' : k.color; g.querySelectorAll('rect').forEach(e => e.style.fill = c); });
  $('#legend').innerHTML = CFG.rooms.map(r => `<span><i style="background:${r.color}"></i>${r[App.lang][0]}</span>`).join('') + `<span>${t('planP')}</span>`;
};
// план поднимается к зрителю, пока страница едет вниз
const tilt = () => { if (App.calm()) return; const r = $('#plan').getBoundingClientRect(), k = Math.min(1, Math.max(0, (r.top - innerHeight * .3) / (innerHeight * .6))); $('#plan').style.setProperty('--tilt', (k * k * 62).toFixed(2) + 'deg'); };
addEventListener('scroll', tilt, { passive: true });
const pickRoom = g => { if (!g || g.classList.contains('busy')) return; S.room = +g.dataset.r; const id = CFG.plan[S.room - 1]; if (id !== App.room) App.setRoom(id); else all(); };
$('#plan').onclick = e => pickRoom(e.target.closest('.rm')); $('#plan').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickRoom(e.target.closest('.rm')); } };

/* расчёт */
const total = () => { const r = App.type(CFG.plan[S.room - 1]); return r.price * nights() + App.dayCost * S.guests; };
const drawSum = () => {
  const r = S.room && App.type(CFG.plan[S.room - 1]), any = CFG.plan.some((_, i) => !busy(i + 1)); if (r) S.guests = Math.min(S.guests, r.cap);
  $('#sumBody').innerHTML = r ? `<div class="sr"><img src="img/${r.id}-m.webp" alt=""><div><b>${r[App.lang][0]}</b>${t('room')} ${S.room}<br>${S.b ? `${fmt(S.a)} – ${fmt(S.b)}` : t('pick')}</div></div>${S.b ? `<div class="li"><span>${nights()} ${plural(nights())}</span><span>${App.money(r.price * nights())}</span></div>` : ''}${App.dayText ? `<div class="li"><span>${t('dayLine')}, ${S.guests} ×</span><span>${App.dayCost ? App.money(App.dayCost * S.guests) : t('free')}</span></div>` : ''}${S.b ? `<div class="li tot"><span>${t('total')}</span><span>${App.money(total())}</span></div>` : ''}` : `<p>${!any ? t('full') : CFG.plan.some((p, i) => p === App.room && !busy(i + 1)) ? t('noRoom') : `«${App.type(App.room)[App.lang][0]}»: ${t('typeFull')}`}</p>`;
  $('#gn').textContent = S.guests; $('#gm').disabled = S.guests < 2; $('#gp').disabled = S.guests >= (r ? r.cap : 4);
};
$('#gm').onclick = () => { S.guests--; drawSum(); }; $('#gp').onclick = () => { S.guests++; drawSum(); };
const all = () => { drawCal(); drawPlan(); drawSum(); };
App.subs.push(() => { if (!S.room || CFG.plan[S.room - 1] !== App.room) S.room = free(App.room); all(); if (S.sent) drawDone(); });

/* заявка */
const show = on => { S.sent = on; for (const s of ['#cal', '#planBox', '#sum']) $(s).hidden = on; $('#book>h2').hidden = on; $('#done').hidden = !on; };
const drawDone = () => {
  const r = App.type(CFG.plan[S.room - 1]), L = [[t('name'), $('#name').value.trim()], [t('dates'), `${fmt(S.a)} – ${fmt(S.b)}`], [t('room'), `${S.room}, ${r[App.lang][0]}`], ...(App.dayText ? [[t('dayLine'), App.dayText]] : []), [t('total'), App.money(total())]];
  $('#done').innerHTML = `<div class="ok"><div class="door" style="background-image:url(img/${r.id}-m.webp)"><i></i><i></i></div><div><h2>${t('okH')}</h2><p>${t('okP')}</p><dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${App.esc(b)}</dd></div>`).join('')}</dl><button type="button" class="btn" id="again">${t('again')}</button></div></div>`;
  $('#again').onclick = () => { show(false); App.go($('#book')); };
};
$('#form').onsubmit = e => {
  e.preventDefault(); const bad = !S.b ? ['eDate', '#cal'] : !S.room ? ['eRoom', '#planBox'] : !$('#name').value.trim() ? ['eName', '#name'] : $('#phone').value.replace(/\D/g, '').length < 9 ? ['ePhone', '#phone'] : null;
  $('#err').textContent = bad ? t(bad[0]) : ''; if (bad) { const el = $(bad[1]); if (el.focus && el.tagName === 'INPUT') el.focus(); else { el.dataset.gap = 90; App.go(el); } return; }
  show(true); drawDone(); App.go($('#book'), () => $('#done').focus({ preventScroll: true }));
};
$('#name').oninput = $('#phone').oninput = () => $('#err').textContent = '';

/* страница обновилась: возвращаем введённое */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ a: S.a, b: S.b, room: S.room, guests: S.guests, day: App.day, name: $('#name').value, phone: $('#phone').value }));
const back = d => { if (!d?.a) return; S.a = d.a; S.b = d.b; S.guests = d.guests; $('#name').value = d.name || ''; $('#phone').value = d.phone || ''; if (d.day) { App.day = d.day; App.drawDay(); } S.room = d.room; if (d.room) App.setRoom(CFG.plan[d.room - 1]); all(); };
S.room = free(App.room) || CFG.plan.findIndex((_, i) => !busy(i + 1)) + 1; all(); hot?.ready ? hot.ready(back) : back(hot?.data);
App.booking = S; tilt();
}
