import Link from 'next/link'
import { Bot, Crown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { AgentSkill } from '@/types'

interface Props {
  agent: AgentSkill
}

export function AgentCard({ agent }: Props) {
  const isChief = agent.slug === 'chief-of-staff'
  const level = agent.hierarchy?.level ?? 1

  return (
    <Link
      href={`/skills/${agent.slug}`}
      className={`flex flex-col gap-2 rounded-lg border p-4 hover:shadow-sm transition-all ${
        isChief
          ? 'border-amber-300 bg-amber-50 hover:border-amber-400'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {isChief ? (
            <Crown className="h-4 w-4 text-amber-600" strokeWidth={1.5} />
          ) : (
            <Bot className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
          )}
          <span className={`font-semibold text-sm ${isChief ? 'text-amber-900' : 'text-slate-800'}`}>
            {agent.name}
          </span>
        </div>
        <Badge
          variant="outline"
          className={`text-[10px] px-1.5 ${
            level === 0
              ? 'border-amber-300 text-amber-700 bg-amber-50'
              : 'border-slate-200 text-slate-500'
          }`}
        >
          {level === 0 ? 'Coordinator' : `Level ${level}`}
        </Badge>
      </div>

      <p className="text-xs text-slate-500 font-mono">{agent.slug}</p>

      {agent.model && (
        <p className="text-[10px] text-slate-400">{agent.model}</p>
      )}

      {agent.tags && agent.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {agent.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
