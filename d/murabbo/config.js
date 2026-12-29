// Всё, что меняется под клиента: тексты, меню, цены, вкусы, часы выпечки.
// Каждая строка для посетителя: [русский, узбекский].
const CFG = {
  // Пять экранов в начале. bg фон, ink текст, bits что летает вокруг.
  scenes: [
    { id: 'donut', bg: '#FFC61A', ink: '#3A0B22', word: ['MURABBO', 'MURABBO'], name: ['Пончик в малиновой глазури', 'Malinali ponchik'],
      say: ['Кондитерская и кофе в Ташкенте. Дрожжевое тесто, малиновая глазурь, хрустящая посыпка.', 'Toshkentdagi qandolatxona va qahva. Xamirturushli xamir, malinali glazur, qarsildoq sepma.'], price: 18000, bits: ['rasp', 'straw', 'rasp2', 'leaf'], size: 1, h1: true },
    { id: 'berry', bg: '#00BDB4', ink: '#04302E', word: ['ЯГОДЫ', 'MEVALAR'], name: ['Тарт с лесными ягодами', 'Rezavorli tart'],
      say: ['Песочная корзинка, заварной крем и свежие ягоды под прозрачным желе.', 'Qumoq xamir, qaynatma krem va shaffof jele ostidagi yangi rezavorlar.'], price: 42000, bits: ['blue', 'rasp', 'straw', 'leaf'], size: 1 },
    { id: 'mac', bg: '#FF5A9D', ink: '#3A0B22', word: ['МАКАРОН', 'MAKARON'], name: ['Три макарона', 'Uchta makaron'],
      say: ['Черника, ваниль и лаванда. Миндальная мука, хруст снаружи и мягко внутри.', 'Chernika, vanil va lavanda. Bodom uni, usti qarsildoq, ichi yumshoq.'], price: 36000, bits: ['m0', 'm1', 'm2', 'm3'], size: 1.08 },
    { id: 'lemon', bg: '#2B4DFF', ink: '#FFFFFF', word: ['ЛИМОН', 'LIMON'], name: ['Лимонный тарт с меренгой', 'Merengali limon tart'],
      say: ['Кислый лимонный курд, сладкая меренга. Поджигаем горелкой перед подачей.', 'Nordon limon kurdi va shirin merenga. Berishdan oldin olovda qizartiramiz.'], price: 38000, bits: ['lem', 'lem2', 'lem', 'leaf'], size: 1 },
    { id: 'short', bg: '#8EDB3C', ink: '#17330A', word: ['КЛУБНИКА', 'QULUPNAY'], name: ['Клубничный шорткейк', 'Qulupnayli shortkeyk'],
      say: ['Два мягких бисквита, сливки и розовая глазурь, которая стекает сама.', 'Ikki qavat yumshoq biskvit, qaymoq va oqib tushgan pushti glazur.'], price: 45000, bits: ['straw', 'straw2', 'pist', 'straw'], size: .98 },
  ],
  cats: { all: ['Всё', 'Hammasi'], sweet: ['Десерты', 'Desertlar'], bake: ['Выпечка', 'Pishiriqlar'], drink: ['Напитки', 'Ichimliklar'] },
  // img имя файла в img/, c цвет плитки, w ширина предмета на плитке в процентах
  menu: [
    { id: 'velvet', cat: 'sweet', img: 'velvet', c: '#FF9CC4', w: 74, price: 34000, g: 120, name: ['Красный бархат', 'Qizil baxmal'], d: ['Какао-бисквит, сливочный сыр, малина и голубика.', 'Kakaoli biskvit, qaymoqli pishloq, malina va golubika.'], al: ['глютен, молоко, яйцо', 'glyuten, sut, tuxum'] },
    { id: 'lemon', cat: 'sweet', img: 'lemon2', c: '#3D5CFF', w: 78, price: 38000, g: 130, dark: 1, name: ['Лимонный тарт', 'Limonli tart'], d: ['Лимонный курд и обожжённая меренга на песочном тесте.', 'Qumoq xamirda limon kurdi va olovda qizargan merenga.'], al: ['глютен, молоко, яйцо', 'glyuten, sut, tuxum'] },
    { id: 'slice', cat: 'sweet', img: 'slice', c: '#FFD23F', w: 80, price: 32000, g: 140, name: ['Клубничный мусс', 'Qulupnayli muss'], d: ['Нежный мусс на тонком бисквите, сверху свежая ягода.', 'Yupqa biskvit ustida mayin muss va yangi qulupnay.'], al: ['глютен, молоко', 'glyuten, sut'] },
    { id: 'eclair', cat: 'sweet', img: 'eclair', c: '#FF7A45', w: 82, price: 36000, g: 95, name: ['Эклер с фисташкой', 'Pistali ekler'], d: ['Заварное тесто с крошкой и крем из бухарской фисташки.', 'Ushoqli qaynatma xamir va Buxoro pistasidan krem.'], al: ['глютен, молоко, яйцо, орехи', 'glyuten, sut, tuxum, yongʻoq'] },
    { id: 'berry', cat: 'sweet', img: 'berry-s', c: '#19C9C0', w: 72, price: 42000, g: 150, name: ['Тарт с лесными ягодами', 'Rezavorli tart'], d: ['Песочная корзинка, заварной крем, свежие ягоды.', 'Qumoq xamir, qaynatma krem, yangi rezavorlar.'], al: ['глютен, молоко, яйцо', 'glyuten, sut, tuxum'] },
    { id: 'cheese', cat: 'sweet', img: 'cheese', c: '#C9A4FF', w: 76, price: 39000, g: 160, name: ['Чизкейк «Сан-Себастьян»', 'San-Sebastyan chizkeyki'], d: ['Тёмная корочка, кремовая середина. Подаём чуть тёплым.', 'Usti toʻq qizargan, ichi kremdek. Iliqroq beramiz.'], al: ['молоко, яйцо', 'sut, tuxum'] },
    { id: 'cup', cat: 'sweet', img: 'cup', c: '#FFB3D1', w: 68, price: 28000, g: 110, name: ['Капкейк с пралине', 'Pralineli kapkeyk'], d: ['Карамельный крем и дроблёный фундук.', 'Karamel krem va maydalangan funduk.'], al: ['глютен, молоко, орехи', 'glyuten, sut, yongʻoq'] },
    { id: 'short', cat: 'sweet', img: 'short-s', c: '#9BE24B', w: 62, price: 45000, g: 170, name: ['Клубничный шорткейк', 'Qulupnayli shortkeyk'], d: ['Бисквит, сливки, розовая глазурь.', 'Biskvit, qaymoq, pushti glazur.'], al: ['глютен, молоко, яйцо', 'glyuten, sut, tuxum'] },
    { id: 'mac3', cat: 'sweet', img: 'mac3', c: '#FFE27A', w: 48, price: 36000, g: 60, name: ['Три макарона', 'Uchta makaron'], d: ['Ваниль, клубника, солёная карамель.', 'Vanil, qulupnay, tuzli karamel.'], al: ['миндаль, яйцо, молоко', 'bodom, tuxum, sut'] },
    { id: 'frais', cat: 'sweet', img: 'frais', c: '#FF6B6B', w: 90, price: 290000, g: 1200, name: ['Торт «Фрезье» целиком', 'Butun «Frezye» torti'], d: ['Клубника по кругу и крем муслин. На 8 гостей.', 'Atrofida qulupnay va muslin krem. 8 mehmonga.'], al: ['глютен, молоко, яйцо', 'glyuten, sut, tuxum'] },
    { id: 'crois', cat: 'bake', img: 'crois', c: '#5AD1FF', w: 84, price: 22000, g: 85, name: ['Круассан на масле', 'Sariyogʻli kruassan'], d: ['Слоим три дня, печём каждые три часа.', 'Uch kun qavatlaymiz, har uch soatda pishiramiz.'], al: ['глютен, молоко', 'glyuten, sut'] },
    { id: 'pink', cat: 'bake', img: 'd-raspb', c: '#FFC61A', w: 74, price: 18000, g: 75, name: ['Пончик «Малина»', '«Malina» ponchigi'], d: ['Малиновая глазурь и цветная посыпка.', 'Malinali glazur va rangli sepma.'], al: ['глютен, молоко', 'glyuten, sut'] },
    { id: 'latte', cat: 'drink', img: 'latte', c: '#FF8FBE', w: 62, price: 34000, ml: 350, name: ['Айс-латте', 'Ays-latte'], d: ['Двойной эспрессо поверх холодного молока.', 'Sovuq sut ustiga ikki karra espresso.'], al: ['молоко', 'sut'] },
    { id: 'capp', cat: 'drink', img: 'capp', c: '#7C5CFF', w: 72, price: 28000, ml: 300, dark: 1, name: ['Капучино', 'Kapuchino'], d: ['Плотная пена и рисунок от бариста.', 'Quyuq koʻpik va barista chizgan naqsh.'], al: ['молоко', 'sut'] },
    { id: 'matcha', cat: 'drink', img: 'matcha', c: '#FFDB4D', w: 46, price: 38000, ml: 350, name: ['Айс-матча', 'Ays-matcha'], d: ['Японская матча, молоко, много льда.', 'Yapon matchasi, sut, koʻp muz.'], al: ['молоко', 'sut'] },
    { id: 'layer', cat: 'drink', img: 'layer', c: '#4FE0B0', w: 46, price: 36000, ml: 350, name: ['Латте макиато', 'Latte makiato'], d: ['Три слоя: молоко, пена, эспрессо.', 'Uch qavat: sut, koʻpik, espresso.'], al: ['молоко', 'sut'] },
  ],
  coffee: { id: 'latte', steps: [['Холодный эспрессо из двух порций', 'Ikki porsiya sovuq espresso'], ['Молоко льём тонкой струёй', 'Sutni ingichka oqimda quyamiz'], ['Пьём, пока слои не смешались', 'Qavatlar aralashmasdan ichamiz']] },
  boxes: [
    { id: 'd4', kind: 'donut', cols: 2, rows: 2, name: ['4 пончика', '4 ta ponchik'], off: 0 },
    { id: 'd6', kind: 'donut', cols: 3, rows: 2, name: ['6 пончиков', '6 ta ponchik'], off: 10 },
    { id: 'm12', kind: 'mac', cols: 4, rows: 3, name: ['12 макарон', '12 ta makaron'], off: 15 },
  ],
  flavors: {
    donut: [
      { id: 'd-raspb', price: 18000, name: ['Малина', 'Malina'] }, { id: 'd-lemon', price: 18000, name: ['Лимон', 'Limon'] }, { id: 'd-cherry', price: 19000, name: ['Вишня', 'Olcha'] },
      { id: 'd-black', price: 19000, name: ['Черника', 'Chernika'] }, { id: 'd-mint', price: 19000, name: ['Мята', 'Yalpiz'] }, { id: 'd-mango', price: 19000, name: ['Манго', 'Mango'] },
      { id: 'd-glaze', price: 15000, name: ['Сахарная глазурь', 'Shakarli glazur'] }, { id: 'd-choc', price: 18000, name: ['Шоколад', 'Shokolad'] }, { id: 'd-straw', price: 18000, name: ['Клубника', 'Qulupnay'] }, { id: 'd-cinn', price: 15000, name: ['Корица', 'Dolchin'] },
    ],
    mac: [
      { id: 'm-mango', price: 12000, name: ['Манго', 'Mango'] }, { id: 'm-apric', price: 12000, name: ['Абрикос', 'Oʻrik'] }, { id: 'm-straw', price: 12000, name: ['Клубника', 'Qulupnay'] },
      { id: 'm-pist', price: 13000, name: ['Фисташка', 'Pista'] }, { id: 'm-choc', price: 12000, name: ['Какао', 'Kakao'] },
    ],
  },
  cake: {
    perKg: 210000, kgPerGuest: .15,
    colors: [{ id: 'white', c: '#ffffff', name: ['Ваниль', 'Vanil'] }, { id: 'pink', c: '#ff9ec7', name: ['Клубника', 'Qulupnay'] }, { id: 'mint', c: '#93e3c4', name: ['Мята', 'Yalpiz'] }, { id: 'blue', c: '#9cc4ff', name: ['Голубика', 'Golubika'] }, { id: 'yel', c: '#ffdf6b', name: ['Лимон', 'Limon'] }, { id: 'choc', c: '#a8714d', name: ['Шоколад', 'Shokolad'] }],
    fills: [{ id: 'straw', add: 0, name: ['Клубника и сливки', 'Qulupnay va qaymoq'] }, { id: 'choc', add: 15000, name: ['Шоколад и вишня', 'Shokolad va olcha'] }, { id: 'pist', add: 40000, name: ['Фисташка и малина', 'Pista va malina'] }, { id: 'honey', add: 0, name: ['Медовик', 'Asalli'] }],
  },
  delivery: 25000, open: 8, close: 23,
  oven: [{ name: ['Круассаны', 'Kruassanlar'], c: '#5AD1FF', at: [8, 11, 14, 17], len: 1 }, { name: ['Пончики', 'Ponchiklar'], c: '#FFC61A', at: [9, 13, 18], len: 1.5 }, { name: ['Чизкейк', 'Chizkeyk'], c: '#C9A4FF', at: [12, 19], len: 2 }],
  photos: '867452, 34208221, 16946893, 34712609, 34712614, 37108067, 4187670, 18160775, 34517064, 6205869, 8519191, 9158817, 10311446, 30110688, 35240179, 32809873, 32972501, 10738363, 4686960, 13905486, 36455121, 8015253, 9814690, 19679303, 16779897, 15792768, 1799307, 4109752, 7688356',
  videos: '13737095',
};

