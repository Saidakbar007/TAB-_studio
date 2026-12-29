// Всё, что меняется под конкретный отель, лежит здесь.
window.CFG = {
  name: 'SHAFAQ', phone: '+998 00 555 17 40', checkIn: '14:00', checkOut: '12:00',
  weekend: 1.2,                     // ночи с пятницы на субботу и с субботы на воскресенье
  holidays: { from: '12-29', to: '01-03', k: 1.5 },
  maxNights: 14, monthsAhead: 6,
  rooms: [
    { id: 'double', price: 1200000, units: 5, cap: 2, m2: 24, ru: 'Дабл', uz: 'Ikki kishilik', en: 'Double',
      dru: 'Большая кровать и кресло у окна. Плотные шторы, утром темно, пока не решите иначе.', duz: 'Katta karavot va deraza yonida kreslo. Qalin pardalar tongda ham xonani qorong‘i saqlaydi.', den: 'A large bed and an armchair by the window. Heavy curtains keep it dark until you decide otherwise.' },
    { id: 'twin', price: 1350000, units: 4, cap: 2, m2: 28, ru: 'Твин в дереве', uz: 'Yog‘och tvin', en: 'Timber twin',
      dru: 'Две отдельные кровати под деревянной крышей. Удобно друзьям после склона.', duz: 'Yog‘och tom ostida ikkita alohida karavot. Tog‘ chang‘isidan keyin do‘stlar uchun qulay.', den: 'Two separate beds under a timber roof. Good for friends after a day on the slope.' },
    { id: 'studio', price: 1900000, units: 3, cap: 3, m2: 38, ru: 'Студия с нишами', uz: 'Tokchali studiya', en: 'Niche studio',
      dru: 'Кровать, диван и ванна в одной комнате. Свет идёт из ниш, верхний включать не нужно.', duz: 'Bitta xonada karavot, divan va vanna. Yorug‘lik tokchalardan tushadi, shiftdagi chiroq kerak emas.', den: 'Bed, sofa and bathtub in one room. Light comes from the wall niches, so you can skip the ceiling lamp.' },
    { id: 'suite', price: 3200000, units: 2, cap: 4, m2: 52, ru: 'Люкс под крышей', uz: 'Tom ostidagi lyuks', en: 'Loft suite',
      dru: 'Весь треугольник крыши ваш: стекло с двух сторон, кресла с видом и сундук с пледами.', duz: 'Tom ostidagi butun qavat sizniki: ikki tomoni oyna, manzarali kreslolar va pledlar solingan sandiq.', den: 'The whole gable is yours: glass on both sides, chairs with a view and a chest of blankets.' },
  ],
  extras: [
    { id: 'sauna', price: 450000, per: 'stay', ru: 'Сауна только для вас, 2 часа', uz: 'Sauna faqat siz uchun, 2 soat', en: 'Private sauna, 2 hours' },
    { id: 'dinner', price: 220000, per: 'guestNight', ru: 'Ужин при свечах, за гостя в сутки', uz: 'Shamlar yorug‘ida kechki ovqat, har kuni bir mehmon uchun', en: 'Candlelit dinner, per guest per night' },
    { id: 'transfer', price: 600000, per: 'stay', ru: 'Трансфер из Ташкента', uz: 'Toshkentdan transfer', en: 'Transfer from Tashkent' },
  ],
};
