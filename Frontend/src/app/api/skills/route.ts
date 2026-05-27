import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { ALLOWED_BASES, parseYamlFile } from '@/lib/fs-utils'
import type { AgentSkill } from '@/types'

export async function GET() {
  try {
    const skillsDir = ALLOWED_BASES.skills
    const files = fs.readdirSync(skillsDir).filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))

    const skills: AgentSkill[] = files.map(f => {
      const absPath = path.join(skillsDir, f)
      const data = parseYamlFile(absPath)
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
        // exclude system_prompt from list
      }
    })

    // Sort: chief-of-staff first, then alphabetical
    skills.sort((a, b) => {
      if (a.slug === 'chief-of-staff') return -1
      if (b.slug === 'chief-of-staff') return 1
      return a.name.localeCompare(b.name)
    })

    return NextResponse.json(skills)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
