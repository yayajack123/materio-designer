<script setup lang="ts">
import '@/assets/styles/marketing-preview-segment.css'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import { VerticalNav } from '@layouts/components'
import {
  injectionKeyDisableNavCollapse,
  injectionKeyPreviewActiveNav,
  injectionKeyPreviewOverlayOverride,
  injectionKeyVerticalNavCollapsedOverride,
} from '@layouts/symbols'
import type { VerticalNavItems } from '@layouts/types'

definePageMeta({ sidebarRoute: 'page-template-sidebar' })
useHead({ title: 'Sidebar template' })

type SidebarVariant = 'default' | 'locked' | 'collapsible-submenus' | 'floating-submenus'
type SidebarSkin = 'bordered' | 'default'

const route = useRoute()
const router = useRouter()

const variants: { value: SidebarVariant; label: string }[] = [
  { value: 'default', label: 'Vertical default' },
  { value: 'locked', label: 'Locked (Kit)' },
  { value: 'collapsible-submenus', label: 'Collapsible submenus' },
  { value: 'floating-submenus', label: 'Floating submenus' },
]

const validVariants = new Set<string>(variants.map(item => item.value))

const activeVariant = computed<SidebarVariant>({
  get: () => {
    const raw = String(route.query.variant || '')

    return validVariants.has(raw) ? (raw as SidebarVariant) : 'default'
  },
  set: value => {
    void router.replace({ query: { ...route.query, variant: value } })
  },
})

const skin = ref<SidebarSkin>('bordered')
const previewCollapsed = ref(false)
const activeAppHref = ref('#overview')
const activeKitHref = ref('#buttons')
const activeTreeHref = ref('#playground-history')

const isTreeSubmenuVariant = computed(() =>
  activeVariant.value === 'collapsible-submenus' || activeVariant.value === 'floating-submenus',
)

const isFloatingVariant = computed(() => activeVariant.value === 'floating-submenus')
const disableCollapseRef = computed(() => activeVariant.value === 'locked')
const previewOverlayRef = ref(false)

const previewActiveNavRef = computed({
  get: () => {
    if (activeVariant.value === 'locked')
      return activeKitHref.value
    if (isTreeSubmenuVariant.value)
      return activeTreeHref.value

    return activeAppHref.value
  },
  set: val => {
    if (activeVariant.value === 'locked')
      activeKitHref.value = val
    else if (isTreeSubmenuVariant.value)
      activeTreeHref.value = val
    else
      activeAppHref.value = val
  },
})

provide(injectionKeyDisableNavCollapse, disableCollapseRef)
provide(injectionKeyVerticalNavCollapsedOverride, previewCollapsed)
provide(injectionKeyPreviewOverlayOverride, previewOverlayRef)
provide(injectionKeyPreviewActiveNav, previewActiveNavRef)

const appNavItems: VerticalNavItems = [
  { heading: 'Workspace' },
  {
    title: 'Overview',
    href: '#overview',
    icon: { icon: 'ri-home-smile-line' },
  },
  {
    title: 'Orders',
    icon: { icon: 'ri-shopping-bag-3-line' },
    badgeContent: '4',
    badgeClass: 'bg-error',
    children: [
      { title: 'All orders', href: '#orders-all' },
      { title: 'Refunds', href: '#orders-refunds' },
    ],
  },
  {
    title: 'Catalog',
    icon: { icon: 'ri-price-tag-3-line' },
    children: [
      { title: 'Products', href: '#catalog-products' },
      { title: 'Categories', href: '#catalog-categories' },
    ],
  },
  {
    title: 'Customers',
    href: '#customers',
    icon: { icon: 'ri-group-line' },
  },
  { heading: 'Operations' },
  {
    title: 'Reports',
    href: '#reports',
    icon: { icon: 'ri-bar-chart-2-line' },
  },
  {
    title: 'Roles & access',
    href: '#roles',
    icon: { icon: 'ri-shield-keyhole-line' },
  },
]

