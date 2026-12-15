<script setup lang="ts">
import { useTheme } from 'vuetify'
import LandingCardsShowcase from '@/components/design-system/landing/LandingCardsShowcase.vue'
import LandingCrudShowcase from '@/components/design-system/landing/LandingCrudShowcase.vue'
import LandingFormStepperShowcase from '@/components/design-system/landing/LandingFormStepperShowcase.vue'
import LandingFoundationsShowcase from '@/components/design-system/landing/LandingFoundationsShowcase.vue'
import { useDsInspectorState } from '@/composables/useDesignSystemInspector'
import DesignSystemThemeStage from '@/layouts/components/DesignSystemThemeStage.vue'
import NavbarDesignSystemSearch from '@/layouts/components/NavbarDesignSystemSearch.vue'
import NavbarDesignSystemThemeSwitcher from '@/layouts/components/NavbarDesignSystemThemeSwitcher.vue'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'
import mainNavItems from '@/navigation/vertical'
import { getBrandThemeColors, staticPrimaryColor } from '@/plugins/vuetify/theme'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import tablePageSkillSource from '../.agents/skills/table-page-builder/SKILL.md?raw'
import auditPageSkillSource from '../.agents/skills/audit-page-design-system/SKILL.md?raw'

definePageMeta({
  layout: 'blank',
  public: true,
})

useHead({
  title: 'Design System — Materio Designer',
})

interface BrandPreset {
  id: string
  label: string
  hex: string
}

interface CatalogEntry {
  title: string
  group: string
  to: { name: string }
  icon: string
}

const runtimeConfig = useRuntimeConfig()
const vuetifyTheme = useTheme()
const { isActive: isInspectorActive, setInspectorActive } = useDsInspectorState()
const { activePresetId, activePreset } = useDesignSystemTheme()

const defaultBrandHex = computed(() => {
  const configured = String(runtimeConfig.public.brandPrimary || staticPrimaryColor).trim()
  return getBrandThemeColors(configured).primary
})

const brandPresets = computed<BrandPreset[]>(() => [
  { id: 'materio', label: 'Materio Green', hex: defaultBrandHex.value },
  { id: 'ocean', label: 'Ocean Blue', hex: '#0F6CBD' },
  { id: 'violet', label: 'Iris Violet', hex: '#6E3FF3' },
  { id: 'teal', label: 'Jade Teal', hex: '#0D9488' },
  { id: 'amber', label: 'Terracotta', hex: '#C84B31' },
])

const activeTab = ref<'cards' | 'crud' | 'foundations' | 'stepper'>('cards')
const selectedHex = ref(vuetifyTheme.current.value.colors.primary || defaultBrandHex.value)
const catalogSearch = ref('')

watch(
  activePresetId,
  (presetId) => {
    selectedHex.value = presetId === 'materio'
      ? defaultBrandHex.value
      : getBrandThemeColors(activePreset.value.values.brandHex, false).primary
  },
  { immediate: true },
)

const snackbarOpen = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'primary' | 'error'>('primary')

// Copy button accessible state (follows modern-web-guidance copy-button)
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
const liveCopyAnnouncement = ref('')
let lastAnnouncedCopy = ''
let copyTimer: ReturnType<typeof setTimeout> | undefined

const headerLinks = [
  { label: 'Overview', to: '/landing', current: true },
  { label: 'Design System', to: '/design-system', current: false },
  { label: 'UI Kit', to: '/showcase', current: false },
  { label: 'Create', to: '/create', current: false },
]

const setupPrompt = 'Follow NEW_PROJECT_SETUP.md and help me configure this clone for a new application. Read the applicable AGENTS.md instructions and spec/design.md before changing code or UI. Ask for missing product decisions, then make the agreed setup changes and report required environment variables and validation results.'
const setupCopyStatus = ref('')
const setupCopyFailed = ref(false)
const skills = [{
  name: tablePageSkillSource.match(/^name: (.+)$/m)?.[1] || 'table-page-builder',
  description: tablePageSkillSource.match(/^description: (.+)$/m)?.[1] || '',
  examplePrompt: 'Use $table-page-builder in Materio Designer to plan a class roster page with search, status filters, pagination, and row actions. Reuse UiTableView and the existing design tokens. Ask me which mobile layout I want and resolve any missing product decisions before implementation.',
  components: ['UiTableView', 'VDialog', 'VSnackbar'],
  categories: ['UI/UX design', 'Page builder'],
  author: 'Juliarta Arya',
}, {
  name: auditPageSkillSource.match(/^name: (.+)$/m)?.[1] || 'audit-page-design-system',
  description: 'Audit a Materio Designer page against spec/design.md. Inventory its components and tokens, trace defaults and local overrides, and report findings with source references.',
  examplePrompt: 'Use $audit-page-design-system to audit /page-template/crud-page in Materio Designer against spec/design.md. List the components and design tokens in use, trace their defaults and local overrides, and report any mismatches with file and line references.',
  components: ['UiTableView', 'UiSectionHeader', 'Vuetify'],
  categories: ['UI/UX design', 'Design system audit'],
  author: 'Juliarta Arya',
}]
const setupSteps = [
  { title: 'Clone the starter', description: 'Clone the Materio Designer repository and open the project in your editor.', icon: 'ri-git-repository-line' },
  { title: 'Gather your project details', description: 'Prepare the app name, audience, pages, brand color, and optional logo or favicon.', icon: 'ri-palette-line' },
  { title: 'Ask your AI agent', description: 'Copy the prompt and share what you know. The agent will ask about missing decisions.', icon: 'ri-chat-3-line' },
  { title: 'Run and review together', description: 'Work with the agent to configure, run, and validate the project.', icon: 'ri-check-double-line' },
]

interface InspectorSpecimen {
  id: 'sesuai' | 'penyimpangan' | 'verifikasi' | 'reuse'
  statusLabel: string
  color: 'success' | 'error' | 'warning' | 'info'
  icon: string
  componentName: string
  categoryLabel: string
  sourceLoc: string
  ancestors: string[]
  impactLabel: string
  ruleTitle: string
  evidence: string
  ruleRef: string
  recommendation: string
  typographyToken: string
  geometryToken: string
  propsList: Array<{ label: string; isDefault?: boolean }>
  samplePrompt: string
}

