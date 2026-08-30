import type { WatchlistPerson, WatchlistVehicle } from '@/types'

// Fictional demo identities only — not associated with any real individuals.
export const WATCHLIST_PERSONS: WatchlistPerson[] = [
  { id: 'PID-011', name: 'Demo Subject 01', photoSeed: 'subject-01', threatLevel: 'HIGH', addedDate: '2026-06-12', status: 'ACTIVE', notes: 'Flagged in prior cross-border movement pattern, Sector-07.' },
  { id: 'PID-012', name: 'Demo Subject 02', photoSeed: 'subject-02', threatLevel: 'CRITICAL', addedDate: '2026-05-30', status: 'ACTIVE', notes: 'Multiple sightings near restricted corridor, Sector-09.' },
  { id: 'PID-013', name: 'Demo Subject 03', photoSeed: 'subject-03', threatLevel: 'MEDIUM', addedDate: '2026-07-02', status: 'ACTIVE', notes: 'Under observation — unconfirmed identity match history.' },
  { id: 'PID-014', name: 'Demo Subject 04', photoSeed: 'subject-04', threatLevel: 'HIGH', addedDate: '2026-04-18', status: 'ACTIVE', notes: 'Associated with vehicle VEH-023 in prior incident.' },
  { id: 'PID-015', name: 'Demo Subject 05', photoSeed: 'subject-05', threatLevel: 'LOW', addedDate: '2026-07-21', status: 'INACTIVE', notes: 'Case closed — cleared after field verification.' },
]

export const WATCHLIST_VEHICLES: WatchlistVehicle[] = [
  { id: 'VEH-021', plate: 'PB-11-AK-4471', vehicleType: 'Pickup Truck', threatLevel: 'HIGH', addedDate: '2026-06-02', status: 'ACTIVE', notes: 'Reported in two prior ANPR flags near Sector-07.' },
  { id: 'VEH-022', plate: 'RJ-24-BT-9021', vehicleType: 'SUV', threatLevel: 'MEDIUM', addedDate: '2026-06-19', status: 'ACTIVE', notes: 'Registered owner untraceable at declared address.' },
  { id: 'VEH-023', plate: 'JK-02-CX-1187', vehicleType: 'Sedan', threatLevel: 'CRITICAL', addedDate: '2026-05-11', status: 'ACTIVE', notes: 'Linked to Demo Subject 04 — priority intercept.' },
  { id: 'VEH-024', plate: 'HP-09-DN-5560', vehicleType: 'Motorcycle', threatLevel: 'LOW', addedDate: '2026-07-14', status: 'ACTIVE', notes: 'Frequent local crossing — routine monitoring only.' },
]
