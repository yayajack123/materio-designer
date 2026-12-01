<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import type { Attachment } from '@/types/attachment'

definePageMeta({ sidebarRoute: 'components-attachment' })
useHead({ title: 'Attachment' })

const image = ref<Attachment[]>([])
const gallery = ref<Attachment[]>([])
const documents = ref<Attachment[]>([])
const singleDocument = ref<Attachment[]>([])
const additionalDocuments = ref<Attachment[]>([])
const mixed = ref<Attachment[]>([])
const empty = ref<Attachment[]>([])
const stored: Attachment[] = [{ id: 'stored-cover', source: 'remote', name: 'Category cover.png', mimeType: 'image/png', url: '/images/categories/cat-1.png' }]
const errorExample = ref(false)

const kinds = ['document', 'image', 'mixed'] as const
const previewKind = ref<typeof kinds[number]>('document')
const previewMultiple = ref(true)
const previewBusy = ref(false)
const previewDisabled = ref(false)
const previewReadonly = ref(false)

watch(previewKind, () => {
  documents.value = []
})

const previewAccept = computed(() => {
  if (previewKind.value === 'image')
    return 'image/jpeg,image/png,image/webp'
  if (previewKind.value === 'mixed')
    return 'image/jpeg,image/png,image/webp,.pdf,.doc,.docx'

  return '.pdf,.doc,.docx'
})

const previewHint = computed(() => {
  if (previewKind.value === 'image')
    return 'JPG, PNG, or WebP. Maximum 5 MB each.'
  if (previewKind.value === 'mixed')
    return 'JPG, PNG, WebP, PDF, DOC, or DOCX. Maximum 5 MB each.'

  return 'PDF, DOC, or DOCX. Maximum 5 MB each.'
})

const previewDirty = computed(() =>
  previewKind.value !== 'document'
  || !previewMultiple.value
  || previewBusy.value
  || previewDisabled.value
  || previewReadonly.value,
)

const resetPreview = () => {
  documents.value = []
  previewKind.value = 'document'
  previewMultiple.value = true
  previewBusy.value = false
  previewDisabled.value = false
  previewReadonly.value = false
}

const previewCode = computed(() => {
  const attrs = [
    'v-model="attachments"',
    'label="Supporting files"',
    `kind="${previewKind.value}"`,
    `accept="${previewAccept.value}"`,
    previewMultiple.value ? 'multiple' : '',
    previewMultiple.value ? ':max-files="3"' : '',
    ':max-file-size="5 * 1024 * 1024"',
    previewBusy.value ? 'busy :progress="45"' : '',
    previewDisabled.value ? 'disabled' : '',
    previewReadonly.value ? 'readonly' : '',
  ].filter(Boolean)

  return `<UiAttachment\n  ${attrs.join('\n  ')}\n/>`
})

const api = [
  { name: 'v-model', type: 'Attachment[]', description: 'Local items have source: local and a File. Stored items have source: remote and a URL. Both include id, name, mimeType, and optional size.' },
  { name: 'label / hint', type: 'string', description: 'Accessible group label and format/size guidance.' },
  { name: 'kind', type: 'image | document | mixed', description: 'Image thumbnails, document rows, or both. Default: mixed.' },
  { name: 'accept', type: 'string', description: 'Comma-separated MIME types, wildcards, or extensions. Checked for picker and drop. Image mode defaults to JPEG, PNG, and WebP.' },
  { name: 'multiple / max-files', type: 'boolean / number', description: 'Default: one file, replaced on selection. Multiple mode defaults to at most 10 files.' },
  { name: 'max-file-size', type: 'number', description: 'Maximum bytes per file. Default: 5 × 1024 × 1024. Empty and duplicate local files are rejected.' },
  { name: 'aspect-ratio / preview', type: 'number / boolean', description: 'Single-image thumbnail ratio (default 1) and image preview dialog (default true). No document viewer is included.' },
  { name: 'disabled / readonly', type: 'boolean', description: 'Disabled prevents actions. Readonly hides picker/removal and retains preview/download.' },
  { name: 'busy / progress', type: 'boolean / number', description: 'Parent-controlled processing state. Progress is 0–100; omitted means indeterminate. No upload is simulated.' },
  { name: 'error-messages / @errors', type: 'string[] / (messages: string[])', description: 'Parent errors and internal validation errors. Call resetValidation() to clear internal errors on form reset.' },
  { name: '@rejected / @remove', type: 'AttachmentRejection[] / Attachment', description: 'Rejected files with reasons and removed item. Removing an item only changes the model; parent owns server deletion.' },
]
const accessibility = [
  'Click the image/file container or use Enter/Space to open the picker. Drag and drop is optional.',
  'Each remove, download, and preview action includes the file name in its accessible label.',
  'Errors are announced in an alert. Guidance is connected to the group and clickable containers.',
  'Image previews use a dialog with a close button and focus restoration. Document previews are not embedded.',
]
</script>