const inspectorSpecimens: InspectorSpecimen[] = [
  {
    id: 'sesuai',
    statusLabel: 'Sesuai DS',
    color: 'success',
    icon: 'ri-checkbox-circle-line',
    componentName: 'VBtn',
    categoryLabel: 'Vuetify DS',
    sourceLoc: 'pages/page-template/order.vue:42',
    ancestors: ['UiSectionHeader', 'VBtn'],
    impactLabel: 'verified',
    ruleTitle: 'Component contract and runtime tokens match specification',
    evidence: 'rounded="pill" · elevation="0" · color="primary"',
    ruleRef: 'spec/design.md §4 Buttons & Actions',
    recommendation: 'Inherits Poppins 15px medium button typography, semantic primary fill, white on-primary foreground, and flat zero elevation.',
    typographyToken: 'Poppins 15px / 22px (500)',
    geometryToken: 'r = 999px (pill) · elevation = 0',
    propsList: [
      { label: 'color=primary', isDefault: true },
      { label: 'rounded=pill', isDefault: true },
      { label: 'elevation=0', isDefault: true },
    ],
    samplePrompt: 'Gunakan $audit-page-design-system untuk audit route /page-template/order dengan fokus komponen VBtn (pages/page-template/order.vue:42) terhadap spec/design.md.',
  },
  {
    id: 'penyimpangan',
    statusLabel: 'Penyimpangan',
    color: 'error',
    icon: 'ri-error-warning-line',
    componentName: '<button>',
    categoryLabel: 'HTML Markup',
    sourceLoc: 'pages/legacy-form.vue:19',
    ancestors: ['VCard', 'VCardText', '<button>'],
    impactLabel: 'medium',
    ruleTitle: 'Raw <button> element bypasses VBtn / IconBtn tokens',
    evidence: '<button class="custom-submit">Submit</button>',
    ruleRef: 'spec/design.md §4 Buttons & Actions',
    recommendation: 'Replace with <VBtn color="primary"> or <IconBtn aria-label="..."> to inherit pill corners, zero elevation, and visible focus rings.',
    typographyToken: 'System 14px / 18px (400)',
    geometryToken: 'r = 4px · px = 10px / 10px',
    propsList: [
      { label: 'native HTML tag' },
      { label: 'non-pill radius' },
    ],
    samplePrompt: 'Gunakan $audit-page-design-system untuk audit route /legacy-form dengan fokus elemen <button> (pages/legacy-form.vue:19) terhadap spec/design.md.',
  },
  {
    id: 'verifikasi',
    statusLabel: 'Perlu verifikasi',
    color: 'warning',
    icon: 'ri-alert-line',
    componentName: 'VBtn',
    categoryLabel: 'Vuetify DS',
    sourceLoc: 'pages/reports.vue:88',
    ancestors: ['VCard', 'VBtn'],
    impactLabel: 'low',
    ruleTitle: 'Outlined button overrides default primary color',
    evidence: 'variant="outlined" color="info"',
    ruleRef: 'spec/design.md Line 10 — Outlined button default',
    recommendation: 'Outlined buttons default to primary border and text; confirm whether status-specific emphasis is intentional here.',
    typographyToken: 'Poppins 15px / 22px (500)',
    geometryToken: 'r = 999px (pill) · elevation = 0',
    propsList: [
      { label: 'variant=outlined' },
      { label: 'color=info' },
      { label: 'rounded=pill', isDefault: true },
    ],
    samplePrompt: 'Gunakan $audit-page-design-system untuk audit route /reports dengan fokus VBtn outlined (pages/reports.vue:88) terhadap spec/design.md.',
  },
  {
    id: 'reuse',
    statusLabel: 'Peluang reuse',
    color: 'info',
    icon: 'ri-information-line',
    componentName: 'VDataTable',
    categoryLabel: 'Vuetify DS',
    sourceLoc: 'pages/students.vue:64',
    ancestors: ['VCard', 'VDataTable'],
    impactLabel: 'low',
    ruleTitle: 'Standalone VDataTable without UiTableView wrapper',
    evidence: 'VDataTable + manual search toolbar',
    ruleRef: 'docs/components.md — Component selection guide',
    recommendation: 'Wrap listing pages that combine headers, tabs, filters, and pagination in UiTableView for consistent layout and mobile handling.',
    typographyToken: 'Poppins 13px header / 15px cell',
    geometryToken: 'cell px = 20px · row = 50px',
    propsList: [
      { label: 'itemsPerPage=10' },
      { label: 'hover=true' },
    ],
    samplePrompt: 'Gunakan $audit-page-design-system untuk audit route /students dengan fokus reuse UiTableView pada VDataTable (pages/students.vue:64) terhadap spec/design.md.',
  },
]

const inspectorWorkflowCards = [
  {
    step: '01',
    title: 'Toggle from any route',
    shortcut: 'Alt + Shift + D',
    icon: 'ri-focus-3-line',
    description: 'Open DS Audit on both default and blank layouts. Dock the pill to any corner; it automatically clears floating chat launchers.',
  },
  {
    step: '02',
    title: 'Hover, click to pin, traverse',
    shortcut: 'Click · Esc',
    icon: 'ri-pushpin-line',
    description: 'Glide across elements for live token checks, click to lock the HUD without firing page actions, and step up parent components.',
  },
  {
    step: '03',
    title: 'Scan page or hand off to AI',
    shortcut: 'Ringkasan',
    icon: 'ri-file-list-3-line',
    description: 'Count compliant versus flagged nodes across page content or shell chrome, then copy a pre-filled $audit-page-design-system prompt.',
  },
]

const activeSpecimenId = ref<InspectorSpecimen['id']>('sesuai')
const activeSpecimen = computed(
  () => inspectorSpecimens.find(item => item.id === activeSpecimenId.value) || inspectorSpecimens[0],
)

const inspectorEnvSnippet = 'APP_ENV=staging\nNUXT_PUBLIC_DS_INSPECTOR=true'
const inspectorCopyStatus = ref('')
const inspectorCopyFailed = ref(false)

const showcaseTabs = [
  { value: 'cards', label: 'Cards', icon: 'ri-layout-masonry-line' },
  { value: 'crud', label: 'CRUD & Table', icon: 'ri-table-line' },
  { value: 'foundations', label: 'Foundations', icon: 'ri-palette-line' },
  { value: 'stepper', label: 'Stepper & Form', icon: 'ri-list-check-2' },
] as const

const isCustomPreset = computed(
  () => selectedHex.value.toLowerCase() !== defaultBrandHex.value.toLowerCase(),
)

const applyBrandColor = (hex: string) => {
  const derived = getBrandThemeColors(hex, false)
  selectedHex.value = derived.primary

  for (const mode of ['light', 'dark'] as const) {
    const targetColors = vuetifyTheme.themes.value[mode]?.colors
    if (targetColors) {
      Object.assign(targetColors, getBrandThemeColors(hex, mode === 'dark'))
    }
  }
}

const resetBrandColor = () => {
  applyBrandColor(defaultBrandHex.value)
  notify(`Brand color reset to default (${defaultBrandHex.value}).`)
}

const legacyClipboardWrite = (text: string) => {
  const previousFocus = document.activeElement as HTMLElement | null
  const field = Object.assign(document.createElement('textarea'), { value: text })
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  }
  finally {
    field.remove()
    previousFocus?.focus({ preventScroll: true })
  }
}

