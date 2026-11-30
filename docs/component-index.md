# Component Index (Quick Lookup)

Indeks 1 baris per komponen untuk AI dan developer. Kontrak lengkap (*Intent, Anatomy, Allowed Variants, When to Use, Anti-Patterns*) tersedia di [data/componentContracts.ts](../data/componentContracts.ts), [spec/ai-registry.json](../spec/ai-registry.json), dan halaman `/components/*`.

## Project UI Primitives (`components/ui/`)

| Komponen | Path | Kapan Dipakai | Anti-Pattern Utama |
| --- | --- | --- | --- |
| `UiTableView` | [UiTableView.vue](../components/ui/UiTableView.vue) | Semua halaman listing/tabel dengan filter, tabs, loading, pagination | Jangan pakai raw `VDataTable` langsung |
| `UiSectionHeader` | [UiSectionHeader.vue](../components/ui/UiSectionHeader.vue) | Header halaman/section dengan title, back button, dan `#actions` | Jangan bikin flex header manual berulang |
| `UiAutoComplete` | [UiAutoComplete.vue](../components/ui/UiAutoComplete.vue) | Autocomplete async/paginated dari API (`callback`) | Jangan pakai untuk list statis 3-5 item |
| `CodeHighlight` | [CodeHighlight.vue](../components/ui/CodeHighlight.vue) | Menampilkan snippet kode read-only dengan tombol copy | Jangan pakai untuk input kode editable |
| `TemplatePrompt` | [TemplatePrompt.vue](../components/ui/TemplatePrompt.vue) | Menampilkan prompt siap pakai pada halaman template demo | Hanya untuk halaman template/showcase |

## Core Vuetify & Template Components

| Komponen | Docs Route | Kapan Dipakai | Anti-Pattern Utama |
| --- | --- | --- | --- |
| `VBtn` / `IconBtn` | `/components/buttons` | Aksi utama (`primary`), sekunder (`outlined`), icon action (`IconBtn`) | Jangan pakai raw `<button>` atau 2 primary CTA sejajar |
| `VCard` | `/components/card` | Kontainer form, KPI, detail panel | Jangan nest elevated `VCard` di dalam elevated `VCard` |
| `VDialog` | `/components/dialog` | Konfirmasi hapus/discard & form ringkas (2-6 field) | Jangan pakai `window.confirm()` atau form kompleks |
| `VTextField` | `/components/text-field` | Input teks/angka/search (default `outlined`) | Jangan pakai raw `<input>` |
| `AppDateTimePicker` | `/components/date-picker` | Pemilihan tanggal, rentang tanggal, atau tanggal-waktu | Jangan pakai raw `<input type="date">` |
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
