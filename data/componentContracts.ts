export interface ComponentContract {
  id: string
  componentName: string
  importPath: string
  intent: string
  anatomy: string[]
  allowedVariants: string[]
  whenToUse: string[]
  whenNotToUse: string[]
  goldenReference?: string
}

export const componentContracts: ComponentContract[] = [
  {
    id: 'table',
    componentName: 'VDataTable / VDataTableServer / UiTableView',
    importPath: '@/components/ui/UiTableView.vue',
    intent: 'Render structured listing pages with tabs, filter bar, loading skeleton, and responsive desktop/mobile presentation.',
    anatomy: [
      'UiSectionHeader (optional page header via title/description/back props or #actions slot)',
      'Tabs bar (optional status/category filter tabs)',
      '#filters slot (search VTextField, status VSelect, reset action)',
      'VDataTable / VDataTableServer (desktop) or #mobile-cards slot (mobileCards mode)',
    ],
    allowedVariants: [
      'mobileCards: boolean (use explicit #mobile-cards when mobile needs custom grouping; otherwise keep horizontal scroll)',
      'freezeColumn: "none" | "first" | "last" | "both"',
      'Cell padding: 20px horizontal, 8px vertical for two-line content (per spec/design.md)',
    ],
    whenToUse: [
      'Any admin listing page with rows, filters, pagination, or status tabs.',
      'Use VDataTableServer inside or alongside parent pagination when data comes from an API.',
    ],
    whenNotToUse: [
      'Do NOT use raw VDataTable directly on listing pages when UiTableView fits.',
      'Do NOT invent per-page table density or double-pad two-line cells.',
      'Do NOT silently choose between mobileCards and horizontal scroll without confirming layout intent.',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue, pages/page-template/order.vue',
  },
  {
    id: 'section-header',
    componentName: 'UiSectionHeader',
    importPath: '@/components/ui/UiSectionHeader.vue',
    intent: 'Standardize page or section title, optional back navigation, description, and right-aligned primary actions.',
    anatomy: [
      'Optional back IconBtn (when :back route is provided)',
      'Heading (title + titleClass, default text-h5, use text-h4 for top-level form/page headers)',
      'Optional description (text-body-2 text-medium-emphasis)',
      '#actions slot (right-aligned VBtn controls with gap-3)',
    ],
    allowedVariants: [
      'titleClass: "text-h4" (page-level) | "text-h5" (section-level)',
      'customBack: boolean (emit click:back instead of router navigation)',
    ],
    whenToUse: [
      'Top of every admin listing, form, or dashboard section that needs a title and action buttons.',
    ],
    whenNotToUse: [
      'Do NOT hand-roll custom flex header rows when UiSectionHeader already handles back + title + #actions.',
    ],
    goldenReference: 'pages/page-template/form.vue, pages/page-template/crud-page/index.vue',
  },
  {
    id: 'buttons',
    componentName: 'VBtn / IconBtn',
    importPath: 'Vuetify auto-import (VBtn) / @core/components (IconBtn)',
    intent: 'Trigger actions and form submissions with clear visual hierarchy.',
    anatomy: [
      'VBtn (primary/secondary/outlined/tonal/text action with optional prepend-icon or append-icon)',
      'IconBtn (text-variant VBtn alias for compact icon-only actions with VTooltip + aria-label)',
    ],
    allowedVariants: [
      'variant: "flat" | "elevated" | "outlined" | "tonal" | "text" | "plain"',
      'color: "primary" | "secondary" | "success" | "warning" | "error" | "info"',
      'size: "small" | "default" | "large"',
    ],
    whenToUse: [
      'Use color="primary" for the single main CTA per section/header.',
      'Use variant="outlined" for secondary/cancel/discard actions alongside primary CTA.',
      'Use IconBtn with aria-label and VTooltip for table row actions or back buttons.',
    ],
    whenNotToUse: [
      'Do NOT use raw <button> HTML elements for UI actions.',
      'Do NOT place multiple competing primary filled buttons in the same action group.',
      'Do NOT use VBtn without :to for pure navigation links when a route link is expected.',
    ],
    goldenReference: 'pages/page-template/form.vue, pages/page-template/detail-page.vue',
  },
  {
    id: 'card',
    componentName: 'VCard',
    importPath: 'Vuetify auto-import (VCard, VCardItem, VCardTitle, VCardText, VCardActions)',
    intent: 'Group related information, forms, or KPI summaries into a surface container.',
    anatomy: [
      'VCard (root surface container)',
      'VCardItem / VCardTitle / VCardSubtitle (optional header)',
      'VCardText (main content body)',
      'VCardActions (optional footer actions)',
    ],
    allowedVariants: [
      'variant: "elevated" | "flat" | "outlined" | "tonal"',
      'Project default skin uses Skins.Bordered (border + clean surface)',
    ],
    whenToUse: [
      'Form sections, KPI summary cards, detail panels, and modal/dialog inner surfaces.',
    ],
    whenNotToUse: [
      'Do NOT nest elevated VCards inside another elevated VCard; use flat/outlined sub-panels or dividers instead.',
      'Do NOT hardcode background hex colors; use semantic surface/tonal colors.',
    ],
    goldenReference: 'pages/page-template/form.vue, pages/page-template/detail-page.vue',
  },
  {
    id: 'dialog',
    componentName: 'VDialog',
    importPath: 'Vuetify auto-import (VDialog) / @/components/dialogs/*',
    intent: 'Focus user attention on a short task, form, or destructive confirmation without leaving the page.',
    anatomy: [
      'VDialog (controlled via v-model in parent, max-width 440-600px)',
      'VCard > VCardTitle + VCardText + VCardActions',
      'Cancel (variant="outlined" / "text") + Confirm (color="primary" or "error" for delete)',
    ],
    allowedVariants: [
      'max-width: "440" (confirmations) | "560"-"720" (focused CRUD forms)',
      'persistent: boolean (use for dirty forms or critical confirmations)',
    ],
    whenToUse: [
      'Delete/discard confirmations (never use browser window.confirm).',
      'Short create/edit forms with 2-6 fields.',
    ],
    whenNotToUse: [
      'Do NOT use VDialog for multi-section complex forms (use a dedicated page like pages/page-template/form.vue).',
      'Do NOT use window.confirm() or window.alert().',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue, pages/page-template/form.vue',
  },
  {
    id: 'text-field',
    componentName: 'VTextField',
    importPath: 'Vuetify auto-import (VTextField)',
    intent: 'Capture single-line text, numbers, search queries, or validated form inputs.',
    anatomy: [
      'VTextField (outlined default, comfortable density via Vuetify defaults)',
      'Optional #prepend-inner / #append-inner icons',
      'Built-in error-messages / :rules validation feedback',
    ],
    allowedVariants: [
      'variant: "outlined" (project default)',
      'density: "comfortable" (default) | "compact" (dense filter bars only)',
    ],
    whenToUse: [
      'All short text, numeric, email, phone, and search inputs inside VForm or filter bars.',
    ],
    whenNotToUse: [
      'Do NOT use raw <input> elements for standard text fields.',
      'Do NOT use VTextField for multi-line descriptions (use VTextarea) or fixed option lists (use VSelect).',
    ],
    goldenReference: 'pages/page-template/form.vue, pages/page-template/crud-page/index.vue',
  },
  {
    id: 'select',
    componentName: 'VSelect',
    importPath: 'Vuetify auto-import (VSelect)',
    intent: 'Select one or more values from a known, finite list of options.',
    anatomy: [
      'VSelect (outlined default, clearable when used as a table filter)',
    ],
    allowedVariants: [
      'variant: "outlined" (project default)',
      'clearable: boolean (recommended for filter bars)',
    ],
    whenToUse: [
      'Status filters, category pickers, and fixed enum fields with <= 15 options.',
    ],
    whenNotToUse: [
      'Do NOT use VSelect for large or async server-searched datasets (use UiAutoComplete).',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue, pages/page-template/form.vue',
  },
  {
    id: 'autocomplete',
    componentName: 'VAutocomplete / UiAutoComplete',
    importPath: '@/components/ui/UiAutoComplete.vue',
    intent: 'Search and select from large local lists or paginated asynchronous API endpoints.',
    anatomy: [
      'VAutocomplete (local filtering)',
      'UiAutoComplete (async callback with { search, page } and pagination)',
    ],
    allowedVariants: [
      'callback: ({ search, page }) => Promise<UiAutoCompleteCallbackResponse>',
    ],
    whenToUse: [
      'Use UiAutoComplete when options are fetched asynchronously or paginated from an API.',
      'Use VAutocomplete when all options are already loaded locally (> 10 items).',
    ],
    whenNotToUse: [
      'Do NOT use UiAutoComplete for static 3-5 item lists (use VSelect or VRadioGroup).',
    ],
    goldenReference: 'components/ui/UiAutoComplete.vue',
  },
  {
    id: 'tabs',
    componentName: 'VTabs / VTab / VWindow',
    importPath: 'Vuetify auto-import (VTabs, VTab, VWindow, VWindowItem)',
    intent: 'Switch between related views or datasets within the same page context.',
    anatomy: [
      'VTabs (with class="v-tabs-bordered" for bordered style)',
      'VTab items with explicit value',
      'VWindow + VWindowItem (when switching full panel content)',
    ],
    allowedVariants: [
      'v-tabs-bordered (project standard)',
      'Sync active tab with route.query.tab on detail pages when deep-linking is useful',
    ],
    whenToUse: [
      'Detail pages with 2-5 sub-views (e.g. Details, Sessions, Books) or status-segmented tables.',
    ],
    whenNotToUse: [
      'Do NOT use tabs for primary app navigation or multi-step linear wizards (use AppStepper).',
    ],
    goldenReference: 'pages/page-template/detail-page.vue, pages/page-template/class-list.vue',
  },
  {
    id: 'snackbar',
    componentName: 'VSnackbar',
    importPath: 'Vuetify auto-import (VSnackbar)',
    intent: 'Provide non-blocking transient feedback after save, copy, delete, or error actions.',
    anatomy: [
      'VSnackbar (v-model controlled by parent)',
      'Semantic color ("success" | "error" | "warning" | "info")',
      'Concise active-voice message + optional close/undo action',
    ],
    allowedVariants: [
      'color: "success" | "error" | "warning" | "info"',
      'timeout: 3000-5000ms',
    ],
    whenToUse: [
      'After async mutations (save, update, delete), clipboard copy, or validation summary.',
    ],
    whenNotToUse: [
      'Do NOT use VSnackbar for persistent page-level errors or inline field validation (use VAlert or field :rules).',
    ],
    goldenReference: 'pages/page-template/form.vue, pages/page-template/detail-page.vue',
  },
  {
    id: 'alert',
    componentName: 'VAlert',
    importPath: 'Vuetify auto-import (VAlert)',
    intent: 'Display persistent contextual notices, warnings, or recoverable error banners inside a page or form.',
    anatomy: [
      'VAlert (type/color semantic, variant="tonal" | "outlined")',
      'Title + concise actionable message + optional retry button',
    ],
    allowedVariants: [
      'type: "info" | "success" | "warning" | "error"',
      'variant: "tonal" (default) | "outlined"',
    ],
    whenToUse: [
      'API load failures with retry action, permission notices, or form-level warnings.',
    ],
    whenNotToUse: [
      'Do NOT use VAlert for transient action confirmations (use VSnackbar).',
      'Do NOT stack more than 2 alerts consecutively.',
    ],
  },
  {
    id: 'chips',
    componentName: 'VChip',
    importPath: 'Vuetify auto-import (VChip)',
    intent: 'Display compact status badges, category tags, or removable filter tokens.',
    anatomy: [
      'VChip (size="small" | "default", variant="tonal" | "outlined")',
    ],
    allowedVariants: [
      'color: "primary" | "secondary" | "success" | "warning" | "error" | "info"',
      'variant: "tonal" (status default) | "outlined"',
    ],
    whenToUse: [
      'Table status columns, active filter pills, and compact metadata tags.',
    ],
    whenNotToUse: [
      'Do NOT use VChip as a primary form submit button (use VBtn).',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue, pages/page-template/order.vue',
  },
  {
    id: 'avatar',
    componentName: 'VAvatar',
    importPath: 'Vuetify auto-import (VAvatar)',
    intent: 'Represent a user, student, or entity with an image, initials, or icon.',
    anatomy: [
      'VAvatar (size + tonal/grey background + VImg or 2-char initials via avatarText)',
    ],
    allowedVariants: [
      'size: 32 | 34 | 40 | 48 | 64',
    ],
    whenToUse: [
      'Detail page headers, table user cells, and chat/profile lists.',
    ],
    whenNotToUse: [
      'Do NOT forget fallback initials when avatar image URL is missing.',
    ],
    goldenReference: 'pages/page-template/detail-page.vue, pages/page-template/crud-page/index.vue',
  },
  {
    id: 'accordion',
    componentName: 'VExpansionPanels / VExpansionPanel',
    importPath: 'Vuetify auto-import (VExpansionPanels, VExpansionPanel)',
    intent: 'Organize secondary or grouped details into collapsible sections.',
    anatomy: [
      'VExpansionPanels > VExpansionPanel (title + text)',
    ],
    allowedVariants: [
      'variant: "default" | "accordion" | "inset" | "popout"',
    ],
    whenToUse: [
      'Mobile grouped views, FAQ/settings sections, or progressive disclosure of secondary metadata.',
    ],
    whenNotToUse: [
      'Do NOT hide primary required form fields inside collapsed panels.',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue',
  },
  {
    id: 'checkbox',
    componentName: 'VCheckbox',
    importPath: 'Vuetify auto-import (VCheckbox)',
    intent: 'Toggle one or more independent boolean options.',
    anatomy: [
      'VCheckbox (label + model-value + hide-details when inside compact lists)',
    ],
    allowedVariants: [
      'color: "primary" (default)',
    ],
    whenToUse: [
      'Multi-select options, table row selection, and agreement/consent toggles.',
    ],
    whenNotToUse: [
      'Do NOT use VCheckbox for mutually exclusive choices (use VRadioGroup) or instant system settings (use VSwitch).',
    ],
  },
  {
    id: 'radio',
    componentName: 'VRadioGroup / VRadio',
    importPath: 'Vuetify auto-import (VRadioGroup, VRadio)',
    intent: 'Select a single option from 2-5 mutually exclusive visible choices.',
    anatomy: [
      'VRadioGroup (label + v-model) > VRadio items',
    ],
    allowedVariants: [
      'inline: boolean',
    ],
    whenToUse: [
      'When all 2-5 options should remain visible for quick comparison.',
    ],
    whenNotToUse: [
      'Do NOT use VRadioGroup for > 6 options (use VSelect).',
    ],
    goldenReference: 'pages/page-template/form.vue',
  },
  {
    id: 'switch',
    componentName: 'VSwitch',
    importPath: 'Vuetify auto-import (VSwitch)',
    intent: 'Toggle a binary active/enabled state.',
    anatomy: [
      'VSwitch (label + v-model + color="primary")',
    ],
    allowedVariants: [
      'color: "primary" | "success"',
    ],
    whenToUse: [
      'Active/inactive toggles, feature flags, and boolean settings.',
    ],
    whenNotToUse: [
      'Do NOT use VSwitch for multi-option selection.',
    ],
    goldenReference: 'pages/page-template/form.vue',
  },
  {
    id: 'slider',
    componentName: 'VSlider / VRangeSlider',
    importPath: 'Vuetify auto-import (VSlider, VRangeSlider)',
    intent: 'Select a numeric value or range within a bounded min/max interval.',
    anatomy: [
      'VSlider / VRangeSlider (min, max, step, thumb-label)',
    ],
    allowedVariants: [
      'color: "primary"',
    ],
    whenToUse: [
      'Bounded numeric ranges like opacity, price range, or percentage thresholds.',
    ],
    whenNotToUse: [
      'Do NOT use VSlider when exact numeric entry is required without a companion VTextField.',
    ],
  },
  {
    id: 'pagination',
    componentName: 'VPagination / TablePagination',
    importPath: '@core/components/TablePagination.vue',
    intent: 'Navigate paginated datasets with item-range summary.',
    anatomy: [
      'TablePagination (showing X to Y of Z + VPagination)',
    ],
    allowedVariants: [
      'total-visible: 5 (recommended)',
    ],
    whenToUse: [
      'Custom lists or tables that manage pagination outside UiTableView.',
    ],
    whenNotToUse: [
      'Do NOT duplicate pagination when UiTableView already renders it.',
    ],
  },
  {
    id: 'stepper',
    componentName: 'AppStepper',
    importPath: '@core/components/AppStepper.vue',
    intent: 'Guide users through a linear multi-step workflow.',
    anatomy: [
      'AppStepper (items + currentStep) paired with step content & Back/Next VBtn controls',
    ],
    allowedVariants: [
      'direction: "horizontal" | "vertical"',
    ],
    whenToUse: [
      'Multi-step onboarding or creation flows with sequential validation.',
    ],
    whenNotToUse: [
      'Do NOT use AppStepper for non-linear section switching (use VTabs).',
    ],
  },
  {
    id: 'tooltip',
    componentName: 'VTooltip / IconBtn',
    importPath: 'Vuetify auto-import (VTooltip)',
    intent: 'Provide short supplementary hints on hover/focus for icon-only controls.',
    anatomy: [
      'IconBtn (with aria-label) > VTooltip (activator="parent", location="top")',
    ],
    allowedVariants: [
      'location: "top" | "bottom" | "start" | "end"',
    ],
    whenToUse: [
      'Icon-only action buttons in headers and table rows.',
    ],
    whenNotToUse: [
      'Do NOT put essential instructions or interactive links inside VTooltip.',
    ],
    goldenReference: 'components/ui/UiSectionHeader.vue',
  },
  {
    id: 'breadcrumb',
    componentName: 'VBreadcrumbs',
    importPath: 'Vuetify auto-import (VBreadcrumbs)',
    intent: 'Show hierarchical location when a page sits 3+ levels deep.',
    anatomy: [
      'VBreadcrumbs (items with title, to, disabled on current item)',
    ],
    allowedVariants: [
      'density: "compact" | "default"',
    ],
    whenToUse: [
      'Deep nested admin hierarchies where back button alone is insufficient.',
    ],
    whenNotToUse: [
      'Do NOT add breadcrumbs on top-level pages as decoration.',
    ],
  },
  {
    id: 'chart',
    componentName: 'VueApexCharts / ClientOnly',
    importPath: '@/components/VueApexCharts.client.vue',
    intent: 'Render responsive, theme-aware analytics charts on client.',
    anatomy: [
      'ClientOnly > VueApexCharts (options using Vuetify theme CSS vars + series)',
    ],
    allowedVariants: [
      'Wrap inside VCard with clear title, timeframe, and empty/loading fallback',
    ],
    whenToUse: [
      'Dashboard analytics and trend visualizations.',
    ],
    whenNotToUse: [
      'Do NOT render ApexCharts without ClientOnly / .client.vue wrapper in Nuxt SSR.',
      'Do NOT hardcode light-only chart label colors.',
    ],
    goldenReference: 'pages/page-template/digital-dashboard.vue',
  },
  {
    id: 'code-highlight',
    componentName: 'CodeHighlight',
    importPath: '@/components/ui/CodeHighlight.vue',
    intent: 'Display read-only syntax-highlighted code snippets with copy feedback.',
    anatomy: [
      'CodeHighlight (:code, :language)',
    ],
    allowedVariants: [
      'language: "vue" | "ts" | "bash" | "json"',
    ],
    whenToUse: [
      'Design system documentation and developer-facing snippet previews.',
    ],
    whenNotToUse: [
      'Do NOT use CodeHighlight for editable code inputs.',
    ],
  },
  {
    id: 'date-picker',
    componentName: 'AppDateTimePicker',
    importPath: '@core/components/app-form-elements/AppDateTimePicker.vue',
    intent: 'Allow users to pick a single date, date range, multiple dates, or date-time value using a Vuetify-styled Flatpickr popover.',
    anatomy: [
      'VInput + VField wrapper (outlined, comfortable density by default)',
      'FlatPickr input or inline calendar container',
      'Optional append-inner-icon (ri-calendar-line) and clearable control',
    ],
    allowedVariants: [
      'config.mode: "single" (default) | "range" | "multiple"',
      'config.enableTime: boolean (with optional config.noCalendar for time-only)',
      'config.inline: boolean (embedded calendar without popover)',
      'density: "comfortable" (forms) | "compact" (filter bars)',
    ],
    whenToUse: [
      'Forms, filter bars, and dialogs requiring date, date-range, or date-time selection.',
      'Pair with a VSelect preset control when users frequently pick relative ranges (Today, Last 7 days).',
    ],
    whenNotToUse: [
      'Do NOT use raw <input type="date"> when consistent theme styling, range mode, or VForm validation is needed.',
      'Do NOT omit config.dateFormat or a clear label when the expected format is non-obvious.',
    ],
    goldenReference: 'pages/attendance.vue, pages/reports.vue',
  },
]

export const findComponentContract = (componentName: string): ComponentContract | undefined => {
  const normalized = componentName.trim().toLowerCase()
  return componentContracts.find(contract =>
    contract.componentName.toLowerCase() === normalized
    || contract.componentName.toLowerCase().split(' / ').includes(normalized),
  )
}