const bottomNavItems: VerticalNavItems = [
  {
    title: 'Settings',
    href: '#settings',
    icon: { icon: 'ri-settings-3-line' },
  },
  {
    title: 'Help center',
    href: '#help',
    icon: { icon: 'ri-question-line' },
  },
]

const kitNavItems: VerticalNavItems = [
  { heading: 'Foundation' },
  { title: 'Typography', href: '#typography' },
  { title: 'Color System', href: '#color-system' },
  { title: 'Spacing', href: '#spacing' },
  { title: 'Iconography', href: '#iconography' },
  { heading: 'Components' },
  { title: 'Buttons', href: '#buttons' },
  { title: 'Card', href: '#card' },
  { title: 'Drawer', href: '#drawer' },
  { title: 'Table', href: '#table' },
  { heading: 'Blocks' },
  { title: 'CRUD Page', href: '#crud' },
  { title: 'Login', href: '#login' },
  { title: 'Sidebar', href: '#sidebar' },
]

const treeSubmenuNavItems: VerticalNavItems = [
  { heading: 'Platform' },
  {
    title: 'Playground',
    icon: { icon: 'ri-terminal-box-line' },
    children: [
      { title: 'History', href: '#playground-history' },
      { title: 'Starred', href: '#playground-starred' },
      { title: 'Settings', href: '#playground-settings' },
    ],
  },
  {
    title: 'Models',
    icon: { icon: 'ri-robot-2-line' },
    children: [
      { title: 'Genesis', href: '#models-genesis' },
      { title: 'Explorer', href: '#models-explorer' },
      { title: 'Quantum', href: '#models-quantum' },
    ],
  },
  {
    title: 'Documentation',
    icon: { icon: 'ri-book-open-line' },
    children: [
      { title: 'Introduction', href: '#docs-introduction' },
      { title: 'Get Started', href: '#docs-get-started' },
      { title: 'Tutorials', href: '#docs-tutorials' },
    ],
  },
  {
    title: 'Settings',
    icon: { icon: 'ri-settings-3-line' },
    children: [
      { title: 'General', href: '#settings-general' },
      { title: 'Team', href: '#settings-team' },
      { title: 'Billing', href: '#settings-billing' },
    ],
  },
]

const activeNavItems = computed<VerticalNavItems>(() => {
  if (activeVariant.value === 'locked')
    return kitNavItems
  if (isTreeSubmenuVariant.value)
    return treeSubmenuNavItems

  return appNavItems
})

const activeBottomNavItems = computed<VerticalNavItems>(() =>
  activeVariant.value === 'default' ? bottomNavItems : [],
)

