<script setup lang="ts">
import type { DemoProduct } from '@/composables/useProductManagementDemo'
import { productStock, productDiscounted, productMoney } from '@/composables/useProductManagementDemo'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import UiTableView from '@/components/ui/UiTableView.vue'

definePageMeta({ sidebarRoute: 'page-template-product-management' })
useHead({ title: 'Product management' })
const { products, reviews } = useProductManagementDemo()
const route = useRoute()
const router = useRouter()
const search = ref('')
const category = ref<string | null>(null)
const status = ref<string | null>(null)
const discounted = ref(false)
const emptyStock = ref(false)
const page = ref(1)
const pageSize = ref(10)
const openVariants = ref<string[]>([])
const variantProductIds = computed(() => products.value.filter(item => item.variants.length).map(item => item.id))
const productTable = ref<{ $el: HTMLElement } | null>(null)
const masterColumnWidths = ref<number[]>([])
const measureColumns = () => {
  const cells = productTable.value?.$el.querySelectorAll(':scope > .v-table__wrapper > table > thead > tr > th')
  if (!cells?.length) return
  const widths = Array.from(cells, cell => cell.getBoundingClientRect().width)
  if (widths.some((width, index) => Math.abs(width - (masterColumnWidths.value[index] || 0)) > 0.1)) masterColumnWidths.value = widths
}
useResizeObserver(productTable, measureColumns)
const variantColumnWidths = computed(() => masterColumnWidths.value.map((width, index, columns) => width - (index === 0 || index === columns.length - 1 ? 20 : 0)))
const rowProps = ({ item }: { item: DemoProduct }) => ({ class: item.variants.length ? 'product-row--with-variants' : undefined })
const deleting = ref<DemoProduct | null>(null)
const deleteDialog = ref(false)
const feedback = ref('')
const snackbar = ref(false)
const showFeedback = (message: string) => { feedback.value = message; snackbar.value = true }
const categories = computed(() => [...new Set(products.value.map(item => item.category))])
const headers = [
  { title: 'Name', key: 'name', width: 328 },
  { title: 'Price', key: 'price', width: 180, sortable: false },
  { title: 'Stock on hand', key: 'onHand', width: 140 },
  { title: 'Stock forecasted', key: 'forecasted', width: 140 },
  { title: 'Status', key: 'active', width: 170 },
  { title: 'Action', key: 'action', width: 160, sortable: false },
]
const hasFilters = computed(() => Boolean(search.value?.trim() || category.value || status.value || discounted.value || emptyStock.value))
const filtered = computed(() => {
  const query = (search.value || '').trim().toLowerCase()
  return products.value.filter(item => (!query || [item.name, item.sku, ...item.variants.flatMap(variant => [variant.name, variant.sku])].join(' ').toLowerCase().includes(query))
    && (!category.value || item.category === category.value)
    && (!status.value || item.active === (status.value === 'Active'))
    && (!discounted.value || productDiscounted(item))
    && (!emptyStock.value || (item.variants.length ? item.variants.some(variant => variant.onHand === 0) : item.onHand === 0)))
    .map(item => ({ ...item, onHand: productStock(item, 'onHand'), forecasted: productStock(item, 'forecasted') }))
})
watch([search, category, status, discounted, emptyStock, pageSize], () => { page.value = 1 })
watch(() => filtered.value.length, count => { page.value = Math.min(page.value, Math.max(1, Math.ceil(count / pageSize.value))) })
const resetFilters = () => { search.value = ''; category.value = null; status.value = null; discounted.value = false; emptyStock.value = false }
const toggleVariants = (id: string) => { openVariants.value = openVariants.value.includes(id) ? openVariants.value.filter(value => value !== id) : [...openVariants.value, id] }
const setStatus = (id: string, value: boolean | null, variantId?: string) => {
  const product = products.value.find(item => item.id === id)
  if (!product) return
  const target = variantId ? product.variants.find(item => item.id === variantId) : product
  if (!target) return
  target.active = Boolean(value)
  showFeedback(`${target.name} is now ${target.active ? 'active' : 'inactive'} in this demo.`)
}
const confirmDelete = (item: DemoProduct) => { deleting.value = item; deleteDialog.value = true }
const remove = () => {
  if (!deleting.value) return
  const name = deleting.value.name
  const id = deleting.value.id
  products.value = products.value.filter(item => item.id !== id)
  reviews.value = reviews.value.filter(item => item.productId !== id)
  openVariants.value = openVariants.value.filter(value => value !== id)
  deleteDialog.value = false
  deleting.value = null
  showFeedback(`${name} deleted from this demo.`)
}
onMounted(() => {
  nextTick(measureColumns)
  if (route.query.saved === 'created' || route.query.saved === 'updated') {
    showFeedback(`Product ${route.query.saved} in this demo.`)
    const { saved: _saved, ...query } = route.query
    router.replace({ query })
  }
})
</script>

