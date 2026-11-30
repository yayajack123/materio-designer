# Product management template

## Scope and decisions

Build the Product List & Review flow from Figma section `28855:185850` in Materio Designer. Use the existing app shell and add a Page & Template navigation entry. The user selected a horizontally scrollable table on mobile, local demo data, the Name/Price/On hand/Forecasted/Status/Action columns, combined thumbnail/name/SKU identity, Active/Inactive statuses, and name/SKU, category, status, discount, and empty-stock filters. Product details and editing use separate pages rather than modals. Rating & Reviews is a separate detail view, with local reply creation/editing/deletion.

## Files and reuse

- `composables/useProductManagementDemo.ts`: typed session state, products, variants, reviews and fixture metadata.
- `pages/page-template/product-management/index.vue`: UiSectionHeader, UiTableView with an explicit VDataTable slot, expandable variant rows, filtering and pagination.
- `pages/page-template/product-management/new.vue` and `[id]/index.vue`: dedicated product creation/edit pages.
- `components/product/ProductForm.vue`: shared create/edit form using VForm and Vuetify inputs; no new primitives or dependencies.
- `pages/page-template/product-management/[id]/reviews.vue`: rating/media filters, parent-owned pagination, product summary and reply dialogs.
- Local Figma images under `public/images/products`; preserve their product/review slots. Existing Remix icons and Vuetify controls replace design-tool chrome according to Materio component mapping.
- Navigation, design specification and architecture documentation.

## Data and interactions

Nuxt useState owns demo products and reviews for the application session; full reload restores fixtures. No backend calls. Filters apply to the complete dataset before table pagination. Search includes variant SKUs; parent product stock is the sum of its variant values. Discount/empty-stock filters include matches on variants. Parent status and each variant status remain separate. Variant disclosures are keyed by product ID and start closed while retaining their title cards, per the user's follow-up. Create/edit validates names, unique SKUs, nonnegative prices/stocks and discounted prices not exceeding original prices; variant products have one main variant. Delete product/reply requires a named confirmation. VSnackbar reports local changes. Missing product routes show a recovery action.

The supplied frame does not specify create/edit layouts. Those pages use the project's form patterns and the confirmed list data fields, rather than claiming a Figma form design exists. XLSX bulk create/sync/export remain visibly unavailable: there is no import schema or XLSX dependency. No new integration is implied.

## Tokens and layout

Follow-up corrections from Figma node `34897:56405`: variant accordions start closed and keep their title cards visible; no counter buttons in the identity cell. Use actual Vuetify expansion panels containing a nested VTable. Mirror the measured master-header widths, subtracting the 20px inset from the first/last columns, to keep data columns aligned. Master rows with variants have no bottom divider; the group divider follows the accordion. Use 12px top/16px bottom spacing, a 56px title, 12px card corners and 8px vertical content padding. Disable transitions for the data-table accordion. The user requested removal of the session/stock explanatory paragraph above the list; session-only behavior remains documented here and on edit/review screens.

Poppins `text-h4` page titles, `text-h5` section headings, `text-body-1` primary values, `font-weight-medium text-high-emphasis` identity, `text-body-2 text-medium-emphasis` SKU/secondary values. Shared 13px/24px headers, 15px/22px cells, 20px horizontal and 8px vertical padding for multiline cells. Reuse primary, secondary, success, warning, error, surface, background and grey-50 tokens. 24px main gutters, existing card radius, pill buttons. Product thumbnails retain 48px squares and review media 104px squares from Figma. Table min-width localizes horizontal scrolling; review columns stack on mobile. No new motion.

## Validation

Run ESLint and production build with repository Node version; invoke package scripts directly with Node if the pinned pnpm switch remains unavailable. Inspect product list, expanded/collapsed variants, filters/reset/sort/pagination, status, form validation/create/edit/delete, missing-record recovery, reviews/media filters and reply dialogs. Review desktop 1440px, tablet 768px and mobile 390px, light/dark, overflow, labels and keyboard dismissal. Record unavailable checks honestly.

## Observed validation

- Browser: 1440×900 light desktop and 390×844 light/dark mobile reviewed; 768×1024 table width checked. With the mobile sidebar closed, page width equals viewport width and the 1128px table scrolls inside its own wrapper.
- Confirmed name/variant-SKU search, discount/empty-stock filters/reset, status feedback, default collapsed headers, open/close behavior and removal of counter buttons. Direct master/variant cells have identical measured left edges and widths.
- Created a temporary product, checked required-field errors, rejected original price below selling price, saved an edit, cancelled deletion, then deleted that temporary record. No fixture records were removed.
- Added, edited and deleted a temporary review reply, checked media filtering, opened review media and dismissed with Escape. Product thumbnails, review photos and avatars render in their 48px/56px/104px/24px slots. A thumbnail/tooltip default-slot collision was found and corrected; review action uses an explicit VIcon.
- Full ESLint passed. Initial production build passed; final build after disclosure revisions is checked in the task handoff. Existing optional Vuetify SSR-style extraction warnings do not fail compilation.
- Not exhaustively checked: every category/status/rating combination, pagination across a large dataset, 200% zoom, screen-reader output, and all focus restoration cases. There is no request-backed loading/error state because the template uses synchronous local fixtures.