const navLabelMap: Record<string, { title: string; section: string; summary: string }> = {
  '#overview': { title: 'Overview', section: 'Workspace', summary: 'Daily revenue, order throughput, and active workspace tasks.' },
  '#orders-all': { title: 'All orders', section: 'Orders', summary: 'Filter incoming orders, fulfillment status, and shipping updates.' },
  '#orders-refunds': { title: 'Refunds', section: 'Orders', summary: 'Review pending return requests and approved refunds.' },
  '#catalog-products': { title: 'Products', section: 'Catalog', summary: 'Manage product inventory, pricing tiers, and stock levels.' },
  '#catalog-categories': { title: 'Categories', section: 'Catalog', summary: 'Organize storefront hierarchy and display order.' },
  '#customers': { title: 'Customers', section: 'Workspace', summary: 'Inspect member profiles, tiers, and activity history.' },
  '#reports': { title: 'Reports', section: 'Operations', summary: 'Export sales breakdowns and operational performance.' },
  '#roles': { title: 'Roles & access', section: 'Operations', summary: 'Configure route permissions and team member roles.' },
  '#settings': { title: 'Settings', section: 'Bottom nav', summary: 'Workspace preferences, billing, and notification defaults.' },
  '#help': { title: 'Help center', section: 'Bottom nav', summary: 'Documentation shortcuts and support channels.' },
  '#typography': { title: 'Typography', section: 'Foundation', summary: 'Poppins display, heading, body, and caption token scale.' },
  '#color-system': { title: 'Color System', section: 'Foundation', summary: 'Semantic theme roles for light and dark surfaces.' },
  '#spacing': { title: 'Spacing', section: 'Foundation', summary: '4px spacing rhythm, card padding, and grid gutters.' },
  '#iconography': { title: 'Iconography', section: 'Foundation', summary: 'Remix Icon sizing and semantic stroke alignment.' },
  '#buttons': { title: 'Buttons', section: 'Components', summary: 'Flat VBtn variants, IconBtn actions, and single primary CTA.' },
  '#card': { title: 'Card', section: 'Components', summary: 'Bordered and elevated surface containers without nesting.' },
  '#drawer': { title: 'Drawer', section: 'Components', summary: 'Right-hand temporary form drawer with sticky header and footer.' },
  '#table': { title: 'Table', section: 'Components', summary: 'UiTableView with filters, tabs, and responsive mobile modes.' },
  '#crud': { title: 'CRUD Page', section: 'Blocks', summary: 'Listing, filter bar, modal confirmation, and detail view.' },
  '#login': { title: 'Login', section: 'Blocks', summary: 'Five authentication layouts built with Materio tokens.' },
  '#sidebar': { title: 'Sidebar', section: 'Blocks', summary: 'Built-in vertical navigation modes from @layouts and themeConfig.' },
  '#playground-history': { title: 'History', section: 'Playground', summary: 'Inspect recent prompt runs, latency, and saved outputs.' },
  '#playground-starred': { title: 'Starred', section: 'Playground', summary: 'Quick access to bookmarked prompts and evaluations.' },
  '#playground-settings': { title: 'Settings', section: 'Playground', summary: 'Configure temperature, system instructions, and defaults.' },
  '#models-genesis': { title: 'Genesis', section: 'Models', summary: 'Baseline model endpoints and token usage limits.' },
  '#models-explorer': { title: 'Explorer', section: 'Models', summary: 'Compare reasoning speed and response quality across models.' },
  '#models-quantum': { title: 'Quantum', section: 'Models', summary: 'High-throughput batch inference configuration.' },
  '#docs-introduction': { title: 'Introduction', section: 'Documentation', summary: 'Architecture overview and quick orientation guide.' },
  '#docs-get-started': { title: 'Get Started', section: 'Documentation', summary: 'Install dependencies, set tokens, and run your first screen.' },
  '#docs-tutorials': { title: 'Tutorials', section: 'Documentation', summary: 'Step-by-step walkthroughs for common admin flows.' },
  '#settings-general': { title: 'General', section: 'Settings', summary: 'Workspace name, locale, and default appearance.' },
  '#settings-team': { title: 'Team', section: 'Settings', summary: 'Invite collaborators and assign workspace roles.' },
  '#settings-billing': { title: 'Billing', section: 'Settings', summary: 'Subscription plan, invoices, and usage alerts.' },
}

const currentPageInfo = computed(() =>
  navLabelMap[previewActiveNavRef.value] ?? navLabelMap['#overview'],
)

