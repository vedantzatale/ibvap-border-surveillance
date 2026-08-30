export function randomInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1))
}

export function randomFloat(min: number, max: number, decimals = 2): number {
  const v = min + Math.random() * (max - min)
  return Number(v.toFixed(decimals))
}

export function pick<T>(arr: readonly T[]): T {
  return arr[randomInt(0, arr.length - 1)]
}

export function weightedPick<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][]
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let r = Math.random() * total
  for (const [key, w] of entries) {
    r -= w
    if (r <= 0) return key
  }
  return entries[entries.length - 1][0]
}

const PLATE_STATES = ['PB', 'RJ', 'GJ', 'JK', 'HP', 'UK']
export function randomPlate(): string {
  const state = pick(PLATE_STATES)
  const rto = randomInt(1, 42).toString().padStart(2, '0')
  const letters = Array.from({ length: 2 }, () => String.fromCharCode(65 + randomInt(0, 25))).join('')
  const num = randomInt(1000, 9999)
  return `${state}-${rto}-${letters}-${num}`
}

export const DEMO_SUBJECT_NAMES = [
  'Demo Subject 01',
  'Demo Subject 02',
  'Demo Subject 03',
  'Demo Subject 04',
  'Demo Subject 05',
  'Demo Subject 06',
]
