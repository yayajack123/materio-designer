import { execSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, relative, resolve } from 'node:path'

const args = new Set(process.argv.slice(2))
const changedOnly = args.has('--changed')
const strictMode = args.has('--strict')
const rootDir = resolve(process.cwd())

const collectVueFiles = dir => {
  const results = []
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory())
      results.push(...collectVueFiles(full))
    else if (extname(full) === '.vue')
      results.push(full)
  }
  return results
}

const getTargetFiles = () => {
  if (changedOnly) {
    try {
      const diff = execSync('git diff --name-only --diff-filter=ACMRTUXB HEAD', { encoding: 'utf8' })
      // git diff skips untracked files, so new pages need a separate listing
      const untracked = execSync('git ls-files --others --exclude-standard', { encoding: 'utf8' })
      return `${diff}\n${untracked}`
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.endsWith('.vue') && (line.startsWith('pages/') || line.startsWith('components/')))
        .map(line => resolve(rootDir, line))
    }
    catch {
      return []
    }
  }

  return [
    ...collectVueFiles(resolve(rootDir, 'pages')),
    ...collectVueFiles(resolve(rootDir, 'components')),
  ]
}

const rules = [
  {
    id: 'no-hardcoded-hex',
    message: 'Avoid hardcoded hex colors in pages/components; use semantic Vuetify colors or CSS variables.',
    test: line => /#[0-9a-fA-F]{3,8}\b/.test(line) && !line.includes('var(--'),
  },
  {
    id: 'no-transition-all',
    message: 'Avoid `transition: all`; animate specific properties like transform and opacity.',
    test: line => /transition\s*:\s*all\b/i.test(line),
  },
  {
    id: 'prefer-ui-table-view',
    message: 'Prefer UiTableView over raw VDataTable for listing pages.',
    test: (line, relPath) => /<VDataTable\b/.test(line) && !relPath.startsWith('components/ui/UiTableView.vue') && !relPath.startsWith('pages/components/'),
  },
  {
    id: 'no-browser-dialogs',
    message: 'Avoid window.confirm()/alert(); use VDialog or VSnackbar.',
    test: line => /\b(?:window\.)?(?:confirm|alert)\s*\(/.test(line),
  },
]

const files = getTargetFiles()
const findings = []

for (const file of files) {
  const relPath = relative(rootDir, file)
  // Skip design-system showcase & landing demo snippets that intentionally demonstrate tokens/violations
  if (relPath.startsWith('components/design-system/') || relPath === 'pages/landing.vue')
    continue

  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, idx) => {
    for (const rule of rules) {
      if (rule.test(line, relPath)) {
        findings.push({
          file: relPath,
          line: idx + 1,
          rule: rule.id,
          message: rule.message,
        })
      }
    }
  })
}

if (findings.length === 0) {
  console.log(`[lint:design] Clean (${files.length} file(s) scanned).`)
  process.exit(0)
}

console.log(`[lint:design] Found ${findings.length} advisory warning(s) across ${files.length} file(s):`)
for (const item of findings.slice(0, 50))
  console.log(`  - ${item.file}:${item.line} [${item.rule}] ${item.message}`)

if (findings.length > 50)
  console.log(`  ... and ${findings.length - 50} more.`)

process.exit(strictMode ? 1 : 0)
