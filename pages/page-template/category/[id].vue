<script setup lang="ts">
import CategoryFormDialog, { type CategoryFormPayload } from '@/components/category/CategoryFormDialog.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import UiTableView from '@/components/ui/UiTableView.vue'
import type { CategorySubItem } from '@/composables/useCategoryTemplateDemo'

definePageMeta({ sidebarRoute: 'page-template-category' })

const route = useRoute()
const categoryId = computed(() => String(route.params.id || ''))

const {
  getCategoryById,
  reorderSubcategories,
  upsertSubcategory,
  deleteSubcategory,
} = useCategoryTemplateDemo()

const activeCategory = computed(() => getCategoryById(categoryId.value))

const searchQuery = ref('')
const draggedId = ref<string | null>(null)
const dragOverId = ref<string | null>(null)

const formDialogOpen = ref(false)
const formMode = ref<'add-subcategory' | 'edit-subcategory'>('add-subcategory')
const editingItem = ref<CategoryFormPayload | null>(null)

const deleteDialogOpen = ref(false)
const deletingSub = ref<CategorySubItem | null>(null)

const snackbarOpen = ref(false)
const snackbarText = ref('')

const notify = (text: string) => {
  snackbarText.value = text
  snackbarOpen.value = true
}

const filteredSubcategories = computed(() => {
  const list = activeCategory.value?.subcategories ?? []
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(item =>
    item.names.en.toLowerCase().includes(q)
    || item.names.id.toLowerCase().includes(q)
    || item.names.tw.toLowerCase().includes(q),
  )
})

const openAddDialog = () => {
  formMode.value = 'add-subcategory'
  editingItem.value = null
  formDialogOpen.value = true
}

const openEditDialog = (item: CategorySubItem) => {
  formMode.value = 'edit-subcategory'
  editingItem.value = {
    id: item.id,
    names: { ...item.names },
    image: item.image,
  }
  formDialogOpen.value = true
}

const handleSave = (payload: CategoryFormPayload) => {
  if (!activeCategory.value) return
  const isEdit = Boolean(payload.id)
  upsertSubcategory(activeCategory.value.id, payload)
  notify(isEdit ? 'Subcategory updated.' : 'Subcategory added.')
}

const confirmDelete = (item: CategorySubItem) => {
  deletingSub.value = item
  deleteDialogOpen.value = true
}

const handleDelete = () => {
  if (!activeCategory.value || !deletingSub.value) return
  const name = deletingSub.value.names.en
  deleteSubcategory(activeCategory.value.id, deletingSub.value.id)
  deleteDialogOpen.value = false
  deletingSub.value = null
  notify(`Subcategory "${name}" deleted.`)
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
  if (activeCategory.value && draggedId.value && draggedId.value !== targetId) {
    reorderSubcategories(activeCategory.value.id, draggedId.value, targetId)
    notify('Subcategory order updated.')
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
    <template v-if="activeCategory">
      <UiTableView
        :title="activeCategory.names.en"
        description="Manage subcategory"
        :back="{ name: 'page-template-category' }"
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
              Add Subcategory
            </VBtn>
          </div>
        </template>

        <template #filters>
          <VTextField
            v-model="searchQuery"
            placeholder="Search here"
            aria-label="Search subcategories"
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
                    class="text-caption font-weight-medium text-uppercase text-center"
                    style="inline-size: 140px;"
                  >
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="item in filteredSubcategories"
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
                          Edit subcategory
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
                          Delete subcategory
                        </VTooltip>
                      </IconBtn>
                    </div>
                  </td>
                </tr>

                <tr v-if="!filteredSubcategories.length">
                  <td
                    colspan="3"
                    class="text-center py-8 text-body-1 text-medium-emphasis"
                  >
                    {{ searchQuery ? `No subcategories match "${searchQuery}".` : 'No subcategories yet. Click Add Subcategory to create one.' }}
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
        </template>
      </UiTableView>
    </template>

    <template v-else>
      <UiSectionHeader
        title="Category not found"
        description="The requested category does not exist in this local demo."
        :back="{ name: 'page-template-category' }"
        class="mb-6"
      />
      <VCard variant="outlined">
        <VCardText class="pa-6">
          <VBtn
            color="primary"
            :to="{ name: 'page-template-category' }"
          >
            Back to Category List
          </VBtn>
        </VCardText>
      </VCard>
    </template>

    <CategoryFormDialog
      v-model="formDialogOpen"
      :mode="formMode"
      :initial-data="editingItem"
      @save="handleSave"
    />

    <VDialog
      v-model="deleteDialogOpen"
      max-width="420"
      aria-labelledby="delete-subcategory-title"
    >
      <VCard class="bg-surface">
        <VCardTitle
          id="delete-subcategory-title"
          class="pa-6 pb-2"
        >
          Delete subcategory
        </VCardTitle>
        <VCardText class="pt-2">
          <p class="text-body-1 mb-0">
            Delete <strong>{{ deletingSub?.names.en }}</strong> from {{ activeCategory?.names.en }}?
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
