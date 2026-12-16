# Design System Specification

DS Inspector validates the first computed font family against the inherited `--ds-font` theme token, falling back to the default font stack from `getFontOption('poppins')` when no preset token is active. Compare normalized family names rather than accepting any occurrence in a fallback stack. Findings name the expected active family; switching presets refreshes the current inspection and page summary after theme styles update. Inspector chrome also inherits `--ds-font` with the default Poppins fallback. Code, icons, marketing canvas, and Create preview retain their existing typography exemptions.

UI Showcase > Edutech links to Academy login (`/academy-login`) as a standalone fullscreen page using the blank layout, without showcase navigation or a page header. At desktop widths, a 5:7 grid mirrors the supplied 1920×968 reference: 800px illustrated panel (`public/images/academy/login-illustration.png` over semantic primary) with the white Timedoor Academy logo (`public/images/academy/timedoor-logo-white.svg`, 185×48px) placed at top-left (`64px` top, `50px` start), and 1120px form panel. Below 960px, hide the decorative panel, keep a single-column form, and display `public/images/academy/timedoor-logo.png` (156×37px) on an `on-primary` backing in the mobile header for light/dark readability. The form has a 488px maximum width, username/password fields, remember me, password recovery, pill login action, and outlined teacher/staff switch. Reuse `VForm`, `VTextField`, `VCheckbox`, `VBtn`, `VAlert`, and `VDialog`, with Poppins typography utilities and semantic surface/primary/on-surface colors. Authentication and remember me are session-only previews; recovery explains the unavailable integration. No credentials are transmitted or persisted. Design read: ENERGY 1 / RHYTHM 1 / MOTION 1; whitespace separates identity, form, role switch, and footer, with the branded panel as the visual signature. No additional motion or new tokens.

UI Showcase > Booking Management > Chat Content Decision Maker (`/page-template/chat-content` and `/page-template/chat-content/[id]`) adapts Figma section `8689:26708`. Use `UiSectionHeader`, `UiTableView` with user-selected horizontal scrolling on mobile, standard table cell typography/padding, 34px action buttons, 560px validated forms and 440px confirmations. `DecisionBoard` composes 320px question columns with 16px row padding, 6px board corners, semantic-primary selected rows, body-1 labels/messages and body-2 metadata; overflow stays within the focusable board region. Topic names, opening messages and Subtopic/Back/End button trees are session-only demo state from `useChatDecisionDemo`; recursive deletes and destructive type changes require confirmation. Installed Remix icons match the source icon names; use Materio Poppins and semantic tokens instead of Manga Cafe branding. No messaging backend or new dependency is introduced. See [the plan](../plan/chat-content-decision-maker.md).

`UiStatCard` is the shared dashboard metric component (`components/ui/UiStatCard.vue`). Its `status`, `period`, and `summary` variants share `text-h4 tabular-nums` values, `text-body-1 font-weight-medium` labels, `text-body-2 text-medium-emphasis` period/supporting copy, 20px padding (`pa-5`), 6px radius, semantic `surface`/`on-surface`, the global border color/opacity, and zero elevation. Status uses a 40px tonal icon avatar and 2px bottom accent; period uses a 24px icon and 3px start accent. Color accepts the six semantic status/brand tones. No hover movement is used for these read-only cards. Layout belongs to callers with 24px grid gutters. Digital Product Dashboard and Teacher Dashboard consume this component; Blocks > Stat Card displays all three variants. Values, formatting, periods, and supporting text are supplied by callers; no fetching or domain logic lives inside the component.

Blocks > Stat Card (`/page-template/stat-card`) adapts Figma node `7976:123914` with six icon metrics and six compact chart cards. Compose existing Vuetify cards, avatars, accessible action menus and detail dialogs, `UiSectionHeader`, and `TemplatePrompt`. Use `text-h4` values, `text-body-1` labels, `text-body-2 text-medium-emphasis` supporting copy, 20px card padding and 24px desktop gaps. The grid uses six desktop, three tablet, two mobile columns and one below 360px. Local Figma SVGs preserve reference chart/icon geometry; charts expose text summaries and values are explicitly demo data. See [the plan](../plan/stat-card-block.md).

Page & Template > Form (`/page-template/form`) adapts Figma's promotion form into a local demo: language tabs and grouped basic, detail, and discount cards beside a settings/image card, stacking on mobile. Use Poppins, semantic theme colors, outlined 12px surface cards, 24px padding, Vuetify form controls, and the existing Template prompt. Validation and save/discard are local only. See [the form template plan](../plan/form-template.md).

Page & Template > Login (`/page-template/login`) adapts all five shadcn/ui login blocks (`login-01` through `login-05`) to Materio's design system: `UiSectionHeader` (`text-h4`, `TemplatePrompt`) and URL-synced `VTabs` (`route.query.variant`, defaulting to `login-04`) above a `16px`-radius preview stage (`min-block-size: 620px`). Variants cover `login-01` (centered bordered card with Email/Password + Google), `login-02` (full-height two-column split with brand header, form + GitHub left and full-bleed cover `/images/news/editorial.png` right), `login-03` (muted background, brand mark, social-first Apple/Google card + Email/Password + legal caption), `login-04` (centered 860px bordered split card with form + 3-col social icons left and cover right + legal caption), and `login-05` (minimal email-only passwordless flow with Apple/Google buttons). Validation, Forgot password `VDialog`, error preview (`error@example.com`), signed-in preview, and dark-theme cover dimming operate strictly in local demo state.

Page & Template > Form Stepper (`/page-template/form-stepper`) adapts Figma section `8685:28982` (Add Coupon 3-step flow) using `UiSectionHeader` (`text-h4`, flat secondary back `IconBtn`, horizontal `#actions` with max 1 primary CTA), `AppStepper` (`01 Coupon Details`, `02 Customer Details`, `03 Summary`) inside a bordered 12px `surface` card, `UiAttachment` (1:1 cover up to 500 KiB), `AppDateTimePicker`, `VDataTable`, `VDialog`, `VSnackbar`, and `TemplatePrompt`. Step 1 uses an 8/4 desktop grid (Basic Information, repeatable Other Information notes, Send Notification toggle, Settings + cover). Step 2 switches between Select All User notice and an 8-control filter grid with Apply/Reset actions, Total result chip, and a horizontally scrollable customer table on mobile per user selection (20px horizontal / 8px vertical cell padding). Step 3 uses an 8/4 summary matching the `crud-page/[id]` detail-row card layout (`ms-md-11`, `minmax(120px, 240px)` labels) plus a 480px `Filtered customer on this coupon` modal. All validation, filtering, and creation operate on local session demo state. See [the form stepper plan](../plan/form-stepper-template.md).

The `/page-template/chat` demo maps the Figma chat layout to Poppins, semantic `primary`, `surface`, and `chat-bg` colors. It uses a 370px conversation list on desktop and switches between list and conversation on mobile. A floating Customer Chat box shares the same demo conversations and provides collapsed, empty, selected, reply, and template states; its list and conversation switch on mobile. Pointer-triggered open/close uses a 200ms opacity and transform transition from the launcher with `cubic-bezier(.23, 1, .32, 1)`; reduced motion removes movement and keyboard activation is immediate. Search, read filters, replies, templates, and sending operate on local session data; no backend delivery is implied. See [the chat template plan](../plan/chat-template.md).

Buttons (`VBtn`, including `IconBtn`) use zero elevation in default, hover, focus, and active states. Do not add decorative button shadows; preserve existing variant colors and visible focus indicators. The collapsed Customer Chat launcher is an exception: it uses a top shadow and square bottom corners to match its floating panel. Why: keep other buttons flat and consistent.
<!-- 2026-11-25: "tidak ingin ada penggunaan shadow"; "saat ini hanya untuk button" -->

Outlined buttons (`VBtn variant="outlined"`) use `primary` / `primary-main` for both border and foreground text/icon by default. Only pass `error`, `warning`, `success`, or `secondary` on `variant="outlined"` when an action explicitly requires destructive or status-specific emphasis.
<!-- 2026-11-25: "saya ingin mengubah aturan , untuk outline buttonya defaultnya gunakan warna primary main untuk border dna teksnya" -->

Detail, form, listing, and section headers must use `UiSectionHeader` (`/components/section-header`), following the Rating page (`pages/page-template/product-management/[id]/reviews.vue`) and Product detail (`pages/page-template/product-management/[id]/index.vue`) standard. Top-level page titles default to `text-h4` (`titleClass: 'text-h4'`) across listing, form, and detail pages so every page header shares uniform sizing; override to `text-h5` only for nested sub-section headers. The back button must always use `UiSectionHeader`'s flat `IconBtn` (`color="secondary"`, `variant="text"`, `ri-arrow-left-line`, `aria-label` and `VTooltip` via `backLabel`); do not use outlined or primary back buttons. Custom identity or metadata content (such as avatar + title + subtitle on `/page-template/crud-page/demo-1` and `/page-template/detail-page`) must use the `#prepend` and `#default` slots rather than hand-rolled `<header>` markup. Header `#actions` must always remain horizontal (`flex-direction: row`, wrapping horizontally on narrow screens, never stacked vertically) and contain at most **1** primary filled CTA (`color="primary"`); all remaining header actions must use `variant="outlined"` or `variant="text"`.
<!-- 2026-12-01: "header di detail page masih belum konsisten saya ingin stylenya rating page dan detail produk; content bisa diadjust seperti crud-page/demo-1; back button konsisten; button header tetap horizontal; hanya ada 1 primary cta sisanya outline atau text button" -->

This document is the central reference for the project's typography tokens, color and theme tokens, and mapping between Figma design components and the Vuetify/custom components implemented in the project.

## 1. Overview

### News template and rich text editor

The rich-text Insert image dialog defaults to a Local image tab using UiAttachment (direct container selection, JPEG/PNG/WebP, configurable maxImageSize with 5 MiB default); Image URL remains an alternate tab. Decode and validate local files before inserting a data URL into the demo HTML, preserve it across language switching/save/discard, and invalidate pending image reads when the dialog closes or editor unmounts. This does not change the separate News cover's 500 KiB limit. Image insertion is local, with no upload endpoint.

`/page-template/news` with `/create` and `/[id]` implements the Figma News section using the Materio shell, Poppins, semantic primary/surface/background/on-surface/error colors, UiSectionHeader (`text-h4`), UiTableView, VDataTable, VForm, VTabs, VSelect, VTextField, and UiAttachment. The user selected horizontally scrolling mobile tables and the installed Tiptap engine instead of CKEditor. The list uses 90px square dynamic thumbnails, `text-body-1` medium titles, body-2 supporting category/date, 20px horizontal and 8px vertical cell padding without nested padding; rows grow to fit thumbnails rather than adding a density token. Add/edit uses an 8/4 grid with 24px gutter, outlined 12px surface cards and 24px padding, language-specific en/id/zh fields (Indonesia initially active), and a single JPEG/PNG cover up to 500 KiB. Both visual cover areas are square; use a consistent recommended 1:1 ratio despite the edit frame's conflicting 2:1 helper copy. Reuse the attachment container's direct click, hover, eye/remove actions, and validation. Search/pagination, CRUD, discard, and unknown-ID feedback are session-only demo behavior. See [the News plan](../plan/news-template.md).

`TiptapEditor` at `@core/components/TiptapEditor.vue`, documented at `/components/rich-text-editor`, preserves HTML modelValue/placeholder/isDivider and adds label, readonly, disabled, errorMessages, blur and focus. Reuse installed Tiptap extensions with semantic text/highlight palette choices, heading/list/alignment/quote controls, URL-based link/image dialogs, and undo/redo. Toolbar wraps on mobile; icon controls have names and pressed states. Editor body uses Poppins body text with 16px padding and 160px minimum height; heading levels map to existing h4/h5/body-1 sizes, and all styles are scoped. Parent owns required-field validation, publishing sanitation, uploads and save/discard. Initialize inside ClientOnly; no new dependencies or CKEditor licensing is introduced. URL dialogs open without motion; focus and errors remain visible in both themes.

