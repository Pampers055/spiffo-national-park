
import { useRef, useState } from 'react';
import './App.css';

import StaffPortal from './StaffPortal';
import VisitorReviews from './VisitorReviews';

const A = '/images';
const I = '/icons';

function App() {
  const audioRef = useRef(null);
  const [soundOn, setSoundOn] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  const toggleSound = async () => {
    if (!audioRef.current) return;

    if (soundOn) {
      audioRef.current.pause();
      setSoundOn(false);
    } else {
      try {
        await audioRef.current.play();
        setSoundOn(true);
      } catch (error) {
        console.error('Не удалось включить звуки парка:', error);
      }
    }
  };

  if (portalOpen) {
    return <StaffPortal onExit={() => setPortalOpen(false)} />;
  }

  return (
    <div className="site">
      <audio ref={audioRef} src="/audio/park-ambience.mp3" loop />

      {/* Верхняя информационная панель */}
      <div className="topbar">
        <div className="container topbar-inner">
          <span>ОКРУГ НОКС, КЕНТУККИ</span>
          <span className="topbar-center">ОСНОВАН В 1983 Г.</span>
          <button className="sound-button" onClick={toggleSound}>
            <span className="sound-dot" />
            {soundOn ? 'ЗВУК ВКЛЮЧЁН' : 'ЗВУК ВЫКЛЮЧЕН'}
          </button>
        </div>
      </div>

      {/* Шапка сайта */}
      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#home">
            <img src={`${A}/mascot/spiffo-sign.png`} alt="Маскот Спиффо" />
            <div className="brand-text">
              <strong>SPIFFO</strong>
              <span>NATIONAL PARK</span>
            </div>
          </a>

          <nav className="navigation">
            <a href="#home">ГЛАВНАЯ</a>
            <a href="#about">О ПАРКЕ</a>
            <a href="#visit">ПОСЕЩЕНИЕ</a>
            <a href="#nature">ПРИРОДА</a>
            <a href="#news">НОВОСТИ</a>
            <a href="#staff">СОТРУДНИКАМ</a>
          </nav>
        </div>
      </header>

      {/* Главный экран */}
      <main>
        <section className="hero" id="home">
          <img
            className="hero-image"
            src={`${A}/hero/hero-fishing.jpg`}
            alt="Спиффо наслаждается отдыхом в парке"
          />

          <div className="hero-shade" />

          <div className="container hero-content">
            <div className="hero-label">
              <span /> ДОБРО ПОЖАЛОВАТЬ В ДИКУЮ ПРИРОДУ КЕНТУККИ
            </div>

            <h1>
              Откройте для себя
              <br />
              красоту природы.
            </h1>

            <p>
              Место, где можно исследовать леса, отдыхать
              и наслаждаться удивительным миром природы.
            </p>

            <a href="#visit" className="primary-button">
              ИССЛЕДОВАТЬ ПАРК <span>→</span>
            </a>

            <div className="hero-caption">
              <span>SPIFFO NATIONAL PARK</span>
              <span>ВАШ УГОЛОК ПРИРОДЫ В КЕНТУККИ</span>
            </div>
          </div>
        </section>

        {/* Приветствие */}
        <section className="welcome section" id="about">
          <div className="container welcome-grid">
            <div className="welcome-copy">
              <div className="eyebrow">ОБРАЩЕНИЕ АДМИНИСТРАЦИИ ПАРКА</div>
              <h2>Добро пожаловать в наш маленький уголок дикой природы.</h2>

              <p>
                Национальный парк Спиффо открыт для всех,
                кто ценит красоту окружающего мира. Тихие
                лесные тропы, уютные места для пикника и
                живописные пейзажи — здесь всегда найдётся
                что-то интересное.
              </p>

              <p>
                Наши сотрудники ежедневно заботятся о сохранении
                природных богатств парка и стараются сделать
                каждое посещение приятным и запоминающимся.
              </p>

              <a className="text-link" href="#visit">
                УЗНАТЬ БОЛЬШЕ О ПАРКЕ →
              </a>
            </div>

            <div className="welcome-card">
              <img
                src={`${A}/mascot/spiffo-welcome.png`}
                alt="Спиффо приветствует посетителей"
              />
              <div className="welcome-card-text">
                <span>НЕБОЛЬШОЕ НАПОМИНАНИЕ</span>
                <strong>
                  Забирайте с собой только воспоминания.
                  Оставляйте после себя только следы.
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* Быстрые ссылки */}
        <section className="quick-section" id="visit">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">ПЛАНИРУЙТЕ СВОЁ ПОСЕЩЕНИЕ</div>
              <h2>Чувствуйте себя как дома.</h2>
              <p>Всё необходимое для приятного отдыха в нашем парке.</p>
            </div>

            <div className="quick-grid">
              <a href="#trails" className="quick-card">
                <img src={`${I}/map.png`} alt="" />
                <h3>Карта парка</h3>
                <p>Ориентируйтесь на наших тропах и находите интересные места.</p>
                <span>ОТКРЫТЬ →</span>
              </a>

              <a href="#nature" className="quick-card">
                <img src={`${I}/tree.png`} alt="" />
                <h3>Природа и животные</h3>
                <p>Познакомьтесь с обитателями наших лесов.</p>
                <span>УЗНАТЬ →</span>
              </a>

              <a href="#facilities" className="quick-card">
                <img src={`${I}/compas.png`} alt="" />
                <h3>Объекты парка</h3>
                <p>Узнайте больше о местах отдыха и инфраструктуре.</p>
                <span>ПОСМОТРЕТЬ →</span>
              </a>
            </div>
          </div>
        </section>

        {/* Объекты парка */}
        <section className="places section" id="facilities">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">ДОСТОПРИМЕЧАТЕЛЬНОСТИ ПАРКА</div>
              <h2>Места, которые стоит посетить.</h2>
            </div>

            <div className="places-grid">
              <article className="place-card">
                <img
                  src={`${A}/buildings/lookout-tower.jpg`}
                  alt="Смотровая вышка"
                />
                <div className="place-info">
                  <span>НАБЛЮДЕНИЕ</span>
                  <h3>Смотровые вышки</h3>
                  <p>
                    Полюбуйтесь лесом с высоты и осмотрите
                    окружающие территории.
                  </p>
                </div>
              </article>

              <article className="place-card">
                <img
                  src={`${A}/buildings/picnic-area.jpg`}
                  alt="Место для пикника"
                />
                <div className="place-info">
                  <span>ОТДЫХ</span>
                  <h3>Зона для пикников</h3>
                  <p>
                    Тихое место, где можно пообедать,
                    отдохнуть и провести время на природе.
                  </p>
                </div>
              </article>

              <article className="place-card">
                <img
                  src={`${A}/buildings/ranger-station.jpg`}
                  alt="Станция рейнджеров"
                />
                <div className="place-info">
                  <span>СЛУЖБА ПАРКА</span>
                  <h3>Станция рейнджеров</h3>
                  <p>
                    Наши сотрудники всегда готовы помочь
                    посетителям и позаботиться о парке.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Животный мир */}
        <section className="wildlife section" id="nature">
          <div className="container">
            <div className="wildlife-heading">
              <div>
                <div className="eyebrow">НАШИ ЛЕСНЫЕ СОСЕДИ</div>
                <h2>Животный мир Спиффо.</h2>
                <p>
                  Будьте внимательны. Никогда не знаешь,
                  кого можно встретить на лесной тропе.
                </p>
              </div>

              <img src={`${I}/animal.png`} alt="" />
            </div>

            <div className="wildlife-grid">
              <article className="animal-card">
                <img src={`${A}/wildlife/deer.png`} alt="Белохвостый олень" />
                <div>
                  <h3>Белохвостый олень</h3>
                  <span>ОБИТАТЕЛЬ ЛЕСОВ</span>
                </div>
              </article>

              <article className="animal-card">
                <img src={`${A}/wildlife/rabbit.png`} alt="Восточный кролик" />
                <div>
                  <h3>Восточный кролик</h3>
                  <span>ЛЕСНОЙ ОБИТАТЕЛЬ</span>
                </div>
              </article>

              <article className="animal-card">
                <img src={`${A}/wildlife/turkey.png`} alt="Дикая индейка" />
                <div>
                  <h3>Дикая индейка</h3>
                  <span>МЕСТНАЯ ПТИЦА</span>
                </div>
              </article>
            </div>

            <p className="wildlife-note">
              Пожалуйста, наблюдайте за животными с безопасного расстояния.
              Не кормите диких животных.
            </p>
          </div>
        </section>

        {/* Панорама леса */}
        <section className="forest-strip" id="trails">
          <img src={`${A}/forest/forest-01.jpg`} alt="Лесной пейзаж" />
          <div className="forest-strip-overlay">
            <span>МИР ДИКОЙ ПРИРОДЫ</span>
            <h2>Здесь всегда есть что исследовать.</h2>
          </div>
        </section>

        {/* Новости */}
        <section className="news section" id="news">
          <div className="container">
            <div className="section-heading news-heading">
              <div>
                <div className="eyebrow">НОВОСТИ АДМИНИСТРАЦИИ ПАРКА</div>
                <h2>Последние новости.</h2>
              </div>
              <span className="news-date">ЛЕТО 1993 ГОДА</span>
            </div>

            <div className="news-grid">
              <article className="news-card">
                <img src={`${A}/forest/forest-02.jpg`} alt="Лесная тропа" />
                <div className="news-content">
                  <span>ОБЩЕЕ ОБЪЯВЛЕНИЕ</span>
                  <h3>Добро пожаловать в Spiffo National Park</h3>
                  <p>
                    Мы рады вновь приветствовать посетителей
                    в новом сезоне отдыха на природе.
                  </p>
                  <a href="#about">ПОДРОБНЕЕ →</a>
                </div>
              </article>

              <article className="news-card">
                <img src={`${A}/forest/forest-03.jpg`} alt="Лесная местность" />
                <div className="news-content">
                  <span>ПРИРОДА И ОХРАНА ОКРУЖАЮЩЕЙ СРЕДЫ</span>
                  <h3>Берегите диких животных</h3>
                  <p>
                    Помогите нам сохранить природное богатство,
                    соблюдая правила посещения парка.
                  </p>
                  <a href="#nature">ПОДРОБНЕЕ →</a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Сотрудники */}
        <section className="staff-section" id="staff">
          <div className="container staff-inner">
            <div>
              <div className="eyebrow">СТАНЬТЕ ЧАСТЬЮ НАШЕЙ КОМАНДЫ</div>
              <h2>Для вас найдётся место.</h2>
              <p>
                Хотите помочь сохранить наш парк?
                Узнайте больше о работе сотрудников
                и сезонных вакансиях.
              </p>
            </div>

            <img
              src={`${A}/mascot/spiffo-ranger.png`}
              alt="Спиффо в форме рейнджера"
            />

            <button
              type="button"
              onClick={() => setPortalOpen(true)}
              className="staff-button"
            >
              ИНФОРМАЦИЯ ДЛЯ СОТРУДНИКОВ →
            </button>
          </div>
        </section>
      </main>

      {/* Отзывы посетителей */}
      <VisitorReviews />

      {/* Нижняя часть сайта */}
      <footer className="footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <img src={`${A}/mascot/spiffo-sign.png`} alt="" />
            <div>
              <strong>SPIFFO NATIONAL PARK</strong>
              <span>ОКРУГ НОКС, КЕНТУККИ</span>
            </div>
          </div>

          <div className="footer-note">
            <p>Сохраняем природу. Рады каждому гостю.</p>
            <span>При поддержке Spiffo's.</span>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 1993 SPIFFO NATIONAL PARK</span>
          <span>ВСЕ ПРАВА ЗАЩИЩЕНЫ</span>
        </div>
      </footer>
    </div>
  );
}

export default App;