const copySetupPrompt = async () => {
  let copied = false
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(setupPrompt)
    copied = true
  }
  catch {
    try { copied = legacyClipboardWrite(setupPrompt) }
    catch { copied = false }
  }
  setupCopyFailed.value = !copied
  setupCopyStatus.value = copied ? 'Prompt copied.' : 'Copy failed. Select the prompt text and copy it manually.'
  snackbarColor.value = copied ? 'primary' : 'error'
  snackbarText.value = setupCopyStatus.value
  snackbarOpen.value = true
}

const toggleLandingInspector = (event: MouseEvent) => {
  setInspectorActive(undefined, event.detail === 0)
}

const copyInspectorEnv = async () => {
  let copied = false
  try {
    if (!navigator.clipboard?.writeText)
      throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(inspectorEnvSnippet)
    copied = true
  }
  catch {
    try { copied = legacyClipboardWrite(inspectorEnvSnippet) }
    catch { copied = false }
  }
  inspectorCopyFailed.value = !copied
  inspectorCopyStatus.value = copied ? 'Copied .env flag.' : 'Copy failed. Use APP_ENV=staging and NUXT_PUBLIC_DS_INSPECTOR=true.'
  snackbarColor.value = copied ? 'primary' : 'error'
  snackbarText.value = inspectorCopyStatus.value
  snackbarOpen.value = true
}

const copyExamplePrompt = async (promptText: string, successMessage: string) => {
  let copied = false
  try {
    if (!navigator.clipboard?.writeText)
      throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(promptText)
    copied = true
  }
  catch {
    try { copied = legacyClipboardWrite(promptText) }
    catch { copied = false }
  }
  snackbarColor.value = copied ? 'primary' : 'error'
  snackbarText.value = copied ? successMessage : 'Copy failed. The clipboard is unavailable.'
  snackbarOpen.value = true
}

const copySpecimenPrompt = () => copyExamplePrompt(
  activeSpecimen.value.samplePrompt,
  `Copied audit prompt for ${activeSpecimen.value.componentName}.`,
)

const copyEnvConfig = async () => {
  const envSnippet = `NUXT_PUBLIC_BRAND_PRIMARY="${selectedHex.value.toUpperCase()}"`
  clearTimeout(copyTimer)
  copyState.value = 'idle'

  let ok = false
  try {
    if (!navigator.clipboard?.writeText)
      throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(envSnippet)
    ok = true
  }
  catch {
    ok = legacyClipboardWrite(envSnippet)
  }

  copyState.value = ok ? 'copied' : 'failed'
  let statusMsg = ok ? `Copied ${envSnippet}` : 'Copy failed — clipboard permission denied'
  if (statusMsg === lastAnnouncedCopy)
    statusMsg += '\u00A0'
  lastAnnouncedCopy = statusMsg
  liveCopyAnnouncement.value = statusMsg

  snackbarColor.value = ok ? 'primary' : 'error'
  snackbarText.value = statusMsg.trim()
  snackbarOpen.value = true

  copyTimer = setTimeout(() => {
    copyState.value = 'idle'
    liveCopyAnnouncement.value = ''
  }, 2200)
}

onBeforeUnmount(() => {
  clearTimeout(copyTimer)
})

const notify = (message: string) => {
  snackbarColor.value = 'primary'
  snackbarText.value = message
  snackbarOpen.value = true
}

const filterCatalog = (search: string) => {
  const query = (search || '').trim().toLowerCase()

  return mainNavItems
    .filter(item => 'children' in item && Array.isArray(item.children))
    .map(group => {
      const children = (group as { title: string; icon?: { icon: string }; children: { title: string; to: { name: string } }[] }).children
      const groupIcon = (group as { icon?: { icon: string } }).icon?.icon || 'ri-circle-line'
      const entries: CatalogEntry[] = children
        .filter(child => !query || `${group.title} ${child.title}`.toLowerCase().includes(query))
        .map(child => ({
          title: child.title,
          group: group.title,
          to: child.to,
          icon: groupIcon,
        }))

      return {
        title: group.title,
        totalCount: children.length,
        entries,
      }
    })
    .filter(group => group.entries.length > 0)
}
const catalogGroups = computed(() => filterCatalog(catalogSearch.value))
</script>

