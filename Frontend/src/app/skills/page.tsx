import { ALLOWED_BASES, parseYamlFile } from '@/lib/fs-utils'
import { AgentCard } from '@/components/agent-card'
import { Bot } from 'lucide-react'
import fs from 'fs'
import path from 'path'
import type { AgentSkill } from '@/types'

let _skills: AgentSkill[] | null = null

function loadSkills(): AgentSkill[] {
  if (_skills) return _skills
  const dir = ALLOWED_BASES.skills
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))

  const skills: AgentSkill[] = files.map(f => {
    const data = parseYamlFile(path.join(dir, f))
    const slug = f.replace(/\.ya?ml$/, '')
    return {
      slug,
      name: (data.name as string) ?? slug,
      version: data.version as string | undefined,
      adapter: data.adapter as string | undefined,
      model: data.model as string | undefined,
      hierarchy: data.hierarchy as AgentSkill['hierarchy'],
      read_access: data.read_access as string[] | undefined,
      tags: data.tags as string[] | undefined,
    }
  })

  _skills = skills.sort((a, b) => {
    if (a.slug === 'chief-of-staff') return -1
    if (b.slug === 'chief-of-staff') return 1
    return a.name.localeCompare(b.name)
  })
  return _skills
}

export default function SkillsPage() {
  const skills = loadSkills()
  const chief = skills.find(s => s.slug === 'chief-of-staff')
  const specialists = skills.filter(s => s.slug !== 'chief-of-staff')

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Bot className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Skills / Agents</h1>
          <p className="text-xs text-slate-500">{skills.length} agents — 1 coordinator, {specialists.length} specialists</p>
        </div>
      </div>

      {/* Chief of Staff (full width) */}
      {chief && (
        <div className="mb-6 max-w-sm">
          <AgentCard agent={chief} />
        </div>
      )}

      {/* Specialists grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {specialists.map(agent => (
          <AgentCard key={agent.slug} agent={agent} />
        ))}
      </div>
    </div>
  )
}
