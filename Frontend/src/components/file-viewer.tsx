import { MarkdownViewer } from './markdown-viewer'
import { YamlViewer } from './yaml-viewer'
import { FileText } from 'lucide-react'

interface Props {
  content: string | null
  ext: string
  filename?: string
  message?: string
}

export function FileViewer({ content, ext, filename, message }: Props) {
  if (message || content === null) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-2">
        <FileText className="h-8 w-8" strokeWidth={1} />
        <p className="text-sm">{message ?? 'No content available.'}</p>
        {filename && <p className="text-xs font-mono">{filename}</p>}
      </div>
    )
  }

  if (ext === '.md') {
    return <MarkdownViewer content={content} />
  }

  if (ext === '.yaml' || ext === '.yml') {
    return <YamlViewer content={content} />
  }

  return (
    <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
      {content}
    </pre>
  )
}
