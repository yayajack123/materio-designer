import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { componentContracts } from '../data/componentContracts'
import { themes } from '../plugins/vuetify/theme'

const rootDir = resolve(process.cwd())
const specDir = resolve(rootDir, 'spec')
mkdirSync(specDir, { recursive: true })

const semanticKeys = [
  'primary',
  'on-primary',
  'primary-darken-1',
  'secondary',
  'on-secondary',
  'success',
  'on-success',
  'info',
  'on-info',
  'warning',
  'on-warning',
  'error',
  'on-error',
  'background',
  'on-background',
  'surface',
  'on-surface',
]

const pickKeys = (record: Record<string, unknown> | undefined, keys: string[]) => {
  if (!record)
    return {}
  const result: Record<string, unknown> = {}
  for (const key of keys) {
    if (key in record)
      result[key] = record[key]
  }
  return result
}

const tokensManifest = {
  $schema: 'https://materio-designer.local/schemas/tokens.json',
  source: 'plugins/vuetify/theme.ts',
  note: 'Auto-generated read-only manifest for AI agents. Do not edit manually; run `pnpm docs:manifest`.',
  themes: {
    light: {
      semantic: pickKeys(themes.light?.colors, semanticKeys),
      variables: {
        'hover-opacity': themes.light?.variables?.['hover-opacity'],
        'focus-opacity': themes.light?.variables?.['focus-opacity'],
        'selected-opacity': themes.light?.variables?.['selected-opacity'],
        'disabled-opacity': themes.light?.variables?.['disabled-opacity'],
        'border-color': themes.light?.variables?.['border-color'],
        'border-opacity': themes.light?.variables?.['border-opacity'],
        'table-header-color': themes.light?.variables?.['table-header-color'],
        'high-emphasis-opacity': themes.light?.variables?.['high-emphasis-opacity'],
        'medium-emphasis-opacity': themes.light?.variables?.['medium-emphasis-opacity'],
      },
    },
    dark: {
      semantic: pickKeys(themes.dark?.colors, semanticKeys),
      variables: {
        'hover-opacity': themes.dark?.variables?.['hover-opacity'],
        'focus-opacity': themes.dark?.variables?.['focus-opacity'],
        'selected-opacity': themes.dark?.variables?.['selected-opacity'],
        'disabled-opacity': themes.dark?.variables?.['disabled-opacity'],
        'border-color': themes.dark?.variables?.['border-color'],
        'border-opacity': themes.dark?.variables?.['border-opacity'],
        'table-header-color': themes.dark?.variables?.['table-header-color'],
        'high-emphasis-opacity': themes.dark?.variables?.['high-emphasis-opacity'],
        'medium-emphasis-opacity': themes.dark?.variables?.['medium-emphasis-opacity'],
      },
    },
  },
}

const uiComponents = readdirSync(resolve(rootDir, 'components/ui'))
  .filter(file => file.endsWith('.vue'))
  .sort()
  .map(file => ({
    name: file.replace(/\.vue$/, ''),
    path: `components/ui/${file}`,
  }))

const aiRegistry = {
  $schema: 'https://materio-designer.local/schemas/ai-registry.json',
  source: 'data/componentContracts.ts',
  note: 'Auto-generated read-only component registry for AI agents. Do not edit manually; run `pnpm docs:manifest`.',
  uiComponents,
  contracts: componentContracts,
}

writeFileSync(resolve(specDir, 'tokens.json'), `${JSON.stringify(tokensManifest, null, 2)}\n`)
writeFileSync(resolve(specDir, 'ai-registry.json'), `${JSON.stringify(aiRegistry, null, 2)}\n`)

console.log(`Generated spec/tokens.json and spec/ai-registry.json (${componentContracts.length} contracts).`)
