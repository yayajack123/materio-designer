<script setup lang="ts">
import CategoryFormDialog, { type CategoryFormPayload } from '@/components/category/CategoryFormDialog.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import type { CategoryItem } from '@/composables/useCategoryTemplateDemo'

definePageMeta({ sidebarRoute: 'page-template-category' })

const {
  categories,
  reorderCategories,
  upsertCategory,
  deleteCategory,
} = useCategoryTemplateDemo()

const searchQuery = ref('')
const draggedId = ref<string | null>(null)
const dragOverId = ref<string | null>(null)

const formDialogOpen = ref(false)
const formMode = ref<'add-category' | 'edit-category'>('add-category')
const editingItem = ref<CategoryFormPayload | null>(null)

const deleteDialogOpen = ref(false)
const deletingCategory = ref<CategoryItem | null>(null)

const snackbarOpen = ref(false)
const snackbarText = ref('')

const notify = (text: string) => {
  snackbarText.value = text
  snackbarOpen.value = true
}

const filteredCategories = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return categories.value
  return categories.value.filter(item =>
    item.names.en.toLowerCase().includes(q)
    || item.names.id.toLowerCase().includes(q)
    || item.names.tw.toLowerCase().includes(q),
  )
})

const openAddDialog = () => {
  formMode.value = 'add-category'
  editingItem.value = null
  formDialogOpen.value = true
}

const openEditDialog = (item: CategoryItem) => {
  formMode.value = 'edit-category'
  editingItem.value = {
    id: item.id,
    names: { ...item.names },
    image: item.image,
  }
  formDialogOpen.value = true
}

const handleSave = (payload: CategoryFormPayload) => {
  const isEdit = Boolean(payload.id)
  upsertCategory(payload)
  notify(isEdit ? 'Category updated.' : 'Category added.')
}

const confirmDelete = (item: CategoryItem) => {
  deletingCategory.value = item
  deleteDialogOpen.value = true
}

const handleDelete = () => {
  if (!deletingCategory.value) return
  const name = deletingCategory.value.names.en
  deleteCategory(deletingCategory.value.id)
  deleteDialogOpen.value = false
  deletingCategory.value = null
  notify(`Category "${name}" deleted.`)
}

const onDragStart = (id: string) => {
  draggedId.value = id
}

const onDragOver = (id: string) => {
  if (draggedId.value && draggedId.value !== id) {
    dragOverId.value = id
  }
}

const onDrop = (targetId: string) => {
  if (draggedId.value && draggedId.value !== targetId) {
    reorderCategories(draggedId.value, targetId)
    notify('Category order updated.')
  }
  draggedId.value = null
  dragOverId.value = null
}

const onDragEnd = () => {
  draggedId.value = null
  dragOverId.value = null
}
</script>

