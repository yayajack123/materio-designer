<script setup lang="ts">
import { newsDate, newsTitle, searchNews, type NewsItem } from '@/utils/newsTemplate'

definePageMeta({ sidebarRoute: 'page-template-news' })
useHead({ title: 'News template' })
const { news, feedback, deleteNews } = useNewsTemplateDemo()
const search = ref('')
const page = ref(1)
const perPage = ref(10)
const filtered = computed(() => searchNews(news.value, search.value))
const deleting = ref<NewsItem | null>(null)
const snackbar = ref(false)
const message = ref('')
const failedImages = ref<string[]>([])
const headers = [
  { title: 'Name', key: 'name', sortable: false, width: '48%' },
  { title: 'Category', key: 'category', sortable: false, width: '18%' },
  { title: 'Created at', key: 'createdAt', sortable: false, width: '20%' },
  { title: 'Action', key: 'actions', sortable: false, align: 'center' as const, width: '14%' },
]
watch([search, perPage], () => { page.value = 1 })
watch(() => filtered.value.length, count => { page.value = Math.min(page.value, Math.max(1, Math.ceil(count / perPage.value))) })
onMounted(() => {
  if (feedback.value) { message.value = feedback.value; snackbar.value = true; feedback.value = '' }
})
const confirmDelete = () => {
  if (!deleting.value) return
  const title = newsTitle(deleting.value)
  deleteNews(deleting.value.id)
  deleting.value = null
  message.value = 'News deleted: ' + title
  snackbar.value = true
}
</script>

<template>
  <section>
    <UiSectionHeader title="News" title-class="text-h4" description="Manage your news at Inwan Store App" class="mb-6"><template #actions><div class="d-flex flex-wrap gap-3"><TemplatePrompt template="news" /><VBtn :to="{ name: 'page-template-news-create' }" prepend-icon="ri-add-line">Add news</VBtn></div></template></UiSectionHeader>
    <UiTableView title="" :items="filtered" :headers="headers" @reset-filters="search = ''">
      <template #filters><VTextField v-model="search" placeholder="Search here" aria-label="Search news titles or category" prepend-inner-icon="ri-search-line" clearable density="compact" hide-details class="news-search" @update:model-value="search = $event ?? ''" /></template>
      <template #filter-actions><span aria-hidden="true" /></template>
      <template #table-content>
        <VDataTable v-model:page="page" v-model:items-per-page="perPage" :headers="headers" :items="filtered" :mobile="false" class="news-table" :items-per-page-options="[5, 10, 20]" item-value="id">
          <template #item.name="{ item }"><div class="d-flex align-center gap-4"><VAvatar v-if="!item.image || failedImages.includes(item.id)" rounded="lg" size="90" color="secondary" variant="tonal"><VIcon icon="ri-newspaper-line" aria-label="No news image" /></VAvatar><img v-else :src="item.image" alt="" class="news-thumbnail rounded-lg" @error="failedImages.push(item.id)"><span class="text-body-1 font-weight-medium news-title">{{ newsTitle(item) }}</span></div></template>
          <template #item.category="{ item }"><span class="text-body-2 text-medium-emphasis">{{ item.category }}</span></template>
          <template #item.createdAt="{ item }"><time :datetime="item.createdAt" class="text-body-2 text-medium-emphasis text-no-wrap">{{ newsDate(item.createdAt) }}</time></template>
          <template #item.actions="{ item }"><div class="d-flex align-center justify-center gap-2"><IconBtn variant="outlined" color="secondary" size="small" rounded="sm" class="action-btn" :to="{ name: 'page-template-news-id', params: { id: item.id } }" :aria-label="'Edit ' + newsTitle(item)"><VIcon icon="ri-pencil-line" size="20" /><VTooltip activator="parent">Edit news</VTooltip></IconBtn><IconBtn variant="outlined" color="secondary" size="small" rounded="sm" class="action-btn" :aria-label="'Delete ' + newsTitle(item)" @click="deleting = item"><VIcon icon="ri-delete-bin-6-line" size="20" /><VTooltip activator="parent">Delete news</VTooltip></IconBtn></div></template>
          <template #no-data><div class="text-center py-10"><VIcon icon="ri-newspaper-line" size="32" color="secondary" class="mb-3" /><p class="text-body-1 font-weight-medium mb-2">{{ search ? 'No matching news' : 'No news yet' }}</p><p class="text-body-2 text-medium-emphasis mb-4">{{ search ? 'Try another title or category.' : 'Add a news item to get started.' }}</p><VBtn v-if="search" variant="outlined" @click="search = ''">Clear search</VBtn><VBtn v-else :to="{ name: 'page-template-news-create' }">Add news</VBtn></div></template>
        </VDataTable>
      </template>
    </UiTableView>
    <VDialog :model-value="Boolean(deleting)" :transition="false" aria-labelledby="delete-news-title" @update:model-value="value => { if (!value) deleting = null }"><VCard><DialogCloseBtn @click="deleting = null" /><VCardTitle id="delete-news-title">Delete news?</VCardTitle><VCardText>Delete “{{ deleting ? newsTitle(deleting) : '' }}” from this session?</VCardText><VCardActions><VBtn color="secondary" variant="outlined" @click="deleting = null">Cancel</VBtn><VBtn color="error" @click="confirmDelete">Delete news</VBtn></VCardActions></VCard></VDialog>
    <VSnackbar v-model="snackbar">{{ message }}</VSnackbar>
  </section>
</template>

<style scoped>
.news-search { inline-size: 240px; max-inline-size: 100%; flex: 0 1 240px; min-inline-size: 0; }
.news-table :deep(table) { min-inline-size: 960px; }
.news-table :deep(th), .news-table :deep(td) { padding-inline: 20px !important; }
.news-table :deep(td) { padding-block: 8px !important; }
.news-thumbnail { inline-size: 90px; block-size: 90px; object-fit: cover; flex-shrink: 0; }
.news-title { min-inline-size: 180px; max-inline-size: 400px; white-space: normal; overflow-wrap: anywhere; }
</style>
