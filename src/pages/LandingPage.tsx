import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CORRIDOR_PROFILES, SIGNAL_JUNCTIONS } from '../data/roadSimulationData';

const TELEMETRY_DIAGRAM = {
  layout: 'fanin',
  alt: 'Roadway cameras, radar loops, weather masts, and luminaire nodes streaming into LumaRoad Core and dispatching signal, lighting, and crew actions',
  ground: 'dots',
  sources: [
    { label: 'Cameras', icon: 'ui:camera' },
    { label: 'Radars', icon: 'ui:radio' },
    { label: 'Weather', icon: 'ui:cloud-rain' },
    { label: 'Luminaires', icon: 'ui:lightbulb' },
  ],
  core: { label: 'LumaRoad', icon: 'ui:cpu' },
  targets: [
    { label: 'Signals', icon: 'ui:traffic-cone' },
    { label: 'Dimming', icon: 'ui:sun' },
    { label: 'Dispatch', icon: 'ui:wrench' },
  ],
};

export function LandingPage() {
  const [selectedCorridorId, setSelectedCorridorId] = useState(CORRIDOR_PROFILES[0].id);
  const [signalMode, setSignalMode] = useState<'adaptive' | 'fixed'>('adaptive');

  const activeCorridor =
    CORRIDOR_PROFILES.find((c) => c.id === selectedCorridorId) ?? CORRIDOR_PROFILES[0];
  const activeSignal =
    SIGNAL_JUNCTIONS.find((s) => s.corridorId === activeCorridor.id) ?? SIGNAL_JUNCTIONS[0];

  useEffect(() => {
    let active = true;
    const loadKit = async () => {
      try {
        const importKit = (p: string) =>
          import(/* @vite-ignore */ `${window.location.origin}${p}`);
        await importKit('/assets/system.js');
        await importKit('/assets/motion/motion.js');
        await importKit('/assets/layout/layout.js');
        await importKit('/assets/diagrams/mount.js');
        await importKit('/assets/moments/moments.js');
        if (active) {
          document.documentElement.classList.add('m-enter-done');
        }
      } catch {
        document.documentElement.classList.add('m-enter-done', 'mo-safe');
      }
    };
    loadKit();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <a className="nav__logo" href="#top">
            <span className="mark" data-mark="stack" aria-hidden="true" />
            LumaRoad
          </a>

          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#capabilities">
                Modules{' '}
                <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path
                    d="M3 4.5l3 3 3-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">Corridor sensing</p>
                    <Link to="/app/corridor">
                      Corridor twin<span>Live speed and node health</span>
                    </Link>
                    <Link to="/app/hazards">
                      Hazard vision<span>Potholes, debris, and water</span>
                    </Link>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">Control</p>
                    <Link to="/app/lighting">
                      Lighting grid<span>Adaptive dimming by traffic</span>
                    </Link>
                    <Link to="/app/signals">
                      Signal flow<span>Dynamic green-split offsets</span>
                    </Link>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">Field operations</p>
                    <Link to="/app/dispatch">
                      Dispatch ops<span>Crew routing and SLA tracking</span>
                    </Link>
                    <Link to="/app/reports">
                      Audit reports<span>Safety and energy logs</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#architecture">
                Sensors
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#telemetry">
                Corridors
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#deployment">
                Deployment
              </a>
            </div>
          </nav>

          <div className="nav__actions">
            <Link className="btn btn--primary" to="/app">
              Open live console
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </Link>
          </div>

          <button
            className="nav__toggle"
            type="button"
            aria-expanded="false"
            aria-label="Menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M2 5h14M2 13h14"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        {/* Screen 1: Centred Hero (dealt) */}
        <section className="hero hero--centred bg-mist" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__c">
                <Link className="pill" to="/app">
                  <span>LumaRoad 1.0</span>
                  <span className="muted">144 nodes</span>
                </Link>
                <h1 id="hero-h">Road corridor control in real time</h1>
                <p className="hero__lead">
                  LumaRoad Intelligence tracks corridor speed, spots pavement hazards, dims street
                  lighting, and balances signals from one operator console.
                </p>
                <div className="btn-row">
                  <Link className="btn btn--primary" to="/app">
                    Open live console
                    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                      <path className="m-arrow__stem" d="M1 6h8" />
                      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                    </svg>
                  </Link>
                  <a className="btn btn--secondary" href="#architecture">
                    Inspect sensors
                  </a>
                </div>
              </div>

              <div
                className="hero__window lr-hero-window"
                data-fx="silk-folds"
                data-fx-seed="17"
                role="img"
                aria-label="LumaRoad operator window tracking Sector 14 speed, latency, and hazard alert"
              >
                <div className="ly-piece lr-win lr-win--dark" aria-hidden="true">
                  <div className="lr-win__bar">
                    <span className="lr-win__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>
                      <b>NH-48 S14</b> · Sector 14 Expressway
                    </span>
                    <span className="sp" />
                    <span>Simulated feed · 46/48 nodes</span>
                  </div>
                  <div className="lr-win__body">
                    <div className="lr-win__sidebar">
                      <div className="lr-win__row is-on">
                        <i style={{ background: '#ef4444' }} />
                        <span>J-14 Signal · Pothole</span>
                        <time>22:31</time>
                      </div>
                      <div className="lr-win__row">
                        <i style={{ background: '#f59e0b' }} />
                        <span>Ramp B · Standing water</span>
                        <time>21:54</time>
                      </div>
                      <div className="lr-win__row">
                        <i style={{ background: '#22c55e' }} />
                        <span>Mast 14 · Adaptive 55%</span>
                        <time>21:40</time>
                      </div>
                    </div>
                    <div className="lr-win__stage">
                      <div className="lr-win__headline">
                        <strong>KM 12.6 · Lane 1 fracture &amp; queue spike</strong>
                        <span className="lr-frag__meta">Confidence 96%</span>
                      </div>
                      <div className="lr-win__metrics">
                        <div className="lr-win__metric">
                          <span>Corridor speed</span>
                          <b>64 km/h</b>
                        </div>
                        <div className="lr-win__metric">
                          <span>Edge latency</span>
                          <b>34 ms</b>
                        </div>
                        <div className="lr-win__metric">
                          <span>Energy saved</span>
                          <b>31%</b>
                        </div>
                      </div>
                      <div className="lr-win__actions">
                        <span>Dispatch crew</span>
                        <span>Hold phase</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Screen 2-3: Four Core Corridor Modules (2x2 Open Cards) */}
        <section className="section g2 g2m" id="capabilities" aria-labelledby="cap-h">
          <div className="wrap">
            <div className="group">
              <div className="section-head--split section-head">
                <div>
                  <h2 id="cap-h">
                    Four corridor modules.{' '}
                    <span className="muted">Built for road control rooms.</span>
                  </h2>
                </div>
                <Link className="link" to="/app/corridor">
                  Inspect corridor twin
                </Link>
              </div>

              <div className="grid">
                <article className="card card--open card--row span-6">
                  <h3>Corridor speed and nodes</h3>
                  <p>
                    Radar loops and toll cameras track lane density and node latency across markers.
                  </p>
                  <div
                    className="panel panel--inset"
                    data-fx="painterly-landscape"
                    data-fx-seed="21"
                    data-fx-palette='{"bg":"#d9ccb7","surface":"#e9e0d2","ink":"#2a2622","accent":"#a8794a"}'
                    role="img"
                    aria-label="Corridor speed and node status card"
                  >
                    <div className="stage">
                      <div className="at-rise fit" style={{ ['--fit-max' as string]: '420px' }}>
                        <div className="lr-frag" aria-hidden="true">
                          <div className="lr-frag__head">
                            <span className="lr-frag__title">NH-48 Sector 14 nodes</span>
                            <span className="lr-frag__meta">46 / 48 online</span>
                          </div>
                          <div className="lr-frag__list">
                            <div className="lr-frag__item">
                              <span>N-101 · West Toll Gantry</span>
                              <b>72 km/h</b>
                            </div>
                            <div className="lr-frag__item is-accent">
                              <span>N-104 · Junction J-14 Signal</span>
                              <b>31 km/h</b>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="card card--open card--row span-6">
                  <h3>Corridor hazard vision</h3>
                  <p>
                    Edge vision isolates potholes, freight debris, and standing water by lane.
                  </p>
                  <div
                    className="panel panel--inset"
                    data-fx="painterly-landscape"
                    data-fx-seed="22"
                    data-fx-palette='{"bg":"#c6d3df","surface":"#d6e0e9","ink":"#25303a","accent":"#3f6a92"}'
                    role="img"
                    aria-label="Hazard verification queue fragment"
                  >
                    <div className="stage">
                      <div className="at-rise fit" style={{ ['--fit-max' as string]: '420px' }}>
                        <div className="lr-frag" aria-hidden="true">
                          <div className="lr-frag__head">
                            <span className="lr-frag__title">HZ-4091 · Pothole</span>
                            <span className="lr-frag__meta">KM 12.6 · 96%</span>
                          </div>
                          <div className="lr-frag__list">
                            <div className="lr-frag__item is-accent">
                              <span>Lane 1 · 0.45 m fracture</span>
                              <b>Critical</b>
                            </div>
                            <div className="lr-frag__item">
                              <span>HZ-4088 · Freight debris</span>
                              <b>Dispatched</b>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            <div className="group">
              <div className="grid">
                <article className="card card--open card--row span-6">
                  <h3>Roadway lighting grid</h3>
                  <p>
                    DALI-2 luminaire groups scale output between 40% and 100% on motion and lux.
                  </p>
                  <div
                    className="panel panel--inset"
                    data-fx="painterly-landscape"
                    data-fx-seed="23"
                    data-fx-palette='{"bg":"#cdd6c6","surface":"#dce3d6","ink":"#262d24","accent":"#6c8e63"}'
                    role="img"
                    aria-label="Adaptive lighting zone schedule fragment"
                  >
                    <div className="stage">
                      <div className="at-rise fit" style={{ ['--fit-max' as string]: '420px' }}>
                        <div className="lr-frag" aria-hidden="true">
                          <div className="lr-frag__head">
                            <span className="lr-frag__title">Sector 14 Mast Group</span>
                            <span className="lr-frag__meta">184 kWh saved</span>
                          </div>
                          <div className="lr-frag__list">
                            <div className="lr-frag__item is-accent">
                              <span>Adaptive output · 4.2 lux</span>
                              <b>58%</b>
                            </div>
                            <div className="lr-frag__item">
                              <span>J-14 High-Mast Ring · Override</span>
                              <b>100%</b>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="card card--open card--row span-6">
                  <h3>Corridor signal timing</h3>
                  <p>
                    Adaptive split plans shift green time toward queued approaches and cut delay.
                  </p>
                  <div
                    className="panel panel--inset"
                    data-fx="painterly-landscape"
                    data-fx-seed="24"
                    data-fx-palette='{"bg":"#a3b0b6","surface":"#c7d0d4","ink":"#1f2428","accent":"#c49a6c"}'
                    role="img"
                    aria-label="Signal phase timing comparison fragment"
                  >
                    <div className="stage">
                      <div className="at-right fit" style={{ ['--fit-max' as string]: '420px' }}>
                        <div className="lr-frag" aria-hidden="true">
                          <div className="lr-frag__head">
                            <span className="lr-frag__title">Junction J-14 cycle</span>
                            <span className="lr-frag__meta">110 s</span>
                          </div>
                          <div className="lr-frag__list">
                            <div className="lr-frag__item is-accent">
                              <span>EW green · 18 vehicles queued</span>
                              <b>56 s</b>
                            </div>
                            <div className="lr-frag__item">
                              <span>Mean approach delay</span>
                              <b>23 s vs 39 s</b>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>

              <div
                className="section-head--split"
                style={{ marginTop: 'auto', paddingTop: '24px' }}
              >
                <p className="t-small muted">
                  All six operations modules run locally on simulated roadway feeds.
                </p>
                <Link className="link" to="/app">
                  Explore console modules
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Screen 4: Architecture Diagram + Corridor Figures */}
        <section className="section" id="architecture" aria-labelledby="arch-h">
          <div className="wrap">
            <div className="section-head--split section-head">
              <div>
                <h2 id="arch-h">
                  Road sensors into corridor actions.{' '}
                  <span className="muted">One pipeline from mast to dispatch.</span>
                </h2>
              </div>
              <Link className="link" to="/app/signals">
                Explore signal flow
              </Link>
            </div>

            <div className="panel fill" data-visual="diagram">
              <div className="dg" data-diagram={JSON.stringify(TELEMETRY_DIAGRAM)} />
            </div>

            <dl className="stats" style={{ marginTop: '32px' }}>
              <div>
                <dt className="t-small muted">Simulated edge nodes across three corridors</dt>
                <dd className="t-stat tabular-nums">144</dd>
              </div>
              <div>
                <dt className="t-small muted">Median telemetry round-trip latency</dt>
                <dd className="t-stat tabular-nums">34 ms</dd>
              </div>
              <div>
                <dt className="t-small muted">Nighttime luminaire energy reduction</dt>
                <dd className="t-stat tabular-nums">31%</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Screen 5: Interactive Corridor Preview (dealt iris-opens moment on ground-inverse) */}
        <section
          className="section ground-inverse"
          id="telemetry"
          data-moment="iris-opens"
          data-moment-opts='{"from": "base"}'
          aria-labelledby="tel-h"
        >
          <div className="wrap">
            <div className="grid grid--top fill">
              <div className="span-5 split-col">
                <div className="section-head">
                  <h2 id="tel-h">
                    Corridor console triage.{' '}
                    <span className="muted">Switch corridors and timing plans live.</span>
                  </h2>
                  <p>
                    Inspect simulated delay, speed, and energy savings across three road corridors
                    before launching the full operator workspace.
                  </p>
                </div>

                <div className="lr-tel-controls">
                  <div className="tabs" role="tablist" aria-label="Select simulated corridor">
                    {CORRIDOR_PROFILES.map((corridor) => (
                      <button
                        key={corridor.id}
                        type="button"
                        role="tab"
                        aria-selected={corridor.id === activeCorridor.id}
                        className="tab"
                        onClick={() => setSelectedCorridorId(corridor.id)}
                      >
                        {corridor.code.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  <div className="tabs" role="group" aria-label="Signal plan mode">
                    <button
                      type="button"
                      aria-selected={signalMode === 'adaptive'}
                      className="tab"
                      onClick={() => setSignalMode('adaptive')}
                    >
                      Adaptive
                    </button>
                    <button
                      type="button"
                      aria-selected={signalMode === 'fixed'}
                      className="tab"
                      onClick={() => setSignalMode('fixed')}
                    >
                      Fixed
                    </button>
                  </div>
                </div>

                <div className="split-col__end">
                  <Link className="link" to="/app/corridor">
                    Open corridor twin
                  </Link>
                </div>
              </div>

              <div className="span-7">
                <div
                  className="panel panel--inset"
                  role="img"
                  aria-label={`Simulated telemetry readout for ${activeCorridor.name}`}
                >
                  <div className="stage">
                    <div className="at-rise fit" style={{ ['--fit-max' as string]: '540px' }}>
                      <div className="lr-frag lr-frag--dark" aria-hidden="true">
                        <div className="lr-frag__head">
                          <span className="lr-frag__title">{activeCorridor.name}</span>
                          <span className="lr-frag__meta">{activeCorridor.code}</span>
                        </div>
                        <div className="lr-frag__list">
                          <div className="lr-frag__item is-accent">
                            <span>Junction delay ({activeSignal.junctionName})</span>
                            <b>
                              {signalMode === 'adaptive'
                                ? `${activeSignal.avgDelaySec} s (Adaptive)`
                                : `${activeSignal.baselineDelaySec} s (Fixed)`}
                            </b>
                          </div>
                          <div className="lr-frag__item">
                            <span>Mean corridor speed</span>
                            <b>{activeCorridor.avgSpeedKmh} km/h</b>
                          </div>
                          <div className="lr-frag__item">
                            <span>Lighting energy saved</span>
                            <b>{activeCorridor.energySavedPct}%</b>
                          </div>
                          <div className="lr-frag__item">
                            <span>Safety index · Surface</span>
                            <b>
                              {activeCorridor.safetyIndex}/100 · {activeCorridor.surfaceCondition}
                            </b>
                          </div>
                          <div className="lr-frag__item">
                            <span>Active edge nodes</span>
                            <b>
                              {activeCorridor.activeNodes} / {activeCorridor.totalNodes} online
                            </b>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Screen 6: Deployment Specs + Edge System Visual */}
        <section className="section" id="deployment" aria-labelledby="dep-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="dep-h">
                Deployment architecture and specifications.{' '}
                <span className="muted">Phase 1 runs locally on simulated corridor feeds.</span>
              </h2>
            </div>

            <div className="grid grid--top">
              <div className="span-6">
                <ul className="rows">
                  <li>
                    <span className="rows__name">Corridor coverage</span>
                    <span className="rows__value tabular-nums">3 corridors · 53.6 km</span>
                  </li>
                  <li>
                    <span className="rows__name">Simulated sensor nodes</span>
                    <span className="rows__value tabular-nums">144 cameras, radars, masts</span>
                  </li>
                  <li>
                    <span className="rows__name">Lighting protocol target</span>
                    <span className="rows__value">DALI-2 dimming curves</span>
                  </li>
                  <li>
                    <span className="rows__name">Signal controller model</span>
                    <span className="rows__value">Adaptive phase split</span>
                  </li>
                  <li>
                    <span className="rows__name">Backend integration status</span>
                    <span className="rows__value">Local simulated datasets</span>
                  </li>
                </ul>
              </div>

              <div className="span-6">
                <div
                  className="panel panel--inset lr-panel-flat"
                  role="img"
                  aria-label="Local simulation environment readiness panel"
                >
                  <div className="stage">
                    <div className="at-rise fit" style={{ ['--fit-max' as string]: '460px' }}>
                      <div className="lr-frag lr-frag--dark" aria-hidden="true">
                        <div className="lr-frag__head">
                          <span className="lr-frag__title">Phase 1 runtime check</span>
                          <span className="lr-frag__meta">Simulated mode</span>
                        </div>
                        <div className="lr-frag__list">
                          <div className="lr-frag__item is-accent">
                            <span>6 operator modules routed</span>
                            <b>Ready</b>
                          </div>
                          <div className="lr-frag__item">
                            <span>Corridor map &amp; node inspector</span>
                            <b>Interactive</b>
                          </div>
                          <div className="lr-frag__item">
                            <span>External backend calls</span>
                            <b>0 active</b>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Screen 7: Dark Closing Footer (dealt footer-dark + close-type) */}
      <footer className="footer closing footer--dark ground-inverse" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">Inspect every corridor module in the live console</h2>
            </div>
            <Link className="btn btn--primary btn--xl btn--wide" to="/app">
              Open live console
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </Link>
          </div>

          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-5">
                <a className="footer__mark" href="#top">
                  <span className="mark" data-mark="stack" aria-hidden="true" />
                  LumaRoad
                </a>
                <p className="footer__lede">
                  Roadway sensing, adaptive lighting, and signal coordination.
                </p>
              </div>
              <div className="span-3 start-7 footer__col">
                <h3>Console</h3>
                <ul>
                  <li>
                    <Link to="/app">Command overview</Link>
                  </li>
                  <li>
                    <Link to="/app/corridor">Corridor twin</Link>
                  </li>
                  <li>
                    <Link to="/app/hazards">Hazard vision</Link>
                  </li>
                </ul>
              </div>
              <div className="span-3 footer__col">
                <h3>Operations</h3>
                <ul>
                  <li>
                    <Link to="/app/lighting">Lighting grid</Link>
                  </li>
                  <li>
                    <Link to="/app/signals">Signal flow</Link>
                  </li>
                  <li>
                    <Link to="/app/dispatch">Dispatch ops</Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="footer__legal">
              <span>&copy; 2026 LumaRoad Intelligence</span>
              <span>Simulated telemetry workspace · Phase 1</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
