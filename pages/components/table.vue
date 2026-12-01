<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import CodeHighlight from '@/components/ui/CodeHighlight.vue'
import { historiesForSession, historyBook, meetingsForHistory } from '@/data/studentHistory'
definePageMeta({ sidebarRoute: 'components-table' })
useHead({ title: 'Table' })
const search = ref('')
const itemsPerPageOptions = [3, 5, 10] as const
const previewItemsPerPage = ref<typeof itemsPerPageOptions[number]>(5)
const previewLoading = ref(false)
const previewEmpty = ref(false)
const previewShowSearch = ref(true)

const previewDirty = computed(() =>
  previewItemsPerPage.value !== 5
  || previewLoading.value
  || previewEmpty.value
  || !previewShowSearch.value
  || search.value !== '',
)

const resetPreview = () => {
  search.value = ''
  previewItemsPerPage.value = 5
  previewLoading.value = false
  previewEmpty.value = false
  previewShowSearch.value = true
}
const historyPresentation = ref('responsive')
const responsiveExampleTab = ref('preview')
const historySearch = ref('')
const historyPresentationOptions = [
  { title: 'Responsive', value: 'responsive' },
  { title: 'Desktop table', value: 'desktop' },
  { title: 'Mobile card', value: 'cards' },
]
const sessionHeaders = [
  { title: 'Book', key: 'book' },
  { title: 'Total', key: 'total' },
  { title: 'Type', key: 'type' },
  { title: 'Finished date', key: 'finishedAt' },
  { title: 'Status', key: 'status' },
  { title: 'Action', key: 'action', sortable: false },
]
const sessionRows = historiesForSession('1', 'session-1').map(history => ({
  id: history.id,
  book: historyBook(history)?.title || 'Book unavailable',
  course: history.course,
  total: meetingsForHistory(history).length,
  type: history.type,
  finishedAt: history.finishedAt ? new Intl.DateTimeFormat('en-US', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta',
  }).format(new Date(history.finishedAt)) : '—',
  status: history.status,
}))
const visibleSessionRows = computed(() => sessionRows.filter(row =>
  `${row.book} ${row.course} ${row.status}`.toLowerCase().includes((historySearch.value || '').trim().toLowerCase()),
))
const sessionStatusColor = (status: string) => status === 'Completed' ? 'success' : status === 'Ongoing' ? 'primary' : 'secondary'
const selectedSession = ref<(typeof sessionRows)[number] | null>(null)
const sessionDetailsOpen = ref(false)
const openSessionDetails = (row: (typeof sessionRows)[number]) => {
  selectedSession.value = row
  sessionDetailsOpen.value = true
}
const freezeColumn = ref<'none' | 'first' | 'last' | 'both'>('first')
const freezeOptions = [{ title: 'No frozen column', value: 'none' }, { title: 'Freeze first column', value: 'first' }, { title: 'Freeze last column', value: 'last' }, { title: 'Freeze first and last columns', value: 'both' }]
const wideHeaders = [
  { title: 'Name', key: 'name', width: 220 },
  { title: 'Category', key: 'category', width: 220 },
  { title: 'Description', key: 'description', width: 460 },
  { title: 'File name', key: 'fileName', width: 300 },
  { title: 'Review stage', key: 'reviewStage', width: 220 },
  { title: 'Version', key: 'version', width: 160 },
  { title: 'Actions', key: 'actions', width: 180, sortable: false },
]
const headers = [{ title: 'Name', key: 'name' }, { title: 'Category', key: 'category' }, { title: 'Status', key: 'status' }]
const items = [
  { name: 'Design guide', summary: 'Typography, colors, and component guidelines.', category: 'Design', status: 'Ready' },
  { name: 'Research notes', summary: 'Interview findings and usability observations.', category: 'Research', status: 'Draft' },
  { name: 'Build checklist', summary: 'Release checks for implementation and testing.', category: 'Development', status: 'Ready' },
]
const filtered = computed(() => {
  if (previewEmpty.value)
    return []

  return items.filter(item => Object.values(item).some(value => value.toLowerCase().includes(search.value.toLowerCase())))
})
const wideItems = Array.from({ length: 18 }, (_, index) => {
  const item = items[index % items.length]
  const version = Math.floor(index / items.length) + 1

  return {
    ...item,
    name: `${item.name} ${version}`,
    description: `${item.category} documentation, implementation notes, and review materials for the component library`,
    fileName: `${item.name.toLowerCase().replaceAll(' ', '-')}-v${version}.md`,
    reviewStage: index % 2 === 0 ? 'Review complete' : 'Awaiting review',
    version: `1.${version}.0`,
  }
})
const selectedItem = ref<(typeof wideItems)[number] | null>(null)
const detailsOpen = ref(false)
const previewCode = computed(() => {
  const searchField = previewShowSearch.value ? `<VTextField v-model="search" label="Search rows" />\n` : ''
  const attrs = [
    ':headers="headers"',
    ':items="filtered"',
    `:items-per-page="${previewItemsPerPage.value}"`,
    previewLoading.value ? 'loading' : '',
  ].filter(Boolean)

  return `${searchField}<VDataTable ${attrs.join(' ')}>
  <template #item.name="{ item }">
    <div class="py-2">
      <div class="text-body-1 font-weight-medium text-high-emphasis">{{ item.name }}</div>
      <div class="text-body-2 text-medium-emphasis text-wrap">{{ item.summary }}</div>
    </div>
  </template>
  <template #no-data>No matching rows.</template>
</VDataTable>`
})
const responsiveUsage = `<UiTableView title="" :headers="sessionHeaders" :items="visibleSessionRows" mobile-cards hide-filters hide-pagination :items-per-page="-1" flat class="session-history-table">
  <template #table-content>
    <VDataTable :headers="sessionHeaders" :items="visibleSessionRows" :mobile="false" :items-per-page="-1" hide-default-footer>
      <template #item.book="{ item }">
        <div class="text-body-1 font-weight-medium text-high-emphasis">{{ item.book }}</div>
        <div class="text-body-2 text-medium-emphasis">{{ item.course }}</div>
      </template>
      <template #item.total="{ item }">{{ item.total }} {{ item.total === 1 ? 'meeting' : 'meetings' }}</template>
      <template #item.status="{ item }">
        <VChip :color="sessionStatusColor(item.status)" variant="tonal" size="small">{{ item.status }}</VChip>
      </template>
      <template #item.action="{ item }">
        <VBtn variant="text" :aria-label="\`See details for \${item.book}\`" @click="openSessionDetails(item)">See details</VBtn>
      </template>
      <template #no-data>No session history matches your search.</template>
    </VDataTable>
  </template>
  <template #mobile-cards="{ items: rows }">
    <div v-if="rows.length" class="pa-4 d-flex flex-column gap-3">
      <VCard v-for="item in rows" :key="item.id" variant="outlined" class="pa-4">
        <div class="d-flex align-start justify-space-between flex-wrap gap-3">
          <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-0 session-book-title">{{ item.book }}</h3>
          <VChip :color="sessionStatusColor(item.status)" variant="tonal" size="small" class="flex-shrink-0">{{ item.status }}</VChip>
        </div>
        <p class="text-body-2 text-medium-emphasis mt-2 mb-2">{{ item.course }} · {{ item.type }} · {{ item.total }} {{ item.total === 1 ? 'meeting' : 'meetings' }}</p>
        <p class="text-caption text-medium-emphasis mb-2">Finished {{ item.finishedAt }}</p>
        <VBtn variant="text" :aria-label="\`See details for \${item.book}\`" @click="openSessionDetails(item)">See details</VBtn>
      </VCard>
    </div>
    <p v-else class="pa-6 text-body-2 text-medium-emphasis mb-0">No session history matches your search.</p>
  </template>
</UiTableView>
<!-- The parent supplies sessionHeaders, visibleSessionRows, sessionStatusColor,
     and openSessionDetails (opens the local details dialog). -->
<!-- UiTableView switches to cards at viewport widths ≤760px.
     Forced desktop/card controls belong only to the documentation preview. -->
<style scoped>
.session-history-table :deep(.v-table__wrapper > table) { min-inline-size: 820px; }
.session-history-table :deep(.v-table > .v-table__wrapper > table > tbody > tr > td) { padding-block: 8px; }
.session-book-title { flex: 1 1 140px; min-inline-size: 0; overflow-wrap: anywhere; }
</style>`
const api = [{ name: 'headers / items', type: 'array', description: 'Column definitions and rows supplied by the parent.' }, { name: 'loading / items-per-page', type: 'boolean / number', description: 'Expose loading and configure page size.' }, { name: 'VDataTableServer', type: 'component', description: 'Use for externally paginated data; parent handles requests, total count and errors.' }, { name: 'UiTableView / mobileCards', type: 'component / boolean', description: 'Reusable table shell. Default presentation scrolls horizontally; mobileCards requires an explicit mobile-cards slot.' }, { name: 'item.* / no-data', type: 'slots', description: 'Customize cells and empty state.' }]
const accessibility = ['Use meaningful column headings.', 'Keep row actions labeled and keyboard accessible.', 'Allow horizontal scrolling on narrow screens and provide loading, empty and error feedback.']
api.push({ name: 'UiTableView / freezeColumn', type: "'none' | 'first' | 'last' | 'both'", description: 'Pin the first, last, or both edge columns while scrolling horizontally. Default: none. Built-in list view with single-level headers; custom table-content receives freeze-column and owns its implementation.' })
</script>
<template>
  <BaseComponentDoc title="Table" description="Display structured data as a desktop table or mobile cards." component-name="VDataTable / VDataTableServer / UiTableView" source="components/ui/UiTableView.vue; pages/components/table.vue; pages/student-session-detail.vue" overview="Use VDataTable for local rows and VDataTableServer when the parent loads pages. UiTableView combines a header, filters, loading, and table slots. The preview uses local data." :usage="previewCode" :api="api" :accessibility="accessibility" examples-title="Responsive table" examples-description="Preview a desktop table and mobile cards independently of the simple table above." preview-stage-layout="block" :preview-dirty="previewDirty" @reset-preview="resetPreview">
    <template #preview>
      <h3 class="text-h5 mb-4">Simple table</h3>
      <VTextField v-if="previewShowSearch" v-model="search" label="Search rows" prepend-inner-icon="ri-search-line" class="mb-4" />
      <VDataTable :headers="headers" :items="filtered" :items-per-page="previewItemsPerPage" :loading="previewLoading">
        <template #item.name="{ item }">
          <div class="py-2">
            <div class="text-body-1 font-weight-medium text-high-emphasis">{{ item.name }}</div>
            <div class="text-body-2 text-medium-emphasis text-wrap">{{ item.summary }}</div>
          </div>
        </template>
        <template #no-data>No matching rows.</template>
      </VDataTable>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewItemsPerPage" label="Items per page" :items="itemsPerPageOptions" hide-details />
      <VSwitch v-model="previewLoading" label="Loading" hide-details />
      <VSwitch v-model="previewEmpty" label="Empty state" hide-details />
      <VSwitch v-model="previewShowSearch" label="Show search" hide-details />
    </template>
    <template #examples>
      <div class="border rounded-lg">
        <VTabs v-model="responsiveExampleTab" class="v-tabs-bordered px-4" aria-label="Responsive table example">
          <VTab id="responsive-example-preview-tab" value="preview" aria-controls="responsive-example-preview-panel">Preview</VTab>
          <VTab id="responsive-example-code-tab" value="code" aria-controls="responsive-example-code-panel">Code</VTab>
        </VTabs>
        <div id="responsive-example-preview-panel" v-show="responsiveExampleTab === 'preview'" role="tabpanel" aria-labelledby="responsive-example-preview-tab" class="pa-6">
      <div class="d-flex align-start justify-space-between flex-wrap gap-4 mb-4">
        <div>
          <h3 class="text-h5 mb-0">Example Table</h3>
        </div>
        <VSelect v-model="historyPresentation" :items="historyPresentationOptions" label="Preview layout" hide-details class="session-preview-select" />
      </div>
      <VTextField v-model="historySearch" label="Search session history" prepend-inner-icon="ri-search-line" clearable class="mb-4" @click:clear="historySearch = ''" />
      <div class="session-preview" :class="`session-preview--${historyPresentation}`">
        <UiTableView title="" :headers="sessionHeaders" :items="visibleSessionRows" mobile-cards hide-filters hide-pagination :items-per-page="-1" flat>
          <template #table-content>
            <VDataTable :headers="sessionHeaders" :items="visibleSessionRows" :mobile="false" :items-per-page="-1" hide-default-footer>
              <template #item.book="{ item }"><div class="text-body-1 font-weight-medium text-high-emphasis">{{ item.book }}</div><div class="text-body-2 text-medium-emphasis">{{ item.course }}</div></template>
              <template #item.total="{ item }">{{ item.total }} {{ item.total === 1 ? 'meeting' : 'meetings' }}</template>
              <template #item.status="{ item }"><VChip :color="sessionStatusColor(item.status)" variant="tonal" size="small">{{ item.status }}</VChip></template>
              <template #item.action="{ item }"><VBtn variant="text" :aria-label="`See details for ${item.book}`" @click="openSessionDetails(item)">See details</VBtn></template>
              <template #no-data>No session history matches your search.</template>
            </VDataTable>
          </template>
          <template #mobile-cards="{ items: rows }">
            <div v-if="rows.length" class="pa-4 d-flex flex-column gap-3">
              <VCard v-for="item in rows" :key="item.id" variant="outlined" class="pa-4">
                <div class="d-flex align-start justify-space-between flex-wrap gap-3">
                  <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-0 session-book-title">{{ item.book }}</h3>
                  <VChip :color="sessionStatusColor(item.status)" variant="tonal" size="small" class="flex-shrink-0">{{ item.status }}</VChip>
                </div>
                <p class="text-body-2 text-medium-emphasis mt-2 mb-2">{{ item.course }} · {{ item.type }} · {{ item.total }} {{ item.total === 1 ? 'meeting' : 'meetings' }}</p>
                <p class="text-caption text-medium-emphasis mb-2">Finished {{ item.finishedAt }}</p>
                <VBtn variant="text" :aria-label="`See details for ${item.book}`" @click="openSessionDetails(item)">See details</VBtn>
              </VCard>
            </div>
            <p v-else class="pa-6 text-body-2 text-medium-emphasis mb-0">No session history matches your search.</p>
          </template>
        </UiTableView>
      </div>
      </div>
        <div id="responsive-example-code-panel" v-show="responsiveExampleTab === 'code'" role="tabpanel" aria-labelledby="responsive-example-code-tab" class="pa-6">
          <p class="text-body-2 text-medium-emphasis mb-4">Template example. Declare the referenced data and handlers in the parent page.</p>
          <CodeHighlight :code="responsiveUsage" language="vue" />
        </div>
      </div>
      <VDialog v-model="sessionDetailsOpen" aria-labelledby="session-preview-details-title">
        <VCard v-if="selectedSession">
          <DialogCloseBtn @click="sessionDetailsOpen = false" />
          <VCardTitle id="session-preview-details-title">Session history details</VCardTitle>
          <VCardText>
            <h3 class="text-body-1 font-weight-medium mb-2">{{ selectedSession.book }}</h3>
            <p class="text-body-2 text-medium-emphasis mb-4">Local demo record. No backend is connected.</p>
            <dl class="text-body-1">
              <dt class="font-weight-medium">Course</dt><dd class="mb-3">{{ selectedSession.course }}</dd>
              <dt class="font-weight-medium">Type</dt><dd class="mb-3">{{ selectedSession.type }}</dd>
              <dt class="font-weight-medium">Total</dt><dd class="mb-3">{{ selectedSession.total }} meetings</dd>
              <dt class="font-weight-medium">Finished date</dt><dd class="mb-3">{{ selectedSession.finishedAt }}</dd>
              <dt class="font-weight-medium">Status</dt><dd>{{ selectedSession.status }}</dd>
            </dl>
          </VCardText>
          <VCardActions><VBtn @click="sessionDetailsOpen = false">Close</VBtn></VCardActions>
        </VCard>
      </VDialog>
    </template>
    <template #variants>
      <h3 class="text-h6 mb-4">Frozen columns</h3>
      <VSelect v-model="freezeColumn" :items="freezeOptions" label="Frozen column" class="mb-4" />
      <p class="text-body-2 text-medium-emphasis mb-4">Scroll horizontally to keep the selected edge columns visible. This demo has 18 rows and seven columns. Use one frozen column on narrow screens to leave more room for the other columns.</p>
      <UiTableView title="Frozen column example" :headers="wideHeaders" :items="wideItems" :freeze-column="freezeColumn" :items-per-page="10" table-class="freeze-demo-table" hide-filters>
        <template #item.name="{ item }">
          <div class="py-2">
            <div class="text-body-1 font-weight-medium text-high-emphasis">{{ item.name }}</div>
            <div class="text-body-2 text-medium-emphasis text-wrap">{{ item.summary }}</div>
          </div>
        </template>
        <template #item.version="{ item }">
          <VChip color="secondary" variant="tonal" size="small">{{ item.version }}</VChip>
        </template>
        <template #item.actions="{ item }">
          <VBtn variant="text" size="small" prepend-icon="ri-eye-line" :aria-label="`View details for ${item.name}`" @click="selectedItem = item; detailsOpen = true">View details</VBtn>
        </template>
      </UiTableView>
      <VDialog v-model="detailsOpen" aria-labelledby="table-row-details-title">
        <VCard v-if="selectedItem">
          <DialogCloseBtn @click="detailsOpen = false" />
          <VCardTitle id="table-row-details-title">{{ selectedItem.name }}</VCardTitle>
          <VCardText>
            <p class="text-body-1 mb-4">{{ selectedItem.description }}</p>
            <dl class="text-body-1">
              <dt class="font-weight-medium">File name</dt><dd class="mb-3 text-break">{{ selectedItem.fileName }}</dd>
              <dt class="font-weight-medium">Category</dt><dd class="mb-3">{{ selectedItem.category }}</dd>
              <dt class="font-weight-medium">Review stage</dt><dd class="mb-3">{{ selectedItem.reviewStage }}</dd>
              <dt class="font-weight-medium">Version</dt><dd class="mb-3">{{ selectedItem.version }}</dd>
              <dt class="font-weight-medium">Status</dt><dd>{{ selectedItem.status }}</dd>
            </dl>
          </VCardText>
          <VCardActions><VBtn @click="detailsOpen = false">Close</VBtn></VCardActions>
        </VCard>
      </VDialog>
    </template>
    <template #states><VDataTable :headers="headers" :items="[]"><template #no-data>No items available.</template></VDataTable><p class="text-body-2 text-medium-emphasis mt-4 mb-0">For server tables, display request errors outside the table and let the user retry.</p></template>
  </BaseComponentDoc>
</template>

<style scoped>
.session-preview-select { flex: 0 1 220px; min-inline-size: min(100%, 180px); }
.session-preview { min-inline-size: 0; }
.session-preview--cards { max-inline-size: 390px; margin-inline: auto; }
.session-book-title { flex: 1 1 140px; min-inline-size: 0; overflow-wrap: anywhere; }
.session-preview :deep(.v-table__wrapper > table) { min-inline-size: 820px; }
.session-preview :deep(.v-table > .v-table__wrapper > table > tbody > tr > td) { padding-block: 8px; }
.session-preview.session-preview--cards :deep(.ui-table-view__desktop-table),
.session-preview.session-preview--desktop :deep(.ui-table-view__mobile-cards) { display: none; }
.session-preview.session-preview--cards :deep(.ui-table-view__mobile-cards),
.session-preview.session-preview--desktop :deep(.ui-table-view__desktop-table) { display: block; }
:deep(.freeze-demo-table > .v-table__wrapper > table) {
  min-inline-size: 2200px;
}
</style>
