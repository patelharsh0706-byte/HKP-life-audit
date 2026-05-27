import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'
import type { DirEntry, AuditEntry } from '@/types'

const PROJECT_ROOT = path.resolve(process.cwd(), '..')

export const ALLOWED_BASES = {
  kb: path.resolve(PROJECT_ROOT, 'knowledge-base'),
  data: path.resolve(PROJECT_ROOT, 'synthetic-data'),
  skills: path.resolve(PROJECT_ROOT, 'skills'),
  auditLog: path.resolve(PROJECT_ROOT, 'audit-log'),
}

function resolveSafe(base: string, rawInput: string): string {
  const clean = rawInput.replace(/^\/+/, '').replace(/\.\.\//g, '')
  const resolved = path.resolve(base, clean)
  if (!resolved.startsWith(base)) {
    throw new Error('Path traversal denied')
  }
  return resolved
}

export function listDirectory(absPath: string): DirEntry[] {
  const entries = fs.readdirSync(absPath, { withFileTypes: true })
  const dirs: DirEntry[] = []
  const files: DirEntry[] = []

  for (const e of entries) {
    if (e.name.startsWith('.')) continue
    const fullPath = path.join(absPath, e.name)
    if (e.isDirectory()) {
      dirs.push({ name: e.name, type: 'dir', ext: null, path: fullPath })
    } else {
      const ext = path.extname(e.name).toLowerCase()
      files.push({ name: e.name, type: 'file', ext, path: fullPath })
    }
  }

  return [...dirs.sort((a, b) => a.name.localeCompare(b.name)),
          ...files.sort((a, b) => a.name.localeCompare(b.name))]
}

export function readTextFile(absPath: string): string {
  const stat = fs.statSync(absPath)
  if (stat.size > 500_000) return '[File too large to display]'
  return fs.readFileSync(absPath, 'utf-8')
}

export function parseYamlFile(absPath: string): Record<string, unknown> {
  const content = readTextFile(absPath)
  return (yaml.load(content) as Record<string, unknown>) ?? {}
}

export function parseMarkdownFrontmatter(content: string): { meta: Record<string, unknown>; body: string } {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: content }
  try {
    const meta = (yaml.load(match[1]) as Record<string, unknown>) ?? {}
    return { meta, body: match[2] }
  } catch {
    return { meta: {}, body: content }
  }
}

export function resolveKbPath(rawInput: string): string {
  return resolveSafe(ALLOWED_BASES.kb, rawInput)
}

export function resolveDataPath(rawInput: string): string {
  return resolveSafe(ALLOWED_BASES.data, rawInput)
}

export function resolveSkillsPath(rawInput: string): string {
  return resolveSafe(ALLOWED_BASES.skills, rawInput)
}

// Module-level caches — loaded once per server process
let _auditEntries: AuditEntry[] | null = null

export function listAuditEntries(): AuditEntry[] {
  if (_auditEntries) return _auditEntries
  const base = ALLOWED_BASES.auditLog
  const files = fs.readdirSync(base).filter(
    f => f.endsWith('.md') && f !== '_template.md' && f !== 'README.md'
  )

  const entries: AuditEntry[] = []
  for (const f of files) {
    try {
      const content = readTextFile(path.join(base, f))
      const { meta, body } = parseMarkdownFrontmatter(content)
      const rawTs = meta.timestamp
      const timestamp = rawTs instanceof Date
        ? rawTs.toISOString()
        : typeof rawTs === 'string' ? rawTs : f.slice(0, 16).replace('_', ' ')
      entries.push({
        filename: f,
        timestamp,
        query: (meta.query as string) ?? '',
        domains_scanned: (meta.domains_scanned as string[]) ?? [],
        primary_agent: (meta.primary_agent as string) ?? '',
        supporting_agents: (meta.supporting_agents as string[]) ?? [],
        body,
      })
    } catch {
      // skip unreadable entries
    }
  }

  _auditEntries = entries.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  return _auditEntries
}