<template>
  <BaseComponentDoc
    title="Attachment"
    description="Choose images and documents, review them, and manage attachments before saving."
    component-name="UiAttachment"
    source="components/ui/UiAttachment.vue"
    overview="Use the same picker and validation for local files and stored attachments. The parent owns upload and persistence."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    examples-description="File selection is local to this page. Nothing is uploaded to a server."
    preview-stage-layout="block"
    :preview-feedback="`${documents.length} file(s) selected locally.`"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <UiAttachment
        v-model="documents"
        label="Supporting files"
        :kind="previewKind"
        :accept="previewAccept"
        :multiple="previewMultiple"
        :max-files="3"
        :busy="previewBusy"
        :progress="previewBusy ? 45 : undefined"
        :disabled="previewDisabled"
        :readonly="previewReadonly"
        :hint="previewHint"
      />
    </template>
    <template #preview-controls>
      <VSelect v-model="previewKind" label="Kind" :items="kinds" hide-details />
      <VSwitch v-model="previewMultiple" label="Multiple" hide-details />
      <VSwitch v-model="previewBusy" label="Busy (45%)" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
      <VSwitch v-model="previewReadonly" label="Readonly" hide-details />
    </template>
    <template #examples>
      <VRow>
        <VCol cols="12" md="6"><h3 class="text-h6 mb-4">Single image</h3><UiAttachment v-model="image" label="Cover image" kind="image" :max-file-size="500 * 1024" :aspect-ratio="2" hint="JPG, PNG, or WebP. Click the image to replace it. Maximum 500 KB; recommended ratio 2:1." /></VCol>
        <VCol cols="12" md="6"><h3 class="text-h6 mb-4">Multiple images</h3><UiAttachment v-model="gallery" label="Image gallery" kind="image" multiple :max-files="3" /></VCol>
        <VCol cols="12" md="6"><h3 class="text-h6 mb-4">Single document</h3><UiAttachment v-model="singleDocument" label="Primary document" kind="document" accept=".pdf,.doc,.docx" hint="PDF, DOC, or DOCX. Click the file to replace it. Maximum 5 MB." /></VCol>
        <VCol cols="12" md="6"><h3 class="text-h6 mb-4">Multiple documents</h3><UiAttachment v-model="additionalDocuments" label="Additional documents" kind="document" accept=".pdf,.doc,.docx" multiple :max-files="3" /></VCol>
      </VRow>
    </template>
    <template #variants>
      <UiAttachment v-model="mixed" label="Images and documents" kind="mixed" accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx" multiple :max-files="5" hint="JPG, PNG, WebP, PDF, DOC, or DOCX. Up to 5 files, maximum 5 MB each." />
    </template>
    <template #states>
      <div class="d-flex flex-column gap-6">
        <UiAttachment :model-value="stored" label="Saved attachment" kind="image" readonly hint="Existing image supplied by the parent. Preview remains available." />
        <UiAttachment v-model="empty" label="Disabled attachment" disabled />
        <UiAttachment :model-value="[]" label="Processing attachment" busy :progress="45" hint="Static 45% state example. Real upload progress must come from the parent." />
        <VSwitch v-model="errorExample" label="Show server error example" hide-details />
        <UiAttachment v-model="empty" label="Attachment with server feedback" :error-messages="errorExample ? ['The file could not be uploaded. Choose it again or retry from the parent form.'] : []" />
      </div>
    </template>
  </BaseComponentDoc>
</template>
