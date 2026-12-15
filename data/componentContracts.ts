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
    id: 'chat-decision-board',
    componentName: 'DecisionBoard / DecisionFormDialog',
    importPath: '@/components/chat-decision/DecisionBoard.vue',
    intent: 'Edit a chatbot decision tree through successive question columns and validated content drafts.',
    anatomy: ['Topic title and rename action', '320px columns with opening messages and Subtopic/Back/End buttons', 'Message/button menus and local horizontal scroll region', 'DecisionFormDialog for name, message and button type drafts'],
    allowedVariants: ['DecisionBoard: topic: DecisionTopic', 'Board emits rename, message(node), add(node), edit(node, button), delete(node, button), back', 'DecisionFormDialog: v-model, kind: topic | message | button, editing, initial: DecisionDraft, serverError; emits save(draft)'],
    whenToUse: ['Booking Management chatbot content configuration', 'Editing nested topic choices with terminal support messages'],
    whenNotToUse: ['Use the existing conversation chat components for live-message layouts.', 'Do not mutate domain content inside the board; parents own mutations and destructive confirmations.', 'Do not imply a connected chatbot or persisted backend from session-only fixtures.'],
    goldenReference: 'pages/page-template/chat-content/index.vue, pages/page-template/chat-content/[id].vue',
  },
  {
    id: 'stat-card',
    componentName: 'UiStatCard',
    importPath: '@/components/ui/UiStatCard.vue',
    intent: 'Render read-only dashboard totals with consistent typography, spacing and optional semantic accents.',
    anatomy: ['Metric label and formatted value', 'Optional icon, period and supporting text', 'Status bottom accent or period start accent'],
    allowedVariants: ['variant: status | period | summary (default)', 'label: string; value: string | number, including zero', 'icon, period, supportingText: optional strings', 'color: primary | secondary | success | info | warning | error'],
    whenToUse: ['Compact dashboard totals, status counts and period summaries', 'Blocks Stat Card dashboard examples'],
    whenNotToUse: ['Do not put fetching or domain formatting inside the card.', 'Use chart components for data visualizations and tables for detailed records.', 'Do not add hover movement or button semantics to read-only metrics.'],
    goldenReference: 'pages/page-template/stat-card.vue, pages/page-template/digital-dashboard.vue, pages/dashboard-teacher.vue',
  },
  {
    id: 'rich-text-editor',
    componentName: 'TiptapEditor',
    importPath: '@core/components/TiptapEditor.vue',
    intent: 'Compose HTML rich text for News using the installed Tiptap engine.',
    anatomy: ['Visible label and accessible textbox', 'Wrapping formatting toolbar with selected states', 'Local image picker and link/image URL dialogs', 'Parent validation errors'],
    allowedVariants: ['v-model: HTML string', 'label, placeholder, isDivider', 'readonly, disabled, errorMessages, maxImageSize', 'focus() and blur event'],
    whenToUse: ['Formatted article or news content inside ClientOnly', 'Language-specific HTML input with parent-owned validation and save/discard'],
    whenNotToUse: ['Do not describe this Tiptap component as CKEditor.', 'Do not treat HTML output as an application-wide sanitizer or upload service.', 'Do not use for the separate marketing canvas or plain-text fields.'],
    goldenReference: 'pages/components/rich-text-editor.vue, components/news/NewsForm.vue',
  },
  {
    id: 'attachment',
    componentName: 'UiAttachment',
    importPath: '@/components/ui/UiAttachment.vue',
    intent: 'Select, validate, preview, and remove local or stored image/document attachments; parent owns upload and persistence.',
    anatomy: ['Accessible label and optional count', 'File picker and optional drop zone', 'Image thumbnails or document metadata rows', 'Preview/download/remove actions', 'Guidance, validation errors, and parent-controlled progress'],
    allowedVariants: ['kind: image | document | mixed', 'Single replacement or multiple selection with maxFiles/maxFileSize', 'readonly, disabled, busy, progress, errorMessages', 'Attachment[] model with source: local (File) or remote (url)'],
    whenToUse: ['Image fields in Category and Form templates', 'Document or mixed attachment selection before parent form submission'],
    whenNotToUse: ['Do not treat local selection as a completed server upload.', 'Do not persist blob preview URLs; upload File objects or explicitly encode demo images.', 'Do not use for video processing, image cropping, or document editing.'],
    goldenReference: 'pages/components/attachment.vue, components/category/CategoryFormDialog.vue, pages/page-template/form.vue',
  },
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
    intent: 'Standardize listing, form, and detail page headers with a consistent flat secondary back IconBtn, customizable identity content, and horizontal action rules.',
    anatomy: [
      'Optional back IconBtn (flat secondary IconBtn with ri-arrow-left-line, aria-label, and VTooltip via back or customBack + backLabel)',
      'Optional #prepend slot (leading VAvatar or icon tile between back button and title, e.g. student detail identity)',
      'Heading & description (title + titleClass default text-h4 for uniform page titles; override to text-h5 for nested sub-sections) or custom #default slot',
      '#actions slot (strictly horizontal flex-row action bar with gap-3; max 1 primary CTA, others outlined or text)',
    ],
    allowedVariants: [
      'titleClass: "text-h4" (default, uniform across listing/form/detail pages) | "text-h5" (nested sub-section header)',
      'back: RouteLocationRaw | customBack: boolean (emit click:back without router navigation) + backLabel: string',
      'Slots: #prepend (avatar/media), #default (custom title/subtitle/meta), #actions (horizontal VBtn row)',
    ],
    whenToUse: [
      'Top of every admin detail, form, rating/review, listing, or dashboard section.',
      'Use #prepend and #default when a detail page needs avatar + identity subtitle (like /page-template/crud-page/demo-1 or /page-template/detail-page).',
      'Keep #actions horizontal with at most 1 filled primary CTA; use variant="outlined" or variant="text" for all secondary/tertiary actions.',
    ],
    whenNotToUse: [
      'Do NOT hand-roll custom <header> flex rows on detail pages when UiSectionHeader handles back + #prepend + #default + #actions.',
      'Do NOT override the back button with variant="outlined" or color="primary"; always use UiSectionHeader\'s flat secondary IconBtn.',
      'Do NOT stack header action buttons vertically or place more than 1 filled primary CTA in #actions.',
    ],
    goldenReference: 'pages/page-template/product-management/[id]/index.vue, pages/page-template/product-management/[id]/reviews.vue, pages/page-template/crud-page/[id].vue, pages/page-template/detail-page.vue, pages/components/section-header.vue',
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
    id: 'button-group',
    componentName: 'VBtnGroup',
    importPath: 'Vuetify auto-import (VBtnGroup, VBtn)',
    intent: 'Group related, independently actionable buttons.',
    anatomy: ['VBtnGroup with a group label > VBtn actions'],
    allowedVariants: ['Shared variant, density, rounded, and optional divided separators'],
    whenToUse: ['Compact sets of actions such as alignment controls or Undo and Redo.'],
    whenNotToUse: ['Use VBtnToggle for a set with a persistent selection.'],
    goldenReference: 'components/marketing/MarketingElementProperties.vue',
  },
  {
    id: 'button-toggle',
    componentName: 'VBtnToggle',
    importPath: 'Vuetify auto-import (VBtnToggle, VBtn)',
    intent: 'Bind the active selection in a group of buttons.',
    anatomy: ['VBtnToggle (v-model) > VBtn options with explicit values and aria-pressed'],
    allowedVariants: ['Single, mandatory, and multiple selection'],
    whenToUse: ['View selectors and independent formatting options.'],
    whenNotToUse: ['Use VBtnGroup when every button triggers an independent action.'],
    goldenReference: 'components/ui/UiTableView.vue',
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
      'Do NOT use VDialog for forms with 6+ fields or multiple sections (use a Form Drawer via VNavigationDrawer temporary location="right", or a dedicated page like pages/page-template/form.vue).',
      'Do NOT use window.confirm() or window.alert().',
    ],
    goldenReference: 'pages/page-template/crud-page/index.vue, pages/page-template/form.vue',
  },
  {
    id: 'drawer',
    componentName: 'VNavigationDrawer / AppDrawerHeaderSection',
    importPath: 'Vuetify auto-import (VNavigationDrawer) / @core/components/AppDrawerHeaderSection.vue',
    intent: 'Slide-over form or detail panel replacing a modal when more fields or grouped sections are needed without navigating to a new page.',
    anatomy: [
      'VNavigationDrawer (temporary, location="right", :width="480" | "640", max-inline-size: 100vw)',
      'Sticky Header: AppDrawerHeaderSection or custom title/subtitle + close IconBtn (aria-label) + VDivider',
      'Scrollable Body: flex-grow-1 overflow-y-auto pa-6 wrapping VForm and grouped sections',
      'Sticky Footer: VDivider + pa-4 px-6 d-flex justify-end gap-3 (outlined Cancel + primary Save)',
    ],
    allowedVariants: [
      'width: 480 (standard multi-field form) | 640-860 (wide settings/detail drawer)',
      'location: "right" (default LTR) with temporary prop',
      'Always constrain max-inline-size: 100vw for mobile viewports',
    ],
    whenToUse: [
      'Medium-to-large forms (6-15 fields or 2-3 grouped sections) where keeping the parent table/list context visible is helpful.',
      'Quick edit or advanced settings panels triggered from a listing row without creating a separate route.',
    ],
    whenNotToUse: [
      'Do NOT use a Drawer for simple yes/no confirmations or 1-4 field dialogs (use VDialog).',
      'Do NOT use a Drawer for complex multi-tab/multi-language forms or workflows requiring a shareable URL (use pages/page-template/form.vue).',
      'Do NOT let the header or Save/Cancel footer scroll away with long form content; keep both pinned.',
    ],
    goldenReference: 'components/product/VariantAdvancedDrawer.vue, components/marketing/MarketingTemplateDetailsDrawer.vue',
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
    goldenReference: 'pages/page-template/detail-page.vue, pages/page-template/membership/[id].vue',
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
    id: 'avatar-group',
    componentName: 'UiAvatarGroup',
    importPath: '@/components/ui/UiAvatarGroup.vue',
    intent: 'Show overlapping avatars and count the people beyond the visible limit.',
    anatomy: [
      'Named list > visible VAvatar items + optional +N counter',
    ],
    allowedVariants: [
      'max: maximum visible avatars, default 3; use 0 for count only',
      'size: avatar diameter in pixels, default 34',
    ],
    whenToUse: [
      'A compact representation of participants, teachers, or students.',
    ],
    whenNotToUse: [
      'Use a full member list when every name needs to be visible.',
    ],
    goldenReference: 'pages/components/avatar.vue',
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
    id: 'bubble',
    componentName: 'UiBubble',
    importPath: '@/components/ui/UiBubble.vue',
    intent: 'Render a theme-aware surface for conversational content.',
    anatomy: [
      'UiBubble (align, variant) > default slot + optional reactions slot',
    ],
    allowedVariants: [
      'align: "start" | "end"',
      'variant: "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive"',
    ],
    whenToUse: [
      'Incoming and outgoing messages, quoted replies, and optional reactions.',
    ],
    whenNotToUse: [
      'Keep sender names, timestamps, and message actions in the surrounding conversation.',
    ],
    goldenReference: 'pages/components/bubble.vue',
  },
  {
    id: 'code-highlight',
    componentName: 'CodeHighlight',
    importPath: '@/components/ui/CodeHighlight.vue',
    intent: 'Display read-only syntax-highlighted code snippets with copy feedback.',
    anatomy: [
      'CodeHighlight (:code, :language, :line-numbers)',
    ],
    allowedVariants: [
      'language: "vue" | "ts" | "bash" | "json"',
      'lineNumbers: boolean, defaults to true',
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
    intent: 'Pick dates with a Vuetify-styled Flatpickr popover, or months and years with a Vuetify selection grid.',
    anatomy: [
      'VInput + VField wrapper (outlined, comfortable density by default)',
      'FlatPickr input or inline calendar container',
      'Optional append-inner-icon (ri-calendar-line) and clearable control',
    ],
    allowedVariants: [
      'pickerType: "date" (default) | "month" (YYYY-MM) | "year" (YYYY); config applies only to date mode',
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
