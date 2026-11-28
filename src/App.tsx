import { useEffect, useRef, useState } from 'react';
import { Header, Footer } from './components/Layout';
import { Home } from './components/Home';
import { TeamPage, ProjectsPage, RocketsPage, EventsPage } from './components/Collections';
import { SupportPage } from './components/Support';
import { RecordDialog, type RecordDetail } from './components/RecordDialog';
import { seo, type Page } from './data';

const titles: Record<Page, string> = { home: seo.title, team: 'The Team', projects: 'Projects', rockets: 'Rocket Archive', events: 'Field Calendar', support: 'Support the Team' };
function readRoute(): Page | 'not-found' {
  const route = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (!route || route === 'home') return 'home';
  return Object.prototype.hasOwnProperty.call(titles, route) ? route as Page : 'not-found';
}

export default function App() {
  const [page,setPage] = useState<Page | 'not-found'>('home');
  const [record,setRecord] = useState<RecordDetail | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const navigate = () => { setRecord(null); setPage(readRoute()); window.scrollTo({top:0,behavior:'instant'}); };
    navigate();
    window.addEventListener('hashchange',navigate);
    return () => window.removeEventListener('hashchange',navigate);
  }, []);
  useEffect(() => {
    document.title = page === 'not-found'
      ? 'Page not found | Untitled Rocketry'
      : page === 'home' ? seo.title : `${titles[page]} | Untitled Rocketry`;
  }, [page]);
  return <div className="site-shell"><a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a><Header page={page === 'not-found' ? 'home' : page} /><main id="main-content" ref={mainRef} tabIndex={-1}>
    {page==='home' && <Home onOpen={setRecord} />}
    {page==='team' && <TeamPage onOpen={setRecord} />}
    {page==='projects' && <ProjectsPage onOpen={setRecord} />}
    {page==='rockets' && <RocketsPage onOpen={setRecord} />}
    {page==='events' && <EventsPage onOpen={setRecord} />}
    {page==='support' && <SupportPage />}
    {page==='not-found' && <section className="wrap not-found"><p className="eyebrow">404 / Outside the index</p><h1>Record not found.</h1><p>This page isn’t part of the field guide.</p><a className="button button-dark" href="#/">Return to the index →</a></section>}
  </main><Footer />{record && <RecordDialog record={record} onClose={() => setRecord(null)} />}</div>;
}
