import Link from 'next/link'
import {
  Briefcase,
  Heart,
  DollarSign,
  GraduationCap,
  Shield,
  Scale,
  Home,
  Car,
  Plane,
  FileText,
  Receipt,
  Package,
  StickyNote,
  Building,
  Activity,
} from 'lucide-react'
import type { Domain } from '@/types'

const DOMAIN_ICONS: Record<string, React.ElementType> = {
  career: Briefcase,
  health: Heart,
  wealth: DollarSign,
  education: GraduationCap,
  insurance: Shield,
  legal: Scale,
  'real-estate': Home,
  vehicles: Car,
  travel: Plane,
  taxes: Receipt,
  warranties: Package,
  notes: StickyNote,
  benefits: Activity,
  business: Building,
  identity: FileText,
}

interface Props {
  domain: Domain
}

export function DomainCard({ domain }: Props) {
  const Icon = DOMAIN_ICONS[domain.slug] ?? FileText

  return (
    <Link
      href={`/synthetic-data/${domain.slug}`}
      className="group flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-slate-100 p-1.5 group-hover:bg-slate-200 transition-colors">
            <Icon className="h-4 w-4 text-slate-600" strokeWidth={1.5} />
          </div>
          <span className="font-semibold text-sm text-slate-800">{domain.name}</span>
        </div>
      </div>
      <p className="text-xs text-slate-500">{domain.agentName}</p>
      {domain.keyFiles.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {domain.keyFiles.slice(0, 2).map(f => (
            <span
              key={f}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 font-mono truncate max-w-[140px]"
            >
              {f}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
