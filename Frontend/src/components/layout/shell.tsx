import { Sidebar } from './sidebar'
import { Breadcrumb } from './breadcrumb'

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <Breadcrumb />
      <main className="ml-60 pt-12 min-h-screen">
        {children}
      </main>
    </div>
  )
}
