// Расчёт времени: длительность по мастеру, услуге и клиенту, этапы, свободные окна.
// Без зависимостей. Один и тот же файл работает в браузере и в боте на Node.
(function (root) {
  const pad = n => String(n).padStart(2, '0');
  const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const by = (list, id) => list.find(x => x.id === id);

  // «Сейчас» по часам салона, а не по часам сервера или телефона
  function now(cfg, ms = Date.now()) {
    const d = new Date(ms + cfg.utcOffset * 3600e3);
    return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function addDays(date, n) {
    const d = new Date(date + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  const startMs = (cfg, b) => Date.parse(b.date + 'T00:00:00Z') + (b.start - cfg.utcOffset * 60) * 60e3;

  // Этапы визита. known: сколько минут эта услуга заняла у клиента в прошлый раз
  function stages(cfg, { service, barber, len, isNew, known }) {
    const s = by(cfg.services, service), base = by(cfg.barbers, barber)?.min[service];
    if (!s || !base) return null;
    if (Array.isArray(base)) {
      const [a, w, b] = base;
      return [{ k: 'work', min: a + (isNew ? cfg.newClientMin : 0) }, { k: 'wait', min: w }, { k: 'work', min: b }];
    }
    const add = (s.len ? by(cfg.lengths, len)?.add || 0 : 0) + (isNew ? cfg.newClientMin : 0);
    return [{ k: 'work', min: known || base + add }];
  }
  const total = st => st.reduce((n, x) => n + x.min, 0);

  // Когда мастер реально занят: выдержка краски остаётся свободной
  function blocks(start, st) {
    const out = [];
    let t = start;
    for (const x of st) { if (x.k === 'work') out.push([t, t + x.min]); t += x.min; }
    return out;
  }
  const clash = (a, b) => a.some(([s, e]) => b.some(([s2, e2]) => s < e2 && s2 < e));
  const active = b => b.status !== 'cancelled';

  function freeFor(cfg, list, date, barber, st, clock) {
    if (!st) return [];
    const mine = list.filter(b => active(b) && b.barber === barber && b.date === date);
    const T = total(st), c = clock || now(cfg);
    const from = date === c.date ? c.min + cfg.leadMinutes : date < c.date ? Infinity : 0;
    const starts = new Set();
    for (let t = cfg.open; t + T <= cfg.close; t += cfg.slotStep) starts.add(t);
    // плюс старт сразу после предыдущего клиента и во время выдержки: без дыр в расписании
    for (const b of mine) for (const [, e] of b.blocks) starts.add(Math.ceil(e / 5) * 5);
    return [...starts].sort((a, b) => a - b).filter(t =>
      t >= from && t >= cfg.open && t + T <= cfg.close &&
      !mine.some(b => clash(blocks(t, st), b.blocks)));
  }

  // Для «любого мастера»: на каждое время берём того, у кого меньше записей в этот день
  function free(cfg, list, sel, date, clock) {
    const ids = sel.barber === 'any' ? cfg.barbers.map(b => b.id) : [sel.barber];
    const load = id => list.filter(b => active(b) && b.barber === id && b.date === date).length;
    const map = new Map();
    for (const id of ids.sort((a, b) => load(a) - load(b))) {
      const st = stages(cfg, { ...sel, barber: id, known: sel.knownBy ? sel.knownBy(id, sel.service) : sel.known });
      for (const t of freeFor(cfg, list, date, id, st, clock))
        if (!map.has(t)) map.set(t, { t, barber: id, stages: st });
    }
    return [...map.values()].sort((a, b) => a.t - b.t);
  }

  function make(cfg, sel, slot, date, who) {
    const s = by(cfg.services, sel.service);
    return {
      date, start: slot.t, barber: slot.barber, service: s.id, len: s.len ? sel.len : null,
      isNew: !!sel.isNew, stages: slot.stages, blocks: blocks(slot.t, slot.stages), total: total(slot.stages),
      price: s.price, status: s.confirm && sel.isNew ? 'wait' : 'ok', ...who,
    };
  }

  const api = { hm, by, now, addDays, startMs, stages, total, blocks, clash, active, freeFor, free, make };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Engine = api;
})(this);
