import { NextResponse } from 'next/server'
import { listAuditEntries } from '@/lib/fs-utils'

export async function GET() {
  try {
    const entries = listAuditEntries()
    return NextResponse.json(entries)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
