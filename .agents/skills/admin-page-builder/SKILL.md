---
name: admin-page-builder
description: Build Nuxt 3 + Vuetify + TypeScript admin pages (CRUD, form, detail, dashboard) without Figma using materio-designer's Golden Templates, component contracts, and 5-State Matrix.
---

# Admin Page Builder

Gunakan skill ini saat membuat halaman admin baru (form, detail, dashboard, atau CRUD) di `materio-designer` tanpa desain Figma.

## 1. Baca Rujukan Cepat Terlebih Dahulu
1. [AGENTS.md](../../../AGENTS.md)
2. [spec/design-cheatsheet.md](../../../spec/design-cheatsheet.md) — token ringkas, komposisi, dan 5-State Matrix
3. [spec/ai-registry.json](../../../spec/ai-registry.json) — kontrak komponen terstruktur (`importPath`, `anatomy`, `whenToUse`, `whenNotToUse`)
4. [docs/component-index.md](../../../docs/component-index.md) — lookup cepat komponen proyek

## 2. Pilih Golden Template yang Paling Dekat
- **Listing / CRUD:** `pages/page-template/crud-page/index.vue` atau `pages/page-template/order.vue` (wajib `UiSectionHeader` + `UiTableView`; konfirmasi `mobileCards` vs horizontal scroll).
- **Create / Edit Form:** `pages/page-template/form.vue` (`UiSectionHeader` `text-h4` + `#actions` Discard `outlined` & Save `primary` + `VForm` `:validate-on="submitted ? 'input' : 'submit'"` + discard `VDialog` + `VSnackbar`).
- **Detail View:** `pages/page-template/detail-page.vue` (Back `IconBtn` `outlined` `primary` + `VAvatar` + `h1.text-h5` + URL-synced `VTabs` + fallback `not available`).
- **Dashboard:** `pages/page-template/digital-dashboard.vue` (`VRow` KPI cards + `VueApexCharts.client.vue` dalam `ClientOnly`).

## 3. Wajib Terapkan 5-State Matrix
1. **Loading:** `loading` prop di `UiTableView` atau `VSkeletonLoader`.
2. **Empty:** Icon + judul 1 baris + subteks + maksimal 1 CTA.
3. **Error:** `VAlert` (`type="error" variant="tonal"`) + aksi Retry untuk fetch gagal; `VSnackbar` untuk mutasi gagal.
4. **Edge Cases:** `text-truncate` untuk teks panjang, `tabular-nums` untuk angka sejajar, fallback untuk field kosong, responsif 375px.
5. **A11y & Theme:** `aria-label` pada `IconBtn`, kontras light/dark mode, dan `prefers-reduced-motion`.

## 4. Validasi Sebelum Selesai
- Jalankan `pnpm lint:design -- --changed` untuk cek pelanggaran kontrak desain.
- Jalankan `pnpm verify` (`pnpm lint:check && pnpm typecheck`).