<template>
  <section>
    <UiSectionHeader title="Product management" title-class="text-h4" description="Manage products, variants, inventory, and reviews." class="mb-6">
      <template #actions>
        <VMenu>
          <template #activator="{ props }"><VBtn v-bind="props" variant="tonal" append-icon="ri-arrow-down-s-line">Other actions</VBtn></template>
          <VList>
            <VListSubheader>XLSX tools are not connected in this demo</VListSubheader>
            <VListItem title="Bulk create (Upload .xlsx)" prepend-icon="ri-add-line" disabled />
            <VListItem title="Sync stock (Upload .xlsx)" prepend-icon="ri-refresh-line" disabled />
            <VListItem title="Download product list (.xlsx)" prepend-icon="ri-download-line" disabled />
          </VList>
        </VMenu>
        <VBtn prepend-icon="ri-add-line" to="/page-template/product-management/new">Add product</VBtn>
      </template>
    </UiSectionHeader>
    <UiTableView title="" :headers="headers" :items="filtered" :reset-disabled="!hasFilters" @reset-filters="resetFilters">
      <template #filters>
        <VTextField v-model="search" label="Search name or SKU" prepend-inner-icon="ri-search-line" clearable density="compact" hide-details class="ui-table-filter ui-table-filter--search" />
        <VSelect v-model="category" :items="categories" label="Category" clearable density="compact" hide-details class="ui-table-filter" />
        <VSelect v-model="status" :items="['Active', 'Inactive']" label="Status" clearable density="compact" hide-details class="ui-table-filter" />
        <VSwitch v-model="discounted" label="Discount" hide-details density="compact" />
        <VSwitch v-model="emptyStock" label="Empty stock" hide-details density="compact" />
      </template>
      <template #table-content>
        <VDataTable ref="productTable" :expanded="variantProductIds" v-model:page="page" v-model:items-per-page="pageSize" :headers="headers" :items="filtered" :row-props="rowProps" item-value="id" :mobile="false" :items-per-page-options="[5, 10, 20]" class="product-table">
          <template #item.name="{ item }">
            <div class="d-flex align-center gap-4 py-2">
              <VAvatar rounded size="48" color="grey-50"><VImg v-if="item.image" :src="item.image" :alt="item.name" cover /><VIcon v-else icon="ri-shopping-bag-3-line" /></VAvatar>
              <div class="product-identity">
                <NuxtLink :to="`/page-template/product-management/${item.id}`" class="text-body-1 font-weight-medium text-high-emphasis product-link">{{ item.name }}</NuxtLink>
                <div class="text-body-2 text-medium-emphasis">{{ item.sku }}</div>
              </div>
            </div>
          </template>
          <template #item.price="{ item }">
            <template v-if="!item.variants.length"><div class="text-body-1">{{ productMoney(item.price) }}</div><div v-if="item.originalPrice !== null" class="text-body-2 text-medium-emphasis text-decoration-line-through">{{ productMoney(item.originalPrice) }}</div></template>
            <span v-else aria-label="Price varies by variant">—</span>
          </template>
          <template #item.active="{ item }"><VSwitch :model-value="item.active" :label="item.active ? 'Active' : 'Inactive'" :aria-label="`Status for ${item.name}`" hide-details density="compact" @update:model-value="setStatus(item.id, $event)" /></template>
          <template #item.action="{ item }">
            <div class="d-flex gap-2">
              <VBtn icon variant="outlined" color="secondary" size="small" class="action-btn" :aria-label="`Rating and reviews for ${item.name}`" :to="`/page-template/product-management/${item.id}/reviews`"><VIcon icon="ri-star-line" /><VTooltip activator="parent">Rating &amp; reviews</VTooltip></VBtn>
              <VMenu>
                <template #activator="{ props }"><VBtn v-bind="props" icon="ri-more-line" variant="outlined" color="secondary" size="small" class="action-btn" :aria-label="`Actions for ${item.name}`" /></template>
                <VList>
                  <VListItem title="Edit product" prepend-icon="ri-pencil-line" :to="`/page-template/product-management/${item.id}`" />
                  <VListItem v-if="item.variants.length || item.hasVariants" title="Variant setting" prepend-icon="ri-settings-3-line" :to="`/page-template/product-management/${item.id}/variants`" />
                  <VListItem v-if="item.variants.length" title="Product variants" prepend-icon="ri-shopping-bag-3-line" @click="toggleVariants(item.id)" />
                  <VListItem title="Delete product" prepend-icon="ri-delete-bin-line" class="text-error" @click="confirmDelete(item)" />
                </VList>
              </VMenu>
            </div>
          </template>
          <template #expanded-row="{ item, columns }">
            <tr v-if="item.variants.length" class="variant-header-row">
              <td :colspan="columns.length">
                <VExpansionPanels :model-value="openVariants.includes(item.id) ? item.id : undefined" variant="accordion" class="variant-accordion" @update:model-value="value => { if (Boolean(value) !== openVariants.includes(item.id)) toggleVariants(item.id) }">
                  <VExpansionPanel :value="item.id" elevation="0" bg-color="grey-50">
                    <VExpansionPanelTitle static class="text-body-1 font-weight-medium px-5" :aria-label="`${openVariants.includes(item.id) ? 'Hide' : 'Show'} variants for ${item.name}`" expand-icon="ri-arrow-down-s-line" collapse-icon="ri-arrow-up-s-line">Variant product</VExpansionPanelTitle>
                    <VExpansionPanelText>
                      <VTable class="variant-table bg-transparent" :aria-label="`Variants for ${item.name}`">
                        <colgroup><col v-for="(width, columnIndex) in variantColumnWidths" :key="columnIndex" :style="{ width: `${width}px` }"></colgroup>
                        <thead class="variant-column-headings"><tr><th v-for="column in columns" :key="column.key" scope="col">{{ column.title }}</th></tr></thead>
                        <tbody>
                          <tr v-for="variant in item.variants" :key="variant.id">
                            <td><div class="text-body-1 font-weight-medium text-high-emphasis">{{ variant.name }}</div><div class="text-body-2 text-medium-emphasis">{{ variant.sku }}</div></td>
                            <td><div class="text-body-1">{{ productMoney(variant.price) }}</div><div v-if="variant.originalPrice !== null" class="text-body-2 text-medium-emphasis text-decoration-line-through">{{ productMoney(variant.originalPrice) }}</div></td>
                            <td>{{ variant.onHand }}</td><td>{{ variant.forecasted }}</td>
                            <td><VSwitch :model-value="variant.active" :label="variant.active ? 'Active' : 'Inactive'" :aria-label="`Status for ${item.name}, ${variant.name}`" hide-details density="compact" @update:model-value="setStatus(item.id, $event, variant.id)" /></td>
                            <td><VChip v-if="variant.main" color="info" variant="tonal" size="small">Main variant</VChip></td>
                          </tr>
                        </tbody>
                      </VTable>
                    </VExpansionPanelText>
                  </VExpansionPanel>
                </VExpansionPanels>
              </td>
            </tr>
          </template>
          <template #no-data><div class="pa-6 text-body-2 text-medium-emphasis">{{ products.length ? 'No products match these filters.' : 'No products yet. Add your first demo product.' }}</div></template>
        </VDataTable>
      </template>
    </UiTableView>
    <VDialog v-model="deleteDialog" aria-labelledby="delete-product-title">
      <VCard><DialogCloseBtn @click="deleteDialog = false" /><VCardTitle id="delete-product-title">Delete product?</VCardTitle><VCardText>Delete {{ deleting?.name }} and its variants and reviews from this demo?</VCardText><VCardActions><VBtn color="secondary" variant="outlined" @click="deleteDialog = false">Cancel</VBtn><VBtn color="error" @click="remove">Delete product</VBtn></VCardActions></VCard>
    </VDialog>
    <VSnackbar v-model="snackbar" color="success" :timeout="3500">{{ feedback }}<template #actions><VBtn color="white" variant="text" @click="snackbar = false">Close</VBtn></template></VSnackbar>
  </section>
