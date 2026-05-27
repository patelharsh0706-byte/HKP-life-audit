import { ALLOWED_BASES, listDirectory } from '@/lib/fs-utils'
import { BookOpen } from 'lucide-react'
import Link from 'next/link'
import { Folder } from 'lucide-react'

export default function KnowledgeBasePage() {
  const entries = listDirectory(ALLOWED_BASES.kb)
  const dirs = entries.filter(e => e.type === 'dir')

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Knowledge Base</h1>
          <p className="text-xs text-slate-500">Curated frameworks and insights</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl">
        {dirs.map(dir => (
          <Link
            key={dir.name}
            href={`/knowledge-base/${dir.name}`}
            className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 hover:shadow-sm transition-all"
          >
            <Folder className="h-5 w-5 text-amber-400 shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-medium text-slate-800 capitalize">
                {dir.name.replace(/-/g, ' ')}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
