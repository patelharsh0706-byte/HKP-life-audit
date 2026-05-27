export interface DirEntry {
  name: string
  type: 'file' | 'dir'
  ext: string | null
  path: string
}

export interface AgentSkill {
  slug: string
  name: string
  version?: string
  adapter?: string
  model?: string
  hierarchy?: {
    role: string
    level: number
    reports_to: string | null
    delegates_to: string[]
  }
  read_access?: string[]
  system_prompt?: string
  tags?: string[]
}

export interface AuditEntry {
  filename: string
  timestamp: string
  query: string
  domains_scanned: string[]
  primary_agent: string
  supporting_agents: string[]
  body: string
}

export interface Domain {
  slug: string
  agentSlug: string
  agentName: string
  name: string
  keyFiles: string[]
  folderMap: Record<string, string>
}
