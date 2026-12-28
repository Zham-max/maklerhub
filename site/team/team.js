(function () {
  var API =
    location.hostname !== "maklerhub.ru" && location.hostname !== "www.maklerhub.ru"
      ? ""
      : "https://script.google.com/macros/s/AKfycbwPZ63b8VVdmyiZOElytRnPbXFL4ycveNDJwBJKHp0BiWi5T-nv0MUMvmPfzCy0Y1kK/exec?k=maklerhub"; /* вставьте сюда адрес из Apps Script вместе с ?k=ВАШ_ПАРОЛЬ */
  window.openTeam58(API,function(){
  var $ = function (i) {
    return document.getElementById(i);
  };
  const paths = {
    plus: "M12 4v16M4 12h16",
    bell: "M6 10a6 6 0 0 1 12 0q0 5 3 7H3q3-2 3-7M10 20q2 2 4 0M12 2v2",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
    next: "M9 5l7 7-7 7",
    back: "M21 12H3m7-7-7 7 7 7",
    video: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z",
    close: "M6 6l12 12M6 18L18 6",
    folder: "M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM3 10h18",

    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5",
    moon: "M20.8 14.2A9.2 9.2 0 0 1 9.8 3.1a9.2 9.2 0 1 0 11 11.1Z",
    tasks: "M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9",
    more: "M4 12h.1M12 12h.1M20 12h.1",
    menu: "M3 5h18M3 12h18M3 19h18",
    cal: "M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2",
    chat: "M5 17l-2 4 6-2h7a6 6 0 0 0 6-6v-3a6 6 0 0 0-6-6H9a6 6 0 0 0-6 6v3q0 3 2 4M8 10h9m-9 4h5",
    discussion: "M4 4h16v13H9l-5 4z M8 9h8 M8 13h5", posts: "M3 4h18v16H3z M7 9h10M7 14h6", leads: "M4 4h16v5l-6 6v5h-4v-5L4 9z", meet: "M5 3h15v18H5z M3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h4",
    plan: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4",
    str: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4",
    kb: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
    team: "M15 21v-2a6 5 0 0 0-12 0v2m9-14a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 4a3 3 0 0 1 0 6m1 4q5 1 4 7",
    sound: "M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12",
    mute: "M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5",
  };
  function glyph(key) {
    return (
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[key] +
      '"/></svg>'
    );
  }
  function setTheme(light) {
    const mode = light ? "light" : "dark";
    document.documentElement.dataset.theme = mode;
    const button = $("theme");
    button.innerHTML = glyph(light ? "moon" : "sun");
    button.title = light ? "Включить ночную тему" : "Включить дневную тему";
    button.setAttribute("aria-label", button.title);
    document.querySelector('meta[name="theme-color"]').content = light ? "#f3f7fa" : "#10141e";
  }
  setTheme(document.documentElement.dataset.theme === "light");
  $("theme").onclick = () => {
    setTheme(document.documentElement.dataset.theme !== "light");
    try {
      localStorage.setItem("mh_team_theme", document.documentElement.dataset.theme);
    } catch {}
  };
  let navKey = "";
  function drawTeam() {
    const key = JSON.stringify(E);
    if (key !== navKey) {
      navKey = key;
      $("tm").innerHTML =
        "<span>Команда</span>" +
        E.map(
          (e, i) =>
            '<button data-v="' +
            esc(e[0]) +
            '"><i class="initial c' +
            (i % 4) +
            '">' +
            esc(e[1][0]) +
            "</i>" +
            esc(e[1]) +
            "</button>",
        ).join("");
    }
    $("top")
      .querySelectorAll("button")
      .forEach((b) => {
        const active = b.dataset.v === V;
        b.classList.toggle("on", active);
        if (active) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
    const tab = E.some((e) => e[0] === V) ? "tasks" : ["cal", "chat"].includes(V) ? V : "more";
    for (const button of dockButtons) {
      if (button.dataset.tab === tab) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    $("page").textContent =
      {
        team: "Команда",
        chat: "Общий чат",
        cal: "Календарь",
        discussion: "Комментарии", posts: "Публикации MAX", leads: "Лиды", meet: "Блокнот",
        str: "Структуры",
        kb: "База знаний",
        plan: "Общий план",
      }[V] || "Мой день";
  }
  const dockButtons = $("dock").querySelectorAll("button");
  let menuTrigger = $("menu");
  for (const button of dockButtons) {
    const tab = button.dataset.tab;
    button.insertAdjacentHTML("afterbegin", glyph(tab));
    if (tab === "more") continue;
    if (tab === "plus") {
      button.onclick = quickMenu;
      continue;
    }
    button.onclick = () => {
      const target = tab === "tasks" ? (E.some((e) => e[0] === cur) ? cur : E[0][0]) : tab;
      if (V === target && !(tab === "tasks" && sub !== "today") && !(tab === "cal" && DAY)) {
        window.scrollTo(0, 0);
        return;
      }
      FID = DAY = 0;
      show(target);
    };
  }
  function menuState(open) {
    $("more").setAttribute("aria-expanded", String(open));
    $("dock").inert = open;
    document.querySelector("main").inert = open;
    document.body.classList.toggle("open", open);
    $("shade").hidden = !open;
    $("menu").setAttribute("aria-expanded", String(open));
    $("rail").inert = !open && matchMedia("(max-width: 860px)").matches;
  }
  $("menu").innerHTML = glyph("menu");
  $("top")
    .querySelectorAll("[data-v]")
    .forEach((b) => b.insertAdjacentHTML("afterbegin", glyph(b.dataset.v)));
  $("more").onclick = $("menu").onclick = (event) => {
    menuTrigger = event.currentTarget;
    menuState(true);
    ($("top").querySelector(".on") || $("top").querySelector("button")).focus();
  };
  $("shade").onclick = () => {
    menuState(false);
    menuTrigger.focus();
  };
  matchMedia("(max-width: 860px)").addEventListener("change", () => menuState(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("shade").hidden) $("shade").click();
    if (e.key === "Enter" && !e.isComposing && e.target.matches(".a-t")) addTask(e.target.closest(".addf"));
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-quick")) $("emp").querySelector(".a-t").focus();
    if (b.dataset.pick) {
      sel = b.dataset.pick;
      F = cur;
      DAY = 1;
      show("cal");
    }
  });
  function progress(tasks, td) {
    const today = tasks.filter((t) => t.date === td),
      done = today.filter((t) => t.done).length;
    const rate = today.length ? Math.round((100 * done) / today.length) : 0;
    return (
      '<div class="progress"><div class="ring" style="--rate:' +
      rate +
      '%"><b>' +
      rate +
      "%</b></div><div>Выполнено<strong>" +
      done +
      " из " +
      today.length +
      "</strong></div></div>"
    );
  }
  function weekBar(tasks, td) {
    const booked = new Set(tasks.filter((t) => !t.done).map((t) => t.date));
    return (
      '<div class="week">' +
      weekDays()
        .map(
          (d, i) =>
            '<button data-pick="' +
            d +
            '" aria-label="' +
            lab(d) +
            '" class="' +
            (d === td ? "today " : "") +
            (booked.has(d) ? "booked" : "") +
            '">' +
            ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][i] +
            "<b>" +
            Number(d.slice(-2)) +
            "</b></button>",
        )
        .join("") +
      "</div>"
    );
  }

  // Команда и исходные справочники
  var E = [
    ["zh", "Жамьян", "Верификация, оферты, техчасть"],
    ["ar", "Арюна", "Руководитель: застройщики и стратегия"],
    ["al", "Алтана", "Агентства, консультации, контент"],
  ];
  var LV = ["Ответственный", "Исполнитель", "Помогаю"];
  var ZONE = {
    zh: {
      own: [
        "Верификация и оферты: все зарегистрированные риелторы проходят верификацию и подписывают оферту (5–10 верификаций в неделю)",
        "ЖК в платформе: данные, заявки и брони заведены без ошибок, пилотный ЖК готов",
        "Техническая часть платформы и поддержка агентов по вопросам платформы",
        "Вечерние отчёты команды: приходят вовремя, итоги видны",
        "Контент и публикации в Максе (261 риелтор): посты и видео по рубрикам",
      ],
      doit: [
        "Звонки по заявкам и зарегистрированным без верификации",
        "Подтверждает верификации, отправляет и собирает оферты",
        "Загружает и обновляет ЖК",
        "Готовит материалы для застройщиков и Иркутска: одностраничник, презентация, видеоуроки",
        "Проводит групповые видеозвонки с агентствами",
        "Публикует посты и видео в Максе по рубрикам, каждый пост заканчивается одним действием",
        "Держит в закрепе Макса ссылку на регистрацию и верификацию",
      ],
      dec: [
        "Порядок звонков и верификаций на день",
        "Тексты скриптов, сообщений и памяток",
        "Какие данные и в каком виде вносятся в платформу",
      ],
      pass: [
        "Условия для застройщиков и пилота: согласует с Арюной",
        "Агентства с выездов передаёт Алтане, чтобы она довела их до оферты",
        "Instagram и материалы для него: Алтана",
        "Условия, которые попадают в публикации, согласует с Арюной",
      ],
    },
    ar: {
      own: [
        "Договоры с застройщиками: пилот на один ЖК и регламент работы",
        "Приоритеты недели и общий план: 3 главных результата",
        "Нагрузка и состав команды: решение по людям после недели учёта",
        "Поездка в Иркутск: цели, состав, итоги",
        "Четыре цифры: верификации, оферты, встречи с застройщиками, заявки",
      ],
      doit: [
        "Ведёт переговоры: 2–3 встречи или звонка с застройщиками в неделю",
        "В понедельник выбирает 3 главных результата недели, остальное ставит на паузу",
        "Читает вечерние отчёты и снимает «что мешает» к утренней планёрке",
        "В пятницу смотрит четыре цифры и итоги недели",
      ],
      dec: [
        "Условия пилота: какой ЖК, что обещаем, сроки, реклама",
        "Что идёт на паузу при перегрузе",
        "Кого подключать к поездке в Иркутск",
      ],
      pass: [
        "Технические детали и материалы для застройщиков: Жамьян",
        "Контакты агентств и обратная связь риелторов: Алтана",
      ],
    },
    al: {
      own: [
        "Закреплённые агентства: от первой встречи до оферты и первой заявки",
        "Контент в Instagram",
        "Консультации риелторов, в том числе по ПВ и программе «Бонус»",
        "Контакты лидеров агентств, база для Иркутска",
      ],
      doit: [
        "Выезжает в агентства и ведёт их до оферты",
        "Консультирует риелторов",
        "Ведёт посты и видео в Instagram по рубрикам",
        "По четвергам превращает частые вопросы в контент",
        "Передаёт входящие из Instagram команде в тот же день",
        "Ходит на встречи с застройщиками как голос риелторов",
        "Передаёт новые контакты в вечернем отчёте",
      ],
      dec: ["График выездов", "Темы постов внутри рубрик", "Каких агентств вести в первую очередь"],
      pass: [
        "Условия пилота и программ публикует после согласования с Арюной",
        "Верификации, оферты и технические вопросы передаёт Жамьяну",
        "Материалы для публикации в Максе передаёт Жамьяну",
      ],
    },
  };
  var COL = { zh: "var(--lake)", ar: "var(--amber)", al: "var(--ok)" };
  var MON = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ];
  var NUMS = [
    ["calls", "Звонков"],
    ["regs", "Регистраций"],
    ["verif", "Верификаций"],
    ["offers", "Оферт подписано"],
    ["posts", "Постов и видео"],
    ["meets", "Встреч"],
  ];
  var SEED = [
    [
      "zh",
      "Выгрузить зарегистрированных без верификации и без оферты, назначить дозвон по списку",
      "2026-12-03",
      0,
    ],
    ["zh", "Написать один скрипт звонка и шаблон сообщения: видеоурок, ссылка, оферта", "2026-12-03", 0],
    ["zh", "Закрепить в Максе пост со ссылкой на регистрацию и верификацию", "2026-12-03", 1],
    ["zh", "Вести учёт времени: часы по четырём категориям в вечернем отчёте", "2026-12-03", 1],
    [
      "zh",
      "Контент-план для Макса на 7–11 декабря: рубрики по дням, в каждом посте одно действие",
      "2026-12-04",
      0,
    ],
    [
      "zh",
      "Собрать комплект для Иркутска: презентация, одностраничник с цифрами, ссылка и QR, образец оферты, видеоурок",
      "2026-12-04",
      0,
    ],
    [
      "zh",
      "Иркутск: встречи, регистрация риелторов на месте, итог каждой встречи записать сразу",
      "2026-12-07",
      2,
    ],
    ["zh", "Подтвердить верификации и отправить оферты тем, кто зарегистрировался в Иркутске", "2026-12-08", 0],
    [
      "zh",
      "Оформить пилотный ЖК в платформе: данные, цены, порядок заявки и брони (после решения по пилоту)",
      "2026-12-09",
      0,
    ],
    [
      "zh",
      "Групповой видеозвонок 30 минут с агентством: регистрация, верификация, заявка на бронь",
      "2026-12-10",
      0,
    ],
    ["zh", "Недельная сводка: верификации, оферты, где застряли", "2026-12-11", 0],
    ["zh", "Контент-план для Макса на 14–18 декабря", "2026-12-14", 0],
    [
      "zh",
      "Три повторяющихся вопроса агентов превратить в видеоурок или памятку для базы знаний",
      "2026-12-15",
      1,
    ],
    ["zh", "Загрузить остальные ЖК в платформу после запуска пилота", "2026-12-16", 1],
    ["zh", "Второй групповой видеозвонок с агентством", "2026-12-17", 1],
    ["zh", "Недельная сводка: верификации и оферты", "2026-12-18", 0],
    ["zh", "Контент-план для Макса на 21–25 декабря", "2026-12-21", 0],
    [
      "zh",
      "Проверить в платформе путь заявки, брони и выплаты на первой реальной сделке, записать ошибки",
      "2026-12-22",
      0,
    ],
    ["zh", "Контент-план для Макса на 28–31 декабря и январь", "2026-12-28", 0],
    ["zh", "Итоги месяца: верификации, оферты, публикации, часы по категориям", "2026-12-30", 0],
    ["ar", "Определить цели и состав поездки в Иркутск: с кем встречаемся, что считаем успехом", "2026-12-03", 0],
    ["ar", "Выбрать 3 главных результата недели, остальное поставить на паузу", "2026-12-03", 0],
    [
      "ar",
      "Выбрать 1–2 застройщиков и подготовить предложение: цифры, пилот с оплатой за результат, реклама ЖК как бонус",
      "2026-12-04",
      0,
    ],
    ["ar", "Решить условия пилота: какой ЖК, сроки, что обещаем, как считаем результат", "2026-12-04", 0],
    ["ar", "Назначить встречи с застройщиками в Иркутске и на следующей неделе", "2026-12-04", 0],
    ["ar", "Иркутск: встречи с застройщиками, презентация платформы, договорённости", "2026-12-07", 0],
    ["ar", "Итоги Иркутска: кто согласен, следующий шаг и срок по каждому", "2026-12-08", 0],
    ["ar", "Переговоры с застройщиками в Улан-Удэ: 2–3 встречи или звонка", "2026-12-09", 0],
    [
      "ar",
      "Решение по нагрузке и людям по итогам недели учёта: что автоматизировать, что отложить, нужен ли человек",
      "2026-12-10",
      0,
    ],
    ["ar", "Четыре цифры недели: верификации, оферты, встречи с застройщиками, заявки", "2026-12-11", 0],
    ["ar", "Выбрать 3 главных результата недели 14–18 декабря", "2026-12-14", 0],
    ["ar", "Подписать договор и регламент по пилоту, если застройщик согласен", "2026-12-15", 0],
    ["ar", "Запустить пилот: ЖК, срок, порядок заявок, реклама в каналах", "2026-12-16", 0],
    ["ar", "Четыре цифры недели и итог", "2026-12-18", 0],
    ["ar", "Выбрать 3 главных результата недели 21–25 декабря", "2026-12-21", 0],
    ["ar", "Разбор первой заявки или сделки по пилоту: что сработало, что исправить", "2026-12-24", 0],
    ["ar", "Выбрать приоритеты на последнюю неделю года", "2026-12-28", 0],
    ["ar", "Итоги месяца и план на январь: цели, приоритеты, нагрузка команды", "2026-12-30", 0],
    ["al", "Записывать все свои задачи и время в вечернем отчёте", "2026-12-03", 1],
    [
      "al",
      "Закрепить за собой агентства: список и статус каждого (встреча, верификация, оферта, заявка)",
      "2026-12-03",
      0,
    ],
    ["al", "Входящие из Instagram передавать команде в тот же день", "2026-12-03", 1],
    ["al", "Список агентств и контактов лидеров для Иркутска, приоритетные встречи", "2026-12-04", 0],
    ["al", "Контент-план для Instagram на 7–11 декабря по рубрикам", "2026-12-04", 0],
    ["al", "Иркутск: встречи в агентствах, регистрация риелторов, контакты лидеров", "2026-12-07", 1],
    ["al", "Разослать участникам встреч в Иркутске материалы и следующий шаг", "2026-12-08", 1],
    ["al", "Передать новые контакты и агентства Жамьяну на верификацию и оферты", "2026-12-08", 2],
    ["al", "Встреча с застройщиком вместе с Арюной: вопросы риелторов и примеры", "2026-12-09", 2],
    ["al", "Пост или видео по трём частым вопросам про ПВ и «Бонус»", "2026-12-10", 1],
    ["al", "Выезд в агентство в Улан-Удэ: презентация платформы, регистрация риелторов", "2026-12-11", 0],
    ["al", "Контент-план для Instagram на 14–18 декабря", "2026-12-14", 0],
    ["al", "Дожать закреплённые агентства до оферты", "2026-12-15", 0],
    ["al", "Пост или видео по частым вопросам про ПВ и «Бонус»", "2026-12-17", 1],
    ["al", "Сопровождение первой заявки на бронь: консультация риелтора", "2026-12-18", 0],
    ["al", "Контент-план для Instagram на 21–25 декабря", "2026-12-21", 0],
    ["al", "Собрать обратную связь риелторов по платформе: 5 вопросов для Арюны", "2026-12-22", 1],
    ["al", "Пост или видео по частым вопросам про ПВ и «Бонус»", "2026-12-24", 1],
    ["al", "Контент-план для Instagram на 28–31 декабря и январь", "2026-12-28", 0],
    ["al", "Итоги месяца по агентствам: сколько с офертой, заявками, что мешает", "2026-12-30", 0],
  ];
  var KCAT = ["Шаблоны", "Регламенты", "Видеоуроки", "Скрипты и памятки", "Для застройщиков"];
  var KBSEED = [
    ["Шаблоны", "Оферта: образец для агентов"],
    ["Шаблоны", "Договор с застройщиком: образец"],
    ["Регламенты", "Регламент работы с застройщиками"],
    ["Регламенты", "Заявка, бронь и показ: порядок"],
    ["Регламенты", "Сделка: ДДУ, эскроу, выплата комиссии за 72 часа"],
    ["Видеоуроки", "Как пройти верификацию"],
    ["Видеоуроки", "Как подать заявку и загрузить ДДУ"],
    ["Видеоуроки", "Записи видеозвонков с агентствами"],
    ["Скрипты и памятки", "Скрипт звонка риелтору"],
    ["Скрипты и памятки", "Памятка по верификации"],
    ["Скрипты и памятки", "Частые вопросы по ПВ и «Бонусу»"],
    ["Для застройщиков", "Одностраничник с цифрами"],
    ["Для застройщиков", "Презентация платформы"],
  ];

  // Локальные данные
  var S = { tasks: [], rep: {}, n: 0, seeded: 0 };
  try {
    var j = localStorage.getItem("mh2");
    if (j) S = JSON.parse(j);
  } catch (e) {}
  if (!S.seeded) {
    S.tasks = SEED.map(function (s, i) {
      return { id: i + 1, emp: s[0], title: s[1], date: s[2], lvl: s[3], done: false };
    });
    S.n = SEED.length;
    S.seeded = 1;
    S.rep = S.rep || {};
  }
  if (!S.kb) {
    S.kb = KBSEED.map(function (k) {
      return { id: ++S.n, cat: k[0], title: k[1], url: "" };
    });
  }
  if (!S.exp) S.exp = [];
  function ensureMeet() {
    if (!S.ml || !S.ml.length) {
      S.ml = [
        { id: 9001, name: "Агентства", label: "Сколько риелторов" },
        { id: 9002, name: "Застройщики", label: "ЖК и проекты" },
      ];
      if (!S.mt || !S.mt.length)
        S.mt = [
          {
            id: 9003,
            l: 9002,
            name: "Домстрой Иркутск",
            contact: "Светлана",
            phone: "",
            date: "2026-12-08",
            time: "",
            n: "",
            note: "Встреча 8 декабря, приехать к 13:00 (окно 10:00–13:00). Согласовано в переписке с Арюной.",
            st: 2,
            emp: "zh",
          },
        ];
    }
    if (!S.mt) S.mt = [];
  }

  if (!S.zone) S.zone = JSON.parse(JSON.stringify(ZONE));
  var TC = ["#5db8d6", "#e8b64a", "#5fcf9a", "#e58bb0", "#b79cf0", "#f0905f"];
  if (!S.team || !S.team.length)
    S.team = E.map(function (e) {
      return { id: e[0], name: e[1], role: e[2], color: COL[e[0]], boss: e[0] === "ar" };
    });
  function syncTeam() {
    E.length = 0;
    S.team.forEach(function (m) {
      E.push([m.id, m.name || "Без имени", m.role || ""]);
      COL[m.id] = m.color || TC[0];
      S.zone[m.id] = S.zone[m.id] || { own: [], doit: [], dec: [], pass: [] };
    });
  }
  function bossId() {
    return (
      S.team.filter(function (m) {
        return m.boss;
      })[0] || S.team[0]
    ).id;
  }
  syncTeam();

  ensureMeet();

  // Обмен с Apps Script
  const teamRequest=window.team58?.request||window.fetch.bind(window);
  var R = 0,
    dirty = 0,
    pt = 0,
    busy = 0;
  // запрос с ограничением по времени: зависшее соединение не должно останавливать синхронизацию
  function jf(u, o, ms) {
    var c = window.AbortController ? new AbortController() : null,
      t;
    o = o || {};
    if (c) o.signal = c.signal;
    return Promise.race([
      teamRequest(u, o).then(function (r) {
        return r.json();
      }),
      new Promise(function (_, no) {
        t = setTimeout(function () {
          if (c) c.abort();
          no(new Error("timeout"));
        }, ms || 20000);
      }),
    ]).then(
      function (j) {
        clearTimeout(t);
        return j;
      },
      function (e) {
        clearTimeout(t);
        throw e;
      },
    );
  }

  let saveTimer;
  let localCopy = null;
  function lsSave() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      const data = JSON.stringify(S);
      localStorage.setItem("mh2", data);
      localCopy = data;
    } catch (e) {
      setSt("Не удалось сохранить на устройстве");
    }
  }
  function saveInput() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(lsSave, 180);
    schedulePush();
  }
  function flushInput() {
    if (saveTimer) lsSave();
  }
  window.addEventListener("pagehide", flushInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushInput();
  });
  function sv() {
    observeEvents();
    lsSave();
    schedulePush();
  }
  function schedulePush() {
    if (API) {
      dirty = 1;
      clearTimeout(pt);
      pt = setTimeout(push, 400);
    }
  }
  var lastId = 0;
  function uid() {
    return (lastId = Math.max((lastId || 0) + 1, Date.now() * 100 + Math.floor(Math.random() * 100)));
  }
  function setSt(t) {
    $("sync").textContent = t;
    $("sync").classList.toggle("good", t === "Синхронизировано");
  }
  function mapOf(a) {
    var o = {};
    (a || []).forEach(function (x) {
      o[x.id] = x;
    });
    return o;
  }
  function sh() {
    return {
      bot: S.bot,
      team: S.team,
      tasks: S.tasks,
      kb: S.kb,
      exp: S.exp,
      rep: S.rep,
      zone: S.zone,
      ml: S.ml,
      mt: S.mt,
      ph: S.ph || {},
      fo: S.fo || {},
      pg: S.pg || {},
      ch: S.ch || {},
      n: S.n,
    };
  }
  function baseOf(d, clone = true) {
    const result = {
      tasks: mapOf(d.tasks),
      kb: mapOf(d.kb),
      exp: mapOf(d.exp),
      ml: mapOf(d.ml),
      mt: mapOf(d.mt),
      team: mapOf(d.team),
      rep: d.rep || {},
      zone: d.zone || {},
      ph: d.ph || {},
      fo: d.fo || {},
      pg: d.pg || {},
      ch: d.ch || {},
    };
    return clone ? structuredClone(result) : result;
  }
  function mg(b, l, r) {
    var o = {},
      ks = {},
      k;
    [b, l, r].forEach(function (m) {
      for (k in m) ks[k] = 1;
    });
    for (k in ks) {
      var v = JSON.stringify(l[k]) === JSON.stringify(b[k]) ? r[k] : l[k];
      if (v !== undefined) o[k] = v;
    }
    return o;
  }
  function apply(rem) {
    if (!S.base) {
      S.tasks = rem.tasks || [];
      S.kb = rem.kb || S.kb;
      S.exp = Object.values(Object.assign({}, mapOf(S.exp), mapOf(rem.exp)));
      S.rep = rem.rep || {};
      S.zone = rem.zone || S.zone;
      S.ml = rem.ml || S.ml;
      S.mt = rem.mt || S.mt;
    } else {
      var b = S.base;
      S.tasks = Object.values(mg(b.tasks, mapOf(S.tasks), mapOf(rem.tasks)));
      S.kb = Object.values(mg(b.kb, mapOf(S.kb), mapOf(rem.kb)));
      S.exp = Object.values(mg(b.exp || {}, mapOf(S.exp), mapOf(rem.exp)));
      S.rep = mg(b.rep, S.rep, rem.rep || {});
      S.zone = mg(b.zone, S.zone, rem.zone || {});
      if (rem.ml !== undefined) S.ml = Object.values(mg(b.ml || {}, mapOf(S.ml), mapOf(rem.ml)));
      if (rem.mt !== undefined) S.mt = Object.values(mg(b.mt || {}, mapOf(S.mt), mapOf(rem.mt)));
    }
    if (rem.team && rem.team.length) {
      S.team = S.base && S.base.team ? Object.values(mg(S.base.team, mapOf(S.team), mapOf(rem.team))) : rem.team;
      if (!S.team.length) S.team = rem.team;
    }
    if (rem.bot) S.bot = rem.bot;
    syncTeam();
    S.ph = S.base ? mg(S.base.ph || {}, S.ph || {}, rem.ph || {}) : Object.assign({}, S.ph, rem.ph);
    S.fo = S.base ? mg(S.base.fo || {}, S.fo || {}, rem.fo || {}) : Object.assign({}, S.fo, rem.fo);
    S.pg = S.base ? mg(S.base.pg || {}, S.pg || {}, rem.pg || {}) : Object.assign({}, S.pg, rem.pg);
    S.ch = S.base ? mg(S.base.ch || {}, S.ch || {}, rem.ch || {}) : Object.assign({}, S.ch, rem.ch);
    ensureMeet();
    S.n = Math.max(S.n, rem.n || 0);
    S.base = baseOf(rem);
    lsSave();
    observeEvents();
  }

  // Чат
  /* общий чат: сообщения лежат в S.ch и синхронизируются вместе с остальными данными; файлы уходят на Диск через скрипт */
  var CHF = [],
    CHB = 0,
    CHSTICK = 1,
    CHSEL = "",
    CHRE = "",
    CHFROM = 0,
    CHNEW = 0,
    CHN0 = 0,
    CHT = document.title,
    CHEM = ["👍", "❤️", "😂", "🔥", "✅"];
  function chMe() {
    try {
      return window.team58?.user || localStorage.getItem("mh_me") || "";
    } catch (e) {
      return "";
    }
  }
  function chMsgs() {
    var c = S.ch || {};
    return Object.keys(c)
      .map(function (k) {
        return { id: k, a: c[k].a, t: c[k].t, d: c[k].d, f: c[k].f, r: c[k].r, q: c[k].q };
      })
      .sort(function (x, y) {
        return x.d - y.d;
      });
  }
  function chSeenGet() {
    try {
      return +localStorage.getItem("mh_chseen") || 0;
    } catch (e) {
      return 0;
    }
  }
  function chSeen() {
    var a = chMsgs();
    if (!a.length) return;
    try {
      localStorage.setItem("mh_chseen", String(a[a.length - 1].d));
    } catch (e) {}
  }
  function chBadge() {
    var me = chMe(),
      s = chSeenGet(),
      n = Object.values(S.ch || {}).reduce(function (n, m) {
        return n + Number(m.d > s && m.a !== me);
      }, 0);
    for (const b of [$("chbd"), $("mobileCount")]) {
      b.textContent = n > 99 ? "99+" : n;
      b.hidden = !n;
    }
    document.title = (n ? "(" + n + ") " : "") + CHT;
    updateUnread(n);
  }
  function chDay(d) {
    var k = iso(new Date(d)),
      t = iso(new Date());
    if (k === t) return "Сегодня";
    if (k === iso(addD(new Date(), -1))) return "Вчера";
    return lab(k);
  }
  function chLink(h) {
    return h.replace(/(https?:\/\/[^\s<]+)/g, function (u) {
      var t = "",
        m = u.match(/[.,!?)»]+$/);
      if (m) {
        t = m[0];
        u = u.slice(0, -t.length);
      }
      return '<a href="' + u + '" target="_blank" rel="noopener">' + u + "</a>" + t;
    });
  }
  function chId(u) {
    var m = String(u).match(/\/d\/([\w-]+)/) || String(u).match(/[?&]id=([\w-]+)/);
    return m ? m[1] : "";
  }
  function chAtt(f) {
    return (f || [])
      .filter(function (x) {
        return x && /^https:\/\//i.test(x.u);
      })
      .map(function (x) {
        var n = esc(x.n || "файл"),
          u = esc(x.u),
          id = chId(x.u);
        if (/^image\//.test(x.t || "") && id)
          return (
            '<a class="cim" data-gid="' +
            esc(id) +
            '" href="' +
            u +
            '" target="_blank" rel="noopener"><img class="ci" loading="lazy" referrerpolicy="no-referrer" alt="' +
            n +
            '" src="https://drive.google.com/thumbnail?id=' +
            esc(id) +
            '&amp;sz=w800"></a>'
          );
        return (
          '<a class="cfl" href="' +
          u +
          '" target="_blank" rel="noopener">' +
          kIcon({ url: x.u, title: x.n || "", cat: "" }) +
          " " +
          n +
          "</a>"
        );
      })
      .join("");
  }
  function chHue(a) {
    var i = 0;
    E.forEach(function (e, j) {
      if (e[0] === a) i = j;
    });
    return (i * 110 + 190) % 360;
  }
  function chSnip(m) {
    return esc(String(m.t || (m.f && m.f.length ? "📎 " + (m.f[0].n || "файл") : "")).slice(0, 80));
  }
  function chList() {
    var me = chMe(),
      a = chMsgs(),
      by = {},
      h = "",
      pday = "",
      pa = "",
      ptm = 0,
      nw = 0;
    a.forEach(function (m) {
      by[m.id] = m;
    });
    if (!a.length) return '<p class="lead">Пока нет сообщений. Напишите первым 👋</p>';
    a.forEach(function (m) {
      var k = iso(new Date(m.d)),
        own = me && m.a === me,
        first = m.a !== pa || m.d - ptm > 300000 || k !== pday,
        sel = CHSEL === m.id,
        id = esc(m.id);
      if (k !== pday) {
        h += '<div class="cdy">' + esc(chDay(m.d)) + "</div>";
        pday = k;
      }
      if (!nw && CHFROM && m.d > CHFROM && m.a !== me) {
        h += '<div class="cnw" id="chnw">Новые сообщения</div>';
        nw = 1;
        first = true;
      }
      var q = m.q
        ? by[m.q]
          ? '<div class="cq" data-chgo="' +
            esc(m.q) +
            '"><b>' +
            esc(nm(by[m.q].a)) +
            "</b><br>" +
            chSnip(by[m.q]) +
            "</div>"
          : '<div class="cq">Сообщение удалено</div>'
        : "";
      var rx = m.r
        ? Object.keys(m.r)
            .filter(function (e) {
              return m.r[e] && m.r[e].length;
            })
            .map(function (e) {
              var mine = me && m.r[e].indexOf(me) > -1;
              return (
                '<button class="crx' +
                (mine ? " me" : "") +
                '" data-chrx="' +
                id +
                '" data-e="' +
                e +
                '">' +
                e +
                " " +
                m.r[e].length +
                "</button>"
              );
            })
            .join("")
        : "";
      var bar = sel
        ? '<div class="cbar">' +
          CHEM.map(function (e) {
            return '<button data-chrx="' + id + '" data-e="' + e + '">' + e + "</button>";
          }).join("") +
          '<button data-chre="' +
          id +
          '">↩ Ответить</button>' +
          (own ? '<button data-chdel="' + id + '">🗑</button>' : "") +
          "</div>"
        : "";
      h +=
        '<div class="cm' +
        (own ? " own" : "") +
        (first ? " f" : "") +
        '" id="cm_' +
        id +
        '" style="--h:' +
        chHue(m.a) +
        '">' +
        (own
          ? ""
          : first
            ? '<span class="cav">' + esc(String(nm(m.a)).charAt(0)) + "</span>"
            : '<span class="cav0"></span>') +
        '<div class="cw"><div class="cb' +
        (sel ? " sel" : "") +
        '" data-chm="' +
        id +
        '">' +
        (first && !own ? '<div class="cn">' + esc(nm(m.a)) + "</div>" : "") +
        q +
        (m.t ? chLink(esc(m.t)) : "") +
        chAtt(m.f) +
        '<div class="cti">' +
        new Date(m.d).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) +
        "</div></div>" +
        (rx ? '<div class="crs">' + rx + "</div>" : "") +
        bar +
        "</div></div>";
      pa = m.a;
      ptm = m.d;
    });
    return h;
  }
  function chDn() {
    var b = $("chdn"),
      l = $("chl");
    if (!b || !l) return;
    b.hidden = !(l.scrollHeight - l.scrollTop - l.clientHeight > 160);
    b.textContent = CHNEW ? "⬇ " + CHNEW : "⬇";
  }
  function chPaint(force) {
    var l = $("chl");
    if (!l) return;
    var near = force || l.scrollHeight - l.scrollTop - l.clientHeight < 80,
      n = chMsgs().length;
    l.innerHTML = chList();
    var nw = $("chnw");
    if (force === 2 && nw) {
      l.scrollTop = nw.offsetTop - 6;
      near = 0;
    } else if (near) l.scrollTop = l.scrollHeight;
    CHSTICK = near;
    if (near) CHNEW = 0;
    else if (n > CHN0 && force !== 2) CHNEW += n - CHN0;
    CHN0 = n;
    chDn();
    if (V === "chat") chSeen();
    chBadge();
  }
  function chGrow(t) {
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 140) + "px";
  }
  function chSay(t) {
    var e = $("chst");
    if (e) e.textContent = t || "";
  }
  function chQ() {
    var e = $("chq");
    if (!e) return;
    var m = CHRE && S.ch && S.ch[CHRE];
    if (!m) {
      CHRE = "";
      e.innerHTML = "";
      return;
    }
    e.innerHTML =
      '<div class="cqb"><span>↩ <b>' +
      esc(nm(m.a)) +
      "</b> " +
      chSnip(m) +
      '</span><button class="cx" data-chrq aria-label="Отменить ответ">×</button></div>';
  }
  function chReact(id, e) {
    var me = chMe();
    if (!me) {
      chSay("Выберите, кто вы, чтобы ставить реакции");
      var sl = $("chme");
      if (sl) sl.focus();
      return;
    }
    var m = S.ch && S.ch[id];
    if (!m) return;
    m.r = m.r || {};
    var a = (m.r[e] = m.r[e] || []),
      i = a.indexOf(me);
    if (i > -1) a.splice(i, 1);
    else a.push(me);
    if (!a.length) delete m.r[e];
    if (!Object.keys(m.r).length) delete m.r;
    CHSEL = "";
    sv();
    chPaint();
  }
  function chBox(a) {
    var d = document.createElement("div");
    d.className = "chlb";
    d.innerHTML =
      '<img alt="" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' +
      esc(a.dataset.gid) +
      '&amp;sz=w1600"><a href="' +
      esc(a.href) +
      '" target="_blank" rel="noopener">Открыть оригинал</a>';
    d.onclick = function (ev) {
      if (!ev.target.closest("a")) d.remove();
    };
    document.body.appendChild(d);
  }
  function chFiles() {
    var e = $("chf");
    if (!e) return;
    e.innerHTML = CHF.map(function (f, i) {
      return (
        '<span class="chp">📎 ' +
        esc(f.name || "файл") +
        ' <button class="cx" data-chrm="' +
        i +
        '" aria-label="Убрать файл">×</button></span>'
      );
    }).join("");
  }
  function chAdd(list) {
    var a = [].slice.call(list || []);
    if (!a.length) return;
    if (!API) {
      chSay("Загрузка файлов недоступна: нет связи с общим хранилищем");
      return;
    }
    var over = 0;
    a.forEach(function (f) {
      if (CHF.length < 5) CHF.push(f);
      else over = 1;
    });
    chSay(over ? "Не больше 5 файлов в одном сообщении" : "");
    chFiles();
  }
  /* большие фото уменьшаем перед загрузкой: быстрее и меньше места на Диске */
  function chPrep(f) {
    return new Promise(function (ok) {
      if (!/^image\/(jpe?g|png|webp|bmp)$/i.test(f.type) || f.size < 300000) return ok(f);
      var im = new Image(),
        u = URL.createObjectURL(f);
      im.onload = function () {
        var m = 1600,
          k = Math.min(1, m / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        var x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(
          function (b) {
            if (!b || b.size >= f.size) return ok(f);
            var n = (f.name || "foto").replace(/\.[^.]+$/, "") + ".jpg";
            try {
              ok(new File([b], n, { type: "image/jpeg" }));
            } catch (e) {
              b.name = n;
              ok(b);
            }
          },
          "image/jpeg",
          0.85,
        );
      };
      im.onerror = function () {
        URL.revokeObjectURL(u);
        ok(f);
      };
      im.src = u;
    });
  }
  function chUp(f) {
    if (!API) return Promise.reject(new Error("Файлы доступны только при подключении к серверу"));
    return chPrep(f).then(function (g) {
      if (g.size > 15 * 1048576) throw new Error(g.name + " больше 15 МБ");
      return read64(g)
        .then(function (d) {
          return teamRequest(API, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify({ upload: { name: g.name, type: g.type, data: d } }),
          });
        })
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          if (!j.ok || String(j.url).indexOf("https://") !== 0)
            throw new Error(j.error || "не удалось загрузить " + g.name);
          return { n: String(g.name).slice(0, 100), u: j.url, t: g.type || "" };
        });
    });
  }
  function renderChat() {
    var me = chMe(),
      dv = $("cht") ? $("cht").value : "";
    CHFROM = chSeenGet();
    CHSEL = "";
    $("chat").innerHTML =
      '<h2>Общий чат</h2><div class="card"><div class="chx"><div id="chl" class="chl"></div><button id="chdn" class="chdn" hidden aria-label="Вниз">⬇</button></div><div class="chw"><label for="chme">Пишете как</label><select id="chme"><option value="">выберите себя</option>' +
      E.map(function (e) {
        return (
          '<option value="' + esc(e[0]) + '"' + (e[0] === me ? " selected" : "") + ">" + esc(e[1]) + "</option>"
        );
      }).join("") +
      '</select></div><div id="chq"></div><div id="chf" class="chf"></div><div class="chc"><label class="act alt cat" title="Прикрепить файл или фото">📎<input type="file" multiple hidden data-chfile></label><textarea id="cht" maxlength="2000" rows="1" placeholder="Сообщение или @имя…" aria-label="Сообщение"></textarea><button class="act" data-chsend>Отправить</button></div><p class="chs" id="chst" role="status"></p><p class="chh">Нажмите на сообщение: реакция, ответ, удаление. Enter — отправить, Shift+Enter — новая строка. Фото можно вставить из буфера или перетащить в окно.</p></div>';
    var t = $("cht");
    if(window.team58&&$("chme"))$("chme").disabled=true;
    t.value = dv;
    chGrow(t);
    chFiles();
    chQ();
    chPaint(2);
  }
  function chSend() {
    if (CHB) return;
    var me = chMe(),
      t = $("cht"),
      v = t.value.trim();
    if (!me) {
      $("chme").focus();
      return;
    }
    if (!v && !CHF.length) {
      t.focus();
      return;
    }
    var fl = CHF.slice(),
      btn = document.querySelector("[data-chsend]"),
      re = CHRE;
    CHB = 1;
    if (btn) btn.disabled = true;
    if (fl.length) chSay("Загружаю файлы…");
    Promise.all(fl.map(chUp))
      .then(function (res) {
        S.ch = S.ch || {};
        var m = { a: me, t: v.slice(0, 2000), d: Date.now() };
        if (res.length) m.f = res;
        if (re && S.ch[re]) m.q = re;
        const msgId = uid();
        S.ch[msgId] = m;
        var ks = Object.keys(S.ch).sort(function (a, b) {
          return S.ch[a].d - S.ch[b].d;
        });
        while (ks.length > 300) delete S.ch[ks.shift()];
        CHF = [];
        CHRE = "";
        CHSEL = "";
        var t2 = $("cht");
        if (t2 && t2.value.trim() === v) {
          t2.value = "";
          chGrow(t2);
        }
        chFiles();
        chQ();
        chSay("");
        sv();
        chPaint(1);
      })
      .catch(function (e) {
        chSay("Не отправлено: " + (e && e.message ? e.message : "ошибка загрузки"));
      })
      .then(function () {
        CHB = 0;
        var b2 = document.querySelector("[data-chsend]");
        if (b2) b2.disabled = false;
      });
  }
  document.addEventListener("click", function (e) {
    var im = e.target.closest && e.target.closest("a.cim");
    if (im && V === "chat" && im.dataset.gid) {
      e.preventDefault();
      chBox(im);
      return;
    }
    if (V !== "chat") return;
    var q = e.target.closest(".cq[data-chgo]");
    if (q) {
      var el = $("cm_" + q.dataset.chgo);
      if (el) {
        el.scrollIntoView({ block: "center" });
        el.classList.add("flash");
        setTimeout(function () {
          el.classList.remove("flash");
        }, 1300);
      }
      return;
    }
    var b = e.target.closest("button");
    if (!b) {
      var cb = e.target.closest(".cb[data-chm]");
      if (cb && !e.target.closest("a")) {
        var id = cb.dataset.chm;
        CHSEL = CHSEL === id ? "" : id;
        chPaint();
      }
      return;
    }
    if (b.id === "chdn") {
      CHNEW = 0;
      var l = $("chl");
      l.scrollTop = l.scrollHeight;
      chDn();
    } else if (b.dataset.chsend !== undefined) chSend();
    else if (b.dataset.chrm !== undefined) {
      CHF.splice(+b.dataset.chrm, 1);
      chFiles();
    } else if (b.dataset.chrx) chReact(b.dataset.chrx, b.dataset.e);
    else if (b.dataset.chre) {
      CHRE = b.dataset.chre;
      CHSEL = "";
      chQ();
      chPaint();
      $("cht").focus();
    } else if (b.dataset.chrq !== undefined) {
      CHRE = "";
      chQ();
    } else if (b.dataset.chdel) {
      mConfirm(b, function () {
        if (S.ch) delete S.ch[b.dataset.chdel];
        CHSEL = "";
        sv();
        chQ();
        chPaint();
      });
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "chme") {
      if(window.team58){t.value=window.team58.user;return}
      try {
        localStorage.setItem("mh_me", t.value);
      } catch (x) {}
      chPaint();
    } else if (t.dataset && t.dataset.chfile !== undefined) {
      chAdd(t.files);
      t.value = "";
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "cht") chGrow(e.target);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var d = document.querySelector(".chlb");
      if (d) {
        d.remove();
        return;
      }
      if (V === "chat" && (CHRE || CHSEL)) {
        CHRE = "";
        CHSEL = "";
        chQ();
        chPaint();
      }
      return;
    }
    if (e.target.id !== "cht" || e.key !== "Enter" || e.isComposing) return;
    if (e.ctrlKey || e.metaKey || (!e.shiftKey && matchMedia("(pointer:fine)").matches)) {
      e.preventDefault();
      chSend();
    }
  });
  document.addEventListener("paste", function (e) {
    if (e.target.id !== "cht") return;
    var fs = [].slice.call((e.clipboardData && e.clipboardData.files) || []);
    if (fs.length) {
      e.preventDefault();
      chAdd(fs);
    }
  });
  document.addEventListener("dragover", function (e) {
    if (V === "chat") e.preventDefault();
  });
  document.addEventListener("drop", function (e) {
    if (V === "chat" && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      e.preventDefault();
      chAdd(e.dataTransfer.files);
    }
  });
  document.addEventListener(
    "scroll",
    function (e) {
      if (e.target.id === "chl") {
        var l = e.target;
        if (l.scrollHeight - l.scrollTop - l.clientHeight < 80) CHNEW = 0;
        chDn();
      }
    },
    true,
  );
  /* если картинка не открылась (нет доступа к Диску), показываем ссылку на файл; когда фото догрузилось, остаёмся внизу */
  document.addEventListener(
    "error",
    function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains("ci") && t.parentNode) {
        var a = document.createElement("a");
        a.className = "cfl";
        a.href = t.parentNode.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "🖼️ " + (t.alt || "фото");
        t.parentNode.replaceWith(a);
      }
    },
    true,
  );
  document.addEventListener(
    "load",
    function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains("ci") && CHSTICK) {
        var l = $("chl");
        if (l) l.scrollTop = l.scrollHeight;
      }
    },
    true,
  );
  chBadge();
  function rerender() {
    applyPages();
    chBadge();
    if (DR && DR.on) return;
    if (V === "chat") {
      chPaint();
      return;
    }
    var ae = document.activeElement;
    if (ae && ae.isContentEditable) return;
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    renderAll();
  }
  let confirmed54=null;
  function pull() {
    if (!API || document.hidden || !navigator.onLine || busy || dirty || saveTimer) return;
    busy = 1;
    var q = function (v) {
      return jf(API + (API.indexOf("?") > 0 ? "&" : "?") + (v ? "v=1&" : "") + "t=" + Date.now());
    };
    q(R > 0)
      .then(function (j) {
        if (!R || (j && (j.err || j.data !== undefined))) return j;
        if (j && !j.err && j.ver !== undefined && j.data === undefined && j.ver === R && R > 0) return null;
        return q(0);
      })
      .then(function (j) {
        busy = 0;
        if (j === null) {
          setSt("Синхронизировано");
          return;
        }
        if (j && j.err === "key") throw "key";
        if (!j || j.err || j.ver === undefined) throw 0;
        R = j.ver;
        confirmed54=j.data?JSON.stringify(j.data):null;
        if (!j.data) {
          dirty = 1;
          push();
          return;
        }
        const before = JSON.stringify(sh());
        apply(j.data);
        window.dispatchEvent(new Event("mh-team-ready"));
        if (JSON.stringify(sh()) !== before) rerender();
        if (JSON.stringify(baseOf(sh(), false)) !== JSON.stringify(S.base)) {
          dirty = 1;
          push();
        } else setSt("Синхронизировано");
      })
      .catch(function (e) {
        busy = 0;
        setSt(
          e === "key"
            ? "Ошибка: пароль на странице не совпадает с паролем в скрипте"
            : "Нет связи с общим хранилищем, повторяю…",
        );
      });
  }
  function push() {
    if (!API || !dirty) return;
    if (busy) {
      clearTimeout(pt);
      pt = setTimeout(push, 1000);
      return;
    }
    busy = 1;
    setSt("Сохраняю…");
    var payload = sh(),
      P = JSON.stringify(payload);
    if (R && confirmed54 === P) {
      busy = dirty = 0;
      setSt("Синхронизировано");
      return;
    }
    confirmed54=null;
    jf(
      API,
      {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: '{"ver":' + JSON.stringify(R) + ',"data":' + P + "}",
      },
      30000,
    )
      .then(function (j) {
        busy = 0;
        if (j.err === "key") throw "key";
        if (j.err === "busy") {
          clearTimeout(pt);
          pt = setTimeout(push, 2000);
          return;
        }
        if (j.ok) {
          R = j.ver;
          confirmed54=P;
          S.base = baseOf(JSON.parse(P), false);
          lsSave();
          if (JSON.stringify(sh()) === P) {
            dirty = 0;
            setSt("Синхронизировано");
          } else {
            clearTimeout(pt);
            pt = setTimeout(push, 800);
          }
        } else if (j.data) {
          confirmed54=JSON.stringify(j.data);
          R = j.ver;
          apply(j.data);
          rerender();
          push();
        } else throw 0;
      })
      .catch(function (e) {
        busy = 0;
        setSt(
          e === "key"
            ? "Не сохранено: пароль на странице не совпадает с паролем в скрипте"
            : "Не сохранено, нет связи. Повторю через 5 секунд, не закрывайте страницу",
        );
        clearTimeout(pt);
        pt = setTimeout(push, 5000);
      });
  }

  // Даты и задачи
  var pad = function (n) {
    return (n < 10 ? "0" : "") + n;
  };
  var iso = function (d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };
  var pd = function (s) {
    var a = s.split("-");
    return new Date(+a[0], a[1] - 1, +a[2]);
  };
  var lab = function (s) {
    return pd(s).toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
  };
  var addD = function (d, n) {
    var x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return "&#" + c.charCodeAt(0) + ";";
    });
  }
  function nm(k) {
    var m = E.filter(function (e) {
      return e[0] === k;
    })[0];
    return m ? m[1] : "—";
  }
  function byId(id) {
    return S.tasks.filter(function (t) {
      return t.id == id;
    })[0];
  }
  function on(emp, d) {
    return S.tasks
      .filter(function (t) {
        return (!emp || t.emp === emp) && t.date === d;
      })
      .sort(byTime);
  }
  function byTime(a, b) {
    var x = a.ord == null ? 1e9 : a.ord,
      y = b.ord == null ? 1e9 : b.ord;
    return x - y || (b.priority || 0) - (a.priority || 0) || (a.time || "99:99").localeCompare(b.time || "99:99");
  }
  function slots(a) {
    return a.length
      ? a
          .map(function (t) {
            return (
              '<div class="slot"><div class="tm' +
              (t.time ? "" : " no") +
              '">' +
              (t.time ? esc(t.time) : "без времени") +
              "</div>" +
              rowL(t) +
              "</div>"
            );
          })
          .join("")
      : '<p class="lead">На этот день задач нет.</p>';
  }
  function weekDays() {
    var t = new Date(),
      w = (t.getDay() + 6) % 7,
      a = [];
    for (var i = 0; i < 7; i++) a.push(iso(addD(t, i - w)));
    return a;
  }
  function optE(sel) {
    return E.map(function (e) {
      return '<option value="' + e[0] + '"' + (e[0] === sel ? " selected" : "") + ">" + esc(e[1]) + "</option>";
    }).join("");
  }
  function optL(sel) {
    return LV.map(function (l, i) {
      return '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + l + "</option>";
    }).join("");
  }
  function row(t) {
    return rowX(t, 0);
  }
  function rowL(t) {
    return rowX(t, 1);
  }
  function rowX(t, lk) {
    return (
      '<div class="t' +
      (t.done ? " done" : "") +
      (t.id === FID ? " hl" : "") +
      '" data-id="' +
      t.id +
      '"><input type="checkbox" data-f="done"' +
      (t.done ? " checked" : "") +
      ' aria-label="Готово"><div class="tb"><div class="tt">' +
      (lk
        ? '<button class="lnk" data-go="' +
          t.id +
          '"><b style="color:' +
          COL[t.emp] +
          '">' +
          nm(t.emp) +
          "</b>: " +
          esc(t.title) +
          "</button>"
        : taskLink(t)) +
      '</div><details class="options"><summary>' +
      esc(
        [t.date < iso(new Date()) && !t.done ? mfmt(t.date) : "", t.time, LV[t.lvl]].filter(Boolean).join(" · ") ||
          "Параметры",
      ) +
      '</summary><div class="meta"><select data-f="emp" aria-label="Сотрудник">' +
      optE(t.emp) +
      '</select><input type="date" data-f="date" value="' +
      esc(t.date) +
      '" aria-label="Дата"><input type="time" data-f="time" value="' +
      esc(t.time || "") +
      '" aria-label="Время для напоминания" title="Время начала задачи"><select data-f="lvl" aria-label="Уровень ответственности">' +
      optL(t.lvl) +
      '</select><button class="x" data-del="' +
      t.id +
      '" aria-label="Удалить">×</button></div>' +
      taskTools(t) +
      "</details></div></div>"
    );
  }
  function addForm(emp, d) {
    return (
      '<div class="card addf" data-emp="' +
      (emp || "") +
      '"><h3 style="margin-top:0">Новая задача</h3><div class="fld" style="grid-template-columns:1fr"><div><input class="a-t" placeholder="Что нужно сделать" maxlength="200" aria-label="Задача"></div></div><div class="fld">' +
      (emp ? "" : '<div><label>Сотрудник<select class="a-e">' + optE(cur) + "</select></label></div>") +
      '<div><label>Дата<input type="date" class="a-d" value="' +
      d +
      '"></label></div><div><label>Время<input type="time" class="a-h"></label></div><div><label>Уровень ответственности<select class="a-l">' +
      optL(1) +
      '</select></label></div></div><details class="extra"><summary>Приоритет и повтор</summary>' +
      rules({}) +
      '</details><button class="act" data-add>+ Добавить задачу</button>'
    );
  }
  function addTask(f) {
    var ti = f.querySelector(".a-t"),
      t = ti.value.trim();
    if (!t) {
      ti.focus();
      return;
    }
    var ee = f.dataset.emp || f.querySelector(".a-e").value,
      dt = f.querySelector(".a-d").value || iso(new Date());
    const task = {
      id: uid(),
      emp: ee,
      title: t.slice(0, 200),
      date: dt,
      time: f.querySelector(".a-h").value || "",
      lvl: +f.querySelector(".a-l").value,
      done: false,
      ...readRules(f),
    };
    S.tasks.push(task);
    sv();
    if ($("sheet").open) $("sheet").close();
    if (V === "cal") {
      sel = dt;
      const selected = pd(dt);
      cy = selected.getFullYear();
      cm = selected.getMonth();
    }
    renderAll();
    toast("Задача добавлена · " + nm(ee));
  }

  // Мой день и отчёты
  var V = "zh",
    cur = "zh",
    sub = "today",
    FID = 0,
    FD = "";
  function rowsL(a, empty) {
    return a.length ? a.map(rowL).join("") : '<p class="lead">' + empty + "</p>";
  }
  function rows(a, empty) {
    return a.length ? a.map(row).join("") : '<p class="lead">' + empty + "</p>";
  }
  function renderEmp() {
    if (
      !E.some(function (e) {
        return e[0] === cur;
      })
    )
      cur = E[0][0];
    var p = E.filter(function (e) {
        return e[0] === cur;
      })[0],
      td = iso(new Date()),
      mine = S.tasks.filter(function (t) {
        return t.emp === cur;
      }),
      h = "";
    var ph = (S.ph || {})[cur] || "",
      ok = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(ph);
    h +=
      '<div class="hero"><div class="who"><label class="ava" title="Загрузить фото">' +
      (ok
        ? '<img src="' + ph + '" alt="Фото: ' + esc(p[1]) + '">'
        : '<span aria-hidden="true">' + esc(p[1].slice(0, 1)) + "</span>") +
      '<input type="file" accept="image/*" data-photo="' +
      cur +
      '" aria-label="Загрузить фото: ' +
      esc(p[1]) +
      '"></label><div><div class="stamp">' +
      lab(td) +
      '</div><h2 style="margin:0">' +
      esc(p[1]) +
      '</h2><p class="lead" style="margin:0">' +
      esc(p[2]) +
      '</p><div class="phb">' +
      (ok ? '<button data-phdel="' + cur + '">Удалить фото</button>' : "") +
      "</div></div></div>" +
      progress(mine, td) +
      '</div><div class="sub">' +
      [
        ["today", "Сегодня"],
        ["week", "Неделя"],
        ["month", "Месяц"],
        ["rep", "Отчёт"],
        ["zone", "Зона"],
      ]
        .concat(sub === "day" ? [["day", "День"]] : [])
        .map(function (s) {
          return (
            '<button data-sub="' + s[0] + '" class="' + (sub === s[0] ? "on" : "") + '">' + s[1] + "</button>"
          );
        })
        .join("") +
      "</div>";
    if (sub === "zone") {
      h += zoneHtml();
    } else if (sub === "today") {
      var over = mine.filter(function (t) {
        return t.date < td && !t.done;
      });
      var dayTasks = on(cur, td);
      h +=
        dayOverview() +
        '<div class="desk"><div><div class="card agenda"><div class="headline"><h2>Задачи на сегодня</h2><button class="quick" data-quick>+ Задача</button></div>' +
        weekBar(mine, td) +
        rows(dayTasks, "Пока нет задач на сегодня") +
        (dayTasks.length ? '<button class="act alt" data-copy="today">Скопировать план</button>' : "") +
        "</div>" +
        (over.length
          ? '<details class="card overdue"><summary>Просрочено · ' +
            over.length +
            '</summary><button class="act alt" data-roll>Перенести все на завтра</button>' +
            over
              .sort((a, b) => a.date.localeCompare(b.date))
              .map(row)
              .join("") +
            "</details>"
          : "") +
        "</div>" +
        addForm(cur, td) +
        "</div>";
    } else if (sub === "week") {
      h +=
        '<div class="card"><h2>План на неделю</h2>' +
        weekDays()
          .map(function (d) {
            return "<h3>" + lab(d) + (d === td ? " (сегодня)" : "") + "</h3>" + rows(on(cur, d), "—");
          })
          .join("") +
        '<button class="act" data-copy="week">Скопировать план на неделю</button></div>' +
        addForm(cur, td);
    } else if (sub === "month") {
      var ts = mine
          .filter(function (t) {
            return t.date.slice(0, 7) === td.slice(0, 7);
          })
          .sort(function (a, b) {
            return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id;
          }),
        last = "",
        m = "";
      ts.forEach(function (t) {
        if (t.date !== last) {
          m += "<h3>" + lab(t.date) + "</h3>";
          last = t.date;
        }
        m += row(t);
      });
      h +=
        '<div class="card"><h2>План на месяц: ' +
        MON[new Date().getMonth()] +
        "</h2>" +
        (m || '<p class="lead">Задач нет.</p>') +
        '<button class="act" data-copy="month">Скопировать план на месяц</button><button class="act alt" data-plan="cur">Добавить рекомендованные задачи</button></div>' +
        addForm(cur, td);
    } else if (sub === "day") {
      h +=
        '<div class="card"><button class="act alt" data-back style="margin:0 0 10px">← Назад в календарь</button><h2>' +
        lab(FD) +
        "</h2>" +
        rows(on(cur, FD), "Задач нет.") +
        "</div>" +
        addForm(cur, FD);
    } else {
      var r = repData();
      h +=
        '<div class="card"><h2>Отчёт за сегодня</h2><p class="lead">' +
        lab(td) +
        '. «Сделано» и «План на завтра» берутся из задач, их можно править.</p><div class="fld">' +
        NUMS.map(function (n) {
          return (
            "<div><label>" +
            n[1] +
            '<input type="number" min="0" step="any" inputmode="decimal" data-r="' +
            n[0] +
            '" value="' +
            esc(r[n[0]]) +
            '"></label></div>'
          );
        }).join("") +
        '</div><div class="fld" style="grid-template-columns:1fr">' +
        [
          ["done", "Сделано"],
          ["block", "Что мешает завтра"],
          ["plan", "План на завтра"],
        ]
          .map(function (x) {
            return (
              "<div><label>" +
              x[1] +
              '<textarea data-r="' +
              x[0] +
              '">' +
              esc(r[x[0]]) +
              "</textarea></label></div>"
            );
          })
          .join("") +
        '</div><button class="act" data-copy="rep">Скопировать отчёт</button><button class="act" data-send="rep">' +
        (API ? "Отправить руководителю в MAX" : "Предпросмотр отчёта") +
        '</button><button class="act alt" data-refill>Обновить из задач</button></div>';
    }
    $("emp").innerHTML = h;
  }

  var ZSEC = [
    ["own", "Отвечает за результат"],
    ["doit", "Делает регулярно"],
    ["dec", "Решает самостоятельно"],
    ["pass", "Согласует и передаёт"],
  ];
  function zoneHtml() {
    var z = S.zone[cur],
      h = '<div class="card"><h2>Зона ответственности</h2>';
    ZSEC.forEach(function (s) {
      h +=
        "<h3>" +
        s[1] +
        "</h3>" +
        (z[s[0]] || [])
          .map(function (t, i) {
            return (
              '<div class="zi"><textarea rows="2" data-z="' +
              s[0] +
              ":" +
              i +
              '" aria-label="Пункт">' +
              esc(t) +
              '</textarea><button class="x" data-zdel="' +
              s[0] +
              ":" +
              i +
              '" aria-label="Удалить пункт">×</button></div>'
            );
          })
          .join("") +
        '<div class="zi zadd"><textarea rows="1" class="z-new" placeholder="Новый пункт" maxlength="200" aria-label="Новый пункт"></textarea><button class="act" style="margin:0" data-zadd="' +
        s[0] +
        '">Добавить</button></div>';
    });
    return (
      h +
      '<p class="note">Правьте текст прямо в поле, крестик удаляет пункт, под каждым разделом можно добавить новый. Правки сохраняются в этом браузере.</p><button class="act" data-copy="zone">Скопировать зону ответственности</button><button class="act alt" data-zreset>Вернуть исходные</button></div>'
    );
  }
  function zoneText() {
    var z = S.zone[cur],
      o = "Зона ответственности: " + nm(cur);
    ZSEC.forEach(function (s) {
      var a = (z[s[0]] || []).filter(function (x) {
        return x.trim();
      });
      o +=
        "\n\n" +
        s[1] +
        ":\n" +
        (a.length
          ? a
              .map(function (x) {
                return "• " + x;
              })
              .join("\n")
          : "—");
    });
    return o;
  }
  function repKey() {
    return cur + "_" + iso(new Date());
  }
  function list(emp, d) {
    return on(emp, d)
      .map(function (t) {
        return "• " + t.title;
      })
      .join("\n");
  }
  function repData() {
    var r = S.rep[repKey()];
    if (!r) {
      r = {
        done: on(cur, iso(new Date()))
          .filter(function (t) {
            return t.done;
          })
          .map(function (t) {
            return "• " + t.title;
          })
          .join("\n"),
        block: "",
        plan: list(cur, iso(addD(new Date(), 1))),
      };
      NUMS.forEach(function (n) {
        r[n[0]] = "";
      });
    }
    return r;
  }
  function repText() {
    var r = repData();
    return (
      "Отчёт: " +
      nm(cur) +
      ", " +
      lab(iso(new Date())) +
      "\n" +
      NUMS.map(function (n) {
        return n[1] + ": " + (r[n[0]] || 0);
      }).join("\n") +
      "\n\nСделано:\n" +
      (r.done || "—") +
      "\n\nЧто мешает завтра:\n" +
      (r.block || "—") +
      "\n\nПлан на завтра:\n" +
      (r.plan || "—")
    );
  }
  function planText(kind) {
    var td = iso(new Date()),
      days,
      title;
    if (kind === "today") {
      days = [td];
      title = "План на сегодня";
    } else if (kind === "week") {
      days = weekDays();
      title = "План на неделю";
    } else {
      var u = {};
      S.tasks.forEach(function (t) {
        if (t.emp === cur && t.date.slice(0, 7) === td.slice(0, 7)) u[t.date] = 1;
      });
      days = Object.keys(u).sort();
      title = "План на месяц";
    }
    var o = title + ": " + nm(cur) + (kind === "today" ? ", " + lab(td) : "") + "\n",
      any = false;
    days.forEach(function (d) {
      var ts = on(cur, d);
      if (!ts.length) return;
      any = true;
      if (kind !== "today") o += "\n" + lab(d) + "\n";
      ts.forEach(function (t, i) {
        o += i + 1 + ". [" + LV[t.lvl] + "] " + t.title + (t.done ? " (готово)" : "") + "\n";
      });
    });
    return any ? o : o + "Задач нет";
  }
  function sendRep(b) {
    sendText(b, repText());
  }
  function sendText(b, txt) {
    if (!API) {
      panel(
        "Предпросмотр MAX",
        '<small>Отправка отключена.</small><textarea id="maxDraft" rows="10" readonly>' +
          esc(txt) +
          '</textarea><button class="act" data-do="copyDraft">Скопировать</button>',
      );
      return;
    }
    var l = b.textContent;
    b.textContent = "Отправляю…";
    b.disabled = true;
    function fin(t) {
      b.disabled = false;
      b.textContent = t;
      setTimeout(function () {
        b.textContent = l;
      }, 2500);
    }
    teamRequest(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ send: { to: bossId(), text: txt } }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        fin(j && j.ok ? "Отправлено" : "Не отправлено");
      })
      .catch(function () {
        fin("Нет связи");
      });
  }
  function copyTxt(b, t) {
    var l = b.textContent,
      d = function () {
        b.textContent = "Скопировано";
        setTimeout(function () {
          b.textContent = l;
        }, 1800);
      };
    function fb() {
      var a = document.createElement("textarea");
      a.value = t;
      document.body.appendChild(a);
      a.select();
      try {
        document.execCommand("copy");
      } catch (x) {}
      a.remove();
      d();
    }
    try {
      navigator.clipboard.writeText(t).then(d, fb);
    } catch (x) {
      fb();
    }
  }

  // Календарь
  var now = new Date(),
    cy = now.getFullYear(),
    cm = now.getMonth(),
    sel = iso(now),
    F = "all";
  var DAY = 0;
  function fltHtml() {
    return (
      '<div class="sub" style="margin:0 0 8px"><button data-flt="all" class="' +
      (F === "all" ? "on" : "") +
      '">Все</button>' +
      E.map(function (e) {
        return (
          '<button data-flt="' + e[0] + '" class="' + (F === e[0] ? "on" : "") + '">' + esc(e[1]) + "</button>"
        );
      }).join("") +
      "</div>"
    );
  }
  function renderDay() {
    var td = iso(new Date()),
      a = S.tasks
        .filter(function (t) {
          return t.date === sel && (F === "all" || t.emp === F);
        })
        .sort(byTime),
      dn = a.filter(function (t) {
        return t.done;
      }).length;
    $("cal").innerHTML =
      '<div class="card"><button class="act alt" data-dback style="margin:0 0 10px">← К месяцу</button><div class="calh"><button class="act alt" data-dstep="-1" aria-label="Предыдущий день">‹</button><h2 style="margin:0;text-align:center">' +
      lab(sel) +
      (sel === td ? " (сегодня)" : "") +
      '</h2><button class="act alt" data-dstep="1" aria-label="Следующий день">›</button></div><p class="lead">Задач: ' +
      a.length +
      ", выполнено: " +
      dn +
      "</p>" +
      (sel === td ? "" : '<button class="act" data-dtoday style="margin:0 0 8px">Перейти на сегодня</button>') +
      fltHtml() +
      '<p class="lead" style="font-size:13px">Зажмите задачу и тяните вверх или вниз.</p>' +
      slots(a) +
      (a.some(function (t) {
        return t.ord != null;
      })
        ? '<button class="act alt" data-bytime>Расставить по времени</button>'
        : "") +
      "</div>" +
      addForm("", sel);
  }
  function renderCal() {
    if (DAY) {
      renderDay();
      return;
    }
    var off = (new Date(cy, cm, 1).getDay() + 6) % 7,
      dim = new Date(cy, cm + 1, 0).getDate(),
      td = iso(new Date()),
      h = "";
    h +=
      '<div class="card"><div class="calh"><button class="act alt" data-cal="-1" aria-label="Предыдущий месяц">‹</button><h2 style="margin:0">' +
      MON[cm] +
      " " +
      cy +
      '</h2><button class="act alt" data-cal="1" aria-label="Следующий месяц">›</button></div>';
    h += fltHtml();
    h +=
      '<div class="cg">' +
      ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
        .map(function (d) {
          return "<b>" + d + "</b>";
        })
        .join("");
    for (var i = 0; i < off; i++) h += "<span></span>";
    const days = new Map();
    for (const t of S.tasks) {
      if (F !== "all" && t.emp !== F) continue;
      if (!days.has(t.date)) days.set(t.date, []);
      days.get(t.date).push(t);
    }
    for (var d = 1; d <= dim; d++) {
      var ds = cy + "-" + pad(cm + 1) + "-" + pad(d),
        ts = (days.get(ds) || []).sort(byTime),
        tt = ts.filter(function (t) {
          return t.time;
        }),
        nt = ts.filter(function (t) {
          return !t.time;
        });
      h +=
        '<button class="cd' +
        (ds === td ? " tod" : "") +
        (ds === sel ? " sel" : "") +
        '" data-day="' +
        ds +
        '" aria-label="' +
        d +
        " число, задач: " +
        ts.length +
        '"><span class="dn">' +
        d +
        "</span>" +
        tt
          .slice(0, 3)
          .map(function (t) {
            return (
              '<em class="ct' +
              (t.done ? " off" : "") +
              '" style="border-color:' +
              COL[t.emp] +
              '">' +
              esc(t.time) +
              "</em>"
            );
          })
          .join("") +
        (tt.length > 3 ? '<em class="more">+' + (tt.length - 3) + "</em>" : "") +
        '<i class="dots">' +
        nt
          .slice(0, 6)
          .map(function (t) {
            return '<u style="background:' + COL[t.emp] + (t.done ? ";opacity:.35" : "") + '"></u>';
          })
          .join("") +
        (nt.length > 6 ? "<s>+" + (nt.length - 6) + "</s>" : "") +
        "</i></button>";
    }
    h +=
      '</div><div class="leg">' +
      E.map(function (e) {
        return '<span><u style="background:' + COL[e[0]] + '"></u>' + esc(e[1]) + "</span>";
      }).join("") +
      "</div></div>";
    h +=
      addForm("", sel) + '<button class="act alt" data-plan="all">Добавить рекомендованные задачи всем</button>';
    $("cal").innerHTML = h;
  }

  var KQ = "";

  // База знаний
  let KF = "";

  function cats() {
    var f = S.fo || {},
      a = KCAT.filter(function (c) {
        return f[c] !== 0;
      });
    Object.keys(f).forEach(function (c) {
      if (f[c] === 1 && a.indexOf(c) < 0) a.push(c);
    });
    S.kb.forEach(function (k) {
      if (a.indexOf(k.cat) < 0 && f[k.cat] !== 0) a.push(k.cat);
    });
    return a;
  }
  // Файлы локального режима живут в IndexedDB, в состоянии только ссылки.
  let vault;
  function filesDB() {
    if (!vault)
      vault = new Promise((resolve, reject) => {
        const req = indexedDB.open("team_files", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("files");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    return vault;
  }
  async function fileOp(op, key, file) {
    const db = await filesDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("files", op === "get" ? "readonly" : "readwrite"),
        store = tx.objectStore("files");
      const req = op === "put" ? store.put(file, key) : store[op](key);
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  async function storeFile(file) {
    if (!file?.size || file.size > 15 * 1048576) throw Error("Выберите непустой файл до 15 МБ");
    if (!API) {
      const key = crypto.randomUUID();
      await fileOp("put", key, file);
      return { local: key, title: file.name };
    }
    const data = await read64(file);
    const j = await jf(
      API,
      {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ upload: { name: file.name, type: file.type, data } }),
      },
      60000,
    );
    if (!j.ok || !validLink(j.url)) throw Error("Не удалось загрузить файл");
    return { url: j.url, title: file.name };
  }
  function validLink(s) {
    try {
      return new URL(s).protocol === "https:";
    } catch {
      return false;
    }
  }
  async function downloadFile(key) {
    const file = await fileOp("get", key);
    if (!file) throw Error("Файл не найден в этом браузере");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function folderPic(i) {
    const colors = ["#599aef", "#eeb249", "#a08af0", "#38bca3", "#f28d71"];
    return (
      '<svg width="43" height="39" viewBox="0 0 44 38" aria-hidden="true" style="color:' +
      colors[i % 5] +
      '"><path fill="currentColor" d="M2 9Q2 4 7 4h9q2 0 4 2l3 3h14q5 0 5 5v16q0 5-5 5H7q-5 0-5-5Z"/><rect fill="white" opacity=".84" x="6" y="12" width="32" height="17" rx="2"/><rect fill="currentColor" y="15" width="44" height="20" rx="5"/><rect fill="white" opacity=".18" y="15" width="44" height="20" rx="5"/></svg>'
    );
  }
  function kbGo(cat = "") {
    KF = cat;
    KQ = "";
    show("kb");
  }
  function renderKb() {
    $("kb").innerHTML =
      '<div class="kbtools"><label>' +
      glyph("search") +
      '<input id="kbq" type="search" aria-label="Поиск во всех папках" placeholder="Поиск во всех папках" value="' +
      esc(KQ) +
      '"></label><button class="act" data-do="library" aria-label="Добавить материал">' +
      glyph("plus") +
      '<span>Добавить</span></button></div><div id="kbl"></div>';
    renderKbList();
  }
  function renderKbList() {
    const q = KQ.trim().toLowerCase(),
      folders = cats();
    let head = "",
      rows = "";
    if (!q && !KF) {
      const counts = new Map();
      for (const k of S.kb) counts.set(k.cat, (counts.get(k.cat) || 0) + 1);
      rows = folders
        .map((name, i) => {
          const n = counts.get(name) || 0,
            unit =
              n % 100 >= 11 && n % 100 <= 14
                ? "файлов"
                : n % 10 === 1
                  ? "файл"
                  : [2, 3, 4].includes(n % 10)
                    ? "файла"
                    : "файлов";
          return (
            '<button class="entry" data-do="folder" data-key="' +
            i +
            '">' +
            folderPic(i) +
            esc(name) +
            "<small>" +
            n +
            " " +
            unit +
            "</small>" +
            glyph("next") +
            "</button>"
          );
        })
        .join("");
    } else {
      head =
        '<div class="folderhead"><button data-do="folders">' +
        glyph("back") +
        esc(q ? "Результаты поиска" : KF) +
        "</button>" +
        (!q ? '<button data-do="manageFolder" aria-label="Настройки папки">' + glyph("more") + "</button>" : "") +
        "</div>";
      rows = S.kb
        .filter((k) => (q ? (k.title + " " + k.cat).toLowerCase().includes(q) : k.cat === KF))
        .map((k) => {
          const key = esc(k.id),
            link = validLink(k.url);
          const label = link ? "" : k.local ? "На устройстве" : "Добавить ссылку";
          const inner =
            glyph(k.cat === "Видеоуроки" ? "video" : "meet") +
            "<span>" +
            esc(k.title) +
            "<i>" +
            esc([q ? k.cat : "", label].filter(Boolean).join(" · ")) +
            "</i></span>";
          return (
            '<div class="fileLine">' +
            (link
              ? '<a class="entry" href="' +
                esc(k.url) +
                '" target="_blank" rel="noopener noreferrer">' +
                inner +
                "</a>"
              : '<button class="entry" data-do="' +
                (k.local ? "download" : "editFile") +
                '" data-key="' +
                (k.local ? esc(k.local) : key) +
                '">' +
                inner +
                "</button>") +
            '<button class="dotsBtn" data-do="editFile" data-key="' +
            key +
            '" aria-label="Действия с файлом">' +
            glyph("more") +
            "</button></div>"
          );
        })
        .join("");
    }
    $("kbl").innerHTML =
      head +
      '<div class="folderRows">' +
      (rows ||
        '<p class="lead">' +
          (q ? "Ничего не найдено" : "Пока пусто. Нажмите «+», чтобы добавить материал.") +
          "</p>") +
      "</div>";
  }
  function libraryMenu() {
    panel(
      "Добавить в базу",
      choice("newFolder", "folder", "Новая папка") +
        (cats().length
          ? choice("newLink", "kb", "Ссылка на материал") + choice("newFile", "plus", "Загрузить файл")
          : ""),
    );
  }
  function folderForm(edit) {
    formPanel(
      edit ? "Настройки папки" : "Новая папка",
      field("Название", "name", edit ? KF : "") +
        (edit
          ? '<button type="button" class="danger" data-do="dropFolder">Удалить папку и её содержимое</button>'
          : ""),
      (d) => {
        const name = d.get("name").trim().slice(0, 60);
        if (
          !name ||
          name in Object.prototype ||
          cats().some((x) => x.toLowerCase() === name.toLowerCase() && (!edit || x !== KF))
        )
          throw Error("Введите уникальное название");
        S.fo = S.fo || {};
        if (edit) {
          for (const k of S.kb) if (k.cat === KF) k.cat = name;
          S.fo[KF] = 0;
        }
        S.fo[name] = 1;
        sv();
        kbGo(name);
      },
    );
  }
  function fileForm(k, upload = false) {
    const folders = cats(),
      target = k?.cat || KF;
    const picker =
      '<label>Папка<select name="cat">' +
      folders.map((n) => "<option " + (target === n ? "selected" : "") + ">" + esc(n) + "</option>").join("") +
      "</select></label>";
    const fields = upload
      ? '<label>Файлы до 15 МБ<input required name="files" type="file" multiple></label>'
      : field("Название", "name", k?.title || "") +
        (k?.local ? "" : field("Ссылка HTTPS", "url", k?.url || "", "url"));
    formPanel(
      k ? "Материал" : upload ? "Загрузить файл" : "Добавить ссылку",
      picker +
        fields +
        (!API && upload ? "<small>Файлы сохранятся только в этом браузере.</small>" : "") +
        (k
          ? '<button type="button" class="danger" data-do="dropFile" data-key="' +
            esc(k.id) +
            '">Удалить материал</button>'
          : ""),
      async (d) => {
        const cat = d.get("cat");
        if (!cats().includes(cat)) throw Error("Папка больше не существует");
        if (upload) {
          const files = d.getAll("files");
          let failed = [];
          for (const file of files) {
            try {
              const stored = await storeFile(file);
              S.kb.push({ ...stored, id: uid(), cat });
            } catch (err) {
              failed.push(file.name + " · " + err.message);
            }
          }
          sv();
          if (failed.length) {
            if (V === "kb") renderKbList();
            throw Error("Не добавлены: " + failed.join(", ") + ". Остальные файлы сохранены.");
          }
        } else {
          const title = d.get("name").trim(),
            url = d.get("url")?.trim() || "";
          if (!title || (!k?.local && !validLink(url))) throw Error("Нужны название и ссылка https://");
          if (k) {
            const live = S.kb.find((x) => x.id === k.id);
            if (!live) throw Error("Материал удалён в другой вкладке");
            Object.assign(live, { title, url, cat });
          } else S.kb.push({ id: uid(), title, url, cat });
          sv();
        }
        kbGo(cat);
      },
    );
  }

  function kIcon(k) {
    var u = ((k.url || "") + " " + k.title).toLowerCase();
    if (u.indexOf("/spreadsheets/") > -1 || /\.(xlsx?|csv)\b/.test(u)) return "📊";
    if (u.indexOf("/presentation/") > -1 || /\.pptx?\b/.test(u)) return "📽️";
    if (u.indexOf("/folders/") > -1) return "📂";
    if (/\.pdf\b/.test(u)) return "📕";
    if (/youtu|rutube|\.mp4\b/.test(u) || k.cat === "Видеоуроки") return "🎬";
    if (/\.(jpe?g|png)\b/.test(u)) return "🖼️";
    return "📄";
  }

  function read64(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () {
        ok(String(r.result).split(",")[1] || "");
      };
      r.onerror = no;
      r.readAsDataURL(f);
    });
  }

  // Навигация
  function renderAll() {
    drawTeam();
    if(V==="discussion"){discussionView()} else if(V==="posts"){if(!$("posts").firstChild)postView()} else if (V === "leads") leadView(); else if (V === "cal") renderCal();
    else if (V === "kb") renderKb();
    else if (V === "meet") renderMeet();
    else if (V === "chat") renderChat();
    else if (V === "team") renderTeam();
    else if (V === "str" || V === "plan") {
    } else renderEmp();
  }
  const sections = ["discussion","posts","leads","team", "cal", "meet", "chat", "str", "plan", "kb"];
  function show(v) {
    V = v;
    window.dispatchEvent(new Event("mh-section54"));
    const key = sections.includes(v) ? v : "emp";
    for (const id of ["emp", ...sections]) $(id).hidden = id !== key;
    if (key === "emp") {
      cur = v;
      sub = "today";
    }
    menuState(false);
    applyPages();
    renderAll();
    window.scrollTo(0, 0);
  }

  /* ===== Блокнот встреч (общий, синхронизируется вместе с задачами) ===== */
  var MST = ["Новое", "В работе", "Запланировано", "Завершено", "Успешно", "Отказ"],
    MSC = ["#8a97a5", "#e0a800", "#2f6fd0", "#7a5bd6", "#2e9b57", "#c9473c"],
    ML = 0,
    MF = -1,
    MQ = "";
  function mfmt(s) {
    var a = String(s).split("-");
    return a.length === 3 ? a[2] + "." + a[1] + "." + a[0] : s;
  }
  function mlist() {
    var l = S.ml.filter(function (x) {
      return x.id == ML;
    })[0];
    if (!l) {
      l = S.ml[0];
      ML = l.id;
    }
    return l;
  }
  function mEmpOpt(sel) {
    return (
      E.map(function (e) {
        return '<option value="' + e[0] + '"' + (e[0] === sel ? " selected" : "") + ">" + esc(e[1]) + "</option>";
      }).join("") +
      '<option value="all"' +
      (sel === "all" ? " selected" : "") +
      ">Всем</option>"
    );
  }
  function mhint(x) {
    if (x.st > 2 || !x.date) return "";
    if (!API)
      return x.time ? "Напоминание в Team за 30 минут до начала." : "Укажите время для напоминания в Team.";
    if (!x.time) return "Укажите время, и за 12 часов придёт напоминание в MAX.";
    var p = x.date.split("-"),
      h = x.time.split(":"),
      ts = Date.UTC(+p[0], p[1] - 1, +p[2], +h[0], +h[1]) - 8 * 36e5,
      r = ts - 12 * 36e5,
      n = Date.now();
    if (n >= ts) return "";
    if (n >= r) return "Напоминание уже отправлено или уйдёт в ближайшие 15 минут.";
    var d = new Date(r + 8 * 36e5);
    return (
      "Напоминание в MAX придёт " +
      pad(d.getUTCDate()) +
      "." +
      pad(d.getUTCMonth() + 1) +
      " в " +
      pad(d.getUTCHours()) +
      ":" +
      pad(d.getUTCMinutes()) +
      " (по Иркутску)."
    );
  }

  function mConfirm(b, fn) {
    if (b.dataset.arm === "1") {
      fn();
      return;
    }
    b.dataset.arm = "1";
    var tx = b.textContent,
      st = b.getAttribute("style") || "";
    b.textContent = "Удалить? Нажмите ещё раз";
    b.style.width = "auto";
    b.style.padding = "0 10px";
    setTimeout(function () {
      if (b.isConnected) {
        b.dataset.arm = "";
        b.textContent = tx;
        if (st) b.setAttribute("style", st);
        else b.removeAttribute("style");
      }
    }, 3500);
  }
  function mget(t) {
    var c = t.closest(".mc");
    return c
      ? S.mt.filter(function (y) {
          return y.id == c.dataset.mid;
        })[0]
      : null;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || V !== "meet") return;
    var d = b.dataset,
      l = mlist();
    if (d.mlist) {
      ML = +d.mlist;
      MF = -1;
      MQ = "";
      renderMeet();
    } else if (d.madd !== undefined) {
      var ni = $("mnn"),
        v = ni.value.trim();
      if (!v) {
        ni.focus();
        return;
      }
      var id = uid();
      S.mt.push({
        id: id,
        l: l.id,
        name: v.slice(0, 120),
        contact: "",
        phone: "",
        date: "",
        time: "",
        n: "",
        note: "",
        st: 0,
        emp: E[0][0],
      });
      OPEN = id;
      MF = -1;
      MQ = "";
      sv();
      renderMeet();
    } else if (d.maddl !== undefined) {
      var z = { id: uid(), name: "Новый список", label: "Заметка" };
      S.ml.push(z);
      ML = z.id;
      MF = -1;
      MQ = "";
      sv();
      renderMeet();
      var nm_ = $("mname");
      if (nm_) {
        nm_.focus();
        nm_.select();
      }
    } else if (d.mdell !== undefined) {
      if (S.ml.length < 2) {
        alert("Должен остаться хотя бы один список.");
        return;
      }
      mConfirm(b, function () {
        S.mt = S.mt.filter(function (x) {
          return x.l != l.id;
        });
        S.ml = S.ml.filter(function (x) {
          return x.id != l.id;
        });
        ML = S.ml[0].id;
        MF = -1;
        sv();
        renderMeet();
      });
    } else if (d.mdel) {
      var x = S.mt.filter(function (y) {
        return y.id == d.mdel;
      })[0];
      if (x)
        mConfirm(b, function () {
          S.mt = S.mt.filter(function (y) {
            return y !== x;
          });
          sv();
          renderMeet();
        });
    } else if (d.mcp !== undefined) copyTxt(b, mText());
    else if (d.mcsv !== undefined) {
      var bl = new Blob([mCsv()], { type: "text/csv;charset=utf-8" }),
        la = document.createElement("a");
      la.href = URL.createObjectURL(bl);
      la.download = "blocknot.csv";
      document.body.appendChild(la);
      la.click();
      la.remove();
      setTimeout(function () {
        URL.revokeObjectURL(la.href);
      }, 1000);
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target,
      f = t.dataset.mf;
    if (f) {
      if (f === "st" || f === "emp" || f === "date" || f === "time") return;
      var x = mget(t);
      if (x) {
        x[f] = t.value;
        saveInput();
        if (f === "name") {
          var sb = t.closest(".mc").querySelector("summary b");
          if (sb) sb.textContent = t.value;
        }
      }
    } else if (t.id === "mname") {
      mlist().name = t.value.slice(0, 60);
      sv();
    } else if (t.id === "mlab") {
      mlist().label = t.value;
      sv();
      renderMBody();
    } else if (t.id === "mq") {
      MQ = t.value.trim().toLowerCase();
      renderMBody();
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target,
      f = t.dataset.mf;
    if (t.id === "mname") {
      if (!t.value.trim()) mlist().name = "Без названия";
      sv();
      renderMeet();
      return;
    }
    if (t.id === "mfs") {
      MF = +t.value;
      renderMBody();
      return;
    }
    if (!f) return;
    var x = mget(t);
    if (!x) return;
    if (f === "st") {
      x.st = +t.value;
      sv();
      renderMeet();
    } else if (f === "emp" || f === "date" || f === "time") {
      x[f] = t.value;
      sv();
      renderMBody();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.id === "mnn") {
      var a = document.querySelector("[data-madd]");
      if (a) a.click();
    }
  });

  // Действия с задачами, календарём и справочниками
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset;
    if (d.v) {
      FID = 0;
      DAY = 0;
      show(d.v);
    } else if (d.go) {
      var t0 = byId(d.go);
      if (t0) {
        FID = t0.id;
        FD = t0.date;
        show(t0.emp);
        sub = "day";
        renderEmp();
        var hl = document.querySelector(".t.hl");
        if (hl) hl.scrollIntoView({ block: "center" });
      }
    } else if (d.back !== undefined) {
      var x = pd(FD);
      cy = x.getFullYear();
      cm = x.getMonth();
      sel = FD;
      FID = 0;
      show("cal");
    } else if (d.phdel) {
      delete S.ph[d.phdel];
      sv();
      renderEmp();
    } else if (d.sub) {
      FID = 0;
      sub = d.sub;
      renderEmp();
    } else if (d.copy)
      copyTxt(b, d.copy === "rep" ? repText() : d.copy === "zone" ? zoneText() : planText(d.copy));
    else if (d.send !== undefined) sendRep(b);
    else if (d.add !== undefined) addTask(b.closest(".addf"));
    else if (d.del) {
      if (!confirm("Удалить задачу?")) return;
      S.tasks = S.tasks.filter(function (t) {
        return t.id != d.del;
      });
      sv();
      renderAll();
    } else if (d.cal) {
      cm += +d.cal;
      if (cm < 0) {
        cm = 11;
        cy--;
      }
      if (cm > 11) {
        cm = 0;
        cy++;
      }
      renderCal();
    } else if (d.day) {
      sel = d.day;
      DAY = 1;
      renderCal();
      $("cal").scrollIntoView({ block: "start" });
    } else if (d.dback !== undefined) {
      DAY = 0;
      var xd = pd(sel);
      cy = xd.getFullYear();
      cm = xd.getMonth();
      renderCal();
      var cd = document.querySelector('[data-day="' + sel + '"]');
      if (cd) cd.scrollIntoView({ block: "center" });
    } else if (d.dstep) {
      sel = iso(addD(pd(sel), +d.dstep));
      renderCal();
    } else if (d.bytime !== undefined) {
      on("", sel).forEach(function (t) {
        delete t.ord;
      });
      sv();
      renderCal();
    } else if (d.dtoday !== undefined) {
      sel = iso(new Date());
      renderCal();
    } else if (d.flt) {
      F = d.flt;
      renderCal();
    } else if (d.refill !== undefined) {
      var r = repData(),
        td = iso(new Date());
      r.done = on(cur, td)
        .filter(function (t) {
          return t.done;
        })
        .map(function (t) {
          return "• " + t.title;
        })
        .join("\n");
      r.plan = list(cur, iso(addD(new Date(), 1)));
      S.rep[repKey()] = r;
      sv();
      renderEmp();
    } else if (d.plan) {
      var who =
          d.plan === "cur"
            ? [cur]
            : E.map(function (e) {
                return e[0];
              }),
        cnt = 0;
      SEED.forEach(function (q) {
        if (who.indexOf(q[0]) < 0) return;
        if (
          S.tasks.some(function (t) {
            return t.emp === q[0] && t.title === q[1];
          })
        )
          return;
        S.tasks.push({ id: uid(), emp: q[0], title: q[1], date: q[2], lvl: q[3], done: false });
        cnt++;
      });
      sv();
      renderAll();
      alert("Добавлено задач: " + cnt);
    } else if (d.zdel) {
      var pz = d.zdel.split(":");
      S.zone[cur][pz[0]].splice(+pz[1], 1);
      sv();
      renderEmp();
    } else if (d.zadd) {
      var zi = b.closest(".zadd").querySelector(".z-new"),
        zt = zi.value.trim();
      if (!zt) {
        zi.focus();
        return;
      }
      S.zone[cur][d.zadd].push(zt.slice(0, 200));
      sv();
      renderEmp();
    } else if (d.zreset !== undefined) {
      if (b.dataset.arm) {
        S.zone[cur] = JSON.parse(JSON.stringify(ZONE[cur] || { own: [], doit: [], dec: [], pass: [] }));
        sv();
        renderEmp();
      } else {
        b.dataset.arm = 1;
        b.textContent = "Правки пропадут. Нажмите ещё раз";
        setTimeout(function () {
          if (b.isConnected) {
            delete b.dataset.arm;
            b.textContent = "Вернуть исходные";
          }
        }, 3500);
      }
    } else if (d.st) {
      ["dev", "rl", "bn"].forEach(function (k) {
        $("st_" + k).hidden = k !== d.st;
      });
      document.querySelectorAll("#strTabs button").forEach(function (x) {
        x.classList.toggle("on", x.dataset.st === d.st);
      });
    }
  });
  document.addEventListener("change", function (e) {
    var f = e.target.dataset.f;
    if (!f) return;
    var r = e.target.closest(".t");
    if (!r) return;
    var t = byId(r.dataset.id);
    if (!t) return;
    if (f === "done") {
      t.done = e.target.checked;
      if (t.done) nextOccurrence(t);
    } else if (f === "lvl") t.lvl = +e.target.value;
    else if (f === "time") t.time = e.target.value;
    else {
      if (!e.target.value) return;
      if (f === "date") delete t.ord;
      t[f] = e.target.value;
    }
    sv();
    renderAll();
  });
  document.addEventListener("input", function (e) {
    var k = e.target.dataset.r;
    if (!k) return;
    var r = repData();
    r[k] = e.target.value;
    S.rep[repKey()] = r;
    saveInput();
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "kbq") {
      KQ = e.target.value;
      renderKbList();
    }
  });
  document.addEventListener("input", function (e) {
    var z = e.target.dataset.z;
    if (!z) return;
    var q = z.split(":");
    S.zone[cur][q[0]][+q[1]] = e.target.value;
    saveInput();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && e.target.classList && e.target.classList.contains("z-new")) {
      e.preventDefault();
      e.target.closest(".zadd").querySelector("button").click();
    }
  });
  function setPhoto(k, file) {
    var u = URL.createObjectURL(file),
      im = new Image();
    im.onload = function () {
      var m = Math.min(im.width, im.height),
        size = 160,
        q = 0.8,
        out,
        c = document.createElement("canvas"),
        g;
      do {
        c.width = c.height = size;
        g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, size, size);
        g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, size, size);
        out = c.toDataURL("image/jpeg", q);
        if (q > 0.55) q -= 0.1;
        else size -= 24;
      } while (out.length > 8000 && size >= 64);
      URL.revokeObjectURL(u);
      S.ph = S.ph || {};
      S.ph[k] = out;
      sv();
      renderEmp();
    };
    im.onerror = function () {
      URL.revokeObjectURL(u);
      alert("Не удалось открыть это фото. Выберите файл JPG или PNG.");
    };
    im.src = u;
  }
  document.addEventListener("change", function (e) {
    var t = e.target,
      k = t.dataset.photo;
    if (!k || !t.files[0]) return;
    var f = t.files[0];
    t.value = "";
    t.blur();
    setPhoto(k, f);
  });

  // Перетаскивание задач и звук
  var DR = null,
    AC = null,
    noClick = 0;
  function audio() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch (e) {}
  }
  function beep(f, len, vol) {
    if (!AC || !SND) return;
    try {
      var o = AC.createOscillator(),
        g = AC.createGain(),
        n = AC.currentTime;
      o.type = "sine";
      o.frequency.setValueAtTime(f, n);
      g.gain.setValueAtTime(vol, n);
      g.gain.exponentialRampToValueAtTime(0.001, n + len);
      o.connect(g);
      g.connect(AC.destination);
      o.start(n);
      o.stop(n + len);
    } catch (e) {}
  }
  function tidOf(u) {
    var r = u && (u.matches(".t[data-id]") ? u : u.querySelector && u.querySelector(".t[data-id]"));
    return r ? r.dataset.id : null;
  }
  function peer(u) {
    var i = tidOf(u),
      t = i && byId(i);
    return t && t.date === DR.date ? u : null;
  }
  function layTop(el) {
    var p = el.offsetParent || document.body;
    return p.getBoundingClientRect().top + p.clientTop + el.offsetTop;
  }
  function follow(y) {
    var u = DR.u;
    DR.dy = y - DR.grab - layTop(u);
    u.style.transform = "translateY(" + DR.dy + "px) scale(1.015)";
  }
  function slide(n, move) {
    var a = layTop(n);
    move();
    var d = a - layTop(n);
    if (n.animate)
      n.animate([{ transform: "translateY(" + d + "px)" }, { transform: "none" }], {
        duration: 170,
        easing: "cubic-bezier(.2,.8,.2,1)",
      });
  }
  function dragStart() {
    if (!DR) return;
    DR.on = 1;
    DR.grab = DR.y - layTop(DR.u);
    DR.dy = 0;
    DR.u.style.transition = "transform .12s ease-out,box-shadow .12s";
    DR.u.style.transform = "scale(1.015)";
    setTimeout(function () {
      if (DR && DR.on) DR.u.style.transition = "box-shadow .12s";
    }, 120);
    DR.u.classList.add("drag");
    document.body.classList.add("dragging");
    beep(520, 0.12, 0.2);
    if (navigator.vibrate) navigator.vibrate(25);
  }
  function dragEnd(save) {
    var d = DR;
    if (!d) return;
    clearTimeout(d.tm);
    DR = null;
    if (!d.on) return;
    document.body.classList.remove("dragging");
    d.u.style.transition = "transform .16s cubic-bezier(.2,.8,.2,1)";
    d.u.style.transform = "none";
    noClick = Date.now() + 400;
    var now = [].filter
      .call(d.box.children, function (c) {
        var i = tidOf(c),
          t = i && byId(i);
        return t && t.date === d.date;
      })
      .map(tidOf);
    if (save && now.join() !== d.was) {
      var all = on("", d.date),
        k = 0,
        next = all.map(function (t) {
          return now.indexOf(String(t.id)) < 0 ? t : byId(now[k++]);
        });
      next.forEach(function (t, i) {
        t.ord = i;
      });
      beep(330, 0.18, 0.25);
      sv();
    }
    setTimeout(function () {
      d.u.classList.remove("drag");
      d.u.style.transition = "";
      if (!DR || !DR.on) renderAll();
    }, 170);
  }
  document.addEventListener("pointerdown", function (e) {
    if (e.button > 0 || DR || e.target.closest("button,input,select,textarea,summary,.x,label,a")) return;
    var r = e.target.closest(".t[data-id]");
    if (!r) return;
    var t = byId(r.dataset.id);
    if (!t) return;
    audio();
    var u = r.closest(".slot") || r,
      box = u.parentNode;
    DR = { u: u, box: box, date: t.date, y: e.clientY, x: e.clientX, pid: e.pointerId, on: 0 };
    DR.was = [].filter
      .call(box.children, function (c) {
        var i = tidOf(c),
          q = i && byId(i);
        return q && q.date === t.date;
      })
      .map(tidOf)
      .join();
    DR.tm = setTimeout(dragStart, 180);
  });
  document.addEventListener("pointermove", function (e) {
    if (!DR || e.pointerId !== DR.pid) return;
    if (!DR.on) {
      if (Math.abs(e.clientY - DR.y) > 8 || Math.abs(e.clientX - DR.x) > 8) {
        clearTimeout(DR.tm);
        DR = null;
      }
      return;
    }
    e.preventDefault();
    var y = e.clientY,
      u = DR.u,
      n,
      top = y - DR.grab,
      h = u.offsetHeight;
    while ((n = peer(u.nextElementSibling))) {
      if (top + h < layTop(n) + n.offsetHeight / 2) break;
      slide(n, function () {
        DR.box.insertBefore(n, u);
      });
      beep(760, 0.05, 0.12);
    }
    while ((n = peer(u.previousElementSibling))) {
      if (top > layTop(n) + n.offsetHeight / 2) break;
      slide(n, function () {
        DR.box.insertBefore(n, u.nextSibling);
      });
      beep(880, 0.05, 0.12);
    }
    follow(y);
    if (y < 70) {
      window.scrollBy(0, -12);
      follow(y);
    } else if (y > innerHeight - 70) {
      window.scrollBy(0, 12);
      follow(y);
    }
  });
  document.addEventListener("pointerup", function () {
    if (DR && DR.on) audio();
    dragEnd(true);
  });
  document.addEventListener("pointercancel", function () {
    dragEnd(false);
  });
  document.addEventListener(
    "touchmove",
    function (e) {
      if (DR && DR.on) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener("contextmenu", function (e) {
    if (DR) e.preventDefault();
  });
  document.addEventListener(
    "click",
    function (e) {
      if (Date.now() < noClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  var SND = 1;
  try {
    SND = localStorage.getItem("mh_snd") === "0" ? 0 : 1;
  } catch (e) {}
  function note(f, at, len, vol) {
    if (!AC || !SND) return;
    try {
      var o = AC.createOscillator(),
        g = AC.createGain(),
        n = AC.currentTime + at;
      o.type = "sine";
      o.frequency.setValueAtTime(f, n);
      g.gain.setValueAtTime(0.0001, n);
      g.gain.exponentialRampToValueAtTime(vol, n + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, n + len);
      o.connect(g);
      g.connect(AC.destination);
      o.start(n);
      o.stop(n + len + 0.02);
    } catch (e) {}
  }
  function tap() {
    audio();
    note(660, 0, 0.11, 0.09);
    note(990, 0.018, 0.13, 0.05);
  }
  function chime() {
    audio();
    note(659, 0, 0.16, 0.1);
    note(880, 0.08, 0.18, 0.09);
    note(1319, 0.16, 0.32, 0.07);
  }
  var sb = document.createElement("button");
  sb.type = "button";
  sb.id = "snd";
  function sndLabel() {
    sb.innerHTML = glyph(SND ? "sound" : "mute");
    sb.setAttribute("aria-label", SND ? "Выключить звук" : "Включить звук");
    sb.title = sb.getAttribute("aria-label");
  }
  sndLabel();
  $("bar").appendChild(sb);
  sb.addEventListener("click", function () {
    SND = SND ? 0 : 1;
    try {
      localStorage.setItem("mh_snd", String(SND));
    } catch (e) {}
    sndLabel();
    tap();
  });
  document.addEventListener(
    "click",
    function (e) {
      if (Date.now() < noClick) return;
      var b = e.target.closest("button,a.act,a.entry,summary");
      if (b && b !== sb) tap();
    },
    true,
  );
  document.addEventListener(
    "change",
    function (e) {
      var t = e.target;
      if (t.type === "checkbox") {
        if (t.checked) chime();
        else tap();
      }
    },
    true,
  );

  // Редактируемые страницы
  var PG = ["st_dev", "st_rl", "st_bn", "plan"],
    PGO = {},
    PGE = {};
  var PGT = "h2,h3,p,li,span.chip,span.when";
  function pgClean(html) {
    var src = new DOMParser().parseFromString("<body>" + html, "text/html").body,
      out = document.createElement("div");
    (function walk(a, b) {
      [].forEach.call(a.childNodes, function (n) {
        if (n.nodeType === 3) {
          b.appendChild(document.createTextNode(n.nodeValue));
          return;
        }
        if (n.nodeType !== 1 || n.classList.contains("pgx") || /^(SCRIPT|STYLE|BUTTON)$/.test(n.tagName)) return;
        if (!/^(DIV|H2|H3|P|OL|UL|LI|SPAN|B|I|BR|STRONG|EM)$/.test(n.tagName)) {
          walk(n, b);
          return;
        }
        var c = document.createElement(n.tagName),
          k = (n.getAttribute("class") || "")
            .split(/\s+/)
            .filter(function (x) {
              return /^(steps|pl|chips|chip|when|card|grid|lead|note)$/.test(x);
            })
            .join(" "),
          st = n.getAttribute("style");
        if (k) c.className = k;
        if (st && /^margin-top:\s*\d+(px)?;?$/.test(st)) c.setAttribute("style", st);
        walk(n, c);
        b.appendChild(c);
      });
    })(src, out);
    return out.innerHTML;
  }
  function pgBtn(act, text, label) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pgx " + (text === "×" ? "pgd" : "act alt");
    b.dataset.pg = act;
    b.textContent = text;
    b.contentEditable = "false";
    if (label) b.setAttribute("aria-label", label);
    return b;
  }
  function pgDraw(k) {
    var el = $(k),
      html = pgClean((S.pg || {})[k] != null ? S.pg[k] : PGO[k]);
    el.innerHTML = html;
    var bar = document.createElement("div");
    bar.className = "pgx pgbar";
    if (!PGE[k]) {
      bar.appendChild(pgBtn("edit", "✏️ Редактировать"));
    } else {
      bar.appendChild(pgBtn("done", "✓ Готово"));
      bar.appendChild(pgBtn("reset", "Вернуть исходное"));
      var h = document.createElement("span");
      h.textContent = "Нажмите на текст и правьте. × удаляет, «+» добавляет.";
      bar.appendChild(h);
      el.querySelectorAll(PGT).forEach(function (x) {
        x.contentEditable = "true";
        x.classList.add("pge");
      });
      el.querySelectorAll("li,span.chip").forEach(function (x) {
        x.appendChild(pgBtn("del", "×", "Удалить пункт"));
      });
      el.querySelectorAll("ol,ul,.chips").forEach(function (x) {
        x.after(pgBtn("add", x.classList.contains("chips") ? "+ метка" : "+ пункт"));
      });
      el.querySelectorAll(".grid>.card").forEach(function (x) {
        x.appendChild(pgBtn("delcard", "Удалить блок"));
      });
      el.querySelectorAll(".grid").forEach(function (x) {
        x.after(pgBtn("card", "+ блок"));
      });
    }
    el.prepend(bar);
  }
  function applyPages() {
    for (const k of PG) if (!PGE[k] && $(k).closest("section").id === V) pgDraw(k);
  }
  function pgSave(k) {
    S.pg = S.pg || {};
    var h = pgClean($(k).innerHTML);
    if (h === pgClean(PGO[k])) delete S.pg[k];
    else S.pg[k] = h;
    sv();
  }
  function pgKey(n) {
    return PG.filter(function (k) {
      return $(k).contains(n);
    })[0];
  }
  function pgFocus(x) {
    x.focus();
    var r = document.createRange();
    r.selectNodeContents(x.firstChild);
    var g = getSelection();
    g.removeAllRanges();
    g.addRange(r);
  }
  function pgNew(list) {
    var chip = list.classList.contains("chips"),
      x = document.createElement(chip ? "span" : "li");
    if (chip) x.className = "chip";
    x.classList.add("pge");
    x.contentEditable = "true";
    x.appendChild(document.createTextNode(chip ? "Новая метка" : "Новый пункт"));
    x.appendChild(pgBtn("del", "×", "Удалить пункт"));
    list.appendChild(x);
    return x;
  }
  PG.forEach(function (k) {
    PGO[k] = $(k).innerHTML;
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pg]");
    if (!b) return;
    var k = pgKey(b),
      a = b.dataset.pg;
    if (!k) return;
    if (a === "edit") {
      PGE[k] = 1;
      pgDraw(k);
    } else if (a === "done") {
      $(k)
        .querySelectorAll("li,span.chip")
        .forEach(function (x) {
          var c = x.cloneNode(true);
          c.querySelectorAll(".pgx").forEach(function (y) {
            y.remove();
          });
          if (!c.textContent.trim()) x.remove();
        });
      pgSave(k);
      delete PGE[k];
      pgDraw(k);
    } else if (a === "reset")
      mConfirm(b, function () {
        delete (S.pg || {})[k];
        sv();
        delete PGE[k];
        pgDraw(k);
      });
    else if (a === "del") {
      b.parentNode.remove();
      pgSave(k);
    } else if (a === "add") {
      var x = pgNew(b.previousElementSibling);
      pgSave(k);
      pgFocus(x);
    } else if (a === "delcard")
      mConfirm(b, function () {
        b.parentNode.remove();
        pgSave(k);
      });
    else if (a === "card") {
      var c = document.createElement("div");
      c.className = "card";
      c.innerHTML = '<span class="when">Новый блок</span><ul class="pl"><li>Новый пункт</li></ul>';
      b.previousElementSibling.appendChild(c);
      pgSave(k);
      pgDraw(k);
    }
  });
  document.addEventListener("input", function (e) {
    if (!e.target.isContentEditable) return;
    var k = pgKey(e.target);
    if (k) pgSave(k);
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key !== "Enter" || !t.isContentEditable || !pgKey(t)) return;
    e.preventDefault();
    if (t.tagName === "LI") {
      var x = pgNew(t.parentNode);
      t.after(x);
      pgSave(pgKey(x));
      pgFocus(x);
    } else t.blur();
  });
  document.addEventListener("paste", function (e) {
    var t = e.target.nodeType === 1 ? e.target : e.target.parentNode;
    if (!t.isContentEditable || !pgKey(t)) return;
    e.preventDefault();
    document.execCommand(
      "insertText",
      false,
      (e.clipboardData.getData("text/plain") || "").replace(/\s*\n\s*/g, " "),
    );
  });
  // Чаще проверяем открытый чат, скрытые вкладки не опрашивают сервер.
  if (API) {
    setSt("Подключаюсь…");
    let lastSync = 0;
    const wake = () => {
      if (document.hidden || !navigator.onLine) return;
      if (dirty) {
        if (!busy) push();
        return;
      }
      if (!busy && Date.now() - lastSync > 1200) {
        lastSync = Date.now();
        pull();
      }
    };
    wake();
    let pulse54;
    const tick54=()=>{
      clearTimeout(pulse54);
      if(document.hidden||!navigator.onLine)return;
      if(!dirty&&Date.now()-lastSync>=(V==="chat"?3000:8000))wake();
      pulse54=setTimeout(tick54,Math.max(1000,(V==="chat"?3000:8000)-(Date.now()-lastSync)));
    };
    const resume54=()=>{wake();tick54()};
    tick54();
    window.addEventListener("online",resume54);
    document.addEventListener("visibilitychange",resume54);
    window.addEventListener("mh-section54",tick54);
    window.addEventListener("focus", wake);
  } else {
    setSt("Локально");
    localCopy = JSON.stringify(S);
    window.addEventListener("storage", (e) => {
      if (e.key === "team_alerts") {
        loadEvents();
        badge();
        return;
      }
      if (e.key !== "mh2" || !e.newValue) return;
      try {
        const next = JSON.parse(e.newValue);
        if (!next.team?.length || !Array.isArray(next.tasks)) return;
        if (localCopy === e.newValue) return;
        const editing =
          sheet.open || document.activeElement.matches("input,textarea,select,[contenteditable=true]");
        if (saveTimer && localCopy) {
          const prev = JSON.parse(localCopy);
          for (const field of ["ml", "mt"])
            next[field] = Object.values(mg(mapOf(prev[field]), mapOf(S[field]), mapOf(next[field])));
          for (const field of ["zone", "rep"])
            next[field] = mg(prev[field] || {}, S[field] || {}, next[field] || {});
        }
        localCopy = e.newValue;
        S = next;
        syncTeam();
        previous = undefined;
        observeEvents();
        if (editing) {
          chBadge();
          toast("Обновлено в другой вкладке");
          return;
        }
        rerender();
      } catch {}
    });
  }

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset.tbot === undefined) return;
    var v = t.value
      .trim()
      .replace(/^https?:\/\/max\.ru\//i, "")
      .replace(/^@/, "")
      .split(/[?\/#]/)[0];
    if (v && !/^[A-Za-z0-9_.-]{3,80}$/.test(v)) {
      alert("Не похоже на имя бота. Вставьте ссылку вида https://max.ru/имя_бота");
      return;
    }
    S.bot = v;
    sv();
    t.blur();
    renderTeam();
  });

  // Состав команды
  var TCN = ["Голубой", "Жёлтый", "Зелёный", "Розовый", "Фиолетовый", "Оранжевый"];

  function tmOf(t) {
    var c = t.closest("[data-tid]");
    return (
      c &&
      S.team.filter(function (m) {
        return m.id === c.dataset.tid;
      })[0]
    );
  }
  function renderTeam() {
    $("team").innerHTML =
      '<h2>Команда</h2><p class="lead" style="font-size:14px">Добавляйте и убирайте сотрудников, изменения видят все. MAX user_id нужен для уведомлений: сотрудник нажимает «Начать» в боте MAX, а id можно вписать сюда или он подтянется скриптом.</p>' +
      '<div class="card"><div class="fld" style="grid-template-columns:1fr"><div><label>Имя бота в MAX или ссылка на него<input data-tbot placeholder="https://max.ru/имя_бота" value="' +
      esc(S.bot || "") +
      '"></label></div></div><p class="lead" style="font-size:13px;margin:0">Заполните один раз и нажмите вне поля: у сотрудников появятся ссылки-приглашения.</p></div>' +
      S.team
        .map(function (m) {
          return (
            '<div class="card" data-tid="' +
            esc(m.id) +
            '"><div class="fld"><div><label>Имя<input data-tf="name" maxlength="40" value="' +
            esc(m.name) +
            '"></label></div><div><label>Роль<input data-tf="role" maxlength="80" value="' +
            esc(m.role) +
            '"></label></div><div><label>Цвет<select data-tf="color">' +
            TC.map(function (c, i) {
              return '<option value="' + c + '"' + (c === m.color ? " selected" : "") + ">" + TCN[i] + "</option>";
            }).join("") +
            (TC.indexOf(m.color) < 0 ? '<option value="' + esc(m.color) + '" selected>Текущий</option>' : "") +
            '</select></label></div><div><label>MAX user_id<input data-tf="uid" inputmode="numeric" value="' +
            esc(m.uid || "") +
            '"></label></div></div><label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="radio" name="boss" data-tf="boss" style="width:20px;height:20px"' +
            (m.boss ? " checked" : "") +
            "> Руководитель (ему уходят отчёты)</label>" +
            (m.uid
              ? '<p class="lead" style="font-size:13px;margin:6px 0">✅ Подключён к боту MAX</p>'
              : S.bot
                ? '<button class="act" data-tlink="' +
                  esc(m.id) +
                  '" type="button">🔗 Скопировать ссылку-приглашение</button>'
                : '<p class="lead" style="font-size:13px;margin:6px 0">Чтобы появилась ссылка-приглашение, впишите имя бота в поле вверху.</p>') +
            '<button class="act alt" data-tdel="' +
            esc(m.id) +
            '" type="button">Удалить сотрудника</button></div>'
          );
        })
        .join("") +
      '<div class="card"><h3 style="margin-top:0">Новый сотрудник</h3><div class="fld"><div><label>Имя<input class="tn-n" maxlength="40"></label></div><div><label>Роль<input class="tn-r" maxlength="80"></label></div></div><button class="act" data-tadd type="button">Добавить</button></div>';
  }
  document.addEventListener("input", function (e) {
    var t = e.target,
      f = t.dataset.tf;
    if (!f || f === "boss" || f === "color") return;
    var m = tmOf(t);
    if (!m) return;
    m[f] = f === "uid" ? t.value.replace(/\D/g, "") : t.value.slice(0, 80);
    sv();
    syncTeam();
    drawTeam();
  });
  document.addEventListener("change", function (e) {
    var t = e.target,
      f = t.dataset.tf;
    if (f !== "boss" && f !== "color") return;
    var m = tmOf(t);
    if (!m) return;
    if (f === "boss")
      S.team.forEach(function (x) {
        x.boss = x === m;
      });
    else m.color = t.value;
    sv();
    syncTeam();
    drawTeam();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || V !== "team") return;
    if (b.dataset.tadd !== undefined) {
      var n = document.querySelector(".tn-n"),
        v = n.value.trim();
      if (!v) {
        n.focus();
        return;
      }
      S.team.push({
        id: "e" + uid(),
        name: v.slice(0, 40),
        role: document.querySelector(".tn-r").value.trim().slice(0, 80),
        color: TC[S.team.length % TC.length],
      });
      syncTeam();
      sv();
      renderTeam();
      drawTeam();
    } else if (b.dataset.tlink) copyTxt(b, "https://max.ru/" + S.bot + "?start=" + b.dataset.tlink);
    else if (b.dataset.tdel) {
      mConfirm(b, function () {
        if (S.team.length < 2) {
          alert("Должен остаться хотя бы один сотрудник.");
          return;
        }
        var id = b.dataset.tdel,
          left = S.team.filter(function (m) {
            return m.id !== id;
          });
        if (
          !left.some(function (m) {
            return m.boss;
          })
        )
          left[0].boss = true;
        var to = left.filter(function (m) {
          return m.boss;
        })[0].id;
        S.tasks.forEach(function (t) {
          if (t.emp === id) t.emp = to;
        });
        S.mt.forEach(function (x) {
          if (x.emp === id) x.emp = to;
        });
        S.team = left;
        if (S.ph) delete S.ph[id];
        syncTeam();
        sv();
        renderTeam();
        drawTeam();
      });
    }
  });

  var OPEN = 0;
  function grow(t) {
    if (t) {
      t.style.height = "auto";
      t.style.height = Math.max(t.scrollHeight, 200) + "px";
    }
  }
  function mrowH(x, l) {
    var dt = x.date ? mfmt(x.date).slice(0, 5) + (x.time ? " " + x.time : "") : "",
      sub = [MST[x.st], dt, x.contact, x.phone, x.n ? (l.label ? l.label + ": " : "") + x.n : ""]
        .filter(Boolean)
        .join(" · "),
      sn = (x.note || "").split("\n")[0].slice(0, 90);
    return (
      '<button class="nr" data-mopen="' +
      x.id +
      '" type="button" style="--sc:' +
      MSC[x.st] +
      '"><b>' +
      esc(x.name) +
      "</b><small>" +
      esc(sub) +
      "</small>" +
      (sn ? "<small>" + esc(sn) + "</small>" : "") +
      "</button>"
    );
  }
  function mEdit(x, l) {
    var hn = mhint(x);
    return (
      '<div class="mm"><button class="act alt" data-mback type="button" style="margin:0 0 8px">← К списку «' +
      esc(l.name) +
      '»</button><div class="mc" data-mid="' +
      x.id +
      '">' +
      '<input class="ntt" data-mf="name" maxlength="120" value="' +
      esc(x.name) +
      '" placeholder="Название" aria-label="Название">' +
      '<textarea class="nt" data-mf="note" placeholder="Пишите здесь: о чём договорились, что обещали, что делать дальше" aria-label="Заметки">' +
      esc(x.note) +
      "</textarea>" +
      '<div class="card" style="margin-top:10px"><div class="fld"><div><label>Статус<select data-mf="st">' +
      MST.map(function (s, i) {
        return '<option value="' + i + '"' + (i === x.st ? " selected" : "") + ">" + s + "</option>";
      }).join("") +
      '</select></label></div><div><label>Дата<input data-mf="date" type="date" value="' +
      esc(x.date) +
      '"></label></div><div><label>Время<input data-mf="time" type="time" value="' +
      esc(x.time) +
      '"></label></div><div><label>Кому напомнить<select data-mf="emp">' +
      mEmpOpt(x.emp || E[0][0]) +
      '</select></label></div><div><label>Контактное лицо<input data-mf="contact" value="' +
      esc(x.contact) +
      '"></label></div><div><label>Телефон<input data-mf="phone" type="tel" value="' +
      esc(x.phone) +
      '"></label></div><div><label>' +
      esc(l.label || "Дополнительно") +
      '<input data-mf="n" value="' +
      esc(x.n) +
      '"></label></div></div>' +
      (hn ? '<p class="lead" style="font-size:12px;margin:0">' + hn + "</p>" : "") +
      "</div>" +
      '<button class="act alt" data-mdel="' +
      x.id +
      '" type="button">Удалить запись</button></div></div>'
    );
  }
  function renderMBody() {
    var bd = $("mbody");
    if (!bd) return;
    var l = mlist(),
      n = S.mt.filter(function (x) {
        return x.l == l.id;
      }).length,
      a = S.mt
        .filter(function (x) {
          if (x.l != l.id) return false;
          if (MF >= 0 && x.st !== MF) return false;
          return !MQ || [x.name, x.contact, x.phone, x.note, x.n].join(" ").toLowerCase().indexOf(MQ) > -1;
        })
        .sort(function (x, y) {
          var p = x.date || "9",
            s = y.date || "9";
          return p < s ? -1 : p > s ? 1 : y.id - x.id;
        });
    bd.innerHTML = a.length
      ? a
          .map(function (x) {
            return mrowH(x, l);
          })
          .join("")
      : '<p class="lead" style="font-size:14px">' +
        (n ? "По этому фильтру никого нет." : "Список пуст. Впишите название выше и нажмите «Добавить».") +
        "</p>";
  }
  function renderMeet() {
    var l = mlist(),
      c = 0;
    S.mt.forEach(function (x) {
      if (
        x.emp !== "all" &&
        !E.some(function (e) {
          return e[0] === x.emp;
        })
      ) {
        x.emp = E[0][0];
        c = 1;
      }
    });
    if (c) sv();
    var x =
      OPEN &&
      S.mt.filter(function (y) {
        return y.id == OPEN && y.l == l.id;
      })[0];
    if (x) {
      $("meet").innerHTML = mEdit(x, l);
      setTimeout(function () {
        grow($("meet").querySelector(".nt"));
      }, 0);
      return;
    }
    OPEN = 0;
    var items = S.mt.filter(function (y) {
        return y.l == l.id;
      }),
      h =
        '<div class="mm"><h2 style="margin:0 0 2px">Блокнот</h2><p class="lead" style="font-size:13px;margin:0 0 4px">Выберите список, нажмите на запись, она откроется как страница, и её можно править. Team напомнит о встрече за 30 минут, пока приложение открыто.</p>';
    h +=
      '<div class="sub">' +
      S.ml
        .map(function (z) {
          return (
            '<button data-mlist="' +
            z.id +
            '" class="' +
            (z.id == l.id ? "on" : "") +
            '">' +
            esc(z.name) +
            " (" +
            S.mt.filter(function (y) {
              return y.l == z.id;
            }).length +
            ")</button>"
          );
        })
        .join("") +
      '<button data-maddl type="button">+ Список</button></div>';
    h +=
      '<div class="mrow"><input id="mnn" class="grow" placeholder="Новая запись: название" maxlength="120" aria-label="Название новой записи"><button class="act" data-madd type="button">Добавить</button></div>';
    h +=
      '<div class="mrow"><input id="mq" type="search" class="grow" placeholder="Поиск" value="' +
      esc(MQ) +
      '" aria-label="Поиск"><select id="mfs" aria-label="Статус">' +
      [[-1, "Все статусы", items.length]]
        .concat(
          MST.map(function (s, i) {
            return [
              i,
              s,
              items.filter(function (y) {
                return y.st === i;
              }).length,
            ];
          }),
        )
        .map(function (c2) {
          return (
            '<option value="' +
            c2[0] +
            '"' +
            (MF === c2[0] ? " selected" : "") +
            ">" +
            c2[1] +
            " (" +
            c2[2] +
            ")</option>"
          );
        })
        .join("") +
      "</select></div>";
    h +=
      '<div id="mbody"></div><details class="card" style="margin-top:10px"><summary><b>Настройки списка</b></summary><div class="mrow"><input id="mname" class="grow" maxlength="60" value="' +
      esc(l.name) +
      '" aria-label="Название списка"><input id="mlab" class="grow" maxlength="60" value="' +
      esc(l.label) +
      '" aria-label="Подпись доп. поля" placeholder="Подпись доп. поля"><button class="act alt" data-mdell type="button">Удалить список</button></div></details>';
    h +=
      '<div class="mrow"><button class="act alt" data-mcp type="button">Скопировать блокнот</button><button class="act alt" data-mcsv type="button">Скачать CSV</button></div></div>';
    $("meet").innerHTML = h;
    renderMBody();
  }
  function mText() {
    var o = ["Блокнот", ""];
    S.ml.forEach(function (l) {
      o.push(l.name + ":");
      S.mt
        .filter(function (x) {
          return x.l == l.id;
        })
        .forEach(function (x) {
          o.push(
            "• " +
              x.name +
              " — " +
              MST[x.st] +
              (x.contact ? "; " + x.contact : "") +
              (x.phone ? "; " + x.phone : "") +
              (x.date ? "; дата " + mfmt(x.date) + (x.time ? " " + x.time : "") : "") +
              (x.n ? "; " + (l.label || "").toLowerCase() + ": " + x.n : "") +
              (x.note ? "\n   " + x.note.replace(/\n/g, "\n   ") : ""),
          );
        });
      o.push("");
    });
    return o.join("\n");
  }
  function mCsv() {
    var r = [["Список", "Название", "Статус", "Контакт", "Телефон", "Дата", "Время", "Дополнительно", "Заметки"]];
    S.ml.forEach(function (l) {
      S.mt
        .filter(function (x) {
          return x.l == l.id;
        })
        .forEach(function (x) {
          r.push([l.name, x.name, MST[x.st], x.contact, x.phone, x.date, x.time, x.n, x.note]);
        });
    });
    return (
      "\ufeff" +
      r
        .map(function (a) {
          return a
            .map(function (c) {
              return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"';
            })
            .join(";");
        })
        .join("\r\n")
    );
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || V !== "meet") return;
    var d = b.dataset;
    if (d.mopen) {
      OPEN = +d.mopen;
      renderMeet();
      $("meet").scrollIntoView({ block: "start" });
    } else if (d.mback !== undefined) {
      OPEN = 0;
      renderMeet();
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains("nt")) grow(t);
  });

  // Общие окна и быстрые действия
  const sheet = $("sheet");
  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    $("toast").textContent = message;
    $("toast").hidden = false;
    toastTimer = setTimeout(() => ($("toast").hidden = true), 3200);
  }
  function panel(title, html) {
    sheet.innerHTML =
      '<header><h2 id="sheetTitle">' +
      esc(title) +
      '</h2><button type="button" aria-label="Закрыть" data-do="close">' +
      glyph("close") +
      "</button></header>" +
      html +
      '<p class="problem" role="alert"></p>';
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  function problem(err) {
    const message = err?.message || "Не удалось сохранить";
    if (sheet.open) sheet.querySelector(".problem").textContent = message;
    else toast(message);
  }
  function field(label, name, value = "", type = "text", required = true) {
    return (
      "<label>" +
      label +
      '<input name="' +
      name +
      '" type="' +
      type +
      '" value="' +
      esc(value) +
      '" ' +
      (required ? "required" : "") +
      ' maxlength="300"></label>'
    );
  }
  function formPanel(title, html, save) {
    panel(title, '<form class="editForm">' + html + '<button class="act" type="submit">Сохранить</button></form>');
    const form = sheet.querySelector("form");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const b = form.querySelector("[type=submit]");
      if (b.disabled) return;
      b.disabled = true;
      b.textContent = "Сохраняю…";
      try {
        await save(new FormData(form), form);
        if (form.isConnected) sheet.close();
      } catch (err) {
        problem(err);
      } finally {
        b.disabled = false;
        b.textContent = "Сохранить";
      }
    };
  }
  function choice(action, icon, label, key = "") {
    return (
      '<button class="choice" data-do="' +
      action +
      '" data-key="' +
      esc(key) +
      '">' +
      glyph(icon) +
      esc(label) +
      glyph("next") +
      "</button>"
    );
  }
  function quickMenu() {
    panel(
      "Быстро добавить",
      choice("task", "tasks", "Задача") +
        choice("meeting", "cal", "Встреча") +
        choice("note", "meet", "Заметка") +
        choice("library", "kb", "Материал или папка"),
    );
  }
  function meetingForm(isMeeting) {
    const opts = S.ml
      .map(
        (l) =>
          '<option value="' + esc(l.id) + '" ' + (ML == l.id ? "selected" : "") + ">" + esc(l.name) + "</option>",
      )
      .join("");
    formPanel(
      isMeeting ? "Новая встреча" : "Новая заметка",
      field("Название", "name") +
        '<label>Список<select name="list">' +
        opts +
        "</select></label>" +
        (isMeeting
          ? '<div class="pair">' +
            field("Дата", "date", iso(new Date()), "date") +
            field("Время", "time", "", "time") +
            '</div><label>Участник<select name="emp">' +
            mEmpOpt(cur) +
            "</select></label>"
          : "") +
        '<label>Заметки<textarea rows="4" name="note" maxlength="6000"></textarea></label>',
      (d) => {
        const name = d.get("name").trim();
        if (!name) throw Error("Введите название");
        const entry = {
          id: uid(),
          l: +d.get("list"),
          name: name.slice(0, 120),
          contact: "",
          phone: "",
          n: "",
          date: d.get("date") || "",
          time: d.get("time") || "",
          emp: d.get("emp") || cur,
          note: d.get("note"),
          st: isMeeting ? 2 : 0,
        };
        S.mt.push(entry);
        sv();
        ML = entry.l;
        OPEN = entry.id;
        MF = -1;
        MQ = "";
        show("meet");
        toast(isMeeting ? "Встреча добавлена" : "Заметка сохранена");
      },
    );
  }
  function openMeeting(key) {
    const m = S.mt.find((x) => x.id == key);
    if (!m) return toast("Запись удалена");
    ML = m.l;
    OPEN = m.id;
    MF = -1;
    MQ = "";
    show("meet");
  }
  const priorities = ["Обычный", "Важный", "Срочный"],
    cycles = ["Без повтора", "Каждый день", "По будням", "Раз в неделю", "Раз в месяц"];
  function opts(list, n) {
    return list
      .map((s, i) => '<option value="' + i + '" ' + (i === n ? "selected" : "") + ">" + s + "</option>")
      .join("");
  }
  function rules(t) {
    return (
      '<div class="ruleFields"><label>Приоритет<select class="priority">' +
      opts(priorities, t.priority) +
      '</select></label><label>Повтор после выполнения<select class="repeat">' +
      opts(cycles, t.repeat) +
      "</select></label></div>"
    );
  }
  function readRules(el) {
    return { priority: +el.querySelector(".priority").value, repeat: +el.querySelector(".repeat").value };
  }
  function nextOccurrence(t) {
    if (!t.repeat || t.next) return;
    const d = pd(t.date),
      base = d > new Date() ? d : pd(iso(new Date()));
    let next = addD(base, t.repeat === 3 ? 7 : 1);
    if (t.repeat === 2) while (next.getDay() === 6 || next.getDay() === 0) next = addD(next, 1);
    if (t.repeat === 4) {
      const day = t.monthDay || d.getDate();
      next = new Date(base.getFullYear(), base.getMonth() + 1, 1);
      next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
      t.monthDay = day;
    }
    const id = uid();
    S.tasks.push({
      ...t,
      id,
      date: iso(next),
      done: false,
      ord: undefined,
      comments: [],
      checks: (t.checks || []).map((c) => ({ ...c, done: false })),
    });
    t.next = id;
    toast("Следующая задача · " + lab(iso(next)));
  }
  function taskLink(t) {
    const tags = [
      t.priority ? priorities[t.priority] : "",
      t.repeat ? "↻ " + cycles[t.repeat] : "",
      t.checks?.length ? "✓ " + t.checks.filter((x) => x.done).length + "/" + t.checks.length : "",
      t.comments?.length ? "Комментарии · " + t.comments.length : "",
      t.files?.length ? "Файлы · " + t.files.length : "",
    ].filter(Boolean);
    return (
      '<button class="taskTitle" data-do="editTask" data-key="' +
      esc(t.id) +
      '">' +
      esc(t.title) +
      "</button>" +
      (tags.length
        ? '<div class="taskTags" data-level="' + (t.priority || 0) + '">' + esc(tags.join("  ·  ")) + "</div>"
        : "")
    );
  }
  function taskTools(t) {
    return (
      '<div class="taskTools"><button data-do="editTask" data-key="' +
      esc(t.id) +
      '">Открыть задачу</button>' +
      (!t.done ? '<button data-do="tomorrow" data-key="' + esc(t.id) + '">На завтра</button>' : "") +
      "</div>"
    );
  }
  function checkLine(c = {}) {
    return (
      '<div class="checkLine"><input type="checkbox" aria-label="Выполнено" ' +
      (c.done ? "checked" : "") +
      '><input type="text" aria-label="Подзадача" placeholder="Новая подзадача" maxlength="200" value="' +
      esc(c.text || "") +
      '"><button type="button" data-do="removeLine" aria-label="Убрать подзадачу">×</button></div>'
    );
  }
  function taskForm(t) {
    if (!t) return toast("Задача удалена");
    const files = (t.files || [])
      .map(
        (f, i) =>
          '<div class="fileLine" data-index="' +
          i +
          '">' +
          (f.local
            ? '<button type="button" data-do="download" data-key="' +
              esc(f.local) +
              '">' +
              esc(f.title) +
              "</button>"
            : validLink(f.url)
              ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(f.title) + "</a>"
              : "") +
          '<button type="button" data-do="removeLine" aria-label="Убрать вложение">×</button></div>',
      )
      .join("");
    const comments = (t.comments || [])
      .map(
        (c) =>
          '<p class="comment"><small>' +
          esc(c.author) +
          " · " +
          esc(new Date(c.at).toLocaleString("ru-RU")) +
          "</small>" +
          esc(c.text) +
          "</p>",
      )
      .join("");
    const snapshot = JSON.stringify(t);
    formPanel(
      "Задача",
      field("Название", "name", t.title) +
        '<div class="pair">' +
        field("Дата", "date", t.date, "date") +
        field("Время", "time", t.time || "", "time", false) +
        '</div><label>Сотрудник<select name="employee">' +
        optE(t.emp) +
        "</select></label>" +
        rules(t) +
        '<div><b>Чек-лист</b><div id="checks">' +
        (t.checks || []).map(checkLine).join("") +
        '</div><button type="button" class="textAction" data-do="check">＋ Подзадача</button></div><div>' +
        comments +
        '<label>Комментарий<textarea name="comment" maxlength="1800" rows="2" placeholder="Напишите комментарий"></textarea></label></div><div id="attachments">' +
        files +
        '<label>Прикрепить файлы<input type="file" name="attach" multiple></label><small>До 15 МБ каждый' +
        (API ? "" : ". Только в этом браузере") +
        "</small></div>",
      async (d, f) => {
        const title = d.get("name").trim();
        if (!title) throw Error("Введите название");
        const next = readRules(f),
          comment = d.get("comment").trim(),
          old = t.files || [];
        const files = Array.from(f.querySelectorAll("[data-index]"), (el) => old[+el.dataset.index]);
        for (const file of d.getAll("attach")) if (file.name) files.push(await storeFile(file));
        if (JSON.stringify(byId(t.id)) !== snapshot) throw Error("Задача изменилась. Откройте её заново.");
        t = byId(t.id);
        const checks = Array.from(f.querySelectorAll(".checkLine"), (el) => ({
          text: el.querySelector("[type=text]").value.trim(),
          done: el.querySelector("[type=checkbox]").checked,
        })).filter((x) => x.text);
        const comments = (t.comments || []).slice();
        if (comment) comments.push({ text: comment, author: chMe() ? nm(chMe()) : "Комментарий", at: Date.now() });
        if (t.date !== d.get("date")) {
          delete t.ord;
          delete t.monthDay;
        }
        Object.assign(t, next, {
          title: title.slice(0, 200),
          date: d.get("date"),
          time: d.get("time"),
          emp: d.get("employee"),
          checks,
          comments,
          files,
        });
        sv();
        renderAll();
        toast("Задача сохранена");
      },
    );
  }
  function moveTomorrow(ts) {
    for (const t of ts) {
      t.date = iso(addD(new Date(), 1));
      delete t.ord;
    }
    sv();
    renderAll();
    toast("Перенесено на завтра · " + ts.length);
  }
  function dayOverview() {
    return '<div id="brief">' + overviewBody() + "</div>";
  }
  function pendingMeetings() {
    return S.mt
      .filter((x) => x.date && x.time && x.st < 3)
      .map((m) => ({ m, ms: new Date(m.date + "T" + m.time).getTime() - Date.now() }))
      .filter((x) => x.ms >= 0)
      .sort((a, b) => a.ms - b.ms);
  }
  function overviewBody() {
    const m = pendingMeetings().find((x) => x.m.emp === cur || x.m.emp === "all")?.m;
    return (
      (m ? choice("openMeeting", "cal", lab(m.date) + " · " + m.time + "  " + m.name, m.id) : "") +
      (unread ? choice("goChat", "chat", "Новые сообщения · " + unread) : "")
    );
  }
  function updateUnread(n) {
    if (!document.getElementById("alerts")?.firstChild) return;
    unread = n;
    if ($("brief")) {
      const html = overviewBody();
      if ($("brief").innerHTML !== html) $("brief").innerHTML = html;
    }
  }

  // События не передаются во внешние сервисы при локальном запуске.
  let unread = Number($("chbd").textContent) || 0,
    events = [],
    previous,
    dayStamp = iso(new Date());
  function loadEvents() {
    try {
      events = JSON.parse(localStorage.getItem("team_alerts") || "[]");
      if (!Array.isArray(events)) events = [];
    } catch {
      events = [];
    }
  }
  function badge() {
    const n = events.filter((x) => !x.read).length;
    $("alerts").innerHTML = glyph("bell") + (n ? "<span>" + Math.min(n, 99) + "</span>" : "");
    $("alerts").setAttribute("aria-label", "Уведомления, непрочитанных " + n);
  }
  function saveEvents() {
    events = events.slice(0, 120);
    try {
      localStorage.setItem("team_alerts", JSON.stringify(events));
    } catch {}
    badge();
  }
  function notice(title, body, kind, key, once) {
    if (once && events.some((x) => x.once === once)) return;
    events.unshift({ title, body, kind, key, once, at: Date.now(), read: false });
    saveEvents();
  }
  function observeEvents() {
    const after = {
      tasks: new Map(S.tasks.map((t) => [t.id, { emp: t.emp, done: t.done, comments: t.comments?.length || 0 }])),
      files: new Map(S.kb.map((k) => [k.id, k.url || k.local])),
      chat: new Set(Object.keys(S.ch || {})),
    };
    if (previous) {
      for (const t of S.tasks) {
        const old = previous.tasks.get(t.id);
        if (!old || old.emp !== t.emp) notice("Задача · " + nm(t.emp), t.title, "editTask", t.id);
        if (old && !old.done && t.done) notice("Выполнено · " + nm(t.emp), t.title, "editTask", t.id);
        if (old && (t.comments?.length || 0) > old.comments)
          notice("Комментарий · " + t.title, t.comments.at(-1).text, "editTask", t.id);
      }
      for (const k of S.kb)
        if (!previous.files.has(k.id) || previous.files.get(k.id) !== (k.url || k.local))
          notice("Материал · " + k.cat, k.title, "goFile", k.id);
      for (const [id, m] of Object.entries(S.ch || {})) {
        if (previous.chat.has(id)) continue;
        const who = E.filter((e) => (m.t || "").toLowerCase().includes("@" + e[1].toLowerCase()));
        if (who.length)
          notice("Упоминание · " + who.map((e) => e[1]).join(", "), nm(m.a) + " · " + m.t, "goChat", id);
      }
    }
    previous = after;
    refreshDay();
  }
  function refreshDay() {
    if (
      dayStamp !== iso(new Date()) &&
      !sheet.open &&
      !document.activeElement.matches("input,textarea,select,[contenteditable=true]")
    ) {
      dayStamp = iso(new Date());
      if (V === cur && sub === "today") renderEmp();
    }
    for (const { m, ms } of pendingMeetings()) {
      if (ms > 1800000) break;
      const key = [m.id, m.date, m.time].join("/");
      if (!events.some((x) => x.once === key)) {
        notice("Встреча · " + m.time, m.name, "openMeeting", m.id, key);
        toast("Встреча в " + m.time + " · " + m.name);
      }
    }
    if ($("brief")) {
      const html = overviewBody();
      if ($("brief").innerHTML !== html) $("brief").innerHTML = html;
    }
  }
  function alertsPanel() {
    panel(
      "Уведомления",
      '<div class="alertTop"><button class="textAction" data-do="readAll">Прочитать все</button><button class="textAction" data-do="preview">Текст для MAX</button></div><small>Напоминания за 30 минут до встречи, пока Team открыт.</small>' +
        (events
          .map(
            (n, i) =>
              '<button class="eventRow ' +
              (n.read ? "" : "fresh") +
              '" data-do="notice" data-key="' +
              i +
              '"><b>' +
              esc(n.title) +
              "</b><span>" +
              esc(n.body) +
              "</span><small>" +
              esc(new Date(n.at).toLocaleString("ru-RU")) +
              "</small></button>",
          )
          .join("") || "<p>Новых событий пока нет.</p>"),
    );
  }
  function startExtras() {
    $("create").innerHTML = glyph("plus");
    $("create").onclick = quickMenu;
    $("alerts").onclick = alertsPanel;
    loadEvents();
    badge();
    observeEvents();
    setInterval(refreshDay, 30000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refreshDay();
    });
  }
  function goChat() {
    show("chat");
  }
  async function act(action, key, button) {
    const k = S.kb.find((k) => k.id == key);
    switch (action) {
      case "close":
        sheet.close();
        break;
      case "task":
        panel("Новая задача", addForm("", iso(new Date())));
        sheet.querySelector(".a-t").focus();
        break;
      case "meeting":
        meetingForm(true);
        break;
      case "note":
        meetingForm(false);
        break;
      case "library":
        libraryMenu();
        break;
      case "folder":
        kbGo(cats()[+key]);
        break;
      case "folders":
        kbGo(KQ ? KF : "");
        break;
      case "manageFolder":
        folderForm(true);
        break;
      case "newFolder":
        folderForm(false);
        break;
      case "newFile":
        fileForm(null, true);
        break;
      case "newLink":
        fileForm(null);
        break;
      case "editFile":
        if (k) fileForm(k);
        break;
      case "download":
        await downloadFile(key);
        break;
      case "dropFile":
        if (k && confirm("Удалить материал «" + k.title + "» из базы знаний?")) {
          S.kb = S.kb.filter((x) => x.id !== k.id);
          sv();
          sheet.close();
          renderKbList();
          if (k.local) await fileOp("delete", k.local);
        }
        break;
      case "dropFolder":
        if (KF && confirm("Удалить папку «" + KF + "» вместе со всеми материалами?")) {
          const old = S.kb.filter((k) => k.cat === KF);
          S.kb = S.kb.filter((k) => k.cat !== KF);
          S.fo = S.fo || {};
          S.fo[KF] = 0;
          sv();
          sheet.close();
          kbGo();
          for (const k of old) if (k.local) await fileOp("delete", k.local);
        }
        break;
      case "editTask":
        taskForm(byId(key));
        break;
      case "tomorrow":
        if (byId(key)) moveTomorrow([byId(key)]);
        break;
      case "check":
        $("checks").insertAdjacentHTML("beforeend", checkLine());
        $("checks").lastElementChild.querySelector("[type=text]").focus();
        break;
      case "removeLine":
        button.parentElement.remove();
        break;
      case "openMeeting":
        openMeeting(key);
        break;
      case "goChat":
        goChat();
        break;
      case "goFile":
        if (k) kbGo(k.cat);
        else toast("Материал удалён");
        break;
      case "notice": {
        const n = events[+key];
        if (!n) return;
        n.read = true;
        saveEvents();
        sheet.close();
        if (["editTask", "openMeeting", "goFile", "goChat"].includes(n.kind)) await act(n.kind, n.key);
        break;
      }
      case "readAll":
        events.forEach((n) => (n.read = true));
        saveEvents();
        alertsPanel();
        break;
      case "preview": {
        const source = events.some((n) => !n.read) ? events.filter((n) => !n.read) : events;
        const text = source
          .slice(0, 10)
          .map((n) => n.title + " — " + n.body)
          .join("\n");
        panel(
          "Предпросмотр MAX",
          '<small>Предпросмотр без отправки.</small><textarea id="maxDraft" rows="7" readonly>' +
            esc(text || "Нет событий") +
            "</textarea>" +
            (text ? '<button class="act" data-do="copyDraft">Скопировать</button>' : ""),
        );
        break;
      }
      case "copyDraft":
        copyTxt(button, $("maxDraft").value);
        break;
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-roll")) {
      const overdue = S.tasks.filter((t) => t.emp === cur && !t.done && t.date < iso(new Date()));
      if (overdue.length && confirm("Перенести на завтра все просроченные задачи (" + overdue.length + ")?"))
        moveTomorrow(overdue);
    }
    if (b.dataset.do) act(b.dataset.do, b.dataset.key, b).catch(problem);
  });

  // Запросы MAX идут через тот же Apps Script, без ключа общей базы TEAM.
  async function maxCall(method, ...args) {
    if (!API) throw Error("Для MAX откройте maklerhub.ru/team/");
    const endpoint = new URL(API);
    endpoint.search = "?mh35=self&mh43=1";
    const response = await jf(endpoint.href, {
      method: "POST", headers: {"Content-Type":"text/plain"},
      body: JSON.stringify({method,args}), credentials:"omit",referrerPolicy:"no-referrer"
    }, 90000);
    if (!response || response.version !== 43) throw Error("Обновите обработчик MAX в Apps Script.");
    if (response.error) throw Error(response.error);
    return response.result;
  }
  const shared=window.createTeamShared56?.(API,jf);
  const options = {shared,state:()=>S,uid,sv,esc,nm,show,maxCall,ready:()=>!API || R>0};
  const leadView=window.mountLeads(options);
  function lazyView(id,css,src,create){
    let view,loading=false,style;
    return function renderSection(){
      const node=$(id);
      if(view){view();return}
      if(loading)return;
      loading=true;
      node.textContent="Загружаем…";
      if(!style){
        style=document.createElement("link");style.rel="stylesheet";style.href=css;
        document.head.append(style);
      }
      import(src).then(()=>{
        view=create();node.replaceChildren();
        if(!node.hidden)view();
      }).catch(()=>{
        view=null;node.textContent="Не удалось загрузить раздел. ";
        const retry=document.createElement("button");retry.textContent="Повторить";
        retry.onclick=renderSection;node.append(retry);
      }).finally(()=>{loading=false});
    }
  }
  const discussionView=lazyView("discussion","../lead/discussion.css?v=49","../lead/discussion.js?v=58",()=>()=>window.mhDiscussion.team($("discussion"),maxCall,show));
  const postView=lazyView("posts","./posts.css?v=52","./posts.js?v=58",()=>window.mountPosts(options));
  show(E.some((e) => e[0] === chMe()) ? chMe() : E[0][0]);
  startExtras();
  });
})();
