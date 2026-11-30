<script setup lang="ts">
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
const imagePreview = ref('')
const imageError = ref('')
const nameError = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)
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
  imagePreview.value = props.initialData?.image ?? ''
  imageError.value = ''
  nameError.value = ''
}

watch(
  () => props.modelValue,
  isOpen => {
    if (isOpen) {
      triggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null
      resetForm()
    }
  },
)

const restoreFocus = () => {
  if (triggerEl?.isConnected) triggerEl.focus()
}

const triggerUpload = () => {
  fileInputRef.value?.click()
}

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    imageError.value = 'Format file harus JPG atau PNG.'
    input.value = ''
    return
  }

  if (file.size > 500 * 1024) {
    imageError.value = 'Ukuran file maksimal 500KB.'
    input.value = ''
    return
  }

  imageError.value = ''
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') imagePreview.value = reader.result
  }
  reader.readAsDataURL(file)
  input.value = ''
}

const handleSave = () => {
  const fallbackName = names.en.trim() || names.id.trim() || names.tw.trim()
  if (!fallbackName) {
    nameError.value = 'Name is required.'
    return
  }

  nameError.value = ''
  emit('save', {
    id: props.initialData?.id,
    names: {
      en: names.en.trim() || fallbackName,
      id: names.id.trim() || fallbackName,
      tw: names.tw.trim() || fallbackName,
    },
    image: imagePreview.value,
  })
  dialogOpen.value = false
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

        <div>
          <p class="text-body-1 text-high-emphasis mb-3">
            Category Image
          </p>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/png,image/jpeg"
            class="d-none"
            @change="onFileChange"
          >

          <button
            type="button"
            class="category-upload-zone bg-background w-100 rounded-lg pa-6 d-flex flex-column align-center justify-center gap-2"
            @click="triggerUpload"
          >
            <img
              v-if="imagePreview"
              :src="imagePreview"
              alt="Category preview"
              class="category-upload-preview rounded-lg"
            >
            <template v-else>
              <VIcon
                icon="ri-add-line"
                size="24"
                class="text-high-emphasis"
                aria-hidden="true"
              />
              <span class="text-body-1 text-high-emphasis">
                Upload cover image
              </span>
            </template>
          </button>

          <div
            v-if="imagePreview"
            class="d-flex justify-end mt-2"
          >
            <VBtn
              size="small"
              variant="text"
              color="secondary"
              @click="imagePreview = ''"
            >
              Remove image
            </VBtn>
          </div>

          <p
            v-if="imageError"
            class="text-caption text-error mt-2 mb-0"
          >
            {{ imageError }}
          </p>
          <p
            v-else
            class="text-body-2 text-medium-emphasis mt-3 mb-0"
          >
            Upload jpg or png, ratio 1:1 with maximal file size 500kb
          </p>
        </div>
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
          @click="handleSave"
        >
          Save
        </VBtn>
      </div>
    </VCard>
  </VDialog>
</template>

<style scoped>
.category-upload-zone {
  min-block-size: 260px;
  border: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity));
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease;

  @media (hover: hover) {
    &:hover {
      border-color: rgb(var(--v-theme-primary));
    }
  }

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }
}

.category-upload-preview {
  inline-size: 160px;
  block-size: 160px;
  object-fit: cover;
}
</style>
