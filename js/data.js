const FUNNEL_CONFIG = {
  paywallUrl: "https://checkout.paypro.by/v2/confirm_order/prd_da10042494e69f30/227",
  demoVideos: [
    {
      title: "Ознакомительное видео 1",
      url: "https://www.youtube.com/embed/cpligk_Fao0"
    },
    {
      title: "Ознакомительное видео 2",
      url: "https://www.youtube.com/embed/ut5SXtXNnr4"
    }
  ],
  reviewsTitle: "Отзывы мам, прошедших программу по авторской методике, чьи дети заговорили",
  reviews: [
    { src: "assets/otzyv1.jpeg", alt: "Отзыв мамы 1" },
    { src: "assets/otzyv2.jpeg", alt: "Отзыв мамы 2" },
    { src: "assets/otzyv3.jpeg", alt: "Отзыв мамы 3" },
    { src: "assets/otzyv4.jpeg", alt: "Отзыв мамы 4" },
    { src: "assets/otzyv5.jpeg", alt: "Отзыв мамы 5" }
  ],
  screens: [
    {
      id: 1,
      type: "preview",
      photo: "assets/7.jpeg",
      quote: "Вы уже заглянули в формат. Посмотрите эти два коротких видео — так устроены занятия дома, чтобы запускать речь спокойно и без перегруза.",
      question: "Ознакомительный фрагмент курса: первые 2 видео",
      description: "Живой пример того, как работать с базовыми звуками и вниманием ребёнка в коротких домашних играх. Если формат откликается — вся система из 18 уроков ждёт вас дальше.",
      nextToPayText: "Открыть все 18 уроков"
    },
    {
      id: 2,
      type: "paywall",
      photo: "assets/8.jpeg",
      quote: "Вы уже прошли путь от вопросов к формату. Дальше — все 18 уроков по 5–10 минут, чтобы спокойно запустить речь малыша дома — без лишних расходов на занятия с логопедом.",
      question: "Выберите удобный формат доступа",
      description: "Практическое руководство для мам и пап от дефектолога с опытом 30+ лет по постановке базовых звуков с нуля.",
      plans: [
        {
          id: "basic",
          discountLabel: "Скидка 78%",
          priceLabel: "19 BYN",
          oldPriceLabel: "87 BYN",
          equivalent: "",
          title: "Базовый курс: 18 коротких уроков по 5–10 минут",
          subtitle: "",
          payButtonText: "Оплатить 19 BYN",
          payUrl: "https://checkout.paypro.by/v2/confirm_order/prd_da10042494e69f30/227",
          featured: false
        },
        {
          id: "assistant",
          badge: "Рекомендуем",
          discountLabel: "Скидка 78%",
          priceLabel: "44 BYN",
          oldPriceLabel: "199 BYN",
          equivalent: "",
          title: "Базовый Курс: 18 коротких уроков по 5–10 минут + приложение-помощник",
          subtitle: "Приложение, где обезьянка в игровой форме ведёт малыша по программе курса и помогает ему быстрее включаться в занятия дома",
          payButtonText: "Оплатить 44 BYN",
          payUrl: "https://checkout.paypro.by/v2/confirm_order/prd_29795293b9bdf1b0/227",
          featured: true
        }
      ],
      priceNotes: [
        "Моя цель — сделать понятные логопедические методики доступными каждой семье. Небольшой разовый платёж за полный доступ, без подписок и скрытых платежей.",
        "Только до Нового года доступ открыт со скидкой 78%."
      ]
    }
  ]
};