### Image and document attachments

Reorderable multiple attachments show their position in a small flat primary VChip at the top left of each image. Place a draggable IconBtn immediately before the eye button in the bottom-right action row, using the same translucent surface background. The handle supports arrow keys and announces the new position; do not add separate visible arrow controls.

Selected single attachments use one outer container without a second card border. Image preview is a labeled `ri-eye-line` IconBtn beside the remove IconBtn in the metadata row; do not add a separate text Preview action row. Multiple images use square edge-to-edge center-cropped thumbnails with two separate preview/remove IconBtns always visible at the bottom right, each using an 80% opaque semantic surface background without a shared action surface. File names remain available to assistive technology and in the full-image preview dialog. The add tile matches the square thumbnail shape. Multiple documents retain their metadata layout. Compact galleries use 196px cards to match the Product video thumbnail width.

Attachment selection uses direct clicks on the image/file container, with Enter/Space support and optional drag-and-drop; do not render a separate Choose file button. Single mode replaces the current file; multiple mode appends and shows an add tile until the limit. The showcase includes separate single/multiple image and single/multiple document examples. On hover-capable fine pointers, editable containers change only their background to the documented `primary-opacity-lighter` (8% primary over surface) and border to `primary-main`; drag-over uses the same treatment. Disable the default VBtn overlay/ripple and override pill defaults with `rounded="lg"` on picker containers. Keep focus visible, and leave disabled/readonly/at-limit containers out of hover styling. Preview dialogs open immediately without motion.

`UiAttachment` is the shared image/document picker for `/components/attachment`, Category dialogs, and the Form template. Reuse Poppins `text-body-1` labels, `text-body-2` file names/errors, `text-caption text-medium-emphasis` metadata, `surface`/`background`/`on-surface`/`primary`/`error`, existing dashed border and `rounded-lg`, and 12px/16px internal spacing. Compose VBtn, IconBtn, VImg, VAlert, VProgressLinear, and VDialog; a hidden native file input is permitted for file selection behind the keyboard-accessible VBtn. Single images support a configurable thumbnail ratio, multi-image galleries reflow, and documents show wrapping names/format/size with download actions. No new tokens, dependencies, cropper, document viewer, or selection animation. Category uses JPEG/PNG up to 500 KiB at a recommended 1:1 ratio; Form uses the same limit at recommended 2:1. Ratios are guidance, not cropping or validation. `Attachment[]` distinguishes local File objects from stored URLs; `useAttachments` owns and cleans only its local preview URLs. Parent owns upload, progress, errors, persistence, and server deletion. Readonly retains preview/download, disabled blocks controls, and real busy/progress is supplied by parent. Category encodes an image only when saving to the existing session demo; Form restores File snapshots on discard. The showcase's 45% busy example is explicitly static. Product migration/reordering remains separate.

`AppDateTimePicker` consolidates date, month, and year selection in `/components/date-picker`. Keep `pickerType="date"` as the Flatpickr default; `month` emits `YYYY-MM` and `year` emits `YYYY`, with an empty string on clear. Period modes reuse `VTextField`, `VMenu`, `VCard`, and a three-column `VBtn` grid, with yearly navigation for months and 12-year navigation for years. `config` is exclusive to date mode. Reuse semantic surface/on-surface/primary colors, existing field density, typography, spacing, focus indicators, and responsive documentation cards; no new tokens.

### Design system floating inspector

`DesignSystemInspector.client` mounts globally inside `app.vue` (`ClientOnly`) when `runtimeConfig.public.dsInspector` is enabled (`APP_ENV` in `development`, `staging`, or `preview`, `NODE_ENV !== 'production'`, or `NUXT_PUBLIC_DS_INSPECTOR=true`), and stays unmounted with zero build-metadata injection in production. Build-time template/SFC transforms (`plugins/ds-inspector/vite-ds-meta.ts`) preserve `data-ds-tag`, `data-ds-loc`, and `__dsFile` alongside `__VUE_PROD_DEVTOOLS__` so staging and preview builds resolve component names, props versus `defaults.ts`, and `file:line` call sites without shipping source maps. Activating the pill toolbar (`DS Audit` or `Alt+Shift+D`) highlights hovered elements with a 1.5px semantic status reticle (`success` `Sesuai DS`, `error` `Penyimpangan`, `warning` `Perlu verifikasi`, `info` `Peluang reuse`), pins details on click (preventing underlying clicks while inspecting), exposes parent component traversal, summarizes visible page findings, and copies `$audit-page-design-system` prompts for full source audits. Inspector chrome uses `Poppins`, semantic `surface` cards (`12px` radius, `pa-4` padding), flat pill `VBtn`/`IconBtn` controls, `@floating-ui/dom` collision handling (docked bottom card below `600px`, auto-offset above `.floating-chat`), immediate 0ms transitions for keyboard triggers, and `prefers-reduced-motion` compliance. See [the inspector plan](../plan/design-system-inspector.md).

### Starter navigation and component catalog

The Design System opens at `/design-system/intro`. Its Introduction group sits before Foundation and contains Intro, Installation, and Theming. These guides reuse `DocPageLayout` and `DocSection` for the article and desktop table of contents, and `CodeHighlight` for setup commands and theme examples.

The UI Showcase vertical sidebar derives `kitSidebarItems` from the grouped catalog: Foundation, Components, and Page & Template render as non-interactive `VerticalNavSectionTitle` dividers followed by always-visible, text-only `VerticalNavLink` items without menu icons. Reuse Poppins caption-sized category labels, body-2 links, semantic surface/on-surface/primary colors, and existing border/spacing tokens. `VerticalNavLayout.disableNavCollapse` keeps this sidebar full-width on desktop, suppresses pin controls and hover expansion without changing the saved Real App collapse preference, and retains the mobile overlay drawer. Sidebar links have visible keyboard focus and no hover movement; reduced motion removes drawer transitions. Grouped exports remain the source for horizontal navigation, search, and landing catalogs. No new tokens or dependencies.

Components > Sidebar (`/components/sidebar`) uses `DocPageLayout` and `DocSection` for Preview, Installation, Usage, Composition, Structure, Examples, Theming, and Accessibility. The previous route, `/page-template/sidebar`, redirects to the component documentation. Isolated previews render `@layouts/components/VerticalNav` in four variants: `Vertical default`, `Locked (Kit)`, `Collapsible submenus` (`.layout-vertical-nav-tree-submenus`), and `Floating submenus` (`.layout-vertical-nav-floating` + `.layout-vertical-nav-tree-submenus`). In `.layout-vertical-nav-tree-submenus`, top-level items use `8px` radius and `10px` horizontal margin, while `.nav-group-children` renders a `1px` semantic border (`border-inline-start`) aligned under the parent icon center (`margin-inline-start: 31px`, `padding-inline-start: 12px`) with submenu bullet icons hidden. `.layout-vertical-nav-floating` detaches the sidebar into a `12px`-inset, `12px`-radius bordered `surface` card with subtle elevation. All `.layout-nav-sections`, `.layout-vertical-nav-tree-submenus`, and `.layout-vertical-nav-floating` rules scope to `> .vertical-nav-wrapper` so nested previews inherit cleanly without style bleed.

Each preview centers the sidebar inside a 16px-radius stage. The standard, locked, and collapsible submenu previews use the bordered skin. The floating preview uses its inset surface.

Navigation is split into `appNavItems` (Real App: Dashboard at `/workspace`) and `kitNavItems` (Foundation under `/design-system/*`, Component under `/components/*`, and Page & Template under `/page-template/*`) in `navigation/vertical/index.ts` and re-exported by `navigation/horizontal/index.ts`. Both orientations share this configuration; all submenu icons use `ri-circle-line`, and bottom module navigation is empty. When `runtimeConfig.public.showKit` is enabled (`APP_ENV` in `development`, `dev`, `staging`, or `preview`, `NODE_ENV !== 'production'`, or `NUXT_PUBLIC_SHOW_KIT=true`), `NavbarKitSwitcher` renders in the top navbar (`DefaultLayoutWithVerticalNav` and `DefaultLayoutWithHorizontalNav`) as a flat `primary` tonal `VBtn` (`size="small"`) on `sm+` and an `IconBtn` on mobile to switch between `Real App` (`/workspace`), `UI Showcase` (`/design-system/typography`), `Design Studio` (`/create`), and `Kit Overview` (`/landing`). Admin layouts automatically switch `:nav-items` between `appNavItems` and `kitNavItems` based on `useKitMode().isKitRoute`. When `showKit` is `false` (`APP_ENV=production`), `NavbarKitSwitcher` stays unmounted and `nuxt.config.ts` (`pages:extend`) excludes showcase and legacy domain routes from the build. See [the mode separation plan](../plan/design-system-mode-separation.md).

### Design system create studio

`/create` provides a dedicated (`layout: 'blank'`, `public: true`) interactive Design System studio inspired by `ui.shadcn.com/create`, linked from the top header navbar on `/landing` and `/create` as well as the admin shell top navbar (`DefaultLayoutWithVerticalNav` and `DefaultLayoutWithHorizontalNav`). Studio chrome retains `Poppins`, semantic `surface`/`background`/`primary`/`secondary` tokens, 4px spacing, and flat pill `VBtn` controls. Live brand and base-neutral (`Materio`, `Zinc`, `Slate`, `Stone`, `Neutral`) selections update active Vuetify light/dark themes while mounted and restore original colors on unmount; font family, corner radius, button shape, card style (`bordered`/`elevated`), and control density apply strictly inside `.create-preview-stage` across the reused `LandingCardsShowcase`, `LandingCrudShowcase`, `LandingFormStepperShowcase`, and `LandingFoundationsShowcase` panels. Per user confirmation, the studio exposes a `Mobile cards` / `Scrollable table` toggle for the CRUD preview and stays out of the left sidebar menu. Outputs provide one-click `Copy AI setup prompt` and zero-dependency client-side `Download how-to (.zip)` (`HOW_TO_SETUP.md`, `AI_SETUP_PROMPT.md`, `.env.example`, `vuetify-overrides.md`, `design-tokens.json`), inspectable via `CodeHighlight`. See [the create page plan](../plan/design-system-create-page.md).

### Design system landing page

Landing sections alternate semantic `surface` (`#FFFFFF` light / `#18181B` dark) and `background` (`#FAFAFA` light / `#09090B` dark) bands top to bottom: Hero + Interactive Showcase (`bg-surface`), Quick setup (`bg-background`), Skills (`bg-surface`), Live design system inspector (`bg-background`), Explore the system directory (`bg-surface`), and Footer (`bg-background`).

The Live design system inspector section (`#inspector`) after Skills presents an interactive X-ray specimen workbench followed by a three-column workflow rail (`VCol cols="12" md="4"`). Its header pairs the title and summary with `Try live inspector` (`useDsInspectorState()`) and `Copy .env flag` actions. Inside the outlined `surface` workbench frame (`12px` radius, zero elevation), a top status-lens bar switches across four interactive UI specimens (`Sesuai DS`, `Penyimpangan`, `Perlu verifikasi`, `Peluang reuse`) rendered on a subtle dot-grid `background` stage (`cols="12" lg="7"`, marked `data-ds-inspector-ui` so mock violation specimens remain isolated from real page scans) paired with a live synced HUD readout (`cols="12" lg="5"`) displaying hierarchy breadcrumbs, rule evidence, computed tokens, prop defaults versus overrides, and a sample `$audit-page-design-system` prompt copy action. Below the workbench, three equal-height `surface` cards summarize route activation (`Alt + Shift + D`), safe click-to-pin traversal (`Click` / `Esc`), and page summary scanning (`Ringkasan`).

