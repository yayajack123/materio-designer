import { getFontOption } from '@/utils/designSystemCreate'

export type DsAuditStatus = 'sesuai' | 'penyimpangan' | 'peluang-reuse' | 'perlu-verifikasi'

export type DsImpactLevel = 'high' | 'medium' | 'low'

export type DsComponentCategory =
  | 'project-ui'
  | 'vuetify-ds'
  | 'core-shell'
  | 'domain-component'
  | 'native-html'

export interface DsAuditFinding {
  id: string
  status: Exclude<DsAuditStatus, 'sesuai'>
  impact: DsImpactLevel
  title: string
  evidence: string
  ruleRef: string
  recommendation: string
}

export interface DsPropEntry {
  name: string
  value: string
  origin: 'explicit' | 'default'
}

export interface DsAncestorItem {
  label: string
  category: DsComponentCategory
  sourceLoc: string | null
  element: HTMLElement
}

export interface DsInspectionResult {
  element: HTMLElement
  displayName: string
  htmlTag: string
  category: DsComponentCategory
  categoryLabel: string
  status: DsAuditStatus
  statusLabel: string
  sourceLoc: string | null
  componentFile: string | null
  propsSummary: DsPropEntry[]
  tokens: {
    fontFamily: string
    fontSize: string
    lineHeight: string
    fontWeight: string
    borderRadius: string
    color: string
    backgroundColor: string
    paddingInline: string
    paddingBlock: string
  }
  findings: DsAuditFinding[]
  ancestors: DsAncestorItem[]
  rect: DOMRect
}

export interface DsPageScanSummary {
  totalInspected: number
  sesuai: number
  penyimpangan: number
  peluangReuse: number
  perluVerifikasi: number
  topFindings: Array<{
    element: HTMLElement
    displayName: string
    sourceLoc: string | null
    finding: DsAuditFinding
  }>
}

const PROJECT_UI_COMPONENTS = new Set([
  'UiTableView',
  'UiSectionHeader',
  'UiAutoComplete',
  'CodeHighlight',
  'BaseComponentDoc',
  'TemplatePrompt',
])

const CORE_SHELL_COMPONENTS = new Set([
  'AppStepper',
  'AppDateTimePicker',
  'AppBarSearch',
  'AppDrawerHeaderSection',
  'DialogCloseBtn',
  'TablePagination',
  'ThemeSwitcher',
  'NavbarThemeSwitcher',
  'NavBarNotifications',
  'NavSearchBar',
  'NavbarShortcuts',
  'UserProfile',
  'TheCustomizer',
  'CustomizerSection',
  'CustomCheckboxes',
  'CustomCheckboxesWithIcon',
  'CustomCheckboxesWithImage',
  'CustomRadios',
  'CustomRadiosWithIcon',
  'CustomRadiosWithImage',
  'DefaultLayoutWithVerticalNav',
  'DefaultLayoutWithHorizontalNav',
  'VerticalNavLayout',
  'HorizontalNavLayout',
  'VerticalNav',
  'HorizontalNav',
  'VerticalNavLink',
  'VerticalNavGroup',
  'HorizontalNavLink',
  'HorizontalNavGroup',
])

const INTERNAL_SKIP_COMPONENT_NAMES = new Set([
  'Transition',
  'BaseTransition',
  'TransitionGroup',
  'KeepAlive',
  'Teleport',
  'Suspense',
  'ClientOnly',
  'RouterLink',
  'NuxtLink',
  'NuxtPage',
  'NuxtLayout',
  'LayoutLoader',
  'RouteProvider',
  'VLocaleProvider',
  'VDefaultsProvider',
  'VApp',
  'VMain',
  'VNoSsr',
])

const DOCUMENTED_FONT_SIZES_PX = new Set([
  46, // h1 (2.875rem)
  38, // h2 (2.375rem)
  28, // h3 (1.75rem)
  24, // h4 (1.5rem)
  20, // icon / metric sub-scale
  18, // h5 (1.125rem)
  16, // 1rem base fallback
  15, // h6 / subtitle-1 / body-1 / button (0.9375rem)
  14, // overline line-height / compact label
  13, // subtitle-2 / body-2 / caption / table header (0.8125rem)
  12, // overline / compact metadata
])

