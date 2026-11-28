import { useEffect, useState } from 'react';
import { Arrow, Mark } from './Graphics';
import { site, type Page } from '../data';

const navigation: { page: Page; label: string }[] = [
  { page: 'home', label: 'Home' }, { page: 'team', label: 'Team' },
  { page: 'projects', label: 'Projects' }, { page: 'rockets', label: 'Rockets' },
  { page: 'events', label: 'Events' },
];

type Theme = 'dark' | 'light';

function ThemeToggle() {
  // The pre-render and the default CSS are both dark. After hydration, read the
  // locally saved preference so the switch always reflects the visible theme.
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);
  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ur-theme', next); } catch { /* Private mode can block storage. */ }
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) themeColor.content = next === 'dark' ? '#101210' : '#fafaf7';
    setTheme(next);
  }
  const switchTo = theme === 'dark' ? 'light' : 'dark';
  return <button type="button" className="theme-switch" role="switch" aria-checked={theme === 'dark'} aria-label="Dark mode" title={`Switch to ${switchTo} mode`} onClick={toggleTheme}>
    <span className="theme-switch-label" aria-hidden="true">{theme}</span>
    <span className="theme-switch-track" aria-hidden="true"><span className="theme-switch-knob" /></span>
  </button>;
}

export function Header({ page }: { page: Page }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [page]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); document.getElementById('menu-toggle')?.focus(); } };
    const onResize = () => { if (window.innerWidth > 780) setOpen(false); };
    window.addEventListener('keydown', close);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', close); window.removeEventListener('resize', onResize); };
  }, [open]);
  return <header className="site-header">
    <div className="wrap header-row">
      <a className="brand" href="#/" aria-label="Untitled Rocketry home" onClick={() => setOpen(false)}>
        <Mark /><span className="brand-divider" /><span className="wordmark">UNTITLED<br />ROCKETRY</span>
      </a>
      <nav id="main-navigation" aria-label="Main navigation" className={`main-navigation ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)}>
        {navigation.map(item => <a key={item.page} href={item.page === 'home' ? '#/' : `#/${item.page}`} className={`nav-link ${page === item.page ? 'active' : ''}`} aria-current={page === item.page ? 'page' : undefined}>{item.label}</a>)}
        <a href="#/support" className={`nav-support ${page === 'support' ? 'active' : ''}`} aria-current={page === 'support' ? 'page' : undefined}>Support <Arrow diagonal /></a>
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <button type="button" id="menu-toggle" className="menu-toggle" aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}><span>{open ? 'Close' : 'Menu'}</span><span className="menu-glyph" aria-hidden="true">{open ? '−' : '+'}</span></button>
      </div>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="wrap footer-row">
      <div className="footer-brand">
        <Mark />
        <div className="footer-copy">
          <span>© {site.edition} {site.name}</span>
          <span className="footer-org">A student team of <a href={site.parentOrganization.url} target="_blank" rel="noopener noreferrer">{site.parentOrganization.name} <Arrow diagonal /></a></span>
        </div>
      </div>
      <button type="button" className="back-top" onClick={() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); document.querySelector<HTMLAnchorElement>('.brand')?.focus({ preventScroll: true }); }}>Back to top <span aria-hidden="true">↑</span></button>
    </div>
  </footer>;
}

export function PageIntro({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="page-intro"><div><div className="eyebrow breadcrumb"><a href="#/">Field guide</a><span className="light-slash">/</span><span>Section {number}</span></div><h1>{title}</h1><p>{description}</p></div></div>;
}

export function EmptyState({ title = 'No matching records', text, action, onAction }: { title?: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state" role="status"><span className="eyebrow">{title}</span><p>{text}</p>{action && <button className="text-link" onClick={onAction}>{action} <Arrow /></button>}</div>;
}

export function FilterGroup({ options, value, onChange, label }: { options: { label: string; count: number }[]; value: string; onChange: (value: string) => void; label: string }) {
  return <div className="filter-group" role="group" aria-label={label}>{options.map(option => <button type="button" key={option.label} className={`filter-button ${value === option.label ? 'selected' : ''}`} aria-pressed={value === option.label} onClick={() => onChange(option.label)}>{option.label}<span>{String(option.count).padStart(2, '0')}</span></button>)}</div>;
}