const variantMeta: Record<SidebarVariant, {
  title: string
  subtitle: string
  chips: string[]
}> = {
  'default': {
    title: 'Standard vertical sidebar',
    subtitle: 'Real @layouts VerticalNav (260px) with pin/unpin collapse, VerticalNavSectionTitle, VerticalNavGroup, VerticalNavLink, and bottomNavItems.',
    chips: ['VerticalNav', 'Collapsible rail', 'Skins.Bordered / Default'],
  },
  'locked': {
    title: 'Locked full-width sidebar (UI Kit)',
    subtitle: 'Uses VerticalNavLayout disableNavCollapse with layout-nav-sections for text-only headings and flat links without pin controls.',
    chips: ['VerticalNav', 'disableNavCollapse: true', 'layout-nav-sections'],
  },
  'collapsible-submenus': {
    title: 'Sidebar with collapsible submenus',
    subtitle: 'Edge-attached vertical sidebar adapted from shadcn/ui with vertical guide-line submenu indicators and rounded navigation items.',
    chips: ['VerticalNav', 'layout-vertical-nav-tree-submenus', 'Line submenu indicator'],
  },
  'floating-submenus': {
    title: 'Floating sidebar with submenus',
    subtitle: 'Detached floating sidebar card (12px margin, 12px radius, bordered surface) with vertical guide-line collapsible submenus.',
    chips: ['VerticalNav', 'layout-vertical-nav-floating', 'layout-vertical-nav-tree-submenus'],
  },
}

watch(activeVariant, () => {
  previewCollapsed.value = false
})
</script>

<template>
  <section class="sidebar-template-page">
    <UiSectionHeader
      title="Sidebar"
      description="Live 1:1 preview of Materio @layouts VerticalNav variants, including shadcn-inspired collapsible and floating submenu styles."
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="sidebar" />
      </template>
    </UiSectionHeader>

    <VTabs
      v-model="activeVariant"
      class="v-tabs-bordered mb-6"
      aria-label="Sidebar layout variants"
    >
      <VTab
        v-for="item in variants"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </VTab>
    </VTabs>

    <!-- Variant summary + live controls -->
    <VCard
      variant="outlined"
      :elevation="0"
      class="mb-6 bg-surface"
    >
      <VCardText class="d-flex flex-wrap align-center justify-space-between gap-4">
        <div class="sidebar-meta-copy">
          <h2 class="text-h6 font-weight-semibold text-high-emphasis mb-1">
            {{ variantMeta[activeVariant].title }}
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-3">
            {{ variantMeta[activeVariant].subtitle }}
          </p>
          <div class="d-flex flex-wrap gap-2">
            <VChip
              v-for="chip in variantMeta[activeVariant].chips"
              :key="chip"
              size="small"
              color="primary"
              variant="tonal"
            >
              {{ chip }}
            </VChip>
          </div>
        </div>

        <div class="d-flex flex-wrap align-center gap-3">
          <VBtnToggle
            v-if="!isFloatingVariant"
            v-model="skin"
            class="marketing-preview-segment"
            mandatory
            divided
            density="comfortable"
            variant="outlined"
            color="primary"
            aria-label="Sidebar skin"
          >
            <VBtn
              value="bordered"
              size="small"
            >
              Bordered
            </VBtn>
            <VBtn
              value="default"
              size="small"
            >
              Elevated
            </VBtn>
          </VBtnToggle>

          <VBtn
            v-if="activeVariant !== 'locked'"
            variant="outlined"
            size="small"
            :prepend-icon="previewCollapsed ? 'ri-side-bar-fill' : 'ri-side-bar-line'"
            @click="previewCollapsed = !previewCollapsed"
          >
            {{ previewCollapsed ? 'Pin expanded' : 'Collapse to rail' }}
          </VBtn>
        </div>
      </VCardText>
    </VCard>

    <!-- 1:1 Real VerticalNav Preview Stage -->
    <div class="sidebar-stage bg-background border pa-4 pa-sm-6">
      <div
        class="sidebar-preview-shell desktop-frame layout-wrapper layout-nav-type-vertical bg-background border"
        :class="[
          !isFloatingVariant ? (skin === 'bordered' ? 'skin--bordered' : 'skin--default') : '',
          {
            'layout-vertical-nav-collapsed': previewCollapsed && activeVariant !== 'locked',
            'layout-nav-sections': activeVariant === 'locked',
            'layout-vertical-nav-tree-submenus': isTreeSubmenuVariant,
            'layout-vertical-nav-floating': isFloatingVariant,
          },
        ]"
      >
        <div class="vertical-nav-wrapper preview-vertical-nav-host">
          <VerticalNav
            :key="activeVariant"
            :nav-items="activeNavItems"
            :bottom-nav-items="activeBottomNavItems"
            :is-overlay-nav-active="false"
            :toggle-is-overlay-nav-active="() => {}"
          />
        </div>

        <div class="preview-main">
          <header
            class="preview-navbar bg-surface px-5 d-flex align-center justify-space-between"
            :class="isFloatingVariant ? 'preview-navbar--floating border rounded-lg mx-3 mt-3' : 'border-b'"
          >
            <div class="d-flex align-center gap-2 text-body-2">
              <span class="text-medium-emphasis">{{ currentPageInfo.section }}</span>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="16"
                class="text-medium-emphasis"
                aria-hidden="true"
              />
              <span class="font-weight-medium text-high-emphasis">{{ currentPageInfo.title }}</span>
            </div>

            <div class="d-flex align-center gap-2">
              <VChip
                size="small"
                variant="tonal"
                color="secondary"
              >
                {{ variantMeta[activeVariant].title }}
              </VChip>
              <VAvatar
                color="primary"
                variant="tonal"
                size="30"
              >
                <span class="text-caption font-weight-medium">AD</span>
              </VAvatar>
            </div>
          </header>

          <div class="preview-content pa-5">
            <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              {{ currentPageInfo.title }}
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              {{ currentPageInfo.summary }}
            </p>

            <VRow>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Active route
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis">
                    {{ currentPageInfo.title }}
                  </div>
                </VCard>
              </VCol>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Sidebar state
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis">
                    {{ previewCollapsed && activeVariant !== 'locked' ? 'Collapsed rail' : 'Expanded' }}
                  </div>
                </VCard>
              </VCol>
              <VCol
                cols="12"
                sm="4"
              >
                <VCard
                  variant="outlined"
                  :elevation="0"
                  class="bg-surface pa-4"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    Style
                  </div>
                  <div class="text-h6 font-weight-semibold text-high-emphasis text-capitalize">
                    {{ isFloatingVariant ? 'Floating card' : skin }}
                  </div>
                </VCard>
              </VCol>
            </VRow>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sidebar-meta-copy {
  max-inline-size: 640px;
}

