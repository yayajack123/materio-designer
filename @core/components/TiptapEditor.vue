<script setup lang="ts">
import { useId } from 'vue'
import { Mark, mergeAttributes } from '@tiptap/core'
import { Placeholder } from '@tiptap/extension-placeholder'
import { TextAlign } from '@tiptap/extension-text-align'
import { Underline } from '@tiptap/extension-underline'
import { Highlight } from '@tiptap/extension-highlight'
import { Image } from '@tiptap/extension-image'
import { Link } from '@tiptap/extension-link'
import { StarterKit } from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { useTheme } from 'vuetify'
import { isAllowedEditorUrl } from '@/utils/richText'
import type { Attachment } from '@/types/attachment'
import { attachmentToDataUrl } from '@/utils/attachments'

const props = withDefaults(defineProps<{
  modelValue: string
  placeholder?: string
  isDivider?: boolean
  label?: string
  readonly?: boolean
  disabled?: boolean
  errorMessages?: string[]
  maxImageSize?: number
}>(), { isDivider: true, label: 'Content', placeholder: 'Write something here...', errorMessages: () => [], maxImageSize: 5 * 1024 * 1024 })
const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
}>()
const id = useId()
const theme = useTheme()
const locked = computed(() => props.readonly || props.disabled)
const urlDialog = ref(false)
const urlKind = ref<'link' | 'image'>('link')
const urlValue = ref('')
const urlError = ref('')
const imageMethod = ref<'local' | 'url'>('local')
const localImages = ref<Attachment[]>([])
const localImageErrors = ref<string[]>([])
const readingImage = ref(false)
const imagePicker = ref<{ resetValidation: () => void } | null>(null)
let imageReadVersion = 0
const colorNames = ['primary', 'secondary', 'success', 'warning', 'error', 'info'] as const

const TextColor = Mark.create({
  name: 'textColor',
  addAttributes() {
    return { color: { default: null, parseHTML: element => element.style.color, renderHTML: attributes => attributes.color ? { style: 'color: ' + attributes.color } : {} } }
  },
  parseHTML() { return [{ tag: 'span[style*="color"]' }] },
  renderHTML({ HTMLAttributes }) { return ['span', mergeAttributes(HTMLAttributes), 0] },
})

