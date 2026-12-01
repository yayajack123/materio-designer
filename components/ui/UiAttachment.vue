<script setup lang="ts">
import { useId } from 'vue'
import { VBtn } from 'vuetify/components/VBtn'
import { useAttachments } from '@/composables/useAttachments'
import type { Attachment, AttachmentOptions, AttachmentRejection } from '@/types/attachment'
import { formatAttachmentSize, isImageAttachment, reorderAttachments } from '@/utils/attachments'

const props = withDefaults(defineProps<{
  modelValue: Attachment[]
  label: string
  kind?: AttachmentOptions['kind']
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxFileSize?: number
  aspectRatio?: number
  hint?: string
  disabled?: boolean
  readonly?: boolean
  busy?: boolean
  progress?: number
  errorMessages?: string[]
  preview?: boolean
  reorderable?: boolean
  compact?: boolean
}>(), {
  kind: 'mixed', accept: '', multiple: false, maxFiles: 10, maxFileSize: 5 * 1024 * 1024,
  aspectRatio: 1, hint: '', errorMessages: () => [], preview: true,
})
const emit = defineEmits<{
  'update:modelValue': [items: Attachment[]]
  rejected: [items: AttachmentRejection[]]
  errors: [messages: string[]]
  remove: [item: Attachment]
}>()
const id = useId()
const input = ref<HTMLInputElement>()
const dragDepth = ref(0)
const previewId = ref<string | null>(null)
let previewTrigger: HTMLElement | null = null
const failedImages = ref<string[]>([])
const listRef = ref<HTMLUListElement>()
const draggedId = ref<string | null>(null)
const reorderMessage = ref('')
const locked = computed(() => props.disabled || props.readonly || props.busy)
const accept = computed(() => props.accept || (props.kind === 'image' ? 'image/jpeg,image/png,image/webp' : ''))
const { errors, add, remove, urlFor } = useAttachments(
  () => props.modelValue,
  items => emit('update:modelValue', items),
  () => ({ kind: props.kind, accept: accept.value, multiple: props.multiple, maxFiles: props.maxFiles, maxFileSize: props.maxFileSize }),
)
const allErrors = computed(() => [...props.errorMessages, ...errors.value])
const atLimit = computed(() => props.multiple && props.modelValue.length >= props.maxFiles)
const previewItem = computed(() => props.modelValue.find(item => item.id === previewId.value))
const rulesHint = computed(() => `${props.multiple ? `Up to ${props.maxFiles} files. ` : ''}Maximum ${formatAttachmentSize(props.maxFileSize)} per file.`)
watch(errors, value => emit('errors', [...value]), { flush: 'sync' })
watch(() => props.modelValue, items => {
  failedImages.value = failedImages.value.filter(id => items.some(item => item.id === id))
})
const choose = () => { if (!locked.value && !atLimit.value) input.value?.click() }
const addFiles = (files: File[]) => {
  if (locked.value) return
  const result = add(files)
  if (result.rejected.length) emit('rejected', result.rejected)
}
const onChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  addFiles(Array.from(target.files ?? []))
  target.value = ''
}
const onDrop = (event: DragEvent) => {
  dragDepth.value = 0
  draggedId.value = null
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (files.length) addFiles(files)
}
const onDragEnter = (event: DragEvent) => {
  if (!locked.value && event.dataTransfer?.types.includes('Files')) dragDepth.value++
}
const removeItem = (item: Attachment) => {
  if (locked.value) return
  remove(item.id)
  emit('remove', item)
}
const resetValidation = () => { errors.value = [] }
const moveItem = (item: Attachment, position: number) => {
  if (!props.reorderable || !props.multiple || locked.value || position < 0 || position >= props.modelValue.length) return
  const current = props.modelValue.findIndex(value => value.id === item.id)
  if (current < 0 || current === position) return
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  emit('update:modelValue', reorderAttachments(props.modelValue, current, position))
  reorderMessage.value = item.name + ' moved to position ' + (position + 1) + '.'
  nextTick(() => {
    if (focused?.isConnected && !focused.matches(':disabled')) focused.focus()
    else listRef.value?.querySelectorAll('.ui-attachment__item')[position]?.querySelector<HTMLElement>('.ui-attachment__drag-handle:not(:disabled)')?.focus()
  })
}
const startReorder = (item: Attachment, event: DragEvent) => {
  if (locked.value || !props.reorderable || !props.multiple) { event.preventDefault(); return }
  draggedId.value = item.id
  if (event.dataTransfer) { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('application/x-ui-attachment', item.id) }
}
const dropReorder = (position: number, event: DragEvent) => {
  if (!draggedId.value) return
  event.preventDefault()
  event.stopPropagation()
  const item = props.modelValue.find(value => value.id === draggedId.value)
  if (item) moveItem(item, position)
  draggedId.value = null
  dragDepth.value = 0
}
const openPreview = (item: Attachment, event: MouseEvent) => {
  previewTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  previewId.value = item.id
}
const restorePreviewFocus = () => {
  if (previewTrigger?.isConnected) previewTrigger.focus()
}
defineExpose({ resetValidation })
</script>