<template>
  <DesignSystemThemeStage :enabled="true">
    <div class="landing-page bg-background text-high-emphasis">
    <!-- Top Site Header -->
    <header class="landing-header bg-surface border-b">
      <div class="landing-container landing-header__inner d-flex align-center justify-space-between gap-4">
        <div class="d-flex align-center gap-6 min-w-0">
          <NuxtLink
            to="/landing"
            class="landing-brand d-inline-flex align-center text-decoration-none"
          >
            <VNodeRenderer :nodes="themeConfig.app.logo" />
          </NuxtLink>

          <nav aria-label="Primary" class="d-none d-md-flex align-center gap-1">
            <NuxtLink
              v-for="link in headerLinks"
              :key="link.to"
              :to="link.to"
              :aria-current="link.current ? 'page' : undefined"
              class="landing-nav-link text-body-2 px-3 py-2 rounded text-decoration-none"
            >
              {{ link.label }}
            </NuxtLink>
          </nav>
        </div>

        <div class="d-flex align-center gap-1 gap-sm-2">
          <NavbarDesignSystemSearch />
          <IconBtn href="https://github.com/yayajack123/materio-designer" target="_blank" rel="noopener noreferrer" aria-label="Materio Designer on GitHub (opens in a new tab)"><VIcon icon="ri-github-fill" aria-hidden="true" /></IconBtn>
          <NavbarDesignSystemThemeSwitcher />
          <NavbarThemeSwitcher />

          <VBtn
            size="small"
            color="primary"
            class="d-none d-sm-inline-flex"
            :to="{ name: 'components-buttons' }"
          >
            Browse docs
          </VBtn>

          <!-- Mobile navigation menu -->
          <VMenu location="bottom end">
            <template #activator="{ props: menuProps }">
              <IconBtn
                v-bind="menuProps"
                class="d-md-none"
                aria-label="Open navigation menu"
              >
                <VIcon icon="ri-menu-line" aria-hidden="true" />
              </IconBtn>
            </template>
            <VList density="comfortable" min-width="200">
              <VListItem
                v-for="link in headerLinks"
                :key="link.to"
                :to="link.to"
                :active="link.current"
                :aria-current="link.current ? 'page' : undefined"
              >
                <VListItemTitle>{{ link.label }}</VListItemTitle>
              </VListItem>
            </VList>
          </VMenu>
        </div>
      </div>
    </header>

    <main>
      <!-- Hero Section (Putih / surface) -->
      <section class="landing-hero bg-surface py-10 py-md-14">
        <div class="landing-container">
          <VRow justify="center">
            <VCol cols="12" lg="9" class="text-center">
              <h1 class="landing-hero__title font-weight-medium mb-4">
                Build consistent interfaces with Materio Designer.
              </h1>
              <p class="landing-hero__subtitle text-body-1 text-medium-emphasis mx-auto mb-6">
                Foundational Poppins typography, semantic light and dark tokens, documented components, and ready-to-adapt CRUD templates in one Nuxt 3 starter.
              </p>

              <div class="d-flex flex-wrap align-center justify-center gap-3">
                <VBtn
                  color="primary"
                  prepend-icon="ri-layout-grid-line"
                  :to="{ name: 'components-buttons' }"
                >
                  Browse components
                </VBtn>
                <VBtn
                  variant="outlined"
                  prepend-icon="ri-palette-line"
                  :to="{ name: 'design-system-typography' }"
                >
                  Explore foundations
                </VBtn>
              </div>
            </VCol>
          </VRow>
        </div>
      </section>

      <!-- Visual Signature: Tabbed Interactive Showcase + Live Theme Controls (Putih / surface) -->
      <section aria-label="Interactive component showcase" class="bg-surface pb-12">
        <div class="landing-container">
          <div class="showcase-shell bg-surface border rounded overflow-hidden">
            <!-- Showcase Toolbar -->
            <div class="showcase-toolbar d-flex flex-wrap align-center justify-space-between gap-4 px-4 px-md-6 pt-3 border-b">
              <VTabs
                v-model="activeTab"
                show-arrows
                class="landing-showcase-tabs"
                aria-label="Showcase examples"
              >
                <VTab
                  v-for="tab in showcaseTabs"
                  :id="`landing-tab-${tab.value}`"
                  :key="tab.value"
                  :value="tab.value"
                  class="text-body-2 font-weight-medium"
                >
                  <VIcon start :icon="tab.icon" size="18" aria-hidden="true" />
                  {{ tab.label }}
                </VTab>
              </VTabs>

              <!-- Live Brand Color Presets & Env Copy -->
              <div class="showcase-brand-controls d-flex flex-wrap align-center gap-2 pb-3 pb-md-2">
                <span class="text-caption text-medium-emphasis me-1">Brand:</span>
                <div
                  role="group"
                  aria-label="Live brand primary color presets"
                  class="d-flex align-center gap-1"
                >
                  <button
                    v-for="preset in brandPresets"
                    :key="preset.id"
                    type="button"
                    class="brand-swatch-btn"
                    :aria-label="`Apply ${preset.label} (${preset.hex})`"
                    :aria-pressed="selectedHex.toLowerCase() === preset.hex.toLowerCase()"
                    @click="applyBrandColor(preset.hex)"
                  >
                    <span
                      class="brand-swatch-dot"
                      :style="{ backgroundColor: preset.hex }"
                      aria-hidden="true"
                    >
                      <VIcon
                        v-if="selectedHex.toLowerCase() === preset.hex.toLowerCase()"
                        icon="ri-check-line"
                        size="14"
                        color="white"
                      />
                    </span>
                  </button>
                </div>

                <VBtn
                  v-if="isCustomPreset"
                  type="button"
                  size="small"
                  variant="text"
                  color="secondary"
                  prepend-icon="ri-refresh-line"
                  @click="resetBrandColor"
                >
                  Reset
                </VBtn>

                <span class="copy-env-wrap d-inline-flex align-center">
                  <VBtn
                    type="button"
                    size="small"
                    variant="outlined"
                    :color="copyState === 'failed' ? 'error' : 'primary'"
                    :data-copied="copyState === 'copied' ? '' : undefined"
                    :data-failed="copyState === 'failed' ? '' : undefined"
                    @click="copyEnvConfig"
                  >
                    <VIcon
                      start
                      :icon="copyState === 'copied' ? 'ri-check-line' : 'ri-file-copy-line'"
                      size="16"
                      aria-hidden="true"
                    />
                    {{ copyState === 'copied' ? 'Copied .env' : 'Copy .env' }}
                  </VBtn>
                  <span class="sr-only" role="status">{{ liveCopyAnnouncement }}</span>
                </span>
                <VBtn
                  size="small"
                  variant="tonal"
                  color="primary"
                  prepend-icon="ri-equalizer-2-line"
                  :to="{ path: '/create', query: isCustomPreset ? { brand: selectedHex.replace(/^#/, '') } : undefined }"
                >
                  Open Create
                </VBtn>
              </div>
            </div>

            <!-- Showcase Panels (v-show preserves user state across tab changes) -->
            <div class="showcase-stage bg-background">
              <div
                v-show="activeTab === 'cards'"
                role="tabpanel"
                aria-labelledby="landing-tab-cards"
              >
                <p id="showcase-gallery-hint" class="showcase-gallery-hint text-body-2 text-medium-emphasis px-4 pt-4 mb-0">
                  Scroll sideways to explore all components.
                </p>
                <div class="showcase-gallery-frame">
                  <div class="showcase-gallery-viewport pa-4 pa-md-6" role="region" aria-label="Component card gallery" tabindex="0">
                    <LandingCardsShowcase gallery @notify="notify" />
                  </div>
                </div>
              </div>

              <div
                v-show="activeTab === 'crud'"
                role="tabpanel"
                aria-labelledby="landing-tab-crud"
              >
                <div class="pa-4 pa-md-6">
                  <LandingCrudShowcase @notify="notify" />
                </div>
              </div>

              <div
                v-show="activeTab === 'foundations'"
                role="tabpanel"
                aria-labelledby="landing-tab-foundations"
              >
                <div class="pa-4 pa-md-6">
                  <LandingFoundationsShowcase />
                </div>
              </div>

              <div
                v-show="activeTab === 'stepper'"
                role="tabpanel"
                aria-labelledby="landing-tab-stepper"
              >
                <div class="pa-4 pa-md-6">
                  <LandingFormStepperShowcase @notify="notify" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Quick Setup Section (Soft / background) -->
      <section id="quick-setup" aria-labelledby="quick-setup-heading" class="quick-setup bg-background py-10 py-md-14 border-t">
        <div class="landing-container">
          <div class="mb-8">
            <h2 id="quick-setup-heading" class="text-h4 font-weight-medium mb-2">Quick setup</h2>
            <p class="text-body-1 text-medium-emphasis mb-0 landing-pretty-copy">Start a new project with your AI agent. Bring your ideas and the agent can help configure the starter.</p>
          </div>
          <VRow align="center">
            <VCol cols="12" md="6">
              <ol class="setup-steps">
                <li v-for="(step, index) in setupSteps" :key="step.title" class="setup-step">
                  <VAvatar color="primary" variant="tonal" rounded size="40" aria-hidden="true"><VIcon :icon="step.icon" size="20" /></VAvatar>
                  <div><h3 class="text-h5 font-weight-medium mb-1">{{ index + 1 }}. {{ step.title }}</h3><p class="text-body-2 text-medium-emphasis mb-0">{{ step.description }}</p></div>
                </li>
              </ol>
            </VCol>
            <VCol cols="12" md="6">
              <VCard variant="outlined" class="bg-surface setup-prompt-card" :elevation="0">
                <VCardText class="pa-6">
                  <div class="d-flex align-start justify-space-between flex-wrap gap-3 mb-4">
                    <div><h3 class="text-h5 font-weight-medium mb-1">Start with your AI agent</h3><p class="text-body-2 text-medium-emphasis mb-0">Paste this prompt after opening the cloned project.</p></div>
                    <VAvatar color="primary" variant="tonal" rounded size="40" aria-hidden="true"><VIcon icon="ri-sparkling-line" size="20" /></VAvatar>
                  </div>
                  <div class="setup-prompt pa-4 rounded border text-body-1">{{ setupPrompt }}</div>
                  <div class="d-flex align-center flex-wrap gap-3 mt-5">
                    <VBtn color="primary" prepend-icon="ri-file-copy-line" @click="copySetupPrompt">Copy prompt</VBtn>
                    <span v-if="setupCopyStatus" role="status" class="text-body-2" :class="setupCopyFailed ? 'text-error' : 'text-success'">{{ setupCopyStatus }}</span>
                  </div>
                  <p class="text-body-2 text-medium-emphasis mt-5 mb-0">The full setup guide is in <code>NEW_PROJECT_SETUP.md</code> in the repository.</p>
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </div>
      </section>

      <!-- Skills Section (Putih / surface) -->
      <section id="skills" aria-labelledby="skills-heading" class="bg-surface py-10 py-md-14 border-t">
        <div class="landing-container">
          <div class="mb-6">
            <h2 id="skills-heading" class="text-h4 font-weight-medium mb-2">Skills</h2>
          </div>
          <VRow>
            <VCol v-for="skill in skills" :key="skill.name" cols="12" md="6">
              <VCard variant="outlined" class="bg-surface" :elevation="0" height="100%">
                <VCardText class="d-flex flex-column h-100 pa-6">
                  <h3 class="text-h5 font-weight-medium mb-3">{{ skill.name }}</h3>
                  <p class="skill-description text-body-1 text-medium-emphasis mb-6">{{ skill.description }}</p>
                  <div class="mb-5">
                    <h4 class="text-body-2 font-weight-medium mb-2">Components used</h4>
                    <div class="d-flex flex-wrap gap-2">
                      <VChip v-for="component in skill.components" :key="component" color="primary" variant="tonal" size="small">{{ component }}</VChip>
                    </div>
                  </div>
                  <div class="mb-5">
                    <h4 class="text-body-2 font-weight-medium mb-2">Category</h4>
                    <div class="d-flex flex-wrap gap-2">
                      <VChip v-for="category in skill.categories" :key="category" color="secondary" variant="tonal" size="small">{{ category }}</VChip>
                    </div>
                  </div>
                  <div class="d-flex flex-wrap align-center justify-space-between gap-3 mt-auto">
                    <p class="text-body-2 text-medium-emphasis mb-0">Author: <span class="text-high-emphasis">{{ skill.author }}</span></p>
                    <VBtn
                      size="small"
                      variant="outlined"
                      color="primary"
                      prepend-icon="ri-file-copy-line"
                      :aria-label="`Copy example prompt for ${skill.name}`"
                      @click="copyExamplePrompt(skill.examplePrompt, `Copied example prompt for ${skill.name}.`)"
                    >
                      Copy example prompt
                    </VBtn>
                  </div>
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </div>
      </section>

      <!-- Live Design System Inspector Section (Soft / background) -->
      <section id="inspector" aria-labelledby="inspector-heading" class="bg-background py-10 py-md-14 border-t">
        <div class="landing-container">
          <!-- Section Header + Live Overlay Actions -->
          <VRow class="align-end mb-8">
            <VCol cols="12" lg="7">
              <h2 id="inspector-heading" class="landing-section-title text-h4 font-weight-medium mb-2">
                Live design system inspector
              </h2>
              <p class="text-body-1 text-medium-emphasis mb-0 landing-pretty-copy">
                Point at any rendered element in development, staging, or preview builds to verify component contracts, prop overrides, and computed tokens with zero production bundle overhead.
              </p>
            </VCol>
            <VCol cols="12" lg="5" class="d-flex flex-wrap align-center justify-lg-end gap-3">
              <VBtn
                v-if="runtimeConfig.public.dsInspector"
                color="primary"
                prepend-icon="ri-focus-3-line"
                data-ds-inspector-control="true"
                :aria-pressed="isInspectorActive"
                @click="toggleLandingInspector"
              >
                {{ isInspectorActive ? 'Stop live inspector' : 'Try live inspector' }}
              </VBtn>
              <VBtn
                variant="outlined"
                color="primary"
                prepend-icon="ri-file-copy-line"
                @click="copyInspectorEnv"
              >
                Copy .env flag
              </VBtn>
            </VCol>
          </VRow>

          <!-- Interactive X-Ray Specimen Workbench -->
          <VCard
            variant="outlined"
            class="bg-surface inspector-workbench overflow-hidden mb-6"
            :elevation="0"
          >
            <!-- Workbench Top Chrome Bar -->
            <div class="inspector-workbench__bar px-4 px-md-6 py-3 border-b d-flex flex-wrap align-center justify-space-between gap-3">
              <div
                class="d-flex flex-wrap align-center gap-2"
                role="group"
                aria-label="Inspection status specimens"
              >
                <span class="text-caption text-medium-emphasis me-1">Status lens:</span>
                <VChip
                  v-for="spec in inspectorSpecimens"
                  :key="spec.id"
                  :color="spec.color"
                  :variant="activeSpecimenId === spec.id ? 'flat' : 'tonal'"
                  size="small"
                  role="button"
                  tabindex="0"
                  :aria-pressed="activeSpecimenId === spec.id"
                  class="inspector-lens-chip"
                  @click="activeSpecimenId = spec.id"
                  @keydown.enter.prevent="activeSpecimenId = spec.id"
                  @keydown.space.prevent="activeSpecimenId = spec.id"
                >
                  <VIcon start :icon="spec.icon" size="14" aria-hidden="true" />
                  {{ spec.statusLabel }}
                </VChip>
              </div>

              <div class="d-flex flex-wrap align-center gap-2 text-caption text-medium-emphasis">
                <span class="inspector-mono-pill">APP_ENV=development | staging | preview</span>
                <span class="inspector-mono-pill d-none d-sm-inline-flex">Alt + Shift + D</span>
              </div>
            </div>

            <!-- Split Stage: Left Interactive Specimen Canvas (7) + Right Live HUD Readout (5) -->
            <VRow no-gutters>
              <VCol cols="12" lg="7" class="inspector-canvas pa-5 pa-md-6">
                <div class="d-flex align-center justify-space-between gap-2 mb-4">
                  <span class="text-caption text-medium-emphasis">
                    Hover or click any specimen below to simulate live reticle inspection
                  </span>
                  <VChip size="x-small" color="secondary" variant="tonal">
                    4 states
                  </VChip>
                </div>

                <!-- Marked data-ds-inspector-ui so mock bad specimens never pollute real page scans -->
                <div class="inspector-specimen-grid" data-ds-inspector-ui="true">
                  <div
                    v-for="spec in inspectorSpecimens"
                    :key="spec.id"
                    role="button"
                    tabindex="0"
                    :aria-pressed="activeSpecimenId === spec.id"
                    class="inspector-specimen-card bg-surface pa-4"
                    :class="[
                      `inspector-specimen-card--${spec.color}`,
                      { 'is-selected': activeSpecimenId === spec.id },
                    ]"
                    @mouseenter="activeSpecimenId = spec.id"
                    @focus="activeSpecimenId = spec.id"
                    @click="activeSpecimenId = spec.id"
                    @keydown.enter.prevent="activeSpecimenId = spec.id"
                    @keydown.space.prevent="activeSpecimenId = spec.id"
                  >
                    <!-- Simulated Live Reticle Pill -->
                    <div class="inspector-specimen-reticle-tag">
                      <span class="font-weight-medium">{{ spec.componentName }}</span>
                      <span class="opacity-80">·</span>
                      <span>{{ spec.statusLabel }}</span>
                    </div>

                    <div class="d-flex align-center justify-space-between gap-2 mb-3 pt-1">
                      <span class="text-caption text-medium-emphasis">{{ spec.categoryLabel }}</span>
                      <span class="inspector-mono-pill">{{ spec.sourceLoc.split('/').pop() }}</span>
                    </div>

                    <!-- Miniature UI Artifact Preview per Status -->
                    <div class="inspector-artifact-stage rounded pa-3 d-flex align-center justify-center">
                      <VBtn
                        v-if="spec.id === 'sesuai'"
                        color="primary"
                        size="small"
                        prepend-icon="ri-check-line"
                        tabindex="-1"
                      >
                        Save changes
                      </VBtn>

                      <span
                        v-else-if="spec.id === 'penyimpangan'"
                        class="mock-raw-html-btn text-body-2"
                      >
                        Submit raw HTML
                      </span>

                      <VBtn
                        v-else-if="spec.id === 'verifikasi'"
                        variant="outlined"
                        color="info"
                        size="small"
                        prepend-icon="ri-download-2-line"
                        tabindex="-1"
                      >
                        Export CSV
                      </VBtn>

                      <div
                        v-else
                        class="mock-mini-table w-100 text-caption"
                      >
                        <div class="mock-mini-table__head d-flex justify-space-between px-2 py-1 font-weight-medium">
                          <span>STUDENT</span>
                          <span>STATUS</span>
                        </div>
                        <div class="d-flex justify-space-between align-center px-2 py-1">
                          <span class="text-high-emphasis">Alya Putri</span>
                          <VChip size="x-small" color="success" variant="tonal">Active</VChip>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </VCol>

              <!-- Live Synced HUD Panel -->
              <VCol cols="12" lg="5" class="inspector-readout bg-surface pa-5 pa-md-6">
                <div class="d-flex flex-column gap-3 h-100 justify-space-between">
                  <div class="d-flex flex-column gap-3">
                    <div class="d-flex align-start justify-space-between gap-2">
                      <div>
                        <div class="d-flex align-center flex-wrap gap-2">
                          <span class="text-h5 font-weight-medium text-high-emphasis">
                            {{ activeSpecimen.componentName }}
                          </span>
                          <VChip :color="activeSpecimen.color" variant="tonal" size="small">
                            <VIcon start :icon="activeSpecimen.icon" size="14" aria-hidden="true" />
                            {{ activeSpecimen.statusLabel }}
                          </VChip>
                        </div>
                        <div class="text-caption text-medium-emphasis mt-1 d-flex align-center flex-wrap gap-1">
                          <span>{{ activeSpecimen.categoryLabel }}</span>
                          <span>·</span>
                          <span class="inspector-mono-pill">{{ activeSpecimen.sourceLoc }}</span>
                        </div>
                      </div>
                      <VChip size="x-small" color="secondary" variant="tonal">
                        HUD preview
                      </VChip>
                    </div>

                    <!-- Ancestor Breadcrumb -->
                    <div class="d-flex align-center flex-wrap gap-1 text-caption text-medium-emphasis">
                      <span>Hierarchy:</span>
                      <template v-for="(anc, idx) in activeSpecimen.ancestors" :key="anc">
                        <span
                          :class="idx === activeSpecimen.ancestors.length - 1 ? 'text-high-emphasis font-weight-medium' : 'inspector-ancestor-pill'"
                        >
                          {{ anc }}
                        </span>
                        <span v-if="idx < activeSpecimen.ancestors.length - 1" aria-hidden="true">/</span>
                      </template>
                    </div>

                    <VDivider />

                    <!-- Rule Evaluation Box -->
                    <div
                      class="inspector-finding-box pa-3 rounded"
                      :class="`inspector-finding-box--${activeSpecimen.color}`"
                    >
                      <div class="d-flex align-start justify-space-between gap-2 mb-1">
                        <span class="text-body-2 font-weight-medium text-high-emphasis">
                          {{ activeSpecimen.ruleTitle }}
                        </span>
                        <VChip size="x-small" :color="activeSpecimen.color" variant="tonal" class="flex-shrink-0">
                          {{ activeSpecimen.impactLabel }}
                        </VChip>
                      </div>
                      <div class="text-caption text-medium-emphasis mb-2">
                        <span class="inspector-mono-pill">{{ activeSpecimen.evidence }}</span>
                        <span class="mx-1">·</span>
                        <span>{{ activeSpecimen.ruleRef }}</span>
                      </div>
                      <p class="text-body-2 text-medium-emphasis mb-0">
                        {{ activeSpecimen.recommendation }}
                      </p>
                    </div>

                    <!-- Computed Tokens & Props -->
                    <div class="d-flex flex-column gap-1 text-caption">
                      <div>
                        <span class="text-medium-emphasis">Typography:</span>
                        <span class="text-high-emphasis ms-1">{{ activeSpecimen.typographyToken }}</span>
                      </div>
                      <div>
                        <span class="text-medium-emphasis">Geometry:</span>
                        <span class="text-high-emphasis ms-1">{{ activeSpecimen.geometryToken }}</span>
                      </div>
                    </div>

                    <div class="d-flex flex-wrap gap-1">
                      <VChip
                        v-for="prop in activeSpecimen.propsList"
                        :key="prop.label"
                        size="x-small"
                        :color="prop.isDefault ? 'secondary' : 'primary'"
                        variant="tonal"
                      >
                        {{ prop.label }}
                        <span v-if="prop.isDefault" class="ms-1 opacity-70">(default)</span>
                      </VChip>
                    </div>
                  </div>

                  <div class="d-flex align-center justify-space-between flex-wrap gap-2 pt-3 border-t">
                    <span class="text-caption text-medium-emphasis">
                      Pairs with AI static source audit
                    </span>
                    <VBtn
                      size="small"
                      variant="tonal"
                      color="primary"
                      prepend-icon="ri-file-copy-line"
                      @click="copySpecimenPrompt"
                    >
                      Copy sample prompt
                    </VBtn>
                  </div>
                </div>
              </VCol>
            </VRow>
          </VCard>

          <!-- 3-Column Horizontal Workflow Rail -->
          <VRow>
            <VCol
              v-for="item in inspectorWorkflowCards"
              :key="item.step"
              cols="12"
              md="4"
            >
              <VCard
                variant="outlined"
                class="bg-surface inspector-workflow-card"
                :elevation="0"
                height="100%"
              >
                <VCardText class="pa-5 d-flex flex-column gap-3">
                  <div class="d-flex align-center justify-space-between gap-2">
                    <div class="d-flex align-center gap-3">
                      <VAvatar color="primary" variant="tonal" rounded size="36" aria-hidden="true">
                        <VIcon :icon="item.icon" size="18" />
                      </VAvatar>
                      <span class="text-caption font-weight-medium text-primary">STEP {{ item.step }}</span>
                    </div>
                    <span class="inspector-mono-pill text-caption">{{ item.shortcut }}</span>
                  </div>
                  <div>
                    <h3 class="text-h5 font-weight-medium mb-1">{{ item.title }}</h3>
                    <p class="text-body-2 text-medium-emphasis mb-0 landing-pretty-copy">{{ item.description }}</p>
                  </div>
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </div>
      </section>

      <!-- Directory / Catalog Section -->
      <section aria-labelledby="catalog-directory-heading" class="py-10 border-t bg-surface">
        <div class="landing-container">
          <VRow class="align-center mb-6">
            <VCol cols="12" md="7">
              <h2 id="catalog-directory-heading" class="landing-section-title text-h4 font-weight-medium mb-1">
                Explore the system directory
              </h2>
              <p class="text-body-1 text-medium-emphasis mb-0 landing-pretty-copy">
                Jump directly to interactive documentation, usage snippets, API references, and full-page templates.
              </p>
            </VCol>
            <VCol cols="12" md="5">
              <VTextField
                v-model="catalogSearch"
                label="Filter directory"
                placeholder="Search foundation, component, or template..."
                prepend-inner-icon="ri-search-line"
                clearable
                density="compact"
                hide-details
              />
            </VCol>
          </VRow>

          <template v-if="catalogGroups.length">
            <div
              v-for="group in catalogGroups"
              :key="group.title"
              class="mb-8 last-mb-0"
            >
              <div class="d-flex align-center gap-2 mb-4">
                <h3 class="text-h5 font-weight-medium mb-0">{{ group.title }}</h3>
                <VChip size="x-small" color="secondary" variant="tonal">
                  {{ group.entries.length }} / {{ group.totalCount }}
                </VChip>
              </div>

              <VRow>
                <VCol
                  v-for="entry in group.entries"
                  :key="entry.to.name"
                  cols="12"
                  sm="6"
                  md="4"
                  lg="3"
                >
                  <VCard
                    :to="entry.to"
                    variant="outlined"
                    class="catalog-link-card bg-background"
                    height="100%"
                  >
                    <VCardText class="pa-4 d-flex align-center justify-space-between gap-3">
                      <div class="d-flex align-center gap-3 min-w-0">
                        <VAvatar size="32" color="primary" variant="tonal" rounded aria-hidden="true">
                          <VIcon :icon="entry.icon" size="18" />
                        </VAvatar>
                        <span class="text-body-1 font-weight-medium text-truncate">{{ entry.title }}</span>
                      </div>
                      <VIcon icon="ri-arrow-right-s-line" size="20" class="text-medium-emphasis flex-shrink-0" aria-hidden="true" />
                    </VCardText>
                  </VCard>
                </VCol>
              </VRow>
            </div>
          </template>

          <div v-else class="pa-8 text-center rounded border bg-background">
            <p class="text-body-1 font-weight-medium mb-1">
              No catalog entries match "{{ catalogSearch }}".
            </p>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Try a broader keyword such as Buttons, Table, Color, or CRUD.
            </p>
            <VBtn
              type="button"
              variant="outlined"
              color="primary"
              @click="catalogSearch = ''"
            >
              Clear filter
            </VBtn>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="landing-footer py-6 border-t bg-background">
      <div class="landing-container d-flex flex-wrap align-center justify-space-between gap-4">
        <div class="text-body-2 text-medium-emphasis">
          Materio Designer · Nuxt 3 &amp; Vuetify 3 Design System Starter
        </div>
        <div class="d-flex flex-wrap align-center gap-4 text-body-2">
          <NuxtLink to="/workspace" class="text-medium-emphasis text-decoration-none">Workspace</NuxtLink>
          <NuxtLink :to="{ name: 'design-system-typography' }" class="text-medium-emphasis text-decoration-none">Design System</NuxtLink>
          <NuxtLink :to="{ name: 'showcase' }" class="text-medium-emphasis text-decoration-none">UI Kit</NuxtLink>
          <NuxtLink to="/create" class="text-medium-emphasis text-decoration-none">Create</NuxtLink>
        </div>
      </div>
    </footer>

    <VSnackbar
      v-model="snackbarOpen"
      :color="snackbarColor"
      timeout="2400"
    >
      {{ snackbarText }}
    </VSnackbar>
    </div>
  </DesignSystemThemeStage>
