import type { User } from '@/types'

export interface DemoAccount extends User {
  password: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'usr-op-01',
    operatorId: 'OP-1042',
    password: 'ibvap2026',
    name: 'A. Sharma',
    role: 'command_operator',
    rank: 'Command Operator',
    postedAt: 'Command Center — Sector-07',
    avatarColor: '#22d3ee',
  },
  {
    id: 'usr-admin-01',
    operatorId: 'ADM-0110',
    password: 'ibvap2026',
    name: 'R. Verma',
    role: 'system_admin',
    rank: 'System Administrator',
    postedAt: 'IBVAP HQ — NIC',
    avatarColor: '#fbbf24',
  },
  {
    id: 'usr-field-01',
    operatorId: 'FO-2207',
    password: 'ibvap2026',
    name: 'K. Menon',
    role: 'field_officer',
    rank: 'Field Officer, QRT-03',
    postedAt: 'BOP Alpha — Sector-07',
    avatarColor: '#22c55e',
  },
]