.sidebar-stage {
  border-radius: 16px;
  overflow-x: auto;
}

.sidebar-preview-shell {
  position: relative;
  min-block-size: 580px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
}

.desktop-frame {
  min-inline-size: 740px;
}

.preview-vertical-nav-host {
  position: relative;
  display: flex;
  flex-shrink: 0;
  min-block-size: 580px;
}

/* Scope real @layouts VerticalNav inside preview frame */
.sidebar-preview-shell :deep(.layout-vertical-nav) {
  position: relative;
  inset-block-start: auto;
  inset-inline-start: auto;
  z-index: 2;
  block-size: auto;
  min-block-size: 580px;
  background-color: rgb(var(--v-theme-surface));
}

.sidebar-preview-shell.layout-vertical-nav-floating :deep(.layout-vertical-nav) {
  min-block-size: calc(580px - 24px);
}

.sidebar-preview-shell.skin--bordered :deep(.layout-vertical-nav) {
  border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  box-shadow: none;
}

.sidebar-preview-shell.skin--default :deep(.layout-vertical-nav) {
  border-inline-end: 0;
  box-shadow: 0 4px 18px rgba(var(--v-shadow-key-umbra-color), 0.12);
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav:not(.hovered)) {
  inline-size: 68px;
}

.sidebar-preview-shell.layout-vertical-nav-collapsed :deep(.layout-vertical-nav.hovered) {
  box-shadow: 0 8px 24px rgba(var(--v-shadow-key-umbra-color), 0.16);
}

.preview-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-inline-size: 0;
}

.preview-navbar {
  min-block-size: 60px;
  flex-shrink: 0;
}

.preview-content {
  flex: 1 1 auto;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-preview-shell :deep(.layout-vertical-nav) {
    transition: none;
  }
}
</style>