</template>

<style scoped>
.product-identity { min-inline-size: 0; }
.product-link { text-decoration: none; }
.product-link:hover, .product-link:focus-visible { text-decoration: underline; }
.product-table :deep(> .v-table__wrapper > table) { min-inline-size: 1128px; table-layout: fixed; }
.product-table :deep(th) { white-space: normal; }
.product-table :deep(> .v-table__wrapper > table > tbody > .product-row--with-variants > td) { border-block-end: 0; }
.product-table :deep(> .v-table__wrapper > table > tbody > .variant-header-row > td) { padding: 12px 20px 16px; }
.variant-accordion :deep(.v-expansion-panel) { border-radius: 12px; overflow: hidden; transition: none; }
.variant-accordion :deep(.v-expansion-panel-title) { min-block-size: 56px; }
.variant-accordion :deep(.v-expansion-panel-text) { transition: none; }
.variant-accordion :deep(.v-expansion-panel-text__wrapper) { padding: 0; }
.variant-table :deep(table) { table-layout: fixed; }
.variant-table :deep(> .v-table__wrapper > table > tbody > tr > td) { padding-block: 8px; }
.variant-table :deep(> .v-table__wrapper > table > tbody > tr:first-child > td) { border-block-start: thin solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.variant-column-headings { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
