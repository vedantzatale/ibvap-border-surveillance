import type { AuditLogEntry, Incident, LedgerBlock } from '@/types'
import { useLedgerStore } from '@/store/ledgerStore'

/**
 * Abstraction over the tamper-evident evidence ledger. Demo implementation
 * chains real SHA-256 block hashes in-memory; production would implement
 * this same interface against a Hyperledger Fabric chaincode.
 */
export interface EvidenceLedgerService {
  commitEvidence(incident: Incident, eventSummary: string): Promise<LedgerBlock>
  verifyEvidence(blockNumber: number): Promise<{ match: boolean; recomputedHash: string; ledgerHash: string }>
  getAuditTrail(): AuditLogEntry[]
}

export class MockHyperledgerService implements EvidenceLedgerService {
  async commitEvidence(incident: Incident, eventSummary: string): Promise<LedgerBlock> {
    return useLedgerStore.getState().commitEvidence(incident.id, eventSummary)
  }
  async verifyEvidence(blockNumber: number) {
    return useLedgerStore.getState().verifyBlock(blockNumber)
  }
  getAuditTrail(): AuditLogEntry[] {
    return useLedgerStore.getState().auditLog
  }
}

export const evidenceLedgerService: EvidenceLedgerService = new MockHyperledgerService()
