import type { BOP, Sector } from '@/types'

// Fictional border sectors for demo purposes only — these do not represent
// real military locations, coordinates, or unit dispositions.
export const SECTORS: Sector[] = [
  { id: 'Sector-04', name: 'Sector-04 — Northern Ridge', bops: ['BOP Charlie', 'BOP Delta'], x: 66, y: 14 },
  { id: 'Sector-07', name: 'Sector-07 — Central Plains', bops: ['BOP Alpha', 'BOP Bravo'], x: 60, y: 40 },
  { id: 'Sector-09', name: 'Sector-09 — Riverine Belt', bops: ['BOP Echo', 'BOP Foxtrot'], x: 68, y: 66 },
  { id: 'Sector-12', name: 'Sector-12 — Southern Marsh', bops: ['BOP Golf', 'BOP Hotel'], x: 56, y: 88 },
]

export const BOPS: BOP[] = [
  { id: 'bop-alpha', name: 'BOP Alpha', sector: 'Sector-07', x: 57, y: 36, personnelStrength: 62 },
  { id: 'bop-bravo', name: 'BOP Bravo', sector: 'Sector-07', x: 64, y: 46, personnelStrength: 48 },
  { id: 'bop-charlie', name: 'BOP Charlie', sector: 'Sector-04', x: 62, y: 10, personnelStrength: 55 },
  { id: 'bop-delta', name: 'BOP Delta', sector: 'Sector-04', x: 71, y: 19, personnelStrength: 39 },
  { id: 'bop-echo', name: 'BOP Echo', sector: 'Sector-09', x: 64, y: 61, personnelStrength: 44 },
  { id: 'bop-foxtrot', name: 'BOP Foxtrot', sector: 'Sector-09', x: 73, y: 71, personnelStrength: 51 },
  { id: 'bop-golf', name: 'BOP Golf', sector: 'Sector-12', x: 52, y: 83, personnelStrength: 36 },
  { id: 'bop-hotel', name: 'BOP Hotel', sector: 'Sector-12', x: 61, y: 93, personnelStrength: 41 },
]

/** Approximate border line the command map draws as a reference, north to south. */
export const BORDER_LINE: { x: number; y: number }[] = [
  { x: 64, y: 2 },
  { x: 60, y: 12 },
  { x: 66, y: 22 },
  { x: 58, y: 34 },
  { x: 63, y: 44 },
  { x: 57, y: 54 },
  { x: 65, y: 64 },
  { x: 60, y: 76 },
  { x: 55, y: 86 },
  { x: 58, y: 98 },
]

export const CHECK_POSTS: { id: string; name: string; x: number; y: number }[] = [
  { id: 'cp-12', name: 'Check Post-12', x: 66, y: 30 },
  { id: 'cp-05', name: 'Check Post-05', x: 70, y: 58 },
]

export const BORDER_ROADS: { id: string; label: string; points: { x: number; y: number }[] }[] = [
  { id: 'road-03', label: 'Border Road-03', points: [{ x: 40, y: 5 }, { x: 48, y: 30 }, { x: 46, y: 55 }, { x: 42, y: 80 }, { x: 45, y: 98 }] },
]
