import { notFound } from 'next/navigation'
import path from 'path'
import fs from 'fs'
import { ALLOWED_BASES, parseYamlFile, readTextFile, resolveSkillsPath } from '@/lib/fs-utils'
import { YamlViewer } from '@/components/yaml-viewer'
import { Bot, Crown, ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import type { AgentSkill } from '@/types'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function SkillDetailPage({ params }: Props) {
  const { slug } = await params

  let absPath: string
  try {
    absPath = resolveSkillsPath(`${slug}.yaml`)
  } catch {
    notFound()
  }

  if (!fs.existsSync(absPath)) notFound()

  const data = parseYamlFile(absPath)
  const rawYaml = readTextFile(absPath)
  const isChief = slug === 'chief-of-staff'

  const agent: AgentSkill = {
    slug,
    name: (data.name as string) ?? slug,
    version: data.version as string | undefined,
    adapter: data.adapter as string | undefined,
    model: data.model as string | undefined,
    hierarchy: data.hierarchy as AgentSkill['hierarchy'],
    read_access: data.read_access as string[] | undefined,
    system_prompt: data.system_prompt as string | undefined,
    tags: data.tags as string[] | undefined,
  }

  return (
    <div className="p-6 max-w-4xl">
      <Link href="/skills" className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Skills
      </Link>

      {/* Header */}
      <div className="flex items-start gap-3 mb-6">
        {isChief ? (
          <Crown className="h-6 w-6 text-amber-500 mt-0.5" strokeWidth={1.5} />
        ) : (
          <Bot className="h-6 w-6 text-slate-500 mt-0.5" strokeWidth={1.5} />
        )}
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-slate-900">{agent.name}</h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <code className="text-xs text-slate-500 bg-slate-100 rounded px-1.5 py-0.5">{agent.slug}</code>
            {agent.model && <Badge variant="outline" className="text-[10px]">{agent.model}</Badge>}
            {agent.adapter && <Badge variant="outline" className="text-[10px]">{agent.adapter}</Badge>}
            {agent.hierarchy && (
              <Badge variant="outline" className={`text-[10px] ${isChief ? 'border-amber-300 text-amber-700' : ''}`}>
                Level {agent.hierarchy.level}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: metadata */}
        <div className="col-span-1 flex flex-col gap-4">
          {agent.hierarchy?.reports_to && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Reports To</p>
              <p className="text-sm text-slate-700">{agent.hierarchy.reports_to}</p>
            </div>
          )}

          {agent.hierarchy?.delegates_to && agent.hierarchy.delegates_to.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Delegates To</p>
              <div className="flex flex-col gap-1">
                {agent.hierarchy.delegates_to.map(d => (
                  <Link key={d} href={`/skills/${d}`} className="text-xs text-blue-600 hover:underline">{d}</Link>
                ))}
              </div>
            </div>
          )}

          {agent.read_access && agent.read_access.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Read Access</p>
              <div className="flex flex-col gap-0.5">
                {agent.read_access.map(p => (
                  <code key={p} className="text-[10px] text-slate-600 bg-slate-100 rounded px-1.5 py-0.5 break-all">{p}</code>
                ))}
              </div>
            </div>
          )}

          {agent.tags && agent.tags.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Tags</p>
              <div className="flex flex-wrap gap-1">
                {agent.tags.map(t => (
                  <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: YAML */}
        <div className="col-span-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-2">Skill Definition (YAML)</p>
          <YamlViewer content={rawYaml} />
        </div>
      </div>
    </div>
  )
}
