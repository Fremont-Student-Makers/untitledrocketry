import { useState } from 'react';
import { Arrow, SearchIcon } from './Graphics';
import { EmptyState, FilterGroup, PageIntro } from './Layout';
import { events, formatDate, initials, isUpcoming, members, projects, subteams, vehicles } from '../data';
import type { OpenRecord } from './RecordDialog';

export function TeamPage({ onOpen }: { onOpen: OpenRecord }) {
  const [group, setGroup] = useState('Current');
  const [query, setQuery] = useState('');
  const roster = members.filter(member => member.group === group);
  const filtered = roster.filter(member =>
    [member.name, member.role, member.focus, member.subteam].filter(Boolean).join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );

  return <div className="wrap collection-page">
    <PageIntro number="01" title="The team" description="The people and subteams behind Untitled Rocketry." />
    <section className="subteams-section" aria-labelledby="subteams-title">
      <div className="section-heading"><h2 className="eyebrow" id="subteams-title"><span className="section-dash" />Our subteams</h2></div>
      <ul className="subteams-list">{subteams.map((subteam, index) => <li key={subteam}><span className="subteam-number">{String(index + 1).padStart(2, '0')}</span><span>{subteam}</span></li>)}</ul>
    </section>
    <div className="roster-heading"><h2 className="eyebrow"><span className="section-dash" />Team roster</h2></div>
    <div className="collection-toolbar"><FilterGroup label="Member roster" options={['Current', 'Alumni'].map(label => ({ label, count: members.filter(member => member.group === label).length }))} value={group} onChange={setGroup} /><label className="search-field"><SearchIcon /><input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search members by name, role, or subteam" placeholder="Find a member..." /></label></div>
    <div className="list-caption"><span>Personnel / {group === 'Current' ? 'Current members' : 'Alumni'}</span><span aria-live="polite">{filtered.length} {filtered.length === 1 ? 'record' : 'records'}</span></div>
    {filtered.length > 0 && <div className="member-list"><div className="member-head" aria-hidden="true"><span /><span>Name</span><span>Subteam</span><span>Role</span><span>Service</span><span /></div>{filtered.map(member => <button type="button" className="member-row" key={member.id} onClick={() => onOpen({ kind: 'member', item: member })}><span className="member-initials">{initials(member.name)}</span><span className="member-name">{member.name}</span><span className="member-subteam">{member.subteam}</span><span className="member-role">{member.role}</span><span className="member-service">{member.service}</span><Arrow diagonal /></button>)}</div>}
    {!filtered.length && <EmptyState title={roster.length ? 'No matching members' : 'Roster update'} text={roster.length ? 'No members match your search. Try a different name, role, or subteam.' : `${group === 'Current' ? 'Current team members' : 'Alumni'} will be added here soon.`} action={query ? 'Clear search' : undefined} onAction={() => setQuery('')} />}
    <div className="collection-footnote"><span className="outline-square" /><p>Interested in joining? <a href="/support/">Get in touch <Arrow diagonal /></a></p></div>
  </div>;
}

function RecordRow({ number, title, description, status, onClick }: { number: number; title: string; description?: string; status: string; onClick: () => void }) {
  return <button type="button" className="record-row" onClick={onClick}>
    <span className="record-row-number">{String(number).padStart(2, '0')}</span>
    <span className="record-row-main"><span className="record-row-name">{title}</span>{description && <span className="record-row-description">{description}</span>}</span>
    <span className="record-row-status">{status}</span><Arrow diagonal />
  </button>;
}

export function ProjectsPage({ onOpen }: { onOpen: OpenRecord }) {
  const [filter, setFilter] = useState('All projects');
  const filtered = projects.filter(project => filter === 'All projects' || project.status === filter);
  return <div className="wrap collection-page">
    <PageIntro number="02" title="Projects" description="What we are working on, from certification to our next challenge." />
    <div className="collection-toolbar"><FilterGroup label="Project status" options={['All projects', 'In progress', 'Complete'].map(label => ({ label, count: projects.filter(project => label === 'All projects' || project.status === label).length }))} value={filter} onChange={setFilter} /><span className="section-code">PROJECT INDEX</span></div>
    {filtered.length > 0 ? <div className="records-list">{filtered.map((project, index) => <RecordRow key={project.id} number={index + 1} title={project.name} description={project.summary} status={project.status} onClick={() => onOpen({ kind: 'project', item: project })} />)}</div> : <EmptyState text="There are no projects in this category yet." action="View all projects" onAction={() => setFilter('All projects')} />}
  </div>;
}

export function RocketsPage({ onOpen }: { onOpen: OpenRecord }) {
  const [filter, setFilter] = useState('All vehicles');
  const filtered = vehicles.filter(vehicle => filter === 'All vehicles' || vehicle.status === filter);
  return <div className="wrap collection-page">
    <PageIntro number="03" title="Rocket archive" description="A home for the rockets we build, current and past." />
    <div className="collection-toolbar"><FilterGroup label="Vehicle collection" options={['All vehicles', 'Current', 'Retired'].map(label => ({ label, count: vehicles.filter(vehicle => label === 'All vehicles' || vehicle.status === label).length }))} value={filter} onChange={setFilter} /><span className="section-code">ROCKET INDEX</span></div>
    {filtered.length > 0 ? <div className="records-list">{filtered.map((vehicle, index) => <RecordRow key={vehicle.id} number={index + 1} title={vehicle.name} description={vehicle.summary} status={vehicle.status} onClick={() => onOpen({ kind: 'vehicle', item: vehicle })} />)}</div> : <EmptyState text="There are no rockets in this category yet." action="View all rockets" onAction={() => setFilter('All vehicles')} />}
  </div>;
}

export function EventsPage({ onOpen }: { onOpen: OpenRecord }) {
  const [filter, setFilter] = useState('Upcoming');
  const filtered = events.filter(event => isUpcoming(event) === (filter === 'Upcoming')).sort((a, b) => filter === 'Upcoming' ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start));
  return <div className="wrap collection-page"><PageIntro number="04" title="Field calendar" description="Workshops, project reviews, and days in the field." />
    <div className="collection-toolbar"><FilterGroup label="Event period" options={['Upcoming', 'Past'].map(label => ({ label, count: events.filter(event => isUpcoming(event) === (label === 'Upcoming')).length }))} value={filter} onChange={setFilter} /><span className="section-code">ALL TIMES / UTC</span></div>
    <div className="event-list">{filtered.map(event => <button type="button" key={event.id} className="event-row" onClick={() => onOpen({ kind: 'event', item: event })}><span className="event-date-block"><span>{formatDate(event.start, { month: 'short' })}</span><strong>{formatDate(event.start, { day: '2-digit' })}</strong><span>{formatDate(event.start, { year: 'numeric' })}</span></span><span className="event-text"><span className="eyebrow muted">{event.kind}</span><strong>{event.name}</strong><span>{event.summary}</span></span><span className="event-location">{event.location}<span>{formatDate(event.start, { hour: '2-digit', minute: '2-digit' })} UTC</span></span><Arrow diagonal /></button>)}</div>
    {!filtered.length && <EmptyState text="No dates have been added to this part of the calendar yet." action={filter === 'Upcoming' ? 'Browse past events' : 'View upcoming events'} onAction={() => setFilter(filter === 'Upcoming' ? 'Past' : 'Upcoming')} />}
    <div className="collection-footnote"><span className="outline-square" /><p>Have a question? <a href="/support/">Contact the team <Arrow diagonal /></a></p></div>
  </div>;
}