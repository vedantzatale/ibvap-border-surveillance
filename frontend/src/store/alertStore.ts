import { create } from 'zustand'
import type { Alert, AlertStatus } from '@/types'

interface AlertState {
  alerts: Alert[]
  addAlert: (alert: Alert) => void
  setStatus: (id: string, status: AlertStatus) => void
  linkIncident: (alertId: string, incidentId: string) => void
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  addAlert: (alert) => set((s) => ({ alerts: [alert, ...s.alerts].slice(0, 200) })),
  setStatus: (id, status) => set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, status } : a)) })),
  linkIncident: (alertId, incidentId) =>
    set((s) => ({ alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, incidentId } : a)) })),
}))
