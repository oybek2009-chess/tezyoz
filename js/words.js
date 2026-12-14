/* Tezyoz — so'zlar va maqollar */
(function (root) {
  "use strict";
  const words = {
    en: ("the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will " +
      "there say who make when can more if no man out other so what time up go about than into could state only new year some take come " +
      "these know see use get like then first any work now may such give over think most even find day also after way many must look " +
      "before great back through long where much should well people down own just because good each those feel seem how high too place " +
      "little world very still nation hand old life tell write become here show house both between need mean call develop under last " +
      "right move thing general school never same another begin while number part turn real leave might want point form off child few " +
      "small since against ask late home interest large person end open public follow during present without again hold govern around " +
      "possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase " +
      "early course change help line city put close case force meet once water upon war build hear light unite live every country bring " +
      "center let side try provide continue name certain power pay result question study woman member until far night always service " +
      "away report something company week church toward start social room figure nature though young less enough almost read include " +
      "president nothing yet better big boy cost business value second why clear expect family complete act sense mind experience art " +
      "next near direct car law industry important girl god several matter usual rather per often kind among white reason action return " +
      "foot care simple within love human along appear doctor believe speak active student month drive concern best door hope example " +
      "inform body ever least probable understand reach effect different idea whole control condition field pass fall note special talk " +
      "particular today measure walk teach low hour type carry rate remain full street easy although record sit determine level local").split(" "),
    uz: ("men sen u biz siz ular bu shu o'sha bir ikki uch to'rt besh o'n yuz ming kun yil oy hafta vaqt soat daqiqa odam inson uy ish " +
      "suv non kitob maktab bola qiz o'g'il ota ona aka uka opa singil do'st yo'l shahar qishloq dunyo hayot til so'z gap savol javob " +
      "yaxshi yomon katta kichik yangi eski tez sekin oson qiyin chiroyli issiq sovuq oq qora qizil yashil ko'k sariq bor yo'q ham va " +
      "lekin chunki agar keyin oldin hozir bugun ertaga kecha har hamma nima kim qayerda qachon qanday nega juda ko'p oz yana faqat endi " +
      "kel ket o'qi yoz gapir ko'r bil qil ber ol tur o'tir yur ishla o'yna kut sev yasha o'yla tushun boshla tugat yordam xona eshik " +
      "deraza stol kompyuter telefon xat ism yurak qo'l ko'z bosh oyoq quloq og'iz yuz quyosh yulduz osmon yer daryo dengiz tog' bog' " +
      "gul daraxt barg ovqat choy olma uzum qovun tarvuz qor yomg'ir shamol bahor yoz kuz qish ertalab kechqurun tun ilm fan tarix " +
      "kelajak orzu maqsad mehnat baxt sabr qadam bilim ustoz o'quvchi dars daftar qalam ruchka sinf javob topshiriq imtihon natija " +
      "yutuq g'alaba o'yin musiqa qo'shiq rasm kino san'at sport futbol shaxmat yugur sakra suz o'rgan eslab qol unut top yo'qot " +
      "sotib sot narx pul bozor do'kon ish haqi oila mehmon to'y bayram dam olish sayohat poyezd mashina avtobus samolyot ko'cha " +
      "ko'prik bino xalq vatan mustaqil erkin tinch do'stlik hurmat odob halol to'g'ri rost yolg'on aqlli dono kuchli sog'lom quvnoq").split(" "),
    ru: ("и в не на я быть он с что а по это она этот к но они мы как из у который то за свой весь год от так о для ты же все " +
      "тот мочь вы человек такой его сказать только или еще бы себя один как уже до время если сам когда другой вот говорить наш " +
      "мой знать стать при чтобы дело жизнь кто первый очень два день её новый рука даже во со раз где там под можно ну какой после " +
      "их работа без самый потом надо хотеть ли слово идти большой должен место иметь ничто то сейчас тут лицо каждый друг нет теперь " +
      "ни глаз тоже тогда видеть вопрос через да здесь дом да сторона какой-то думать сделать страна жить чем мир об последний случай " +
      "голова более делать что-то смотреть ребенок просто конечно сила российский конец перед несколько вид система всегда основной " +
      "друг город история семья книга школа вода земля утро вечер ночь неделя месяц солнце небо море лес дорога окно дверь стол " +
      "машина музыка игра урок учитель ученик язык правда ответ улица хлеб чай яблоко цвет белый черный красный зеленый синий " +
      "быстро медленно легко трудно хорошо плохо сегодня завтра вчера всегда никогда часто иногда вместе один два три четыре пять").split(" ")
  };

  const quotes = {
    en: [
      "Actions speak louder than words.",
      "A journey of a thousand miles begins with a single step.",
      "Practice makes perfect.",
      "Where there is a will, there is a way.",
      "The early bird catches the worm.",
      "Better late than never.",
      "Knowledge is power.",
      "Time and tide wait for no man.",
      "Every cloud has a silver lining.",
      "Slow and steady wins the race.",
      "Two heads are better than one.",
      "Do not count your chickens before they hatch.",
      "Rome was not built in a day.",
      "The pen is mightier than the sword.",
      "Honesty is the best policy.",
      "Fortune favors the bold.",
      "When in Rome, do as the Romans do.",
      "Do not judge a book by its cover.",
      "Look before you leap.",
      "Many hands make light work.",
      "Necessity is the mother of invention.",
      "Strike while the iron is hot."
    ],
    uz: [
      "Bilim baxt keltirar, bilimsizlik taxt ketkazar.",
      "Mehnat qilsang, rohat ko'rasan.",
      "Ko'p o'qigan ko'p biladi.",
      "Sabr tagi sariq oltin.",
      "Daraxt mevasidan, inson mehnatidan bilinar.",
      "Til qilichdan o'tkir.",
      "Yaxshi so'z jon ozig'i.",
      "Oz-oz o'rganib dono bo'lur, qatra-qatra yig'ilib daryo bo'lur.",
      "Vaqting ketdi, baxting ketdi.",
      "Ilm olish igna bilan quduq qazishdek.",
      "Hunar hunardan unar.",
      "O'qigan o'g'il o'zar.",
      "Yolg'onning umri qisqa.",
      "Odobni odobsizdan o'rgan.",
      "Birlashgan o'zar, birlashmagan to'zar.",
      "Ehtiyot bo'lsang, ehtiyoj bo'lmas.",
      "Ishlagan tishlaydi.",
      "Ming eshitgandan bir ko'rgan yaxshi.",
      "Yetti o'lchab, bir kes.",
      "Do'st achitib gapirar, dushman kuldirib.",
      "Suv keltirgan bir, ko'zani sindirgan bir.",
      "Bir yigitga yetmish hunar oz."
    ],
    ru: [
      "Повторение — мать учения.",
      "Без труда не выловишь и рыбку из пруда.",
      "Тише едешь — дальше будешь.",
      "Век живи — век учись.",
      "Не откладывай на завтра то, что можно сделать сегодня.",
      "Ученье — свет, а неученье — тьма.",
      "Терпение и труд всё перетрут.",
      "Семь раз отмерь, один раз отрежь.",
      "Делу время, потехе час.",
      "Лучше поздно, чем никогда.",
      "Не имей сто рублей, а имей сто друзей.",
      "Друг познаётся в беде.",
      "Глаза боятся, а руки делают.",
      "Кто рано встаёт, тому Бог подаёт.",
      "Слово не воробей, вылетит — не поймаешь.",
      "Москва не сразу строилась.",
      "Где хотенье, там и уменье.",
      "Под лежачий камень вода не течёт."
    ]
  };

  root.TZWords = { words, quotes };
})(window);
