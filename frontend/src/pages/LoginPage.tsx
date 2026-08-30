import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Radio, ShieldCheck, Lock, User, ChevronRight } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { DEMO_ACCOUNTS } from '@/data/users'
import { Button } from '@/components/ui/Button'
import { Input, Label } from '@/components/ui/Input'
import { useNowClock } from '@/hooks/useNowClock'
import { formatClock, formatDate } from '@/utils/time'
import type { Role } from '@/types'

const ROLE_LABEL: Record<Role, string> = {
  command_operator: 'Command Operator',
  system_admin: 'System Administrator',
  field_officer: 'Field Officer',
}

const ROLE_ROUTE: Record<Role, string> = {
  command_operator: '/dashboard',
  system_admin: '/dashboard',
  field_officer: '/field',
}

export default function LoginPage() {
  const [operatorId, setOperatorId] = useState('')
  const [password, setPassword] = useState('')
  const login = useAuthStore((s) => s.login)
  const loginAsDemo = useAuthStore((s) => s.loginAsDemo)
  const error = useAuthStore((s) => s.error)
  const clearError = useAuthStore((s) => s.clearError)
  const navigate = useNavigate()
  const now = useNowClock()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const account = DEMO_ACCOUNTS.find((a) => a.operatorId.toLowerCase() === operatorId.trim().toLowerCase())
    if (login(operatorId, password)) {
      navigate(ROLE_ROUTE[account?.role ?? 'command_operator'])
    }
  }

  function handleDemoAccess(role: Role) {
    loginAsDemo(role)
    navigate(ROLE_ROUTE[role])
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-base-950 px-4">
      <div className="scan-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[900px] -translate-x-1/2 rounded-full bg-brand-teal/5 blur-3xl" />

      <div className="absolute right-6 top-6 text-right text-[11px] text-ink-500">
        <div className="font-mono-nums text-base font-bold text-ink-300">{formatClock(now)}</div>
        <div className="uppercase tracking-widest">{formatDate(now)}</div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-brand-teal/40 bg-brand-teal/10">
            <Radio size={26} className="text-brand-cyan" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-[0.15em] text-ink-100">IBVAP</h1>
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-ink-500">
            Intelligent Border Video Analytics Platform
          </p>
          <div className="mt-4 flex items-center gap-1.5 rounded-full border border-line-700 bg-base-900 px-3 py-1 text-[10px] uppercase tracking-widest text-ink-400">
            <Lock size={11} className="text-brand-teal" /> Secure Command Access
          </div>
        </div>

        <div className="rounded-lg border border-line-800 bg-base-850/80 p-6 shadow-2xl backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="operatorId">Operator ID</Label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <Input
                  id="operatorId"
                  placeholder="e.g. OP-1042"
                  className="pl-8"
                  value={operatorId}
                  onChange={(e) => {
                    setOperatorId(e.target.value)
                    clearError()
                  }}
                  autoComplete="off"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-8"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    clearError()
                  }}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-status-critical/40 bg-status-critical/10 px-3 py-2 text-[11.5px] text-red-300">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg">
              <ShieldCheck size={15} /> Authenticate
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-line-800" />
            <span className="text-[10px] uppercase tracking-widest text-ink-600">Demo Access</span>
            <div className="h-px flex-1 bg-line-800" />
          </div>

          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                onClick={() => handleDemoAccess(acc.role)}
                className="flex w-full items-center justify-between rounded-md border border-line-800 bg-base-900 px-3 py-2.5 text-left transition-colors hover:border-brand-teal/50 hover:bg-base-800"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-base-950"
                    style={{ backgroundColor: acc.avatarColor }}
                  >
                    {acc.name.slice(0, 1)}
                  </span>
                  <span>
                    <div className="text-[12px] font-semibold text-ink-100">{ROLE_LABEL[acc.role]}</div>
                    <div className="text-[10px] text-ink-500">{acc.operatorId} · {acc.name}</div>
                  </span>
                </div>
                <ChevronRight size={15} className="text-ink-600" />
              </button>
            ))}
          </div>
          <p className="mt-4 text-center text-[10px] text-ink-600">
            Demo credentials — password <span className="font-mono text-ink-500">ibvap2026</span> for all accounts.
          </p>
        </div>

        <p className="mt-5 text-center text-[10.5px] text-ink-600">
          DEMO MODE — AI inference, CCTV streams and ledger transactions are simulated.
        </p>
      </div>
    </div>
  )
}
