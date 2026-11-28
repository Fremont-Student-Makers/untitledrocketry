// Site-facing data facade. Customize records in src/content/* instead.
// Components import from this file so their imports stay stable.
export * from './types';
export * from './content/site';
export * from './content/members';
export * from './content/projects';
export * from './content/rockets';
export * from './content/events';
export * from './content/notes';

import type { ClubEvent } from './types';

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(date));

export const isUpcoming = (event: ClubEvent) => new Date(event.end).getTime() >= Date.now();
export const initials = (name: string) =>
  name.split(' ').map(word => word[0]).join('').slice(0, 2);
