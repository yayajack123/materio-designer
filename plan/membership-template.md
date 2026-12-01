# Membership template plan

## Goal and scope

Implement the Membership list and detail flow from the Inwan Store Figma Member section (`34942:42964`, 13 frames + 3 confirmation dialogs) inside Materio Designer, replacing the removed `Page & Template > Class List` template (`pages/page-template/class-list.vue`). Preserve Materio's shell, Poppins typography, semantic colors, and shared components; do not import Inwan branding, sidebar, topbar balance, or chat chrome.

## Implementation

- Removed `pages/page-template/class-list.vue` and `plan/class-list-template.md`, and updated `navigation/vertical/index.ts`, `data/templatePrompts.ts`, `data/componentContracts.ts`, `docs/architecture.md`, `docs/components.md`, and `spec/design.md`. Legacy `pages/classes.vue` remains untouched.
- `utils/membershipTemplate.ts` defines TypeScript models, demo fixtures (13 members across Customer/Reseller/Distributor and iOS/Android), KPI derivation, and formatting helpers.
- `composables/useMembershipTemplateDemo.ts` owns session-only mutations via Nuxt `useState`.
- `pages/page-template/membership/index.vue` renders `UiSectionHeader`, three reactive role KPI cards (`Customer`, `Reseller`, `Distributor` with `iOS`/`Android` splits), and `UiTableView` with search, Type, Platform, and Status filters.
- `pages/page-template/membership/[id].vue` renders `UiSectionHeader` with identity `#prepend`/`#default`, URL-synced `VTabs` (`details`, `point-history`, `saved-address`, `history-referral`), unknown-ID recovery, and `VSnackbar` feedback.
- Modular tab and dialog components live under `components/membership/`: `MemberDetailsTab.vue`, `MemberPointHistoryTab.vue`, `MemberSavedAddressTab.vue`, `MemberReferralHistoryTab.vue`, and `MemberActionDialogs.vue`.
- Downloaded Figma address sample photo to `public/images/membership/address-photo.png` with attribution in `public/images/membership/SOURCES.md`.

## Confirmed decisions

- **Mobile table layout:** Scrollable table (horizontal scroll below `760px`) for all three tables (`Member List`, `Point History`, `History Referral`).
- **Status confirmation & copy:** Added a `Deactivate / Activate member?` confirmation dialog and normalized Figma copy typos (`Change Password`, `Referral Code`, `Declined`).

## Validation

- Run `pnpm verify` (`pnpm lint:check && pnpm docs:manifest && pnpm lint:design -- --changed`) and `pnpm build`.
- Browser review across desktop (`1440px`), mobile (`375px`), light and dark themes, verifying KPI sync, filters, all 4 tabs, all modals/confirmations, address photo lightbox, and unknown ID fallback.