const VUETIFY_DEFAULTS_MAP: Record<string, Record<string, string>> = {
  VBtn: { color: 'primary', rounded: 'pill', elevation: '0' },
  IconBtn: { icon: 'true', color: 'default', variant: 'text', elevation: '0' },
  VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
  VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
  VAutocomplete: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
  VCombobox: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
  VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
  VCheckbox: { color: 'primary', density: 'comfortable', hideDetails: 'auto' },
  VRadioGroup: { color: 'primary', density: 'comfortable', hideDetails: 'auto' },
  VSwitch: { inset: 'true', color: 'primary', hideDetails: 'auto' },
  VPagination: { density: 'comfortable', variant: 'tonal', showFirstLastPage: 'true' },
  VChip: { elevation: '0' },
  UiSectionHeader: { titleClass: 'text-h5' },
  UiTableView: { mobileCards: 'false', freezeColumn: 'none', itemsPerPage: '10' },
}

const INSPECTABLE_PROP_KEYS = [
  'variant',
  'color',
  'density',
  'rounded',
  'size',
  'elevation',
  'titleClass',
  'mobileCards',
  'freezeColumn',
  'layout',
  'icon',
  'disabled',
  'loading',
]

export const DS_STATUS_META: Record<DsAuditStatus, { label: string; color: 'success' | 'error' | 'info' | 'warning'; icon: string }> = {
  'sesuai': {
    label: 'Sesuai DS',
    color: 'success',
    icon: 'ri-checkbox-circle-line',
  },
  'penyimpangan': {
    label: 'Penyimpangan',
    color: 'error',
    icon: 'ri-error-warning-line',
  },
  'peluang-reuse': {
    label: 'Peluang reuse',
    color: 'info',
    icon: 'ri-information-line',
  },
  'perlu-verifikasi': {
    label: 'Perlu verifikasi',
    color: 'warning',
    icon: 'ri-alert-line',
  },
}

export const DS_CATEGORY_LABELS: Record<DsComponentCategory, string> = {
  'project-ui': 'Komponen Proyek',
  'vuetify-ds': 'Vuetify DS',
  'core-shell': 'Core / Shell',
  'domain-component': 'Komponen Fitur',
  'native-html': 'HTML Markup',
}

function getVueInstance(el: Element | null): any {
  if (!el)
    return null

  return (el as any).__vueParentComponent ?? null
}

function getComponentName(instance: any): string | null {
  if (!instance?.type)
    return null

  const rawName = instance.type.__name || instance.type.name || instance.type.displayName
  if (!rawName || typeof rawName !== 'string')
    return null

  return rawName
}

function getComponentFile(instance: any): string | null {
  if (!instance?.type)
    return null

  const rawFile: string | undefined = instance.type.__dsFile || instance.type.__file
  if (!rawFile)
    return null

  const normalized = rawFile.replace(/\\/g, '/')
  const marker = '/materio-designer/'
  const idx = normalized.lastIndexOf(marker)

  return idx >= 0 ? normalized.slice(idx + marker.length) : normalized
}

export function classifyComponent(name: string | null, file: string | null): DsComponentCategory {
  if (!name)
    return 'native-html'

  if (PROJECT_UI_COMPONENTS.has(name) || file?.startsWith('components/ui/'))
    return 'project-ui'

  if (name === 'IconBtn' || /^V[A-Z]/.test(name))
    return 'vuetify-ds'

  if (
    CORE_SHELL_COMPONENTS.has(name)
    || file?.startsWith('@core/')
    || file?.startsWith('@layouts/')
    || file?.startsWith('layouts/')
  ) {
    return 'core-shell'
  }

  return 'domain-component'
}

export function resolveInspectableElement(rawTarget: Element | null): HTMLElement | null {
  if (!rawTarget || !(rawTarget instanceof Element))
    return null

  if (rawTarget.closest('[data-ds-inspector-ui]'))
    return null

  // Prefer nearest template-authored node or DS component root
  const dsTaggedOrLocated = rawTarget.closest<HTMLElement>('[data-ds-tag], [data-ds-loc]')
  if (dsTaggedOrLocated && dsTaggedOrLocated !== document.body && dsTaggedOrLocated !== document.documentElement)
    return dsTaggedOrLocated

  // Fallback for elements inside third-party / dynamic portals (e.g., VMenu / VDialog content)
  const vuetifyRoot = rawTarget.closest<HTMLElement>(
    '.v-btn, .v-card, .v-field, .v-chip, .v-alert, .v-list-item, .v-tab, .v-table, .v-expansion-panel, button, a, input, select, textarea, table',
  )

  if (vuetifyRoot)
    return vuetifyRoot

  return rawTarget instanceof HTMLElement ? rawTarget : null
}

