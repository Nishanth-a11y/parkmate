import { ParkingLocation } from '../types/parking';

const envDomains = import.meta.env.VITE_COLLEGE_EMAIL_DOMAINS as string | undefined;
const envRate = import.meta.env.VITE_VISITOR_HOURLY_RATE as string | undefined;

export const APP_CONFIG = {
  appName: (import.meta.env.VITE_APP_NAME as string | undefined) || 'ParkMate',
  allowedCollegeDomains: envDomains
    ? envDomains
        .split(',')
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean)
    : ['college.edu', 'psgitech.ac.in', 'edu.in'],
  visitorHourlyRate: envRate && !Number.isNaN(Number(envRate)) ? Number(envRate) : 5,
  currencySymbol: '₹',
  parkingLocations: [
    {
      id: 'main-parking',
      name: 'College Main Parking',
      shortCode: 'M',
      subtitle: 'Near Main Gate & Admin Block',
      totalSlots: 12,
      baseOccupiedSlots: ['M-02', 'M-05', 'M-09'],
      baseReservedSlots: ['M-07'],
    },
    {
      id: 'block-a',
      name: 'College Block A',
      shortCode: 'A',
      subtitle: 'Engineering & Labs Wing',
      totalSlots: 10,
      baseOccupiedSlots: ['A-01', 'A-04'],
      baseReservedSlots: ['A-08'],
    },
    {
      id: 'block-b',
      name: 'College Block B',
      shortCode: 'B',
      subtitle: 'Library & Auditorium Zone',
      totalSlots: 10,
      baseOccupiedSlots: ['B-03', 'B-06'],
      baseReservedSlots: ['B-10'],
    },
    {
      id: 'visitor-parking',
      name: 'Visitor Parking',
      shortCode: 'V',
      subtitle: 'Guest Bay (₹5/hr for Visitors)',
      totalSlots: 8,
      baseOccupiedSlots: ['V-02'],
      baseReservedSlots: ['V-05'],
    },
  ] as ParkingLocation[],
};

export function generateSlotNumbers(location: ParkingLocation): string[] {
  return Array.from({ length: location.totalSlots }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    return `${location.shortCode}-${num}`;
  });
}
