// Всё, что меняется под конкретный салон, лежит в этом файле.
// Его читают и сайт, и Telegram-бот.
(function (root) {
  const cfg = {
    name: 'QIRQ',
    demo: true,
    studio: 'TAB studio',
    phone: '+998 00 555 40 40',
    address: { ru: 'Ташкент, ул. Примерная, 40', uz: 'Toshkent, Namuna ko‘chasi, 40' },
    utcOffset: 5,              // Ташкент
    open: 10 * 60, close: 22 * 60,
    slotStep: 30, daysAhead: 10, leadMinutes: 30, remindBefore: 120,
    newClientMin: 5,           // время на знакомство с новым клиентом
    lengths: [
      { id: 'short', add: 0, ru: 'Короткие', uz: 'Qisqa' },
      { id: 'mid', add: 10, ru: 'Средние', uz: 'O‘rta' },
      { id: 'long', add: 20, ru: 'Длинные', uz: 'Uzun' },
    ],
    // len: спрашивать длину волос; confirm: новому клиенту время подтверждает мастер
    services: [
      { id: 'cut', price: 140000, len: true, ru: 'Стрижка', uz: 'Soch olish',
        dru: 'Машинка, ножницы, мытьё и укладка', duz: 'Mashinka, qaychi, yuvish va ukladka' },
      { id: 'combo', price: 210000, len: true, ru: 'Стрижка и борода', uz: 'Soch va soqol',
        dru: 'Всё из стрижки, плюс форма бороды и контур', duz: 'Soch olish, soqol shakli va kontur' },
      { id: 'beard', price: 90000, ru: 'Борода', uz: 'Soqol',
        dru: 'Форма, контур бритвой, масло', duz: 'Shakl, ustara bilan kontur, moy' },
      { id: 'shave', price: 110000, ru: 'Бритьё опасной бритвой', uz: 'Ustara bilan soqol olish',
        dru: 'Горячее полотенце и два прохода', duz: 'Issiq sochiq va ikki marta o‘tish' },
      { id: 'kid', price: 100000, ru: 'Детская стрижка', uz: 'Bolalar soch olishi',
        dru: 'До 12 лет, без спешки', duz: '12 yoshgacha, shoshilmasdan' },
      { id: 'tone', price: 180000, confirm: true, ru: 'Тонирование седины', uz: 'Oqargan sochni tonlash',
        dru: 'Пока краска действует, мастер свободен', duz: 'Bo‘yoq ta’sir qilguncha usta bo‘sh' },
    ],
    // min: минуты для пары «мастер + услуга». [работа, выдержка, работа] для услуг с этапами
    barbers: [
      { id: 'timur', ru: 'Тимур', uz: 'Temur', cut: 'fade', sru: 'Фейды и короткие стрижки', suz: 'Feyd va qisqa sochlar',
        min: { cut: 40, combo: 60, beard: 25, shave: 35, kid: 35 } },
      { id: 'aziz', ru: 'Азиз', uz: 'Aziz', cut: 'crop', sru: 'Борода, бритьё, кроп', suz: 'Soqol, ustara, krop',
        min: { cut: 45, combo: 65, beard: 20, shave: 30, tone: [10, 20, 15] } },
      { id: 'sanjar', ru: 'Санжар', uz: 'Sanjar', cut: 'long', sru: 'Ножницы и длинные волосы', suz: 'Qaychi va uzun sochlar',
        min: { cut: 55, combo: 80, kid: 40, tone: [15, 25, 15] } },
    ],
  };
  if (typeof module === 'object' && module.exports) module.exports = cfg; else root.CFG = cfg;
})(this);