const editor = useEditor({
  immediatelyRender: false,
  content: props.modelValue,
  editable: !locked.value,
  extensions: [
    StarterKit,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Placeholder.configure({ placeholder: () => props.placeholder }),
    Underline, TextColor, Highlight.configure({ multicolor: true }),
    Image.configure({ allowBase64: true }),
    Link.configure({ openOnClick: false, autolink: false, protocols: ['http', 'https', 'mailto'], validate: url => isAllowedEditorUrl(url) }),
  ],
  editorProps: {
    attributes: { id: id + '-input', role: 'textbox', 'aria-multiline': 'true', 'aria-label': props.label },
    handlePaste: (_view, event) => {
      const files = event.clipboardData?.files
      return Boolean(files?.length)
    },
  },
  onUpdate: ({ editor }) => emit('update:modelValue', editor.getHTML()),
  onBlur: () => emit('blur'),
})
watch(() => props.modelValue, value => {
  if (editor.value && editor.value.getHTML() !== value) editor.value.commands.setContent(value, false)
})
watch(locked, value => editor.value?.setEditable(!value))
watch([editor, () => props.label, () => props.readonly, () => props.disabled, () => props.errorMessages], () => {
  editor.value?.setOptions({ editorProps: { attributes: {
    id: id + '-input', role: 'textbox', 'aria-multiline': 'true', 'aria-label': props.label,
    'aria-readonly': String(props.readonly), 'aria-disabled': String(props.disabled),
    'aria-invalid': String(props.errorMessages.length > 0),
    'aria-describedby': props.errorMessages.length ? id + '-errors' : '',
  } } })
}, { immediate: true })
const tools = computed(() => {
  const e = editor.value
  if (!e) return []
  return [
    { label: 'Bold', icon: 'ri-bold', active: e.isActive('bold'), run: () => e.chain().focus().toggleBold().run() },
    { label: 'Italic', icon: 'ri-italic', active: e.isActive('italic'), run: () => e.chain().focus().toggleItalic().run() },
    { label: 'Underline', icon: 'ri-underline', active: e.isActive('underline'), run: () => e.chain().focus().toggleUnderline().run() },
    { label: 'Strikethrough', icon: 'ri-strikethrough', active: e.isActive('strike'), run: () => e.chain().focus().toggleStrike().run() },
  ]
})
const blocks = computed(() => {
  const e = editor.value
  if (!e) return []
  return [
    { label: 'Align left', icon: 'ri-align-left', active: e.isActive({ textAlign: 'left' }), run: () => e.chain().focus().setTextAlign('left').run() },
    { label: 'Align center', icon: 'ri-align-center', active: e.isActive({ textAlign: 'center' }), run: () => e.chain().focus().setTextAlign('center').run() },
    { label: 'Align right', icon: 'ri-align-right', active: e.isActive({ textAlign: 'right' }), run: () => e.chain().focus().setTextAlign('right').run() },
    { label: 'Bulleted list', icon: 'ri-list-unordered', active: e.isActive('bulletList'), run: () => e.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', icon: 'ri-list-ordered', active: e.isActive('orderedList'), run: () => e.chain().focus().toggleOrderedList().run() },
    { label: 'Block quote', icon: 'ri-double-quotes-l', active: e.isActive('blockquote'), run: () => e.chain().focus().toggleBlockquote().run() },
  ]
})
const openUrlDialog = (kind: 'link' | 'image') => {
  if (locked.value) return
  urlKind.value = kind
  urlValue.value = kind === 'link' ? editor.value?.getAttributes('link').href ?? '' : ''
  urlError.value = ''
  localImages.value = []
  localImageErrors.value = []
  imagePicker.value?.resetValidation()
  imageMethod.value = 'local'
  urlDialog.value = true
}
watch(urlDialog, value => { if (!value) { imageReadVersion++; readingImage.value = false } })
onBeforeUnmount(() => { imageReadVersion++ })
const insertLocalImage = async () => {
  const item = localImages.value[0]
  if (!item || item.source !== 'local' || localImageErrors.value.length || !editor.value || locked.value || readingImage.value) return
  const version = ++imageReadVersion
  readingImage.value = true
  urlError.value = ''
  try {
    const bitmap = await createImageBitmap(item.file)
    bitmap.close()
    const src = await attachmentToDataUrl(item)
    if (version !== imageReadVersion || !urlDialog.value || !editor.value || locked.value) return
    editor.value.chain().focus().setImage({ src, alt: item.name }).run()
    urlDialog.value = false
  }
  catch {
    if (version === imageReadVersion) urlError.value = 'Could not read this image. Choose a valid JPG, PNG, or WebP file.'
  }
  finally { if (version === imageReadVersion) readingImage.value = false }
}
const applyUrl = () => {
  if (!editor.value || locked.value) return
  const value = urlValue.value.trim()
  if (!isAllowedEditorUrl(value, urlKind.value === 'image')) {
    urlError.value = urlKind.value === 'image' ? 'Enter an http(s) image URL or a local path starting with /.' : 'Enter an http(s), mailto URL, or a local path starting with /.'
    return
  }
  if (urlKind.value === 'image') editor.value.chain().focus().setImage({ src: value, alt: 'News content image' }).run()
  else editor.value.chain().focus().extendMarkRange('link').setLink({ href: value }).run()
  urlDialog.value = false
}
const applyColor = (name: typeof colorNames[number], highlight = false) => {
  if (!editor.value || locked.value) return
  const color = String(theme.current.value.colors[name])
  if (highlight) editor.value.chain().focus().setHighlight({ color }).run()
  else editor.value.chain().focus().setMark('textColor', { color }).run()
}
const focus = () => editor.value?.commands.focus()
defineExpose({ focus })
</script>

<template>
  <div class="rich-text-field" :class="{ 'rich-text-field--disabled': disabled }">
    <label :for="id + '-input'" class="d-block text-body-1 font-weight-medium text-high-emphasis mb-2">{{ label }}</label>
    <div class="rich-text-editor border rounded-lg bg-surface" :class="{ 'rich-text-editor--error': errorMessages.length }">
      <div v-if="editor && !readonly" role="group" :aria-label="label + ' formatting'" class="d-flex flex-wrap gap-1 align-center pa-3">
        <VBtn v-for="tool in tools" :key="tool.label" icon size="small" :variant="tool.active ? 'tonal' : 'text'" :color="tool.active ? 'primary' : 'on-surface'" :aria-label="tool.label" :aria-pressed="tool.active" :disabled="disabled" @click="tool.run"><VIcon :icon="tool.icon" /><VTooltip activator="parent">{{ tool.label }}</VTooltip></VBtn>
        <VMenu v-for="highlight in [false, true]" :key="String(highlight)" :disabled="disabled">
          <template #activator="{ props: menuProps }"><VBtn v-bind="menuProps" :icon="highlight ? 'ri-mark-pen-line' : 'ri-font-color'" size="small" variant="text" color="on-surface" :aria-label="highlight ? 'Highlight color' : 'Text color'" :disabled="disabled" /></template>
          <VList>
            <VListItem v-for="name in colorNames" :key="name" :title="name" @click="applyColor(name, highlight)"><template #prepend><VIcon icon="ri-circle-fill" :color="name" size="16" /></template></VListItem>
            <VListItem title="Remove color" @click="highlight ? editor.chain().focus().unsetHighlight().run() : editor.chain().focus().unsetMark('textColor').run()" />
          </VList>
        </VMenu>
        <VMenu :disabled="disabled">
          <template #activator="{ props: menuProps }"><VBtn v-bind="menuProps" icon="ri-paragraph" size="small" variant="text" color="on-surface" aria-label="Text style" :disabled="disabled" /></template>
          <VList>
            <VListItem title="Paragraph" @click="editor.chain().focus().setParagraph().run()" />
            <VListItem v-for="level in ([1, 2, 3] as const)" :key="level" :title="'Heading ' + level" @click="editor.chain().focus().toggleHeading({ level }).run()" />
          </VList>
        </VMenu>
        <VBtn v-for="tool in blocks" :key="tool.label" icon size="small" :variant="tool.active ? 'tonal' : 'text'" :color="tool.active ? 'primary' : 'on-surface'" :aria-label="tool.label" :aria-pressed="tool.active" :disabled="disabled" @click="tool.run"><VIcon :icon="tool.icon" /><VTooltip activator="parent">{{ tool.label }}</VTooltip></VBtn>
        <VBtn icon="ri-image-line" size="small" variant="text" color="on-surface" aria-label="Insert image" :disabled="disabled" @click="openUrlDialog('image')" />
        <VBtn icon="ri-link" size="small" variant="text" color="on-surface" aria-label="Insert or edit link" :disabled="disabled" @click="openUrlDialog('link')" />
        <VBtn v-if="editor.isActive('link')" icon="ri-link-unlink" size="small" variant="text" color="on-surface" aria-label="Remove link" :disabled="disabled" @click="editor.chain().focus().unsetLink().run()" />
        <VBtn icon="ri-arrow-go-back-line" size="small" variant="text" color="on-surface" aria-label="Undo" :disabled="disabled || !editor.can().undo()" @click="editor.chain().focus().undo().run()" />
        <VBtn icon="ri-arrow-go-forward-line" size="small" variant="text" color="on-surface" aria-label="Redo" :disabled="disabled || !editor.can().redo()" @click="editor.chain().focus().redo().run()" />
      </div>
      <VDivider v-if="isDivider && !readonly" />
      <EditorContent :editor="editor" />
    </div>
    <div v-if="errorMessages.length" :id="id + '-errors'" role="alert" class="text-body-2 text-error mt-2"><p v-for="error in errorMessages" :key="error" class="mb-1">{{ error }}</p></div>
    <VDialog v-model="urlDialog" max-width="500" :transition="false" :aria-labelledby="id + '-url-title'">
      <VCard>
        <DialogCloseBtn @click="urlDialog = false" />
        <VCardTitle :id="id + '-url-title'">{{ urlKind === 'image' ? 'Insert image' : 'Insert or edit link' }}</VCardTitle>
        <VCardText>
          <VTabs v-if="urlKind === 'image'" v-model="imageMethod" class="v-tabs-bordered mb-5" aria-label="Image source" :disabled="readingImage"><VTab value="local">Local image</VTab><VTab value="url">Image URL</VTab></VTabs>
          <UiAttachment v-if="urlKind === 'image' && imageMethod === 'local'" ref="imagePicker" v-model="localImages" label="Content image" kind="image" accept="image/jpeg,image/png,image/webp" :max-file-size="maxImageSize" :busy="readingImage" :preview="false" :error-messages="urlError ? [urlError] : []" @errors="localImageErrors = $event; urlError = ''" />
          <VForm v-else @submit.prevent="applyUrl"><VTextField v-model="urlValue" autofocus label="URL" :disabled="readingImage" :error-messages="urlError ? [urlError] : []" @update:model-value="urlError = ''" /><p v-if="urlKind === 'link'" class="text-caption text-medium-emphasis mt-3 mb-0">Select text before inserting a link, or type the link text in the editor first.</p></VForm>
        </VCardText>
        <VCardActions><VBtn color="secondary" variant="outlined" @click="urlDialog = false">Cancel</VBtn><VBtn :loading="readingImage" :disabled="readingImage || (urlKind === 'image' && imageMethod === 'local' && (!localImages.length || localImageErrors.length > 0))" @click="urlKind === 'image' && imageMethod === 'local' ? insertLocalImage() : applyUrl()">{{ urlKind === 'image' ? 'Insert image' : 'Apply' }}</VBtn></VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.rich-text-field { min-inline-size: 0; }
.rich-text-editor { overflow: hidden; }
.rich-text-editor:focus-within { border-color: rgb(var(--v-theme-primary)) !important; }
.rich-text-editor--error { border-color: rgb(var(--v-theme-error)) !important; }
.rich-text-field--disabled { opacity: var(--v-disabled-opacity); }
.rich-text-editor :deep(.tiptap) { padding: 16px; min-block-size: 160px; outline: none; overflow-wrap: anywhere; }
.rich-text-editor :deep(.tiptap p) { margin-block-end: 12px; }
.rich-text-editor :deep(.tiptap p:last-child) { margin-block-end: 0; }
.rich-text-editor :deep(.tiptap img) { display: block; max-inline-size: 100%; block-size: auto; border-radius: 8px; }
.rich-text-editor :deep(.tiptap ul), .rich-text-editor :deep(.tiptap ol) { padding-inline-start: 24px; margin-block-end: 12px; }
.rich-text-editor :deep(.tiptap blockquote) { border-inline-start: 3px solid rgb(var(--v-theme-primary)); padding-inline-start: 16px; margin-block: 12px; }
.rich-text-editor :deep(.tiptap a) { color: rgb(var(--v-theme-primary)); text-decoration: underline; }
.rich-text-editor :deep(.tiptap h1) { font-size: 24px; line-height: 38px; font-weight: 500; margin-block-end: 12px; }
.rich-text-editor :deep(.tiptap h2) { font-size: 18px; line-height: 28px; font-weight: 500; margin-block-end: 12px; }
.rich-text-editor :deep(.tiptap h3) { font-size: 15px; line-height: 22px; font-weight: 500; margin-block-end: 12px; }
.rich-text-editor :deep(.tiptap p.is-editor-empty:first-child::before) { color: rgba(var(--v-theme-on-surface), var(--v-disabled-opacity)); content: attr(data-placeholder); float: inline-start; block-size: 0; pointer-events: none; }
</style>
