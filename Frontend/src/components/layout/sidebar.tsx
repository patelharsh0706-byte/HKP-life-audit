'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  Database,
  Bot,
  ClipboardList,
  Hexagon,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  {
    label: 'LIFE OS',
    items: [
      { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/chat', icon: MessageSquare, label: 'Chat' },
    ],
  },
  {
    label: 'DATA',
    items: [
      { href: '/knowledge-base', icon: BookOpen, label: 'Knowledge Base' },
      { href: '/synthetic-data', icon: Database, label: 'Synthetic Data' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { href: '/skills', icon: Bot, label: 'Skills / Agents' },
      { href: '/audit-log', icon: ClipboardList, label: 'Audit Log' },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 border-r border-slate-200 bg-white flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-slate-200">
        <Hexagon className="h-5 w-5 text-slate-700" strokeWidth={1.5} />
        <span className="font-semibold text-sm text-slate-900 tracking-tight">HKP Life Audit</span>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-slate-100">
        <div className="flex items-center gap-2 rounded-md bg-slate-50 border border-slate-200 px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs text-slate-400">Search...</span>
          <span className="ml-auto text-[10px] text-slate-300 font-mono">⌘K</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {NAV.map(group => (
          <div key={group.label} className="mb-3">
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              {group.label}
            </p>
            {group.items.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors duration-100',
                  isActive(item.href)
                    ? 'bg-slate-100 text-slate-900 font-medium border-l-2 border-slate-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-100">
        <p className="text-[10px] text-slate-400">16 Agents · 15 Domains</p>
      </div>
    </aside>
  )
}