<template>
  <section class="ui-attachment" :class="{ 'ui-attachment--disabled': disabled, 'ui-attachment--compact': compact }" role="group" :aria-labelledby="`${id}-label`" :aria-describedby="`${id}-hint`" :aria-busy="busy">
    <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-3">
      <p :id="`${id}-label`" class="text-body-1 font-weight-medium mb-0">{{ label }}</p>
      <span v-if="multiple" class="text-caption text-medium-emphasis">{{ modelValue.length }} / {{ maxFiles }}</span>
    </div>
    <div class="ui-attachment__zone rounded-lg pa-4" :class="{ 'ui-attachment__zone--dragging': dragDepth > 0, 'ui-attachment__zone--editable': !locked && !atLimit }" @dragenter.prevent="onDragEnter" @dragleave.prevent="dragDepth = Math.max(0, dragDepth - 1)" @dragover.prevent @drop.prevent="onDrop">
      <input :id="`${id}-input`" ref="input" type="file" class="d-none" :aria-label="label" :accept="accept" :multiple="multiple" :disabled="locked" @change="onChange">
      <Component :is="readonly ? 'div' : VBtn" v-if="!modelValue.length" class="ui-attachment__picker rounded-lg w-100 py-6" rounded="lg" variant="text" color="on-surface" :ripple="false" :disabled="locked" :aria-label="readonly ? undefined : `Choose ${label}`" :aria-describedby="`${id}-hint`" @click="choose">
        <VIcon :icon="kind === 'image' ? 'ri-image-line' : 'ri-attachment-2'" size="28" color="secondary" aria-hidden="true" />
        <span class="text-body-2">{{ readonly ? 'No attachments' : kind === 'image' ? (multiple ? 'Add images' : 'Add an image') : (multiple ? 'Add files' : 'Add a file') }}</span>
        <span v-if="!readonly" class="text-body-2 text-medium-emphasis">Click here or drag {{ multiple ? 'files' : 'a file' }} here.</span>
      </Component>
      <ul v-else ref="listRef" class="ui-attachment__items gap-3 pa-0 ma-0" :class="kind === 'image' && multiple ? 'ui-attachment__gallery' : 'd-flex flex-column'">
        <li v-for="(item, index) in modelValue" :key="item.id" class="ui-attachment__item rounded-lg" :class="[{ 'ui-attachment__image-tile': multiple && isImageAttachment(item) }, multiple ? compact ? 'border pa-2' : 'border pa-3' : '']" @dragover.prevent @drop="dropReorder(index, $event)">
          <VChip v-if="reorderable && multiple" class="ui-attachment__order-chip" color="primary" variant="flat" size="small" :aria-label="`Image position ${index + 1}`">{{ index + 1 }}</VChip>
          <Component :is="readonly || atLimit ? 'div' : VBtn" v-if="isImageAttachment(item)" class="ui-attachment__image-picker rounded-lg bg-background w-100 pa-0 mb-3" rounded="lg" :style="{ aspectRatio: multiple && !compact ? 2 : aspectRatio }" variant="text" color="on-surface" :ripple="false" :disabled="locked" :aria-label="readonly || atLimit ? undefined : multiple ? `Add images to ${label}` : `Replace ${item.name}`" :aria-describedby="`${id}-hint`" @click="choose">
            <VImg :src="urlFor(item)" :alt="item.name" :cover="multiple" position="center center" class="w-100 h-100" @error="failedImages.push(item.id)">
              <template #error><div class="d-flex align-center justify-center h-100 text-body-2">Image unavailable</div></template>
            </VImg>
          </Component>
          <div class="ui-attachment__item-details d-flex align-start gap-3">
            <div class="ui-attachment__metadata flex-grow-1">
              <Component :is="readonly || atLimit || isImageAttachment(item) ? 'div' : VBtn" class="ui-attachment__file-picker w-100 pa-0" rounded="lg" variant="text" color="on-surface" :ripple="false" :disabled="locked" :aria-label="readonly || atLimit || isImageAttachment(item) ? undefined : multiple ? `Add files to ${label}` : `Replace ${item.name}`" :aria-describedby="`${id}-hint`" @click="() => { if (!isImageAttachment(item)) choose() }">
                <VIcon v-if="!isImageAttachment(item)" icon="ri-file-text-line" size="24" color="secondary" aria-hidden="true" />
                <span class="ui-attachment__metadata text-start flex-grow-1">
                  <span class="d-block text-body-2 font-weight-medium mb-1 ui-attachment__name" :title="item.name">{{ item.name }}</span>
                  <span v-if="item.size !== undefined || !isImageAttachment(item)" class="d-block text-caption text-medium-emphasis">{{ [item.name.includes('.') ? item.name.split('.').pop()?.toUpperCase() : item.mimeType, formatAttachmentSize(item.size)].filter(Boolean).join(' · ') }}</span>
                </span>
              </Component>
            </div>
            <div class="ui-attachment__item-actions d-flex align-center gap-1 flex-shrink-0">
              <IconBtn v-if="reorderable && multiple && !readonly" class="ui-attachment__drag-handle" :size="compact ? 'x-small' : undefined" :draggable="!locked" :disabled="locked" :aria-label="`Reorder ${item.name}. Use arrow keys to move.`" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" @dragstart="startReorder(item, $event)" @dragend="draggedId = null" @keydown.left.prevent="moveItem(item, index - 1)" @keydown.up.prevent="moveItem(item, index - 1)" @keydown.right.prevent="moveItem(item, index + 1)" @keydown.down.prevent="moveItem(item, index + 1)"><VIcon icon="ri-draggable" size="20" /></IconBtn>
              <IconBtn v-if="preview && isImageAttachment(item) && !failedImages.includes(item.id)" :size="compact ? 'x-small' : undefined" :disabled="disabled" :aria-label="`Preview ${item.name}`" @click="openPreview(item, $event)"><VIcon icon="ri-eye-line" size="20" /></IconBtn>
              <IconBtn v-if="!readonly" :size="compact ? 'x-small' : undefined" :disabled="disabled || busy" :aria-label="`Remove ${item.name}`" @click="removeItem(item)"><VIcon icon="ri-close-line" size="20" /></IconBtn>
            </div>
          </div>
          <VBtn v-if="!isImageAttachment(item) && urlFor(item)" :href="urlFor(item)" :download="item.name" target="_blank" rel="noopener noreferrer" size="small" variant="text" class="mt-2" :disabled="disabled" :aria-label="`Download ${item.name}`">Download</VBtn>
        </li>
        <li v-if="multiple && !readonly && !atLimit" class="border rounded-lg">
          <VBtn class="ui-attachment__picker rounded-lg w-100 py-6" rounded="lg" variant="text" color="on-surface" :ripple="false" :disabled="locked" :aria-label="`Choose more ${label}`" :aria-describedby="`${id}-hint`" @click="choose"><VIcon icon="ri-add-line" size="24" aria-hidden="true" /><span class="text-body-2">{{ kind === 'image' ? 'Add images' : 'Add files' }}</span></VBtn>
        </li>
      </ul>
      <VProgressLinear v-if="busy" :model-value="progress" :indeterminate="progress === undefined" color="primary" class="mt-4" :aria-label="`Processing ${label}`" />
    </div>
    <p :id="`${id}-hint`" class="text-caption text-medium-emphasis mt-3 mb-0">{{ hint || rulesHint }}</p>
    <span class="ui-attachment__announcement" role="status" aria-live="polite">{{ reorderMessage }}</span>
    <div v-if="allErrors.length" role="alert" class="mt-3"><VAlert type="error" variant="tonal" density="compact"><ul class="text-body-2 ps-4"><li v-for="message in allErrors" :key="message" class="ui-attachment__name">{{ message }}</li></ul></VAlert></div>
    <VDialog :model-value="Boolean(previewItem)" :transition="false" max-width="800" :aria-labelledby="`${id}-preview-title`" @after-leave="restorePreviewFocus" @update:model-value="value => { if (!value) previewId = null }">
      <VCard v-if="previewItem">
        <div class="d-flex align-center justify-space-between gap-3 pa-4 border-b"><h2 :id="`${id}-preview-title`" class="text-h6 ui-attachment__name">{{ previewItem.name }}</h2><IconBtn aria-label="Close image preview" @click="previewId = null"><VIcon icon="ri-close-line" /></IconBtn></div>
        <VCardText><VImg :src="urlFor(previewItem)" :alt="previewItem.name" max-height="600" /></VCardText>
      </VCard>
    </VDialog>
  </section>