function resolvePrimaryIdentity(el: HTMLElement): {
  displayName: string
  category: DsComponentCategory
  componentFile: string | null
  matchedInstance: any
} {
  const explicitTag = el.getAttribute('data-ds-tag')
  let cursor: any = getVueInstance(el)
  let ownerComponentInstance: any = null

  while (cursor) {
    const cName = getComponentName(cursor)
    if (cName && !INTERNAL_SKIP_COMPONENT_NAMES.has(cName)) {
      const hostEl = cursor.vnode?.el
      if (explicitTag && (cName === explicitTag || (explicitTag === 'IconBtn' && cName === 'VBtn'))) {
        ownerComponentInstance = cursor
        break
      }
      if (hostEl === el && !ownerComponentInstance) {
        ownerComponentInstance = cursor
        break
      }
    }
    cursor = cursor.parent
  }

  if (explicitTag) {
    const compFile = getComponentFile(ownerComponentInstance)

    return {
      displayName: explicitTag,
      category: classifyComponent(explicitTag, compFile),
      componentFile: compFile,
      matchedInstance: ownerComponentInstance,
    }
  }

  if (ownerComponentInstance) {
    const compName = getComponentName(ownerComponentInstance)
    const compFile = getComponentFile(ownerComponentInstance)
    if (compName && !compFile?.startsWith('pages/')) {
      return {
        displayName: compName,
        category: classifyComponent(compName, compFile),
        componentFile: compFile,
        matchedInstance: ownerComponentInstance,
      }
    }
  }

  // Class-based fallback if Vue prod instance el reference differs on wrapper
  if (el.classList.contains('ui-table-view'))
    return { displayName: 'UiTableView', category: 'project-ui', componentFile: 'components/ui/UiTableView.vue', matchedInstance: null }
  if (el.classList.contains('v-btn'))
    return { displayName: 'VBtn', category: 'vuetify-ds', componentFile: null, matchedInstance: null }
  if (el.classList.contains('v-card'))
    return { displayName: 'VCard', category: 'vuetify-ds', componentFile: null, matchedInstance: null }

  return {
    displayName: `<${el.tagName.toLowerCase()}>`,
    category: 'native-html',
    componentFile: null,
    matchedInstance: null,
  }
}

function extractPropsSummary(displayName: string, instance: any): DsPropEntry[] {
  if (!instance?.props)
    return []

  const rawPassed = instance.vnode?.props ?? {}
  const passedKeys = new Set(
    Object.keys(rawPassed).map(k => k.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())),
  )

  const defaultsForComp = VUETIFY_DEFAULTS_MAP[displayName] ?? {}
  const entries: DsPropEntry[] = []

  for (const key of INSPECTABLE_PROP_KEYS) {
    const val = instance.props[key]
    const isExplicit = passedKeys.has(key)
    if (isExplicit && val !== undefined && val !== null && val !== '') {
      entries.push({
        name: key,
        value: String(val),
        origin: 'explicit',
      })
    }
    else if (key in defaultsForComp && val !== undefined) {
      entries.push({
        name: key,
        value: String(val ?? defaultsForComp[key]),
        origin: 'default',
      })
    }
  }

  return entries.slice(0, 6)
}

function buildAncestors(el: HTMLElement): DsAncestorItem[] {
  const result: DsAncestorItem[] = []
  const seenElements = new Set<HTMLElement>()
  let current: HTMLElement | null = el.parentElement

  while (current && current !== document.body && result.length < 5) {
    if (current.hasAttribute('data-ds-tag') || current.classList.contains('ui-table-view') || current.classList.contains('v-card') || current.classList.contains('v-data-table')) {
      if (!seenElements.has(current)) {
        const info = resolvePrimaryIdentity(current)
        if (info.category !== 'native-html') {
          seenElements.add(current)
          result.push({
            label: info.displayName,
            category: info.category,
            sourceLoc: current.getAttribute('data-ds-loc'),
            element: current,
          })
        }
      }
    }
    current = current.parentElement
  }

  return result.reverse()
}

function hasDirectTextContent(el: HTMLElement): boolean {
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim())
      return true
  }

  return false
}

