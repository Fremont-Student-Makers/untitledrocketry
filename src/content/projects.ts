import type { Project } from '../types';

// Add a project by copying a record. Status controls the filter and must be
// 'In progress' or 'Complete'. Lead, season, description, and note are optional.
export const projects: Project[] = [
  {
    id: 'arc',
    name: 'American Rocketry Challenge',
    status: 'In progress',
    summary: 'Multiple teams competing in the American Rocketry Challenge, carrying an egg payload to a target altitude and returning withing a target time window.',
  },
  {
    id: 'high-power-certification',
    name: 'High Power Certification',
    status: 'In progress',
    summary: 'Working toward high-power certification.',
  },
  {
    id: 'h-135-challenge',
    name: 'H-135 Challenge',
    status: 'In progress',
    summary: 'Our team project for the H-135 Challenge.',
  },
];
