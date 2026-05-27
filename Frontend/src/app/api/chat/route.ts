import { NextRequest } from 'next/server'
import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs'
import { ALLOWED_BASES, parseYamlFile, readTextFile, listAuditEntries } from '@/lib/fs-utils'

const CLAUDE_BIN = process.env.CLAUDE_CODE_EXECPATH
  ?? '/Users/hkp/.vscode/extensions/anthropic.claude-code-2.1.114-darwin-arm64/resources/native-binary/claude'

const PROJECT_ROOT = path.resolve(process.cwd(), '..')

function loadChiefSystemPrompt(): string {
  const skillPath = path.join(ALLOWED_BASES.skills, 'chief-of-staff.yaml')
  const data = parseYamlFile(skillPath)
  return (data.system_prompt as string) ?? 'You are the Chief of Staff for a personal life audit system.'
}

function loadDomainContext(): string {
  const dataRoot = ALLOWED_BASES.data
  const sections: string[] = ['=== CURRENT SYNTHETIC DATA (Life Audit Vault) ===\n']
  try {
    const domains = fs.readdirSync(dataRoot, { withFileTypes: true })
      .filter(e => e.isDirectory()).map(e => e.name).sort()
    for (const domain of domains) {
      const currentDir = path.join(dataRoot, domain, '00_current')
      if (!fs.existsSync(currentDir)) continue
      const files = fs.readdirSync(currentDir).filter(f => f.endsWith('.txt') || f.endsWith('.md'))
      if (!files.length) continue
      sections.push(`\n--- Domain: ${domain.toUpperCase()} ---`)
      for (const f of files) {
        try {
          const content = readTextFile(path.join(currentDir, f))
          const trimmed = content.length > 3000 ? content.slice(0, 3000) + '\n[... truncated]' : content
          sections.push(`\nFile: ${f}\n${trimmed}`)
        } catch { /* skip */ }
      }
    }
  } catch { /* skip */ }
  return sections.join('\n')
}

function loadAuditContext(): string {
  try {
    const entries = listAuditEntries().slice(0, 3)
    if (!entries.length) return ''
    const lines = ['=== RECENT AUDIT LOG (last 3 sessions) ===']
    for (const e of entries) {
      lines.push(`\n[${e.timestamp}] Agent: ${e.primary_agent}`)
      if (e.query) lines.push(`Query: ${e.query}`)
      if (e.domains_scanned.length) lines.push(`Domains: ${e.domains_scanned.join(', ')}`)
    }
    return lines.join('\n')
  } catch { return '' }
}

let _systemPrompt: string | null = null
function getSystemPrompt(): string {
  if (_systemPrompt) return _systemPrompt
  _systemPrompt = [loadChiefSystemPrompt(), loadDomainContext(), loadAuditContext()]
    .filter(Boolean).join('\n\n')
  return _systemPrompt
}

function formatConversation(messages: Array<{ role: string; content: string }>): string {
  if (messages.length === 1) return messages[0].content

  const history = messages.slice(0, -1).map(m =>
    m.role === 'user' ? `Human: ${m.content}` : `Assistant: ${m.content}`
  ).join('\n\n')

  const last = messages[messages.length - 1].content
  return `Previous conversation:\n${history}\n\nCurrent message:\n${last}`
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as {
    messages: Array<{ role: 'user' | 'assistant'; content: string }>
  }

  if (!fs.existsSync(CLAUDE_BIN)) {
    return new Response(
      JSON.stringify({ error: `claude CLI not found at: ${CLAUDE_BIN}` }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const systemPrompt = getSystemPrompt()
  const userPrompt = formatConversation(messages)

  const readable = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder()

      const proc = spawn(CLAUDE_BIN, [
        '-p',
        '--output-format', 'stream-json',
        '--include-partial-messages',
        '--verbose',
        '--system-prompt', systemPrompt,
        '--model', 'sonnet',
        userPrompt,
      ], {
        cwd: PROJECT_ROOT,
        env: { ...process.env },
        stdio: ['ignore', 'pipe', 'pipe'], // close stdin so CLI doesn't wait 3s
      })

      let buffer = ''

      proc.stdout.on('data', (chunk: Buffer) => {
        buffer += chunk.toString()
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const obj = JSON.parse(line)
            if (
              obj.type === 'stream_event' &&
              obj.event?.type === 'content_block_delta' &&
              obj.event?.delta?.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(obj.event.delta.text))
            }
          } catch { /* skip malformed lines */ }
        }
      })

      proc.stderr.on('data', (chunk: Buffer) => {
        const text = chunk.toString()
        if (text.includes('Error') || text.includes('error')) {
          console.error('[claude cli stderr]', text)
        }
      })

      proc.on('close', (code) => {
        if (code !== 0) {
          controller.enqueue(encoder.encode(`\n\n[claude CLI exited with code ${code}]`))
        }
        controller.close()
      })

      proc.on('error', (err) => {
        controller.enqueue(encoder.encode(`\n\n[Failed to spawn claude: ${err.message}]`))
        controller.close()
      })
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Accel-Buffering': 'no',
      'Cache-Control': 'no-cache',
    },
  })
}