<template>
  <div>
    <UiTableView
      title="Category"
      description="Manage category"
      hide-pagination
    >
      <template #header-actions>
        <div class="d-flex align-center gap-3 flex-wrap">
          <TemplatePrompt template="category" />
          <VBtn
            color="primary"
            prepend-icon="ri-add-line"
            @click="openAddDialog"
          >
            Add Category
          </VBtn>
        </div>
      </template>

      <template #filters>
        <VTextField
          v-model="searchQuery"
          placeholder="Search here"
          aria-label="Search categories"
          prepend-inner-icon="ri-search-line"
          clearable
          density="compact"
          hide-details
          style="max-inline-size: 240px; min-inline-size: 200px;"
        />
      </template>

      <template #filter-actions />

      <template #table-content>
        <VCardText class="pa-5">
          <VAlert
            type="info"
            variant="tonal"
            density="comfortable"
            icon="ri-information-line"
          >
            Drag and drop the list to change the order.
          </VAlert>
        </VCardText>

        <VDivider />

        <div class="overflow-x-auto">
          <VTable class="category-table text-no-wrap">
            <thead>
              <tr>
                <th
                  class="category-drag-col"
                  aria-label="Reorder"
                />
                <th class="text-caption font-weight-medium text-uppercase">
                  Name
                </th>
                <th
                  class="text-caption font-weight-medium text-uppercase"
                  style="inline-size: 200px;"
                >
                  Subcategory
                </th>
                <th
                  class="text-caption font-weight-medium text-uppercase text-center"
                  style="inline-size: 180px;"
                >
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="item in filteredCategories"
                :key="item.id"
                draggable="true"
                class="category-row"
                :class="{ 'category-row--drag-over': dragOverId === item.id }"
                @dragstart="onDragStart(item.id)"
                @dragover.prevent="onDragOver(item.id)"
                @drop.prevent="onDrop(item.id)"
                @dragend="onDragEnd"
              >
                <td class="category-drag-col text-center">
                  <VIcon
                    icon="ri-order-play-line"
                    size="20"
                    class="text-medium-emphasis category-drag-handle"
                    aria-hidden="true"
                  />
                </td>

                <td>
                  <div class="d-flex align-center gap-4 py-2">
                    <img
                      :src="item.image"
                      :alt="item.names.en"
                      class="category-thumb rounded-lg flex-shrink-0"
                    >
                    <span class="text-body-1 font-weight-medium text-high-emphasis">
                      {{ item.names.en }}
                    </span>
                  </div>
                </td>

                <td class="text-body-1 text-medium-emphasis">
                  {{ item.subcategories.length }} Subcategory
                </td>

                <td>
                  <div class="d-flex align-center justify-center gap-2">
                    <IconBtn
                      class="action-btn"
                      :aria-label="`Edit ${item.names.en}`"
                      @click="openEditDialog(item)"
                    >
                      <VIcon
                        icon="ri-pencil-line"
                        size="18"
                        aria-hidden="true"
                      />
                      <VTooltip
                        activator="parent"
                        location="top"
                      >
                        Edit category
                      </VTooltip>
                    </IconBtn>

                    <IconBtn
                      class="action-btn"
                      :to="{ name: 'page-template-category-id', params: { id: item.id } }"
                      :aria-label="`Manage subcategories for ${item.names.en}`"
                    >
                      <VIcon
                        icon="ri-list-settings-line"
                        size="18"
                        aria-hidden="true"
                      />
                      <VTooltip
                        activator="parent"
                        location="top"
                      >
                        Manage subcategories
                      </VTooltip>
                    </IconBtn>

                    <IconBtn
                      class="action-btn"
                      :aria-label="`Delete ${item.names.en}`"
                      @click="confirmDelete(item)"
                    >
                      <VIcon
                        icon="ri-delete-bin-6-line"
                        size="18"
                        aria-hidden="true"
                      />
                      <VTooltip
                        activator="parent"
                        location="top"
                      >
                        Delete category
                      </VTooltip>
                    </IconBtn>
                  </div>
                </td>
              </tr>

              <tr v-if="!filteredCategories.length">
                <td
                  colspan="4"
                  class="text-center py-8 text-body-1 text-medium-emphasis"
                >
                  No categories match "{{ searchQuery }}".
                </td>
              </tr>
            </tbody>
          </VTable>
        </div>
      </template>
    </UiTableView>

    <CategoryFormDialog
      v-model="formDialogOpen"
      :mode="formMode"
      :initial-data="editingItem"
      @save="handleSave"
    />

    <VDialog
      v-model="deleteDialogOpen"
      max-width="420"
      aria-labelledby="delete-category-title"
    >
      <VCard class="bg-surface">
        <VCardTitle
          id="delete-category-title"
          class="pa-6 pb-2"
        >
          Delete category
        </VCardTitle>
        <VCardText class="pt-2">
          <p class="text-body-1 mb-0">
            Delete <strong>{{ deletingCategory?.names.en }}</strong> and its subcategories from this local demo?
          </p>
        </VCardText>
        <VCardActions class="px-6 pb-5">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="deleteDialogOpen = false"
          >
            Cancel
          </VBtn>
          <VBtn
            color="error"
            @click="handleDelete"
          >
            Delete
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VSnackbar
      v-model="snackbarOpen"
      color="primary"
      location="bottom end"
      :timeout="2500"
    >
      {{ snackbarText }}
    </VSnackbar>
  </div>
</template>

<style scoped>
.category-table :deep(th),
.category-table :deep(td) {
  padding-inline: 20px !important;
}

.category-drag-col {
  inline-size: 50px;
  min-inline-size: 50px;
  padding-inline: 8px !important;
}

.category-drag-handle {
  cursor: grab;
}

.category-row--drag-over {
  background-color: rgba(var(--v-theme-primary), 0.06);
}

.category-thumb {
  inline-size: 48px;
  block-size: 48px;
  object-fit: cover;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.action-btn {
  inline-size: 34px !important;
  block-size: 34px !important;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px !important;
}
</style>