</template>

<style scoped lang="scss">
.landing-page {
  min-block-size: 100dvh;
  display: flex;
  flex-direction: column;

  main {
    flex: 1 0 auto;
  }
}

.landing-container {
  inline-size: 100%;
  max-inline-size: 1360px;
  margin-inline: auto;
  padding-inline: 20px;

  @media (min-width: 960px) {
    padding-inline: 32px;
  }
}

.landing-header {
  position: sticky;
  inset-block-start: 0;
  z-index: 20;
}

.landing-header__inner {
  min-block-size: 64px;
}

.quick-setup { scroll-margin-block-start: 80px; }
#skills { scroll-margin-block-start: 80px; }
#inspector { scroll-margin-block-start: 80px; }

.inspector-workbench,
.inspector-workflow-card {
  border-radius: 12px !important;
}

.inspector-lens-chip {
  cursor: pointer;
}

.inspector-mono-pill {
  display: inline-flex;
  align-items: center;
  padding-block: 2px;
  padding-inline: 8px;
  border-radius: 6px;
  background-color: rgba(var(--v-theme-on-surface), 0.06);
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  line-height: 18px;
}

.inspector-canvas {
  background-color: rgb(var(--v-theme-background));
  background-image: radial-gradient(rgba(var(--v-theme-on-surface), 0.1) 1px, transparent 1px);
  background-size: 16px 16px;
}

