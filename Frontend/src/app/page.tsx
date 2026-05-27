import { getDomains } from '@/lib/vault'
import { listAuditEntries } from '@/lib/fs-utils'
import { DomainCard } from '@/components/domain-card'
import { LayoutDashboard } from 'lucide-react'

const ACTIVE_DOMAINS = new Set(['career', 'wealth', 'health', 'business'])
const REVIEW_DOMAINS = new Set(['education', 'taxes', 'legal', 'insurance'])

export default function DashboardPage() {
  const domains = getDomains()
  const auditEntries = listAuditEntries()

  const active = domains.filter(d => ACTIVE_DOMAINS.has(d.slug))
  const review = domains.filter(d => REVIEW_DOMAINS.has(d.slug))
  const upToDate = domains.filter(d => !ACTIVE_DOMAINS.has(d.slug) && !REVIEW_DOMAINS.has(d.slug))

  const columns = [
    { label: 'Active', domains: active, dotColor: 'bg-amber-400', count: active.length },
    { label: 'Review Needed', domains: review, dotColor: 'bg-blue-400', count: review.length },
    { label: 'Up to Date', domains: upToDate, dotColor: 'bg-emerald-400', count: upToDate.length },
  ]

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <LayoutDashboard className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Dashboard</h1>
          <p className="text-xs text-slate-500">
            16 Agents · {domains.length} Domains · {auditEntries.length} Audit Sessions
          </p>
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map(col => (
          <div key={col.label} className="min-w-[280px] flex-1">
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className={`h-2 w-2 rounded-full ${col.dotColor}`} />
              <span className="text-xs font-semibold text-slate-600">{col.label}</span>
              <span className="ml-auto text-xs text-slate-400 bg-slate-100 rounded-full px-1.5 py-0.5">
                {col.count}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {col.domains.map(domain => (
                <DomainCard key={domain.slug} domain={domain} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
