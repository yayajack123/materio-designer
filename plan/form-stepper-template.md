# Form Stepper Template Implementation Plan

## 1. Goal and Scope

Translate Figma section `8685:28982` (**Manga Cafe — Web Admin / create coupon**) into a reusable **Form Stepper** template page under **Page & Template** (`/page-template/form-stepper`), adapting its layout and interactions to Materio Designer's design system (Poppins typography, semantic theme tokens, zero-elevation flat buttons, bordered 12px `surface` cards, and `UiSectionHeader` + `AppStepper` + `UiTableView` + `UiAttachment`).

All state, filtering, customer preview, cover image preview, and final submission run locally in session demo state — no backend API or real coupon creation is implied.

### Scope of Steps & Screens (from Figma `8685:28982`)

1. **Step 1 — Coupon Details (`2224:13465`)**
   - 8/4 desktop grid (stacked on mobile):
     - **Basic Information** card: `Coupon name`, `Coupon type`, `Available in store` (multi-select chips + `Select all store` checkbox), `Start date` & `Start time`, `End date` & `End time`, `Description`.
     - **Other Information** card: dynamic repeatable `Note` items with `Add Information Item` (`outlined`) and per-row delete `IconBtn`.
     - **Send Notification** card: `Active` `VSwitch` toggling notification `Title` and `Description`.
     - **Settings** card (right column): `Active` / `Inactive` `VSwitch`, `VDivider`, and `Coupon cover` 1:1 image upload via `UiAttachment` (JPG/PNG, max 500 KiB).
2. **Step 2 — Customer Details (`2224:13880` & `2257:14135`)**
   - Header bar with `Filtered customer` title and `Select All User` `VSwitch`.
   - **All User mode (Switch ON)**: displays `Total result` count badge, table header, and empty/info state row (`You selected all customers for this coupon`).
   - **Filtered mode (Switch OFF)**:
     - 8-control filter grid (`Search Cust. ID or Num`, `Gender`, `Age Range`, `Profession`, `Region`, `Member Rank`, `Last usage date & time`, `Users who set store as favorite` switch).
     - Action bar with `Total result` badge (`N Users`) + `Apply Filter` (`tonal`) + `Reset Filter` (`text`).
     - Customer table (`Name` with avatar + Member ID, `Gender & age`, `Member ID`, `Profession`, `Region`) with pagination.
3. **Step 3 — Summary (`2224:15515`) & Selected Users Modal (`2257:13446`)**
   - 8/4 desktop grid:
     - **Filtered customer on this coupon** card: preview of matched users + `See All Users (N Users)` button opening `VDialog` (`Filtered customer on this coupon` list + `Close`).
     - **Basic Information**, **Other Information**, and **Notification** read-only summary cards following the `crud-page/[id]` / `detail-page` detail-row layout.
     - **Settings** summary card (right column): `Status` chip, `Created at`, `VDivider`, and `Coupon cover` preview (or `Not available`).

---

## 2. Files to Create / Change

- **Create** `pages/page-template/form-stepper.vue` — main 3-step Form Stepper template page.
- **Create** `data/formStepperCustomers.ts` — local demo dataset of customers (avatar initials, name, member ID, gender, age, profession, region, member rank, last usage date, favorite-store flag) + store/filter options.
- **Update** `navigation/vertical/index.ts` — add `Form Stepper` under `Page & Template` (automatically propagates to horizontal nav, sidebar, and `/landing` directory).
- **Update** `data/templatePrompts.ts` — add `formStepper` prompt entry for `<TemplatePrompt template="formStepper" />`.
- **Update** `spec/design.md` — document `/page-template/form-stepper` tokens, layout, and selected mobile table presentation.

---

## 3. Reusable Components & Patterns

- `UiSectionHeader`: top header (`title="Add Coupon"`, `title-class="text-h4"`, `description="Complete the form below to save this coupon data."`, flat secondary back `IconBtn` to `/page-template/form`, horizontal `#actions` with `TemplatePrompt`, `Discard` / `Previous` (`outlined`), and single primary CTA `Next` / `Finish & Create Coupon`).
- `AppStepper`: horizontal 3-step indicator (`01 Coupon Details`, `02 Customer Details`, `03 Summary`) inside a bordered 12px `VCard`.
- `UiAttachment`: 1:1 single image cover picker (JPEG/PNG, max 500 KiB).
- `AppDateTimePicker`: date/time fields in Step 1 and `Last usage date & time` filter in Step 2.
- `UiTableView`: Step 2 customer table (with `VDataTable` on desktop and user-selected mobile mode).
- `VDialog`: Discard confirmation dialog + `Filtered customer on this coupon` full list modal (`max-width="480"`).
- `VSnackbar`: local feedback for validation errors, filter reset, and demo coupon creation.

---

## 4. Data Flow, State & Interactions

- Reactive form state (`couponForm`) persists across Steps 1, 2, and 3.
- Advancing Step 1 → Step 2 validates required fields (`Coupon name`, `Coupon type`, at least 1 store, valid date range where `End date >= Start date`, and notification `Title`/`Description` when notification is active).
- Step 2 filter inputs use draft filter state applied on **Apply Filter** (and cleared on **Reset Filter**), updating `Total result` and pagination (`page = 1` on filter change).
- **Discard** opens a confirmation `VDialog` when the form is dirty and resets to initial demo defaults.
- **Finish & Create Coupon** on Step 3 shows a success `VSnackbar` and resets/offers creating another demo coupon.
- Full 5-State Matrix: loading state simulation on Apply Filter, empty state when 0 customers match filters, validation error alerts/messages, long-text edge cases, and light/dark + reduced-motion accessibility.

---

## 5. Token Mapping (`spec/design.md`)

- **Typography**: Poppins (`text-h4` page title, `text-h5` card titles, `text-body-1` labels/values, `text-body-2 text-medium-emphasis` supporting metadata).
- **Colors**: Semantic `primary`, `secondary`, `surface`, `background`, `on-surface`, `success`, `warning`, `error` — zero hardcoded hex colors.
- **Surfaces & Spacing**: Bordered `VCard` (`variant="outlined"`, `elevation="0"`, `border-radius: 12px`, `pa-6`), `24px` `VRow` gutters, `32px` `primary` tonal icon tiles for card headers, `20px` horizontal / `8px` vertical table cell padding.
- **Buttons**: Zero elevation; header `#actions` strictly horizontal with max 1 `primary` CTA + `outlined` / `text` secondary buttons.

---

## 6. Decisions Confirmed

### Responsive Presentation for Step 2 Customer Table

- **Selected by user:** **Scrollable table** (keep standard `VDataTable` with horizontal scroll on narrow viewports, 20px horizontal / 8px vertical cell padding).

---

## 7. Validation Plan

- Run `pnpm verify` (`pnpm lint:check && pnpm docs:manifest && pnpm lint:design -- --changed`).
- Verify Step 1 validation, `Select all store`, repeatable notes, notification switch, `UiAttachment` cover preview, Step 2 `Select All User` vs filtered table + pagination, Step 3 summary + `See All Users` modal, and Discard / Finish flows.
- Verify light/dark theme contrast, responsive desktop/mobile layout, and `prefers-reduced-motion`.
