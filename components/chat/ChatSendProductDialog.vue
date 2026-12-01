<script setup lang="ts">
import type { ChatProduct } from './chatTypes'

const props = defineProps<{
  modelValue: boolean
  products: ChatProduct[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'send', products: ChatProduct[]): void
}>()

const MAX_SELECT = 2

const search = ref('')
const category = ref<string>('All')
const sortBy = ref<'default' | 'price-asc' | 'price-desc' | 'stock-desc'>('default')
const selectedIds = ref<string[]>([])

const categories = computed(() => ['All', ...new Set(props.products.map(p => p.category))])

const sortOptions = [
  { title: 'Default', value: 'default' },
  { title: 'Price: Low to High', value: 'price-asc' },
  { title: 'Price: High to Low', value: 'price-desc' },
  { title: 'Highest Stock', value: 'stock-desc' },
]

const headers = [
  { title: '', key: 'select', sortable: false, width: '52px' },
  { title: 'Name', key: 'name', sortable: false },
  { title: 'Normal Price', key: 'price', sortable: false, width: '160px' },
  { title: 'Stock on Hand', key: 'stock', sortable: false, width: '140px' },
]

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = props.products.filter(item => {
    const matchesSearch = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q)
    const matchesCategory = category.value === 'All' || item.category === category.value
    return matchesSearch && matchesCategory
  })

  if (sortBy.value === 'price-asc') return [...list].sort((a, b) => a.priceValue - b.priceValue)
  if (sortBy.value === 'price-desc') return [...list].sort((a, b) => b.priceValue - a.priceValue)
  if (sortBy.value === 'stock-desc') return [...list].sort((a, b) => b.stock - a.stock)
  return list
})

const resetDisabled = computed(() => !search.value && category.value === 'All' && sortBy.value === 'default')

function isSelected(id: string) {
  return selectedIds.value.includes(id)
}

function isRowDisabled(id: string) {
  return !isSelected(id) && selectedIds.value.length >= MAX_SELECT
}

function toggleSelect(id: string) {
  if (isSelected(id)) {
    selectedIds.value = selectedIds.value.filter(item => item !== id)
    return
  }
  if (selectedIds.value.length >= MAX_SELECT) return
  selectedIds.value = [...selectedIds.value, id]
}

function resetFilters() {
  search.value = ''
  category.value = 'All'
  sortBy.value = 'default'
}

function close() {
  emit('update:modelValue', false)
}

function confirmSend() {
  const picked = props.products.filter(p => selectedIds.value.includes(p.id))
  if (!picked.length) return
  emit('send', picked)
  selectedIds.value = []
  resetFilters()
  close()
}

