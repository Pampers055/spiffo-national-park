import { useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { PublicMessageForm } from './AdminMessages';
import './App.css';

import StaffPortal from './StaffPortal';
import VisitorReviews from './VisitorReviews';
import { PublicPhotoGallery } from './PhotoGallery';
import SpiffoRun from './SpiffoRun';
import { formatParkDateTime } from './parkDates';
import { useParkStatus, usePublicAnnouncements } from './ParkManagement';

const A = '/images';
const I = '/icons';

function getYouTubeEmbedUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      id = url.searchParams.get('v') || url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || '';
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : '';
  } catch { return ''; }
}


const PARK_LOCATIONS = [
  {
    id: 'entrance',
    name: 'Главный вход и станция рейнджеров',
    short: 'ГЛАВНЫЙ ВХОД',
    image: `${A}/buildings/ranger-station.jpg`,
    description: 'Начните посещение здесь. На станции рейнджеров можно получить сведения о тропах, правилах парка и текущих условиях.',
    note: 'Рекомендуем отметиться у сотрудников перед прогулкой.',
  },
  {
    id: 'tower-one',
    name: 'Смотровая вышка № 1 — Северный хребет',
    short: 'ВЫШКА № 1',
    image: `${A}/buildings/lookout-tower-01.jpg`,
    description: 'Расположена неподалёку от главного входа. С вышки открывается обзор северной части леса и прилегающих троп.',
    note: 'Ближайшая вышка к станции рейнджеров.',
  },
  {
    id: 'tower-two',
    name: 'Смотровая вышка № 2 — Озёрная',
    short: 'ВЫШКА № 2',
    image: `${A}/buildings/lookout-tower-02.jpg`,
    description: 'Находится у озера, глубже в восточной части леса. Путь сюда занимает больше времени, чем прогулка до Северного хребта.',
    note: 'Перед выходом уточните состояние восточной тропы на станции.',
  },
  {
    id: 'picnic',
    name: 'Площадка для пикника',
    short: 'ПИКНИКОВАЯ ПЛОЩАДКА',
    image: `${A}/buildings/picnic-area.jpg`,
    description: 'Место для отдыха и обеда на свежем воздухе. Пожалуйста, забирайте мусор с собой и не оставляйте пищу без присмотра.',
    note: 'Не кормите диких животных.',
  },
];

const PARK_NOTICES = [
  {
    date: '12 ИЮНЯ 1993',
    type: 'ОБЪЯВЛЕНИЕ',
    title: 'Пожалуйста, оставайтесь на обозначенных тропах',
    text: 'Некоторые участки леса труднопроходимы. Для собственной безопасности не покидайте размеченные маршруты и сообщайте рейнджерам о повреждённых указателях.',
  },
  {
    date: '04 ИЮНЯ 1993',
    type: 'ПРИРОДА',
    title: 'Сезон наблюдения за белохвостыми оленями',
    text: 'В утренние часы оленей чаще всего можно заметить на опушках. Наблюдайте за животными издалека и не пытайтесь приблизиться к ним.',
  },
  {
    date: '28 МАЯ 1993',
    type: 'ДЛЯ ПОСЕТИТЕЛЕЙ',
    title: 'Напоминание перед прогулкой',
    text: 'Возьмите с собой воду, сообщите близким о выбранном маршруте и возвращайтесь до наступления темноты.',
  },
];

