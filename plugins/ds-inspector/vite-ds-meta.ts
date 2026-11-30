import { relative } from 'node:path'
import type { Plugin } from 'vite'

const IGNORED_NATIVE_TAGS = new Set([
  'svg',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'g',
  'defs',
  'clipPath',
  'linearGradient',
  'radialGradient',
  'stop',
  'mask',
  'pattern',
  'use',
  'symbol',
  'script',
  'style',
  'link',
  'meta',
  'head',
  'title',
  'br',
  'hr',
  'wbr',
  'source',
  'track',
  'col',
  'colgroup',
])

const SINGLE_ROOT_DS_COMPONENTS = new Set([
  'VBtn',
  'IconBtn',
  'VCard',
  'VCardText',
  'VCardTitle',
  'VCardSubtitle',
  'VCardActions',
  'VCardItem',
  'VTextField',
  'VSelect',
  'VAutocomplete',
  'VCombobox',
  'VTextarea',
  'VFileInput',
  'VCheckbox',
  'VCheckboxBtn',
  'VRadioGroup',
  'VRadio',
  'VSwitch',
  'VSlider',
  'VRangeSlider',
  'VChip',
  'VAlert',
  'VAvatar',
  'VBadge',
  'VIcon',
  'VDivider',
  'VRow',
  'VCol',
  'VTable',
  'VDataTable',
  'VDataTableServer',
  'VPagination',
  'VTabs',
  'VTab',
  'VBreadcrumbs',
  'VBtnToggle',
  'VBtnGroup',
  'VList',
  'VListItem',
  'VListItemTitle',
  'VListItemSubtitle',
  'VExpansionPanels',
  'VExpansionPanel',
  'VExpansionPanelTitle',
  'VExpansionPanelText',
  'VProgressLinear',
  'VProgressCircular',
  'VSkeletonLoader',
  'VSheet',
  'UiTableView',
  'UiSectionHeader',
  'UiAutoComplete',
  'CodeHighlight',
  'BaseComponentDoc',
  'AppStepper',
  'AppDateTimePicker',
  'DialogCloseBtn',
  'TablePagination',
])

export function shouldEnableDsInspector(env: NodeJS.ProcessEnv = process.env): boolean {
  const explicit = env.NUXT_PUBLIC_DS_INSPECTOR?.trim().toLowerCase()
  if (explicit === 'false' || explicit === '0')
    return false
  if (explicit === 'true' || explicit === '1')
    return true

  const appEnv = (env.APP_ENV || '').trim().toLowerCase()
  if (['development', 'dev', 'staging', 'preview'].includes(appEnv))
    return true
  if (appEnv === 'production')
    return false

  return env.NODE_ENV !== 'production'
}

function toPascalCaseTag(tag: string): string {
  if (!tag.includes('-'))
    return tag

  return tag
    .split('-')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

function normalizeRepoPath(rootDir: string, rawFilename?: string): string | null {
  if (!rawFilename)
    return null

  const cleanPath = rawFilename.split('?')[0].replace(/\\/g, '/')
  if (
    cleanPath.includes('/node_modules/')
    || cleanPath.includes('/.nuxt/')
    || cleanPath.startsWith('virtual:')
    || cleanPath.includes('DesignSystemInspector')
  ) {
    return null
  }

  const rel = relative(rootDir, cleanPath).replace(/\\/g, '/')
  if (!rel || rel.startsWith('..'))
    return null

  return rel
}

function createStaticAttr(name: string, content: string, loc: any) {
  return {
    type: 6,
    name,
    nameLoc: loc,
    value: {
      type: 2,
      content,
      loc,
    },
    loc,
  }
}

export function createDsTemplateNodeTransform(rootDir: string) {
  return (node: any, context: any) => {
    if (!node || node.type !== 1 || !Array.isArray(node.props))
      return

    const relPath = normalizeRepoPath(rootDir, context?.filename)
    if (!relPath)
      return

    const hasExistingAttr = node.props.some(
      (prop: any) => prop?.type === 6 && (prop.name === 'data-ds-loc' || prop.name === 'data-ds-inspector-ui'),
    )

    if (hasExistingAttr)
      return

    const line = node.loc?.start?.line ?? 1
    const locValue = `${relPath}:${line}`

    if (node.tagType === 0) {
      if (IGNORED_NATIVE_TAGS.has(node.tag))
        return

      node.props.push(createStaticAttr('data-ds-loc', locValue, node.loc))

      return
    }

    if (node.tagType === 1) {
      const pascalTag = toPascalCaseTag(node.tag)
      if (!SINGLE_ROOT_DS_COMPONENTS.has(pascalTag))
        return

      node.props.push(
        createStaticAttr('data-ds-loc', locValue, node.loc),
        createStaticAttr('data-ds-tag', pascalTag, node.loc),
      )
    }
  }
}

export function viteDsComponentMetaPlugin(rootDir: string): Plugin {
  return {
    name: 'materio-ds-inspector-meta',
    enforce: 'post',
    transform(code, id) {
      if (!id.endsWith('.vue'))
        return null

      const relPath = normalizeRepoPath(rootDir, id)
      if (!relPath || !code.includes('_sfc_main') || !code.includes('export default'))
        return null

      const injection = `\nif (typeof _sfc_main === 'object' && _sfc_main) { Object.defineProperty(_sfc_main, '__dsFile', { value: ${JSON.stringify(relPath)}, configurable: true }); }\n`
      const updated = code.replace(/\nexport default\b/, `${injection}export default`)
      if (updated === code)
        return null

      return {
        code: updated,
        map: null,
      }
    },
  }
}
