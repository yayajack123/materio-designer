# Implementation Plan: Pemisahan Mode Real App & UI Showcase

## 1. Goal & Scope
Memisahkan mode **Real App** (fitur/halaman bisnis project baru) dan **UI Showcase / Design System** (Foundation, Component, Page & Template, `/landing`, `/create`, `/themes`, serta legacy domain routes) di `materio-designer` agar siap dipakai sebagai base template:

- Menambahkan **Mode Switcher Dropdown** di top navbar (menggantikan tombol `Create` hardcoded) untuk berpindah antara `Real App` dan `UI Showcase / Design System`.
- Memisahkan konfigurasi menu navigasi menjadi `appNavItems` (Real App) dan `kitNavItems` (UI Showcase).
- Menampilkan dropdown & route showcase hanya pada `development`, `staging`, dan `preview` (`showKit === true`), dan menghapus route showcase + legacy domain routes dari build saat `APP_ENV=production` (`showKit === false`).

> **Catatan Scope:** Pendekatan ini memakai **Env Flag + Dual Navigation + `pages:extend` Route Filtering**. Tidak memindahkan folder fisik ke `layers/` pada tahap ini, sehingga struktur import existing tetap utuh.

## 2. Keputusan Terkonfirmasi
1. **Root entry (`/` di `pages/index.vue`):** Tetap diarahkan ke `/landing` secara default. Developer project baru akan mengubah `pages/index.vue` secara manual saat siap push ke production. *(Catatan: saat `APP_ENV=production` aktif dan `/landing` di-exclude, pastikan developer sudah mengganti redirect di `pages/index.vue` ke halaman utama aplikasi seperti `/workspace` atau `/login`).*
2. **Route domain lama:** Seluruh legacy domain routes di `pages/` ikut di-exclude saat `showKit === false` (`APP_ENV=production`).

## 3. Files & Code Areas to Change

| Area | File | Perubahan |
| --- | --- | --- |
| Env helper & config | `nuxt.config.ts` | Tambah helper `shouldEnableKit(process.env)` (mengikuti pola `shouldEnableDsInspector` di `plugins/ds-inspector/vite-ds-meta.ts`), ekspos `runtimeConfig.public.showKit`, dan tambah hook `pages:extend` untuk menghapus route kit + legacy domain routes saat `showKit === false`. |
| Navigation | `navigation/vertical/index.ts` | Pisahkan `mainNavItems` menjadi `appNavItems` (menu real app, misal `Dashboard` → `workspace`) dan `kitNavItems` (`Foundation`, `Component`, `Page & Template`). Tetap export `mainNavItems` jika masih dipakai halaman `/landing` untuk directory. |
| Horizontal nav | `navigation/horizontal/index.ts` | Re-export `appNavItems`, `kitNavItems`, dan `mainNavItems` agar sinkron dengan vertical nav. |
| Switcher component | `layouts/components/NavbarKitSwitcher.vue` *(baru)* | Dropdown `VMenu` + `VBtn` (`size="small"`, `variant="tonal"`, `color="primary"`) di desktop dan `IconBtn` di mobile untuk switch antara `Real App`, `UI Showcase`, `Design Studio`, dan `Kit Overview`. |
| Admin layouts | `layouts/components/DefaultLayoutWithVerticalNav.vue`, `layouts/components/DefaultLayoutWithHorizontalNav.vue` | Render `NavbarKitSwitcher` dengan `v-if="showKit"` (menggantikan tombol `Create` saat ini), dan bind `:nav-items` dinamis (`kitNavItems` vs `appNavItems`) berdasarkan route aktif. |
| Dokumentasi | `spec/design.md`, `docs/architecture.md` | Dokumentasikan pemisahan `appNavItems`/`kitNavItems`, `NavbarKitSwitcher`, dan env flag `showKit` / `NUXT_PUBLIC_SHOW_KIT`. |

