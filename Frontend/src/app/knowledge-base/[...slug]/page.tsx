import fs from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import { ALLOWED_BASES, listDirectory, readTextFile, resolveKbPath } from '@/lib/fs-utils'
import { FileTree } from '@/components/file-tree'
import { FileViewer } from '@/components/file-viewer'
import type { DirEntry } from '@/types'

interface Props {
  params: Promise<{ slug: string[] }>
}

export default async function KBSlugPage({ params }: Props) {
  const { slug } = await params
  const rawPath = slug.join('/')

  let absPath: string
  try {
    absPath = resolveKbPath(rawPath)
  } catch {
    notFound()
  }

  if (!fs.existsSync(absPath)) notFound()

  const stat = fs.statSync(absPath)

  // Get top-level entries for the tree (first segment)
  const topEntries = listDirectory(ALLOWED_BASES.kb).map((e): DirEntry => ({
    ...e,
    path: path.relative(ALLOWED_BASES.kb, e.path),
  }))

  let content: string | null = null
  let ext = ''
  let message: string | undefined

  if (stat.isFile()) {
    ext = path.extname(absPath).toLowerCase()
    if (ext === '.pdf') {
      message = 'Binary file — open in Finder to view.'
    } else {
      content = readTextFile(absPath)
    }
  }

  const currentPath = `/knowledge-base/${rawPath}`

  return (
    <div className="flex h-[calc(100vh-3rem)]">
      {/* File tree panel */}
      <aside className="w-64 border-r border-slate-200 bg-white overflow-y-auto p-2 shrink-0">
        <p className="text-[10px] uppercase tracking-widest text-slate-400 px-2 py-1 mb-1">Knowledge Base</p>
        <FileTree
          entries={topEntries}
          apiBase="/api/kb"
          pageBase="/knowledge-base"
          selectedPath={currentPath}
        />
      </aside>

      {/* Content panel */}
      <main className="flex-1 overflow-y-auto p-6">
        {stat.isDirectory() ? (
          <div>
            <p className="text-xs text-slate-500 mb-4 font-mono">/{rawPath}</p>
            <div className="grid grid-cols-2 gap-3 max-w-lg">
              {listDirectory(absPath).map(e => (
                <a
                  key={e.name}
                  href={`/knowledge-base/${rawPath}/${e.name}`}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 hover:border-slate-300 hover:shadow-sm transition-all text-sm text-slate-700"
                >
                  <span className="text-slate-400">{e.type === 'dir' ? '📁' : '📄'}</span>
                  {e.name}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-[10px] font-mono text-slate-400 mb-4">/{rawPath}</p>
            <FileViewer
              content={content}
              ext={ext}
              filename={path.basename(absPath)}
              message={message}
            />
          </div>
        )}
      </main>
    </div>
  )
}
