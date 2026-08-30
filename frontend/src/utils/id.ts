let dailyCounter = 471 // start mid-stream so the demo doesn't open at #00001
let eventCounter = 8842
let txCounter = 0

function pad(n: number, width: number): string {
  return n.toString().padStart(width, '0')
}

function todayStamp(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`
}

export function generateIncidentId(): string {
  dailyCounter += 1
  return `IBVAP-${todayStamp()}-${pad(dailyCounter, 5)}`
}

export function generateEventId(): string {
  eventCounter += 1
  return `EVT-${pad(eventCounter, 6)}`
}

const HEX = '0123456789ABCDEF'

export function generateTxId(): string {
  txCounter += 1
  let suffix = ''
  for (let i = 0; i < 8; i++) suffix += HEX[Math.floor(Math.random() * 16)]
  return `TX-${suffix}`
}

export function generateTrackId(): string {
  return `T-${Math.floor(100 + Math.random() * 899)}`
}
