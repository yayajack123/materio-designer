# Component Index (Quick Lookup)

Indeks 1 baris per komponen untuk AI dan developer. Kontrak lengkap (*Intent, Anatomy, Allowed Variants, When to Use, Anti-Patterns*) tersedia di [data/componentContracts.ts](../data/componentContracts.ts), [spec/ai-registry.json](../spec/ai-registry.json), dan halaman `/components/*`.

## Project UI Primitives (`components/ui/`)

| Komponen | Path | Kapan Dipakai | Anti-Pattern Utama |
| --- | --- | --- | --- |
| `UiStatCard` | [UiStatCard.vue](../components/ui/UiStatCard.vue) | Total dashboard, status count, ringkasan periode; varian `status`, `period`, `summary` | Formatting dan data dimiliki parent; bukan wrapper grafik atau tombol |
| `UiTableView` | [UiTableView.vue](../components/ui/UiTableView.vue) | Semua halaman listing/tabel dengan filter, tabs, loading, pagination | Jangan pakai raw `VDataTable` langsung |
| `UiSectionHeader` | [UiSectionHeader.vue](../components/ui/UiSectionHeader.vue) | Header halaman listing/form/detail dengan back button konsisten (`IconBtn` flat `secondary`), `#prepend`/`#default`, dan `#actions` horizontal (maks. 1 primary CTA, sisanya `outlined`/`text`). Docs: `/components/section-header` | Jangan bikin `<header>` flex manual, back button `outlined`, atau 2 primary CTA |
| `UiAutoComplete` | [UiAutoComplete.vue](../components/ui/UiAutoComplete.vue) | Autocomplete async/paginated dari API (`callback`) | Jangan pakai untuk list statis 3-5 item |
| `UiAttachment` | [UiAttachment.vue](../components/ui/UiAttachment.vue) | Pilih image/document, preview, validasi dan hapus; single/multiple | Pemilihan lokal bukan upload server; parent memiliki persistensi |
| `UiAvatarGroup` | [UiAvatarGroup.vue](../components/ui/UiAvatarGroup.vue) | Tumpukan avatar dengan batas `max` dan indikator `+N`. Docs: `/components/avatar` | Tampilkan daftar lengkap jika setiap nama perlu terlihat |
| `UiBubble` | [UiBubble.vue](../components/ui/UiBubble.vue) | Pesan percakapan, kutipan, dan reaksi. Docs: `/components/bubble` | Pengirim, waktu, dan aksi pesan dikelola oleh percakapan |
| `CodeHighlight` | [CodeHighlight.vue](../components/ui/CodeHighlight.vue) | Menampilkan snippet kode read-only dengan tombol copy | Jangan pakai untuk input kode editable |
| `TemplatePrompt` | [TemplatePrompt.vue](../components/ui/TemplatePrompt.vue) | Menampilkan prompt siap pakai pada halaman template demo | Hanya untuk halaman template/showcase |

## Core Vuetify & Template Components

Chat decision editor: [DecisionBoard](../components/chat-decision/DecisionBoard.vue) renders the selected question path, message/action menus and terminal nodes; [DecisionFormDialog](../components/chat-decision/DecisionFormDialog.vue) edits topic names, messages and button types. [useChatDecisionDemo](../composables/useChatDecisionDemo.ts) owns session state. Reference: `/page-template/chat-content` under Booking Management.

`TiptapEditor`: [source](../@core/components/TiptapEditor.vue), docs `/components/rich-text-editor`. HTML `v-model`, label/placeholder, formatting, readonly/disabled, errors, blur and exposed focus. Wrap in ClientOnly; parent owns validation and persistence. This is Tiptap, not CKEditor.

| Komponen | Docs Route | Kapan Dipakai | Anti-Pattern Utama |
| --- | --- | --- | --- |
| `VerticalNavLayout` / `VerticalNav` | [`/components/sidebar`](../pages/components/sidebar.vue) | Shell navigasi vertikal dengan heading, grup, link, dan overlay mobile | Gunakan shell yang sama untuk menyediakan trigger mobile dan konten halaman. |
| `VSkeletonLoader` | [`/components/skeleton`](../pages/components/skeleton.vue) | Placeholder yang mengikuti bentuk avatar, card, teks, form, atau tabel saat loading | Jangan gunakan skeleton untuk state kosong atau error. Untuk halaman listing, gunakan prop `loading` pada `UiTableView`. |
| `VBtn` / `IconBtn` | `/components/buttons` | Aksi utama (`primary`), sekunder (`outlined`), icon action (`IconBtn`) | Jangan pakai raw `<button>` atau 2 primary CTA sejajar |
| `VBtnGroup` | `/components/button-group` | Kelompok aksi independen seperti Undo dan Redo | Gunakan `VBtnToggle` bila ada pilihan aktif |
| `VBtnToggle` | `/components/button-toggle` | Pilihan tunggal atau jamak dengan `v-model` | Hubungkan `aria-pressed` ke pilihan aktif |
| `VCard` | `/components/card` | Kontainer form, KPI, detail panel | Jangan nest elevated `VCard` di dalam elevated `VCard` |
| `VDialog` | `/components/dialog` | Konfirmasi hapus/discard & form ringkas (1–5 field) | Jangan pakai `window.confirm()` atau form > 5 field |
| `VNavigationDrawer` / `AppDrawerHeaderSection` | `/components/drawer` | Form Drawer pengganti modal (6–15 field / 2–3 section) tanpa pindah halaman | Jangan biarkan header/footer ikut scroll; wajib `temporary location="right"` & `max-inline-size: 100vw` |
| `VTextField` | `/components/text-field` | Input teks/angka/search (default `outlined`) | Jangan pakai raw `<input>` |
| `AppDateTimePicker` | `/components/date-picker` | Pemilihan tanggal, bulan, tahun, rentang tanggal, atau tanggal-waktu | Jangan pakai raw `<input type="date">` |
| `VSelect` | `/components/select` | Pilihan tetap `<= 15` item atau filter status | Jangan pakai untuk pencarian async besar |
| `VTabs` / `VWindow` | `/components/tabs` | Sub-view dalam satu halaman (sync `route.query.tab` di detail) | Jangan pakai untuk wizard linear (`AppStepper`) |
| `VSnackbar` | `/components/snackbar` | Feedback singkat hasil aksi (`success` / `error`) | Jangan pakai untuk error validasi field |
| `VAlert` | `/components/alert` | Banner error/peringatan persisten dengan opsi retry | Jangan tumpuk > 2 alert berurutan |
| `VChip` | `/components/chips` | Badge status tabel (`tonal`) atau filter aktif | Jangan pakai sebagai tombol submit utama |
| `VAvatar` | `/components/avatar` | Foto atau inisial 2 huruf (`avatarText`) | Jangan lupa fallback inisial bila gambar kosong |
| `VExpansionPanels` | `/components/accordion` | Pengungkapan detail sekunder / grup mobile | Jangan sembunyikan field wajib di dalam panel tertutup |
| `VCheckbox` / `VRadioGroup` / `VSwitch` | `/components/checkbox` | Multi-pilih (`Checkbox`), eksklusif (`Radio`), toggle (`Switch`) | Jangan tukar fungsi ketiganya |
| `AppStepper` | `/components/stepper` | Alur multi-langkah sekuensial | Jangan pakai untuk tab non-linear |
| `VueApexCharts` | `/components/chart` | Grafik analitik dalam `ClientOnly` / `.client.vue` | Jangan render tanpa `ClientOnly` di SSR |
