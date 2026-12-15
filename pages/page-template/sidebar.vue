<script setup lang="ts">
import SidebarVariantPreview from '@/components/page-template/SidebarVariantPreview.vue'
import type { SidebarNavPageInfo, SidebarVariant } from '@/components/page-template/SidebarVariantPreview.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import type { VerticalNavItems } from '@layouts/types'

definePageMeta({ sidebarRoute: 'page-template-sidebar' })
useHead({ title: 'Sidebar template' })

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

const navLabelMap: Record<string, SidebarNavPageInfo> = {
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

interface SidebarVariantSection {
  variant: SidebarVariant
  title: string
  subtitle: string
  chips: string[]
  navItems: VerticalNavItems
  bottomNavItems: VerticalNavItems
  initialHref: string
}

const variantSections: SidebarVariantSection[] = [
  {
    variant: 'default',
    title: 'Standard vertical sidebar',
    subtitle: 'Real @layouts VerticalNav (260px) with pin/unpin collapse, VerticalNavSectionTitle, VerticalNavGroup, VerticalNavLink, and bottomNavItems.',
    chips: ['VerticalNav', 'Collapsible rail', 'Skins.Bordered / Default'],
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
    subtitle: 'Edge-attached vertical sidebar adapted from shadcn/ui with vertical guide-line submenu indicators and rounded navigation items.',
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

    <div class="d-flex flex-column gap-10">
      <SidebarVariantPreview
        v-for="item in variantSections"
        :key="item.variant"
        :variant="item.variant"
        :title="item.title"
        :subtitle="item.subtitle"
        :chips="item.chips"
        :nav-items="item.navItems"
        :bottom-nav-items="item.bottomNavItems"
        :initial-href="item.initialHref"
        :nav-label-map="navLabelMap"
      />
    </div>
  </section>
</template>