</template>

<style scoped>
.ui-attachment { min-inline-size: 0; }
.ui-attachment__zone { border: 1px dashed rgba(var(--v-border-color), var(--v-border-opacity)); background: rgb(var(--v-theme-surface)); }
.ui-attachment__zone--dragging { border-color: rgb(var(--v-theme-primary-main)); background: rgba(var(--v-theme-primary), 0.08); }
@media (hover: hover) and (pointer: fine) {
  .ui-attachment__zone--editable:hover { border-color: rgb(var(--v-theme-primary-main)); background: rgba(var(--v-theme-primary), 0.08); }
}
.ui-attachment__picker :deep(.v-btn__overlay),
.ui-attachment__image-picker :deep(.v-btn__overlay),
.ui-attachment__file-picker :deep(.v-btn__overlay) { display: none; }
.ui-attachment__items { list-style: none; }
.ui-attachment__gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); }
.ui-attachment--compact .ui-attachment__gallery { grid-template-columns: repeat(auto-fill, minmax(min(100%, 196px), 196px)); align-items: start; }
.ui-attachment--compact .ui-attachment__item-details { flex-direction: column; gap: 4px !important; }
.ui-attachment--compact .ui-attachment__metadata { inline-size: 100%; }
.ui-attachment--compact .ui-attachment__name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ui-attachment--compact .ui-attachment__item-actions { align-self: flex-end; }
.ui-attachment--compact .ui-attachment__picker { min-block-size: 102px; }
@media (pointer: coarse) {
  .ui-attachment--compact .ui-attachment__item-actions :deep(.v-btn) { min-inline-size: 32px; min-block-size: 32px; }
}
.ui-attachment__metadata { min-inline-size: 0; }
.ui-attachment__picker { display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 8px; block-size: auto !important; min-block-size: 160px; white-space: normal; }
.ui-attachment__picker :deep(.v-btn__content) { flex-direction: column; gap: 8px; white-space: normal; }
.ui-attachment__image-picker { display: block; block-size: auto !important; max-block-size: 240px; }
.ui-attachment__image-picker :deep(.v-btn__content) { inline-size: 100%; block-size: 100%; }
.ui-attachment__image-tile { position: relative; aspect-ratio: 1; padding: 0 !important; }
.ui-attachment__image-tile .ui-attachment__image-picker { position: absolute; inset: 0; aspect-ratio: auto !important; block-size: 100% !important; max-block-size: none; margin: 0 !important; overflow: hidden; }
.ui-attachment__image-tile .ui-attachment__item-details > .ui-attachment__metadata { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.ui-attachment__image-tile .ui-attachment__item-actions { position: absolute; inset-inline-end: 8px; inset-block-end: 8px; }
.ui-attachment__image-tile .ui-attachment__item-actions :deep(.v-btn) { background: rgba(var(--v-theme-surface), 0.8); color: rgb(var(--v-theme-on-surface)); }
.ui-attachment__order-chip { margin-block-end: 8px; }
.ui-attachment__image-tile .ui-attachment__order-chip { position: absolute; z-index: 1; inset-inline-start: 8px; inset-block-start: 8px; margin: 0; }
.ui-attachment__gallery > li:last-child:not(.ui-attachment__item) { aspect-ratio: 1; }
.ui-attachment__gallery > li:last-child:not(.ui-attachment__item) .ui-attachment__picker { block-size: 100% !important; min-block-size: 0; }
.ui-attachment__file-picker { display: flex; min-inline-size: 0; block-size: auto !important; white-space: normal; }
.ui-attachment__file-picker :deep(.v-btn__content) { gap: 12px; inline-size: 100%; white-space: normal; }
.ui-attachment :deep(.v-btn:focus-visible) { outline: 2px solid rgb(var(--v-theme-primary)); outline-offset: 2px; }
.ui-attachment__name { overflow-wrap: anywhere; }
.ui-attachment__drag-handle { cursor: grab; }
.ui-attachment__announcement { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ui-attachment--disabled { opacity: var(--v-disabled-opacity); }
</style>