function isAccessibleButtonLabeled(el: HTMLElement): boolean {
  const ariaLabel = el.getAttribute('aria-label')?.trim()
  if (ariaLabel)
    return true

  const labelledBy = el.getAttribute('aria-labelledby')?.trim()
  if (labelledBy) {
    const refText = labelledBy
      .split(/\s+/)
      .map(id => document.getElementById(id)?.textContent?.trim() || '')
      .join(' ')
      .trim()

    if (refText)
      return true
  }

  const visibleText = (el.textContent || '').replace(/\s+/g, ' ').trim()

  return visibleText.length > 0
}

function detectInlineHardcodedColor(el: HTMLElement): string | null {
  const rawStyle = el.getAttribute('style')
  if (!rawStyle)
    return null

  // Strip CSS custom property assignments (e.g., --v-global-theme-primary: ...)
  const declarations = rawStyle
    .split(';')
    .map(part => part.trim())
    .filter(part => part && !part.startsWith('--'))

  for (const decl of declarations) {
    const [propRaw, valRaw] = decl.split(':')
    if (!propRaw || !valRaw)
      continue

    const prop = propRaw.trim().toLowerCase()
    const val = valRaw.trim()
    if (!['color', 'background', 'background-color', 'border-color', 'border'].includes(prop))
      continue

    if (val.includes('var(--v-'))
      continue

    if (/#[\da-f]{3,8}\b/i.test(val) || /\brgba?\s*\(/i.test(val))
      return `${prop}: ${val}`
  }

  return null
}

function isTransparentColor(cssColor: string): boolean {
  return !cssColor || cssColor === 'transparent' || cssColor === 'rgba(0, 0, 0, 0)'
}

function hasVisibleBoxShadow(boxShadow: string | null | undefined): boolean {
  if (!boxShadow || boxShadow === 'none')
    return false

  // Remove color functions and hex values so 0px 0px 0px 0px shadows from Vuetify elevation-0 are ignored
  const lengthsOnly = boxShadow
    .replace(/rgba?\([^)]*\)/gi, '')
    .replace(/hsla?\([^)]*\)/gi, '')
    .replace(/#[\da-f]{3,8}\b/gi, '')

  return /[1-9]\d*(?:\.\d+)?px|0\.\d+px/i.test(lengthsOnly)
}

