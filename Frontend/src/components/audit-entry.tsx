'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Bot } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MarkdownViewer } from './markdown-viewer'
import type { AuditEntry } from '@/types'

interface Props {
  entry: AuditEntry
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts.replace('_', 'T').replace(/(\d{4}-\d{2}-\d{2})T(\d{6})/, '$1T$2'))
    if (isNaN(d.getTime())) return ts
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ts
  }
}

export function AuditEntryCard({ entry }: Props) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="flex gap-4">
      {/* Timeline */}
      <div className="flex flex-col items-center">
        <div className="h-3 w-3 rounded-full bg-slate-300 border-2 border-white ring-2 ring-slate-200 shrink-0 mt-1" />
        <div className="flex-1 w-px bg-slate-200 mt-1" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          {/* Header */}
          <button
            onClick={() => setExpanded(e => !e)}
            className="w-full flex items-start gap-3 p-4 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs text-slate-400">{formatTimestamp(entry.timestamp)}</span>
                {entry.primary_agent && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 flex items-center gap-1">
                    <Bot className="h-2.5 w-2.5" />
                    {entry.primary_agent}
                  </Badge>
                )}
              </div>
              {entry.query && (
                <p className="text-sm text-slate-700 italic line-clamp-2">
                  &ldquo;{entry.query}&rdquo;
                </p>
              )}
              {entry.domains_scanned.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {entry.domains_scanned.map(d => (
                    <span key={d} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 capitalize">
                      {d}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            )}
          </button>

          {/* Expanded body */}
          {expanded && entry.body && (
            <div className="border-t border-slate-100 p-4">
              <MarkdownViewer content={entry.body} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
