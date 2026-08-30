import type { AuditLogEntry, LedgerBlock } from '@/types'

// Historical ledger entries shown on first load so the Evidence Audit page
// doesn't look empty before the operator resolves a live demo incident.
// Hashes here are illustrative (not recomputable) — new blocks created
// during the demo are genuinely hashed via WebCrypto in evidenceLedgerService.
export const SEED_LEDGER_BLOCKS: LedgerBlock[] = [
  {
    blockNumber: 1838,
    txId: 'TX-3A9F1C22',
    incidentId: 'IBVAP-2026-08-29-00463',
    eventSummary: 'Watchlist plate match — VEH-023, Sector-09',
    hash: '7e2c9a1f5d3b8046c9e1a2f7b6d4c3e8f1a9b7c5d3e2f1a0b9c8d7e6f5a4b3c2',
    prevHash: '4b1a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1908f7e6d5c4b3a2f1e0d9c8',
    timestamp: '2026-08-29T18:22:41.000Z',
    status: 'VERIFIED ON LEDGER',
  },
  {
    blockNumber: 1839,
    txId: 'TX-91BC4E07',
    incidentId: 'IBVAP-2026-08-29-00465',
    eventSummary: 'Virtual fence breach — Sector-04, CAM-01',
    hash: '3f8e2d1c9b7a6f5e4d3c2b1a0f9e8d7c6b5a4938271605f4e3d2c1b0a9f8e7d',
    prevHash: '7e2c9a1f5d3b8046c9e1a2f7b6d4c3e8f1a9b7c5d3e2f1a0b9c8d7e6f5a4b3c2',
    timestamp: '2026-08-29T21:05:12.000Z',
    status: 'VERIFIED ON LEDGER',
  },
  {
    blockNumber: 1840,
    txId: 'TX-2D7A5F91',
    incidentId: 'IBVAP-2026-08-30-00459',
    eventSummary: 'Suspicious group movement — Sector-09, CAM-13',
    hash: '9c1b3a5d7e9f0a2c4b6d8e0f1a3c5e7d9b1a3c5e7f9b0d2c4e6a8f0b2d4c6e8a',
    prevHash: '3f8e2d1c9b7a6f5e4d3c2b1a0f9e8d7c6b5a4938271605f4e3d2c1b0a9f8e7d',
    timestamp: '2026-08-30T05:41:03.000Z',
    status: 'VERIFIED ON LEDGER',
  },
  {
    blockNumber: 1841,
    txId: 'TX-6B4D8E13',
    incidentId: 'IBVAP-2026-08-30-00466',
    eventSummary: 'Watchlist face match — Sector-07, CAM-08',
    hash: '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f80',
    prevHash: '9c1b3a5d7e9f0a2c4b6d8e0f1a3c5e7d9b1a3c5e7f9b0d2c4e6a8f0b2d4c6e8a',
    timestamp: '2026-08-30T09:14:57.000Z',
    status: 'VERIFIED ON LEDGER',
  },
]

export const SEED_AUDIT_LOG: AuditLogEntry[] = [
  { id: 'aud-001', timestamp: '2026-08-30T09:15:02.000Z', actor: 'A. Sharma (OP-1042)', action: 'INCIDENT_VERIFIED', target: 'IBVAP-2026-08-30-00466', detail: 'Threat verified after FRS watchlist confirmation.' },
  { id: 'aud-002', timestamp: '2026-08-30T09:16:40.000Z', actor: 'System', action: 'QRT_DISPATCHED', target: 'IBVAP-2026-08-30-00466', detail: 'QRT-02 dispatched, ETA 05:10.' },
  { id: 'aud-003', timestamp: '2026-08-30T09:24:18.000Z', actor: 'K. Menon (FO-2207)', action: 'INCIDENT_RESOLVED', target: 'IBVAP-2026-08-30-00466', detail: 'Subject intercepted and handed over to BOP Alpha post.' },
  { id: 'aud-004', timestamp: '2026-08-30T05:41:10.000Z', actor: 'System', action: 'EVIDENCE_COMMITTED', target: 'IBVAP-2026-08-30-00459', detail: 'Evidence hash committed to ledger, block #1840.' },
  { id: 'aud-005', timestamp: '2026-08-29T21:06:02.000Z', actor: 'R. Verma (ADM-0110)', action: 'CAMERA_CONFIG_UPDATED', target: 'CAM-01', detail: 'AI detection sensitivity adjusted for Sector-04 fenceline.' },
]
