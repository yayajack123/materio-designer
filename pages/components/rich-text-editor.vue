<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import TiptapEditor from '@core/components/TiptapEditor.vue'
import { hasRichTextContent } from '@/utils/newsTemplate'

definePageMeta({ sidebarRoute: 'components-rich-text-editor' })
useHead({ title: 'Rich text editor' })

const defaultHtml = '<p>Write a news update with <strong>rich text</strong>, lists, and links.</p>'
const content = ref(defaultHtml)
const minimal = ref('')
const disabledContent = '<p>This editor is disabled.</p>'
const submitted = ref(false)

const previewDivider = ref(true)
const previewError = ref(false)
const previewReadonly = ref(false)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  !previewDivider.value
  || previewError.value
  || previewReadonly.value
  || previewDisabled.value,
)

const resetPreview = () => {
  content.value = defaultHtml
  previewDivider.value = true
  previewError.value = false
  previewReadonly.value = false
  previewDisabled.value = false
}

const codePreview = computed(() => content.value.replace(/(src="data:image\/[^;]+;base64,)[^"]+"/g, '$1[image data]"'))

const previewCode = computed(() => {
  const attrs = [
    'v-model="content"',
    'label="Content"',
    'placeholder="Write your news content…"',
    !previewDivider.value ? ':is-divider="false"' : '',
    previewError.value ? `:error-messages="['Write the content before saving.']"` : '',
    previewReadonly.value ? 'readonly' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  return `<ClientOnly>\n  <TiptapEditor\n    ${attrs.join('\n    ')}\n  />\n</ClientOnly>`
})

const api = [
  { name: 'v-model', type: 'string', description: 'HTML input/output. External updates synchronize without emitting a second update, so translations and discard can replace content safely.' },
  { name: 'label / placeholder', type: 'string', description: 'Visible and accessible name (default Content) and empty-body guidance.' },
  { name: 'readonly / disabled', type: 'boolean', description: 'Readonly hides the toolbar and preserves readable content. Disabled blocks typing and toolbar actions.' },
  { name: 'is-divider', type: 'boolean', description: 'Show the toolbar/body divider. Default true; retained from the existing component API.' },
  { name: 'error-messages', type: 'string[]', description: 'Parent validation messages connected to the textbox through aria-invalid and aria-describedby.' },
  { name: 'max-image-size', type: 'number', description: 'Local content-image limit in bytes; default 5 MiB. JPEG/PNG/WebP are validated and embedded as data URLs in this local demo.' },
  { name: '@blur', type: 'event', description: 'Notify the parent when the editable body loses focus.' },
  { name: 'focus()', type: 'exposed method', description: 'Move focus into the editor from a parent template ref.' },
]
const accessibility = [
  'Wrap TiptapEditor in ClientOnly for Nuxt browser-only editor initialization.',
  'Toolbar controls have accessible names, selected formatting uses aria-pressed, and menus support keyboard interaction.',
  'Tab reaches the toolbar and body; standard editor shortcuts such as Ctrl/Cmd+B remain available.',
  'Insert image offers a local UiAttachment picker and an Image URL tab. Local JPEG/PNG/WebP files are checked before insertion and kept in HTML as data URLs for this demo.',
  'HTML output is not an application-wide sanitizer. Sanitize and validate content on the server before publishing or rendering untrusted HTML.',
]
</script>

<template>
  <BaseComponentDoc
    title="Rich text editor"
    description="Compose formatted news content with the existing Tiptap editor."
    component-name="TiptapEditor"
    source="@core/components/TiptapEditor.vue"
    overview="HTML content input used by the News template. This component uses Tiptap, not CKEditor."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    preview-stage-layout="block"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <ClientOnly>
        <TiptapEditor
          v-model="content"
          label="Content"
          :is-divider="previewDivider"
          :error-messages="previewError ? ['Write the content before saving.'] : []"
          :readonly="previewReadonly"
          :disabled="previewDisabled"
        />
        <template #fallback>
          <VSkeletonLoader type="paragraph" />
        </template>
      </ClientOnly>
    </template>
    <template #preview-controls>
      <VSwitch v-model="previewDivider" label="Show divider" hide-details />
      <VSwitch v-model="previewError" label="Error state" hide-details />
      <VSwitch v-model="previewReadonly" label="Readonly" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>
    <template #examples><p class="text-body-2 text-medium-emphasis mb-4">The News form keeps separate HTML values for English, Indonesia, and Mandarin. Formatting stays with each translation. Embedded image data is shortened in this code preview.</p><CodeHighlight :code="codePreview" language="html" /></template>
    <template #variants><ClientOnly><TiptapEditor :model-value="content" label="Readonly content" readonly /></ClientOnly></template>
    <template #states>
      <div class="d-flex flex-column gap-6">
        <ClientOnly><TiptapEditor :model-value="disabledContent" label="Disabled content" disabled /></ClientOnly>
        <ClientOnly><TiptapEditor v-model="minimal" label="Required content" placeholder="Write the content before saving…" :error-messages="submitted && !hasRichTextContent(minimal) ? ['Write the content before saving.'] : []" /></ClientOnly>
        <div><VBtn @click="submitted = true">Validate content</VBtn></div>
      </div>
    </template>
  </BaseComponentDoc>
</template>