## 4. Reusable Components & Patterns
- **Dropdown & Trigger:** Reuse `VMenu`, `VList`, `VListItem`, `VBtn` (`size="small"`, `variant="tonal"`, `color="primary"`, flat `elevation: 0`) dan `IconBtn` (`d-sm-none`), konsisten dengan kontrol navbar yang sudah ada di `DefaultLayoutWithVerticalNav.vue`.
- **Environment Detection:** Reuse pola `shouldEnableDsInspector` (`plugins/ds-inspector/vite-ds-meta.ts`):
  - `NUXT_PUBLIC_SHOW_KIT=true|false` (override eksplisit).
  - `APP_ENV` dalam `['development', 'dev', 'staging', 'preview']` → `true`.
  - `APP_ENV === 'production'` → `false`.
  - Fallback: `NODE_ENV !== 'production'`.
- **Icons:** Gunakan Remix icons (`ri-*`) yang sudah ter-bundle di `plugins/iconify/icons.css` (`ri-apps-line`, `ri-palette-line`, `ri-equalizer-2-line`, `ri-layout-grid-line`, `ri-arrow-down-s-line`).

## 5. Data Flow, State & Interactions
1. **Deteksi Mode Aktif (`isKitMode`):**
   - Computed dari `route.path`:
     - Jika path diawali `/design-system`, `/components`, atau `/page-template` → `isKitMode = true` → sidebar menampilkan `kitNavItems`.
     - Selain itu (`/workspace`, `/account-settings`, dan halaman fitur baru) → `isKitMode = false` → sidebar menampilkan `appNavItems`.
2. **Interaksi `NavbarKitSwitcher`:**
   - Hanya di-render ketika `useRuntimeConfig().public.showKit === true`.
   - Menu dropdown berisi:
     - **Real App** → `/workspace`
     - **UI Showcase** → `/design-system/typography`
     - **Design Studio** → `/create`
     - **Kit Overview** → `/landing`
   - Item aktif ditandai secara visual (`active` state / check icon) dan `aria-current`.
3. **Production Route Exclusion (`pages:extend`):**
   - Saat `showKit === false`, filter out route dari daftar berikut:
     - **Kit & Showcase:** `/design-system` (dan child), `/components` (dan child), `/page-template` (dan child), `/create`, `/themes`, `/landing`.
     - **Legacy domain routes:** `/account`, `/assessments`, `/attendance`, `/attendance-detail`, `/classes`, `/course`, `/daily-journal` (dan child), `/dashboard-teacher`, `/event`, `/marketing` (dan child), `/meeting-journal` (dan child), `/my-attendance`, `/permission`, `/reports`, `/role`, `/schedule`, `/student-detail`, `/student-meeting-journal`, `/student-session-detail`, `/student-session-history`, `/students`, `/user`, `/user-variant-2`.
   - **Route yang tetap dipertahankan di production:** `/`, `/workspace`, `/login`, `/account-settings`, serta halaman baru yang dibuat di project.

## 6. Token Mapping (`spec/design.md`)
- **Buttons:** Zero elevation di semua state (`default`, `hover`, `focus`, `active`), `variant="tonal"`, `color="primary"`, `size="small"`.
- **Menu & List:** Default Vuetify `surface`, `on-surface`, spacing grid 4px, tanpa custom shadow/token baru.
- **Accessibility:** `aria-label` jelas pada trigger `IconBtn` mobile, `aria-hidden="true"` pada icon dekoratif, keyboard navigation standar `VMenu`, dan kontras aman di light & dark theme.

## 7. Risks & Dependencies
- **Typed Pages (`experimental.typedPages: true`):** Menghapus route di `pages:extend` saat `APP_ENV=production` harus dipastikan tidak memicu error referensi route name di `kitNavItems` (karena `kitNavItems` hanya dipakai saat `showKit` aktif, atau gunakan string path / type-safe guard).
- **Root `/` saat production:** Karena `pages/index.vue` tetap mengarah ke `/landing` secara default, project baru wajib mengganti `pages/index.vue` sebelum deploy production agar `/` tidak menuju route yang di-exclude.

## 8. Validation Plan
1. Jalankan `pnpm lint:check` dan `pnpm build` dengan dua kondisi:
   - Default (`APP_ENV=development` / unset): pastikan tidak ada error lint/type/build, dropdown switcher tampil di navbar, switch `Real App` ↔ `UI Showcase` mengubah menu sidebar & route dengan benar, light/dark theme dan tampilan mobile berfungsi.
   - Production (`APP_ENV=production pnpm build`): pastikan build sukses tanpa error `typedPages`, dropdown switcher tidak muncul, dan route showcase + legacy domain tidak terdaftar di output route.
