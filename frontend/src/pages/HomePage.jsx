import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { fetchPopularItems } from "../services/itemService";

const processSteps = [
  {
    title: "Анализ задачи",
    description:
      "Инженер уточняет характеристики площадки, сроки, требуемую грузоподъемность и формат смен."
  },
  {
    title: "Подбор техники",
    description:
      "Подбираем оптимальные единицы парка и формируем смету с прозрачными условиями аренды."
  },
  {
    title: "Подача и сопровождение",
    description:
      "Обеспечиваем своевременную доставку, выход операторов и диспетчерское сопровождение 24/7."
  },
  {
    title: "Закрытие проекта",
    description:
      "Передаем отчетность, акты и рекомендации по следующему этапу для стабильного темпа работ."
  }
];

const caseCards = [
  {
    title: "Инфраструктурный узел, Казань",
    text: "Обеспечили непрерывную работу 18 единиц техники на 3 этапах строительства. Соблюден проектный график без срывов."
  },
  {
    title: "Промышленная площадка, Тюмень",
    text: "Сократили время земляных работ на 22% за счет точного подбора сменной техники и резервного парка."
  },
  {
    title: "Реконструкция производственного контура, Самара",
    text: "Организовали подачу техники в стесненных условиях городской логистики с соблюдением требований безопасности."
  }
];

