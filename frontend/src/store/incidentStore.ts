import { create } from 'zustand'
import type { Incident, QRTUnit } from '@/types'
import { useAlertStore } from './alertStore'
import { useLedgerStore } from './ledgerStore'
import { useToastStore } from './toastStore'
import { evidenceLedgerService } from '@/services/evidenceLedgerService'
import { randomFloat, randomInt, pick } from '@/utils/random'

const QRT_POOL = ['QRT-01', 'QRT-02', 'QRT-03', 'QRT-04']

interface IncidentState {
  incidents: Incident[]
  addIncident: (incident: Incident) => void
  getById: (id: string) => Incident | undefined
  verifyThreat: (id: string) => void
  markFalsePositive: (id: string) => void
  escalate: (id: string) => void
  dispatchQRT: (id: string) => void
  qrtAcknowledge: (id: string) => void
  qrtArrived: (id: string) => void
  resolveIncident: (id: string) => Promise<void>
}

function pushAudit(actor: string, action: string, target: string, detail: string) {
  useLedgerStore.getState().addAuditEntry({ actor, action, target, detail })
}

export const useIncidentStore = create<IncidentState>((set, get) => ({
  incidents: [],
  addIncident: (incident) => set((s) => ({ incidents: [incident, ...s.incidents] })),
  getById: (id) => get().incidents.find((i) => i.id === id),
  verifyThreat: (id) => {
    set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? { ...i, status: 'VERIFIED' } : i)) }))
    useAlertStore.getState().setStatus(id, 'VERIFIED')
    pushAudit('Command Operator', 'INCIDENT_VERIFIED', id, 'Threat verified by operator after AI + evidence review.')
    useToastStore.getState().push({ kind: 'success', title: 'Threat verified', message: `${id} marked VERIFIED` })
  },
  markFalsePositive: (id) => {
    set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? { ...i, status: 'FALSE_POSITIVE', falsePositive: true } : i)) }))
    useAlertStore.getState().setStatus(id, 'FALSE_POSITIVE')
    pushAudit('Command Operator', 'MARKED_FALSE_POSITIVE', id, 'Alert dismissed as false positive.')
    useToastStore.getState().push({ kind: 'info', title: 'Marked false positive', message: `${id} closed, no threat confirmed` })
  },
  escalate: (id) => {
    set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? { ...i, status: 'ESCALATED' } : i)) }))
    useAlertStore.getState().setStatus(id, 'ESCALATED')
    pushAudit('Command Operator', 'INCIDENT_ESCALATED', id, 'Escalated to Sector Command for higher-authority action.')
    useToastStore.getState().push({ kind: 'high', title: 'Incident escalated', message: `${id} escalated to Sector Command` })
  },
  dispatchQRT: (id) => {
    const qrt: QRTUnit = {
      id: pick(QRT_POOL),
      distanceKm: randomFloat(1.1, 4.6, 1),
      etaSeconds: 0,
      status: 'EN_ROUTE',
      dispatchedAt: new Date().toISOString(),
    }
    qrt.etaSeconds = Math.round((qrt.distanceKm / 32) * 3600 + randomInt(-20, 20))
    set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? { ...i, status: 'QRT_DISPATCHED', qrt } : i)) }))
    pushAudit('System', 'QRT_DISPATCHED', id, `${qrt.id} dispatched, distance ${qrt.distanceKm}km.`)
    useToastStore.getState().push({ kind: 'info', title: `${qrt.id} dispatched`, message: `ETA to incident site` })
  },
  qrtAcknowledge: (id) => {
    set((s) => ({
      incidents: s.incidents.map((i) => (i.id === id && i.qrt ? { ...i, qrt: { ...i.qrt, acknowledgedAt: new Date().toISOString() } } : i)),
    }))
    pushAudit('Field Officer', 'QRT_ACKNOWLEDGED', id, 'Field unit acknowledged dispatch.')
  },
  qrtArrived: (id) => {
    set((s) => ({
      incidents: s.incidents.map((i) => (i.id === id && i.qrt ? { ...i, qrt: { ...i.qrt, status: 'ARRIVED', arrivedAt: new Date().toISOString() } } : i)),
    }))
    pushAudit('Field Officer', 'QRT_ARRIVED', id, 'Field unit arrived on site.')
    useToastStore.getState().push({ kind: 'info', title: 'QRT arrived on site', message: id })
  },
  resolveIncident: async (id) => {
    const incident = get().getById(id)
    if (!incident) return
    const resolvedAt = new Date().toISOString()
    const resolved: Incident = {
      ...incident,
      status: 'RESOLVED',
      resolvedAt,
      qrt: incident.qrt ? { ...incident.qrt, status: 'RESOLVED', resolvedAt } : incident.qrt,
    }
    set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? resolved : i)) }))
    useAlertStore.getState().setStatus(id, 'RESOLVED')
    pushAudit('Field Officer', 'INCIDENT_RESOLVED', id, 'Incident resolved and closed out in the field.')
    const block = await evidenceLedgerService.commitEvidence(resolved, `${resolved.threat} — ${resolved.sector}, ${resolved.cameraId}`)
    pushAudit('System', 'EVIDENCE_COMMITTED', id, `Evidence hash committed to ledger, block #${block.blockNumber}.`)
    useToastStore.getState().push({ kind: 'success', title: 'Incident resolved', message: `Evidence committed — block #${block.blockNumber}` })
  },
}))
