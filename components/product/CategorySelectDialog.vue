<script setup lang="ts">
import { PRODUCT_CATEGORY_TREE } from '@/composables/useProductManagementDemo'

const props = defineProps<{
  modelValue: boolean
  category: string
  subcategories: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [payload: { category: string; subcategories: string[] }]
}>()

const activeCategory = ref(PRODUCT_CATEGORY_TREE[0].name)
const selectedSubcategories = ref<string[]>([])
const categoryButtonsRef = ref<HTMLButtonElement[]>([])

watch(
  () => props.modelValue,
  open => {
    if (!open) return
    const matched = PRODUCT_CATEGORY_TREE.find(group => group.name === props.category)
    activeCategory.value = matched ? matched.name : PRODUCT_CATEGORY_TREE[0].name
    selectedSubcategories.value = [...props.subcategories]
  },
  { immediate: true },
)

const currentSubcategories = computed(() =>
  PRODUCT_CATEGORY_TREE.find(group => group.name === activeCategory.value)?.subcategories ?? [],
)

const selectCategory = (name: string) => {
  if (activeCategory.value === name) return
  activeCategory.value = name
  const allowed = new Set(PRODUCT_CATEGORY_TREE.find(group => group.name === name)?.subcategories ?? [])
  selectedSubcategories.value = selectedSubcategories.value.filter(item => allowed.has(item))
}

const onCategoryKeydown = (event: KeyboardEvent, index: number) => {
  const total = PRODUCT_CATEGORY_TREE.length
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    const next = (index + 1) % total
    selectCategory(PRODUCT_CATEGORY_TREE[next].name)
    categoryButtonsRef.value[next]?.focus()
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    const prev = (index - 1 + total) % total
    selectCategory(PRODUCT_CATEGORY_TREE[prev].name)
    categoryButtonsRef.value[prev]?.focus()
  }
}

const toggleSubcategory = (name: string) => {
  selectedSubcategories.value = selectedSubcategories.value.includes(name)
    ? selectedSubcategories.value.filter(item => item !== name)
    : [...selectedSubcategories.value, name]
}

const discard = () => emit('update:modelValue', false)

const save = () => {
  emit('save', {
    category: activeCategory.value,
    subcategories: [...selectedSubcategories.value],
  })
  emit('update:modelValue', false)
}
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="800"
    aria-labelledby="select-category-title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard class="category-dialog">
      <DialogCloseBtn @click="discard" />
      <VCardTitle id="select-category-title" class="border-b">
        Select Category
      </VCardTitle>

      <VCardText class="pa-0">
        <VRow no-gutters>
          <VCol
            cols="12"
            sm="6"
            class="category-dialog__left"
          >
            <div
              role="listbox"
              aria-label="Product categories"
              class="category-dialog__list"
            >
              <button
                v-for="(group, index) in PRODUCT_CATEGORY_TREE"
                :key="group.name"
                ref="categoryButtonsRef"
                type="button"
                role="option"
                :aria-selected="activeCategory === group.name"
                class="category-dialog__item"
                :class="{ 'category-dialog__item--active': activeCategory === group.name }"
                @click="selectCategory(group.name)"
                @keydown="onCategoryKeydown($event, index)"
              >
                <span class="category-dialog__item-label text-body-1">{{ group.name }}</span>
                <VIcon
                  icon="ri-arrow-right-s-line"
                  size="20"
                  aria-hidden="true"
                />
              </button>
            </div>
          </VCol>

          <VCol
            cols="12"
            sm="6"
            class="category-dialog__right"
          >
            <div
              role="group"
              :aria-label="`${activeCategory} subcategories`"
              class="category-dialog__list"
            >
              <label
                v-for="sub in currentSubcategories"
                :key="sub"
                class="category-dialog__subitem"
                :class="{ 'category-dialog__subitem--checked': selectedSubcategories.includes(sub) }"
              >
                <span class="category-dialog__subitem-label text-body-1 text-high-emphasis">
                  {{ sub }}
                </span>
                <VCheckbox
                  :model-value="selectedSubcategories.includes(sub)"
                  hide-details
                  density="compact"
                  :aria-label="sub"
                  @update:model-value="toggleSubcategory(sub)"
                />
              </label>
            </div>
          </VCol>
        </VRow>
      </VCardText>

      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="discard"
        >
          Discard
        </VBtn>
        <VBtn
          color="primary"
          @click="save"
        >
          Save
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
.category-dialog__left {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

@media (min-width: 600px) {
  .category-dialog__left {
    border-right: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-bottom: 0;
  }
}

.category-dialog__list {
  max-height: 440px;
  overflow-y: auto;
}

.category-dialog__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 48px;
  padding: 12px 24px;
  border: 0;
  background: transparent;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  text-align: left;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1), color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.category-dialog__item-label {
  color: inherit !important;
}

.category-dialog__item:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.category-dialog__item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

.category-dialog__item--active,
.category-dialog__item--active:hover {
  background-color: rgb(var(--v-theme-primary-darken-1));
  color: rgb(var(--v-theme-on-primary));
  font-weight: 500;
}

.category-dialog__item--active:focus-visible {
  outline: 2px solid rgb(var(--v-theme-on-primary));
  outline-offset: -3px;
}

.category-dialog__subitem {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 6px 24px;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.category-dialog__subitem:hover {
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.category-dialog__subitem--checked {
  background-color: rgba(var(--v-theme-primary), 0.1);
}

.category-dialog__subitem:has(:focus-visible) {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

@media (prefers-reduced-motion: reduce) {
  .category-dialog__item,
  .category-dialog__subitem {
    transition: none;
  }
}
</style>
