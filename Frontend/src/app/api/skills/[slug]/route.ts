import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { ALLOWED_BASES, parseYamlFile, resolveSkillsPath } from '@/lib/fs-utils'
import type { AgentSkill } from '@/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const absPath = resolveSkillsPath(`${slug}.yaml`)
    const data = parseYamlFile(absPath)
    const relative = path.relative(ALLOWED_BASES.skills, absPath)

    const skill: AgentSkill = {
      slug: relative.replace(/\.ya?ml$/, ''),
      name: (data.name as string) ?? slug,
      version: data.version as string | undefined,
      adapter: data.adapter as string | undefined,
      model: data.model as string | undefined,
      hierarchy: data.hierarchy as AgentSkill['hierarchy'],
      read_access: data.read_access as string[] | undefined,
      system_prompt: data.system_prompt as string | undefined,
      tags: data.tags as string[] | undefined,
    }

    return NextResponse.json(skill)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: msg }, { status: 404 })
  }
}
