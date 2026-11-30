# Design System Cheatsheet (AI Fast-Start)

Ringkasan cepat untuk AI saat membangun atau merevisi halaman admin. Rujukan lengkap tetap berada di [spec/design.md](design.md) dan kontrak komponen di [spec/ai-registry.json](ai-registry.json) / [data/componentContracts.ts](../data/componentContracts.ts).

---

## 1. Semantic Tokens & Typography (Quick Rules)

* **Colors:** Selalu gunakan semantic color Vuetify (`primary`, `secondary`, `success`, `warning`, `error`, `info`, `surface`, `background`, `on-surface`). **Dilarang** hardcoded hex (`#...`) di `pages/` atau `components/`. Detail nilai ada di [spec/tokens.json](tokens.json).
* **Typography:**
  * Page header (top-level form/dashboard): `text-h4`
  * Section / detail header: `text-h5`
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
| **Create / Edit Form** | [form.vue](../pages/page-template/form.vue) | `UiSectionHeader` (`title-class="text-h4"`, `#actions` Discard `variant="outlined"` + Save `color="primary" prepend-icon="ri-check-line"`) + `VForm` (`:validate-on="submitted ? 'input' : 'submit'"`) + discard `VDialog` + `VSnackbar`. |
| **Detail View** | [detail-page.vue](../pages/page-template/detail-page.vue) | Back `IconBtn` (`variant="outlined" color="primary"`) + `VAvatar` + `h1.text-h5` + URL-synced `VTabs` (`route.query.tab`) + graceful fallback (`not available`) untuk field kosong. |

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
