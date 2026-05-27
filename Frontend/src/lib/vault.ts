import fs from 'fs'
import path from 'path'
import type { Domain } from '@/types'

type VaultDomainEntry = {
  slug: string
  name: string
  level?: number
  key_files?: string[]
  folder_map?: Record<string, string>
}

type VaultData = {
  domains: Record<string, VaultDomainEntry>
}

const DOMAIN_DISPLAY_NAMES: Record<string, string> = {
  benefits: 'Benefits',
  business: 'Business',
  career: 'Career',
  education: 'Education',
  health: 'Health',
  identity: 'Identity',
  insurance: 'Insurance',
  legal: 'Legal',
  notes: 'Notes',
  'real-estate': 'Real Estate',
  taxes: 'Taxes',
  travel: 'Travel',
  vehicles: 'Vehicles',
  warranties: 'Warranties',
  wealth: 'Wealth',
}

// Module-level cache — loaded once per server process
let _domains: Domain[] | null = null

function loadDomains(): Domain[] {
  const vaultPath = path.resolve(process.cwd(), '..', 'vault-structure.json')
  const raw = fs.readFileSync(vaultPath, 'utf-8')
  const vault = JSON.parse(raw) as VaultData
  return Object.entries(vault.domains).map(([key, v]) => ({
    slug: key,
    agentSlug: v.slug ?? key,
    agentName: v.name ?? `${DOMAIN_DISPLAY_NAMES[key] ?? key} Advisor`,
    name: DOMAIN_DISPLAY_NAMES[key] ?? key,
    keyFiles: v.key_files ?? [],
    folderMap: v.folder_map ?? {},
  }))
}

export function getDomains(): Domain[] {
  if (!_domains) _domains = loadDomains()
  return _domains
}

export function getDomain(slug: string): Domain | undefined {
  return getDomains().find(d => d.slug === slug)
}