const TXT = {
  'nav.coffee': ['Кофе', 'Qahva'], 'nav.menu': ['Меню', 'Menyu'], 'nav.box': ['Собрать коробку', 'Quti yigʻish'], 'nav.cake': ['Торт на заказ', 'Buyurtmaga tort'], 'nav.place': ['Адрес', 'Manzil'], 'nav.cart': ['Корзина', 'Savat'],
  'cof.h': ['Айс-латте, который собирают при вас', 'Ays-latte koʻz oldingizda tayyorlanadi'], 'cof.p': ['Холодный эспрессо, молоко, лёд. 350 мл.', 'Sovuq espresso, sut, muz. 350 ml.'],
  'menu.h': ['Меню', 'Menyu'], 'menu.note': ['Меню и цены вымышленные, для примера.', 'Menyu va narxlar toʻqima, namuna uchun.'],
  'box.h': ['Соберите свою коробку', 'Oʻz qutingizni yigʻing'], 'box.p': ['Выберите размер и нажимайте на вкусы. Коробку можно повернуть пальцем или мышкой.', 'Oʻlchamni tanlang va taʼmlarni bosing. Qutini barmoq yoki sichqoncha bilan aylantirish mumkin.'], 'box.mix': ['Собрать за меня', 'Siz yigʻib bering'],
  'box.count': ['Положили {a} из {b}', '{b} tadan {a} tasi solindi'], 'box.more': ['Ещё {n}', 'Yana {n} ta'], 'box.del': ['Убрать', 'Olib tashlash'], 'box.name': ['Коробка', 'Quti'],
  'cake.h': ['Торт с вашими словами', 'Soʻzlaringiz yozilgan tort'], 'cake.text': ['Надпись на торте', 'Tort ustidagi yozuv'], 'cake.def': ['С днём рождения!', 'Tugʻilgan kuning bilan!'], 'cake.color': ['Цвет крема', 'Krem rangi'], 'cake.fill': ['Начинка', 'Ichi'], 'cake.guests': ['Гостей:', 'Mehmonlar:'], 'cake.date': ['К какому дню', 'Qaysi kunga'], 'cake.kg': ['{n} кг, готовим 2 дня', '{n} kg, 2 kunda tayyorlaymiz'], 'cake.name': ['Торт на заказ', 'Buyurtmaga tort'],
  'oven.h': ['Когда что горячее', 'Qachon nima issiq'], 'oven.now': ['Сейчас из печи: {x}. Время в Ташкенте {t}.', 'Hozir pechdan chiqdi: {x}. Toshkent vaqti {t}.'], 'oven.next': ['Следующая партия: {x} в {h}:00. Время в Ташкенте {t}.', 'Keyingi partiya: {x}, soat {h}:00. Toshkent vaqti {t}.'], 'oven.closed': ['Сейчас закрыто, первые круассаны в 8:00. Время в Ташкенте {t}.', 'Hozir yopiq, birinchi kruassanlar 8:00 da. Toshkent vaqti {t}.'],
  'place.h': ['Приходите в розовый зал', 'Pushti zalga keling'], 'place.a': ['Адрес', 'Manzil'], 'place.av': ['Ташкент, улица Сладкая, 7 (вымышленный)', 'Toshkent, Shirin koʻchasi, 7 (toʻqima)'], 'place.t': ['Часы', 'Ish vaqti'], 'place.tv': ['Каждый день с 8:00 до 23:00', 'Har kuni 8:00 dan 23:00 gacha'], 'place.p': ['Телефон', 'Telefon'], 'place.b': ['Выбрать десерт', 'Desert tanlash'],
  'foot.d': ['Демо-проект. Название, адрес, меню и цены вымышленные. Заказы никуда не отправляются.', 'Demo loyiha. Nomi, manzili, menyusi va narxlari toʻqima. Buyurtmalar hech qayerga yuborilmaydi.'], 'foot.m': ['Сайт сделала студия', 'Saytni yaratgan studiya:'], 'foot.p': ['Источники фото и видео', 'Foto va video manbalari'],
  'nav.open': ['Открыть меню сайта', 'Sayt menyusini ochish'],
  add: ['В корзину', 'Savatga'], added: ['Добавили: {x}', 'Qoʻshildi: {x}'], sum: ['сум', 'soʻm'], g: ['г', 'g'], ml: ['мл', 'ml'], al: ['Аллергены: {x}', 'Allergenlar: {x}'], close: ['Закрыть', 'Yopish'], minus: ['Меньше', 'Kamroq'], plus: ['Больше', 'Koʻproq'],
  'cart.h': ['Ваш заказ', 'Buyurtmangiz'], 'cart.empty': ['Пока пусто. Начните с любого десерта или соберите коробку.', 'Hozircha boʻsh. Desertdan boshlang yoki quti yigʻing.'], 'cart.menu': ['Открыть меню', 'Menyuni ochish'], 'cart.pick': ['Заберу сам', 'Oʻzim olib ketaman'], 'cart.del': ['Доставка', 'Yetkazib berish'], 'cart.name': ['Имя', 'Ism'], 'cart.phone': ['Телефон', 'Telefon'], 'cart.addr': ['Адрес доставки', 'Yetkazish manzili'], 'cart.time': ['Когда', 'Qachon'], 'cart.total': ['Итого', 'Jami'], 'cart.send': ['Оформить заказ', 'Buyurtma berish'], 'cart.asap': ['Как можно скорее', 'Iloji boricha tezroq'], 'cart.err': ['Проверьте телефон: нужно 9 цифр после +998', 'Telefonni tekshiring: +998 dan keyin 9 ta raqam kerak'], 'cart.errN': ['Напишите имя', 'Ismingizni yozing'], 'cart.errA': ['Напишите адрес доставки', 'Yetkazish manzilini yozing'],
  'ok.h': ['Так заказ увидит кондитер', 'Qandolatchi buyurtmani shunday koʻradi'], 'ok.p': ['Это демо: заказ никуда не ушёл. На рабочем сайте он придёт в кассу или мессенджер.', 'Bu demo: buyurtma hech qayerga ketmadi. Haqiqiy saytda u kassaga yoki messenjerga keladi.'], 'ok.n': ['Заказ № {n}', 'Buyurtma № {n}'], 'ok.b': ['Готово', 'Tayyor'],
  'm.on': ['Включить анимацию', 'Animatsiyani yoqish'], 'm.off': ['Выключить анимацию', 'Animatsiyani oʻchirish'], today: ['Сегодня', 'Bugun'],
};
