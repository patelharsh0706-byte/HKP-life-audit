import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { ALLOWED_BASES, listDirectory, readTextFile, resolveDataPath } from '@/lib/fs-utils'
import type { DirEntry } from '@/types'

export async function GET(req: NextRequest) {
  const rawPath = req.nextUrl.searchParams.get('path') ?? ''

  try {
    const absPath = rawPath ? resolveDataPath(rawPath) : ALLOWED_BASES.data
    const stat = fs.statSync(absPath)

    if (stat.isDirectory()) {
      const entries = listDirectory(absPath).map((e): DirEntry => ({
        ...e,
        path: path.relative(ALLOWED_BASES.data, e.path),
      }))
      return NextResponse.json({ type: 'dir', path: rawPath, entries })
    }

    const ext = path.extname(absPath).toLowerCase()
    if (ext === '.pdf') {
      return NextResponse.json({ type: 'file', ext, content: null, message: 'Binary file — open in Finder to view.' })
    }

    const content = readTextFile(absPath)
    return NextResponse.json({ type: 'file', ext, path: rawPath, content })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