.inspector-readout {
  border-block-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  @media (min-width: 1280px) {
    border-block-start: 0;
    border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
}

.inspector-specimen-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  column-gap: 16px;
  row-gap: 20px;
  padding-block-start: 8px;

  @media (min-width: 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.inspector-specimen-card {
  position: relative;
  border-radius: 10px;
  border: 1.5px solid rgba(var(--v-border-color), var(--v-border-opacity));
  cursor: pointer;
  transition:
    border-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    background-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 3px;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      transform: translateY(-2px);
    }
  }

  &:active {
    transform: scale(0.985);
  }
}

.inspector-specimen-card--success { --specimen-rgb: var(--v-theme-success); }
.inspector-specimen-card--error { --specimen-rgb: var(--v-theme-error); }
.inspector-specimen-card--warning { --specimen-rgb: var(--v-theme-warning); }
.inspector-specimen-card--info { --specimen-rgb: var(--v-theme-info); }

.inspector-specimen-card.is-selected {
  border-color: rgb(var(--specimen-rgb));
  box-shadow: 0 0 0 3px rgba(var(--specimen-rgb), 0.12);
}

.inspector-specimen-reticle-tag {
  position: absolute;
  inset-block-start: -11px;
  inset-inline-start: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-block: 1px;
  padding-inline: 8px;
  border-radius: 999px;
  background-color: rgb(var(--specimen-rgb));
  color: #fff;
  font-size: 11.5px;
  line-height: 18px;
  opacity: 0;
  transform: scale(0.95);
  transition:
    opacity 150ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
  pointer-events: none;
}

