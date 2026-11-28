// Shared shapes for the site's records. Edit the data, not these interfaces,
// when you're updating people, projects, vehicles, or events.

export type Page = 'home' | 'team' | 'projects' | 'rockets' | 'events' | 'support';

export interface Member {
  id: string;
  name: string;
  role?: string;
  /** Controls which roster the member appears in. Use exactly 'Current' or 'Alumni'. */
  group: 'Current' | 'Alumni';
  /** Use a name from the subteams list, or an appropriate past subteam. */
  subteam: string;
  /** Free text shown in the member record, e.g. '2024 — now'. */
  service?: string;
  focus?: string;
  bio?: string;
}

export interface Project {
  id: string;
  name: string;
  /** Controls the workbench filters. Use exactly 'In progress' or 'Complete'. */
  status: 'In progress' | 'Complete';
  summary?: string;
  discipline?: string;
  season?: string;
  lead?: string;
  description?: string;
  note?: string;
}

export interface Vehicle {
  id: string;
  name: string;
  /** Controls the archive filters. Use exactly 'Current' or 'Retired'. */
  status: 'Current' | 'Retired';
  summary?: string;
  season?: string;
  flights?: string;
  description?: string;
}

export interface ClubEvent {
  id: string;
  name: string;
  /** ISO date with an explicit timezone, e.g. '2026-11-28T14:00:00Z'. */
  start: string;
  end: string;
  location: string;
  kind: string;
  summary: string;
  details: string;
}

export interface LogEntry {
  id: string;
  date: string;
  title: string;
  paragraphs: string[];
}
