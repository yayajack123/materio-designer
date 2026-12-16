import type { VerticalNavItems } from '@layouts/types'
import { SHOWCASE_DOMAINS, SHOWCASE_ITEMS } from '@/data/uiShowcase'

export const appNavItems = [
  {
    title: 'Dashboard',
    to: { name: 'workspace' },
    icon: { icon: 'ri-home-smile-line' },
  },
] satisfies VerticalNavItems

export const kitNavItems = [
  {
    title: 'Introduction',
    icon: { icon: 'ri-book-open-line' },
    children: [
      { title: 'Intro', to: { name: 'design-system-intro' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Installation', to: { name: 'design-system-installation' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Theming', to: { name: 'design-system-theming' }, icon: { icon: 'ri-circle-line' } },
    ],
  },
  {
    title: 'Foundation',
    icon: { icon: 'ri-palette-line' },
    children: [
      { title: 'Typography', to: { name: 'design-system-typography' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Color System', to: { name: 'design-system-color-system' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Spacing', to: { name: 'design-system-spacing' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Iconography', to: { name: 'design-system-iconography' }, icon: { icon: 'ri-circle-line' } },
    ],
  },
  {
    title: 'Component',
    icon: { icon: 'ri-layout-grid-line' },
    children: [
      { title: 'Accordion', to: { name: 'components-accordion' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Alert', to: { name: 'components-alert' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Attachment', to: { name: 'components-attachment' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Autocomplete', to: { name: 'components-autocomplete' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Avatar', to: { name: 'components-avatar' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Breadcrumb', to: { name: 'components-breadcrumb' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Bubble', to: { name: 'components-bubble' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Buttons', to: { name: 'components-buttons' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Button Group', to: { name: 'components-button-group' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Button Toggle', to: { name: 'components-button-toggle' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Card', to: { name: 'components-card' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Chart', to: { name: 'components-chart' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Checkbox', to: { name: 'components-checkbox' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Chips', to: { name: 'components-chips' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Code Highlight', to: { name: 'components-code-highlight' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Date Picker', to: { name: 'components-date-picker' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Dialog', to: { name: 'components-dialog' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Drawer', to: { name: 'components-drawer' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Pagination', to: { name: 'components-pagination' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Radio', to: { name: 'components-radio' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Rich text editor', to: { name: 'components-rich-text-editor' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Section Header', to: { name: 'components-section-header' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Select', to: { name: 'components-select' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Sidebar', to: { name: 'components-sidebar' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Skeleton', to: { name: 'components-skeleton' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Slider', to: { name: 'components-slider' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Snackbar', to: { name: 'components-snackbar' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Stepper', to: { name: 'components-stepper' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Switch', to: { name: 'components-switch' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Table', to: { name: 'components-table' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Tabs', to: { name: 'components-tabs' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Text Field', to: { name: 'components-text-field' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Toast', to: { name: 'components-toast' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Tooltip', to: { name: 'components-tooltip' }, icon: { icon: 'ri-circle-line' } },
    ],
  },
  {
    title: 'Blocks',
    icon: { icon: 'ri-layout-line' },
    children: [
      { title: 'CRUD Page', to: { name: 'page-template-crud-page' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Detail Page', to: { name: 'page-template-detail-page', query: { id: '1', tab: 'details' } }, icon: { icon: 'ri-circle-line' } },
      { title: 'Form', to: { name: 'page-template-form' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Form Stepper', to: { name: 'page-template-form-stepper' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Login', to: { name: 'page-template-login' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Signup', to: { name: 'page-template-signup' }, icon: { icon: 'ri-circle-line' } },
      { title: 'Stat Card', to: { name: 'page-template-stat-card' }, icon: { icon: 'ri-circle-line' } },
    ],
  },
] satisfies VerticalNavItems

export const showcaseNavItems = SHOWCASE_DOMAINS.map(domain => ({
  title: domain.label,
  icon: { icon: domain.icon },
  children: SHOWCASE_ITEMS
    .filter(item => item.domain === domain.id)
    .map(item => ({
      title: item.title,
      to: item.to,
      icon: { icon: item.icon },
    })),
})) satisfies VerticalNavItems

export const mainNavItems = [
  ...appNavItems,
  ...kitNavItems,
  ...showcaseNavItems,
] satisfies VerticalNavItems

export const kitSidebarItems: VerticalNavItems = kitNavItems.flatMap(group => [
  { heading: group.title === 'Component' ? 'Components' : group.title },
  ...group.children,
])

export const showcaseSidebarItems: VerticalNavItems = [
  {
    title: 'All Showcase',
    to: { name: 'showcase' },
    icon: { icon: 'ri-layout-grid-line' },
  },
  ...showcaseNavItems.flatMap(group => [
    { heading: group.title },
    ...group.children,
  ]),
]

export const bottomNavItems: VerticalNavItems = []

export default mainNavItems