.inspector-specimen-card.is-selected .inspector-specimen-reticle-tag {
  opacity: 1;
  transform: scale(1);
}

.inspector-artifact-stage {
  min-block-size: 76px;
  background-color: rgb(var(--v-theme-background));
  border: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity));
}

.mock-raw-html-btn {
  display: inline-flex;
  align-items: center;
  padding-block: 6px;
  padding-inline: 14px;
  border-radius: 4px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.28);
  background-color: rgba(var(--v-theme-on-surface), 0.04);
  font-family: system-ui, sans-serif;
}

.mock-mini-table {
  border-radius: 6px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgb(var(--v-theme-surface));
  overflow: hidden;
}

.mock-mini-table__head {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.inspector-ancestor-pill {
  padding-block: 1px;
  padding-inline: 6px;
  border-radius: 999px;
  color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.inspector-finding-box {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgba(var(--v-theme-on-surface), 0.02);
}

.inspector-finding-box--success { border-inline-start: 3px solid rgb(var(--v-theme-success)); }
.inspector-finding-box--error { border-inline-start: 3px solid rgb(var(--v-theme-error)); }
.inspector-finding-box--warning { border-inline-start: 3px solid rgb(var(--v-theme-warning)); }
.inspector-finding-box--info { border-inline-start: 3px solid rgb(var(--v-theme-info)); }

@media (prefers-reduced-motion: reduce) {
  .inspector-specimen-card,
  .inspector-specimen-reticle-tag {
    transition: none !important;
    transform: none !important;
  }
}
.skill-description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
.setup-steps { display: flex; flex-direction: column; gap: 24px; padding: 0; margin: 0; list-style: none; }
.setup-step { display: flex; align-items: flex-start; gap: 16px; }
.setup-prompt-card { border-radius: 12px; }
.setup-prompt { background: rgb(var(--v-theme-background)); white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; }

.landing-nav-link {
  position: relative;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));

  @media (hover: hover) {
    &:hover {
      color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
      background-color: rgba(var(--v-theme-on-surface), var(--v-hover-opacity));
    }
  }

  &[aria-current="page"] {
    color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
    font-weight: 500;

    &::after {
      content: "";
      position: absolute;
      inset-inline: 12px;
      inset-block-end: 2px;
      border-block-end: 2px solid rgb(var(--v-theme-primary));
    }
  }
}

