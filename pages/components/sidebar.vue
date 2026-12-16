<script setup lang="ts">
import SidebarVariantPreview from '@/components/page-template/SidebarVariantPreview.vue'
import type { SidebarVariant } from '@/components/page-template/SidebarVariantPreview.vue'
import DocPageLayout from '@/components/design-system/DocPageLayout.vue'
import DocSection from '@/components/design-system/DocSection.vue'
import CodeHighlight from '@/components/ui/CodeHighlight.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import type { VerticalNavItems } from '@layouts/types'

definePageMeta({ sidebarRoute: 'components-sidebar' })
useHead({ title: 'Sidebar' })

const sections = [
  { id: 'preview', title: 'Preview' },
  { id: 'installation', title: 'Installation' },
  { id: 'usage', title: 'Usage' },
  { id: 'composition', title: 'Composition' },
  { id: 'structure', title: 'Structure' },
  { id: 'examples', title: 'Examples' },
  { id: 'theming', title: 'Theming' },
  { id: 'accessibility', title: 'Accessibility' },
]

const usage = `<script setup lang="ts">
import { VerticalNavLayout } from '@layouts/components'
import type { VerticalNavItems } from '@layouts/types'

const navItems: VerticalNavItems = [
  { heading: 'Workspace' },
  { title: 'Dashboard', to: '/workspace', icon: { icon: 'ri-home-smile-line' } },
]
</script\u003e

<template>
  <VerticalNavLayout :nav-items="navItems">
    <template #navbar="{ toggleVerticalOverlayNavActive }">
      <VBtn
        class="d-lg-none"
        icon="ri-menu-line"
        aria-label="Open navigation"
        @click="toggleVerticalOverlayNavActive(true)"
      />
    </template>
    <slot />
  </VerticalNavLayout>
</template>`

const composition = `VerticalNavLayout
├── VerticalNav
│   ├── #nav-header
│   ├── #before-nav-items
│   ├── navItems
│   │   ├── VerticalNavSectionTitle
│   │   ├── VerticalNavGroup
│   │   │   └── VerticalNavLink
│   │   └── VerticalNavLink
│   ├── bottomNavItems
│   └── #after-nav-items
└── Content shell
    ├── #navbar
    ├── #default
    └── #footer`

const structure = [
  { name: 'Header', description: 'The app logo and collapse controls live in the default header. Use the vertical-nav-header slot on VerticalNavLayout when supplying a custom header.' },
  { name: 'Sections and groups', description: 'Use heading for a section label, children for a collapsible group, and to or href for a link. Groups can display a count through badgeContent.' },
  { name: 'Bottom navigation', description: 'Pass bottom-nav-items for persistent destinations such as Settings or Help.' },
  { name: 'Mobile trigger', description: 'Use the navbar slot’s toggleVerticalOverlayNavActive callback to open the mobile overlay.' },
]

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
  { title: 'Sidebar', href: '#sidebar' },
  { heading: 'Blocks' },
  { title: 'CRUD Page', href: '#crud' },
  { title: 'Login', href: '#login' },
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


interface SidebarVariantSection {
  variant: SidebarVariant
  title: string
  subtitle: string
  chips: string[]
  navItems: VerticalNavItems
  bottomNavItems: VerticalNavItems
  initialHref: string
}

const variantSections: [SidebarVariantSection, ...SidebarVariantSection[]] = [
  {
    variant: 'default',
    title: 'Standard vertical sidebar',
    subtitle: 'Real @layouts VerticalNav (260px) with pin/unpin collapse, VerticalNavSectionTitle, VerticalNavGroup, VerticalNavLink, and bottomNavItems.',
    chips: ['VerticalNav', 'Collapsible rail', 'Bordered surface'],
    navItems: appNavItems,
    bottomNavItems,
    initialHref: '#overview',
  },
  {
    variant: 'locked',
    title: 'Locked full-width sidebar (UI Kit)',
    subtitle: 'Uses VerticalNavLayout disableNavCollapse with layout-nav-sections for text-only headings and flat links without pin controls.',
    chips: ['VerticalNav', 'disableNavCollapse: true', 'layout-nav-sections'],
    navItems: kitNavItems,
    bottomNavItems: [],
    initialHref: '#buttons',
  },
  {
    variant: 'collapsible-submenus',
    title: 'Sidebar with collapsible submenus',
    subtitle: 'Edge-attached sidebar with rounded navigation items and a vertical guide for nested links.',
    chips: ['VerticalNav', 'layout-vertical-nav-tree-submenus', 'Line submenu indicator'],
    navItems: treeSubmenuNavItems,
    bottomNavItems: [],
    initialHref: '#playground-history',
  },
  {
    variant: 'floating-submenus',
    title: 'Floating sidebar with submenus',
    subtitle: 'Detached floating sidebar card (12px margin, 12px radius, bordered surface) with vertical guide-line collapsible submenus.',
    chips: ['VerticalNav', 'layout-vertical-nav-floating', 'layout-vertical-nav-tree-submenus'],
    navItems: treeSubmenuNavItems,
    bottomNavItems: [],
    initialHref: '#playground-history',
  },
]

const [standard, ...examples] = variantSections
</script>

<template>
  <DocPageLayout
    title="Sidebar"
    description="Compose app navigation with section headings, collapsible groups, and links."
    :sections="sections"
  >
    <template #actions>
      <TemplatePrompt template="sidebar" />
    </template>

    <DocSection id="preview" title="Preview" description="Expand a group or select a link to see its active state.">
      <SidebarVariantPreview
        v-bind="standard"
      />
    </DocSection>

    <DocSection id="installation" title="Installation">
      <p class="text-body-2 mb-0">
        <code>VerticalNavLayout</code> and <code>VerticalNav</code> ship with Materio Designer. Import them from <code>@layouts/components</code>.
      </p>
    </DocSection>

    <DocSection id="usage" title="Usage" description="Use VerticalNavLayout in a Nuxt layout to connect navigation, the mobile trigger, and page content.">
      <CodeHighlight :code="usage" language="vue" />
    </DocSection>

    <DocSection id="composition" title="Composition" description="VerticalNavLayout owns the shell and passes navigation items and slots to VerticalNav.">
      <CodeHighlight :code="composition" language="text" />
    </DocSection>

    <DocSection id="structure" title="Structure">
      <dl class="d-flex flex-column gap-4">
        <div v-for="item in structure" :key="item.name">
          <dt class="text-subtitle-2 mb-1">{{ item.name }}</dt>
          <dd class="text-body-2 text-medium-emphasis">{{ item.description }}</dd>
        </div>
      </dl>
    </DocSection>

    <DocSection id="examples" title="Examples" description="Compare fixed-width navigation, inline submenus, and a floating sidebar.">
      <div class="d-flex flex-column gap-10">
        <SidebarVariantPreview
          v-for="item in examples"
          :key="item.variant"
          v-bind="item"
        />
      </div>
    </DocSection>

    <DocSection id="theming" title="Theming">
      <p class="text-body-2 mb-0">
        The previews inherit the active Vuetify theme. The standard, locked, and collapsible submenu variants use a bordered surface. The floating variant adds an inset and subtle elevation.
      </p>
    </DocSection>

    <DocSection id="accessibility" title="Accessibility">
      <ul class="text-body-2 ps-4 mb-0">
        <li>Give icon-only controls an accessible name.</li>
        <li>Preserve visible keyboard focus and use descriptive labels for links and groups.</li>
        <li>Keep a text alternative available when the sidebar collapses to icons.</li>
      </ul>
    </DocSection>
  </DocPageLayout>
</template>