function App() {
  const audioRef = useRef(null);
  const [soundOn, setSoundOn] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(PARK_LOCATIONS[0]);
  const [spiffoMessage, setSpiffoMessage] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [nightMode, setNightMode] = useState(() => { try { return localStorage.getItem('spnp_public_theme') === 'night'; } catch { return false; } });
  const nightAudioRef = useRef(null);
  const spiderClickAudioRef = useRef(null);
  const spiderScareAudioRef = useRef(null);
  const [spiderClicks, setSpiderClicks] = useState(0);
  const [spiderScare, setSpiderScare] = useState(false);
  const [leaderNickname, setLeaderNickname] = useState('');
  const [mascotVisible, setMascotVisible] = useState(false);
  const [mascotCycle, setMascotCycle] = useState(0);
  const mascotAudioRef = useRef(null);
  const { statuses, updatedAt } = useParkStatus();
  const liveAnnouncements = usePublicAnnouncements();

  useEffect(() => {
    try { localStorage.setItem('spnp_public_theme', nightMode ? 'night' : 'day'); } catch { /* local storage may be unavailable */ }
  }, [nightMode]);

  useEffect(() => {
    let alive = true;
    supabase.from('spiffo_scores').select('nickname,best_score').order('best_score', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (alive && data?.nickname) setLeaderNickname(data.nickname); });
    return () => { alive = false; };
  }, []);

  const toggleNightMode = () => {
    setNightMode((current) => !current);
    const audio = nightAudioRef.current;
    if (audio) { audio.currentTime = 0; audio.volume = 0.35; audio.play().catch(() => {}); }
  };

  const playSpiderClick = () => {
    const next = spiderClicks + 1;
    if (next >= 10) {
      setSpiderClicks(0); setSpiderScare(true);
      const audio = spiderScareAudioRef.current;
      if (audio) { audio.currentTime = 0; audio.volume = 0.5; audio.play().catch(() => {}); }
    } else {
      setSpiderClicks(next);
      const audio = spiderClickAudioRef.current;
      if (audio) { audio.currentTime = 0; audio.volume = 0.35; audio.play().catch(() => {}); }
    }
  };

  const chooseSpiffoTip = (previous) => {
    if (leaderNickname && Math.random() < 0.22) return `А вы знали, что на первом месте в списке игроков Spiffo Run сейчас ${leaderNickname}? Поздравляем с рекордом!`;
    const choices = spiffoTips.filter((tip) => tip !== previous);
    return choices[Math.floor(Math.random() * choices.length)];
  };

  const wildlife = [
    { id: 'deer', name: 'Белохвостый олень', image: `${A}/wildlife/deer.png`, kind: 'МЛЕКОПИТАЮЩЕЕ', habitat: 'Лесные опушки, поляны и участки с густым подлеском.', active: 'Чаще всего активен ранним утром и ближе к вечеру.', description: 'Белохвостый олень — один из наиболее заметных крупных обитателей лесов Кентукки. Обычно держится небольшими группами или поодиночке. При опасности поднимает хвост, показывая белую нижнюю сторону.', fact: 'Олени хорошо плавают и могут пересекать небольшие водоёмы.' },
    { id: 'rabbit', name: 'Восточный кролик', image: `${A}/wildlife/rabbit.png`, kind: 'МЛЕКОПИТАЮЩЕЕ', habitat: 'Кустарники, поляны, лесные края и заросшие участки.', active: 'Наиболее заметен на рассвете и в сумерках.', description: 'Небольшой осторожный зверёк, который прячется в высокой траве и кустах. При приближении человека обычно замирает или быстро скрывается в укрытии.', fact: 'Кролики часто используют одни и те же укрытия и тропки.' },
    { id: 'turkey', name: 'Дикая индейка', image: `${A}/wildlife/turkey.png`, kind: 'ПТИЦА', habitat: 'Смешанные леса, поляны и открытые участки с деревьями.', active: 'Днём; ночует на ветвях деревьев.', description: 'Крупная лесная птица, которая передвигается по земле в поисках семян, орехов, ягод и насекомых. Обычно избегает людей, но может неожиданно появиться на тропе.', fact: 'Несмотря на внушительный размер, дикие индейки способны летать на короткие расстояния.' },
  ];
  const spiffoTips = [
    'Наблюдайте за дикими животными издалека. Бинокль — лучший способ рассмотреть лесных соседей!',
    'Пожалуйста, не оставляйте мусор на тропах. Даже маленькая обёртка может навредить обитателям парка.',
    'Не кормите животных. Человеческая еда может быть опасна для их здоровья.',
    'Оставайтесь на обозначенных маршрутах: так вы не повредите молодые растения и места гнездования.',
    'Если встретили детёныша дикого животного, не пытайтесь его трогать. Его мать, вероятно, неподалёку.',
    'Забирайте с собой всё, что принесли в парк. Чистая поляна — счастливый лес!',
    'Не срывайте редкие цветы и не выкапывайте растения. Пусть ими любуются следующие посетители.',
    'Осторожно относитесь к кострам: разводите их только в специально отведённых местах.',
    'Спиффо напоминает: белки не нуждаются в ваших бутербродах. Хотя запах им, конечно, нравится!',
    'Если увидели необычный след, сфотографируйте его и сообщите рейнджеру. Не устраивайте собственную экспедицию в чащу!'
  ];
  const [spiffoTip, setSpiffoTip] = useState(spiffoTips[Math.floor(Math.random() * spiffoTips.length)]);
  const [spiffoImage, setSpiffoImage] = useState('/images/mascot/spiffo-main.png');

  useEffect(() => {
    const images = ['/images/mascot/spiffo-main.png', '/images/mascot/spiffo-welcome.png', '/images/mascot/spiffo-ranger.png', '/images/mascot/spiffo-head.png'];
    const show = () => {
      setSpiffoTip((previous) => chooseSpiffoTip(previous));
      setSpiffoImage(images[Math.floor(Math.random() * images.length)]);
      setMascotVisible(true);
      if (mascotAudioRef.current) { mascotAudioRef.current.currentTime = 0; mascotAudioRef.current.volume = 0.35; mascotAudioRef.current.play().catch(() => {}); }
    };
    const timer = window.setTimeout(show, 60000);
    return () => window.clearTimeout(timer);
  }, [mascotCycle, leaderNickname]);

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
    <div className={`site ${nightMode ? 'theme-night' : ''}`}>
      <audio ref={audioRef} src="/audio/park-ambience.mp3" loop />
      <audio ref={nightAudioRef} src="/audio/night-mode.wav" preload="auto" />
      <audio ref={spiderClickAudioRef} src="/audio/spider-click.wav" preload="auto" />
      <audio ref={spiderScareAudioRef} src="/audio/spider-scare.wav" preload="auto" />
      <audio ref={mascotAudioRef} src="/audio/notification.wav" preload="auto" />

      <div className="old-browser-bar">
        <span>SPIFFO NATIONAL PARK — ОФИЦИАЛЬНАЯ СТРАНИЦА</span>
        <span>ОКРУГ НОКС, КЕНТУККИ · 1993</span>
      </div>

      <header className="old-header" id="home">
        <div className="old-header-main">
          <a className="old-brand" href="#home" aria-label="На главную">
            <img src={`${A}/mascot/spiffo-sign.png`} alt="Спиффо" />
            <span>
              <strong>SPIFFO NATIONAL PARK</strong>
              <small>ПРИРОДА КЕНТУККИ — ДЛЯ ВСЕХ</small>
            </span>
          </a>
          <div className="header-tools"><div className="theme-switch" aria-label="Переключение темы"><button type="button" className={!nightMode ? 'active' : ''} onClick={() => nightMode && toggleNightMode()} aria-label="Дневная тема" title="День">☀</button><button type="button" className={nightMode ? 'active' : ''} onClick={() => !nightMode && toggleNightMode()} aria-label="Ночная тема" title="Ночь">☾</button></div><div className="header-stamp">
            <strong>ОТКРЫТ ДЛЯ ПОСЕТИТЕЛЕЙ</strong>
            <small>СЕЗОН 1993 ГОДА</small>
          </div></div>
        </div>

        <nav className="old-nav" aria-label="Основная навигация">
          <a href="#home">ГЛАВНАЯ</a>
          <a href="#about">О ПАРКЕ</a>
          <a href="#visit">ПОСЕЩЕНИЕ</a>
          <a href="#map">КАРТА И ОБЪЕКТЫ</a>
          <a href="#nature">ПРИРОДА</a>
          <a href="#bulletin">ОБЪЯВЛЕНИЯ</a>
          <a href="#gallery">ФОТОГАЛЕРЕЯ</a>
          <a href="#spiffo-run">ИГРА</a>
          <a href="#reviews">ОТЗЫВЫ</a>
          <a href="#contact-admin">СВЯЗЬ</a>
        </nav>
      </header>

      <main className="old-page">
        <section className="welcome-banner">
          <img src={`${A}/hero/hero-fishing.jpg`} alt="Отдых на природе в парке Спиффо" />
          <div className="welcome-banner-copy">
            <span className="small-cap">ДОБРО ПОЖАЛОВАТЬ В</span>
            <h1>Spiffo National Park</h1>
            <p>Откройте для себя леса, озёра и тихие тропы округа Нокс.</p>
            <a className="old-button" href="#visit">ИНФОРМАЦИЯ ДЛЯ ПОСЕТИТЕЛЕЙ</a>
          </div>
        </section>

        <div className="page-columns">
          <div className="main-column">
            <section className="old-panel intro-panel" id="about">
              <h2>Добро пожаловать!</h2>
              <div className="intro-content">
                <img src={`${A}/mascot/spiffo-welcome.png`} alt="Спиффо приветствует гостей" />
                <div>
                  <p>
                    Национальный парк Спиффо приглашает вас провести день
                    среди лесов и природных ландшафтов Кентукки. Здесь можно
                    прогуляться по лесным тропам, понаблюдать за животными,
                    устроить пикник или подняться на смотровую вышку.
                  </p>
                  <p>
                    Парк и его сотрудники заботятся о сохранении местной
                    природы. Пожалуйста, соблюдайте правила посещения и
                    относитесь к лесу с уважением.
                  </p>
                  <p className="signature">— Администрация Spiffo National Park</p>
                </div>
              </div>
            </section>

            <section className="old-panel" id="visit">
              <h2>Перед посещением парка</h2>
              <div className="visitor-info-grid">
                <div>
                  <img src={`${I}/map.png`} alt="" />
                  <h3>Планируйте маршрут</h3>
                  <p>Изучите расположение объектов и сообщите близким, куда направляетесь.</p>
                </div>
                <div>
                  <img src={`${I}/phone.png`} alt="" />
                  <h3>Нужна помощь?</h3>
                  <p>Обратитесь на станцию рейнджеров у главного входа.</p>
                </div>
                <div>
                  <img src={`${I}/tree.png`} alt="" />
                  <h3>Берегите природу</h3>
                  <p>Не оставляйте мусор, не разжигайте костры вне отведённых мест.</p>
                </div>
              </div>
            </section>

            <section className="old-panel" id="map">
              <h2>Карта и объекты парка</h2>
              <p className="panel-lead">
                Выберите объект, чтобы прочитать краткую справку. За подробной
                информацией о маршрутах обращайтесь к рейнджерам.
              </p>
              <div className="map-directory">
                <div className="map-list" role="tablist" aria-label="Объекты парка">
                  {PARK_LOCATIONS.map((location) => (
                    <button
                      key={location.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedLocation.id === location.id}
                      className={selectedLocation.id === location.id ? 'map-choice active' : 'map-choice'}
                      onClick={() => setSelectedLocation(location)}
                    >
                      <span>▸</span> {location.short}
                    </button>
                  ))}
                </div>
                <div className="map-detail" role="tabpanel">
                  <img src={selectedLocation.image} alt={selectedLocation.name} />
                  <div className="map-detail-copy">
                    <h3>{selectedLocation.name}</h3>
                    <p>{selectedLocation.description}</p>
                    <p className="map-note">{selectedLocation.note}</p>
                  </div>
                </div>
              </div>
              <div className="park-map-launch">
                <div><strong>ОФИЦИАЛЬНАЯ КАРТА ПАРКА</strong><small>Схема территории и основных объектов</small></div>
                <button className="old-button" type="button" onClick={() => setMapOpen(true)}>РАЗВЕРНУТЬ КАРТУ</button>
              </div>
              <p className="small-print">* Схематическая справочная информация. Не заменяет официальную карту маршрутов.</p>
            </section>

            <section className="old-panel" id="nature">
              <div className="wildlife-heading"><h2>Животный мир</h2><button className="hidden-spider" type="button" onClick={playSpiderClick} aria-label="Паучок"><img src="/images/mascot/spider.png" alt="Паучок"/><span>?</span></button></div>
              <p className="panel-lead">В лесах парка обитают многие виды животных. Наблюдайте за ними спокойно и с безопасного расстояния.</p>
              <div className="wildlife-old-grid">
                {wildlife.map((animal) => <button className="wildlife-card" key={animal.id} type="button" onClick={() => setSelectedAnimal(animal)}>
                  <img src={animal.image} alt={animal.name} /><strong>{animal.name}</strong><small>{animal.kind} · НАЖМИТЕ ДЛЯ СПРАВКИ</small>
                </button>)}
              </div>
            </section>
