import { listAuditEntries } from '@/lib/fs-utils'
import { AuditEntryCard } from '@/components/audit-entry'
import { ClipboardList } from 'lucide-react'

export default function AuditLogPage() {
  const entries = listAuditEntries()

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Audit Log</h1>
          <p className="text-xs text-slate-500">{entries.length} sessions recorded</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <ClipboardList className="h-8 w-8 mx-auto mb-2" strokeWidth={1} />
          <p className="text-sm">No audit log entries found.</p>
        </div>
      ) : (
        <div>
          {entries.map(entry => (
            <AuditEntryCard key={entry.filename} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}
