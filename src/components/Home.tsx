import { useEffect, useState } from 'react';
import { Arrow } from './Graphics';
import { events, formatDate, isUpcoming, logEntry, site, vehicles, type ClubEvent } from '../data';
import type { OpenRecord } from './RecordDialog';

const directory = [
  { title: 'Team', page: 'team', number: '01', description: 'Meet the subteams and the people behind the work.' },
  { title: 'Projects', page: 'projects', number: '02', description: 'Explore what we are working on right now.' },
  { title: 'Rocket archive', page: 'rockets', number: '03', description: 'Get to know the rockets in our fleet.' },
];

export function Home({ onOpen }: { onOpen: OpenRecord }) {
  const [next, setNext] = useState<ClubEvent | undefined>();
  useEffect(() => {
    setNext([...events].filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start))[0]);
  }, []);

  const currentVehicles = vehicles.filter(vehicle => vehicle.status === 'Current');

  return <>
    <section className="hero" aria-labelledby="home-title">
      <span className="hero-monogram" aria-hidden="true">UR</span>
      <span className="hero-flightline" aria-hidden="true" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="solid-square" />{site.parentOrganization.name}<span className="light-slash">/</span>Student rocketry</div>
          <h1 id="home-title">UNTITLED<br />ROCKETRY</h1>
          <p className="hero-description">If we don't know what we're doing, neither does our competition.</p>
          <div className="hero-actions"><a className="button button-dark" href="#/projects">Explore projects <Arrow diagonal /></a><a className="text-link" href="#/team">Meet the team <Arrow /></a></div>
        </div>
      </div>
    </section>

    {logEntry && <section className="log-strip" aria-label="Latest team update"><div className="wrap log-row">
      <span className="log-label"><span className="solid-square" />Latest log</span><span className="log-date">{logEntry.date}</span><span className="log-headline">{logEntry.title}</span>
      <button type="button" className="log-link" onClick={() => onOpen({ kind: 'log' })}>Read log <Arrow diagonal /></button>
    </div></section>}

    <section className="wrap directory-section" aria-labelledby="directory-title">
      <div className="section-heading"><h2 className="eyebrow" id="directory-title"><span className="section-dash" />Site directory</h2><span className="section-code">INDEX / 01-03</span></div>
      <div className="directory-grid">{directory.map(item => <a key={item.page} href={`#/${item.page}`} className="directory-card">
        <span className="card-index">/ {item.number}</span>
        <div className="directory-card-title"><h3>{item.title}</h3><Arrow diagonal /></div>
        <p>{item.description}</p>
      </a>)}</div>
    </section>

    {currentVehicles.length > 0 && <section className="wrap fleet-section" aria-labelledby="fleet-title">
      <div className="section-heading"><h2 className="eyebrow" id="fleet-title"><span className="section-dash" />The fleet</h2><a className="text-link fleet-all" href="#/rockets">View rocket archive <Arrow /></a></div>
      <div className="home-fleet">{currentVehicles.map((vehicle, index) => <button key={vehicle.id} type="button" className="fleet-link" onClick={() => onOpen({ kind: 'vehicle', item: vehicle })}>
        <span className="fleet-number">{String(index + 1).padStart(2, '0')}</span><span className="fleet-name">{vehicle.name}</span><Arrow diagonal />
      </button>)}</div>
    </section>}

    <section className="wrap utility-section" aria-label="Around the club">
      <div className="utility-panel"><div className="eyebrow"><span className="outline-square" />Field calendar</div><div className="utility-heading"><h2>{next?.name ?? 'Team events'}</h2><a href="#/events" className="roundless-arrow" aria-label="View all events"><Arrow diagonal /></a></div><p>{next ? `${formatDate(next.start, { day: '2-digit', month: 'short', year: 'numeric' })} · ${next.location}` : 'Upcoming dates will be shared here.'}</p></div>
      <div className="utility-panel"><div className="eyebrow"><span className="outline-square" />Support the team</div><div className="utility-heading"><h2>Keep us building.</h2><a href="#/support" className="roundless-arrow" aria-label="Explore ways to support the team"><Arrow diagonal /></a></div><p>Materials, mentorship, or a helping hand.</p></div>
    </section>
  </>;
}