s
            <section className="forest-photo">
              <img src={`${A}/forest/forest-01.jpg`} alt="Лесная тропа в парке" />
              <p>«В лесу всегда найдётся что-то новое» — Спиффо</p>
            </section>

            <section className="old-panel" id="bulletin">
              <h2>Объявления администрации</h2>
              <p className="panel-lead">Последние сообщения для посетителей парка.</p>
              <div className="notice-list">
                {(liveAnnouncements.length ? liveAnnouncements.map((item) => ({ type: item.category, title: item.title, text: item.body, video_url: item.video_url, id: item.id })) : PARK_NOTICES.map(({ date, ...notice }) => notice)).slice(0, 3).map((notice) => (
                  <article className="notice-item" key={notice.id || notice.title}>
                    <div className="notice-meta"><span>{notice.type}</span></div>
                    <h3>{notice.title}</h3>
                    <p>{notice.text}</p>
                    {notice.video_url && (getYouTubeEmbedUrl(notice.video_url) ? <div className="announcement-video"><iframe src={getYouTubeEmbedUrl(notice.video_url)} title={notice.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : <a className="announcement-external-link" href={notice.video_url} target="_blank" rel="noreferrer">ОТКРЫТЬ ВИДЕО / ССЫЛКУ</a>)}
                  </article>
                ))}
              </div>
            </section>

            <section className="old-panel park-records">
              <h2>Наблюдения посетителей</h2>
              <p>
                Видели интересную птицу, заметили следы или хотите поделиться
                наблюдением? Расскажите об этом в книге отзывов. Не приближайтесь
                к неизвестным животным и сообщайте рейнджерам о необычных находках.
              </p>
              <a className="old-button" href="#reviews">ПЕРЕЙТИ К КНИГЕ ОТЗЫВОВ</a>
            </section>
          </div>

          <aside className="side-column">
            <section className="side-box status-box">
              <h2>Состояние парка</h2>
              <p className="status-date">ИНФОРМАЦИЯ ДЛЯ ПОСЕТИТЕЛЕЙ</p>
              <ul className="status-list">
                {statuses.map((item) => <li key={item.id}><span className={`status-dot ${item.is_open ? 'open' : 'check'}`} /> <span className="status-label"><span>{item.label}</span>{item.note && <small>{item.note}</small>}</span><b className={item.is_open ? 'status-open-text' : 'status-closed-text'}>{item.is_open ? 'ОТКРЫТО' : 'ЗАКРЫТО'}</b></li>)}
              </ul>
              <p className="side-small">{updatedAt ? `ПОСЛЕДНЕЕ ОБНОВЛЕНИЕ: ${formatParkDateTime(updatedAt)}` : 'Состояние объектов уточняйте у сотрудников станции рейнджеров.'}</p>
            </section>

            <section className="side-box">
              <h2>Важная информация</h2>
              <p>Перед прогулкой зарегистрируйте маршрут на станции рейнджеров, особенно если собираетесь в восточную часть леса.</p>
              <a href="#visit">ПРАВИЛА ПОСЕЩЕНИЯ →</a>
            </section>

            <section className="side-box spiffo-box">
              <button
                type="button"
                className="spiffo-toggle"
                onClick={() => { setSpiffoMessage((value) => !value); setSpiffoTip((previous) => chooseSpiffoTip(previous)); }}
                aria-expanded={spiffoMessage}
              >
                <img src={`${A}/mascot/spiffo-head.png`} alt="Спиффо" />
                <span>СОВЕТ ОТ СПИФФО<br /><small>НАЖМИТЕ ЗДЕСЬ!</small></span>
              </button>
              {spiffoMessage && (
                <p className="spiffo-message">{spiffoTip}</p>
              )}
            </section>

            <section className="side-box">
              <h2>Полезные разделы</h2>
              <ul className="side-links">
                <li><a href="#map">Карта и объекты парка</a></li>
                <li><a href="#nature">Животный мир</a></li>
                <li><a href="#bulletin">Объявления</a></li>
                <li><a href="#reviews">Книга отзывов</a></li>
              </ul>
            </section>

            <section className="side-box contact-shortcut">
              <h2>Связь с администрацией</h2>
              <p>Остались вопросы или хотите оставить сообщение?</p>
              <a className="old-button" href="#contact-admin">НАПИСАТЬ АДМИНИСТРАЦИИ</a>
            </section>

            <section className="side-box sound-box">
              <h2>Звуки парка</h2>
              <p>Включить фоновое звучание леса.</p>
              <button className="old-button sound-toggle" onClick={toggleSound}>
                {soundOn ? 'ВЫКЛЮЧИТЬ ЗВУК' : 'ВКЛЮЧИТЬ ЗВУК'}
              </button>
            </section>

            <section className="side-box staff-box">
              <img src={`${A}/mascot/spiffo-ranger.png`} alt="Спиффо в форме рейнджера" />
              <h2>Для сотрудников</h2>
              <p>Внутренние документы и служебная информация.</p>
              <button className="old-button" onClick={() => setPortalOpen(true)}>ВОЙТИ В СЛУЖЕБНЫЙ РАЗДЕЛ</button>
            </section>
          </aside>
        </div>

        <PublicPhotoGallery />
        <SpiffoRun />
        <div className="guestbook-heading" id="reviews">
          <h2>Книга отзывов посетителей</h2>
          <p>Ваши впечатления помогают нам становиться лучше.</p>
        </div>
        <VisitorReviews />
        <PublicMessageForm />
      </main>

      {spiderScare && <div className="spider-scare-overlay" role="dialog" aria-modal="true" aria-label="Паук" onMouseDown={(event) => { if (event.target === event.currentTarget) setSpiderScare(false); }}><button type="button" className="spider-scare-close" onClick={() => setSpiderScare(false)} aria-label="Закрыть">×</button><img src="/images/mascot/spider-scare.png" alt="Большой паук" /></div>}

      {mapOpen && <div className="park-map-overlay" role="dialog" aria-modal="true" aria-label="Карта парка" onMouseDown={(event) => { if (event.target === event.currentTarget) setMapOpen(false); }}>
        <div className="park-map-sheet"><div className="park-map-sheet-head"><div><strong>SPIFFO NATIONAL PARK</strong><small>ОФИЦИАЛЬНАЯ КАРТА · ОКРУГ НОКС, КЕНТУККИ</small></div><button onClick={() => setMapOpen(false)} aria-label="Закрыть карту">×</button></div><img src="/images/map.jpg" alt="Карта национального парка Спиффо"/><div className="park-map-sheet-foot">КАРТА ДЛЯ ПОСЕТИТЕЛЕЙ · 1993</div></div>
      </div>}

      {selectedAnimal && <div className="animal-overlay" role="dialog" aria-modal="true" aria-label={selectedAnimal.name} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedAnimal(null); }}>
        <article className="animal-card-pop"><button className="animal-close" onClick={() => setSelectedAnimal(null)} aria-label="Закрыть">×</button><img src={selectedAnimal.image} alt={selectedAnimal.name}/><div className="animal-card-copy"><small>{selectedAnimal.kind} · СПРАВОЧНИК ПАРКА</small><h2>{selectedAnimal.name}</h2><p>{selectedAnimal.description}</p><h3>Среда обитания</h3><p>{selectedAnimal.habitat}</p><h3>Период активности</h3><p>{selectedAnimal.active}</p><div className="animal-fact"><strong>ИНТЕРЕСНЫЙ ФАКТ</strong><p>{selectedAnimal.fact}</p></div><p className="animal-reminder">Наблюдайте за животными с безопасного расстояния. Не кормите и не пытайтесь трогать их.</p></div></article>
      </div>}

      {mascotVisible && <div className="spiffo-popover" key={spiffoTip}><button className="spiffo-popover-close" onClick={() => { setMascotVisible(false); setMascotCycle((value) => value + 1); }} aria-label="Закрыть совет">×</button><img src={spiffoImage} alt="Спиффо"/><div><strong>СОВЕТ ОТ СПИФФО</strong><p>{spiffoTip}</p></div></div>}

      <footer className="old-footer">
        <div className="footer-emblem">
          <img src={`${A}/mascot/spiffo-sign.png`} alt="" />
          <div><strong>SPIFFO NATIONAL PARK</strong><span>ОКРУГ НОКС, КЕНТУККИ</span></div>
        </div>
        <p>Сохраняем природу. Рады каждому гостю.</p>
        <div className="footer-links"><a href="#home">НАВЕРХ</a> | <a href="#about">О ПАРКЕ</a> | <a href="#gallery">ФОТОГАЛЕРЕЯ</a>
          <a href="#spiffo-run">ИГРА</a>
          <a href="#reviews">ОТЗЫВЫ</a>
          <a href="#contact-admin">СВЯЗЬ</a></div>
        <small>© 1993 SPIFFO NATIONAL PARK · ПРИ ПОДДЕРЖКЕ SPIFFO'S</small>
        <small className="browser-note">ЭТА СТРАНИЦА ОПТИМИЗИРОВАНА ДЛЯ NETSCAPE NAVIGATOR 2.0</small>
      </footer>
    </div>
  );
}

export default App;
