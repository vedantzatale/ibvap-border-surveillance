import { useState } from 'react'
import { ShieldCheck, Link2, CheckCircle2, Loader2, Info } from 'lucide-react'
import { useLedgerStore } from '@/store/ledgerStore'
import { evidenceLedgerService } from '@/services/evidenceLedgerService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { truncateHash } from '@/utils/hashing'
import { formatTimeOnly, formatDate } from '@/utils/time'

export default function EvidenceAuditPage() {
  const blocks = useLedgerStore((s) => s.blocks)
  const auditLog = useLedgerStore((s) => s.auditLog)
  const [verifying, setVerifying] = useState<number | null>(null)
  const [result, setResult] = useState<{ blockNumber: number; match: boolean; recomputedHash: string; ledgerHash: string } | null>(null)

  async function handleVerify(blockNumber: number) {
    setVerifying(blockNumber)
    setResult(null)
    const r = await evidenceLedgerService.verifyEvidence(blockNumber)
    await new Promise((res) => setTimeout(res, 500)) // let the verification feel deliberate on stage
    setResult({ blockNumber, ...r })
    setVerifying(null)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-sm font-bold uppercase tracking-widest text-ink-200">Evidence Audit — Blockchain Ledger</h1>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-500">
            <Info size={12} /> DEMO MODE — this page runs a simulated permissioned ledger. Block hashes are genuinely computed
            (SHA-256, chained) in the browser; production would commit the same payload to Hyperledger Fabric.
          </p>
        </div>
      </div>

      {result && (
        <div className={`rounded-lg border p-4 ${result.match ? 'border-status-secure/40 bg-status-secure/[0.07]' : 'border-status-critical/40 bg-status-critical/[0.07]'}`}>
          <div className="flex items-center gap-2 text-sm font-bold">
            {result.match ? <CheckCircle2 size={16} className="text-status-secure" /> : <ShieldCheck size={16} className="text-status-critical" />}
            <span className={result.match ? 'text-status-secure' : 'text-status-critical'}>
              {result.match ? 'Evidence Integrity Verified' : 'Hash Mismatch Detected'}
            </span>
            <span className="ml-auto font-mono text-[11px] text-ink-500">Block #{result.blockNumber}</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 font-mono text-[11px] sm:grid-cols-2">
            <div>
              <div className="text-ink-500">Original Event Hash</div>
              <div className="text-ink-200">{result.recomputedHash}</div>
            </div>
            <div>
              <div className="text-ink-500">Ledger Hash</div>
              <div className="text-ink-200">{result.ledgerHash}</div>
            </div>
          </div>
          <div className="mt-2 text-[11px] font-bold uppercase tracking-widest text-ink-300">
            {result.match ? 'Match Confirmed' : 'Mismatch — escalate to admin'}
          </div>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Ledger Blocks ({blocks.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 max-h-[420px] overflow-y-auto">
          {[...blocks].reverse().map((b) => (
            <div key={b.blockNumber} className="rounded-md border border-line-800 bg-base-900 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[12px]">
                  <Link2 size={12} className="text-brand-cyan" />
                  <span className="font-bold text-ink-100">BLOCK #{b.blockNumber}</span>
                  <span className="text-ink-600">·</span>
                  <span className="text-ink-400">{b.txId}</span>
                </div>
                <Badge variant="secure">{b.status}</Badge>
              </div>
              <div className="mt-1.5 text-[11.5px] text-ink-300">{b.eventSummary}</div>
              <div className="mt-1 font-mono text-[10.5px] text-ink-500">
                Event: <span className="text-ink-400">{b.incidentId}</span> · {formatDate(new Date(b.timestamp))} {formatTimeOnly(b.timestamp)}
              </div>
              <div className="mt-1.5 font-mono text-[10.5px] text-ink-600">SHA-256: {truncateHash(b.hash)}</div>
              <div className="mt-2">
                <Button size="sm" variant="outline" disabled={verifying === b.blockNumber} onClick={() => handleVerify(b.blockNumber)}>
                  {verifying === b.blockNumber ? <Loader2 size={12} className="animate-spin" /> : <ShieldCheck size={12} />}
                  Verify Hash
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Audit Log ({auditLog.length})</CardTitle></CardHeader>
        <CardContent className="max-h-72 overflow-y-auto p-0">
          <table className="w-full text-left text-[11.5px]">
            <thead className="sticky top-0 bg-base-900 text-[10px] uppercase tracking-widest text-ink-500">
              <tr><th className="px-3 py-2">Time</th><th className="px-3 py-2">Actor</th><th className="px-3 py-2">Action</th><th className="px-3 py-2">Target</th><th className="px-3 py-2">Detail</th></tr>
            </thead>
            <tbody className="divide-y divide-line-800">
              {auditLog.map((a) => (
                <tr key={a.id}>
                  <td className="px-3 py-2 font-mono text-ink-500">{formatTimeOnly(a.timestamp)}</td>
                  <td className="px-3 py-2 text-ink-300">{a.actor}</td>
                  <td className="px-3 py-2 font-mono text-brand-cyan">{a.action}</td>
                  <td className="px-3 py-2 font-mono text-ink-400">{a.target}</td>
                  <td className="px-3 py-2 text-ink-400">{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
