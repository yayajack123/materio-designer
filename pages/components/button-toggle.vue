<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-button-toggle' })
useHead({ title: 'Button Toggle' })

const views = [
  { label: 'List', icon: 'ri-list-unordered' },
  { label: 'Group', icon: 'ri-team-line' },
] as const
type View = typeof views[number]['label']
const contentOptions = [
  { title: 'Icon only', value: 'icon' },
  { title: 'Icon and text', value: 'icon-text' },
] as const
const colors = ['on-surface', 'primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
const view = ref<View | undefined>('List')
const formats = ['Bold', 'Italic'] as const
const selectedFormats = ref<string[]>(['Bold'])
const mandatory = ref(true)
const content = ref<typeof contentOptions[number]['value']>('icon')
const color = ref<typeof colors[number]>('on-surface')
const disableGroup = ref(false)
const dirty = computed(() => view.value !== 'List' || !mandatory.value || content.value !== 'icon' || color.value !== 'on-surface' || disableGroup.value)

watch([mandatory, disableGroup], () => {
  if ((mandatory.value && !view.value) || (disableGroup.value && view.value === 'Group'))
    view.value = 'List'
})

function reset() {
  view.value = 'List'
  mandatory.value = true
  content.value = 'icon'
  color.value = 'on-surface'
  disableGroup.value = false
}

const usage = computed(() => {
  const attrs = [
    'v-model="view"', 'role="group"', 'aria-label="View mode"', 'variant="text"',
    'class="preview-mode-toggle"',
    `data-content="${content.value}"`,
    `style="--toggle-accent: var(--v-theme-${color.value}); --toggle-active-opacity: 0.12"`,
    mandatory.value ? 'mandatory' : '',
  ].filter(Boolean).join(' ')

  return [
    '<script setup lang="ts">',
    `const view = ref<'List' | 'Group' | undefined>(${view.value ? JSON.stringify(view.value) : 'undefined'})`,
    '<\/script>',
    '',
    '<template>',
    `  <VBtnToggle ${attrs}>`,
    ...views.map(({ label, icon }) => {
      const disabled = label === 'Group' && disableGroup.value ? ' disabled' : ''
      const common = `value="${label}" aria-label="${label} view" :aria-pressed="view === '${label}'"${disabled}`
      return content.value === 'icon'
        ? `    <VBtn ${common} icon="${icon}" />`
        : `    <VBtn ${common} prepend-icon="${icon}">${label}</VBtn>`
    }),
    '  </VBtnToggle>',
    '</template>',
    '',
    '<style scoped src="@/assets/styles/marketing-preview-toggle.css"></style>',
  ].join('\n')
})

const api = [
  { name: 'v-model', type: 'value | value[]', description: 'Bind a single selection, or an array with multiple enabled.' },
  { name: 'value (VBtn)', type: 'string | number', description: 'Assign a stable, unique value to each button.' },
  { name: 'mandatory', type: 'boolean | "force"', description: 'Prevent clearing the final selection. Use "force" to select the first enabled option when the model starts empty.' },
  { name: 'multiple / max', type: 'boolean / number', description: 'Allow several selections and optionally limit their number.' },
  { name: 'disabled', type: 'boolean', description: 'Disable the group or an individual option.' },
  { name: 'icon / prepend-icon (VBtn)', type: 'string', description: 'Render an icon-only option or a leading icon alongside the label.' },
  { name: '--toggle-accent', type: 'CSS custom property', description: 'Use a semantic Vuetify color for the active segment. Defaults to on-surface.' },
]
const accessibility = [
  'Label the group and its options. Bind aria-pressed to each option’s selected state so the selection is available without relying on color.',
  'Keep labels stable as selection changes, and support activation with Enter or Space.',
]
</script>

<template>
  <BaseComponentDoc
    title="Button Toggle"
    description="Choose and display an active option within a connected set of buttons."
    component-name="VBtnToggle"
    source="components/ui/UiTableView.vue"
    overview="Use VBtnToggle for persistent choices such as List or Group view, or allow multiple independent choices for formatting."
    :usage="usage"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="dirty"
    :preview-feedback="view ? `Active view: ${view}.` : 'No view selected.'"
    @reset-preview="reset"
  >
    <template #preview>
      <VBtnToggle
        v-model="view"
        role="group"
        aria-label="View mode"
        variant="text"
        class="preview-mode-toggle"
        :data-content="content"
        :style="{ '--toggle-accent': `var(--v-theme-${color})`, '--toggle-active-opacity': 0.12 }"
        :mandatory="mandatory"
      >
        <VBtn
          v-for="item in views"
          :key="item.label"
          :value="item.label"
          :aria-label="`${item.label} view`"
          :aria-pressed="view === item.label"
          :disabled="item.label === 'Group' && disableGroup"
          :icon="content === 'icon'"
        >
          <VIcon :icon="item.icon" :start="content === 'icon-text'" aria-hidden="true" />
          <template v-if="content === 'icon-text'">{{ item.label }}</template>
        </VBtn>
      </VBtnToggle>
    </template>

    <template #preview-controls>
      <VSelect v-model="content" label="Content" :items="contentOptions" hide-details />
      <VSelect v-model="color" label="Active color" :items="colors" hide-details />
      <VSwitch v-model="mandatory" label="Require selection" hide-details />
      <VSwitch v-model="disableGroup" label="Disable Group option" hide-details />
    </template>

    <template #variants>
      <VBtnToggle v-model="selectedFormats" role="group" aria-label="Text formatting" variant="text" class="preview-mode-toggle" data-content="icon-text" multiple>
        <VBtn v-for="format in formats" :key="format" :value="format" :aria-pressed="selectedFormats.includes(format)">
          {{ format }}
        </VBtn>
      </VBtnToggle>
      <p class="text-body-2 text-medium-emphasis mt-3 mb-0" role="status">
        {{ selectedFormats.length ? `Selected: ${selectedFormats.join(', ')}` : 'No formatting selected.' }}
      </p>
    </template>

    <template #states>
      <VBtnToggle model-value="List" role="group" aria-label="Unavailable view options" variant="text" class="preview-mode-toggle" data-content="icon" disabled>
        <VBtn value="List" icon="ri-list-unordered" aria-label="List view" :aria-pressed="true" />
        <VBtn value="Group" icon="ri-team-line" aria-label="Group view" :aria-pressed="false" />
      </VBtnToggle>
      <p class="text-body-2 text-medium-emphasis mt-3 mb-0">The active view remains visible when switching is unavailable.</p>
    </template>
  </BaseComponentDoc>
</template>

<style scoped src="@/assets/styles/marketing-preview-toggle.css"></style>