export default function HomePage() {
  const [popular, setPopular] = useState([]);

  useEffect(() => {
    fetchPopularItems().then((res) => setPopular(res.data.items || []));
  }, []);

  return (
    <main className="page">
      <section className="hero">
        <div className="container heroShell">
          <div className="heroLeft">
            <p className="eyebrow">Газпроект Сервис Автоматики</p>
            <h1>Аренда спецтехники с быстрой подачей на объект</h1>
            <p>
              Подбираем технику под задачи строительства, логистики и промышленной
              эксплуатации. Предоставляем исправные машины, опытных операторов и
              техническое сопровождение на всем цикле работ.
            </p>
            <div className="heroActions">
              <Link to="/catalog" className="btnPrimary heroPrimary">
                Перейти в каталог
              </Link>
              <Link to="/about" className="btnGhost">
                О компании
              </Link>
            </div>
          </div>
          <article className="heroOffer">
            <p className="offerLabel">Предложение недели</p>
            <h3>Автокран Клинцы 25 т</h3>
            <div className="offerBody">
              <img
                src="https://placehold.co/520x340?text=Autocrane+25t"
                alt="Автокран Клинцы 25 т"
                className="offerImage"
              />
              <div className="offerMeta">
                <p className="offerPrice">55 000 руб / смена</p>
                <p>
                  Надежное решение для монтажных и погрузочно-разгрузочных работ на
                  строительных и промышленных площадках.
                </p>
                <Link to="/catalog/3" className="btnPrimary">
                  В корзину
                </Link>
              </div>
            </div>
          </article>
        </div>
        <div className="container heroStatsRow">
          <article className="featureInlineCard">
            <h4>Быстрая подача</h4>
            <p>Оперативная логистика и выход техники в день обращения.</p>
          </article>
          <article className="featureInlineCard">
            <h4>Техническая гарантия</h4>
            <p>Плановое обслуживание, контроль состояния и резервные машины.</p>
          </article>
          <article className="featureInlineCard">
            <h4>Поддержка 24/7</h4>
            <p>Диспетчерская и инженерная поддержка на каждом этапе работ.</p>
          </article>
          <article className="featureInlineCard">
            <h4>Гибкие тарифы</h4>
            <p>Прозрачная стоимость смены и адаптация условий под проект.</p>
          </article>
        </div>
      </section>

      <section className="container section">
        <div className="homeShowcase">
          <article className="showcaseMain card">
            <p className="showcaseTag">Профессиональный подход</p>
            <h2>Комплексная аренда спецтехники для проектов любого масштаба</h2>
            <p>
              Газпроект Сервис Автоматики обеспечивает заказчиков исправной техникой,
              аттестованными операторами и инженерным сопровождением. Мы выстраиваем
              долгосрочную модель сотрудничества, где важны сроки, безопасность и
              контролируемый бюджет.
            </p>
          </article>
          <article className="showcaseSide card">
            <h3>Ключевые показатели</h3>
            <ul>
              <li>
                <strong>120+</strong>
                <span>единиц техники в парке</span>
              </li>
              <li>
                <strong>35+</strong>
                <span>регионов присутствия</span>
              </li>
              <li>
                <strong>24/7</strong>
                <span>диспетчерская поддержка</span>
              </li>
              <li>
                <strong>98%</strong>
                <span>выполнения заявок в срок</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="container section">
        <div className="sectionHead">
          <h2>Популярная техника</h2>
          <p>
            Наиболее востребованные позиции для земляных, монтажных, дорожных и
            высотных работ.
          </p>
        </div>
        <div className="grid">
          {popular.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="featureGrid">
          <article className="featureCard">
            <h3>Оперативная подача техники</h3>
            <p>
              Формируем экипажи и отправляем технику на объект по согласованному
              графику, включая сложные логистические маршруты.
            </p>
          </article>
          <article className="featureCard">
            <h3>Прозрачная стоимость</h3>
            <p>
              Фиксируем тариф за смену, заранее согласуем дополнительные работы и
              исключаем скрытые платежи в закрывающих документах.
            </p>
          </article>
          <article className="featureCard">
            <h3>Инженерное сопровождение</h3>
            <p>
              Помогаем подобрать технику под условия площадки, характеристики грунта
              и требования производственного графика.
            </p>
          </article>
        </div>
      </section>

      <section className="container section">
        <div className="sectionHead">
          <h2>Как мы работаем</h2>
          <p>
            От первой заявки до закрывающих документов процесс выстроен так, чтобы
            заказчик сохранял контроль на каждом этапе.
          </p>
        </div>
        <div className="processGrid">
          {processSteps.map((step, index) => (
            <article className="processCard" key={step.title}>
              <span className="processIndex">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="sectionHead">
          <h2>Реализованные кейсы</h2>
          <p>
            Реальная практика в промышленности, инфраструктуре и гражданском
            строительстве.
          </p>
        </div>
        <div className="casesGrid">
          {caseCards.map((card) => (
            <article className="caseCard" key={card.title}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section prose">
        <h2>О компании</h2>
        <p>
          Газпроект Сервис Автоматики - надежный поставщик услуг аренды строительной
          и промышленной спецтехники. Мы обеспечиваем полный цикл сопровождения:
          от подбора техники и оценки условий объекта до логистики, сервисного
          обслуживания и оперативной замены машин при пиковых нагрузках.
        </p>
        <p>
          Для заказчиков важно не просто арендовать технику, а получить гарантированный
          результат в срок. Мы поддерживаем высокий коэффициент готовности парка,
          обучаем операторов, соблюдаем регламенты безопасности и предоставляем
          документацию для внутреннего и внешнего аудита проектов.
        </p>
        <h3>Преимущества аренды спецтехники</h3>
        <p>
          Аренда позволяет снизить капитальные затраты, избежать расходов на хранение
          и ремонт, гибко масштабировать парк под сезонные или проектные задачи.
          Клиенты оплачивают фактическую загрузку, а технические риски и обслуживание
          берет на себя наша компания.
        </p>
        <h3>География работ</h3>
        <p>
          Поставляем технику в Центральный, Приволжский, Северо-Западный, Южный,
          Уральский и Сибирский федеральные округа. Для удаленных площадок предусмотрена
          адаптированная логистика, резервные единицы и круглосуточная поддержка.
        </p>
        <h3>Сертификаты и соответствие</h3>
        <p>
          Мы работаем в соответствии с требованиями промышленной безопасности, имеем
          действующие лицензии и внутренние стандарты контроля качества. Техника
          регулярно проходит диагностику, а персонал - аттестацию и инструктаж.
        </p>
        <h3>Партнеры и кейсы</h3>
        <p>
          Среди наших партнеров - подрядчики в сфере нефтегаза, инфраструктуры,
          энергетики и ЖКХ. За последние годы мы успешно поддержали проекты по
          строительству магистральных сетей, реконструкции производственных площадок
          и модернизации дорожной инфраструктуры.
        </p>
      </section>

      <section className="container section finalCta">
        <div className="finalCtaInner">
          <div>
            <h2>Готовы подобрать технику под ваш проект</h2>
            <p>
              Отправьте заявку, и инженер подготовит оптимальную конфигурацию
              техники, график подачи и финансовую модель аренды.
            </p>
          </div>
          <Link to="/catalog" className="btnPrimary">
            Открыть каталог
          </Link>
        </div>
      </section>
    </main>
  );
}
