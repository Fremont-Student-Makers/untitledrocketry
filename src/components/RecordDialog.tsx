import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Arrow } from './Graphics';
import { formatDate, initials, isUpcoming, logEntry, type Member, type Project, type Vehicle, type ClubEvent } from '../data';

export type RecordDetail = { kind: 'member'; item: Member } | { kind: 'project'; item: Project } | { kind: 'vehicle'; item: Vehicle } | { kind: 'event'; item: ClubEvent } | { kind: 'log' };
export type OpenRecord = (record: RecordDetail) => void;

export function Modal({ children, onClose, labelledBy, className = '' }: { children: ReactNode; onClose: () => void; labelledBy: string; className?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog?.close(); document.body.style.overflow = overflow; previous?.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={dialogRef} className={`record-dialog ${className}`} aria-labelledby={labelledBy} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }}><div className="dialog-bar"><span className="eyebrow"><span className="solid-square" />Untitled Rocketry / Field guide</span><button type="button" className="close-button" onClick={onClose} aria-label="Close dialog"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="m4 4 12 12M4 16 16 4" /></svg></button></div>{children}</dialog>;
}

export function Facts({ values }: { values: [string, string | undefined][] }) {
  const available = values.filter(([, value]) => value?.trim());
  return <dl className="facts">{available.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function calendarFile(event: ClubEvent) {
  const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const stamp = (s: string) => new Date(s).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Untitled Rocketry//Club Calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${event.id.replace('–','-')}@untitledrocketry.org`, `DTSTAMP:${stamp(new Date().toISOString())}`, `DTSTART:${stamp(event.start)}`, `DTEND:${stamp(event.end)}`, `SUMMARY:${escape(`Untitled Rocketry: ${event.name}`)}`, `LOCATION:${escape(event.location)}`, `DESCRIPTION:${escape(event.details)}`, 'END:VEVENT', 'END:VCALENDAR'];
  // Fold at 70 UTF-8 bytes, preserving full characters, as required by iCalendar.
  const fold = (line: string) => { const result: string[] = []; let row = ''; let bytes = 0; for (const char of line) { const n = new TextEncoder().encode(char).length; if (bytes+n>70) { result.push(row); row=' '; bytes=1; } row+=char; bytes+=n; } result.push(row); return result.join('\r\n'); };
  const blob = new Blob([lines.map(fold).join('\r\n')+'\r\n'], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = `untitled-rocketry-${event.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.ics`; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function RecordDialog({ record, onClose }: { record: RecordDetail; onClose: () => void }) {
  const [downloaded, setDownloaded] = useState(false);
  return <Modal onClose={onClose} labelledBy="record-title"><div className="dialog-content">
    {record.kind === 'log' && logEntry && <><div className="record-kicker"><span className="solid-square" /><span className="eyebrow">Field log / {logEntry.id}</span></div><h2 id="record-title">{logEntry.title}</h2><p className="record-subtitle">{logEntry.date} <span>/</span> Team notes</p><div className="record-prose">{logEntry.paragraphs.map(p => <p key={p}>{p}</p>)}</div><a className="button button-dark" href="/rockets/" onClick={onClose}>Open rocket archive <Arrow /></a></>}
    {record.kind === 'member' && <><div className="member-initials large-initials">{initials(record.item.name)}</div><p className="eyebrow">Team member</p><h2 id="record-title">{record.item.name}</h2>{record.item.role && <p className="record-subtitle">{record.item.role}</p>}<Facts values={[[ 'Roster',record.item.group ],[ 'Subteam',record.item.subteam ],[ 'Service',record.item.service ],[ 'Focus',record.item.focus ]]} />{record.item.bio && <div className="record-prose"><p>{record.item.bio}</p></div>}</>}
    {record.kind === 'project' && <><p className="eyebrow">Project / Untitled Rocketry</p><h2 id="record-title">{record.item.name}</h2>{record.item.summary && <p className="record-subtitle">{record.item.summary}</p>}<Facts values={[[ 'Status',record.item.status ],[ 'Discipline',record.item.discipline ],[ 'Season',record.item.season ],[ 'Project lead',record.item.lead ]]} /><div className="record-prose">{record.item.description ? <><h3>Overview</h3><p>{record.item.description}</p></> : <p>More project details will be added here.</p>}{record.item.note && <><h3>Latest note</h3><p>{record.item.note}</p></>}</div></>}
    {record.kind === 'vehicle' && <><p className="eyebrow">Rocket / Untitled Rocketry</p><h2 id="record-title">{record.item.name}</h2>{record.item.summary && <p className="record-subtitle">{record.item.summary}</p>}<Facts values={[[ 'Status',record.item.status ],[ 'Season',record.item.season ],[ 'Flight record',record.item.flights ]]} /><div className="record-prose"><p>{record.item.description || 'More rocket details will be added here.'}</p></div></>}
    {record.kind === 'event' && <><p className="eyebrow">Field calendar / {record.item.id}</p><h2 id="record-title">{record.item.name}</h2><p className="record-subtitle">{record.item.summary}</p><Facts values={[[ 'Date',formatDate(record.item.start,{ weekday:'short',day:'numeric',month:'long',year:'numeric' }) ],[ 'Time',`${formatDate(record.item.start,{hour:'2-digit',minute:'2-digit'})}–${formatDate(record.item.end,{hour:'2-digit',minute:'2-digit'})} UTC` ],[ 'Place',record.item.location ],[ 'Session',record.item.kind ]]} /><div className="record-prose"><p>{record.item.details}</p></div>{isUpcoming(record.item) ? <div className="event-actions"><button type="button" className="button button-dark" onClick={() => { calendarFile(record.item); setDownloaded(true); }}>Add to calendar <span aria-hidden="true">↓</span></button><a href="/support/" className="text-link" onClick={onClose}>Contact team <Arrow /></a>{downloaded && <p className="inline-notice" role="status">Calendar file ready. Open the .ics file in your calendar.</p>}</div> : <span className="status-label">Archived event</span>}</>}
  </div></Modal>;
}