function evaluateRules(
  el: HTMLElement,
  displayName: string,
  category: DsComponentCategory,
  sourceLoc: string | null,
  instance: any,
  computedStyle: CSSStyleDeclaration,
): DsAuditFinding[] {
  const findings: DsAuditFinding[] = []
  const tag = el.tagName.toLowerCase()

  // Documented sandbox / artwork exemptions in spec/design.md
  const inCreatePreviewStage = Boolean(el.closest('.create-preview-stage'))
  const inMarketingCanvas = Boolean(el.closest('.marketing-canvas'))
  const inMarketingInspector = Boolean(
    sourceLoc?.includes('components/marketing/')
    || el.closest('.marketing-builder, .marketing-element-properties'),
  )
  const inColorShowcase = Boolean(
    sourceLoc?.includes('design-system/color')
    || sourceLoc?.includes('create/')
    || sourceLoc?.includes('MarketingColorField'),
  )
  const inCodeBlock = Boolean(el.closest('pre, code, .code-frame, .code-highlight'))

  // 1. Raw HTML interactive / structural elements instead of DS components
  if (category === 'native-html') {
    if (
      tag === 'button'
      && !el.classList.contains('v-btn')
      && !el.classList.contains('v-tab')
      && !el.classList.contains('v-expansion-panel-title')
      && !inMarketingInspector
    ) {
      const isCustomListRow = el.classList.contains('chat-item') || el.classList.contains('template-item')
      if (isCustomListRow) {
        findings.push({
          id: 'raw-button-list-item',
          status: 'peluang-reuse',
          impact: 'low',
          title: 'Tombol baris custom di luar VListItem / VBtn',
          evidence: `<button class="${el.className}">`,
          ruleRef: 'spec/design.md §4 Lists & Navigation / Buttons',
          recommendation: 'Pertahankan hanya bila pola list spesifik template (mis. Chat); untuk daftar navigasi/aksi baru gunakan VListItem atau VBtn.',
        })
      }
      else {
        findings.push({
          id: 'raw-html-button',
          status: 'penyimpangan',
          impact: 'medium',
          title: 'Elemen <button> mentah, bukan VBtn / IconBtn',
          evidence: `<button>${(el.textContent || '').trim().slice(0, 32) || '(tanpa teks)'}</button>`,
          ruleRef: 'spec/design.md §4 Buttons & Actions',
          recommendation: 'Ganti dengan <VBtn> atau <IconBtn> agar memakai token button tema aktif (15px/500), rounded="pill", elevation="0", dan focus ring standar.',
        })
      }
    }

    if (
      (tag === 'input' || tag === 'select' || tag === 'textarea')
      && !el.closest('.v-input, .flatpickr-calendar')
      && el.getAttribute('type') !== 'file'
      && el.getAttribute('type') !== 'hidden'
    ) {
      findings.push({
        id: 'raw-form-control',
        status: 'penyimpangan',
        impact: 'medium',
        title: `Kontrol form <${tag}> mentah tanpa wrapper Vuetify`,
        evidence: `<${tag} type="${el.getAttribute('type') || 'text'}">`,
        ruleRef: 'spec/design.md §4 Forms & Inputs',
        recommendation: 'Gunakan VTextField, VSelect, VAutocomplete, UiAutoComplete, VTextarea, VCheckbox, atau VSwitch sesuai panduan pemilihan komponen.',
      })
    }

    if (tag === 'table' && !el.closest('.v-table')) {
      findings.push({
        id: 'raw-html-table',
        status: 'penyimpangan',
        impact: 'medium',
        title: 'Tabel HTML <table> mentah tanpa UiTableView / VTable',
        evidence: '<table> di luar .v-table',
        ruleRef: 'spec/design.md §4 Tables & Data Representation',
        recommendation: 'Gunakan UiTableView untuk halaman daftar, VDataTable untuk tabel interaktif, atau VTable untuk tabel statis agar header 13px uppercase dan padding 20px konsisten.',
      })
    }
  }

  // 2. Button rules (VBtn / IconBtn — exclude VTab which shares .v-btn in Vuetify)
  const isTabControl = displayName === 'VTab' || el.classList.contains('v-tab')
  if (!isTabControl && (displayName === 'VBtn' || displayName === 'IconBtn' || el.classList.contains('v-btn'))) {
    const isChatLauncher = el.classList.contains('chat-launcher')
    const isActionBtn = el.classList.contains('action-btn')
    const isCustomizerToggler = el.classList.contains('app-customizer-toggler')
    const inBtnGroup = Boolean(el.closest('.v-btn-toggle, .v-btn-group, .v-pagination, .v-date-picker'))

    // Zero elevation rule
    const boxShadow = computedStyle.boxShadow
    const propElevation = Number(instance?.props?.elevation ?? 0)
    if (!isChatLauncher && (hasVisibleBoxShadow(boxShadow) || propElevation > 0)) {
      findings.push({
        id: 'vbtn-elevation',
        status: 'penyimpangan',
        impact: 'medium',
        title: 'Tombol memiliki shadow / elevation > 0',
        evidence: propElevation > 0 ? `elevation="${propElevation}"` : `box-shadow: ${boxShadow}`,
        ruleRef: 'spec/design.md Baris 7 — Zero button elevation',
        recommendation: 'Hapus prop elevation atau box-shadow pada VBtn/IconBtn. Seluruh tombol wajib flat (elevation 0) kecuali .chat-launcher.',
      })
    }

    // Pill corner rule
    const radiusPx = Number.parseFloat(computedStyle.borderTopLeftRadius || '0')
    const rectHeight = el.getBoundingClientRect().height
    if (
      !inCreatePreviewStage
      && !isChatLauncher
      && !isActionBtn
      && !isCustomizerToggler
      && !inBtnGroup
      && rectHeight >= 24
      && radiusPx < Math.min(rectHeight / 2 - 2, 18)
    ) {
      findings.push({
        id: 'vbtn-non-pill',
        status: 'penyimpangan',
        impact: 'medium',
        title: 'Radius tombol bukan pill (999px)',
        evidence: `border-radius: ${computedStyle.borderTopLeftRadius}`,
        ruleRef: 'spec/design.md §4 Buttons & Actions — Shape pill',
        recommendation: 'Pastikan VBtn memakai default rounded="pill" kecuali di dalam VBtnToggle atau pola .action-btn tabel.',
      })
    }

    // Outlined button color rule
    const variant = instance?.props?.variant
    const color = instance?.props?.color
    const inDialogActions = Boolean(el.closest('.v-dialog .v-card-actions'))
    if (
      variant === 'outlined'
      && color
      && !['primary', 'primary-main', 'error', 'warning', 'success'].includes(String(color))
      && !(inDialogActions && color === 'secondary')
    ) {
      findings.push({
        id: 'vbtn-outlined-color',
        status: 'perlu-verifikasi',
        impact: 'low',
        title: `VBtn outlined memakai color="${color}"`,
        evidence: `variant="outlined" color="${color}"`,
        ruleRef: 'spec/design.md Baris 10 — Outlined button default primary',
        recommendation: 'Gunakan default color="primary" untuk VBtn outlined, kecuali aksi destruktif/status (error/warning/success) atau tombol Cancel di dalam VDialog (secondary).',
      })
    }

    // Accessible name on icon-only button
    if (!isAccessibleButtonLabeled(el)) {
      findings.push({
        id: 'icon-btn-missing-label',
        status: 'penyimpangan',
        impact: 'high',
        title: 'Tombol ikon tidak memiliki accessible name',
        evidence: `<${displayName}> tanpa teks atau aria-label`,
        ruleRef: 'spec/design.md §1 Iconography & AGENTS.md §8',
        recommendation: 'Tambahkan aria-label yang menjelaskan aksi tombol (mis. aria-label="Edit item") dan aria-hidden="true" pada VIcon dekoratif.',
      })
    }
  }

  // 3. Card surface rule
  if ((displayName === 'VCard' || el.classList.contains('v-card')) && isTransparentColor(computedStyle.backgroundColor)) {
    findings.push({
      id: 'vcard-transparent-surface',
      status: 'penyimpangan',
      impact: 'medium',
      title: 'Background VCard transparan (bukan token surface)',
      evidence: `background-color: ${computedStyle.backgroundColor}`,
      ruleRef: 'spec/design.md §4 Cards — VCard backgrounds use surface',
      recommendation: 'Gunakan warna semantic surface (#FFFFFF light / #18181B dark); tambahkan class bg-surface pada VCard outlined bila diperlukan.',
    })
  }

  // 4. Inline hardcoded hex/RGB color
  if (!inMarketingCanvas && !inColorShowcase && !inCreatePreviewStage) {
    const hardcodedStyle = detectInlineHardcodedColor(el)
    if (hardcodedStyle) {
      findings.push({
        id: 'inline-hardcoded-color',
        status: 'penyimpangan',
        impact: 'medium',
        title: 'Warna hardcoded pada inline style',
        evidence: hardcodedStyle,
        ruleRef: 'spec/design.md §3 Color Specification & AGENTS.md §6',
        recommendation: 'Ganti hex/RGB langsung dengan token tema semantic (primary, surface, on-surface, secondary, success, warning, error, info, atau grey-50 s/d grey-900).',
      })
    }
  }

  // 5. VRow double 24px gap check
  if ((displayName === 'VRow' || el.classList.contains('v-row')) && (el.classList.contains('gap-6') || el.classList.contains('ga-6'))) {
    findings.push({
      id: 'vrow-double-gap',
      status: 'penyimpangan',
      impact: 'medium',
      title: 'Gutter VRow digandakan dengan gap-6 / ga-6',
      evidence: `class="${el.className}"`,
      ruleRef: 'spec/design.md §1 Spacing Foundation & §4 Layout & Grid',
      recommendation: 'Hapus gap-6/ga-6 pada VRow karena VRow/VCol sudah menyediakan gutter 24px secara bawaan.',
    })
  }

  // 6. Typography token compliance on direct text nodes
  if (hasDirectTextContent(el) && !inCodeBlock && !inMarketingCanvas && !inCreatePreviewStage) {
    const fontFamily = computedStyle.fontFamily || ''
    const expectedStack = computedStyle.getPropertyValue('--ds-font').trim() || getFontOption('poppins').stack
    const familyName = (stack: string) => stack.split(',')[0].replace(/['"]/g, '').trim()
    const expectedFamily = familyName(expectedStack)
    if (fontFamily && familyName(fontFamily).toLowerCase() !== expectedFamily.toLowerCase() && !el.classList.contains('v-icon')) {
      findings.push({
        id: 'theme-font-mismatch',
        status: 'penyimpangan',
        impact: 'medium',
        title: `Font family bukan ${expectedFamily}`,
        evidence: `font-family: ${fontFamily.split(',')[0]}; tema aktif: ${expectedFamily}`,
        ruleRef: 'spec/design.md §2 Typography Specification',
        recommendation: `Gunakan font tema aktif ${expectedFamily} melalui token --ds-font dan utility tipografi Vuetify (.text-h1 s/d .text-caption).`,
      })
    }

    const fontSizePx = Math.round(Number.parseFloat(computedStyle.fontSize || '0') * 10) / 10
    const roundedInt = Math.round(fontSizePx)
    if (
      fontSizePx > 0
      && !DOCUMENTED_FONT_SIZES_PX.has(roundedInt)
      && !(inMarketingInspector && [10, 11, 12, 13].includes(roundedInt))
    ) {
      findings.push({
        id: 'undocumented-font-size',
        status: 'perlu-verifikasi',
        impact: 'low',
        title: `Ukuran teks ${fontSizePx}px di luar skala tipografi utama`,
        evidence: `font-size: ${computedStyle.fontSize} (line-height: ${computedStyle.lineHeight})`,
        ruleRef: 'spec/design.md §2 Typography Tokens Table',
        recommendation: 'Periksa apakah elemen ini dapat dipetakan ke utility standar (.text-h4 24px, .text-h5 18px, .text-body-1 15px, .text-body-2 13px, .text-caption 13px).',
      })
    }
  }

  // 7. Table cell padding & UiTableView reuse opportunity
  if ((tag === 'td' || tag === 'th') && el.closest('.v-data-table')) {
    const inDocApiTable = Boolean(el.closest('.base-component-doc'))
    const inNestedVariantAccordion = Boolean(el.closest('.v-expansion-panel-text'))
    const padStart = Math.round(Number.parseFloat(computedStyle.paddingInlineStart || computedStyle.paddingLeft || '0'))
    if (!inDocApiTable && !inNestedVariantAccordion && padStart !== 20 && !el.hasAttribute('colspan')) {
      findings.push({
        id: 'table-cell-padding',
        status: 'perlu-verifikasi',
        impact: 'medium',
        title: `Padding horizontal sel tabel ${padStart}px (standar 20px)`,
        evidence: `padding-inline: ${computedStyle.paddingInlineStart} / ${computedStyle.paddingInlineEnd}`,
        ruleRef: 'spec/design.md §4 Tables & Data Representation',
        recommendation: 'Pertahankan padding horizontal sel 20px dari variabel tabel bersama kecuali ada pengecualian resmi di spec/design.md.',
      })
    }
  }

  if (
    (displayName === 'VDataTable' || displayName === 'VDataTableServer')
    && !el.closest('.ui-table-view')
    && !sourceLoc?.startsWith('pages/components/')
    && !sourceLoc?.startsWith('components/design-system/')
  ) {
    findings.push({
      id: 'datatable-reuse-uitableview',
      status: 'peluang-reuse',
      impact: 'low',
      title: `${displayName} berdiri sendiri tanpa UiTableView`,
      evidence: `${displayName} di ${sourceLoc || 'halaman ini'}`,
      ruleRef: 'docs/components.md — Panduan pemilihan komponen',
      recommendation: 'Jika tabel halaman memerlukan header, tab, filter pencarian, dan pagination standar, pertimbangkan membungkusnya dengan UiTableView.',
    })
  }

  // 8. Page heading reuse opportunity for UiSectionHeader
  if (
    category === 'native-html'
    && ['h1', 'h2'].includes(tag)
    && !el.closest('.ui-section-header, .v-card, .v-dialog, header')
    && sourceLoc?.startsWith('pages/')
    && !sourceLoc?.includes('landing.vue')
    && !sourceLoc?.includes('create.vue')
  ) {
    findings.push({
      id: 'heading-reuse-section-header',
      status: 'peluang-reuse',
      impact: 'low',
      title: `Judul halaman <${tag}> belum memakai UiSectionHeader`,
      evidence: `<${tag}>${(el.textContent || '').trim().slice(0, 36)}</${tag}>`,
      ruleRef: 'docs/components.md — UiSectionHeader',
      recommendation: 'Pertimbangkan <UiSectionHeader title="..." title-class="text-h4"> agar tata letak judul, deskripsi, tombol back, dan slot actions seragam.',
    })
  }

  return findings
}

function resolveOverallStatus(findings: DsAuditFinding[]): DsAuditStatus {
  if (findings.some(f => f.status === 'penyimpangan'))
    return 'penyimpangan'
  if (findings.some(f => f.status === 'perlu-verifikasi'))
    return 'perlu-verifikasi'
  if (findings.some(f => f.status === 'peluang-reuse'))
    return 'peluang-reuse'

  return 'sesuai'
}

export function inspectDomElement(el: HTMLElement): DsInspectionResult {
  const { displayName, category, componentFile, matchedInstance } = resolvePrimaryIdentity(el)
  const sourceLoc = el.getAttribute('data-ds-loc') || el.closest('[data-ds-loc]')?.getAttribute('data-ds-loc') || componentFile
  const computedStyle = window.getComputedStyle(el)
  const findings = evaluateRules(el, displayName, category, sourceLoc, matchedInstance, computedStyle)
  const status = resolveOverallStatus(findings)

  return {
    element: el,
    displayName,
    htmlTag: el.tagName.toLowerCase(),
    category,
    categoryLabel: DS_CATEGORY_LABELS[category],
    status,
    statusLabel: DS_STATUS_META[status].label,
    sourceLoc,
    componentFile,
    propsSummary: extractPropsSummary(displayName, matchedInstance),
    tokens: {
      fontFamily: (computedStyle.fontFamily || '').split(',')[0].replace(/['"]/g, '').trim(),
      fontSize: computedStyle.fontSize,
      lineHeight: computedStyle.lineHeight,
      fontWeight: computedStyle.fontWeight,
      borderRadius: computedStyle.borderRadius,
      color: computedStyle.color,
      backgroundColor: computedStyle.backgroundColor,
      paddingInline: `${computedStyle.paddingInlineStart} / ${computedStyle.paddingInlineEnd}`,
      paddingBlock: `${computedStyle.paddingBlockStart} / ${computedStyle.paddingBlockEnd}`,
    },
    findings,
    ancestors: buildAncestors(el),
    rect: el.getBoundingClientRect(),
  }
}

export function scanCurrentPageDom(
  root: ParentNode = document.body,
  options: { includeShell?: boolean } = {},
): DsPageScanSummary {
  const includeShell = options.includeShell ?? false
  const pageMainRoot = !includeShell && root === document.body
    ? (document.querySelector<HTMLElement>('main.layout-page-content, main, .layout-blank') ?? document.body)
    : root

  const candidates = Array.from(
    pageMainRoot.querySelectorAll<HTMLElement>('[data-ds-tag], [data-ds-loc], button, input, select, textarea, table'),
  ).filter(el => {
    if (el.closest('[data-ds-inspector-ui]'))
      return false
    if (!includeShell && el.closest('.layout-navbar, .layout-vertical-nav, .layout-horizontal-nav, .layout-footer'))
      return false
    const rect = el.getBoundingClientRect()

    return rect.width > 0 && rect.height > 0
  })

  let sesuai = 0
  let penyimpangan = 0
  let peluangReuse = 0
  let perluVerifikasi = 0
  const seenFindingKeys = new Set<string>()
  const topFindings: DsPageScanSummary['topFindings'] = []

  // Cap scan at 400 visible nodes to keep main-thread budget well under 16ms
  const sample = candidates.slice(0, 400)
  for (const el of sample) {
    const res = inspectDomElement(el)
    if (res.status === 'sesuai')
      sesuai++
    else if (res.status === 'penyimpangan')
      penyimpangan++
    else if (res.status === 'peluang-reuse')
      peluangReuse++
    else
      perluVerifikasi++

    for (const finding of res.findings) {
      const dedupeKey = `${finding.id}::${res.sourceLoc || res.displayName}`
      if (!seenFindingKeys.has(dedupeKey) && topFindings.length < 25) {
        seenFindingKeys.add(dedupeKey)
        topFindings.push({
          element: el,
          displayName: res.displayName,
          sourceLoc: res.sourceLoc,
          finding,
        })
      }
    }
  }

  const impactRank: Record<DsImpactLevel, number> = { high: 0, medium: 1, low: 2 }
  topFindings.sort((a, b) => impactRank[a.finding.impact] - impactRank[b.finding.impact])

  return {
    totalInspected: sample.length,
    sesuai,
    penyimpangan,
    peluangReuse,
    perluVerifikasi,
    topFindings,
  }
}

export function buildAuditSkillPrompt(routePath: string, target?: DsInspectionResult | null): string {
  if (target) {
    const locPart = target.sourceLoc ? ` (${target.sourceLoc})` : ''
    const findingHint = target.findings.length
      ? ` Fokus verifikasi pada temuan runtime: ${target.findings.map(f => f.title).join('; ')}.`
      : ''

    return `Gunakan $audit-page-design-system untuk audit route ${routePath} dengan fokus komponen ${target.displayName}${locPart} terhadap spec/design.md.${findingHint}`
  }

  return `Gunakan $audit-page-design-system untuk audit komponen dan token pada route ${routePath} terhadap spec/design.md.`
}
