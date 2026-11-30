<script setup lang="ts">
import type { DemoProduct } from '@/composables/useProductManagementDemo'
import { productMoney } from '@/composables/useProductManagementDemo'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title: string
  products: DemoProduct[]
  selectedIds: string[]
  excludeId?: string
  max?: number
}>(), {
  max: 10,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [ids: string[]]
}>()

const search = ref('')
const draftIds = ref<string[]>([])

watch(
  () => props.modelValue,
  open => {
    if (!open) return
    search.value = ''
    draftIds.value = [...props.selectedIds]
  },
  { immediate: true },
)

const availableProducts = computed(() => {
  const query = search.value.trim().toLowerCase()
  return props.products
    .filter(item => item.id !== props.excludeId)
    .filter(item => !query || [item.name, item.sku, item.category].join(' ').toLowerCase().includes(query))
})

const isMaxReached = computed(() => draftIds.value.length >= props.max)

const toggle = (id: string) => {
  if (draftIds.value.includes(id)) {
    draftIds.value = draftIds.value.filter(item => item !== id)
    return
  }
  if (isMaxReached.value) return
  draftIds.value = [...draftIds.value, id]
}

const discard = () => emit('update:modelValue', false)
const save = () => {
  emit('save', [...draftIds.value])
  emit('update:modelValue', false)
}
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="680"
    aria-labelledby="related-product-title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <DialogCloseBtn @click="discard" />
      <VCardTitle id="related-product-title" class="d-flex align-center justify-space-between gap-2">
        <span>{{ title }}</span>
        <span class="text-body-2 text-medium-emphasis">{{ draftIds.length }} / {{ max }} selected</span>
      </VCardTitle>

      <VCardText>
        <VTextField
          v-model="search"
          label="Search product name or SKU"
          prepend-inner-icon="ri-search-line"
          clearable
          density="compact"
          hide-details
          class="mb-4"
        />

        <div class="related-dialog__list">
          <div
            v-for="item in availableProducts"
            :key="item.id"
            class="related-dialog__row"
            :class="{
              'related-dialog__row--selected': draftIds.includes(item.id),
              'related-dialog__row--disabled': !draftIds.includes(item.id) && isMaxReached,
            }"
            @click="toggle(item.id)"
          >
            <div class="d-flex align-center gap-3 min-w-0">
              <VAvatar rounded size="44" color="grey-50">
                <VImg v-if="item.image" :src="item.image" :alt="item.name" cover />
                <VIcon v-else icon="ri-shopping-bag-3-line" />
              </VAvatar>
              <div class="min-w-0">
                <p class="text-body-1 font-weight-medium text-high-emphasis mb-0 text-truncate">{{ item.name }}</p>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ item.sku }} · {{ productMoney(item.price) }}</p>
              </div>
            </div>
            <VCheckbox
              :model-value="draftIds.includes(item.id)"
              :disabled="!draftIds.includes(item.id) && isMaxReached"
              hide-details
              density="compact"
              :aria-label="`Select ${item.name}`"
              @click.stop="toggle(item.id)"
            />
          </div>
          <p v-if="!availableProducts.length" class="text-body-2 text-medium-emphasis text-center py-6 mb-0">
            No matching products found.
          </p>
        </div>
      </VCardText>

      <VCardActions>
        <VBtn color="secondary" variant="outlined" @click="discard">Discard</VBtn>
        <VBtn color="primary" @click="save">Save</VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
.related-dialog__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 380px;
  overflow-y: auto;
}

.related-dialog__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  cursor: pointer;
}

.related-dialog__row--selected {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.related-dialog__row--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
