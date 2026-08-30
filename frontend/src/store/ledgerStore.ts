import { create } from 'zustand'
import type { AuditLogEntry, LedgerBlock } from '@/types'
import { SEED_AUDIT_LOG, SEED_LEDGER_BLOCKS } from '@/data/ledgerSeed'
import { generateTxId } from '@/utils/id'
import { sha256Hex } from '@/utils/hashing'

interface LedgerState {
  blocks: LedgerBlock[]
  auditLog: AuditLogEntry[]
  commitEvidence: (incidentId: string, eventSummary: string) => Promise<LedgerBlock>
  verifyBlock: (blockNumber: number) => Promise<{ match: boolean; recomputedHash: string; ledgerHash: string }>
  addAuditEntry: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void
}

/** Canonical content string a block's hash is derived from — same formula used to commit and to re-verify. */
function blockContent(incidentId: string, eventSummary: string, timestamp: string, prevHash: string, blockNumber: number): string {
  return `${incidentId}|${eventSummary}|${timestamp}|${prevHash}|${blockNumber}`
}

export const useLedgerStore = create<LedgerState>((set, get) => ({
  blocks: SEED_LEDGER_BLOCKS,
  auditLog: SEED_AUDIT_LOG,
  commitEvidence: async (incidentId, eventSummary) => {
    const prev = get().blocks[get().blocks.length - 1]
    const blockNumber = (prev?.blockNumber ?? 1837) + 1
    const timestamp = new Date().toISOString()
    const prevHash = prev?.hash ?? '0'.repeat(64)
    const hash = await sha256Hex(blockContent(incidentId, eventSummary, timestamp, prevHash, blockNumber))
    const block: LedgerBlock = { blockNumber, txId: generateTxId(), incidentId, eventSummary, hash, prevHash, timestamp, status: 'VERIFIED ON LEDGER' }
    set((s) => ({ blocks: [...s.blocks, block] }))
    return block
  },
  verifyBlock: async (blockNumber) => {
    const block = get().blocks.find((b) => b.blockNumber === blockNumber)
    if (!block) return { match: false, recomputedHash: '', ledgerHash: '' }
    const recomputedHash = await sha256Hex(blockContent(block.incidentId, block.eventSummary, block.timestamp, block.prevHash, block.blockNumber))
    return { match: recomputedHash === block.hash, recomputedHash, ledgerHash: block.hash }
  },
  addAuditEntry: (entry) =>
    set((s) => ({
      auditLog: [
        { ...entry, id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: new Date().toISOString() },
        ...s.auditLog,
      ],
    })),
}))

// Seed blocks ship with placeholder hashes; compute the real chain once at
// startup so "Verify Hash" genuinely matches for the historical entries too.
;(async () => {
  let prevHash = '0'.repeat(64)
  const computed: LedgerBlock[] = []
  for (const b of SEED_LEDGER_BLOCKS) {
    const hash = await sha256Hex(blockContent(b.incidentId, b.eventSummary, b.timestamp, prevHash, b.blockNumber))
    computed.push({ ...b, prevHash, hash })
    prevHash = hash
  }
  useLedgerStore.setState({ blocks: computed })
})()
