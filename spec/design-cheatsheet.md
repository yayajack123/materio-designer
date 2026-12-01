# Design System Cheatsheet (AI Fast-Start)

Ringkasan cepat untuk AI saat membangun atau merevisi halaman admin. Rujukan lengkap tetap berada di [spec/design.md](design.md) dan kontrak komponen di [spec/ai-registry.json](ai-registry.json) / [data/componentContracts.ts](../data/componentContracts.ts).

---

## 1. Semantic Tokens & Typography (Quick Rules)

* **Colors:** Selalu gunakan semantic color Vuetify (`primary`, `secondary`, `success`, `warning`, `error`, `info`, `surface`, `background`, `on-surface`). **Dilarang** hardcoded hex (`#...`) di `pages/` atau `components/`. Detail nilai ada di [spec/tokens.json](tokens.json).
* **Typography:**
  * Page header (listing, form, detail, dashboard): `text-h4` (default `UiSectionHeader`)
  * Nested section / card group heading: `text-h5`
  * Card / dialog title: `text-h6` atau `text-subtitle-1`
  * Body & table primary text: `text-body-1` / `text-body-2`
  * Supporting / secondary metadata: `text-body-2 text-medium-emphasis` atau `text-caption text-medium-emphasis`
  * Angka statistik / harga / ID: tambahkan `tabular-nums` bila sejajar kolom.
* **Spacing & Surfaces:**
  * Default skin memakai `Skins.Bordered` (`VCard` clean surface + border).
  * Jarak `UiSectionHeader` ke konten utama: `mb-5` atau `mb-6`.
  * Grid gutter standar: `VRow` default (`24px` desktop); gunakan `dense` hanya untuk filter bar atau form padat.
  * **Dilarang** menumpuk elevated `VCard` di dalam elevated `VCard`; gunakan `variant="outlined"` / `flat` atau `VDivider`.

---

## 2. Client-Proven Page Patterns (`pages/page-template/`)

| Kebutuhan Halaman | Golden Reference | Komposisi & Kontrak Wajib |
| --- | --- | --- |
| **Listing / CRUD** | [crud-page/index.vue](../pages/page-template/crud-page/index.vue), [order.vue](../pages/page-template/order.vue) | `UiSectionHeader` + `UiTableView` (`tabs`, `loading`, `#filters`, `#actions`) + `VDialog` delete confirmation + `VSnackbar` feedback. Konfirmasi mode mobile: `mobileCards` (`#mobile-cards`) vs horizontal scroll. |
| **Form Drawer (Modal Alternative)** | [VariantAdvancedDrawer.vue](../components/product/VariantAdvancedDrawer.vue), [drawer.vue](../pages/components/drawer.vue) | `VNavigationDrawer` (`temporary location="right" :width="480"`) untuk form 6–15 field / 2–3 section tanpa pindah halaman: sticky header (`AppDrawerHeaderSection`) + scrollable `VForm` + sticky footer (`outlined` Cancel + `primary` Save) + `max-inline-size: 100vw`. |
| **Create / Edit Form** | [form.vue](../pages/page-template/form.vue) | `UiSectionHeader` (`title-class="text-h4"`, `#actions` Discard `variant="outlined"` + Save `color="primary" prepend-icon="ri-check-line"`) + `VForm` (`:validate-on="submitted ? 'input' : 'submit'"`) + discard `VDialog` + `VSnackbar`. |
| **Detail View** | [detail-page.vue](../pages/page-template/detail-page.vue), [crud-page/[id].vue](../pages/page-template/crud-page/%5Bid%5D.vue), [product-management/[id]/index.vue](../pages/page-template/product-management/%5Bid%5D/index.vue) | `UiSectionHeader` (standard flat `secondary` back `IconBtn`, optional `#prepend` `VAvatar` / `#default` custom identity, horizontal `#actions` dengan maks. 1 Primary CTA + `outlined`/`text` untuk aksi lain) + URL-synced `VTabs` (`route.query.tab`) + graceful fallback (`Not available`) untuk field kosong. Docs: `/components/section-header`. |

---

## 3. Mandatory 5-State Matrix (Setiap Halaman/Widget Baru)

1. **Loading:** Gunakan `loading` prop pada `UiTableView` atau `VSkeletonLoader` pada card/detail.
2. **Empty:** Tampilkan state kosong yang jelas (icon + judul 1 baris + subteks + maksimal 1 CTA).
3. **Error:** Tampilkan `VAlert` (`type="error" variant="tonal"`) dengan aksi *Retry* untuk kegagalan load, dan `VSnackbar` (`color="error"`) untuk kegagalan mutasi.
4. **Edge Cases:** Tangani teks panjang (`text-truncate` / wrap aman), `0` item, missing fields (`Not available`), dan viewport mobile (`375px`).
5. **A11y & Motion:** Visible focus ring, `aria-label` pada `IconBtn`, kontras light & dark mode, dan `prefers-reduced-motion` untuk semua animasi.

---

## 4. Top Anti-Patterns (Do NOT)

* ❌ Raw `VDataTable` langsung untuk halaman listing ketika `UiTableView` cocok.
* ❌ Raw `<button>` atau `<input>` HTML sebagai pengganti `VBtn` / `VTextField`.
* ❌ `window.confirm()` / `window.alert()` (wajib `VDialog` / `VSnackbar`).
* ❌ `transition: all`, `scale(0)`, atau `ease-in` untuk animasi UI.
* ❌ Hardcoded hex colors (`#...`) di komponen halaman.