watch(() => props.modelValue, open => {
  if (!open) {
    selectedIds.value = []
    resetFilters()
  }
})
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="912"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between flex-wrap ga-2 px-6 py-4">
        <div class="d-flex align-baseline flex-wrap ga-3">
          <span class="text-h6">Send products to user</span>
          <span class="text-caption text-medium-emphasis">Send max. {{ MAX_SELECT }} products at once</span>
          <VChip
            v-if="selectedIds.length"
            color="primary"
            variant="tonal"
            size="x-small"
            class="tabular-nums"
          >
            {{ selectedIds.length }} / {{ MAX_SELECT }} selected
          </VChip>
        </div>
        <IconBtn
          aria-label="Close send products dialog"
          @click="close"
        >
          <VIcon icon="ri-close-line" />
        </IconBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-4 pa-sm-6">
        <UiTableView
          title=""
          :headers="headers"
          :items="filteredProducts"
          :items-per-page="50"
          :reset-disabled="resetDisabled"
          hide-pagination
          flat
          mobile-cards
          card-class="border"
          @reset-filters="resetFilters"
        >
          <template #filters>
            <VTextField
              v-model="search"
              placeholder="Search product or SKU..."
              prepend-inner-icon="ri-search-line"
              density="compact"
              hide-details
              clearable
              style="min-inline-size: 220px; max-inline-size: 260px;"
            />
            <VSelect
              v-model="category"
              :items="categories"
              label="Category"
              density="compact"
              hide-details
              style="min-inline-size: 146px; max-inline-size: 180px;"
            />
            <VSelect
              v-model="sortBy"
              :items="sortOptions"
              item-title="title"
              item-value="value"
              label="Order by"
              density="compact"
              hide-details
              style="min-inline-size: 160px; max-inline-size: 200px;"
            />
          </template>

          <template #item.select="{ item }">
            <VCheckboxBtn
              :model-value="isSelected(item.id)"
              :disabled="isRowDisabled(item.id)"
              :aria-label="`Select ${item.name}`"
              @update:model-value="toggleSelect(item.id)"
            />
          </template>

          <template #item.name="{ item }">
            <div class="d-flex align-center ga-3 py-2">
              <VImg
                :src="item.image"
                :alt="item.name"
                width="48"
                height="48"
                cover
                class="rounded flex-grow-0 flex-shrink-0"
              />
              <div class="min-w-0">
                <div class="text-body-2 font-weight-medium text-truncate">
                  {{ item.name }}
                </div>
                <div class="text-caption text-medium-emphasis tabular-nums">
                  {{ item.sku }} · {{ item.variant }}
                </div>
              </div>
            </div>
          </template>

          <template #item.price="{ item }">
            <span class="text-body-2 tabular-nums">{{ item.price }}</span>
          </template>

          <template #item.stock="{ item }">
            <span class="text-body-2 tabular-nums">{{ item.stock }}</span>
          </template>

          <template #no-data>
            <div class="text-center py-8 text-medium-emphasis">
              <VIcon
                icon="ri-shopping-bag-3-line"
                size="32"
                class="mb-2"
                aria-hidden="true"
              />
              <div class="text-body-2">
                No products match your filter.
              </div>
            </div>
          </template>

          <template #mobile-cards="{ items }">
            <div
              v-if="!items.length"
              class="text-center py-8 text-medium-emphasis"
            >
              No products match your filter.
            </div>
            <div
              v-else
              class="d-flex flex-column ga-3 pa-3"
            >
              <VCard
                v-for="item in items"
                :key="item.id"
                variant="outlined"
                class="pa-3"
                :class="{ 'border-primary': isSelected(item.id) }"
                @click="!isRowDisabled(item.id) && toggleSelect(item.id)"
              >
                <div class="d-flex align-start ga-3">
                  <VCheckboxBtn
                    :model-value="isSelected(item.id)"
                    :disabled="isRowDisabled(item.id)"
                    :aria-label="`Select ${item.name}`"
                    class="flex-grow-0"
                    @click.stop
                    @update:model-value="toggleSelect(item.id)"
                  />
                  <VImg
                    :src="item.image"
                    :alt="item.name"
                    width="48"
                    height="48"
                    cover
                    class="rounded flex-grow-0 flex-shrink-0"
                  />
                  <div class="min-w-0 flex-grow-1">
                    <div class="text-body-2 font-weight-medium">
                      {{ item.name }}
                    </div>
                    <div class="text-caption text-medium-emphasis tabular-nums">
                      {{ item.sku }} · {{ item.variant }}
                    </div>
                    <div class="d-flex align-center justify-space-between mt-2">
                      <span class="text-body-2 font-weight-semibold text-primary tabular-nums">{{ item.price }}</span>
                      <span class="text-caption text-medium-emphasis tabular-nums">Stock: {{ item.stock }}</span>
                    </div>
                  </div>
                </div>
              </VCard>
            </div>
          </template>
        </UiTableView>
      </VCardText>

      <VDivider />

      <VCardActions class="px-6 py-4 justify-end ga-2">
        <VBtn
          variant="outlined"
          color="secondary"
          @click="close"
        >
          Close
        </VBtn>
        <VBtn
          color="primary"
          variant="flat"
          :disabled="!selectedIds.length"
          @click="confirmSend"
        >
          Send Products{{ selectedIds.length ? ` (${selectedIds.length})` : '' }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
