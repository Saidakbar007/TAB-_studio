// Диалог бота: принимает событие, возвращает сообщения. Ничего не знает о Telegram,
// поэтому на сайте в «телефоне» и в настоящем боте работает один и тот же код.
(function (root) {
  const E = typeof require === 'function' && typeof module === 'object' ? require('./engine.js') : root.Engine;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n, l) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + (l === 'uz' ? ' so‘m' : ' сум');
  const DAYS = { ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], uz: ['yak', 'du', 'se', 'chor', 'pay', 'ju', 'shan'] };
  const MON = { ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'] };
  function day(date, l) {
    const d = new Date(date + 'T00:00:00Z');
    return `${DAYS[l][d.getUTCDay()]}, ${d.getUTCDate()} ${MON[l][d.getUTCMonth()]}`;
  }
  const T = {
    ru: {
      hi: n => `<b>${n}</b>\nЗапишу к мастеру за минуту, в любое время суток.`,
      book: 'Записаться', my: 'Мои записи', prices: 'Цены', where: 'Адрес', lang: 'O‘zbekcha', back: 'Назад', menu: 'В меню',
      service: 'Что делаем?', barber: 'К кому?', any: 'Любой мастер', len: 'Какие сейчас волосы? От этого зависит время.',
      day: 'Когда удобно?', time: d => `Свободно, ${d}:`, noTime: 'В этот день всё занято. Выберите другой.',
      phone: 'Оставьте номер, чтобы мастер мог позвонить.', share: 'Отправить мой номер', badPhone: 'Не похоже на номер. Пример: 90 123 45 67',
      check: 'Проверьте запись:', ok: 'Записаться', min: 'мин', busy: 'Это время только что заняли. Выберите другое.',
      done: 'Вы записаны.', wait: 'Заявка принята, время держим за вами. Мастер подтвердит, и я сразу напишу.',
      remind: h => `Напомню за ${h} ч.`, none: 'Записей пока нет.', cancel: 'Отменить', move: 'Перенести', cancelled: 'Запись отменена.',
      confirmed: 'Мастер подтвердил запись.', rejected: 'Мастер не сможет в это время. Выберите другое, пожалуйста.',
      rem: 'Напоминание: вы записаны сегодня.', come: 'Приду', thanks: 'Отлично, ждём вас.', stale: 'Эта кнопка устарела. Начнём заново.', wage: 'мастер свободен',
    },
    uz: {
      hi: n => `<b>${n}</b>\nBir daqiqada ustaga yozib qo‘yaman, kunning istalgan vaqtida.`,
      book: 'Yozilish', my: 'Yozuvlarim', prices: 'Narxlar', where: 'Manzil', lang: 'Русский', back: 'Orqaga', menu: 'Menyu',
      service: 'Qaysi xizmat?', barber: 'Qaysi ustaga?', any: 'Istalgan usta', len: 'Sochingiz hozir qanday? Vaqt shunga bog‘liq.',
      day: 'Qaysi kuni qulay?', time: d => `Bo‘sh vaqtlar, ${d}:`, noTime: 'Bu kuni hammasi band. Boshqa kunni tanlang.',
      phone: 'Usta qo‘ng‘iroq qilishi uchun raqamingizni qoldiring.', share: 'Raqamimni yuborish', badPhone: 'Raqamga o‘xshamayapti. Misol: 90 123 45 67',
      check: 'Yozuvni tekshiring:', ok: 'Yozilish', min: 'daq', busy: 'Bu vaqt hozirgina band bo‘ldi. Boshqasini tanlang.',
      done: 'Siz yozildingiz.', wait: 'Ariza qabul qilindi, vaqt siz uchun band qilindi. Usta tasdiqlashi bilan yozaman.',
      remind: h => `${h} soat oldin eslataman.`, none: 'Hozircha yozuv yo‘q.', cancel: 'Bekor qilish', move: 'Ko‘chirish', cancelled: 'Yozuv bekor qilindi.',
      confirmed: 'Usta yozuvni tasdiqladi.', rejected: 'Usta bu vaqtda qabul qila olmaydi. Iltimos, boshqa vaqtni tanlang.',
      rem: 'Eslatma: siz bugunga yozilgansiz.', come: 'Boraman', thanks: 'Ajoyib, kutamiz.', stale: 'Bu tugma eskirgan. Qaytadan boshlaymiz.', wage: 'usta bo‘sh',
    },
  };

  // store: { list(date), add(booking, replaceId) -> booking|null, get(id), mine(user), update(id, patch), known(user, barber, service), visits(user, today) }
  function create(cfg, store, clock) {
    const nowC = () => E.now(cfg, clock ? clock() : Date.now());
    const btn = (t, d) => ({ t, d });
    const line = (b, l) => {
      const t = T[l], s = E.by(cfg.services, b.service), m = E.by(cfg.barbers, b.barber);
      return `<b>${day(b.date, l)}, ${E.hm(b.start)}</b>\n${s[l]}, ${m[l]}\n${b.total} ${t.min}, ${money(b.price, l)}`;
    };
    const cl = (text, rows, extra) => ({ to: 'client', text, rows: rows || [], ...extra });
    const upcoming = b => (b.status === 'ok' || b.status === 'wait') && (b.date > nowC().date || (b.date === nowC().date && b.start > nowC().min));

    function admin(b, title) {
      const st = b.stages.map(x => `${x.min}${x.k === 'wait' ? ' выдержка' : ''}`).join(' + ');
      const len = b.len ? `, волосы: ${E.by(cfg.lengths, b.len).ru.toLowerCase()}` : '';
      const text = `<b>${title}</b>\n${line(b, 'ru')}\n` +
        (b.stages.length > 1 ? `Этапы: ${st} мин\n` : '') +
        `Клиент: ${esc(b.name)}, ${esc(b.phone)}${b.isNew ? ' (новый)' : ''}${len}\nОткуда: ${b.src === 'site' ? 'сайт' : 'бот'}`;
      const rows = b.status === 'wait' ? [[btn('Подтвердить', 'a:ok:' + b.id), btn('Не могу', 'a:no:' + b.id)]]
        : b.status === 'ok' ? [[btn('Визит завершён', 'a:done:' + b.id), btn('Отменить', 'a:no:' + b.id)]] : [];
      return { to: 'admin', text, rows };
    }

    const menu = S => cl(T[S.lang].hi(cfg.name) + (cfg.demo ? (S.lang === 'uz' ? '\n<i>Demo-loyiha</i>' : '\n<i>Демо-проект</i>') : ''), [
      [btn(T[S.lang].book, 'm:book')],
      [btn(T[S.lang].my, 'm:my'), btn(T[S.lang].prices, 'm:price')],
      [btn(T[S.lang].where, 'm:where'), btn(T[S.lang].lang, 'l:' + (S.lang === 'ru' ? 'uz' : 'ru'))]]);
    const home = l => [[btn(T[l].menu, 'm:menu')]];

    function sel(S) {
      const x = S.sel, isNew = store.visits(S.user, nowC().date) === 0;
      return { ...x, isNew, knownBy: (b, s) => store.known(S.user, b, s) };
    }
    const slots = (S, date) => E.free(cfg, store.list(date).filter(b => b.id !== S.sel.move), sel(S), date, nowC());

    const ask = {
      service: S => cl(T[S.lang].service, [...cfg.services.map(s => [btn(`${s[S.lang]} · ${money(s.price, S.lang)}`, 's:' + s.id)]), ...home(S.lang)]),
      barber: S => {
        const l = S.lang, isNew = store.visits(S.user, nowC().date) === 0;
        const rows = cfg.barbers.filter(b => b.min[S.sel.service]).map(b =>
          [btn(`${b[l]} · ${E.total(E.stages(cfg, { service: S.sel.service, barber: b.id, isNew }))} ${T[l].min}`, 'b:' + b.id)]);
        return cl(T[l].barber, [[btn(T[l].any, 'b:any')], ...rows, [btn(T[l].back, 'k:service')]]);
      },
      len: S => cl(T[S.lang].len, [cfg.lengths.map(x => btn(x[S.lang], 'h:' + x.id)), [btn(T[S.lang].back, 'k:barber')]]),
      day: S => {
        const l = S.lang, rows = [], c = nowC();
        for (let i = 0; i < cfg.daysAhead; i++) {
          const d = E.addDays(c.date, i);
          if (!slots(S, d).length) continue;
          if (!rows.length || rows.at(-1).length === 2) rows.push([]);
          rows.at(-1).push(btn(day(d, l), 'd:' + d));
        }
        return cl(T[l].day, [...rows, [btn(T[l].back, S.sel.move ? 'm:my' : E.by(cfg.services, S.sel.service).len ? 'k:len' : 'k:barber')]]);
      },
      time: S => {
        const l = S.lang, free = slots(S, S.sel.date), rows = [];
        free.forEach((x, i) => { if (i % 4 === 0) rows.push([]); rows.at(-1).push(btn(E.hm(x.t), 't:' + x.t)); });
        return cl(free.length ? T[l].time(day(S.sel.date, l)) : T[l].noTime, [...rows, [btn(T[l].back, 'k:day')]]);
      },
      phone: S => cl(T[S.lang].phone, [], { contact: T[S.lang].share }),
      check: S => {
        const l = S.lang, slot = slots(S, S.sel.date).find(x => x.t === S.sel.time);
        if (!slot) return cl(T[l].busy, ask.time(S).rows);
        const b = E.make(cfg, sel(S), slot, S.sel.date, {});
        const w = b.stages.length > 1 ? `\n${b.stages.map(x => x.min).join(' + ')} ${T[l].min}` : '';
        return cl(`${T[l].check}\n\n${line(b, l)}${w}`, [[btn(T[l].ok, 'ok')], [btn(T[l].back, 'k:time')]]);
      },
    };
    const go = (S, step) => { S.step = step; return [ask[step](S)]; };

    // Чего не хватает для шага: защита от нажатий на старые кнопки
    const need = { b: ['service'], h: ['service', 'barber'], d: ['service', 'barber'], t: ['service', 'barber', 'date'], ok: ['service', 'barber', 'date', 'time'] };

    function client(S, ev) {
      S.lang = S.lang || (ev.lang === 'uz' ? 'uz' : 'ru');
      S.sel = S.sel || {};
      const t = T[S.lang];
      if (ev.type === 'start') { S.sel = {}; S.step = 'menu'; return [menu(S)]; }
      if (ev.type === 'contact' || (ev.type === 'text' && S.step === 'phone')) {
        const digits = String(ev.data).replace(/\D/g, '');
        if (S.step !== 'phone') return [menu(S)];
        if (digits.length < 9 || digits.length > 15) return [cl(t.badPhone, [], { contact: t.share })];
        S.phone = '+' + (digits.length === 9 ? '998' + digits : digits);
        return go(S, 'check');
      }
      if (ev.type !== 'cb') return [menu(S)];

      const [k, v] = ev.data.split(/:(.*)/s);
      const miss = (need[k] || []).some(f => S.sel[f] === undefined);
      const back = k === 'k' && !(v === 'service' || (ask[v] && S.sel.service));
      if (miss || back) { S.sel = {}; return [cl(t.stale), menu(S)]; }

      if (k === 'l') { S.lang = v === 'uz' ? 'uz' : 'ru'; return [menu(S)]; }
      if (k === 'k') return go(S, v);
      if (k === 'm') {
        if (v === 'book') { S.sel = {}; return go(S, 'service'); }
        if (v === 'price') return [cl(cfg.services.map(s => `${s[S.lang]}: <b>${money(s.price, S.lang)}</b>`).join('\n'), [[btn(t.book, 'm:book')], ...home(S.lang)])];
        if (v === 'where') return [cl(`${cfg.address[S.lang]}\n${E.hm(cfg.open)}–${E.hm(cfg.close)}\n${cfg.phone}`, home(S.lang))];
        if (v === 'my') {
          const mine = store.mine(S.user).filter(upcoming);
          if (!mine.length) return [cl(t.none, [[btn(t.book, 'm:book')], ...home(S.lang)])];
          return mine.map((b, i) => cl(line(b, S.lang), [[btn(t.move, 'mv:' + b.id), btn(t.cancel, 'x:' + b.id)], ...(i === mine.length - 1 ? home(S.lang) : [])]));
        }
        return [menu(S)];
      }
      if (k === 's' && E.by(cfg.services, v)) { S.sel = { service: v }; return go(S, 'barber'); }
      if (k === 'b' && (v === 'any' || E.by(cfg.barbers, v)?.min[S.sel.service])) {
        S.sel.barber = v;
        return go(S, E.by(cfg.services, S.sel.service).len ? 'len' : 'day');
      }
      if (k === 'h' && E.by(cfg.lengths, v)) { S.sel.len = v; return go(S, 'day'); }
      if (k === 'd' && /^\d{4}-\d\d-\d\d$/.test(v) && v <= E.addDays(nowC().date, cfg.daysAhead)) { S.sel.date = v; return go(S, 'time'); }
      if (k === 't') { S.sel.time = +v; return go(S, S.phone ? 'check' : 'phone'); }
      if (k === 'ok') {
        if (!S.phone) return go(S, 'phone');
        const slot = slots(S, S.sel.date).find(x => x.t === S.sel.time);
        const old = S.sel.move;
        const b = slot && store.add(E.make(cfg, sel(S), slot, S.sel.date,
          { user: S.user, name: S.name || 'Telegram', phone: S.phone, lang: S.lang, src: 'bot' }), old);
        if (!b) { const a = ask.time(S); return [cl(t.busy, a.rows)]; }
        S.sel = {}; S.step = 'menu';
        const tail = b.status === 'wait' ? t.wait : `${t.done} ${t.remind(cfg.remindBefore / 60)}`;
        return [cl(`${tail}\n\n${line(b, S.lang)}\n${cfg.address[S.lang]}`, [[btn(t.move, 'mv:' + b.id), btn(t.cancel, 'x:' + b.id)], ...home(S.lang)], { booking: b }),
          admin(b, old ? 'Перенос записи' : b.status === 'wait' ? 'Нужно ваше подтверждение' : 'Новая запись')];
      }
      if (k === 'x' || k === 'mv' || k === 'r') {
        const b = store.get(v);
        if (!b || b.user !== S.user || !upcoming(b)) return [cl(t.stale), menu(S)];
        if (k === 'r') return [cl(t.thanks), { to: 'admin', text: `${esc(b.name)} подтвердил визит: ${day(b.date, 'ru')}, ${E.hm(b.start)}`, rows: [] }];
        if (k === 'mv') { S.sel = { service: b.service, barber: b.barber, len: b.len || undefined, move: b.id }; return go(S, 'day'); }
        store.update(b.id, { status: 'cancelled' });
        return [cl(t.cancelled, [[btn(t.book, 'm:book')], ...home(S.lang)]), admin({ ...b, status: 'cancelled' }, 'Клиент отменил запись')];
      }
      return [cl(t.stale), menu(S)];
    }

    // Кнопки администратора. Проверка, что нажал именно администратор, на стороне бота
    function adminCb(data) {
      const [, act, id, val] = data.split(':'), b = store.get(id);
      const note = text => [{ to: 'admin', text, rows: [] }];
      if (!b || b.status === 'cancelled' || b.status === 'done') return note('Эта запись уже закрыта.');
      const l = b.lang || 'ru', client = (text, rows) => ({ to: 'client', user: b.user, text, rows: rows || [] });
      if (act === 'ok') {
        if (b.status !== 'wait') return note('Эта запись уже подтверждена.');
        const n = store.update(id, { status: 'ok' });
        return [admin(n, 'Подтверждено'), client(`${T[l].confirmed}\n\n${line(n, l)}`)];
      }
      if (act === 'no') {
        store.update(id, { status: 'cancelled' });
        return [...note(`Запись отменена, время свободно: ${day(b.date, 'ru')}, ${E.hm(b.start)}`), client(`${T[l].rejected}\n\n${line(b, l)}`, [[btn(T[l].book, 'm:book')]])];
      }
      if (act === 'done') {
        const opts = [-10, -5, 0, 5, 10, 20].map(d => b.total + d).filter(x => x > 0);
        return [{ to: 'admin', text: `Сколько занял визит? План: ${b.total} мин.\nВ следующий раз запишу ${esc(b.name)} на это время.`,
          rows: [opts.slice(0, 3), opts.slice(3)].map(r => r.map(x => btn(x + ' мин', `a:fact:${id}:${x}`))) }];
      }
      if (act === 'fact' && +val > 0 && +val < 600) {
        store.update(id, { status: 'done', actual: +val });
        return note(`Записал: ${esc(b.name)}, ${val} мин.`);
      }
      return [];
    }

    const reminder = b => ({ to: 'client', user: b.user, text: `${T[b.lang || 'ru'].rem}\n\n${line(b, b.lang || 'ru')}\n${cfg.address[b.lang || 'ru']}`,
      rows: [[btn(T[b.lang || 'ru'].come, 'r:' + b.id)], [btn(T[b.lang || 'ru'].move, 'mv:' + b.id), btn(T[b.lang || 'ru'].cancel, 'x:' + b.id)]] });

    return { client, adminCb, admin, reminder, line, upcoming };
  }
  const api = { create, money, day, esc, T };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Flow = api;
})(this);
