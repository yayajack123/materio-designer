<script setup lang="ts">
import type { Attachment } from '@/types/attachment'
import { attachmentToDataUrl } from '@/utils/attachments'
import type { LocalizedCategoryName } from '@/composables/useCategoryTemplateDemo'

export interface CategoryFormPayload {
  id?: string
  names: LocalizedCategoryName
  image: string
}

const props = withDefaults(defineProps<{
  modelValue: boolean
  mode: 'add-category' | 'edit-category' | 'add-subcategory' | 'edit-subcategory'
  initialData?: CategoryFormPayload | null
}>(), {
  initialData: null,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', payload: CategoryFormPayload): void
}>()

const activeLang = ref<'en' | 'id' | 'tw'>('en')
const names = reactive<LocalizedCategoryName>({ en: '', id: '', tw: '' })
const attachments = ref<Attachment[]>([])
const imageErrors = ref<string[]>([])
const saveError = ref('')
const saving = ref(false)
const attachmentRef = ref<{ resetValidation: () => void } | null>(null)
let saveVersion = 0
const nameError = ref('')
let triggerEl: HTMLElement | null = null

const dialogOpen = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const dialogTitle = computed(() => {
  switch (props.mode) {
    case 'add-category':
      return 'Add Category'
    case 'edit-category':
      return 'Edit Category'
    case 'add-subcategory':
      return 'Add Subcategory'
    case 'edit-subcategory':
      return 'Edit Subcategory'
  }
})

const languageTabs: { value: 'en' | 'id' | 'tw'; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'id', label: 'Indonesia' },
  { value: 'tw', label: 'Taiwan' },
]

const resetForm = () => {
  activeLang.value = 'en'
  names.en = props.initialData?.names.en ?? ''
  names.id = props.initialData?.names.id ?? ''
  names.tw = props.initialData?.names.tw ?? ''
  attachments.value = props.initialData?.image ? [{ id: 'category-image', source: 'remote', url: props.initialData.image, name: 'Category image', mimeType: 'image/png' }] : []
  imageErrors.value = []
  saveError.value = ''
  attachmentRef.value?.resetValidation()
  nameError.value = ''
}

watch(
  () => props.modelValue,
  isOpen => {
    saveVersion++
    saving.value = false
    if (isOpen) {
      triggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null
      resetForm()
    }
  },
)

const restoreFocus = () => {
  if (triggerEl?.isConnected) triggerEl.focus()
}

const handleSave = async () => {
  if (saving.value || imageErrors.value.length) return
  const fallbackName = names.en.trim() || names.id.trim() || names.tw.trim()
  if (!fallbackName) {
    nameError.value = 'Name is required.'
    return
  }

  nameError.value = ''
  saveError.value = ''
  const version = ++saveVersion
  const payload = {
    id: props.initialData?.id,
    names: {
      en: names.en.trim() || fallbackName,
      id: names.id.trim() || fallbackName,
      tw: names.tw.trim() || fallbackName,
    },
  }
  saving.value = true
  try {
    const image = await attachmentToDataUrl(attachments.value[0])
    if (version !== saveVersion) return
    emit('save', { ...payload, image })
    dialogOpen.value = false
  }
  catch (error) {
    if (version === saveVersion) saveError.value = error instanceof Error ? error.message : 'Could not save this image.'
  }
  finally {
    if (version === saveVersion) saving.value = false
  }
}
</script>

<template>
  <VDialog
    v-model="dialogOpen"
    max-width="480"
    aria-labelledby="category-form-dialog-title"
    @after-leave="restoreFocus"
  >
    <VCard class="bg-surface">
      <div class="d-flex align-center justify-space-between px-6 py-5 border-b">
        <h2
          id="category-form-dialog-title"
          class="text-h5 font-weight-medium mb-0"
        >
          {{ dialogTitle }}
        </h2>
        <IconBtn
          aria-label="Close dialog"
          @click="dialogOpen = false"
        >
          <VIcon
            icon="ri-close-line"
            aria-hidden="true"
          />
        </IconBtn>
      </div>

      <VCardText class="pa-6">
        <VTabs
          v-model="activeLang"
          color="primary"
          class="v-tabs-bordered mb-6"
        >
          <VTab
            v-for="tab in languageTabs"
            :key="tab.value"
            :value="tab.value"
            class="text-body-1 font-weight-medium text-capitalize"
          >
            {{ tab.label }}
          </VTab>
        </VTabs>

        <VTextField
          v-model="names[activeLang]"
          label="Name"
          :placeholder="mode.includes('subcategory') ? 'Handphone' : 'Elektronik'"
          :error-messages="nameError ? [nameError] : []"
          @update:model-value="nameError = ''"
        />

        <VDivider class="my-6" />

        <UiAttachment
          ref="attachmentRef"
          v-model="attachments"
          label="Category image"
          kind="image"
          accept="image/jpeg,image/png"
          :max-file-size="500 * 1024"
          :busy="saving"
          :error-messages="saveError ? [saveError] : []"
          hint="JPG or PNG, recommended ratio 1:1, maximum 500 KB."
          @errors="imageErrors = $event; saveError = ''"
        />
      </VCardText>

      <div class="bg-background d-flex align-center justify-end gap-4 px-6 py-4 border-t">
        <VBtn
          variant="outlined"
          color="secondary"
          @click="dialogOpen = false"
        >
          Close
        </VBtn>
        <VBtn
          color="primary"
          :loading="saving"
          :disabled="saving || imageErrors.length > 0"
          @click="handleSave"
        >
          Save
        </VBtn>
      </div>
    </VCard>
  </VDialog>
</template>
