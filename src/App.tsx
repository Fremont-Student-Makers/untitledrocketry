import { useRef, useState } from 'react';
import { Header, Footer } from './components/Layout';
import { Home } from './components/Home';
import { TeamPage, ProjectsPage, RocketsPage, EventsPage } from './components/Collections';
import { SupportPage } from './components/Support';
import { RecordDialog, type RecordDetail } from './components/RecordDialog';
import type { Page } from './data';

export default function App({ initialPage }: { initialPage: Page | 'not-found' }) {
  const page = initialPage;
  const [record,setRecord] = useState<RecordDetail | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  return <div className="site-shell"><a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a><Header page={page === 'not-found' ? 'home' : page} /><main id="main-content" ref={mainRef} tabIndex={-1}>
    {page==='home' && <Home onOpen={setRecord} />}
    {page==='team' && <TeamPage onOpen={setRecord} />}
    {page==='projects' && <ProjectsPage onOpen={setRecord} />}
    {page==='rockets' && <RocketsPage onOpen={setRecord} />}
    {page==='events' && <EventsPage onOpen={setRecord} />}
    {page==='support' && <SupportPage />}
    {page==='not-found' && <section className="wrap not-found"><p className="eyebrow">404 / Outside the index</p><h1>Record not found.</h1><p>This page isn’t part of the field guide.</p><a className="button button-dark" href="/">Return to the index →</a></section>}
  </main><Footer />{record && <RecordDialog record={record} onClose={() => setRecord(null)} />}</div>;
}
