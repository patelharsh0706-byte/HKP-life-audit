'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Home } from 'lucide-react'

export function Breadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  const crumbs = [
    { label: 'Home', href: '/' },
    ...segments.map((seg, i) => ({
      label: decodeURIComponent(seg).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      href: '/' + segments.slice(0, i + 1).join('/'),
    })),
  ]

  return (
    <header className="fixed top-0 left-60 right-0 h-12 border-b border-slate-200 bg-white flex items-center px-5 gap-1.5 z-10">
      {crumbs.map((crumb, i) => (
        <span key={crumb.href} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
          {i === 0 ? (
            <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors">
              <Home className="h-3.5 w-3.5" />
            </Link>
          ) : i === crumbs.length - 1 ? (
            <span className="text-xs font-medium text-slate-700">{crumb.label}</span>
          ) : (
            <Link href={crumb.href} className="text-xs text-slate-500 hover:text-slate-700 transition-colors">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </header>
  )
}