.landing-hero__title {
  font-size: 1.75rem;
  line-height: 1.2;
  text-wrap: balance;

  @media (min-width: 960px) {
    font-size: 2.875rem;
    line-height: 1.2;
  }
}

.landing-hero__subtitle,
.landing-pretty-copy {
  max-inline-size: 64ch;
  text-wrap: pretty;
}

.landing-section-title {
  text-wrap: balance;
}

.showcase-shell {
  border-radius: 12px !important;
}

.landing-showcase-tabs {
  min-inline-size: 0;
  align-self: end;
  max-inline-size: 100%;
  border-block-end: 0 !important;

  :deep(.v-tab__slider) {
    inset-block-end: 0 !important;
  }
}

.showcase-toolbar {
  min-inline-size: 0;
}

.showcase-gallery-viewport {
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  scrollbar-width: thin;

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: -2px;
  }
}

@media (min-width: 1200px) {
  .showcase-gallery-frame {
    position: relative;
  }

  .showcase-gallery-viewport {
    max-block-size: 1000px;
    overflow: clip;
  }

  .showcase-gallery-frame::after {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 56px;
    background: linear-gradient(to bottom, transparent, rgb(var(--v-theme-background)));
    pointer-events: none;
    content: '';
  }
}

.showcase-gallery-hint {
  @media (min-width: 1200px) {
    display: none;
  }
}

@media (max-width: 1199px) {
  .landing-showcase-tabs {
    flex: 1 1 100%;
    inline-size: 100%;
  }

  .showcase-brand-controls {
    flex: 1 1 100%;
  }
}

@media (max-width: 599px) {
  .landing-container {
    padding-inline: 16px;
  }

  .landing-header__inner {
    gap: 8px !important;
  }

  .landing-brand {
    flex-shrink: 0;
  }

  .landing-hero .v-btn {
    max-inline-size: 100%;
  }
}

.brand-swatch-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 32px;
  min-block-size: 32px;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }

  &[aria-pressed="true"] {
    border-color: rgba(var(--v-theme-on-surface), 0.36);
    background-color: rgba(var(--v-theme-on-surface), 0.06);
  }
}

.brand-swatch-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 22px;
  block-size: 22px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
}

.catalog-link-card {
  @media (hover: hover) {
    transition: border-color 0.15s ease-out, background-color 0.15s ease-out;

    &:hover {
      border-color: rgba(var(--v-theme-primary), 0.48) !important;
      background-color: rgba(var(--v-theme-primary), 0.04) !important;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none !important;
  }
}

.last-mb-0:last-child {
  margin-block-end: 0 !important;
}

.min-w-0 {
  min-inline-size: 0;
}

.sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
