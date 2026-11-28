import type { Vehicle } from '../types';

// Add details when they are available. To archive a rocket, change its status
// to 'Retired'; the archive filters update automatically.
export const vehicles: Vehicle[] = [
  { id: 'kronos', name: 'Kronos', status: 'Current' },
  { id: 'scylla', name: 'Scylla', status: 'Current' },
  { id: 'astrea', name: 'Astrea', status: 'Current' },
  { id: 'archeon', name: 'Archeon', status: 'Current' },
];
