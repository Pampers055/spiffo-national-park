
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
        console.error('Could not play park ambience:', error);
      }
    }

  };

  if (portalOpen) {
  return <StaffPortal onExit={() => setPortalOpen(false)} />;
}

  return (
    <div className="site">
      <audio ref={audioRef} src="/audio/park-ambience.mp3" loop />

      {/* Top information bar */}
      <div className="topbar">
        <div className="container topbar-inner">
          <span>KNOX COUNTY, KENTUCKY</span>
          <span className="topbar-center">EST. 1993</span>
          <button className="sound-button" onClick={toggleSound}>
            <span className="sound-dot" />
            {soundOn ? 'SOUND ON' : 'SOUND OFF'}
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#home">
            <img src={`${A}/mascot/spiffo-sign.png`} alt="Spiffo mascot" />
            <div className="brand-text">
              <strong>SPIFFO</strong>
              <span>NATIONAL PARK</span>
            </div>
          </a>

          <nav className="navigation">
            <a href="#home">HOME</a>
            <a href="#about">ABOUT</a>
            <a href="#visit">VISIT</a>
            <a href="#nature">WILDLIFE</a>
            <a href="#news">NEWS</a>
            <a href="#staff">STAFF</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="hero" id="home">
          <img
            className="hero-image"
            src={`${A}/hero/hero-fishing.jpg`}
            alt="Spiffo enjoying a day in the park"
          />

          <div className="hero-shade" />

          <div className="container hero-content">
            <div className="hero-label">
              <span /> WELCOME TO KENTUCKY'S WILDERNESS
            </div>

            <h1>
              Discover the
              <br />
              beauty of nature.
            </h1>

            <p>
              A place to explore, relax and enjoy the wonders
              of the great outdoors.
            </p>

            <a href="#visit" className="primary-button">
              EXPLORE THE PARK <span>→</span>
            </a>

            <div className="hero-caption">
              <span>SPIFFO NATIONAL PARK</span>
              <span>YOUR KENTUCKY WILDERNESS</span>
            </div>
          </div>
        </section>

        {/* Welcome */}
        <section className="welcome section" id="about">
          <div className="container welcome-grid">
            <div className="welcome-copy">
              <div className="eyebrow">A MESSAGE FROM PARK MANAGEMENT</div>
              <h2>Welcome to our little corner of the wilderness.</h2>

              <p>
                Spiffo National Park is a place for everyone who
                appreciates the beauty of the outdoors. From quiet
                woodland trails to peaceful picnic areas, there is
                always something waiting to be discovered.
              </p>

              <p>
                Our staff works every day to preserve the natural
                beauty of this land and make every visit a memorable one.
              </p>

              <a className="text-link" href="#visit">
                LEARN MORE ABOUT THE PARK →
              </a>
            </div>

            <div className="welcome-card">
              <img
                src={`${A}/mascot/spiffo-welcome.png`}
                alt="Spiffo welcomes visitors"
              />
              <div className="welcome-card-text">
                <span>A FRIENDLY REMINDER</span>
                <strong>Take nothing but memories. Leave nothing but footprints.</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Quick links */}
        <section className="quick-section" id="visit">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">PLAN YOUR VISIT</div>
              <h2>Make yourself at home.</h2>
              <p>Everything you need to enjoy your time in the park.</p>
            </div>

            <div className="quick-grid">
              <a href="#trails" className="quick-card">
                <img src={`${I}/map.png`} alt="" />
                <h3>Park Map</h3>
                <p>Find your way around our trails and facilities.</p>
                <span>EXPLORE →</span>
              </a>

              <a href="#nature" className="quick-card">
                <img src={`${I}/tree.png`} alt="" />
                <h3>Nature & Wildlife</h3>
                <p>Meet the animals and plants that call this place home.</p>
                <span>DISCOVER →</span>
              </a>

              <a href="#facilities" className="quick-card">
                <img src={`${I}/compas.png`} alt="" />
                <h3>Park Facilities</h3>
                <p>Learn about visitor areas and park facilities.</p>
                <span>TAKE A LOOK →</span>
              </a>
            </div>
          </div>
        </section>

        {/* Park places */}
        <section className="places section" id="facilities">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">AROUND THE PARK</div>
              <h2>Places worth discovering.</h2>
            </div>

            <div className="places-grid">
              <article className="place-card">
                <img
                  src={`${A}/buildings/lookout-tower.jpg`}
                  alt="Lookout tower"
                />
                <div className="place-info">
                  <span>OBSERVATION</span>
                  <h3>Lookout Towers</h3>
                  <p>Take in the forest from above and keep an eye on the surrounding wilderness.</p>
                </div>
              </article>

              <article className="place-card">
                <img
                  src={`${A}/buildings/picnic-area.jpg`}
                  alt="Picnic area"
                />
                <div className="place-info">
                  <span>RECREATION</span>
                  <h3>Picnic Grounds</h3>
                  <p>A quiet place to enjoy lunch, relax and spend time outdoors.</p>
                </div>
              </article>

              <article className="place-card">
                <img
                  src={`${A}/buildings/ranger-station.jpg`}
                  alt="Ranger station"
                />
                <div className="place-info">
                  <span>PARK SERVICES</span>
                  <h3>Ranger Station</h3>
                  <p>Our staff is here to help visitors and take care of the park.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Wildlife */}
        <section className="wildlife section" id="nature">
          <div className="container">
            <div className="wildlife-heading">
              <div>
                <div className="eyebrow">MEET THE LOCALS</div>
                <h2>Wildlife of Spiffo.</h2>
                <p>Keep your eyes open. You never know what you might find.</p>
              </div>

              <img src={`${I}/animal.png`} alt="" />
            </div>

            <div className="wildlife-grid">
              <article className="animal-card">
                <img src={`${A}/wildlife/deer.png`} alt="Deer" />
                <div>
                  <h3>White-tailed Deer</h3>
                  <span>WOODLAND RESIDENT</span>
                </div>
              </article>

              <article className="animal-card">
                <img src={`${A}/wildlife/rabbit.png`} alt="Rabbit" />
                <div>
                  <h3>Eastern Cottontail</h3>
                  <span>FOREST DWELLER</span>
                </div>
              </article>

              <article className="animal-card">
                <img src={`${A}/wildlife/turkey.png`} alt="Wild turkey" />
                <div>
                  <h3>Wild Turkey</h3>
                  <span>LOCAL BIRD</span>
                </div>
              </article>
            </div>

            <p className="wildlife-note">
              Please observe wildlife from a safe distance. Do not feed the animals.
            </p>
          </div>
        </section>

        {/* Forest image strip */}
        <section className="forest-strip" id="trails">
          <img src={`${A}/forest/forest-01.jpg`} alt="Forest scenery" />
          <div className="forest-strip-overlay">
            <span>THE GREAT OUTDOORS</span>
            <h2>There's always more to explore.</h2>
          </div>
        </section>

        {/* News */}
        <section className="news section" id="news">
          <div className="container">
            <div className="section-heading news-heading">
              <div>
                <div className="eyebrow">FROM THE PARK OFFICE</div>
                <h2>Latest park news.</h2>
              </div>
              <span className="news-date">SUMMER 1993</span>
            </div>

            <div className="news-grid">
              <article className="news-card">
                <img src={`${A}/forest/forest-02.jpg`} alt="Forest trail" />
                <div className="news-content">
                  <span>GENERAL NOTICE</span>
                  <h3>Welcome to Spiffo National Park</h3>
                  <p>
                    We are happy to welcome visitors for another season
                    of outdoor recreation.
                  </p>
                  <a href="#about">READ MORE →</a>
                </div>
              </article>

              <article className="news-card">
                <img src={`${A}/forest/forest-03.jpg`} alt="Woodland" />
                <div className="news-content">
                  <span>NATURE & CONSERVATION</span>
                  <h3>Respect the wildlife</h3>
                  <p>
                    Help us preserve the natural environment by following
                    park guidelines.
                  </p>
                  <a href="#nature">READ MORE →</a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Staff */}
        <section className="staff-section" id="staff">
          <div className="container staff-inner">
            <div>
              <div className="eyebrow">BECOME PART OF OUR TEAM</div>
              <h2>There's a place for you here.</h2>
              <p>
                Interested in helping preserve our park?
                Learn more about our staff and seasonal opportunities.
              </p>
            </div>

            <img
              src={`${A}/mascot/spiffo-ranger.png`}
              alt="Spiffo dressed as a park ranger"
            />

           <button
  type="button"
  onClick={() => setPortalOpen(true)}
  className="staff-button"
>
  STAFF INFORMATION →
</button>

          </div>
        </section>
        </main>

      {/* Visitor Reviews */}
      <VisitorReviews />

      {/* Footer */}
      <footer className="footer">

        <div className="container footer-main">
          <div className="footer-brand">
            <img src={`${A}/mascot/spiffo-sign.png`} alt="" />
            <div>
              <strong>SPIFFO NATIONAL PARK</strong>
              <span>KNOX COUNTY, KENTUCKY</span>
            </div>
          </div>

          <div className="footer-note">
            <p>Preserving nature. Welcoming everyone.</p>
            <span>Kindly supported by Spiffo's.</span>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 1993 SPIFFO NATIONAL PARK</span>
          <span>ALL RIGHTS RESERVED</span>
        </div>
      </footer>
    </div>
  );
}

export default App;

