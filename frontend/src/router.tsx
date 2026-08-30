import { createHashRouter, Navigate } from 'react-router-dom'
import { CommandLayout } from '@/components/layout/CommandLayout'
import { FieldLayout } from '@/components/layout/FieldLayout'
import { RequireAuth } from '@/components/layout/RequireAuth'
import LoginPage from '@/pages/LoginPage'
import CommandDashboardPage from '@/pages/CommandDashboardPage'
import LiveSurveillancePage from '@/pages/LiveSurveillancePage'
import AlertCenterPage from '@/pages/AlertCenterPage'
import IncidentDetailPage from '@/pages/IncidentDetailPage'
import GisFencePage from '@/pages/GisFencePage'
import WatchlistPage from '@/pages/WatchlistPage'
import CameraManagementPage from '@/pages/CameraManagementPage'
import AnalyticsPage from '@/pages/AnalyticsPage'
import EvidenceAuditPage from '@/pages/EvidenceAuditPage'
import SystemHealthPage from '@/pages/SystemHealthPage'
import FieldOfficerPage from '@/pages/FieldOfficerPage'

export const router = createHashRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth roles={['command_operator', 'system_admin']} />,
    children: [
      {
        element: <CommandLayout />,
        children: [
          { path: '/dashboard', element: <CommandDashboardPage /> },
          { path: '/surveillance', element: <LiveSurveillancePage /> },
          { path: '/alerts', element: <AlertCenterPage /> },
          { path: '/incidents/:id', element: <IncidentDetailPage /> },
          { path: '/gis', element: <GisFencePage /> },
          { path: '/watchlist', element: <WatchlistPage /> },
          { path: '/evidence', element: <EvidenceAuditPage /> },
          { path: '/analytics', element: <AnalyticsPage /> },
          {
            element: <RequireAuth roles={['system_admin']} />,
            children: [
              { path: '/cameras', element: <CameraManagementPage /> },
              { path: '/health', element: <SystemHealthPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    element: <RequireAuth roles={['field_officer']} />,
    children: [
      {
        element: <FieldLayout />,
        children: [{ path: '/field', element: <FieldOfficerPage /> }],
      },
    ],
  },
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