The Skills section after Quick setup lists the selected repository skills `table-page-builder` and `audit-page-design-system` as outlined surface cards in a two-column grid from `md`, stacking in one column on mobile (`VCol cols="12" md="6"`). Stack title, description (clamped to three lines), applicable components as primary tonal chips, categories (`UI/UX design` plus `Page builder` or `Design system audit`) as secondary tonal chips, and author (`Juliarta Arya`). Names and descriptions come from each skill's `SKILL.md` through build-time raw imports; component chips identify applicable skill building blocks rather than mandatory usage on every generated page. Reuse existing typography, semantic tokens, 24px grid gutters and padding; chips wrap on mobile. Omit example prompts, copy actions, icons, and instructions dialogs.

The landing Quick setup section follows `NEW_PROJECT_SETUP.md` with four designer-facing steps and a selectable AI-agent setup prompt. Use semantic surface/background colors, existing typography and components, a two-column layout that stacks on mobile, and clipboard success/failure feedback with manual copying available. The section does not run commands or alter configuration. See [the plan](../plan/design-system-landing-page.md#designer-quick-setup).

The landing Cards showcase uses independent, varied-height card stacks inspired by the supplied shadcn reference. Compact revenue, order status and payment-method examples reuse Digital Dashboard sample figures and existing Vuetify primitives. On `/landing`, pass `gallery` to `LandingCardsShowcase`: retain three columns with a 320px minimum column width and 24px gaps, using a focusable, locally horizontally scrollable region on narrower screens. Keep native typography and control sizes. From 1200px, clip the desktop gallery at 1000px and fade its bottom 56px into the semantic background. The page scrolls normally, and the desktop gallery has no independent scroll. Below 1200px, separate showcase tabs and brand controls into full-width toolbar rows and show a horizontal-scroll hint. The Create studio keeps the default three/two/one-column responsive layout. Use theme-aware `surface` cards and existing semantic colors; retain interactive form and notification state across tabs. See [the showcase revision](../plan/design-system-landing-page.md#showcase-revision).

`/landing` provides a standalone (`layout: 'blank'`, `public: true`) English showcase inspired by `ui.shadcn.com` with `/` redirecting to `/landing` and the original workspace at `/workspace`. A sticky `surface` header exposes the Materio mark, primary route links (`aria-current="page"` on Overview), and `NavbarThemeSwitcher`. The hero leads into one bordered showcase frame combining four `v-show` tab panels (`LandingCardsShowcase`, `LandingCrudShowcase`, `LandingFoundationsShowcase`, and `LandingFormStepperShowcase`) with live runtime brand-primary presets (`getBrandThemeColors()`), explicit reset to the configured default (`#10AF13`), and accessible `NUXT_PUBLIC_BRAND_PRIMARY` `.env` copy feedback. Per user selection, the CRUD tab configures `UiTableView` with `mobileCards` and an explicit `#mobile-cards` slot below `760px`. Below the showcase, a searchable directory derives links directly from `mainNavItems`. No new typography or color tokens are introduced. See [the landing page plan](../plan/design-system-landing-page.md).

### CRUD page template

Page & Template > CRUD Page provides a local student demo with a list and separate detail route. The list follows Figma node `6809:83724` and the Assessments table pattern with `UiSectionHeader` (`text-h4`), derived summary counts, icon-and-badge tabs, compact filter controls (`prepend-inner-icon="ri-search-line"`, `:reset-disabled`), `UiTableView` with simulated loading and `showViewToggle` (`VExpansionPanels` grouped views), `grey-50` subtly bordered initial avatars, underlined `primary` student links, semantic status chips, `.action-btn` (`34×34px` outlined subtle-ring icon actions), `VSnackbar` feedback, divider-separated `VDialog` modals, and horizontally scrolling tables on mobile. Search and status filters apply before pagination and persist across tab changes. Create, edit, and confirmed delete operate on session-only demo data; the detail page shares that state and handles missing records. Detail follows Figma node `361:64855`: student identity, tabs, a two-column Basic info and status layout with 12px card radius, and stacked content on mobile. Missing demo fields and unsupported sections are explicitly unavailable; edit and status changes update local state. See [the implementation plan](../plan/crud-page-template.md).

The CRUD summary follows Figma node `530:22039`: four outlined surface cards with 20px padding, a label, `text-h4` value, secondary caption, and a 42px tonal icon tile containing a 26px Remix icon. Use 24px grid gutters and wrap to two columns on small screens and one on extra-small screens. Counts derive from the local demo; Trial is unavailable and weekly changes are omitted because no supporting data exists.

Page & Template > Membership (`/page-template/membership` and `/page-template/membership/[id]`) replaces the removed Class List template and adapts Figma section `34942:42964` (Inwan Store Member) to Materio's shell, Poppins typography, semantic theme colors, `UiSectionHeader` (`text-h4`), `UiTableView`, `AppDateTimePicker`, `VTabs`, `VDialog` + `DialogCloseBtn`, `VSnackbar`, and `TemplatePrompt`. The list pairs three outlined `12px`-radius role KPI cards (`Customer`, `Reseller`, `Distributor` with live total chips and `iOS`/`Android` splits) with a searchable, filterable (`Type`, `Platform`, `Status`, `Reset Filter`) member table using `grey-50` subtly bordered initial avatars, semantic status/platform chips, and `.action-btn` detail links. Detail uses `UiSectionHeader` (`#prepend` avatar + `#default` identity) and URL-synced `VTabs` (`details`, `point-history`, `saved-address`, `history-referral`): Details uses an 8/4 desktop grid (Basic Info `<dl>` with copyable `ODDO Member ID` and `Customer ID` plus conditional `Reseller ID`/`Company name`, beside a summary/actions card with validated modals for `Deactivate/Activate`, `Custom Referral Code`, `Update ODDO Member ID`, `Edit Phone Number`, `Edit Role`, and `Change Password`); Point History uses two-step `Add Point` + confirmation dialog and `AppDateTimePicker` date filtering; Saved Address uses search, outlined address cards with `Approve`/`Decline` confirmations, `Edit Address` modal, clickable `64px` photo lightbox (`public/images/membership/address-photo.png`), and `TablePagination`; History Referral uses search and referral rows. Per user confirmation, all three tables scroll horizontally on mobile (`< 760px`), status toggling requires confirmation, and Figma copy typos are normalized. All mutations run on session-only demo state (`useMembershipTemplateDemo`). See [the Membership plan](../plan/membership-template.md).

### Order template

Each Page & Template example provides a Template prompt dialog with a selectable, copyable project-adaptation brief. `TemplatePrompt` reuses the shared prompt definitions in `data/templatePrompts.ts`; failed clipboard access leaves the full prompt available for manual copying. Templates and patterns are references for structure and interactions: agents adapt the domain, content, data and integrations to the user's needs. Prompts preserve each example's selected mobile layout and distinguish demo data from backend integration.

Page & Template > Digital Dashboard ports the Inwan digital-product layout with local sample data, Poppins, semantic theme colors, surface cards and zero elevation. Latest Order keeps horizontal table scrolling on mobile per user selection. Charts honor reduced motion. See [the plan](../plan/digital-dashboard.md).

Page & Template > Order (`/page-template/order`) ports the Inwan Taiwan order list and detail layout. The list uses status tabs, compact search/payment/platform/date filters, bordered order cards with customer/product/payment/total/action columns, and parent-owned pagination. Query `detail` opens the copied domain `OrderDetail` composition: progress, notes, address, products and payment summary on the left; customer/actions on the right. Use Materio Poppins utilities, deployment-aware semantic `primary`, status colors, standard borders, 24px main gaps/padding, and 12px cards with zero elevation. The user selected mobile cards: product rows use `UiTableView` with `mobileCards` and an explicit slot below its existing 760px breakpoint; desktop retains product/price/quantity/subtotal columns. Progress stacks below 600px and detail columns stack below lg. Notes, address, shipping and status edits use session-only demo state; chat and invoices remain unavailable. Copied assets are local and no Inwan brand tokens or authentication are introduced. See [the implementation plan](../plan/order-template.md).

### Product management template

Page & Template > Category (`/page-template/category` and `/page-template/category/[id]`) adapts Figma section `28952:188802` to Materio's semantic theme, Poppins typography, `UiTableView`, `UiSectionHeader`, and `TemplatePrompt`. Both Category and Subcategory lists use a search filter, an info `VAlert` (`Drag and drop the list to change the order.`), HTML5 drag-and-drop row reordering (`ri-order-play-line`), `48×48px` `rounded-lg` local thumbnails (`public/images/categories/`), `20px` horizontal cell padding, `.action-btn` (`34×34px` outlined) row actions (Edit, Subcategory settings, Delete), and horizontally scrolling tables on mobile per user selection. Add/Edit Category and Add/Edit Subcategory share `CategoryFormDialog` (`480px` `VDialog` with `English`/`Indonesia`/`Taiwan` tabs, `Name` `VTextField`, and 1:1 cover image upload preview up to 500KB). All CRUD, reordering, delete confirmations, and snackbar feedback run on session-only demo state (`useCategoryTemplateDemo`).

Variant groups use `VExpansionPanels` / `VExpansionPanelTitle` / `VExpansionPanelText` and start collapsed with their neutral title card visible. Do not place variant counter buttons in the Name cell. Master rows with variants have no bottom divider; the product-group divider follows the accordion, matching Figma node `34897:56405`. The accordion uses 20px horizontal inset, 12px top/16px bottom spacing, 12px corners, and a 56px title. Its nested `VTable` mirrors measured master-header widths with the first/last columns accounting for the 20px inset, so price, stock, status, and main-variant content remain aligned on resize. A ResizeObserver updates those widths; no parallel density tokens or artificial surface-colored borders are used. Expansion-panel transitions are disabled for this data-table control. Keep standard Vuetify keyboard and expanded-state behavior.

`/page-template/product-management` adapts Figma section `28855:185850` (Inwan Store Product List & Review) to Materio's shell and semantic theme. Reuse `UiSectionHeader` with `text-h4`, `UiTableView` with a custom `VDataTable`, product thumbnail/name/SKU identity, price/original-price grouping, on-hand/forecasted stock, labeled status switches, action menus, and expandable neutral variant tables. User selected horizontal scrolling on mobile; no mobile-card transform. Primary identity uses `text-body-1 font-weight-medium text-high-emphasis`, secondary SKU/original price uses `text-body-2 text-medium-emphasis`, and multiline cells retain 8px vertical/20px horizontal content padding. Existing card, dialog, input, border, button, and theme tokens apply; 48px product thumbnails and 104px review photos retain Figma geometry. Do not copy Inwan branding, colors, Inter typography, navigation, or chat chrome.

`new` and `[id]` routes share `ProductForm` adapting Figma section `28854:96658` (Add Product & Select Category) to Materio's semantic theme, Poppins typography, `NT` currency, and existing `Clothing`/`Snacks`/`Groceries`/`Stationery` categories with related subcategories. Header `Discard` and `Save` actions sit in `UiSectionHeader`. Outlined `12px` surface cards use `24px` padding, zero elevation, and `32px` `primary` tonal icon tiles for Basic Information, Product Details (local image/video previews and lightweight description toolbar), Product variant (`Activate Variant` switch), Add-on, Frequently Purchased Together, Price (`Normal Price`/`Distributor Price`), Discount Setting (auto-synced price/percent), Shipping Setting, Payment Method Setting, and Settings (SKU, stock, order limits, points, `Active` switch). Toggling `Activate Variant` on hides single-SKU Add-on, Price, Discount, Shipping, and Settings cards and displays the variant-setup notice while preserving variant editing on `[id]`. `CategorySelectDialog` and `RelatedProductDialog` handle local category/subcategory and related-product selection. The `[id]/variants` route adapts Figma section `28854:96659` (Variant Setting), accessible from the Product List row menu and `ProductForm`: up to two variant levels with Level 1 `Variant Photo` local previews, auto-generated `Variant Table` (Normal/Distributor Price, Stock on hand, SKU, Variant Point, Status, and `Select Main Variant` modal), `Discount Setting` (`Normal Price Discount` toggle with synced price/percent table), `Shipping Setting` (`Frozen Delivery` with variant multi-select and `Free Delivery`), and `VariantAdvancedDrawer` (`480px` drawer for Order Rules, Point Usage, and variant-level Add-ons via `RelatedProductDialog`). User selected horizontally scrollable tables on mobile for both Variant Table and Discount Setting table. The `[id]/reviews` route follows the review list/product-summary composition, stacking the summary first below lg, with rating/media filtering, parent-owned pagination, photo preview, and standard reply/confirmation dialogs. `useProductManagementDemo` owns session-only products, variants, reviews, status, and replies. Full reload resets fixtures. Aggregate stock comes from variants; one main variant is required. Search/category/status/discount/empty-stock filtering precedes pagination; unavailable XLSX tools are labeled and disabled. No backend is connected. Local source assets and their Figma node mappings are recorded in `public/images/products/SOURCES.md`. See [the implementation plan](../plan/product-management-template.md).

### Base component documentation

Button Group and Button Toggle are documented in `/components/button-group` and `/components/button-toggle`. Use `VBtnGroup` for adjacent actions with independent handlers, and `VBtnToggle` with an explicit model for persistent single or multiple selection. For a connected action group, put the semantic border and `rounded-lg` on the group, use square text buttons inside, and add optional dividers with `divided`. Use a trailing `VMenu` with `VList` for secondary actions. Button Toggle uses the shared preview-toggle style with a 50px frame, 8px outer radius, and 36px segments for icons or icons with labels. The selected segment uses a semantic tint and on-surface text. Label the group and its icon-only actions, and bind each toggle option's `aria-pressed` to its selected state.

Component > Avatar includes `UiAvatarGroup`, a list of overlapping `VAvatar` items with a 34px default diameter, a 10px logical overlap, and a semantic border. Members use photos, icons, or initials, with an optional tonal theme color. The `max` prop defaults to three visible members and counts the rest in a neutral `+N` badge. Set `max` to zero to show only the count. Preserve member order, give the group a descriptive label, and expose visible names and the remaining count to assistive technology.

`BaseComponentDoc` places the usage snippet directly below its live preview in the same bordered frame. Snippets of up to three lines appear in full. Longer snippets start in a 108px teaser with a fade and a centered View code button. The expanded panel uses 14px vertical code padding, a 288px scroll limit, and copy and collapse controls at the top end. The disclosure uses `aria-expanded` and `aria-controls`. The collapsed teaser is inert. `CodeHighlight` displays line numbers by default. Pass `:line-numbers="false"` to hide them. The copy action uses the original source.

Component > Bubble (`/components/bubble`) documents `UiBubble`, the shared message surface used in Chat List. It retains the Chat List shadow, 6px radius with a 2px sender-side corner, 10px by 16px padding, and 15px Poppins text with 1.45 line-height. Incoming messages use `surface` and `on-surface`. Outgoing messages use `primary` and `on-primary`. The remaining variants use existing semantic roles. Use logical start/end alignment, keep interactive reactions in the optional reactions slot, and keep sender names, timestamps, and actions in the surrounding message layout. Long text wraps within the existing 82% width cap. Ghost bubbles can use the full width.

Component documentation snippets use `CodeHighlight`, a theme-aware code block with a compact header, a monospace language label, and a trailing icon-only copy button. Use semantic background and border tokens with a subtle on-surface tint for the header. The language label and code use the locally hosted Geist Mono Latin regular font at 13px with system monospace fallbacks. Code scrolls within a keyboard-focusable left-to-right region. Shiki highlighting follows the current light/dark theme and updates when the code changes. If highlighting or clipboard access fails, show plain code or manual-copy guidance.

Component > Code Highlight (`/components/code-highlight`) documents the existing `CodeHighlight` props, copy behavior, fallback and Vue/TypeScript/shell examples through `BaseComponentDoc`. The navigation-derived landing directory includes the page.

Component > Chart (`/components/chart`) documents the ApexCharts (`vue3-apexcharts` inside `ClientOnly`) patterns used on the Digital Product Dashboard through `BaseComponentDoc`: single-series revenue bar, smooth weekly order area trend, semantic five-slice category donut, and grouped platform bar charts. Examples read active Vuetify light/dark semantic colors and Poppins typography, respect `usePreferredReducedMotion()`, reserve height during client hydration, and demonstrate `<figure>`/`<figcaption>` summaries, an optional semantic data table, and loading/empty/error states. No new tokens or dependencies are introduced.

Page & Template > Detail Page (`/page-template/detail-page?id=1&tab=details`) follows the supplied student-detail reference with an identity header, query-synchronized Student details/Session/Books tabs, and Basic info plus Settings cards. Reuse `studentRecords`, Vuetify primitives, semantic description lists, Poppins utilities, 24px gutters/padding, and 12px outlined surface cards with zero elevation. Columns stack below md; field labels stack below 600px. Username copy has success/error feedback; invalid IDs offer recovery. Age is derived from the demo birthday rather than copying the reference's inconsistent age. Session/Books explicitly state that their datasets are not included. See [the plan](../plan/detail-page-template.md).

Component documentation also covers Select, Autocomplete, Checkbox, Radio, Switch, Card, Dialog, Table, Pagination, Avatar, Slider, Chips, Snackbar, Alert, Tooltip, Toast, and Accordion as separate routes with `ri-circle-line` submenu icons. Accordion reuses `VExpansionPanels` and demonstrates single and multiple selection. Demo state is local. Toast uses the existing `VSnackbar` pattern; Snackbar documents its optional action. Table examples use the existing horizontal scroll presentation on mobile; server-side pagination requires parent-owned fetching, totals, and error feedback. UiAutoComplete retains its callback/model API, displays a loading indicator while requests are pending, and uses Vuetify 3 list markup. Parent applications remain responsible for error feedback.

Foundation (`Typography`, `Color System`, `Spacing`, `Iconography`) and Component pages (`/components/*` via `BaseComponentDoc`) share `DocPageLayout` and `DocSection`: one bordered `12px` theme-aware `surface` panel (24px mobile / 40px desktop padding, zero elevation) instead of card-per-section wrappers, 48px vertical spacing between `DocSection` blocks (`scroll-margin-block-start: 88px`, `tabindex="-1"`), and a sticky `200px` `On this page` index rail from `1280px` using real `#id` anchors, `IntersectionObserver` active-section tracking (`aria-current="location"`), and `usePreferredReducedMotion()` scroll behavior. Component pages use `BaseComponentDoc` with a header containing the title, description, and component-name chips, followed by Preview, optional Examples (`#examples`), Variants, States, API reference, and Accessibility. Preview and its collapsible usage snippet share a bordered example area. Toggling the snippet preserves demo state. The API uses a bordered `VTable` with name, type, and description columns and horizontal scrolling on narrow screens. Use page title `text-h4`, section headings `text-h5`, body utility classes, semantic colors, and wrapping code examples. `BaseComponentDoc` supports an optional `#preview-controls` slot (with `previewStageLayout: 'centered' | 'block'`, optional `previewFeedback`, `previewDirty`, and `@reset-preview`) used across component docs (except `Chart`, which retains its custom top controls) so each component provides 3–6 live controls below the preview stage, a Reset button when modified, and matching generated markup in the usage snippet. No new tokens or dependencies. See [the docs layout plan](../plan/design-system-docs-layout.md).

Buttons uses VBtn and the IconBtn alias; Text Field uses VTextField with project defaults (`outlined`, `comfortable`, `hideDetails: auto`); Tabs combines VTabs/VTab with model-linked panels; Stepper reuses AppStepper in centered layout with explicit Back/Next controls. Breadcrumb is the first dedicated VBreadcrumbs example in this project, using the installed Vuetify component without a custom wrapper. Wrap breadcrumb lists in a labeled nav, use real ancestor links, and set `active: true` on the current item to expose aria-current. Disabled alone does not mark the current page.

Breadcrumb examples use flex wrapping and 8px row gaps on narrow screens. Their current-page item retains full-opacity on-surface text while remaining non-interactive; avoid treating the current location as unreadable disabled text.

### Spacing foundation

The project uses Vuetify's unmodified `$spacer: 4px` and steps 0–16 (0–64px). Use `pa-*`/`ma-*` for all sides, `px-*`/`py-*` and `mx-*`/`my-*` for axes, and `ps-*`/`pe-*` or `ms-*`/`me-*` for logical start/end. Existing gap utilities follow the same scale. Typical internal gaps are 4px, 8px, 12px, and 16px; primary stacks use 24px (`gap-6`).

Default VRow/VCol gutters are 24px, produced by 12px column padding on each side and compensating row margins. Do not add another 24px gap to that grid. Standard showcase card content uses `pa-6` (24px), with `pa-4` (16px) for compact content. The Spacing page displays the existing scale, usage patterns, and padding/margin/gap examples; it introduces no new spacing tokens.

### Iconography foundation

All Foundation submenu items use the bundled Remix `ri-circle-line` icon. The Foundation parent retains its palette icon. Both vertical and horizontal navigation share this configuration.

Foundation includes Iconography at `/design-system/iconography`. The searchable page documents a curated reference of existing project icons, size examples (16/20/24/32px), semantic aliases, accessible icon buttons, and bundle maintenance. It uses VIcon, IconBtn, VTextField, VCard, VRow/VCol, and UiSectionHeader without new dependencies or tokens.

The default Vuetify icon set is `iconify`, rendering bundled CSS classes. Use `ri-*` Remix icons for interface actions and prefer line variants where available. `plugins/iconify/build-icons.ts` bundles the installed Remix set plus selected MDI/BXL icons; run `pnpm build:icons` after changing bundle sources. Do not edit generated `plugins/iconify/icons.css` directly. Local checkbox/radio SVG overrides and semantic aliases live in `plugins/vuetify/icons.ts`; aliases use `$success`, `$warning`, etc. in VIcon. Use semantic colors and inherited foregrounds, accessible names for icon-only actions, and `aria-hidden="true"` for decorative icons. Size the control independently from its icon to preserve adequate touch targets.

`DesignSystemShowcase` reuses the original design-system examples via its `section` prop; the Component section also includes the existing Component Review examples. Tables retain horizontal scrolling on mobile, as selected for this starter. No new tokens are introduced. See [the complete local component catalog](../docs/components.md) for props, defaults, events, models, slot outlets, consumers, and known limitations.

### Materio Designer deployment

Materio Designer is an admin-only local demo retaining all existing modules. Keep the base green primary (`#10AF13`) and Poppins typography. Navigation uses the official Materio mark in semantic primary with a theme-aware Materio wordmark, configured in `themeConfig.ts`; journal report artwork retains its existing logo. Set the application name through `NUXT_PUBLIC_APP_NAME`; keep API authentication disabled and backend URLs empty for this demo. No new design tokens or component mappings are introduced.

Use this specification as the single source of truth when translating Figma designs into Nuxt/Vuetify code. It covers:

- Typography tokens and their Vuetify utility classes.
- Primitive color palettes, opacity tokens, and active light/dark theme colors.
- Figma-to-project component mappings and component-level token usage.

The source values are based on the project's Vuetify configuration, including `@core/scss/template/libs/vuetify/_variables.scss` and [theme.ts](../plugins/vuetify/theme.ts).

## 2. Typography Specification

This section details the typography tokens configured for this project, based on the variables declared in `@core/scss/template/libs/vuetify/_variables.scss`.

### Base Font Family

`themeConfig.app.logo` supplies a VNode factory (`() => h(AppBrandLogo)`). `VNodeRenderer` invokes factories per render while retaining support for VNode and VNode-array inputs. This prevents shared component instances from being detached when navigating between the landing header and admin sidebar.

The shared application identity is `AppBrandLogo` (`components/AppBrandLogo.vue`), rendered through `themeConfig.app.logo`. Its folded doorway/T mark is the text-free vector `assets/images/timedoor-ads-logo.svg`, using `currentColor` and facet opacity with semantic `primary` (`text-primary`), so brand preset and light/dark changes apply without image swapping. The live wordmark “Timedoor ADS” uses `text-h5 font-weight-medium` with bold ADS; “Build with Materio” uses `text-caption text-medium-emphasis` with a 160px maximum copy width to fit navigation headers. Below 600px, use `text-h6`, a 24px mark and 8px gap; larger viewports use a 32px mark and 12px gap. Both text lines inherit the active `--ds-font` with the application font as fallback and use semantic `on-surface` emphasis. No new typography or color tokens are introduced.

Foundation page titles use `text-h4` (24px, weight 500, line-height 38px). Spacing and Iconography pass `title-class="text-h4"` to UiSectionHeader. The component's optional `titleClass` prop defaults to `text-h5` for existing consumers.

- **Font Family:** `"Poppins", sans-serif` (with system-specific fallbacks)

### Typography Tokens Table

| Token Name | Size | Weight | Line Height | Letter Spacing | Text Transform | Vuetify Utility Class |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **h1** | `2.875rem` (46px) | `500` (Medium) | `4.25rem` (68px) | `normal` | — | `.text-h1` |
| **h2** | `2.375rem` (38px) | `500` (Medium) | `3.5rem` (56px) | `normal` | — | `.text-h2` |
| **h3** | `1.75rem` (28px) | `500` (Medium) | `2.625rem` (42px) | `normal` | — | `.text-h3` |
| **h4** | `1.5rem` (24px) | `500` (Medium) | `2.375rem` (38px) | `normal` | — | `.text-h4` |
| **h5** | `1.125rem` (18px) | `500` (Medium) | `1.75rem` (28px) | `normal` | — | `.text-h5` |
| **h6** | `0.9375rem` (15px) | — (Default) | `1.375rem` (22px) | `normal` | — | `.text-h6` |
| **subtitle-1** | `0.9375rem` (15px) | — (Default) | `1.375rem` (22px) | `normal` | — | `.text-subtitle-1` |
| **subtitle-2** | `0.8125rem` (13px) | — (Default) | `1.25rem` (20px) | `normal` | — | `.text-subtitle-2` |
| **body-1** | `0.9375rem` (15px) | — (Default) | `1.375rem` (22px) | `normal` | — | `.text-body-1` |
| **body-2** | `0.8125rem` (13px) | — (Default) | `1.25rem` (20px) | `normal` | — | `.text-body-2` |
| **caption** | `0.8125rem` (13px) | — (Default) | `1.125rem` (18px) | `0.025rem` | — | `.text-caption` |
| **overline** | — (Default) | `400` (Regular) | `0.875rem` (14px) | `0.05rem` | — | `.text-overline` |
| **button** | `0.9375rem` (15px) | `500` (Medium) | `1.375rem` (22px)* | `normal` | `capitalize` | `.text-button` |

\*Line-height for button token is configured separately via `$button-line-height`.

### Usage in Vuetify Components

- Marketing builder side panels use a desktop-only compact scale at widths of 960px and above: section headings and element samples 13px/18px, body/input/button text 12px/18px, helper captions 11px/16px, and floating field labels approximately 10px after Vuetify scaling. Retain Poppins and semantic theme colors. Element insertion tiles are 64px high with 4px internal gaps; Elements/Layers/Styles/Variables sections keep 16px spacing, while property sections use 16px block spacing and 8px field gaps. The desktop properties inspector uses 30px fields with persistent labels beside controls; mobile retains Vuetify's normal compact field height. Scope this exception to the builder panels; canvas artwork and mobile typography retain their existing sizes.

Vuetify applies these typography settings automatically across components:

1. **Tags / Classes:** You can apply these styles to any element using the Vuetify CSS class equivalent (e.g., `<span class="text-h3">Title</span>`).
2. **Vuetify Buttons:** The `button` typography token properties (font-size, font-weight, capitalized transform) are automatically bound to the `<VBtn>` component via Vuetify's default compiler.

### Eyebrow / Overline Usage

- Use eyebrow or overline text above a main title only when it communicates real context, such as category, scope, status, or hierarchy.
- Do not add eyebrow text as decorative filler. Avoid redundant stacks where the eyebrow, title, and subtitle repeat the same message.
- Keep eyebrow copy short, specific, sentence case, and visually subordinate to the main title.
- Do not use arbitrary numbering, generic labels, or interchangeable phrases unless they communicate meaningful product context.

### Avoiding AI-Generated Visual Patterns

- Design must feel intentional and grounded in the product context, not assembled from generic AI patterns.
- Avoid decorative gradients, excessive badges, repeated rounded cards, arbitrary icons, unnecessary overlines, and vague or inflated copy.
- Every decorative element must support hierarchy, meaning, interaction, or accessibility. Remove decoration that adds no information.
- Choose one distinctive visual signature per page and keep the surrounding layout disciplined.

## 3. Color Specification

This section details the color tokens, primitive palettes, opacity levels, and active light/dark Vuetify theme colors configured in [theme.ts](../plugins/vuetify/theme.ts).

### Brand Primary Colors

The starter uses green as its default brand. Each deployment can set `NUXT_PUBLIC_BRAND_PRIMARY`; the application derives light and dark variants. `on-primary` stays white in both themes, including filled primary buttons, as required by the product. Use semantic `primary` tokens in components so each deployment receives its brand automatically.

| Brand Color Token | Default Hex Value | Description / Typical Use Case |
| :--- | :--- | :--- |
| `primary-light` | `#43E545` | Lighter brand tint, derived from deployment primary |
| `primary` / `primary-main` | `#10AF13` | Main brand color, active selections, primary indicators |
| `primary-dark` / `primary-darken-1` | `#108513` | Hover and active button states, derived from deployment primary |
| `on-primary` | `#FFFFFF` | White foreground on primary surfaces and filled primary buttons |

Legacy numbered shades remain in the default green palette for the design-system showcase. Product components should use semantic brand tokens instead. See the root [README](../README.md) and [.env.example](../.env.example) for per-deployment branding setup.

### Reference & Opacity Tokens

These tokens use transparency (alpha channels) on the configured primary brand color. They are used for state overlays, backdrop effects, and subtle highlights.

| Token Name | Hex Code (with Alpha) | Equivalent Opacity | Description / Typical Use Case |
| :--- | :--- | :--- | :--- |
| `primary-opacity-lighter` | `#10AF1314` | `8%` | Very subtle hover overlays |
| `primary-opacity-light` | `#10AF1329` | `16%` | Focus states, selection indicators |
| `primary-opacity-main` | `#10AF133D` | `24%` | Active selection backgrounds |
| `primary-opacity-dark` | `#10AF1352` | `32%` | High contrast selection states |
| `primary-opacity-darker` | `#10AF1361` | `38%` | Strongest transparent brand overlay |

### Vuetify Light Theme Colors

The light theme configures standard Vuetify colors along with system background, surface, and grey level styling.

| Vuetify Color Key | Hex Value | Description / Usage |
| :--- | :--- | :--- |
| `primary` | `#10AF13` | Brand primary color (mapped to `lightPrimary500`) |
| `primary-darken-1` | `#108513` | Brand primary darken variant (mapped to `lightPrimary600`) |
| `on-primary` | `#FFFFFF` | Text/icon color placed on top of `primary` elements |
| `secondary` | `#8A8D93` | Secondary text, inactive states, auxiliary buttons |
| `secondary-darken-1` | `#7C7F84` | Secondary darken state |
| `on-secondary` | `#FFFFFF` | Text/icon color placed on top of `secondary` elements |
| `success` | `#56CA00` | Success indicators, success border outlines, validation green |
| `success-darken-1` | `#4DB600` | Darken success variant |
| `on-success` | `#FFFFFF` | Text/icon color placed on top of `success` elements |
| `info` | `#16B1FF` | Informational banners, badges, cyan highlights |
| `info-darken-1` | `#149FE6` | Darken info variant |
| `on-info` | `#FFFFFF` | Text/icon color placed on top of `info` elements |
| `warning` | `#FFB400` | Warnings, intermediate alert states |
| `warning-darken-1` | `#E6A200` | Darken warning variant |
| `on-warning` | `#FFFFFF` | Text/icon color placed on top of `warning` elements |
| `error` | `#FF4C51` | Error / danger states, validation text red, error dialogs |
| `error-darken-1` | `#E64449` | Darken error variant |
| `on-error` | `#FFFFFF` | Text/icon color placed on top of `error` elements |
| `background` | `#FAFAFA` | Default page background (updated to `grey-light` color) |
| `on-background` | `#2E263D` | Base body text color |
| `grey-light` | `#FAFAFA` | Figma design token for light grey background |
| `surface` | `#FFFFFF` | Card containers, menus, dialog backgrounds |
| `on-surface` | `#2E263D` | Text/icon color placed on top of `surface` elements |
| `track-bg` | `#F0F2F8` | Progress bar background track |
| `chat-bg` | `#F7F6FA` | Chat bubble background container |

### Vuetify Dark Theme Colors

The default dark theme uses the Zinc neutral palette while retaining the brand primary and semantic status colors. The `/create` Materio Default selection uses the existing Materio light palette and this Zinc dark palette. Dark supporting surfaces use `#27272A` for chat, expansion content and table headers, `#3F3F46` for tracks and scrollbar thumbs, and `#FAFAFA` for borders and tooltips.

| Vuetify Color Key | Hex Value | Description / Usage |
| :--- | :--- | :--- |
| `primary` | `#10AF13` | Brand primary color (uses `staticPrimaryColor`) |
| `primary-darken-1` | `#108513` | Brand primary darken variant (uses `staticPrimaryDarkenColor`) |
| `on-primary` | `#FFFFFF` | Text/icon color placed on top of `primary` elements |
| `secondary` | `#8A8D93` | Secondary text, inactive states |
| `success` | `#56CA00` | Success indicators |
| `success-darken-1` | `#4DB600` | Darken success variant |
| `on-success` | `#FFFFFF` | Text/icon color placed on top of `success` elements |
| `info` | `#16B1FF` | Informational alerts and indicators |
| `info-darken-1` | `#149FE6` | Darken info variant |
| `on-info` | `#FFFFFF` | Text/icon color placed on top of `info` elements |
| `warning` | `#FFB400` | Warning messages and indicators |
| `warning-darken-1` | `#E6A200` | Darken warning variant |
| `on-warning` | `#FFFFFF` | Text/icon color placed on top of `warning` elements |
| `error` | `#FF4C51` | Failure / danger notifications and fields |
| `error-darken-1` | `#E64449` | Darken error variant |
| `on-error` | `#FFFFFF` | Text/icon color placed on top of `error` elements |
| `background` | `#09090B` | Dark mode base layout background |
| `on-background` | `#FAFAFA` | High-readability white/grey text for dark backgrounds |
| `surface` | `#18181B` | Dark mode card container and surface background |
| `on-surface` | `#FAFAFA` | Text/icon color placed on top of `surface` elements |
| `track-bg` | `#3F3F46` | Dark mode progress track |
| `chat-bg` | `#27272A` | Dark mode chat bubble container |

### Grey Palette Specification

Grey tokens are utilized for semantic text weights, borders, dividers, and various shades of grey elements.

| Grey Token | Light Mode Hex Value | Dark Mode Hex Value | Main Usage |
| :--- | :--- | :--- | :--- |
| `grey-light` | `#FAFAFA` | - | Figma design token for light grey background |
| `grey-50` | `#FAFAFA` | `#18181B` | Very light tint / container offsets |
| `grey-100` | `#F5F5F5` | `#27272A` | Divider lines and border outlines |
| `grey-200` | `#EEEEEE` | `#3F3F46` | Layout grid dividers |
| `grey-300` | `#E0E0E0` | `#52525B` | Placeholders, disabled elements |
| `grey-400` | `#BDBDBD` | `#71717A` | Secondary border colors |
| `grey-500` | `#9E9E9E` | `#A1A1AA` | Standard muted texts and secondary icons |
| `grey-600` | `#757575` | `#D4D4D8` | Active states on muted content |
| `grey-700` | `#616161` | `#E4E4E7` | Medium emphasis content |
| `grey-800` | `#424242` | `#F4F4F5` | High emphasis dark text (Light theme) |
| `grey-900` | `#212121` | `#FAFAFA` | Title texts / near-black headers |

## 4. Figma-to-Project Component Mapping

### Student session and meeting history

- Marketing page visual work prioritizes desktop. Keep existing responsive fallbacks, but mobile and dark-mode visual review are not required for the current marketing form work, per the user's scope.
- Marketing builder follows the prototype’s three-panel workspace with Vuetify columns 3/6/3: elements/layers/variables left, canvas center, and persistent canvas/element properties right. Panels use 16px horizontal padding, element tiles use the existing 8px radius, and toolbar actions include sidebar, preview, flexible height, fullscreen, JSON/CKEditor HTML import/export, undo/redo, and zoom. Keep Mobile/A4 preview toggles visible. While dragging an editable block, show primary-color vertical and horizontal center guides when its center aligns within 4px of the corresponding canvas center; guides do not snap or change block geometry. Mobile canvas defaults to 390 × 400px with a selectable fixed-height or fit-content mode; A4 remains fixed at 390 × 551px. Variable controls place insertion first, built-in variables in a tonal `VAlert`, and the custom-variable action after the alert. It retains vertically stacked layer actions with 12px gaps, and custom-variable fields separated by 20px. Preview format toggles reuse Assessment's `VBtnToggle` icon pattern: 36px icon buttons, 4px button radius, 7px group padding, 8px group radius, and 50px group height. Selected state uses an 8% on-surface tint instead of a filled primary button. Smartphone/paper icons have accessible labels and tooltips. Shared scoped styles live in `assets/styles/marketing-preview-toggle.css`. This grouped-control treatment follows the Assessment reference; standalone buttons retain pill corners. Read-only preview centers its 390px canvas with 24px surrounding padding and local scrolling when space is insufficient.

- Marketing template steps follow PRD B2–B4/B7: searchable multi-course `VAutocomplete`; built-in variables read from profiles and all custom definitions managed in the builder appear in the branch-by-variable `UiTableView`/`VDataTable` matrix, whether or not their placeholders are already used in canvas content. The matrix scrolls horizontally and includes a default-values row. Empty branch fields display fallback hints, including zero as a valid value. Preview uses the shared `MarketingCanvas` renderer in read-only Mobile/A4 modes and resolves values with the snapshot resolver. `VDialog` handles TEST simulation and activation warnings. Default templates hide campaign filters, dates, and priority. Use existing surface/semantic colors, Poppins utility typography, 24px form gutters, and outlined secondary versus flat primary actions. Branch WhatsApp requires profile data and is explicitly unavailable in the local demo; no production sending is implied.

- Marketing template read-only details open in a temporary right-side `VNavigationDrawer` with a fixed desktop width and full-viewport width on mobile. `VTabs` group Overview, Audience, Design, and Variables; keep one divider above the tab row and do not add a second divider directly below it. Design reuses `MarketingPreviewDocument`, and the other tabs show saved campaign filters, block properties, variable defaults, and branch overrides. The format selector shares the pill-shaped `VBtnToggle` styling with Step 4 through `assets/styles/marketing-preview-segment.css`. Keep the drawer read-only, responsive, and on the existing semantic theme and typography tokens.

- Marketing template forms group information, audience, and selection priority with `VRow`/`VCol` (3-column explanation, 9-column fields on desktop; stacked on mobile) and 24px section dividers. `AppStepper` supports an optional `layout="centered"`, matching Figma `2143:7737`: 20px indicators above centered `text-body-1` medium labels, a 16px gap, and 3px connectors. Completed steps reuse the existing 20px check asset; active rings use `primary` on `surface`, pending indicators and connectors use the existing 16% primary opacity. The default layout stays unchanged; marketing uses the centered layout on desktop and retains the mobile progress bar. Footer actions use an explicit flat `primary` Continue/Activate button and outlined `secondary` Back/Save draft buttons. Supporting form actions also use outlined `secondary`. No new typography, color tokens, or animation are introduced.

- Marketing Template CMS uses `UiSectionHeader`, `UiTableView`, Vuetify form controls, `VCard`, `VChip`, and `AppStepper`. The template list keeps its desktop table and uses horizontal scrolling on narrow screens. Its columns are Name, Status, Period, Filters, Priority, Last modified, and Actions; name metadata shows element and custom-variable counts, while audience criteria use wrapping filter chips. Rows grow with wrapped content and retain a 68px minimum height. Default templates use a compact success-tonal badge, and action icons reuse Assessments' `.action-btn` outline (8% on-surface border, 4px radius, 4% on-surface hover) inside the existing `VBtn` and `VMenu` components. `MarketingBuilder` is a dedicated reusable editor because the existing `TiptapEditor` supports rich text only; it owns the 390px page canvas, layer/property panels, variable controls, undo/redo, and A4/mobile preview. Use existing Poppins typography and semantic `primary`, `surface`, `background`, `success`, `warning`, `error`, `info`, and `secondary` colors. The builder is the visual signature: live page preview stays beside the editing tools.
- Template status counts follow Figma node `5:103267` in one `VCard`: four evenly divided metrics with a muted label, prominent number, concise context, and a neutral square icon tile. Keep 20px outer card padding and 24px horizontal inset on both sides of each desktop divider so icons and labels do not touch separators. At tablet widths use 12px horizontal and 16px vertical cell padding in a 2×2 grid; below 600px, stack metrics with 12px vertical spacing and horizontal dividers to preserve readable text. Use the existing `grey-100` tile, `elevation="4"`, semantic text/surface colors, and token-based dividers. Keep one shared card rather than separate metric cards or colored rails.

- Marketing artwork demos use static assets in `public/marketing/demo/` and stable template IDs. Add missing demo templates as Draft without replacing saved templates. Preserve artwork aspect ratios at the 390px canvas width; initialize fit-content height when an existing design exceeds 400px. Image-based CTAs use a named, transparent button layer above the artwork, retaining an accessible link name and focus outline without duplicating the artwork's printed label.
- `MarketingElementProperties` keeps all applicable controls visible in compact, divider-separated sections matching the live Content Marketing inspector: Name, Data attributes, Position & size, Appearance, then element-specific content/typography and remaining layout controls. Use full-width section dividers, side labels, two-column X/Y and W/H controls, inline radius/border controls, color swatches resolved through `marketingColor`, and an opacity slider with a percentage readout. Pair related fields with grids or `VRow`/`VCol`; retain `VTextField`, `VSelect`, `VCombobox`, `VSlider`, `VDivider`, and bundled Remix Icon controls. Poppins UI typography and semantic surface/border tokens remain unchanged. Desktop properties scroll independently; its image thumbnail is capped at 112px high while the main canvas retains the full preview. Artwork colors (theme tokens or hex), system font choices, corner radii, and padding are editable document data, not new theme tokens. The documented `primary-opacity-lighter` token represents the default shape tint.
- Optional `MarketingBlock` style/name/attribute/icon/link-target fields are normalized through `utils/marketingBlock.ts`. Legacy blocks retain their existing defaults. All property edits use builder history and saved snapshots. Only validated `data-*` attributes are emitted; `data-cms*` names are reserved. Bundled Iconify names accept colon or hyphen notation, with an error for unavailable icons.
- `MarketingColorField` is the shared inspector color control for Fill, Border, Text color, and Text stroke. A single aligned row contains the swatch, value, and Remix chevron. Its `VMenu` offers Library and Custom tabs: Library stores the semantic token name; Custom uses `VColorPicker` with alpha and a validated HEX field, applied explicitly as one property change. Keep the menu on semantic surface/text/border tokens and the inspector's 30px desktop field height; mobile controls retain 40px height.
- Inspector content textareas use 8px vertical and 10px horizontal padding with auto-grow; dropdown affixes align centrally within the field. Horizontal and vertical element alignment use divided `VBtnGroup` controls with 36px icon buttons, token-based borders, and a 6px group radius. Keep alignment labels on one line.
- Inspector `VSelect` dropdowns match `MarketingColorField`: 8px horizontal inset, 8px content-to-chevron gap, and a centered 16px `ri-arrow-down-s-line` icon.
- The Step 2 A4 overflow warning uses content-height `VAlert` sizing (`flex: 0 0 auto`) with top-aligned content. The editor footprint reserves the scaled overflow content height before the warning, preserving the 551px A4 canvas boundary and saved element coordinates.
- Override Vuetify's actual `.v-field--appended` right padding in inspector dropdowns to 8px; changing only input padding variables does not move the chevron. Inspector textareas disable Vuetify's top gradient mask so the first text line stays fully visible with the custom padding.
- `MarketingCanvas` is the shared positioned renderer for the builder, Step 4, and public journal snapshots. Public rendering uniformly scales the 390px canvas and preserves layer order; it never converts absolute blocks into a vertical flow. Only the public interactive mode navigates button links. Selection outlines/resize handles live above the artwork independently of its layer order and opacity. A4 printing clips at 551px; mobile/public content remains full height. HTML export uses the same normalized style utilities, current project theme values, loaded Poppins stylesheet, and bundled icon masks; JSON preserves every block property.

- Meeting journal view-only follows Figma node `1113:4382`: teacher/update strip; lesson cards with 16px header padding, 24/38 score, and separate objective accordion; 24px detail grid with project/media left and AI notes right; live report below. Cards/fields use 12px radius, divider opacity 12%, local list gaps 20px, and existing semantic surfaces. Preserve all snapshot fields and view-only behavior. Full token mapping and deliberate differences are documented in [the implementation plan](../plan/meeting-journal-view-only-figma.md).

- Reports' View action opens `/meeting-journal/:journalId`, reusing the meeting journal detail view with the saved browser-local demo snapshot. It restores storage before showing missing-data feedback, returns to Reports, and exposes no edit/send controls. Failed rows retain Retry into the create/review flow. Existing student-history detail routes retain their mock meeting data. Internal detail may show saved video evidence; the parent-facing report still excludes video.

- Teacher Notes uses an 8% primary tint, a subtle 1px border at 16% primary opacity, and a tonal note icon to distinguish the teacher's narrative from lesson data. Documentation columns are capped at 224px including gutters, yielding thumbnails up to 200px wide while retaining three columns on narrow layouts. Square previews use the numeric `:aspect-ratio="1"` prop.

- Report lesson headers use compact `text-body-2` progress text with a check icon and semantic primary for `100% Complete`, or a clock icon and medium emphasis for incomplete progress. Score is inline as `Score: 85/100`. This replaces circular and horizontal progress indicators in the report. The metadata wraps on narrow screens; objectives have no extra progress row.

- Report presentation takes its hierarchy from the Daily Journal prototype: semantic `primary`/`on-primary` header, student name in `text-h4`, report code, two-column session facts on `surface`, and sequential lesson markers using tonal `VAvatar`. Each lesson keeps its original score and places objectives before its labeled progress bar. Teacher Notes, a three-column documentation row, and a teacher footer complete the shared preview. Use `VRow`/`VCol` for responsive facts and photos; no promotional sections or new tokens are introduced.

- Journal media uses matched outlined preview boxes. Photo thumbnails stay inside the upload box in three equal columns, with independently labeled remove buttons; only the empty state and upload action open the picker. Video keeps format/size in its caption and channel guidance in the empty preview. Compact `VAlert` errors retain the shared alert icon and use `text-body-2` title/body. Inside a flex column, errors use `flex: 0 0 auto` and top-aligned content so they stay at their content height. The shared report emphasizes the student with `text-h4`, lesson headings with `text-body-1`, separate score/progress labels and `VProgressLinear`, and Teacher Notes on a 6% semantic primary surface. No new tokens or animation are added.

- Daily Journal v2 preserves the create page's circular stepper banner, form card placement, Poppins tokens and grid spacing. ENERGY 1 / RHYTHM 1 / MOTION 1: the existing step progress remains the visual signature, with no decorative motion.
- Media uses two `VBtn` controls in an accessible group for Photo and Video mode, with token-based selected styling and the existing Remix icons. The selected mode controls the upload fields, validation, and WhatsApp preview; photos and video remain in local form state while switching modes. Photo mode requires one photo; Video mode requires one video and allows optional photos. Drafts may remain incomplete. Native labeled file inputs and `VProgressLinear` handle simulated processing. Video appears only in the WhatsApp demo; `MeetingJournalReportPreview` renders photos and AI-produced Teacher Notes for Parents, with percentage progress and unchanged score format.
- Delivery status uses `VChip`: `info` for Sending, `success` for Sent and Sent (Manual), `error` for Failed. Retry is explicit. Reports and attendance keep horizontally scrollable tables on mobile.
- `/daily-journal/:id` uses the blank layout and the shared report preview. Demo records persist in local browser storage; shared URLs require the same browser. No production sharing, PDF generation, media compression, or message delivery is implied.

- Session detail uses `VTabs` for Information and Session history. Its information layout uses `VRow`/`VCol` and `VCard`; session history uses `UiTableView` with `mobileCards` and an explicit mobile slot.
- Book history uses `VTabs` for Learning progress, Meeting history, and Report. Learning chapters and lesson objectives use `VExpansionPanels`. Meeting and report lists use `UiTableView` with explicit mobile cards.
- Meeting journal uses `VCard`, `VExpansionPanels`, and an HTML `MeetingJournalReportPreview`. The preview uses the same journal data as the detail view and semantic theme colors, including `surface`, `on-surface`, `primary`, `success`, and `secondary`.
- These pages use Poppins via existing typography tokens (`text-h5`, `text-h6`, `text-body-1`, `text-body-2`), 24px Vuetify grid gutters, and pill shaped `VBtn` actions. No new color or typography tokens are introduced.

This section establishes the mapping between Figma design components and the Vuetify/custom components implemented in the project.

### Agent Workflow: Figma-to-Code Execution

When using Figma MCP to read design properties:

1. **Extract design tokens:** Check node's colors, typography style, border-radius, and layer name.
2. **Compare with Project Tokens:**
   - Colors: See [Color Specification](#3-color-specification) (e.g. mapping Figma `#10AF13` to `primary`).
   - Typography: See [Typography Specification](#2-typography-specification) (e.g. mapping body sizes to `text-body-*`).
3. **Select Component:** Look up matching component in mapping table below.
4. **Implement:** Write clean Nuxt code utilizing mapped components and design tokens.

### Component Mapping Table

#### Marketing design builder

- Meeting journal Step 2 and view-only details render `MarketingJournalPage` after the report using `journalMarketingPreview`. New demo journals and legacy `default-indonesia` previews show the Surabaya campaign with the student's name and preserved branch values. New journals save the displayed campaign snapshot; existing snapshots are not rewritten by previewing. Snapshots of other campaigns remain unchanged.

- The explicitly refreshed public demo `class-1-student-s1` upgrades its legacy `default-indonesia` marketing snapshot once to the active Surabaya Indonesia default on opening. Preserve its resolved student/branch values and all journal fields. Other records and snapshots retain the normal immutable snapshot behavior; later campaign edits do not refresh this demo again.

- `MarketingPreviewDocument` fits the complete campaign, including its bottom base margin, uniformly within the 390×551px A4 preview and centers it horizontally. Mobile retains the full content height. Both campaign and report page wrappers clip visual overflow so page content cannot overlap labels, adjacent pages, or preview footer text. This preview fitting does not change saved block coordinates or the builder's A4 editing bounds.

- Canvas Layout exposes a uniform Base margin (0–96px, default 24px), saved as `MarketingTemplate.baseMargin`. A semantic-primary dashed inset guide appears only in the editor and ignores pointer events. New elements start at the left margin and fit within the horizontal inset; an empty Fit content canvas starts at the top margin. Fit content height includes this margin below the lowest element, with a 400px minimum, using `marketingContentHeight` across the editor, mobile previews, and journal rendering. New journal snapshots save the margin; older snapshots without it preserve their existing height. Existing absolute block positions, including full-bleed artwork, remain unchanged. Fixed-height and A4 dimensions remain unchanged.

- The Surabaya free-trial demo retains its artwork and transparent registration overlay, followed by editable campaign heading, description, and a visible WhatsApp CTA. Existing browser-local demo templates receive missing copy blocks once, preserving saved block edits and later removals. Meeting journal detail reuses `MarketingJournalPage` for its saved marketing snapshot, or shows this campaign as an explicitly labeled mockup with a dummy Surabaya contact when no snapshot exists. Mockup fallback does not publish the campaign or modify journal snapshots.

- Empty image placeholders in `MarketingCanvas` use the existing `grey-100` background token in light and dark themes.

- Mobile Fit content grows to the lowest element edge (minimum 400px). Dragging and resizing may extend below the current canvas; horizontal bounds and minimum element sizes still apply. New elements append 16px below the lowest element, or start at Y=24 on an empty canvas. Fixed-height and A4 pointer interactions keep their existing vertical bounds.

- Direct manipulation: selected elements show eight semantic-primary resize handles on surface fill and a width/height readout. Pointer deltas divide by canvas zoom; resize stays within canvas edges with 16px minimum dimensions (1px height for lines/dividers). Numeric Width/Height fields remain the keyboard alternative. Each completed move/resize is one undo entry; Escape/pointer cancellation restores the starting geometry; simple selection does not enter history.
- Delete/Backspace and Ctrl/Cmd+Z (Shift for redo) are scoped to the builder and ignored in editable fields or the preview dialog. Canvas zoom ranges from 35% to 200%, supports Ctrl/Cmd+wheel over the stage, and resets to 100% via the percentage button. No motion animation is added.
- Image properties use an upload/replace action, local thumbnail, alternative text, remove action, busy state, and inline error feedback. JPG/PNG/WebP inputs are limited to 5 MB, resized to at most 1200px, and encoded locally; encoded data is capped at 600,000 characters per image and 1,500,000 per template. Optional `MarketingBlock.imageSrc` persists through drafts/snapshots and renders with cover fitting in canvas and journal. This remains browser-local storage, not a server upload.

- Step 2 follows the CMS content-marketing builder: a compact toolbar above the existing 3/6/3 `VRow` workspace, grouped element presets on the left, a scaled canvas in the center, and a separated canvas/element inspector on the right.
- Element insertion tiles use native buttons with 8px corners, semantic border/surface tokens, keyboard focus, and hover feedback only for hover-capable pointers. Toolbar actions retain pill `VBtn` styling. Text, Media, Interactive, Shapes, and Layout groups contain only supported journal elements; Subheading and Caption reuse existing heading/text blocks.
- Marketing Builder panel navigation uses one responsive `VTabs` list for Elements, Layers, Styles, and Variables. At 960px and above, show a 48px vertical icon rail with 8px top padding (`ri-layout-grid-line`, `ri-stack-line`, `ri-palette-line`, `ri-braces-line`) with accessible labels and focus/hover tooltips; keep the rail visible while only active panel content scrolls. Center a 32px square tile with 4px radius and 12% semantic-primary tint behind the active icon. Use `ri-pencil-ruler-2-line` for the Builder toolbar label, distinct from Elements' grid icon. Below 960px, retain horizontal text tabs and existing panel behavior. Both layouts share `activePanel`, with Elements selected by default. Use semantic `primary`, `surface`, and existing border tokens. Start the canvas at 75% zoom, reserve its scaled footprint, and use `background` for the workspace and `surface` for the page and side panels. No new palette or typography tokens.

Snackbar action buttons default to the white `on-primary` foreground token in both light and dark themes, configured through `VSnackbar.VBtn` in Vuetify defaults.

| Figma Component | Vuetify / Project Component | Used on (count of page) | Pages Used In |
| :--- | :--- | :---: | :--- |
| **Card** (Container, Paper) | `VCard` / `VCardText` | 13 | `index.vue`, `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `login.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Button** (Primary, Secondary, Icon) | `VBtn` | 12 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `login.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Text Field** (Input, Search) | `VTextField` | 12 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `login.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Row Grid** (Horizontal Layout) | `VRow` | 11 | `user-variant-2.vue`, `attendance-detail.vue`, `login.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `account-settings.vue`, `meeting-journal/create.vue` |
| **Column Grid** (Vertical Grid) | `VCol` | 11 | `user-variant-2.vue`, `attendance-detail.vue`, `login.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `account-settings.vue`, `meeting-journal/create.vue` |
| **Avatar** (User Photo, Initials) | `VAvatar` | 10 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Icon** | `VIcon` | 9 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `dashboard-teacher.vue`, `attendance.vue`, `user.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Dropdown** (Select) | `VSelect` | 8 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance.vue`, `user.vue`, `classes.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Chip** (Tag, Status Badge) | `VChip` | 8 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `dashboard-teacher.vue`, `attendance.vue`, `classes.vue`, `design-system.vue` |
| **Snackbar** (Toast message) | `VSnackbar` | 8 | `assessments.vue`, `attendance-detail.vue`, `dashboard-teacher.vue`, `attendance.vue`, `classes.vue`, `schedule.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Divider** (Separator Line) | `VDivider` | 7 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `dashboard-teacher.vue`, `attendance.vue`, `schedule.vue`, `design-system.vue` |
| **Tooltip** | `VTooltip` | 6 | `user-variant-2.vue`, `reports.vue`, `assessments.vue`, `user.vue`, `classes.vue`, `design-system.vue` |
| **Section Title** | `UiSectionHeader` | 5 | `user-variant-2.vue`, `attendance-detail.vue`, `user.vue`, `account-settings.vue`, `meeting-journal/create.vue` |
| **Table** (Custom Query View) | `UiTableView` | 3 | `attendance-detail.vue`, `classes.vue`, `design-system.vue` |
| **Data Table** | `VDataTable` / `VDataTableServer` | 4 | `reports.vue`, `assessments.vue`, `attendance-detail.vue`, `design-system.vue` (VDataTableServer in `user-variant-2.vue`, `user.vue`) |
| **List Group** / **Navigation List** | `VList` / `VListItem` | 4 | `user-variant-2.vue`, `user.vue`, `classes.vue`, `design-system.vue` |
| **Toggle Button Group** | `VBtnToggle` | 4 | `reports.vue`, `assessments.vue`, `schedule.vue`, `design-system.vue` |
| **Tabs** | `VTabs` / `VTab` | 3 | `reports.vue`, `assessments.vue`, `design-system.vue` |
| **Checkbox** | `VCheckbox` | 3 | `dashboard-teacher.vue`, `design-system.vue`, `meeting-journal/create.vue` |
| **Dialog / Modal** | `VDialog` | 3 | `classes.vue`, `schedule.vue`, `meeting-journal/create.vue` |
| **Autocomplete / Search Combobox** | `UiAutoComplete` / `VAutocomplete` | 2 / 1 | `user-variant-2.vue`, `user.vue` (VAutocomplete in `attendance.vue`) |
| **Menu / Popover** | `VMenu` | 2 | `user-variant-2.vue`, `user.vue` |
| **Skeleton Loader** | `VSkeletonLoader` | 2 | `reports.vue`, `assessments.vue`; docs at `/components/skeleton` |
| **Expansion Panel / Accordion** | `VExpansionPanels` | 1 | `meeting-journal/create.vue` |
| **Radio Group / Radio Button** | `VRadioGroup` / `VRadio` | 1 | `schedule.vue` |
| **Alert Banner** | `VAlert` | 1 | `design-system.vue` |
| **Text Area** (Multi-line Input) | `VTextarea` | 1 | `meeting-journal/create.vue` |

### Detailed Token Application by Component

Below details what specific color and typography tokens are configured on these components within the codebase.

#### Layout & Grid (`VRow`, `VCol`)

- **Typography:** None.
- **Colors:** Implicitly inherits `background` (`#FAFAFA` in light theme, `#09090B` in dark theme).
- **Layout rule:** Page-level and section-level layouts must use Vuetify `VRow` and `VCol`. Do not use raw `div`-based CSS Grid for outer page shells or primary columns.
- **Spacing rule:** Use `gap: 24px` (`gap-6` equivalent) between primary layout sections. Keep spacing consistent across desktop, tablet, and mobile breakpoints.
- **Sizing rule:** Use `cols="12"` as the mobile baseline, then add Vuetify breakpoint props such as `sm`, `md`, or `lg` for larger layouts.

#### Teacher Dashboard Shell

- Use Vuetify's standard 12-column grid: `VRow` with `VCol cols="12" lg="8"` for the main content and `VCol cols="12" lg="4"` for the sidebar.
- Keep the default `VRow`/`VCol` gutters, which provide 24px visual separation between columns and rows. Do not add a second 24px gap on top of those gutters.
- Keep the main content and sidebar stacks at `gap: 24px` internally.
- Use the direct welcome headline (`Good morning, Julie.`) with supporting copy below; do not add a decorative eyebrow above the main title.
- Keep `min-width: 0` on dashboard content containers so tables can shrink without horizontal overflow.
- Keep dashboard-specific internal grids only for local content patterns such as summary cards or schedule rows; outer page layout remains `VRow`/`VCol`.

#### Cards (`VCard`, `VCardText`, `VCardTitle`, `VCardActions`)

- Marketing preview uses `MarketingPreviewDocument` to fit the existing 390px canvas proportionally inside its container. Keep A4 pages at a 210:297 ratio and use independent format (A4/mobile) and content (page 2/full journal sample) controls. The full sample reuses `MeetingJournalReportPreview`; preview controls must not update campaign data. Recipient summaries use a filled `primary` card with `on-primary` text throughout.

- **Typography:** Titles map to `h6` or `subtitle-1`. Text maps to `body-2` or `body-1`.
- **Colors:**
  - `VCard` backgrounds use `surface` (`#FFFFFF` light, `#18181B` dark), including outlined cards; apply `bg-surface` when needed. Why: distinguish cards from the page background while keeping both themes readable.
  <!-- 2026-11-25: "berikan background putih untuk background cardnya" -->
  - Borders/actions use `grey-100` (`#F5F5F5` light, `#27272A` dark).

#### Frozen table columns (`UiTableView`)

- Opt in with `freezeColumn="first"`, `"last"`, or `"both"`; default `none` preserves existing behavior. This pins the first, last, or both edge columns during horizontal scrolling, using logical offsets for RTL. Use explicit header widths when content requires a wide table. Prefer a single frozen column on narrow screens when both would cover most of the scrolling area.
- Frozen cells use solid `surface`, the existing `--v-table-header-color` for headers, and semantic border color/opacity for separation. Keep existing typography, row spacing, and focus behavior; no animation or extra shadow.
- Freeze applies to the built-in `VDataTable` list view with single-level headers. Empty, expanded, grouped spanning rows and pagination are not frozen. Custom `table-content` slots receive `freeze-column` as slot data and own their implementation.
- Frozen tables retain horizontal scrolling on narrow screens rather than Vuetify's automatic stacked rows. Explicit `mobileCards` plus the `mobile-cards` slot still replaces the table below the existing breakpoint; freezing is irrelevant while cards are shown. Keep frozen columns narrow enough to leave room for the other columns.
- See [Table](../pages/components/table.vue) for an interactive none/first/last/both comparison with 18 demo rows, seven columns, and a 2200px minimum table width to expose horizontal scrolling on desktop.

#### Dialogs (`VDialog`)

- Default width is 500px, constrained by Vuetify's viewport margins. Explicit widths and fullscreen dialogs remain available for larger tasks.
- Use a surface `VCard` with the shared border opacity and `$border-radius-root` (6px). Direct `VCardTitle` reads the `h5` token (18px/28px, medium); direct `VCardText` reads `body-1` (15px/22px) with medium emphasis. Both use 24px padding, with an 8px title/body gap. Typography and radius reference the configured Sass tokens directly; spacing uses the existing 4px scale (8/12/16/24px).
- Add `DialogCloseBtn` as a direct card child and wire it to the parent's visibility state. It has an accessible name; the title reserves room for it. Associate the dialog with its title using `aria-labelledby`.
- Direct `VCardActions` uses `grey-50`, 16px vertical/24px horizontal padding, a 12px gap, wrapping, and right alignment. Use a secondary outlined Cancel button followed by a flat primary confirmation button. Buttons retain pill corners and zero elevation. The muted Cancel border is an explicit dialog-specific exception to the primary outlined default.
- Reuse `VDialog`, `VCard`, and `DialogCloseBtn`; parent components own dismissal and submit behavior. Escape, outside dismissal, focus trapping, and focus restoration remain Vuetify behavior. Existing custom layouts and explicit utility overrides must be reviewed when adopting this structure. See [Dialog](../pages/components/dialog.vue) for the canonical example.

#### Buttons & Actions (`VBtn`, `VIcon`)

- **Typography:** `VBtn` automatically maps properties of the `button` typography token (15px, medium weight).
- **Shape:** Every `VBtn` variant uses a full rounded corner radius (`rounded="pill"`, equivalent to `border-radius: 999px`). Keep this rule for flat, outlined, text, tonal, elevated, plain, and icon buttons. Use `VBtnToggle` only when grouped controls require a separate group container treatment.
- **Colors:**
  - Primary button (including default `variant="outlined"` border and text): `primary` / `primary-main` (`#10AF13`). Filled hover/pressed states: `primary-darken-1` (`#108513`).
  - Secondary button (`text` / `tonal`, or explicit muted override): `secondary` (`#8A8D93`).
  - Error/Delete button: `error` (`#FF4C51`).
  - Icons: Inherit text colors (`text-primary`, `text-secondary`) or dynamic status colors.

#### Forms & Inputs (`VTextField`, `VSelect`, `UiAutoComplete`, `VCheckbox`, `VSwitch`)

- **Typography:** Labels and input values use `body-2` (13px).
- **Colors:**
  - Borders/Bases: Standard Vuetify input border tokens.
  - Active selection color: `primary` (`#10AF13`).

#### Lists & Navigation (`VList`, `VListItem`, `VListItemTitle`, `VListItemSubtitle`)

- **Typography:** `VListItemTitle` uses `body-1` (15px). `VListItemSubtitle` uses `body-2` (13px) or `caption` (13px with wider spacing).
- **Colors:** Active list item uses `primary` text/bg overlay. Muted list items use `text-secondary` or `disabled` color.

#### Sidebar Navigation Active State

- The active navigation link uses the configured brand gradient with white text and icons, consistent with the white `on-primary` foreground used by filled primary buttons.

#### Tables & Data Representation (`UiTableView`, `VDataTable`, `VDataTableServer`)

- **Required table typography:** Use the Assessments hierarchy from Microdemy DS, mapped to Materio's existing Poppins tokens. Primary cell values use `text-body-1` (15px/22px, normal weight); identity names, book titles, and primary record links additionally use `font-weight-medium` (500) and `text-high-emphasis` (links use semantic `primary`). Supporting lines use `text-body-2` (13px/20px) and `text-medium-emphasis`. Mobile cards retain this hierarchy; do not promote record titles to heading-size tokens merely because they are rendered with a heading element. Use `text-caption` (13px/18px) only for standalone metadata such as a finished date, not as the default cell text.
- **Required table headers:** Preserve the existing shared table-header treatment: 13px (`0.8125rem`), weight 500, 24px line height, 0.2px letter spacing, uppercase, and high-emphasis semantic foreground. The 24px header line height is an existing table-specific exception to `subtitle-2`'s 20px line height. Inherit this treatment from the shared Vuetify table styles; do not redefine it independently per page or substitute arbitrary `overline` styling.
- **Shared cell line height:** Direct body cells in `VTable`, `VDataTable`, and `VDataTableServer` inherit the configured Sass `body-1` line-height token through the shared table stylesheet (currently 22px), replacing Vuetify's 1.5 multiplier. Explicit typography utilities on supporting content, chips, and buttons keep their own line heights. Responsive example code must include the same desktop identity slots, 8px cell padding, and wrapping mobile-card header used in the live preview; documentation-only forced layout controls are excluded from the reusable example.
- **Required table spacing:** Preserve the 20px horizontal cell padding, 12px vertical cell padding (`$table-column-padding: 12px 20px`), and 50px default row-height baseline from the shared Vuetify variables and master `_table.scss` so wrapped multi-line headers and cells never touch row borders. For existing cells that still wrap inner content in `py-2`, the shared table stylesheet reduces cell `padding-block` to `4px` (`&:has(> .py-2)`) to avoid double padding. Do not add extra `py-2` wrappers on new cells since vertical padding is now handled at the master cell level. Rows must grow for wrapped text, chips, and actions; the 50px baseline must not become a fixed/clipped content height. Keep content vertically centered. Do not shrink typography or spacing at mobile breakpoints to force columns to fit; use horizontal scrolling or the explicitly selected mobile-card presentation.
- **Mobile-card spacing:** Use the existing outlined `VCard`, 16px internal padding (`pa-4`), and 12px gaps (`gap-3`) between records. Use 8px separation (`mt-2`/`mb-2`) between content groups. Allow identity and status to wrap on narrow cards. Keep Vuetify button and chip typography and control sizing; do not shrink controls to achieve table density.
- **Table example separation:** Keep Simple table in the primary preview. Render the Session history responsive demo in a separate Responsive table section directly below, using `BaseComponentDoc`'s optional `examples` slot. Its layout selector, search, details dialog, and Preview/Code tabs are independent of the simple-table preview. Use a bordered frame, `v-tabs-bordered px-4`, 24px panel padding, and `CodeHighlight`; use distinct tab/panel IDs and accessible labels. Frozen-column variants follow both examples.
- **Override policy:** These rules are required for new and revised tables, including `VDataTableServer` and explicit `table-content` / `mobile-cards` slots. Do not add local font sizes, line heights, padding, or row heights that diverge from them without documenting the content need, affected scope, and exact exception in this specification. Existing documented exceptions (such as documentation API tables) remain scoped to their own use. Inspect shared variables and rendered styles before adding overrides. Do not use `!important` or structural `nth-child` rules to enforce per-page density. This specification does not imply that all legacy tables have already been migrated.
- **Colors:** Row borders use `grey-100`. Alternate rows or hover states use `grey-50` (`#FAFAFA` light, `#18181B` dark).
- **Responsive pattern:** Keep `VDataTable` for desktop and use `UiTableView`'s optional `mobileCards` mode with an explicit `mobile-cards` slot when mobile needs different content grouping or action hierarchy. Avoid `nth-child` and pseudo-element labels for structural transformations.
- **Table documentation preview:** `/components/table` uses Session history as its responsive example, based on the Microdemy DS pattern and existing local session fixtures. Responsive follows the existing 760px viewport breakpoint; Desktop table and Mobile card controls force a documentation-only preview at any viewport, with cards capped at 390px. Both layouts share search, records, semantic status chips, and a local details dialog. Reuse Poppins `text-body-1` primary titles, `text-body-2` supporting content, `text-caption` dates, 16px outlined-card padding, 12px gaps, and existing surface/border/radius/button tokens. No Microdemy brand tokens or backend integration are introduced. Forced presentation styles stay local to the documentation page; `UiTableView`'s public API remains unchanged.
