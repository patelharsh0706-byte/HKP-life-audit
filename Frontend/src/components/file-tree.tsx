'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  File,
  FileBadge,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DirEntry } from '@/types'

type ApiBase = '/api/kb' | '/api/data'
type PageBase = '/knowledge-base' | '/synthetic-data'

function FileIcon({ ext }: { ext: string | null }) {
  if (ext === '.md') return <FileText className="h-3.5 w-3.5 shrink-0 text-blue-400" />
  if (ext === '.yaml' || ext === '.yml') return <FileCode className="h-3.5 w-3.5 shrink-0 text-amber-400" />
  if (ext === '.pdf') return <FileBadge className="h-3.5 w-3.5 shrink-0 text-red-400" />
  return <File className="h-3.5 w-3.5 shrink-0 text-slate-400" />
}

interface NodeProps {
  entry: DirEntry
  apiBase: ApiBase
  pageBase: PageBase
  selectedPath: string
  depth: number
}

function FolderNode({ entry, apiBase, pageBase, selectedPath, depth }: NodeProps) {
  const [open, setOpen] = useState(depth === 0)
  const [children, setChildren] = useState<DirEntry[] | null>(null)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    if (!open && children === null) {
      setLoading(true)
      try {
        const res = await fetch(`${apiBase}?path=${encodeURIComponent(entry.path)}`)
        const data = await res.json()
        setChildren(data.entries ?? [])
      } finally {
        setLoading(false)
      }
    }
    setOpen(o => !o)
  }

  return (
    <div>
      <button
        onClick={toggle}
        disabled={loading}
        className="flex items-center gap-1.5 w-full rounded px-1 py-1 text-xs text-slate-600 hover:bg-slate-100 transition-colors"
        style={{ paddingLeft: `${0.25 + depth * 1}rem` }}
      >
        {open ? (
          <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
        ) : (
          <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
        )}
        {open ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-400" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0 text-amber-400" />
        )}
        <span className="truncate">{entry.name}</span>
        {loading && <span className="ml-auto text-[10px] text-slate-400">...</span>}
      </button>
      {open && children && (
        <div>
          {children.map(child =>
            child.type === 'dir' ? (
              <FolderNode key={child.path} entry={child} apiBase={apiBase} pageBase={pageBase} selectedPath={selectedPath} depth={depth + 1} />
            ) : (
              <FileNode key={child.path} entry={child} apiBase={apiBase} pageBase={pageBase} selectedPath={selectedPath} depth={depth + 1} />
            )
          )}
        </div>
      )}
    </div>
  )
}

function FileNode({ entry, pageBase, selectedPath, depth }: NodeProps) {
  const href = `${pageBase}/${entry.path}`
  const isSelected = selectedPath === href

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-1.5 rounded px-1 py-1 text-xs transition-colors',
        isSelected
          ? 'bg-slate-200 text-slate-900 font-medium'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
      )}
      style={{ paddingLeft: `${0.25 + depth * 1 + 0.75}rem` }}
    >
      <FileIcon ext={entry.ext} />
      <span className="truncate">{entry.name}</span>
    </Link>
  )
}

interface Props {
  entries: DirEntry[]
  apiBase: ApiBase
  pageBase: PageBase
  selectedPath: string
}

export function FileTree({ entries, apiBase, pageBase, selectedPath }: Props) {
  return (
    <div className="flex flex-col gap-0.5">
      {entries.map(entry =>
        entry.type === 'dir' ? (
          <FolderNode key={entry.path} entry={entry} apiBase={apiBase} pageBase={pageBase} selectedPath={selectedPath} depth={0} />
        ) : (
          <FileNode key={entry.path} entry={entry} apiBase={apiBase} pageBase={pageBase} selectedPath={selectedPath} depth={0} />
        )
      )}
    </div>
  )
}
